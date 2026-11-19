"""Load the website's current packages into the database: python manage.py load_packages

Safe to run again: packages, destinations and trip types are matched by slug and updated.
The first three packages are ticked as Featured Tours, like the home page today.
"""

import json
import re
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from tours.models import Destination, ItineraryDay, RateRow, Tour, TourImage, TourNote, TripType

SEED = Path(__file__).resolve().parents[2] / "seed" / "packages.json"


class Command(BaseCommand):
    help = "Load the packages exported from the website into the database"

    def add_arguments(self, parser):
        parser.add_argument("--file", default=str(SEED))

    @transaction.atomic
    def handle(self, *args, **opts):
        data = json.loads(Path(opts["file"]).read_text(encoding="utf-8"))

        for i, d in enumerate(data["destinations"]):
            Destination.objects.update_or_create(slug=d["slug"], defaults={
                "name": d["name"], "country": d.get("country", ""), "label": d.get("subtitle", "TRAVEL TO"),
                "image_path": d.get("image", ""), "text": d.get("text", ""), "order": i,
            })
        for i, t in enumerate(data["types"]):
            TripType.objects.update_or_create(slug=t["slug"], defaults={
                "name": t["title"], "icon": t.get("icon", ""), "text": t.get("text", ""), "order": i,
            })

        for i, t in enumerate(data["tours"]):
            m = re.match(r"(\d+)\s*Days?\D+(\d+)\s*Nights?", t.get("duration", ""))
            days, nights = (int(m[1]), int(m[2])) if m else (1, 0)
            tour, _ = Tour.objects.update_or_create(slug=t["slug"], defaults={
                "title": t["title"], "short_text": t.get("text", ""), "location": t.get("location", ""),
                "destination": Destination.objects.get(slug=t["destination"]),
                "trip_type": TripType.objects.get(slug=t["type"]),
                "image_path": t.get("image", ""), "days": days, "nights": nights,
                "group_size": t.get("group", "2+"), "price": t["price"], "old_price": t.get("oldPrice"),
                "currency": t.get("currency", "INR"), "badge": t.get("badge", ""),
                "rating": t.get("rating", 0), "reviews": t.get("reviews", 0), "video": t.get("video", ""),
                "overview": t.get("overview", ""),
                "highlights": "\n".join(t.get("highlights", [])),
                "includes": "\n".join(t.get("includes", [])),
                "excludes": "\n".join(t.get("excludes", [])),
                "hotels": "\n".join(t.get("hotels", [])),
                "is_featured": i < 3, "order": i,
            })
            tour.itinerary.all().delete()
            for n, day in enumerate(t.get("itinerary", []), start=1):
                num = re.search(r"\d+", day.get("day", "")) or None
                ItineraryDay.objects.create(tour=tour, day=int(num[0]) if num else n, title=day["title"],
                                            points="\n".join(day.get("points", [])))
            tour.gallery.all().delete()
            for n, path in enumerate(t.get("gallery", [])):
                TourImage.objects.create(tour=tour, image_path=path, order=n)
            tour.rate_rows.all().delete()
            n = 0
            for table in t.get("rates", []) or []:
                for row in table["rows"]:
                    RateRow.objects.create(tour=tour, table=table["title"], note=table.get("note", ""),
                                           pax=row["pax"], label=row.get("label", ""), price=row["price"], order=n)
                    n += 1
            tour.notes.all().delete()
            for n, note in enumerate(t.get("notes", []) or []):
                TourNote.objects.create(tour=tour, title=note["title"], items="\n".join(note["items"]), order=n)

        self.stdout.write(self.style.SUCCESS(
            f"Loaded {len(data['tours'])} packages, {len(data['destinations'])} destinations, {len(data['types'])} trip types"
        ))
