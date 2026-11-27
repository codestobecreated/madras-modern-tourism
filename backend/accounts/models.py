"""Website visitor accounts (welcome popup sign-up and the Sign in / Register page).

These are customers, not admin users: they cannot open the Django admin. Passwords are stored only as Django
password hashes (never the password itself), so nobody - including our team - can read them.
"""

import re

from django.contrib.auth.hashers import check_password, make_password
from django.db import models


class Customer(models.Model):
    SOURCE_CHOICES = [
        ("popup", "Welcome popup"),
        ("register", "Sign in / Register page (email & password)"),
        ("otp", "Sign in / Register page (mobile OTP)"),
    ]

    name = models.CharField(max_length=150, blank=True)
    email = models.EmailField(max_length=254, unique=True, null=True, blank=True)
    phone = models.CharField(max_length=40, blank=True)
    phone_digits = models.CharField(max_length=20, blank=True, db_index=True, editable=False)
    password = models.CharField(max_length=128, blank=True, editable=False, help_text="Stored as a secure hash.")
    source = models.CharField("Signed up from", max_length=20, choices=SOURCE_CHOICES)
    is_active = models.BooleanField("Can sign in", default=True)
    created = models.DateTimeField("Joined", auto_now_add=True)
    last_login = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created"]
        verbose_name = "customer account"

    def __str__(self):
        return self.name or self.email or self.phone

    def save(self, *args, **kwargs):
        self.phone_digits = re.sub(r"\D", "", self.phone or "")[-12:]
        super().save(*args, **kwargs)

    def set_password(self, raw):
        self.password = make_password(raw)

    def check_password(self, raw):
        return bool(self.password) and check_password(raw, self.password)

    @property
    def has_password(self):
        return bool(self.password)

    def public(self):
        """What the website may show about the signed-in customer."""
        return {"name": self.name, "phone": self.phone, "email": self.email or None}
