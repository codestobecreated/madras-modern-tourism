import json

from django.core.management import call_command
from django.test import TestCase

from .management.commands.load_site import SEED
from .models import MenuItem, Office


class SiteApiTests(TestCase):
    """The API must return exactly what the website shows today."""

    @classmethod
    def setUpTestData(cls):
        call_command("load_site", verbosity=0)
        call_command("load_site", verbosity=0)  # running twice must not duplicate anything
        cls.seed = json.loads(SEED.read_text(encoding="utf-8"))

    def get(self, url):
        r = self.client.get(url)
        self.assertEqual(r.status_code, 200, url)
        return r.json()

    def test_site_matches_the_website(self):
        site = self.get("/api/site/")
        self.assertEqual(site["contact"], self.seed["contact"])
        self.assertEqual(site["socials"], self.seed["socials"])
        self.assertEqual(site["offices"], self.seed["offices"])
        self.assertEqual(site["hours"], self.seed["hours"])
        self.assertEqual(site["navItems"], self.seed["navItems"])

    def test_policy_pages_match_the_website(self):
        for slug, page in self.seed["legal"].items():
            self.assertEqual(self.get(f"/api/legal/{slug}/"), page, slug)
        self.assertEqual(self.client.get("/api/legal/nope/").status_code, 404)

    def test_hidden_rows_disappear(self):
        Office.objects.filter(key="uae").update(is_active=False)
        self.assertEqual([o["key"] for o in self.get("/api/site/")["offices"]], ["india"])
        MenuItem.objects.filter(label="Ticketing").update(is_active=False)
        services = next(i for i in self.get("/api/site/")["navItems"] if i["label"] == "Services")
        self.assertNotIn("Ticketing", [c["label"] for c in services["children"]])
