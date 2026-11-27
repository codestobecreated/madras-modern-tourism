"""Read-only JSON API for the website. Field names match the frontend's Tour / TourDetail types."""

from django.db.models import Count, Q
from django.http import Http404, JsonResponse
from django.views.decorators.http import require_GET

from .models import Destination, Tour, TripType, lines


def _image(request, obj):
    if obj.image:
        return request.build_absolute_uri(obj.image.url)
    return obj.image_path or ""


def _range(value):
    """'4-7' -> (4, 7); '10000' -> (10000, None); anything else -> (None, None)."""
    try:
        low, _, high = (value or "").partition("-")
        return int(low), (int(high) if high else None)
    except ValueError:
        return None, None


def tour_card(request, t):
    return {
        "slug": t.slug,
        "title": t.title,
        "text": t.short_text,
        "image": _image(request, t),
        "rating": float(t.rating),
        "reviews": t.reviews,
        "duration": t.duration,
        "days": t.days,
        "nights": t.nights,
        "group": t.group_size,
        "location": t.location,
        "price": t.price,
        "oldPrice": t.old_price,
        "badge": t.badge or None,
        "currency": t.currency,
        "destination": t.destination.slug,
        "type": t.trip_type.slug,
        "featured": t.is_featured,
    }


def tour_detail(request, t):
    tables = {}
    for r in t.rate_rows.all():
        table = tables.setdefault(r.table, {"title": r.table, "note": r.note or None, "rows": []})
        table["note"] = table["note"] or r.note or None
        table["rows"].append({"pax": r.pax, "price": r.price, **({"label": r.label} if r.label else {})})
    return {
        **tour_card(request, t),
        "overview": t.overview,
        "highlights": lines(t.highlights),
        "itinerary": [{"day": f"Day {d.day}", "title": d.title, "points": lines(d.points)} for d in t.itinerary.all()],
        "includes": lines(t.includes),
        "excludes": lines(t.excludes),
        "hotels": lines(t.hotels),
        "gallery": [u for u in (_image(request, g) for g in t.gallery.all()) if u],
        "rates": list(tables.values()),
        "video": t.video or None,
        "notes": [{"title": n.title, "items": lines(n.items)} for n in t.notes.all()],
    }


def published():
    return Tour.objects.filter(is_published=True).select_related("destination", "trip_type")


@require_GET
def tours(request):
    """Tours page. Filters: ?destination=bali&type=beach&days=4-7&price=5000-9999&currency=INR"""
    qs = published().filter(show_on_tours_page=True)
    p = request.GET
    if p.get("destination"):
        qs = qs.filter(destination__slug=p["destination"])
    if p.get("type"):
        qs = qs.filter(trip_type__slug=p["type"])
    if p.get("currency"):
        qs = qs.filter(currency=p["currency"].upper())
    low, high = _range(p.get("days"))
    if low is not None:
        qs = qs.filter(days__gte=low, **({"days__lte": high} if high else {}))
    low, high = _range(p.get("price"))
    if low is not None:
        qs = qs.filter(price__gte=low, **({"price__lte": high} if high else {}))
    tours_list = list(qs)
    # Filter names for the tours page, taken from these packages (in the admin's destination / trip type order).
    dests = sorted({t.destination for t in tours_list}, key=lambda d: (d.order, d.name))
    types = sorted({t.trip_type for t in tours_list}, key=lambda ty: (ty.order, ty.name))
    return JsonResponse({
        "tours": [tour_card(request, t) for t in tours_list],
        "destinations": [{"slug": d.slug, "name": d.name, "country": d.country} for d in dests],
        "trip_types": [{"slug": ty.slug, "title": ty.name, "icon": ty.icon} for ty in types],
    })


@require_GET
def featured(request):
    return JsonResponse({"tours": [tour_card(request, t) for t in published().filter(is_featured=True)]})


@require_GET
def tour(request, slug):
    t = published().prefetch_related("itinerary", "gallery", "rate_rows", "notes").filter(slug=slug).first()
    if not t:
        raise Http404("Package not found")
    return JsonResponse(tour_detail(request, t))


def _listed_destinations():
    listed = Q(tours__is_published=True, tours__show_in_destination_list=True)
    # GROUP BY queries drop the model's default ordering, so it is set here explicitly.
    return (
        Destination.objects.annotate(listings_count=Count("tours", filter=listed))
        .filter(listings_count__gt=0)
        .order_by("order", "name")
    )


@require_GET
def destinations(request):
    """Home Destination List: destinations with at least one ticked package, and how many."""
    items = [
        {
            "id": d.id,
            "name": d.name,
            "slug": d.slug,
            "country": d.country,
            "subtitle": d.label,
            "text": d.text,
            "listings_count": d.listings_count,
            "image_url": _image(request, d),
            "card_style": "blue" if i % 2 else "orange",
        }
        for i, d in enumerate(_listed_destinations())
    ]
    # "locations" is the key the current home page reads; "destinations" is the clearer name.
    return JsonResponse({"destinations": items, "locations": items})


@require_GET
def hero_filters(request):
    """Options for the hero search bar, taken from packages ticked for search."""
    searchable = Tour.objects.filter(is_published=True, show_in_search=True)
    locs = Destination.objects.filter(tours__in=searchable).distinct().order_by("order", "name")
    types = TripType.objects.filter(tours__in=searchable).distinct().order_by("order", "name")
    days = sorted(set(searchable.values_list("days", flat=True)))
    return JsonResponse({
        "locations": [{"id": d.id, "name": d.name, "slug": d.slug, "children": []} for d in locs],
        "trip_types": [{"id": t.id, "name": t.name, "slug": t.slug, "icon": t.icon} for t in types],
        "days": days,
    })
