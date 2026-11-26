"""Every form sent from the website, stored by category.

Common contact fields have their own columns (for search and the lists); everything else the form sent is kept
in `details`, so a form can gain fields without a database change. Passwords and codes are never stored.
"""

from django.db import models


class Category(models.TextChoices):
    TOUR_BOOKING = "tour_booking", "Tour booking"
    BOOK_NOW = "book_now", "Book Now"
    CUSTOM_TOUR = "custom_tour", "Custom tour plan"
    CONTACT = "contact", "Contact us"
    TRAVEL_INSURANCE = "travel_insurance", "Travel insurance"
    VISA = "visa", "Visa services"
    TRANSPORT = "transport", "Indian transport"
    HOTEL = "hotel", "Hotel booking"
    TICKETING = "ticketing", "Ticketing"
    UMRAH = "umrah", "Umrah packages"
    PASSPORT = "passport", "Passport services"
    WELCOME_POPUP = "welcome_popup", "Welcome popup"
    NEWSLETTER = "newsletter", "Newsletter"
    FEEDBACK = "feedback", "Feedback"


class Status(models.TextChoices):
    NEW = "new", "New"
    CONTACTED = "contacted", "Contacted"
    CONFIRMED = "confirmed", "Booked / done"
    CLOSED = "closed", "Closed"
    SPAM = "spam", "Spam"


class Enquiry(models.Model):
    category = models.CharField(max_length=30, choices=Category.choices, db_index=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW, db_index=True)

    name = models.CharField(max_length=150, blank=True)
    email = models.EmailField(max_length=254, blank=True)
    phone = models.CharField(max_length=40, blank=True)
    subject = models.CharField("Summary", max_length=255, blank=True, help_text="Tour, service, destination or subject.")
    message = models.TextField(blank=True)
    tour = models.ForeignKey("tours.Tour", null=True, blank=True, on_delete=models.SET_NULL, related_name="enquiries")
    rating = models.PositiveSmallIntegerField(null=True, blank=True, help_text="Feedback stars (1-5).")
    details = models.JSONField("All form fields", default=dict, blank=True)

    page = models.CharField("Sent from page", max_length=300, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    staff_notes = models.TextField("Our notes", blank=True, help_text="Only our team sees this.")

    created = models.DateTimeField("Received", auto_now_add=True, db_index=True)
    updated = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created"]
        verbose_name = "enquiry"
        verbose_name_plural = "all enquiries"

    def __str__(self):
        return f"{self.reference} · {self.get_category_display()} · {self.name or self.email or self.phone}"

    @property
    def reference(self):
        return f"MMT-{self.pk:06d}" if self.pk else "MMT-new"


# One admin list per category: proxies share the same table.
def _proxy(class_name, category, plural):
    meta = type("Meta", (), {"proxy": True, "verbose_name": f"{plural} item", "verbose_name_plural": plural})
    return type(class_name, (Enquiry,), {"__module__": __name__, "Meta": meta, "CATEGORY": category})


TourBookingEnquiry = _proxy("TourBookingEnquiry", Category.TOUR_BOOKING, "Tour bookings")
BookNowEnquiry = _proxy("BookNowEnquiry", Category.BOOK_NOW, "Book Now")
CustomTourEnquiry = _proxy("CustomTourEnquiry", Category.CUSTOM_TOUR, "Custom tour plans")
ContactEnquiry = _proxy("ContactEnquiry", Category.CONTACT, "Contact us")
InsuranceEnquiry = _proxy("InsuranceEnquiry", Category.TRAVEL_INSURANCE, "Travel insurance")
VisaEnquiry = _proxy("VisaEnquiry", Category.VISA, "Visa services")
TransportEnquiry = _proxy("TransportEnquiry", Category.TRANSPORT, "Indian transport")
HotelEnquiry = _proxy("HotelEnquiry", Category.HOTEL, "Hotel booking")
TicketingEnquiry = _proxy("TicketingEnquiry", Category.TICKETING, "Ticketing")
UmrahEnquiry = _proxy("UmrahEnquiry", Category.UMRAH, "Umrah packages")
PassportEnquiry = _proxy("PassportEnquiry", Category.PASSPORT, "Passport services")
PopupEnquiry = _proxy("PopupEnquiry", Category.WELCOME_POPUP, "Welcome popup")
NewsletterEnquiry = _proxy("NewsletterEnquiry", Category.NEWSLETTER, "Newsletter")
FeedbackEnquiry = _proxy("FeedbackEnquiry", Category.FEEDBACK, "Feedback")

CATEGORY_PROXIES = [
    TourBookingEnquiry, BookNowEnquiry, CustomTourEnquiry, ContactEnquiry, InsuranceEnquiry, VisaEnquiry,
    TransportEnquiry, HotelEnquiry, TicketingEnquiry, UmrahEnquiry, PassportEnquiry, PopupEnquiry, NewsletterEnquiry, FeedbackEnquiry,
]
