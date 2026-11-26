import json

from django.core.cache import cache
from django.core.management import call_command
from django.test import TestCase

from .models import Category, Enquiry, Status

ORIGIN = "http://staging.madrasmoderntourism.com"
CONTACT = {"name": "Priya", "phone": "+91 95660 48018", "email": "priya@example.com"}

# One realistic submission per website form (field names as the forms use them).
FORMS = {
    "tour-booking": {**CONTACT, "tour": "bali-3-nights-4-days", "date": "2026-12-20", "guests": 4, "notes": "Honeymoon"},
    "book-now": {**CONTACT, "destination": "dubai", "tour": "", "date": "2026-12-01", "flexible": False, "hotel": "4 Star",
                 "adults": 2, "children": 1, "childAges": "6", "rooms": 1, "city": "Coimbatore", "notes": ""},
    "custom-tour": {**CONTACT, "places": ["bali", "thailand"], "styles": ["Beach"], "month": "January", "nights": 6,
                    "budget": "₹50,000 - ₹1,00,000", "hotel": "4 Star", "adults": 2, "children": 0, "notes": "Veg food"},
    "contact": {**CONTACT, "subject": "booking", "message": "Please call me about Bali."},
    "travel-insurance": {**CONTACT, "destination": "Thailand", "plan": "Single trip", "start": "2026-12-01",
                         "end": "2026-12-08", "travellers": 2, "ages": "34, 31", "medical": "No"},
    "visa": {**CONTACT, "destination": "UK", "visaType": "Tourist visa", "travelDate": "2027-01-10", "applicants": 2,
             "nationality": "Indian", "passport": "Yes", "previous": "No"},
    "transport": {**CONTACT, "tripType": "One way", "pickup": "Chennai Airport", "drop": "Pondicherry",
                  "date": "2026-12-05", "vehicle": "SUV (6–7)", "passengers": 5},
    "hotel": {**CONTACT, "city": "Ooty", "guests": 3, "checkIn": "2026-12-10", "checkOut": "2026-12-12"},
    "ticketing": {**CONTACT, "mode": "Flight", "journey": "Round trip", "from": "Chennai", "to": "Dubai",
                  "date": "2026-12-20", "returnDate": "2027-01-02", "passengers": 3, "travelClass": "Economy"},
    "umrah": {**CONTACT, "from": "Chennai", "date": "2027-02-10", "nights": "10 nights", "travellers": 4,
              "package": "Standard", "visa": "Yes"},
    "passport": {**CONTACT, "serviceType": "Renewal / re-issue", "residence": "UAE", "applicants": 1, "urgency": "Normal"},
    "welcome-popup": {"email": "visitor@gmail.com", "phone": "+91 98765 43210", "password": "secret123"},
    "newsletter": {"email": "news@example.com"},
    "feedback": {"rating": 5, "name": "Arun", "contact": "arun@example.com", "message": "Great service!"},
}


class EnquiryApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("load_packages", verbosity=0)

    def setUp(self):
        cache.clear()

    def post(self, category, data, **extra):
        return self.client.post(f"/api/enquiry/{category}/", json.dumps(data), content_type="application/json", **extra)

    def test_every_form_is_stored_in_its_category(self):
        for slug, data in FORMS.items():
            r = self.post(slug, data)
            self.assertEqual(r.status_code, 201, (slug, r.content))
            self.assertTrue(r.json()["reference"].startswith("MMT-"))
            e = Enquiry.objects.latest("id")
            self.assertEqual(e.category, Category(slug.replace("-", "_")))
            self.assertEqual(e.status, Status.NEW)
        self.assertEqual(Enquiry.objects.count(), len(FORMS))

    def test_fields_and_summary(self):
        self.post("tour-booking", FORMS["tour-booking"])
        e = Enquiry.objects.get()
        self.assertEqual((e.name, e.phone, e.email), ("Priya", "+91 95660 48018", "priya@example.com"))
        self.assertEqual(e.tour.slug, "bali-3-nights-4-days")
        self.assertEqual(e.subject, e.tour.title)
        self.assertEqual(e.message, "Honeymoon")
        self.assertEqual(e.details["guests"], 4)

        self.post("transport", FORMS["transport"])
        self.assertEqual(Enquiry.objects.latest("id").subject, "Chennai Airport → Pondicherry")
        self.post("ticketing", FORMS["ticketing"])
        self.assertEqual(Enquiry.objects.latest("id").subject, "Flight Chennai → Dubai")
        self.post("custom-tour", FORMS["custom-tour"])
        self.assertEqual(Enquiry.objects.latest("id").details["places"], ["bali", "thailand"])

    def test_passwords_are_never_stored(self):
        self.post("welcome-popup", FORMS["welcome-popup"])
        e = Enquiry.objects.get()
        self.assertNotIn("password", e.details)
        self.assertNotIn("secret123", json.dumps(e.details))

    def test_feedback_contact_and_rating(self):
        self.post("feedback", FORMS["feedback"])
        e = Enquiry.objects.get()
        self.assertEqual((e.rating, e.email, e.message), (5, "arun@example.com", "Great service!"))
        r = self.post("feedback", {"rating": 9, "message": "x"})
        self.assertEqual(r.status_code, 400)
        self.assertIn("rating", r.json()["errors"])

    def test_validation(self):
        r = self.post("contact", {"name": "", "email": "not-an-email", "phone": "abc"})
        self.assertEqual(r.status_code, 400)
        self.assertEqual(set(r.json()["errors"]), {"name", "email", "phone", "message"})
        self.assertEqual(self.post("welcome-popup", {}).status_code, 400)
        self.assertEqual(self.post("no-such-form", CONTACT).status_code, 404)
        self.assertEqual(self.client.get("/api/enquiry/contact/").status_code, 405)
        self.assertEqual(Enquiry.objects.count(), 0)

    def test_form_encoded_posts_work(self):
        r = self.client.post("/api/enquiry/newsletter/", {"email": "a@example.com"})
        self.assertEqual(r.status_code, 201)

    def test_honeypot_is_ignored(self):
        r = self.post("contact", {**FORMS["contact"], "website": "http://spam"})
        self.assertEqual(r.status_code, 201)
        self.assertEqual(Enquiry.objects.count(), 0)

    def test_rate_limit(self):
        for _ in range(30):
            self.assertEqual(self.post("newsletter", {"email": "a@example.com"}).status_code, 201)
        self.assertEqual(self.post("newsletter", {"email": "a@example.com"}).status_code, 429)

    def test_cors_preflight_and_post(self):
        r = self.client.options("/api/enquiry/contact/", HTTP_ORIGIN=ORIGIN, HTTP_ACCESS_CONTROL_REQUEST_METHOD="POST")
        self.assertEqual(r.status_code, 204)
        self.assertIn("POST", r["Access-Control-Allow-Methods"])
        self.assertEqual(r["Access-Control-Allow-Headers"], "Content-Type")
        r = self.post("contact", FORMS["contact"], HTTP_ORIGIN=ORIGIN)
        self.assertEqual(r["Access-Control-Allow-Origin"], ORIGIN)


class EnquiryAdminTests(TestCase):
    def setUp(self):
        from django.contrib.auth.models import User

        self.client.force_login(User.objects.create_superuser("staff", "s@example.com", "x"))
        Enquiry.objects.create(category=Category.CONTACT, name="A", details={"subject": "booking"})
        Enquiry.objects.create(category=Category.VISA, name="B", details={"visaType": "Tourist visa"})

    def test_category_lists_only_show_their_category(self):
        r = self.client.get("/admin/enquiry/contactenquiry/")
        self.assertContains(r, "MMT-")
        self.assertEqual(r.context["cl"].result_count, 1)
        self.assertEqual(self.client.get("/admin/enquiry/enquiry/").context["cl"].result_count, 2)

    def test_detail_shows_all_fields_and_no_add_button(self):
        e = Enquiry.objects.get(name="B")
        r = self.client.get(f"/admin/enquiry/visaenquiry/{e.pk}/change/")
        self.assertContains(r, "Tourist visa")
        self.assertEqual(self.client.get("/admin/enquiry/enquiry/add/").status_code, 403)
