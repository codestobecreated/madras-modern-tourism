"""Load the website's current content into the database: python manage.py load_content

Run `python manage.py load_packages` first (gallery photos are filed under its destinations).
Safe to run again: rows are matched (by name, title, slug or photo path) and updated, never duplicated.
"""

import datetime
import json
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from content.models import AirlinePartner, BlogPost, Counter, GalleryPhoto, OfferBanner, Testimonial, VideoTestimonial
from tours.models import Destination

SEED = Path(__file__).resolve().parents[2] / "seed" / "content.json"

# Logos in the "Our Airline Partners" row today, in this order; the other logos are stored but not shown.
FEATURED_AIRLINES = ["Air India Express", "Qatar Airways", "Singapore Airlines", "Turkish Airlines", "Air Arabia"]
# Blue offer section on the home page, as written in frontend/app/home/include/offer-banner.tsx.
OFFER_BANNER = {
    "tag": "Special offer for you",
    "title": "Let’s Make Your Travel Dreams Come True",
    "text": "Get up to 50% off on hand-picked international holiday packages when you book this season.",
    "show_badge": True,
}
BLOG_YEAR = 2026


class Command(BaseCommand):
    help = "Load testimonials, offer, counters, airline partners, video testimonials, gallery and blog"

    def add_arguments(self, parser):
        parser.add_argument("--file", default=str(SEED))

    @transaction.atomic
    def handle(self, *args, **opts):
        data = json.loads(Path(opts["file"]).read_text(encoding="utf-8"))

        for i, t in enumerate(data["testimonials"]):
            Testimonial.objects.update_or_create(name=t["name"], defaults={
                "role": t["role"], "photo_path": t["image"], "text": t["text"], "order": i, "is_active": True})

        for i, v in enumerate(data["videoReviews"]):
            VideoTestimonial.objects.update_or_create(name=v["name"], trip=v["trip"], defaults={
                "photo_path": v["image"], "poster_path": v["poster"], "video_path": v.get("video", ""),
                "duration": v.get("duration", ""), "quote": v["quote"], "order": i, "is_active": True})

        if not OfferBanner.objects.exists():  # never overwrite edits made in the admin
            OfferBanner(**OFFER_BANNER).save()

        for i, c in enumerate(data["counters"]):
            Counter.objects.update_or_create(label=c["label"], defaults={
                "value": c["value"], "suffix": c["suffix"], "decimals": c["decimals"], "icon": c["icon"],
                "order": i, "is_active": True})

        rest = [a["name"] for a in data["airlines"] if a["name"] not in FEATURED_AIRLINES]
        order = {name: i for i, name in enumerate(FEATURED_AIRLINES + rest)}
        for a in data["airlines"]:
            AirlinePartner.objects.update_or_create(name=a["name"], defaults={
                "logo_path": a["logo"], "order": order[a["name"]], "is_active": a["name"] in FEATURED_AIRLINES})

        dests = {d.slug: d for d in Destination.objects.all()}
        missing = {p["destination"] for p in data["gallery"] if p["destination"] != "guests"} - set(dests)
        if missing:
            self.stderr.write(f"Run load_packages first; missing destinations: {', '.join(sorted(missing))}")
        for i, p in enumerate(data["gallery"]):
            GalleryPhoto.objects.update_or_create(image_path=p["src"], defaults={
                "destination": dests.get(p["destination"]), "caption": p["caption"], "order": i, "is_active": True})

        for i, p in enumerate(data["posts"]):
            month = datetime.datetime.strptime(p["month"], "%b").month
            BlogPost.objects.update_or_create(slug=p["slug"], defaults={
                "title": p["title"], "date": datetime.date(BLOG_YEAR, month, int(p["date"])), "author": p["author"],
                "image_path": p["image"], "excerpt": p["excerpt"], "body": "\n\n".join(p["body"]),
                "show_on_home": True, "order": i, "is_active": True})

        self.stdout.write(self.style.SUCCESS(
            f"Loaded {len(data['testimonials'])} testimonials, {len(data['videoReviews'])} video testimonials, "
            f"offer banner, {len(data['counters'])} counters, {len(data['airlines'])} airline logos "
            f"({len(FEATURED_AIRLINES)} shown), {len(data['gallery'])} gallery photos, {len(data['posts'])} blog posts"
        ))
