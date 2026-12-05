"""JSON API for the website's client panel (/dashboard). Every view except login needs a staff token."""

import os
import uuid

from django.contrib.auth import authenticate, get_user_model
from django.core.cache import cache
from django.core.files.storage import default_storage
from django.core.paginator import Paginator
from django.db import transaction
from django.db.models import Count, F, Q
from django.http import JsonResponse
from django.utils import timezone
from django.utils.text import slugify
from django.views.decorators.csrf import csrf_exempt
from PIL import Image, UnidentifiedImageError

from content.models import GalleryPhoto, OfferBanner
from enquiry.models import Category, Enquiry, Status
from tours.models import Destination, ItineraryDay, RateRow, Tour, TourImage, TourNote, TripType, lines

from .auth import TOKEN_HOURS, error, make_token, read_json, staff_api

LOGIN_LIMIT = 10  # wrong passwords per address per 15 minutes
UPLOAD_MAX = 8 * 1024 * 1024
UPLOAD_TYPES = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp", "GIF": "gif"}


def _ip(request):
    fwd = request.META.get("HTTP_X_FORWARDED_FOR", "")
    return fwd.split(",")[0].strip() if fwd else request.META.get("REMOTE_ADDR", "")


def _file_or_path(request, file_field, path):
    if file_field:
        return request.build_absolute_uri(file_field.url)
    return path or ""


def _text(v, limit=None):
    s = "" if v is None else str(v).strip()
    return s[:limit] if limit else s


def _int(v, field, minimum=0):
    try:
        n = int(v)
    except (TypeError, ValueError):
        raise ValueError(f"{field}: enter a whole number.") from None
    if n < minimum:
        raise ValueError(f"{field}: must be at least {minimum}.")
    return n


def _join(items):
    return "\n".join(_text(i) for i in (items or []) if _text(i))


def _user_json(user):
    return {"name": user.get_full_name() or user.get_username(), "username": user.get_username(), "email": user.email}


# --- sign-in -------------------------------------------------------------------------------------------------------

@csrf_exempt
def login(request):
    if request.method != "POST":
        return error("Method not allowed.", 405)
    key = f"panel-login-fail:{_ip(request)}"
    if cache.get(key, 0) >= LOGIN_LIMIT:
        return error("Too many attempts. Please wait 15 minutes and try again.", 429)
    try:
        data = read_json(request)
    except ValueError:
        return error("Could not read the form.")
    username = _text(data.get("username"))
    password = str(data.get("password") or "")
    # sign in with the admin username or the account's email
    if "@" in username:
        match = get_user_model().objects.filter(email__iexact=username).first()
        username = match.get_username() if match else username
    user = authenticate(request, username=username, password=password)
    if not user or not user.is_active or not user.is_staff:
        cache.set(key, cache.get(key, 0) + 1, 900)
        return error("Username or password is not correct.", 401)
    user.last_login = timezone.now()
    user.save(update_fields=["last_login"])
    return JsonResponse({"status": "success", "token": make_token(user), "hours": TOKEN_HOURS, "user": _user_json(user)})


@staff_api(["GET"])
def me(request):
    return JsonResponse({"user": _user_json(request.panel_user)})


@staff_api(["GET"])
def overview(request):
    new = Enquiry.objects.filter(status=Status.NEW)
    return JsonResponse({
        "packages": Tour.objects.count(),
        "packages_live": Tour.objects.filter(is_published=True).count(),
        "featured": Tour.objects.filter(is_published=True, is_featured=True).count(),
        "gallery": GalleryPhoto.objects.filter(is_active=True).count(),
        "enquiries_new": new.count(),
        "enquiries_total": Enquiry.objects.count(),
        "latest": [_enquiry_row(e) for e in Enquiry.objects.order_by("-created")[:6]],
    })


# --- uploads -------------------------------------------------------------------------------------------------------

@staff_api(["POST"])
def upload(request):
    f = request.FILES.get("file")
    if not f:
        raise ValueError("Choose a photo to upload.")
    if f.size > UPLOAD_MAX:
        raise ValueError("The photo is larger than 8 MB.")
    try:
        img = Image.open(f)
        kind = img.format
        img.verify()
    except (UnidentifiedImageError, OSError):
        raise ValueError("That file is not a photo (use JPG, PNG or WEBP).") from None
    if kind not in UPLOAD_TYPES:
        raise ValueError("Use a JPG, PNG or WEBP photo.")
    f.seek(0)
    name = default_storage.save(f"uploads/{timezone.now():%Y/%m}/{uuid.uuid4().hex}.{UPLOAD_TYPES[kind]}", f)
    return JsonResponse({"url": request.build_absolute_uri(default_storage.url(name))}, status=201)


# --- lookups -------------------------------------------------------------------------------------------------------

@staff_api(["GET", "POST"])
def destinations(request):
    if request.method == "POST":
        data = read_json(request)
        name = _text(data.get("name"), 100)
        if not name:
            raise ValueError("Enter the destination name.")
        slug = slugify(name)[:110] or uuid.uuid4().hex[:8]
        if Destination.objects.filter(slug=slug).exists():
            raise ValueError("That destination already exists.")
        d = Destination.objects.create(
            name=name, slug=slug, country=_text(data.get("country"), 100),
            label=data.get("label") if data.get("label") in ("TRAVEL TO", "PLACES IN") else "TRAVEL TO",
            image_path=_text(data.get("image"), 255), text=_text(data.get("text"), 255),
            order=(Destination.objects.order_by("-order").values_list("order", flat=True).first() or 0) + 1,
        )
        return JsonResponse(_destination_json(request, d), status=201)
    return JsonResponse({
        "destinations": [_destination_json(request, d) for d in Destination.objects.all()],
        "trip_types": [{"slug": t.slug, "name": t.name} for t in TripType.objects.all()],
    })


def _destination_json(request, d):
    return {"slug": d.slug, "name": d.name, "country": d.country, "label": d.label,
            "image": _file_or_path(request, d.image, d.image_path)}


# --- tour packages -------------------------------------------------------------------------------------------------

TICKS = ["is_published", "show_on_tours_page", "show_in_destination_list", "show_in_search", "is_featured"]


def _tour_row(request, t):
    return {
        "id": t.id, "title": t.title, "slug": t.slug, "image": _file_or_path(request, t.image, t.image_path),
        "destination": t.destination.name, "duration": t.duration, "price": t.price, "currency": t.currency,
        "order": t.order, "updated": t.updated.isoformat(), **{k: getattr(t, k) for k in TICKS},
    }


def _tour_full(request, t):
    tables = []
    for r in t.rate_rows.all():
        tables.append({"table": r.table, "note": r.note, "pax": r.pax, "label": r.label, "price": r.price})
    return {
        "id": t.id, "title": t.title, "slug": t.slug, "destination": t.destination.slug, "trip_type": t.trip_type.slug,
        "location": t.location, "short_text": t.short_text, "image": _file_or_path(request, t.image, t.image_path),
        "days": t.days, "nights": t.nights, "group_size": t.group_size, "price": t.price, "old_price": t.old_price,
        "currency": t.currency, "badge": t.badge, "rating": float(t.rating), "reviews": t.reviews, "video": t.video,
        "overview": t.overview, "highlights": lines(t.highlights), "includes": lines(t.includes),
        "excludes": lines(t.excludes), "hotels": lines(t.hotels), "order": t.order,
        **{k: getattr(t, k) for k in TICKS},
        "itinerary": [{"day": d.day, "title": d.title, "points": lines(d.points)} for d in t.itinerary.all()],
        "rates": tables,
        "gallery": [_file_or_path(request, g.image, g.image_path) for g in t.gallery.all()],
        "notes": [{"title": n.title, "items": lines(n.items)} for n in t.notes.all()],
    }


def _unique_slug(base, exclude_id=None):
    base = slugify(base)[:200] or "package"
    slug, n = base, 2
    while Tour.objects.filter(slug=slug).exclude(pk=exclude_id).exists():
        slug, n = f"{base}-{n}", n + 1
    return slug


@transaction.atomic
def _save_tour(data, tour=None):
    errors = {}
    title = _text(data.get("title"), 200)
    if not title:
        errors["title"] = "Enter the package title."
    dest = Destination.objects.filter(slug=data.get("destination")).first()
    if not dest:
        errors["destination"] = "Choose a destination."
    ttype = TripType.objects.filter(slug=data.get("trip_type")).first()
    if not ttype:
        errors["trip_type"] = "Choose a trip type."
    if not _text(data.get("location")):
        errors["location"] = "Enter the location shown on the card."
    if not _text(data.get("short_text")):
        errors["short_text"] = "Enter a short description."
    if errors:
        return None, errors

    t = tour or Tour()
    t.title = title
    wanted = _text(data.get("slug"), 220)
    t.slug = _unique_slug(wanted or title, t.pk) if (wanted or not t.slug) else t.slug
    t.destination, t.trip_type = dest, ttype
    t.location = _text(data.get("location"), 150)
    t.short_text = _text(data.get("short_text"), 300)
    image = _text(data.get("image"), 255)
    if image != _text(t.image_path) or not t.image:
        t.image_path = image
        if t.image and image:
            t.image = None  # the panel keeps photos as links
    t.days = _int(data.get("days"), "Days", 1)
    t.nights = _int(data.get("nights"), "Nights", 0)
    t.group_size = _text(data.get("group_size"), 30) or "2+"
    t.price = _int(data.get("price"), "Price", 0)
    old = data.get("old_price")
    t.old_price = _int(old, "Old price", 0) if old not in (None, "") else None
    t.currency = "AED" if data.get("currency") == "AED" else "INR"
    t.badge = _text(data.get("badge"), 40)
    try:
        rating = float(data.get("rating") or 0)
    except (TypeError, ValueError):
        raise ValueError("Rating: enter a number from 0 to 5.") from None
    if not 0 <= rating <= 5:
        raise ValueError("Rating: enter a number from 0 to 5.")
    t.rating = round(rating, 1)
    t.reviews = _int(data.get("reviews") or 0, "Reviews", 0)
    t.video = _text(data.get("video"), 255)
    t.overview = _text(data.get("overview"))
    t.highlights, t.includes = _join(data.get("highlights")), _join(data.get("includes"))
    t.excludes, t.hotels = _join(data.get("excludes")), _join(data.get("hotels"))
    t.order = _int(data.get("order") or 0, "Order", 0)
    for k in TICKS:
        if k in data:
            setattr(t, k, bool(data[k]))
    t.save()

    t.itinerary.all().delete()
    for n, d in enumerate(data.get("itinerary") or [], start=1):
        if _text(d.get("title")) or d.get("points"):
            ItineraryDay.objects.create(tour=t, day=_int(d.get("day") or n, "Day", 1), title=_text(d.get("title"), 200),
                                        points=_join(d.get("points")))
    t.rate_rows.all().delete()
    for n, r in enumerate(data.get("rates") or []):
        if r.get("pax") in (None, "") and r.get("price") in (None, ""):
            continue
        RateRow.objects.create(tour=t, table=_text(r.get("table"), 150) or "Per person rate", note=_text(r.get("note"), 200),
                               pax=_int(r.get("pax"), "Rates: guests", 1), label=_text(r.get("label"), 60),
                               price=_int(r.get("price"), "Rates: price", 0), order=n)
    t.gallery.all().delete()
    for n, src in enumerate(data.get("gallery") or []):
        if _text(src):
            TourImage.objects.create(tour=t, image_path=_text(src, 255), order=n)
    t.notes.all().delete()
    for n, note in enumerate(data.get("notes") or []):
        if _text(note.get("title")) and note.get("items"):
            TourNote.objects.create(tour=t, title=_text(note.get("title"), 150), items=_join(note.get("items")), order=n)
    return t, None


@staff_api(["GET", "POST"])
def tours(request):
    if request.method == "POST":
        t, errors = _save_tour(read_json(request))
        if errors:
            return error("Please fix the highlighted fields.", errors=errors)
        return JsonResponse(_tour_full(request, t), status=201)
    qs = Tour.objects.select_related("destination").order_by("order", "-created")
    q = _text(request.GET.get("q"))
    if q:
        qs = qs.filter(Q(title__icontains=q) | Q(location__icontains=q) | Q(destination__name__icontains=q))
    return JsonResponse({"tours": [_tour_row(request, t) for t in qs]})


@staff_api(["GET", "PUT", "PATCH", "DELETE"])
def tour(request, pk):
    t = Tour.objects.select_related("destination", "trip_type").filter(pk=pk).first()
    if not t:
        return error("Package not found.", 404)
    if request.method == "DELETE":
        t.delete()
        return JsonResponse({"status": "deleted"})
    if request.method == "PATCH":  # quick ticks / order from the list
        data = read_json(request)
        for k in TICKS:
            if k in data:
                setattr(t, k, bool(data[k]))
        if "order" in data:
            t.order = _int(data["order"], "Order", 0)
        t.save()
        return JsonResponse(_tour_row(request, t))
    if request.method == "PUT":
        t, errors = _save_tour(read_json(request), t)
        if errors:
            return error("Please fix the highlighted fields.", errors=errors)
    t = Tour.objects.prefetch_related("itinerary", "rate_rows", "gallery", "notes").get(pk=t.pk)
    return JsonResponse(_tour_full(request, t))


# --- offer banner --------------------------------------------------------------------------------------------------

@staff_api(["GET", "PUT"])
def offer(request):
    b = OfferBanner.objects.filter(pk=1).first() or OfferBanner(
        tag="Special offer for you", title="Let’s Make Your Travel Dreams Come True",
        text="Get up to 50% off on hand-picked international holiday packages when you book this season.")
    if request.method == "PUT":
        data = read_json(request)
        errors = {k: "This field is required." for k in ("tag", "title", "text") if not _text(data.get(k))}
        if errors:
            return error("Please fill in every field.", errors=errors)
        b.tag, b.title, b.text = _text(data["tag"], 60), _text(data["title"], 150), _text(data["text"])
        b.show_badge = bool(data.get("show_badge"))
        b.save()
    return JsonResponse({"tag": b.tag, "title": b.title, "text": b.text, "show_badge": b.show_badge})


# --- gallery -------------------------------------------------------------------------------------------------------

def _photo_json(request, p):
    return {"id": p.id, "src": _file_or_path(request, p.image, p.image_path), "caption": p.caption,
            "destination": p.destination.slug if p.destination else "", "is_active": p.is_active, "order": p.order}


@staff_api(["GET", "POST"])
def gallery(request):
    if request.method == "POST":
        data = read_json(request)
        src = _text(data.get("src"), 255)
        if not src:
            raise ValueError("Upload a photo first.")
        dest = Destination.objects.filter(slug=data.get("destination")).first() if data.get("destination") else None
        GalleryPhoto.objects.update(order=F("order") + 1)  # new photos go first
        p = GalleryPhoto.objects.create(image_path=src, destination=dest, caption=_text(data.get("caption"), 200),
                                        order=0, is_active=True)
        return JsonResponse(_photo_json(request, p), status=201)
    qs = GalleryPhoto.objects.select_related("destination").all()
    return JsonResponse({"photos": [_photo_json(request, p) for p in qs]})


@staff_api(["PATCH", "DELETE"])
def gallery_photo(request, pk):
    p = GalleryPhoto.objects.filter(pk=pk).first()
    if not p:
        return error("Photo not found.", 404)
    if request.method == "DELETE":
        p.delete()
        return JsonResponse({"status": "deleted"})
    data = read_json(request)
    if "caption" in data:
        p.caption = _text(data["caption"], 200)
    if "is_active" in data:
        p.is_active = bool(data["is_active"])
    if "order" in data:
        p.order = _int(data["order"], "Order", 0)
    if "destination" in data:
        p.destination = Destination.objects.filter(slug=data["destination"]).first() if data["destination"] else None
    p.save()
    return JsonResponse(_photo_json(request, p))


# --- enquiries -----------------------------------------------------------------------------------------------------

def _enquiry_row(e):
    return {"id": e.id, "reference": e.reference, "category": e.category, "category_label": e.get_category_display(),
            "status": e.status, "status_label": e.get_status_display(), "name": e.name, "email": e.email,
            "phone": e.phone, "subject": e.subject, "created": e.created.isoformat()}


@staff_api(["GET"])
def enquiries(request):
    qs = Enquiry.objects.all().order_by("-created")
    cat, st, q = request.GET.get("category"), request.GET.get("status"), _text(request.GET.get("q"))
    if cat in Category.values:
        qs = qs.filter(category=cat)
    if st in Status.values:
        qs = qs.filter(status=st)
    if q:
        qs = qs.filter(Q(name__icontains=q) | Q(email__icontains=q) | Q(phone__icontains=q) | Q(subject__icontains=q))
    page = Paginator(qs, 25).get_page(request.GET.get("page") or 1)
    counts = {c: {"total": 0, "new": 0} for c in Category.values}
    for row in Enquiry.objects.values("category").annotate(total=Count("id"), new=Count("id", filter=Q(status=Status.NEW))):
        counts[row["category"]] = {"total": row["total"], "new": row["new"]}
    return JsonResponse({
        "results": [_enquiry_row(e) for e in page.object_list],
        "total": page.paginator.count, "page": page.number, "pages": page.paginator.num_pages,
        "categories": [{"value": v, "label": l, **counts[v]} for v, l in Category.choices],
        "statuses": [{"value": v, "label": l} for v, l in Status.choices],
    })


@staff_api(["GET", "PATCH"])
def enquiry(request, pk):
    e = Enquiry.objects.select_related("tour").filter(pk=pk).first()
    if not e:
        return error("Enquiry not found.", 404)
    if request.method == "PATCH":
        data = read_json(request)
        if "status" in data:
            if data["status"] not in Status.values:
                raise ValueError("Unknown status.")
            e.status = data["status"]
        if "staff_notes" in data:
            e.staff_notes = _text(data["staff_notes"])
        e.save()
    return JsonResponse({
        **_enquiry_row(e), "message": e.message, "staff_notes": e.staff_notes, "page": e.page,
        "tour": {"title": e.tour.title, "slug": e.tour.slug} if e.tour else None,
        "details": {k: v for k, v in (e.details or {}).items()},
    })
