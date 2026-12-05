"""Put the saved website data (seed/data/) into this database (the live server runs this on every deploy).

    python manage.py load_seed                            # fill only the sections that are still empty (default)
    python manage.py load_seed --replace                  # throw away this database's data and load the seed
    python manage.py load_seed --replace --section tours  # same, for one section only

Without --replace nothing the client already changed on the live site is touched: a section that has any data is
skipped. Enquiries, customer accounts and staff users are never part of the seed.
"""

import shutil
from pathlib import Path

from django.apps import apps
from django.conf import settings
from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.db import transaction

from seed.sections import FILES_DIR, SECTIONS

DATA_DIR = Path(__file__).resolve().parents[2] / "data"


class Command(BaseCommand):
    help = "Load seed/data/ into this database: empty sections only, or everything with --replace."

    def add_arguments(self, parser):
        parser.add_argument("--replace", action="store_true",
                            help="Delete the existing rows of each section first, then load the seed.")
        parser.add_argument("--section", choices=list(SECTIONS), action="append",
                            help="Only this section (can be given more than once). Default: all.")

    def handle(self, *args, replace=False, section=None, **opts):
        for name in section or SECTIONS:
            file_name, labels = SECTIONS[name]
            path = DATA_DIR / file_name
            if not path.exists():
                self.stdout.write(f"  {name:<13} no seed file, skipped")
                continue

            models = [apps.get_model(label) for label in labels]
            if not replace and any(m.objects.exists() for m in models):
                self.stdout.write(f"  {name:<13} already has data, left as it is")
                continue

            # All or nothing: if loading fails half-way, the section keeps its old data.
            with transaction.atomic():
                if replace:
                    # Children first (reverse load order) so nothing is left pointing at a deleted row.
                    for model in reversed(models):
                        model.objects.all().delete()
                call_command("loaddata", str(path), verbosity=0)
            self.stdout.write(self.style.SUCCESS(f"  {name:<13} loaded from seed/data/{file_name}"))

        self._copy_photos()

    def _copy_photos(self):
        """Uploaded photos from the seed go into media/; photos already on the server are never overwritten."""
        src_root = DATA_DIR / FILES_DIR
        if not src_root.is_dir():
            return
        media = Path(settings.MEDIA_ROOT)
        added = 0
        for src in src_root.rglob("*"):
            if src.is_file():
                dest = media / src.relative_to(src_root)
                if not dest.exists():
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(src, dest)
                    added += 1
        self.stdout.write(f"  photos        {added} new file(s) copied into media/")
