"""Tour packages and everything the website shows from them.

One package is entered once in the admin. Four tick boxes on the package decide where it appears:
the Tours page, the home Destination List, the hero search bar and the home Featured Tours section.
"""

from django.db import models
from django.utils.text import slugify


def lines(text):
    """Split a "one item per line" text box into a clean list."""
    return [line.strip() for line in (text or "").splitlines() if line.strip()]


class Destination(models.Model):
    LABEL_CHOICES = [("TRAVEL TO", "TRAVEL TO"), ("PLACES IN", "PLACES IN")]

    name = models.CharField(max_length=100, help_text="e.g. Bali")
    slug = models.SlugField(max_length=120, unique=True, blank=True, help_text="Leave empty to fill it from the name.")
    country = models.CharField(max_length=100, blank=True)
    label = models.CharField("Card label", max_length=20, choices=LABEL_CHOICES, default="TRAVEL TO",
                             help_text="Small text above the name on the Destination List card.")
    image = models.ImageField(upload_to="destinations/", blank=True, help_text="Card photo (portrait works best).")
    image_path = models.CharField(max_length=255, blank=True,
                                  help_text="Or a photo already on the website, e.g. /images/home/destinations/bali.webp")
    text = models.CharField("Short text", max_length=255, blank=True)
    order = models.PositiveIntegerField(default=0, help_text="Lower numbers show first.")

    class Meta:
        ordering = ["order", "name"]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class TripType(models.Model):
    name = models.CharField(max_length=100, help_text="e.g. Beach & Islands")
    slug = models.SlugField(max_length=120, unique=True, blank=True, help_text="Leave empty to fill it from the name.")
    icon = models.CharField(max_length=60, blank=True, help_text="Font Awesome class, e.g. fa-solid fa-umbrella-beach")
    text = models.CharField("Short text", max_length=255, blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "name"]
        verbose_name = "trip type"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)


class Tour(models.Model):
    CURRENCY_CHOICES = [("INR", "₹ INR (India office)"), ("AED", "AED (Dubai office)")]

    # --- Where it shows (the tick boxes) ---
    is_published = models.BooleanField("Published", default=True, help_text="Untick to hide the package everywhere.")
    show_on_tours_page = models.BooleanField("Tours page", default=True)
    show_in_destination_list = models.BooleanField("Destination List", default=True,
                                                   help_text="Counts this package on its destination card.")
    show_in_search = models.BooleanField("Hero search bar", default=True,
                                         help_text="Its destination and trip type appear in the search options.")
    is_featured = models.BooleanField("Featured Tours", default=False, help_text="Shows in the home Featured Tours section.")
    order = models.PositiveIntegerField(default=0, help_text="Lower numbers show first.")

    # --- Basic details (tour card) ---
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True, help_text="Page address. Leave empty to fill it from the title.")
    destination = models.ForeignKey(Destination, on_delete=models.PROTECT, related_name="tours")
    trip_type = models.ForeignKey(TripType, on_delete=models.PROTECT, related_name="tours")
    location = models.CharField(max_length=150, help_text="Shown on the card, e.g. Bali, Indonesia")
    short_text = models.CharField(max_length=300, help_text="One or two lines for the card.")
    image = models.ImageField(upload_to="tours/", blank=True, help_text="Main photo.")
    image_path = models.CharField(max_length=255, blank=True, help_text="Or a photo already on the website (/images/...).")
    days = models.PositiveSmallIntegerField(default=5)
    nights = models.PositiveSmallIntegerField(default=4)
    group_size = models.CharField(max_length=30, default="2+", help_text="e.g. 2-15 or 2+")
    price = models.PositiveIntegerField(help_text="Starting price per person.")
    old_price = models.PositiveIntegerField(null=True, blank=True, help_text="Optional crossed-out price.")
    currency = models.CharField(max_length=3, choices=CURRENCY_CHOICES, default="INR")
    badge = models.CharField(max_length=40, blank=True, help_text="Optional, e.g. Best Seller")
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=0, help_text="0 shows 'New package'.")
    reviews = models.PositiveIntegerField(default=0)
    video = models.CharField(max_length=255, blank=True, help_text="Optional guest video path or URL.")

    # --- Package page ---
    overview = models.TextField(blank=True)
    highlights = models.TextField(blank=True, help_text="One per line.")
    includes = models.TextField(blank=True, help_text="One per line.")
    excludes = models.TextField(blank=True, help_text="One per line.")
    hotels = models.TextField(blank=True, help_text="One per line.")

    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "-created"]
        verbose_name = "package"

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)[:220]
        super().save(*args, **kwargs)

    @property
    def duration(self):
        return f"{self.days} Days - {self.nights} Nights"


class ItineraryDay(models.Model):
    tour = models.ForeignKey(Tour, on_delete=models.CASCADE, related_name="itinerary")
    day = models.PositiveSmallIntegerField()
    title = models.CharField(max_length=200)
    points = models.TextField(blank=True, help_text="One per line.")

    class Meta:
        ordering = ["day"]

    def __str__(self):
        return f"Day {self.day}: {self.title}"


class TourImage(models.Model):
    tour = models.ForeignKey(Tour, on_delete=models.CASCADE, related_name="gallery")
    image = models.ImageField(upload_to="tours/gallery/", blank=True)
    image_path = models.CharField(max_length=255, blank=True, help_text="Or a photo already on the website (/images/...).")
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "gallery photo"


class RateRow(models.Model):
    """One price line; rows with the same table title form one rate table (one per hotel option)."""

    tour = models.ForeignKey(Tour, on_delete=models.CASCADE, related_name="rate_rows")
    table = models.CharField("Table title", max_length=150, default="Per person rate",
                             help_text="Same title = same table, e.g. one per hotel.")
    note = models.CharField(max_length=200, blank=True, help_text="Optional line under the table title.")
    pax = models.PositiveSmallIntegerField("Guests")
    label = models.CharField(max_length=60, blank=True, help_text="Optional, e.g. Double sharing")
    price = models.PositiveIntegerField()
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "rate"


class TourNote(models.Model):
    tour = models.ForeignKey(Tour, on_delete=models.CASCADE, related_name="notes")
    title = models.CharField(max_length=150, help_text="e.g. Child policy")
    items = models.TextField(help_text="One per line.")
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "info block"
