"""Site-wide details: contact info and offices (header, footer, contact page), office hours, the header menu and the
policy pages. Only the data lives here; the website keeps its own design."""

from django.db import models


def lines(text):
    return [line.strip() for line in (text or "").splitlines() if line.strip()]


class SiteSettings(models.Model):
    """One row: the main contact details shown in the header top bar, footer and policy pages."""

    address = models.CharField("Top bar address", max_length=200, help_text="e.g. Coimbatore, India · Dubai, UAE")
    email = models.EmailField("Main email")
    phone = models.CharField("Main phone", max_length=40, help_text="Also the WhatsApp number in the header and footer.")
    instagram = models.URLField(blank=True)

    class Meta:
        verbose_name = "contact details"
        verbose_name_plural = "contact details"

    def __str__(self):
        return "Contact details"

    def save(self, *args, **kwargs):
        self.pk = 1  # only ever one row
        super().save(*args, **kwargs)


class Office(models.Model):
    key = models.SlugField(max_length=20, unique=True, help_text="india or uae (used to pick the office for a booking).")
    name = models.CharField(max_length=100, help_text="e.g. Coimbatore Office")
    legal_name = models.CharField(max_length=150, help_text="e.g. Madras Modern Tourism LLC")
    city = models.CharField(max_length=150, help_text="Short place for the footer, e.g. Coimbatore, Tamil Nadu, India")
    address = models.TextField(help_text="Full address for the contact page.")
    phones = models.TextField(help_text="One per line. The first one shows in the footer.")
    emails = models.TextField(help_text="One per line.")
    whatsapp = models.CharField(max_length=40)
    map_url = models.URLField("Google Maps link")
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField("Show on website", default=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.name


class OfficeHour(models.Model):
    day = models.CharField(max_length=60, help_text="e.g. Monday – Friday")
    time = models.CharField(max_length=60, help_text="e.g. 9:00 AM – 7:00 PM, or Closed")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "office hours row"
        verbose_name_plural = "office hours"

    def __str__(self):
        return f"{self.day}: {self.time}"


class MenuItem(models.Model):
    label = models.CharField(max_length=60)
    href = models.CharField("Link", max_length=200, help_text="e.g. /about or /services/ticketing")
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.CASCADE, related_name="children",
                               help_text="Empty for a main menu item; choose one to put this in its drop-down.")
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField("Show on website", default=True)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "header menu item"

    def __str__(self):
        return f"{self.parent.label} › {self.label}" if self.parent_id else self.label


class LegalPage(models.Model):
    SLUGS = [("privacy-policy", "Privacy Policy"), ("terms-and-conditions", "Terms & Conditions"),
             ("refund-policy", "Booking & Refund Policy")]

    slug = models.SlugField(choices=SLUGS, unique=True)
    updated = models.CharField("Last updated", max_length=60, help_text="Shown as written, e.g. 5 November 2026")
    intro = models.TextField()

    class Meta:
        verbose_name = "policy page"

    def __str__(self):
        return self.get_slug_display()


class LegalSection(models.Model):
    page = models.ForeignKey(LegalPage, on_delete=models.CASCADE, related_name="sections")
    anchor = models.SlugField(max_length=80, help_text="Link id for the contents list, e.g. how-we-use")
    title = models.CharField(max_length=150)
    body = models.TextField(help_text="Paragraphs separated by an empty line. For a bullet list, start each line with '- '.")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.title

    def blocks(self):
        """Paragraphs (str) and bullet lists (list of str), as the policy page renders them."""
        out = []
        for block in self.body.replace("\r\n", "\n").split("\n\n"):
            rows = [r.strip() for r in block.split("\n") if r.strip()]
            if not rows:
                continue
            if all(r.startswith("- ") for r in rows):
                out.append([r[2:].strip() for r in rows])
            else:
                out.append(" ".join(rows))
        return out
