import json

from django.core.cache import cache
from django.test import TestCase

from .models import Customer


class AccountApiTests(TestCase):
    def setUp(self):
        cache.clear()

    def post(self, path, data):
        return self.client.post(f"/api/accounts/{path}/", json.dumps(data), content_type="application/json")

    def test_popup_register_then_login(self):
        r = self.post("register", {"email": "Priya.K@Gmail.com", "phone": "+91 98765 43210", "password": "secret123"})
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.json()["user"], {"name": "Priya K", "phone": "+91 98765 43210", "email": "priya.k@gmail.com"})
        c = Customer.objects.get()
        self.assertEqual(c.source, "popup")
        self.assertNotIn("secret123", c.password)  # only a hash is stored
        self.assertTrue(c.password.startswith(("pbkdf2_", "argon2", "bcrypt", "scrypt")))

        self.assertEqual(self.post("login", {"email": "priya.k@gmail.com", "password": "secret123"}).status_code, 200)
        r = self.post("login", {"email": "priya.k@gmail.com", "password": "wrong-pass"})
        self.assertEqual(r.status_code, 401)
        self.assertEqual(r.json()["errors"]["password"], "Email or password is not correct.")

    def test_duplicate_email_is_refused(self):
        self.post("register", {"email": "a@example.com", "phone": "+91 98765 43210", "password": "secret123"})
        r = self.post("register", {"email": "a@example.com", "phone": "+91 90000 00000", "password": "another1"})
        self.assertEqual(r.status_code, 409)
        self.assertIn("email", r.json()["errors"])

    def test_validation(self):
        r = self.post("register", {"email": "bad", "phone": "123", "password": "123"})
        self.assertEqual(r.status_code, 400)
        self.assertEqual(set(r.json()["errors"]), {"email", "phone", "password"})

    def test_login_attempts_are_limited(self):
        for _ in range(10):
            self.post("login", {"email": "x@example.com", "password": "nope"})
        self.assertEqual(self.post("login", {"email": "x@example.com", "password": "nope"}).status_code, 429)

    def test_mobile_otp_account(self):
        r = self.post("phone", {"phone": "+91 95660 48018", "name": "Arun", "email": "arun@example.com"})
        self.assertEqual(r.status_code, 200)
        self.post("phone", {"phone": "+919566048018"})  # same number signs in again: no duplicate
        c = Customer.objects.get()
        self.assertEqual((c.name, c.source, c.email, c.has_password), ("Arun", "otp", "arun@example.com", False))

    def test_inactive_customer_cannot_sign_in(self):
        self.post("register", {"email": "b@example.com", "phone": "+91 98765 43210", "password": "secret123"})
        Customer.objects.update(is_active=False)
        self.assertEqual(self.post("login", {"email": "b@example.com", "password": "secret123"}).status_code, 401)
