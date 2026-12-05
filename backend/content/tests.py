import json

from django.core.management import call_command
from django.test import TestCase

from .management.commands.load_content import FEATURED_AIRLINES, OFFER_BANNER, SEED
from .models import AirlinePartner, BlogPost, Counter, GalleryPhoto, OfferBanner, Testimonial


class ContentApiTests(TestCase):
    """The API must return exactly what the website shows today, so switching to it changes nothing on screen."""

    @classmethod
    def setUpTestData(cls):
        call_command("load_packages", verbosity=0)
        call_command("load_content", verbosity=0)
        call_command("load_content", verbosity=0)  # running twice must not duplicate anything
        cls.seed = json.loads(SEED.read_text(encoding="utf-8"))

    def get(self, url):
        r = self.client.get(url)
        self.assertEqual(r.status_code, 200, url)
        return r.json()

    def test_no_duplicates(self):
        self.assertEqual(Testimonial.objects.count(), 3)
        self.assertEqual(Counter.objects.count(), 4)
        self.assertEqual(GalleryPhoto.objects.count(), len(self.seed["gallery"]))

    def test_home_testimonials(self):
        self.assertEqual(self.get("/api/testimonials/")["testimonials"], self.seed["testimonials"])

    def test_about_video_testimonials(self):
        self.assertEqual(self.get("/api/video-testimonials/")["videoReviews"], self.seed["videoReviews"])

    def test_offer_banner(self):
        b = self.get("/api/offer-banner/")
        self.assertEqual(b, OFFER_BANNER)
        OfferBanner.objects.update(show_badge=False, title="New title")
        b = self.get("/api/offer-banner/")
        self.assertEqual((b["show_badge"], b["title"]), (False, "New title"))
        call_command("load_content", verbosity=0)  # a later load keeps admin edits
        self.assertEqual(self.get("/api/offer-banner/")["title"], "New title")

    def test_counters(self):
        self.assertEqual(self.get("/api/counters/")["counters"], self.seed["counters"])

    def test_airline_partners(self):
        logos = {a["name"]: a["logo"] for a in self.seed["airlines"]}
        want = [{"name": n, "logo": logos[n]} for n in FEATURED_AIRLINES]
        self.assertEqual(self.get("/api/airline-partners/")["partners"], want)
        self.assertEqual(len(self.get("/api/airline-partners/?all=1")["partners"]), len(self.seed["airlines"]))
        AirlinePartner.objects.filter(name="Qatar Airways").update(is_active=False)
        self.assertNotIn("Qatar Airways", [a["name"] for a in self.get("/api/airline-partners/")["partners"]])

    def test_gallery(self):
        g = self.get("/api/gallery/")
        self.assertEqual(g["photos"], self.seed["gallery"])
        # Same tabs as the gallery page: All, Happy Guests, then destinations with photos in catalogue order.
        used = {p["destination"] for p in self.seed["gallery"]}
        want = [{"slug": "all", "name": "All"}, {"slug": "guests", "name": "Happy Guests"}]
        want += [d for d in self.seed["destinations"] if d["slug"] in used]
        self.assertEqual(g["filters"], want)

    def test_blog(self):
        posts = self.get("/api/blog/")["posts"]
        for got, src in zip(posts, self.seed["posts"], strict=True):
            for f in ["slug", "date", "month", "title", "image", "author", "excerpt", "body"]:
                self.assertEqual(got[f], src[f], f"{src['slug']}: {f}")
        self.assertEqual(self.get(f"/api/blog/{posts[0]['slug']}/")["title"], posts[0]["title"])
        home = self.get("/api/blog/home/")["posts"]
        self.assertEqual([p["title"] for p in home], [p["title"] for p in self.seed["posts"]])
        BlogPost.objects.filter(slug=posts[0]["slug"]).update(show_on_home=False)
        self.assertEqual(len(self.get("/api/blog/home/")["posts"]), 2)
        BlogPost.objects.filter(slug=posts[0]["slug"]).update(is_active=False)
        self.assertEqual(self.client.get(f"/api/blog/{posts[0]['slug']}/").status_code, 404)

    def test_hidden_items_disappear(self):
        Testimonial.objects.filter(name="Sowmya").update(is_active=False)
        self.assertEqual(len(self.get("/api/testimonials/")["testimonials"]), 2)
