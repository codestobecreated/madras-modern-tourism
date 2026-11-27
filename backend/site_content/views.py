"""Read-only API with the same field names as the website's data.ts (contact, offices, socials, navItems)."""

from django.http import Http404, JsonResponse
from django.views.decorators.http import require_GET

from .models import LegalPage, MenuItem, Office, OfficeHour, SiteSettings, lines


def _menu():
    items = list(MenuItem.objects.filter(is_active=True).order_by("order", "id"))
    by_parent = {}
    for m in items:
        by_parent.setdefault(m.parent_id, []).append(m)

    def node(m):
        out = {"label": m.label, "href": m.href}
        kids = by_parent.get(m.id)
        if kids:
            out["children"] = [node(k) for k in kids]
        return out

    return [node(m) for m in by_parent.get(None, [])]


@require_GET
def site(request):
    s = SiteSettings.objects.filter(pk=1).first()
    if not s:
        raise Http404("Contact details not set")
    return JsonResponse({
        "contact": {"address": s.address, "email": s.email, "phone": s.phone},
        "socials": {"instagram": s.instagram},
        "offices": [
            {"key": o.key, "name": o.name, "legal": o.legal_name, "city": o.city, "address": o.address,
             "phones": lines(o.phones), "emails": lines(o.emails), "whatsapp": o.whatsapp, "map": o.map_url}
            for o in Office.objects.filter(is_active=True)
        ],
        "hours": [{"day": h.day, "time": h.time} for h in OfficeHour.objects.all()],
        "navItems": _menu(),
    })


@require_GET
def legal(request, slug):
    page = LegalPage.objects.filter(slug=slug).prefetch_related("sections").first()
    if not page:
        raise Http404("Policy page not found")
    return JsonResponse({
        "updated": page.updated,
        "intro": page.intro,
        "sections": [{"id": s.anchor, "title": s.title, "body": s.blocks()} for s in page.sections.all()],
    })
