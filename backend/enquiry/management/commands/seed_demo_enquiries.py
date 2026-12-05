"""Adds made-up enquiries in every category so the client panel can be tried out.

    python manage.py seed_demo_enquiries          # add the demo set (replaces an earlier demo set)
    python manage.py seed_demo_enquiries --clear  # remove the demo set only

Demo rows are marked by an address from the 192.0.2.0/24 documentation range, so real enquiries are never touched.
"""

from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from enquiry.models import Category, Enquiry, Status
from tours.models import Tour

DEMO_IP = "192.0.2.10"

PEOPLE = [
    ("Arun Kumar", "arun.kumar@example.com", "+91 98400 11001"),
    ("Priya Ramesh", "priya.ramesh@example.com", "+91 98400 11002"),
    ("Mohamed Irfan", "irfan.m@example.com", "+91 98400 11003"),
    ("Lakshmi Narayanan", "lakshmi.n@example.com", "+91 98400 11004"),
    ("Karthik Subramani", "karthik.s@example.com", "+91 98400 11005"),
    ("Fathima Begum", "fathima.b@example.com", "+91 98400 11006"),
    ("Suresh Babu", "suresh.babu@example.com", "+91 98400 11007"),
    ("Divya Prakash", "divya.p@example.com", "+91 98400 11008"),
]

# (category, status, hours ago, summary, message, extra form fields)
ROWS = [
    (Category.TOUR_BOOKING, Status.NEW, 2, "{tour}", "We are a family of 4 (2 adults, 2 kids). Please share the best price.", {"adults": 2, "children": 2, "travelDate": "2027-01-18", "hotelType": "4 star"}),
    (Category.TOUR_BOOKING, Status.CONTACTED, 30, "{tour}", "Honeymoon trip, need a sea-view room if possible.", {"adults": 2, "children": 0, "travelDate": "2027-02-10"}),
    (Category.TOUR_BOOKING, Status.CONFIRMED, 120, "{tour}", "", {"adults": 6, "children": 1, "travelDate": "2026-12-24"}),
    (Category.BOOK_NOW, Status.NEW, 5, "{tour}", "Call me after 6 pm please.", {"travellers": 3, "preferredDate": "2027-01-05"}),
    (Category.BOOK_NOW, Status.NEW, 50, "{tour}", "", {"travellers": 2}),
    (Category.CUSTOM_TOUR, Status.NEW, 8, "Kerala + Kodaikanal, 6 days", "Want a slow trip with houseboat stay and one day in Kodaikanal.", {"destinations": ["Kerala", "Kodaikanal"], "days": 6, "budget": "₹60,000 – ₹80,000", "adults": 2}),
    (Category.CUSTOM_TOUR, Status.CONTACTED, 72, "Dubai + Abu Dhabi, 5 nights", "Office team trip, 12 people.", {"destinations": ["Dubai", "Abu Dhabi"], "days": 5, "budget": "₹1,20,000 per person", "adults": 12}),
    (Category.CONTACT, Status.NEW, 1, "Group discount for school trip", "Do you give discounts for school groups of 40 students?", {}),
    (Category.CONTACT, Status.CLOSED, 200, "Office timings", "Are you open on Sundays?", {}),
    (Category.TRAVEL_INSURANCE, Status.NEW, 12, "Schengen travel insurance", "Need insurance for a 15-day Europe trip.", {"destination": "Europe (Schengen)", "travellers": 2, "startDate": "2027-03-01", "endDate": "2027-03-15"}),
    (Category.VISA, Status.NEW, 3, "Dubai tourist visa – 30 days", "", {"country": "UAE", "visaType": "Tourist 30 days", "applicants": 2, "travelDate": "2027-01-10"}),
    (Category.VISA, Status.CONTACTED, 40, "Singapore visa", "Passport expires in 8 months, is that okay?", {"country": "Singapore", "visaType": "Tourist", "applicants": 1}),
    (Category.VISA, Status.CONFIRMED, 300, "UK visitor visa", "", {"country": "United Kingdom", "visaType": "Standard visitor", "applicants": 3}),
    (Category.TRANSPORT, Status.NEW, 6, "Innova for Chennai → Pondicherry", "Pick-up from Chennai airport.", {"vehicle": "Innova Crysta", "from": "Chennai Airport", "to": "Pondicherry", "date": "2026-12-20", "passengers": 6}),
    (Category.HOTEL, Status.NEW, 9, "Hotel in Ooty, 2 nights", "", {"city": "Ooty", "checkIn": "2026-12-27", "checkOut": "2026-12-29", "rooms": 2, "guests": 4}),
    (Category.TICKETING, Status.NEW, 4, "Chennai → Singapore return flight", "", {"tripType": "Return", "from": "Chennai (MAA)", "to": "Singapore (SIN)", "departDate": "2027-01-12", "returnDate": "2027-01-19", "passengers": 2, "class": "Economy"}),
    (Category.TICKETING, Status.CLOSED, 400, "Chennai → Delhi train", "", {"tripType": "One way", "from": "Chennai Central", "to": "New Delhi", "passengers": 1}),
    (Category.UMRAH, Status.NEW, 20, "Umrah package – March", "Elderly parents travelling, need hotel close to Haram.", {"travellers": 3, "month": "March 2027", "packageType": "Premium"}),
    (Category.PASSPORT, Status.CONTACTED, 60, "Passport renewal", "Expired last month.", {"service": "Renewal", "applicants": 1, "tatkal": True}),
    (Category.WELCOME_POPUP, Status.NEW, 7, "Interested in Maldives", "", {"interestedIn": "Maldives"}),
    (Category.NEWSLETTER, Status.NEW, 15, "", "", {}),
    (Category.FEEDBACK, Status.CLOSED, 500, "Kerala trip feedback", "Driver and hotels were excellent, thank you team!", {"rating": 5}),
]


class Command(BaseCommand):
    help = "Add (or with --clear remove) made-up enquiries for trying out the client panel."

    def add_arguments(self, parser):
        parser.add_argument("--clear", action="store_true", help="Only remove the demo enquiries.")

    def handle(self, *args, clear=False, **opts):
        removed, _ = Enquiry.objects.filter(ip_address=DEMO_IP).delete()
        if clear:
            self.stdout.write(self.style.SUCCESS(f"Removed {removed} demo enquiries."))
            return
        tours = list(Tour.objects.order_by("id")[:5])
        now = timezone.now()
        for i, (cat, status, hours, summary, message, extra) in enumerate(ROWS):
            name, email, phone = PEOPLE[i % len(PEOPLE)]
            tour = tours[i % len(tours)] if tours and "{tour}" in summary else None
            subject = summary.replace("{tour}", tour.title if tour else "Tour package")
            if cat == Category.NEWSLETTER:
                name, phone = "", ""
            details = {"name": name, "email": email, "phone": phone, **extra}
            if message:
                details["message"] = message
            e = Enquiry.objects.create(
                category=cat, status=status, name=name, email=email, phone=phone, subject=subject, message=message,
                tour=tour, rating=extra.get("rating"), details={k: v for k, v in details.items() if v not in ("", None)},
                page=f"/tours/{tour.slug}" if tour else "/", ip_address=DEMO_IP,
                staff_notes="Called, sending quote by WhatsApp." if status == Status.CONTACTED else "",
            )
            Enquiry.objects.filter(pk=e.pk).update(created=now - timedelta(hours=hours))
        self.stdout.write(self.style.SUCCESS(f"Added {len(ROWS)} demo enquiries (removed {removed} old demo ones)."))
