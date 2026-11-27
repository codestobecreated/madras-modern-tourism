"""Load the website's contact details, offices, office hours, header menu and policy pages: python manage.py load_site

Safe to run again: rows are matched (offices by key, menu by label and parent, policy sections by anchor) and updated.
"""

import json
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from site_content.models import LegalPage, LegalSection, MenuItem, Office, OfficeHour, SiteSettings

SEED = Path(__file__).resolve().parents[2] / "seed" / "site.json"


def body_text(blocks):
    """Policy blocks -> admin text: paragraphs apart by an empty line, lists as '- ' lines."""
    return "\n\n".join("\n".join(f"- {li}" for li in b) if isinstance(b, list) else b for b in blocks)


class Command(BaseCommand):
    help = "Load contact details, offices, office hours, header menu and policy pages"

    def add_arguments(self, parser):
        parser.add_argument("--file", default=str(SEED))

    @transaction.atomic
    def handle(self, *args, **opts):
        data = json.loads(Path(opts["file"]).read_text(encoding="utf-8"))

        c = data["contact"]
        SiteSettings(pk=1, address=c["address"], email=c["email"], phone=c["phone"],
                     instagram=data["socials"].get("instagram", "")).save()

        for i, o in enumerate(data["offices"]):
            Office.objects.update_or_create(key=o["key"], defaults={
                "name": o["name"], "legal_name": o["legal"], "city": o["city"], "address": o["address"],
                "phones": "\n".join(o["phones"]), "emails": "\n".join(o["emails"]), "whatsapp": o["whatsapp"],
                "map_url": o["map"], "order": i, "is_active": True})

        OfficeHour.objects.all().delete()
        for i, h in enumerate(data["hours"]):
            OfficeHour.objects.create(day=h["day"], time=h["time"], order=i)

        def add_menu(items, parent=None):
            for i, item in enumerate(items):
                m, _ = MenuItem.objects.update_or_create(label=item["label"], parent=parent,
                                                         defaults={"href": item["href"], "order": i, "is_active": True})
                add_menu(item.get("children", []), m)

        add_menu(data["navItems"])

        for slug, page in data["legal"].items():
            lp, _ = LegalPage.objects.update_or_create(slug=slug, defaults={"updated": page["updated"], "intro": page["intro"]})
            for i, s in enumerate(page["sections"]):
                LegalSection.objects.update_or_create(page=lp, anchor=s["id"], defaults={
                    "title": s["title"], "body": body_text(s["body"]), "order": i})

        self.stdout.write(self.style.SUCCESS(
            f"Loaded contact details, {len(data['offices'])} offices, {len(data['hours'])} office-hours rows, "
            f"{MenuItem.objects.count()} menu items, {len(data['legal'])} policy pages"))
