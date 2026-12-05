"""Create (or reset) a staff account for the client panel and the Django admin.

    python manage.py create_panel_user                       # demo account "demo", random password
    python manage.py create_panel_user --username priya --email priya@mm-tourism.com --name "Priya"

The password is printed once (and, with --save, written to a local file that git ignores). Staff accounts can sign
in to the website's /dashboard and to /admin/ with limited admin rights (no user management).
"""

import secrets
from pathlib import Path

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission
from django.core.management.base import BaseCommand

SAVE_FILE = Path(__file__).resolve().parents[3] / "panel-login.local.txt"
APPS = ["tours", "content", "enquiry", "site_content", "accounts"]


class Command(BaseCommand):
    help = "Create or reset a staff account for the client panel"

    def add_arguments(self, parser):
        parser.add_argument("--username", default="demo")
        parser.add_argument("--email", default="demo@mm-tourism.com")
        parser.add_argument("--name", default="Demo Staff")
        parser.add_argument("--password", help="Leave out to generate a random one.")
        parser.add_argument("--save", action="store_true", help=f"Also write the login to {SAVE_FILE.name}.")

    def handle(self, *args, **opts):
        password = opts["password"] or secrets.token_urlsafe(10)
        first, _, last = opts["name"].partition(" ")
        user, created = get_user_model().objects.get_or_create(username=opts["username"])
        user.email, user.first_name, user.last_name = opts["email"], first, last
        user.is_staff, user.is_active = True, True
        user.set_password(password)
        user.save()
        # Django admin rights for the website's content (not users or permissions)
        user.user_permissions.set(Permission.objects.filter(content_type__app_label__in=APPS))
        text = f"Client panel / Django admin login\nusername: {user.username}\npassword: {password}\n"
        if opts["save"]:
            SAVE_FILE.write_text(text, encoding="utf-8")
            self.stdout.write(f"Saved to {SAVE_FILE}")
        self.stdout.write(self.style.SUCCESS(("Created" if created else "Reset") + f" staff account '{user.username}'."))
        self.stdout.write(f"Password: {password}")
