from django.conf import settings
from django.http import HttpResponse


class ApiCorsMiddleware:
    """Lets the website (another domain or port) call /api/: read the content, POST its forms, and use the client
    panel (/api/panel/, signed-in staff with a Bearer token)."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        origin = request.headers.get("Origin")
        allowed = request.path.startswith("/api/") and origin in settings.CORS_ALLOWED_ORIGINS
        # Browsers ask first (preflight) before POSTing JSON to another origin.
        if allowed and request.method == "OPTIONS":
            response = HttpResponse(status=204)
        else:
            response = self.get_response(request)
        if allowed:
            response["Access-Control-Allow-Origin"] = origin
            response["Access-Control-Allow-Methods"] = "GET, POST, PUT, PATCH, DELETE, OPTIONS"
            response["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
            response["Access-Control-Max-Age"] = "86400"
            response["Vary"] = "Origin"
        return response
