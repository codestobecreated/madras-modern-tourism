"""Customer accounts API, called by the website's browser code (backend URL from frontend/app/lib/base-url.ts).

POST /api/accounts/register/  {email, phone, password, name?, source?}  -> 201 {"user": {...}} | 409 already registered
POST /api/accounts/login/     {email, password}                        -> 200 {"user": {...}} | 401
"""

import json
import re

from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from .models import Customer

PHONE = re.compile(r"^\+?[\d\s\-()]{7,20}$")
MIN_PASSWORD = 6
LOGIN_LIMIT = 10  # failed logins per IP per 15 minutes
SIGNUP_LIMIT = 20  # sign-ups per IP per hour


def _ip(request):
    fwd = request.META.get("HTTP_X_FORWARDED_FOR", "")
    return fwd.split(",")[0].strip() if fwd else request.META.get("REMOTE_ADDR", "")


def _body(request):
    if len(request.body) > 5000:
        raise ValueError("too large")
    data = json.loads(request.body or b"{}") if request.content_type == "application/json" else request.POST.dict()
    if not isinstance(data, dict):
        raise ValueError("object expected")
    return {k: (v.strip() if isinstance(v, str) else v) for k, v in data.items()}


def _error(errors, status=400):
    return JsonResponse({"status": "error", "errors": errors}, status=status)


def _limited(key, limit, seconds):
    count = cache.get(key, 0)
    if count >= limit:
        return True
    cache.set(key, count + 1, seconds)
    return False


def _name_from_email(email):
    base = re.sub(r"\d+", "", re.sub(r"[._-]+", " ", email.split("@")[0])).strip()
    return base.title() or "Traveller"


@csrf_exempt
@require_POST
def register(request):
    try:
        data = _body(request)
    except (ValueError, UnicodeDecodeError):
        return _error({"form": "Could not read the form."})
    email = str(data.get("email", "")).lower()
    phone = str(data.get("phone", ""))
    password = str(data.get("password", ""))
    errors = {}
    try:
        validate_email(email)
    except ValidationError:
        errors["email"] = "Please enter a valid email address."
    if len(re.sub(r"\D", "", phone)) < 10 or not PHONE.match(phone):
        errors["phone"] = "Please enter a phone number with at least 10 digits."
    if len(password) < MIN_PASSWORD:
        errors["password"] = f"Password must be at least {MIN_PASSWORD} characters."
    if errors:
        return _error(errors)
    if _limited(f"signup:{_ip(request)}", SIGNUP_LIMIT, 3600):
        return _error({"form": "Too many sign-ups. Please try again later."}, 429)

    existing = Customer.objects.filter(email=email).first()
    if existing and existing.has_password:
        return _error({"email": "This email is already registered. Please sign in."}, 409)
    source = data.get("source") if data.get("source") in ("popup", "register") else "popup"
    customer = existing or Customer(email=email, source=source)
    customer.phone = phone
    customer.name = str(data.get("name") or customer.name or _name_from_email(email))[:150]
    customer.set_password(password)
    customer.last_login = timezone.now()
    try:
        customer.save()
    except IntegrityError:
        return _error({"email": "This email is already registered. Please sign in."}, 409)
    return JsonResponse({"status": "success", "user": customer.public()}, status=201)


@csrf_exempt
@require_POST
def login(request):
    try:
        data = _body(request)
    except (ValueError, UnicodeDecodeError):
        return _error({"form": "Could not read the form."})
    key = f"login-fail:{_ip(request)}"
    if cache.get(key, 0) >= LOGIN_LIMIT:
        return _error({"password": "Too many attempts. Please wait 15 minutes and try again."}, 429)
    email = str(data.get("email", "")).lower()
    customer = Customer.objects.filter(email=email, is_active=True).first()
    if not customer or not customer.check_password(str(data.get("password", ""))):
        cache.set(key, cache.get(key, 0) + 1, 900)
        return _error({"password": "Email or password is not correct."}, 401)
    customer.last_login = timezone.now()
    customer.save(update_fields=["last_login"])
    return JsonResponse({"status": "success", "user": customer.public()})
