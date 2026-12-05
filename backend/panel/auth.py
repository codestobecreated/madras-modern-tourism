"""Staff sign-in for the website's client panel (/dashboard).

The panel uses the same user accounts as the Django admin: only active staff users can sign in. After a sign-in the
browser gets a signed token (valid TOKEN_HOURS) that it sends as `Authorization: Bearer <token>`. Tokens carry the
user id and a fragment of the password hash, so changing the password or removing staff status ends the session.
"""

import functools
import json

from django.contrib.auth import get_user_model
from django.core import signing
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt

TOKEN_HOURS = 12
_SALT = "mmt.panel.token"


def _fingerprint(user):
    return user.password[-12:]


def make_token(user):
    return signing.dumps({"u": user.pk, "p": _fingerprint(user)}, salt=_SALT, compress=True)


def user_from_token(token):
    try:
        data = signing.loads(token, salt=_SALT, max_age=TOKEN_HOURS * 3600)
    except signing.BadSignature:
        return None
    user = get_user_model().objects.filter(pk=data.get("u"), is_active=True, is_staff=True).first()
    if not user or _fingerprint(user) != data.get("p"):
        return None
    return user


def error(message, status=400, **extra):
    return JsonResponse({"status": "error", "message": message, **extra}, status=status)


def read_json(request):
    """The request's JSON body as a dict (raises ValueError when it is not one)."""
    if len(request.body) > 200_000:
        raise ValueError("Too much data.")
    data = json.loads(request.body or b"{}")
    if not isinstance(data, dict):
        raise ValueError("JSON object expected.")
    return data


def staff_api(methods):
    """View decorator: allowed HTTP methods, a valid staff token, JSON errors instead of HTML."""

    def decorate(view):
        @csrf_exempt  # token in a header, not a cookie: no CSRF risk
        @functools.wraps(view)
        def wrapper(request, *args, **kwargs):
            if request.method not in methods:
                return error("Method not allowed.", 405)
            header = request.headers.get("Authorization", "")
            user = user_from_token(header[7:]) if header.startswith("Bearer ") else None
            if not user:
                return error("Please sign in again.", 401)
            request.panel_user = user
            try:
                return view(request, *args, **kwargs)
            except ValueError as e:
                return error(str(e) or "Invalid data.")

        return wrapper

    return decorate
