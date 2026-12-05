from django.apps import AppConfig


class SeedConfig(AppConfig):
    """Website data snapshot: `export_seed` saves it from this database, `load_seed` puts it into another one."""

    name = "seed"
    verbose_name = "Seed data"
