import io
import json
import shutil
import tempfile

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import TestCase, override_settings
from PIL import Image

from content.models import GalleryPhoto, OfferBanner
from enquiry.models import Category, Enquiry, Status
from tours.models import Tour

MEDIA = tempfile.mkdtemp()
ORIGIN = "http://localhost:3000"


@override_settings(MEDIA_ROOT=MEDIA)
class PanelApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("load_packages", verbosity=0)
        call_command("load_content", verbosity=0)
        User = get_user_model()
        cls.staff = User.objects.create_user("staff", "staff@example.com", "pass-123-xyz", is_staff=True)
        User.objects.create_user("customer", "c@example.com", "pass-123-xyz")  # not staff

    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(MEDIA, ignore_errors=True)

    def setUp(self):
        cache.clear()
        r = self.client.post("/api/panel/login/", json.dumps({"username": "staff", "password": "pass-123-xyz"}),
                             content_type="application/json")
        self.assertEqual(r.status_code, 200)
        self.auth = {"HTTP_AUTHORIZATION": f"Bearer {r.json()['token']}"}

    def api(self, method, url, data=None, **extra):
        body = json.dumps(data) if data is not None else None
        return getattr(self.client, method)(url, body, content_type="application/json", **self.auth, **extra) if body \
            else getattr(self.client, method)(url, **self.auth, **extra)

    # --- sign-in ---
    def test_login_rules(self):
        post = lambda d: self.client.post("/api/panel/login/", json.dumps(d), content_type="application/json")
        self.assertEqual(post({"username": "staff@example.com", "password": "pass-123-xyz"}).status_code, 200)  # email works
        self.assertEqual(post({"username": "staff", "password": "wrong"}).status_code, 401)
        self.assertEqual(post({"username": "customer", "password": "pass-123-xyz"}).status_code, 401)  # not staff
        self.assertEqual(self.client.get("/api/panel/tours/").status_code, 401)  # no token
        self.assertEqual(self.client.get("/api/panel/tours/", HTTP_AUTHORIZATION="Bearer junk").status_code, 401)

    def test_password_change_ends_session(self):
        self.assertEqual(self.api("get", "/api/panel/me/").status_code, 200)
        self.staff.set_password("new-pass-456")
        self.staff.save()
        self.assertEqual(self.api("get", "/api/panel/me/").status_code, 401)

    def test_login_attempts_limited(self):
        for _ in range(10):
            self.client.post("/api/panel/login/", json.dumps({"username": "staff", "password": "x"}), content_type="application/json")
        r = self.client.post("/api/panel/login/", json.dumps({"username": "staff", "password": "pass-123-xyz"}),
                             content_type="application/json")
        self.assertEqual(r.status_code, 429)

    def test_cors_preflight_allows_panel(self):
        r = self.client.options("/api/panel/tours/", HTTP_ORIGIN=ORIGIN)
        self.assertEqual(r.status_code, 204)
        self.assertIn("Authorization", r["Access-Control-Allow-Headers"])
        self.assertIn("DELETE", r["Access-Control-Allow-Methods"])

    # --- packages ---
    def test_package_round_trip(self):
        t = Tour.objects.get(slug="bali-3-nights-4-days")
        full = self.api("get", f"/api/panel/tours/{t.id}/").json()
        self.assertEqual(len(full["itinerary"]), 4)
        public_before = self.client.get(f"/api/tours/{t.slug}/").json()
        # saving the unchanged form keeps the public package exactly the same
        self.assertEqual(self.api("put", f"/api/panel/tours/{t.id}/", full).status_code, 200)
        self.assertEqual(self.client.get(f"/api/tours/{t.slug}/").json(), public_before)

    def test_create_edit_delete_package(self):
        data = {"title": "Kerala Backwaters", "destination": "bali", "trip_type": "beach", "location": "Kerala, India",
                "short_text": "Houseboat stay", "days": 4, "nights": 3, "price": 15000, "image": "/images/x.webp",
                "highlights": ["Houseboat", "Tea gardens"], "itinerary": [{"day": 1, "title": "Arrive", "points": ["Pickup"]}],
                "rates": [{"table": "Per person", "pax": 2, "price": 15000}], "notes": [{"title": "Policy", "items": ["A"]}],
                "gallery": ["/images/a.webp"], "is_published": True, "is_featured": True}
        r = self.api("post", "/api/panel/tours/", data)
        self.assertEqual(r.status_code, 201, r.content)
        pid, slug = r.json()["id"], r.json()["slug"]
        self.assertEqual(slug, "kerala-backwaters")
        pub = self.client.get(f"/api/tours/{slug}/").json()
        self.assertEqual((pub["highlights"], pub["duration"], pub["price"]), (["Houseboat", "Tea gardens"], "4 Days - 3 Nights", 15000))
        self.assertIn(slug, [t["slug"] for t in self.client.get("/api/tours/featured/").json()["tours"]])

        self.assertEqual(self.api("patch", f"/api/panel/tours/{pid}/", {"is_featured": False}).status_code, 200)
        self.assertNotIn(slug, [t["slug"] for t in self.client.get("/api/tours/featured/").json()["tours"]])

        bad = self.api("post", "/api/panel/tours/", {"title": ""})
        self.assertEqual(bad.status_code, 400)
        self.assertIn("title", bad.json()["errors"])

        self.assertEqual(self.api("delete", f"/api/panel/tours/{pid}/").status_code, 200)
        self.assertEqual(self.client.get(f"/api/tours/{slug}/").status_code, 404)

    def test_new_destination(self):
        r = self.api("post", "/api/panel/destinations/", {"name": "Maldives", "country": "Maldives"})
        self.assertEqual(r.status_code, 201)
        slugs = [d["slug"] for d in self.api("get", "/api/panel/destinations/").json()["destinations"]]
        self.assertIn("maldives", slugs)

    # --- offer banner ---
    def test_offer_banner(self):
        r = self.api("put", "/api/panel/offer/", {"tag": "Hot deal", "title": "Summer sale", "text": "Save big", "show_badge": False})
        self.assertEqual(r.status_code, 200)
        self.assertEqual(self.client.get("/api/offer-banner/").json(),
                         {"tag": "Hot deal", "title": "Summer sale", "text": "Save big", "show_badge": False})
        self.assertEqual(self.api("put", "/api/panel/offer/", {"tag": "", "title": "x", "text": "y"}).status_code, 400)

    # --- uploads and gallery ---
    def _png(self):
        buf = io.BytesIO()
        Image.new("RGB", (4, 4), "red").save(buf, "PNG")
        return SimpleUploadedFile("pic.png", buf.getvalue(), content_type="image/png")

    def test_upload_and_gallery(self):
        up = self.client.post("/api/panel/upload/", {"file": self._png()}, **self.auth)
        self.assertEqual(up.status_code, 201, up.content)
        url = up.json()["url"]
        self.assertTrue(url.startswith("http://testserver/media/uploads/") and url.endswith(".png"))
        fake = SimpleUploadedFile("x.png", b"not an image", content_type="image/png")
        self.assertEqual(self.client.post("/api/panel/upload/", {"file": fake}, **self.auth).status_code, 400)

        r = self.api("post", "/api/panel/gallery/", {"src": url, "caption": "New trip", "destination": "dubai"})
        self.assertEqual(r.status_code, 201)
        pid = r.json()["id"]
        public = self.client.get("/api/gallery/").json()["photos"]
        self.assertEqual(public[0], {"src": url, "destination": "dubai", "caption": "New trip"})  # newest first
        self.api("patch", f"/api/panel/gallery/{pid}/", {"is_active": False})
        self.assertNotIn(url, [p["src"] for p in self.client.get("/api/gallery/").json()["photos"]])
        self.assertEqual(self.api("delete", f"/api/panel/gallery/{pid}/").status_code, 200)
        self.assertFalse(GalleryPhoto.objects.filter(pk=pid).exists())

    # --- enquiries ---
    def test_enquiries(self):
        Enquiry.objects.create(category=Category.CONTACT, name="Asha", email="a@example.com", details={"subject": "x"})
        e = Enquiry.objects.create(category=Category.VISA, name="Bala", phone="+91 90000 00000", details={"visaType": "UAE"})
        data = self.api("get", "/api/panel/enquiries/?category=visa").json()
        self.assertEqual([r["name"] for r in data["results"]], ["Bala"])
        visa = next(c for c in data["categories"] if c["value"] == "visa")
        self.assertEqual((visa["total"], visa["new"]), (1, 1))
        self.assertEqual(self.api("get", "/api/panel/enquiries/?q=asha").json()["total"], 1)
        r = self.api("patch", f"/api/panel/enquiries/{e.id}/", {"status": "contacted", "staff_notes": "Called"})
        self.assertEqual((r.json()["status"], r.json()["staff_notes"]), ("contacted", "Called"))
        self.assertEqual(self.api("get", f"/api/panel/enquiries/{e.id}/").json()["details"], {"visaType": "UAE"})
        self.assertEqual(self.api("get", "/api/panel/overview/").json()["enquiries_new"], 1)
        self.assertEqual(Enquiry.objects.get(pk=e.id).status, Status.CONTACTED)

    def test_offer_exists_after_seed(self):
        self.assertTrue(OfferBanner.objects.filter(pk=1).exists())
