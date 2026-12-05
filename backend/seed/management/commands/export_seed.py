"""Save this database's website data into seed/data/ (run on your computer, then commit and push).

    python manage.py export_seed
    python manage.py export_seed --live-url https://core.madrasmoderntourism.com

Writes one JSON file per section (see seed/sections.py) and copies uploaded photos into seed/data/files/.
"""

import json
import shutil
from pathlib import Path

from django.apps import apps
from django.conf import settings
from django.core import serializers
from django.core.management.base import BaseCommand

from seed.sections import FILES_DIR, LIVE_BACKEND_URL, LOCAL_ORIGINS, SECTIONS

DATA_DIR = Path(__file__).resolve().parents[2] / "data"


class Command(BaseCommand):
    help = "Save the website data (packages, content, site settings) into seed/data/ for loading on the live server."

    def add_arguments(self, parser):
        parser.add_argument("--live-url", default=LIVE_BACKEND_URL,
                            help="Backend address used on the live site, put in place of local photo links.")

    def handle(self, *args, live_url, **opts):
        live_url = live_url.rstrip("/")
        DATA_DIR.mkdir(parents=True, exist_ok=True)

        for section, (file_name, labels) in SECTIONS.items():
            rows = []
            for label in labels:
                model = apps.get_model(label)
                # Same order every time (by id) so a re-export only shows real changes in git.
                rows += json.loads(serializers.serialize("json", model.objects.order_by("pk")))

            text = json.dumps(rows, ensure_ascii=False, indent=2)
            # Photos uploaded on this computer have local links; point them at the live backend instead.
            for origin in LOCAL_ORIGINS:
                text = text.replace(origin, live_url)

            (DATA_DIR / file_name).write_text(text + "\n", encoding="utf-8")
            self.stdout.write(f"  {section:<13} {len(rows):>4} rows -> seed/data/{file_name}")

        # Uploaded photos: copy media/ into seed/data/files/ (replacing the old copy).
        files_dir = DATA_DIR / FILES_DIR
        shutil.rmtree(files_dir, ignore_errors=True)
        media = Path(settings.MEDIA_ROOT)
        copied = 0
        if media.is_dir():
            for src in media.rglob("*"):
                if src.is_file():
                    dest = files_dir / src.relative_to(media)
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(src, dest)
                    copied += 1
        self.stdout.write(f"  photos        {copied:>4} files -> seed/data/{FILES_DIR}/")
        self.stdout.write(self.style.SUCCESS("Seed saved. Commit seed/data/ and push; the deploy loads it on the live server."))
