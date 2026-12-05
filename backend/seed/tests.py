import json
from io import StringIO

from django.apps import apps
from django.core.management import call_command
from django.test import TestCase

from content.models import OfferBanner
from seed.management.commands.load_seed import DATA_DIR
from seed.sections import SECTIONS
from tours.models import Tour


def seed_counts():
    """Rows per model in the committed seed files, e.g. {"tours.tour": 21}."""
    counts = {}
    for file_name, _ in SECTIONS.values():
        for row in json.loads((DATA_DIR / file_name).read_text(encoding="utf-8")):
            counts[row["model"]] = counts.get(row["model"], 0) + 1
    return counts


def db_counts():
    return {label.lower(): apps.get_model(label).objects.count() for _, labels in SECTIONS.values() for label in labels}


class LoadSeedTests(TestCase):
    def load(self, *args):
        call_command("load_seed", *args, stdout=StringIO())

    def test_empty_database_gets_every_seed_row(self):
        self.load()
        expected = seed_counts()
        self.assertTrue(expected.get("tours.tour"), "seed has tour packages")
        for label, count in db_counts().items():
            self.assertEqual(count, expected.get(label, 0), label)

    def test_existing_data_is_left_alone_without_replace(self):
        self.load()
        banner = OfferBanner.objects.first()
        banner.title = "Changed on the live site"
        banner.save()
        self.load()  # a second deploy
        self.assertEqual(OfferBanner.objects.first().title, "Changed on the live site")

    def test_replace_puts_the_seed_back(self):
        self.load()
        Tour.objects.filter(pk=Tour.objects.first().pk).delete()
        self.load("--replace", "--section", "tours")
        self.assertEqual(Tour.objects.count(), seed_counts()["tours.tour"])
