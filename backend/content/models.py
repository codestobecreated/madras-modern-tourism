"""Website content outside the tour packages: testimonials, the special offer, counters, airline partners,
about-page video testimonials, the gallery and the blog.

Only data lives here; the website keeps its own design. Every photo can be uploaded, or given as a path of a
file already on the website (e.g. /images/guests/prabhu-bali-2.webp).
"""

from django.db import models
from django.utils.text import slugify

PATH_HELP = "Or a file already on the website, e.g. /images/... (used when nothing is uploaded)."


class Ordered(models.Model):
    is_active = models.BooleanField("Show on website", default=True)
    order = models.PositiveIntegerField(default=0, help_text="Lower numbers show first.")

    class Meta:
        abstract = True
        ordering = ["order", "id"]


class Testimonial(Ordered):
    """Home page "Testimonial" slider."""

    name = models.CharField(max_length=100)
    role = models.CharField("Trip / source", max_length=150, help_text="e.g. Bali honeymoon · Google review")
    photo = models.ImageField(upload_to="testimonials/", blank=True)
    photo_path = models.CharField(max_length=255, blank=True, help_text=PATH_HELP)
    text = models.TextField("Review")

    class Meta(Ordered.Meta):
        verbose_name = "testimonial (home page)"
        verbose_name_plural = "testimonials (home page)"

    def __str__(self):
        return self.name


class VideoTestimonial(Ordered):
    """About page "Testimonials" (video reviews)."""

    name = models.CharField(max_length=100)
    trip = models.CharField(max_length=100, help_text="e.g. Bali family trip")
    photo = models.ImageField(upload_to="testimonials/", blank=True, help_text="Small round guest photo.")
    photo_path = models.CharField(max_length=255, blank=True, help_text=PATH_HELP)
    poster = models.ImageField(upload_to="testimonials/", blank=True, help_text="Big card picture.")
    poster_path = models.CharField(max_length=255, blank=True, help_text=PATH_HELP)
    video = models.FileField(upload_to="videos/", blank=True, help_text="Optional review video (mp4).")
    video_path = models.CharField(max_length=255, blank=True, help_text=PATH_HELP)
    duration = models.CharField(max_length=10, blank=True, help_text="Video length, e.g. 0:43")
    quote = models.TextField()

    class Meta(Ordered.Meta):
        verbose_name = "video testimonial (about page)"
        verbose_name_plural = "video testimonials (about page)"

    def __str__(self):
        return f"{self.name}, {self.trip}"


class OfferBanner(models.Model):
    """Home page blue offer section ("Special offer for you"): heading, title, paragraph and the discount badge.
    One row; the website keeps its own design."""

    tag = models.CharField("Small orange heading", max_length=60, default="Special offer for you")
    title = models.CharField(max_length=150)
    text = models.TextField("Paragraph")
    show_badge = models.BooleanField("Show 50% discount image", default=True,
                                     help_text="The round yellow 50% Discount image. Untick to hide it.")

    class Meta:
        verbose_name = "offer banner (home page)"
        verbose_name_plural = "offer banner (home page)"

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        self.pk = 1  # only ever one row
        super().save(*args, **kwargs)


class Counter(Ordered):
    """Home page numbers: Happy Travelers, Satisfaction Rate…"""

    label = models.CharField(max_length=60, help_text="e.g. Happy Travelers")
    value = models.DecimalField(max_digits=8, decimal_places=2, help_text="Number only, e.g. 30.3")
    suffix = models.CharField(max_length=5, blank=True, help_text="Shown after the number, e.g. k, %, +")
    decimals = models.PositiveSmallIntegerField(default=1, help_text="Digits after the point (30.3 → 1).")
    icon = models.CharField(max_length=60, help_text="Font Awesome class, e.g. fa-solid fa-thumbs-up")

    class Meta(Ordered.Meta):
        verbose_name = "counter"

    def __str__(self):
        return f"{self.value}{self.suffix} {self.label}"


class AirlinePartner(Ordered):
    """ "Our Airline Partners" row (home and about pages). Tick "Show on website" for the logos in the row."""

    name = models.CharField(max_length=100)
    logo = models.ImageField(upload_to="partners/", blank=True)
    logo_path = models.CharField(max_length=255, blank=True, help_text=PATH_HELP)

    class Meta(Ordered.Meta):
        verbose_name = "airline partner"

    def __str__(self):
        return self.name


class GalleryPhoto(Ordered):
    """Gallery page photo. With no destination it is filed under "Happy Guests"."""

    image = models.ImageField(upload_to="gallery/", blank=True)
    image_path = models.CharField(max_length=255, blank=True, help_text=PATH_HELP)
    destination = models.ForeignKey("tours.Destination", null=True, blank=True, on_delete=models.SET_NULL,
                                    related_name="gallery_photos", help_text="Filter tab. Empty = Happy Guests.")
    caption = models.CharField(max_length=200, blank=True)

    class Meta(Ordered.Meta):
        verbose_name = "gallery photo"

    def __str__(self):
        return self.caption or self.image_path or f"Photo {self.pk}"


class BlogPost(Ordered):
    """Blog page post; tick "Home page" to show it in the home Blog section."""

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True, help_text="Page address. Leave empty to fill it from the title.")
    date = models.DateField()
    author = models.CharField(max_length=60, default="Admin")
    image = models.ImageField(upload_to="blog/", blank=True)
    image_path = models.CharField(max_length=255, blank=True, help_text=PATH_HELP + " A full https:// link also works.")
    excerpt = models.CharField(max_length=300)
    body = models.TextField(help_text="Leave an empty line between paragraphs.")
    show_on_home = models.BooleanField("Home page", default=False)

    class Meta(Ordered.Meta):
        ordering = ["order", "-date", "id"]
        verbose_name = "blog post"

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)[:220]
        super().save(*args, **kwargs)

    @property
    def paragraphs(self):
        return [p.strip() for p in self.body.replace("\r\n", "\n").split("\n\n") if p.strip()]
