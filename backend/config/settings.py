"""Django settings for the Madras Modern Tourism backend.

Values that differ between your computer and the server come from environment variables, or from a `.env` file
next to manage.py (one NAME=value per line; the deploy workflow creates it on the server and never commits it):
DJANGO_SECRET_KEY, DJANGO_DEBUG (1/0), DJANGO_ALLOWED_HOSTS, CSRF_TRUSTED_ORIGINS, CORS_ALLOWED_ORIGINS, FRONTEND_URL,
and for MySQL: DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT.
"""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# Server settings file (not in git). Real environment variables win over it.
_env_file = BASE_DIR / ".env"
if _env_file.exists():
    for _line in _env_file.read_text(encoding="utf-8").splitlines():
        _name, _sep, _value = _line.strip().partition("=")
        if _sep and _name and not _name.startswith("#"):
            os.environ.setdefault(_name.strip(), _value.strip())


def env_list(name, default):
    return [v.strip() for v in os.environ.get(name, default).split(",") if v.strip()]


DEBUG = os.environ.get("DJANGO_DEBUG", "1") == "1"
# The fallback key is only for local development; set DJANGO_SECRET_KEY on the server.
SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "dev-only-change-me" if DEBUG else "")
if not SECRET_KEY:
    raise RuntimeError("Set the DJANGO_SECRET_KEY environment variable")

ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS", "127.0.0.1,localhost")

# Website origins allowed to call /api/ from the browser.
CORS_ALLOWED_ORIGINS = env_list(
    "CORS_ALLOWED_ORIGINS",
    "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3123,http://staging.madrasmoderntourism.com",
)
# Website address, used to preview photos given as website paths (/images/...) in the admin.
FRONTEND_URL = os.environ.get("FRONTEND_URL", "http://staging.madrasmoderntourism.com").rstrip("/")

CSRF_TRUSTED_ORIGINS = env_list("CSRF_TRUSTED_ORIGINS", "http://127.0.0.1:8000,http://localhost:8000")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "tours",
    "content",
    "enquiry",
    "accounts",
    "site_content",
    "panel",
    "seed",  # export_seed / load_seed: website data snapshot for the live server
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",  # serves /static/ (admin styles) when DEBUG is off
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "tours.cors.ApiCorsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# Database: MySQL when DB_NAME is set (the live server: CloudPanel's MySQL, values in .env written by the deploy),
# otherwise the local db.sqlite3 file (your computer and the GitHub test run).
if os.environ.get("DB_NAME"):
    # PyMySQL is pure Python, so `pip install` works on the server without MySQL build tools (mysqlclient needs
    # them, and root access). Django only checks the driver's version number, so report the one it expects.
    import pymysql

    pymysql.version_info = (2, 2, 1, "final", 0)
    pymysql.install_as_MySQLdb()

    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.mysql",
            "NAME": os.environ["DB_NAME"],
            "USER": os.environ.get("DB_USER", ""),
            "PASSWORD": os.environ.get("DB_PASSWORD", ""),
            "HOST": os.environ.get("DB_HOST", "127.0.0.1"),
            "PORT": os.environ.get("DB_PORT", "3306"),
            "CONN_MAX_AGE": 60,  # reuse a connection for a minute instead of opening one per request
            "OPTIONS": {
                "charset": "utf8mb4",  # Tamil text, ₹ and emoji
                "init_command": "SET sql_mode='STRICT_TRANS_TABLES'",
            },
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",
        }
    }

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage" if not DEBUG
                    else "django.contrib.staticfiles.storage.StaticFilesStorage"},
}

# Behind CloudPanel's Nginx: trust its https header so admin links and CSRF checks use the right scheme.
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
USE_X_FORWARDED_HOST = True

# Set DJANGO_HTTPS=1 once the backend domain has an SSL certificate: https only, secure cookies.
if os.environ.get("DJANGO_HTTPS") == "1":
    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    # The website's server calls the API over http://127.0.0.1 on the same machine; don't redirect that.
    SECURE_REDIRECT_EXEMPT = [r"^api/"]

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
