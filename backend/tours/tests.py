import json

from django.core.management import call_command
from django.test import TestCase

from .management.commands.load_packages import SEED
from .models import Tour

FIELDS = ["title", "text", "image", "duration", "group", "location", "price", "destination", "type",
          "overview", "highlights", "itinerary", "includes", "excludes", "gallery"]


class ApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("load_packages", verbosity=0)
        cls.seed = json.loads(SEED.read_text(encoding="utf-8"))

    def get(self, url):
        r = self.client.get(url)
        self.assertEqual(r.status_code, 200, url)
        return r.json()

    def test_detail_matches_website_data(self):
        for src in self.seed["tours"]:
            got = self.get(f"/api/tours/{src['slug']}/")
            for f in FIELDS:
                self.assertEqual(got[f], src[f], f"{src['slug']}: {f}")
            self.assertEqual(got["currency"], src.get("currency", "INR"))
            self.assertEqual(got["hotels"], src.get("hotels", []))
            self.assertEqual(got["notes"], src.get("notes", []))
            want_rates = [{"title": r["title"], "note": r.get("note"), "rows": r["rows"]} for r in src.get("rates", [])]
            self.assertEqual(got["rates"], want_rates, src["slug"])

    def test_ticks_control_sections(self):
        bali = Tour.objects.get(slug="bali-3-nights-4-days")
        self.assertIn(bali.slug, [t["slug"] for t in self.get("/api/tours/featured/")["tours"]])
        self.assertEqual(len(self.get("/api/tours/")["tours"]), len(self.seed["tours"]))

        bali.is_featured = bali.show_on_tours_page = False
        bali.save()
        self.assertNotIn(bali.slug, [t["slug"] for t in self.get("/api/tours/featured/")["tours"]])
        self.assertNotIn(bali.slug, [t["slug"] for t in self.get("/api/tours/")["tours"]])
        self.get(f"/api/tours/{bali.slug}/")  # its own page still works

        dest = {d["slug"]: d for d in self.get("/api/destinations/")["destinations"]}
        self.assertEqual(dest["bali"]["listings_count"], 2)
        Tour.objects.filter(destination__slug="bali").update(show_in_destination_list=False)
        self.assertNotIn("bali", [d["slug"] for d in self.get("/api/destinations/")["destinations"]])

        Tour.objects.filter(destination__slug="bali").update(show_in_search=False)
        self.assertNotIn("bali", [l["slug"] for l in self.get("/api/hero-filters/")["locations"]])

        Tour.objects.filter(slug="bali-4-nights-5-days").update(is_published=False)
        self.assertEqual(self.client.get("/api/tours/bali-4-nights-5-days/").status_code, 404)

    def test_lists_keep_the_website_order(self):
        want = [d["slug"] for d in self.seed["destinations"]]
        got = [d["slug"] for d in self.get("/api/destinations/")["destinations"]]
        self.assertEqual(got, [s for s in want if s in got])
        got = [d["slug"] for d in self.get("/api/hero-filters/")["locations"]]
        self.assertEqual(got, [s for s in want if s in got])

    def test_tours_page_filter_names_come_from_packages(self):
        data = self.get("/api/tours/")
        used = {t["destination"] for t in data["tours"]}
        want = [d for d in self.seed["destinations"] if d["slug"] in used]
        self.assertEqual(data["destinations"], [{"slug": d["slug"], "name": d["name"], "country": d["country"]} for d in want])
        types = {t["type"] for t in data["tours"]}
        self.assertEqual(data["trip_types"], [{"slug": t["slug"], "title": t["title"], "icon": t["icon"]} for t in self.seed["types"] if t["slug"] in types])

    def test_filters(self):
        aed = self.get("/api/tours/?currency=AED")["tours"]
        self.assertTrue(aed and all(t["currency"] == "AED" for t in aed))
        short = self.get("/api/tours/?days=0-4")["tours"]
        self.assertTrue(short and all(t["days"] <= 4 for t in short))
        bali = self.get("/api/tours/?destination=bali&type=beach")["tours"]
        self.assertEqual([t["slug"] for t in bali], ["bali-3-nights-4-days"])

    def test_cors_for_website(self):
        r = self.client.get("/api/tours/", HTTP_ORIGIN="http://staging.madrasmoderntourism.com")
        self.assertEqual(r["Access-Control-Allow-Origin"], "http://staging.madrasmoderntourism.com")
        r = self.client.get("/api/tours/", HTTP_ORIGIN="http://evil.example")
        self.assertNotIn("Access-Control-Allow-Origin", r)
