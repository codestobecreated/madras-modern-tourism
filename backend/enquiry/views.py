"""POST /api/enquiry/<category>/ - the website's forms send their fields here (JSON or form-encoded).

Answers 201 {"status": "success", "reference": "MMT-000123"} or 400 {"status": "error", "errors": {field: message}}.
"""

import json
import re

from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from tours.models import Tour

from .models import Category, Enquiry

MAX_BODY = 20_000
MAX_FIELDS = 40
MAX_VALUE = 3_000
RATE_LIMIT = 30  # submissions per IP per hour
HONEYPOT = "website"  # hidden field real visitors leave empty
SECRET_KEYS = re.compile(r"pass(word)?|otp|token|code|captcha|card|cvv", re.I)
PHONE = re.compile(r"^\+?[\d\s\-()]{7,20}$")

CONTACT = ["name", "phone", "email"]
REQUIRED = {
    Category.TOUR_BOOKING: CONTACT,
    Category.BOOK_NOW: CONTACT,
    Category.CUSTOM_TOUR: CONTACT,
    Category.CONTACT: CONTACT + ["message"],
    Category.TRAVEL_INSURANCE: CONTACT,
    Category.VISA: CONTACT,
    Category.TRANSPORT: CONTACT,
    Category.HOTEL: CONTACT,
    Category.TICKETING: CONTACT,
    Category.UMRAH: CONTACT,
    Category.PASSPORT: CONTACT,
    Category.WELCOME_POPUP: [],  # email or phone, checked below
    Category.NEWSLETTER: ["email"],
    Category.FEEDBACK: ["rating", "message"],
}

# What the "Summary" column shows for each form (first non-empty field wins).
SUMMARY_FIELDS = {
    Category.TOUR_BOOKING: ["tour"],
    Category.BOOK_NOW: ["tour", "destination"],
    Category.CUSTOM_TOUR: ["places"],
    Category.CONTACT: ["subject"],
    Category.TRAVEL_INSURANCE: ["destination", "plan"],
    Category.VISA: ["destination", "visaType"],
    Category.TRANSPORT: ["pickup"],
    Category.HOTEL: ["city"],
    Category.TICKETING: ["from"],
    Category.UMRAH: ["package", "from"],
    Category.PASSPORT: ["serviceType"],
}


def _category(slug):
    value = slug.replace("-", "_")
    return Category(value) if value in Category.values else None


def _client_ip(request):
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
    return (forwarded.split(",")[0].strip() if forwarded else request.META.get("REMOTE_ADDR")) or None


def _read(request):
    if request.content_type == "application/json":
        data = json.loads(request.body or b"{}")
        if not isinstance(data, dict):
            raise ValueError("JSON object expected")
        return data
    return {k: (v if len(v) > 1 else v[0]) for k, v in request.POST.lists()}


def _clean(data):
    """Keep simple values only; drop secrets (passwords, codes) and oversize input."""
    out = {}
    for key, value in list(data.items())[:MAX_FIELDS]:
        key = str(key)[:60]
        if SECRET_KEYS.search(key) or key == HONEYPOT:
            continue
        if isinstance(value, list):
            value = [str(v)[:200] for v in value[:30] if isinstance(v, (str, int, float))]
        elif isinstance(value, bool) or value is None:
            pass
        elif isinstance(value, (int, float)):
            pass
        else:
            value = str(value).strip()[:MAX_VALUE]
        out[key] = value
    return out


def _text(value):
    if isinstance(value, list):
        return ", ".join(value)
    return "" if value is None else str(value).strip()


@csrf_exempt
@require_POST
def submit(request, category):
    cat = _category(category)
    if not cat:
        return JsonResponse({"status": "error", "errors": {"category": "Unknown form."}}, status=404)
    if len(request.body) > MAX_BODY:
        return JsonResponse({"status": "error", "errors": {"form": "Too much data."}}, status=413)
    try:
        raw = _read(request)
    except (ValueError, UnicodeDecodeError):
        return JsonResponse({"status": "error", "errors": {"form": "Could not read the form."}}, status=400)

    # Bots fill every field, including the hidden one: pretend it worked and keep nothing.
    if _text(raw.get(HONEYPOT)):
        return JsonResponse({"status": "success", "reference": "MMT-000000"}, status=201)

    ip = _client_ip(request)
    key = f"enquiry-rate:{ip}"
    count = cache.get(key, 0)
    if count >= RATE_LIMIT:
        return JsonResponse({"status": "error", "errors": {"form": "Too many submissions. Please call or WhatsApp us."}}, status=429)

    data = _clean(raw)
    # Feedback sends one "contact" box that can hold an email or a phone number.
    if cat == Category.FEEDBACK and data.get("contact") and not (data.get("email") or data.get("phone")):
        data["email" if "@" in _text(data["contact"]) else "phone"] = data["contact"]

    errors = {}
    for field in REQUIRED[cat]:
        if not _text(data.get(field)):
            errors[field] = "This field is required."
    if cat == Category.WELCOME_POPUP and not (_text(data.get("email")) or _text(data.get("phone"))):
        errors["email"] = "Enter an email or a phone number."
    email = _text(data.get("email"))
    if email:
        try:
            validate_email(email)
        except ValidationError:
            errors["email"] = "Enter a valid email address."
    phone = _text(data.get("phone"))
    if phone and not PHONE.match(phone):
        errors["phone"] = "Enter a valid phone number."
    rating = None
    if data.get("rating") not in (None, ""):
        try:
            rating = int(data["rating"])
            if not 1 <= rating <= 5:
                raise ValueError
        except (TypeError, ValueError):
            errors["rating"] = "Choose 1 to 5 stars."
    if errors:
        return JsonResponse({"status": "error", "errors": errors}, status=400)

    tour = None
    if data.get("tour"):
        tour = Tour.objects.filter(slug=_text(data["tour"])).first()
    summary = next((_text(data[f]) for f in SUMMARY_FIELDS.get(cat, []) if _text(data.get(f))), "")
    if tour and cat in (Category.TOUR_BOOKING, Category.BOOK_NOW):
        summary = tour.title
    if cat == Category.TRANSPORT and data.get("drop"):
        summary = f"{summary} → {_text(data['drop'])}"
    if cat == Category.TICKETING and data.get("to"):
        summary = f"{_text(data.get('mode'))} {summary} → {_text(data['to'])}".strip()

    enquiry = Enquiry.objects.create(
        category=cat,
        name=_text(data.get("name"))[:150],
        email=email[:254],
        phone=phone[:40],
        subject=summary[:255],
        message=_text(data.get("message") or data.get("notes")),
        tour=tour,
        rating=rating,
        details={k: v for k, v in data.items() if k not in ("page",)},
        page=_text(data.get("page"))[:300] or request.headers.get("Referer", "")[:300],
        ip_address=ip,
    )
    cache.set(key, count + 1, 3600)
    return JsonResponse({"status": "success", "reference": enquiry.reference}, status=201)
