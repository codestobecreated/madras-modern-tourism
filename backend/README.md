# Madras Modern Tourism – backend (Django)

Admin for the tour packages and a read-only JSON API the website reads.

## Run on your computer

```bash
cd backend
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py load_seed          # all website data saved in seed/data/ (packages, content, site settings)
python manage.py createsuperuser    # your own admin username and password
python manage.py runserver
```

Admin: http://127.0.0.1:8000/admin/

## The `tours` app

Each **package** is entered once. The tick boxes at the top of the package form (also editable straight from the package list) decide where it shows:

| Tick | Website section | API |
|---|---|---|
| Published | everywhere (untick to hide) | – |
| Tours page | Tours page list | `GET /api/tours/` |
| Destination List | home Destination List (counts packages per destination) | `GET /api/destinations/` (also `/api/locations/`) |
| Hero search bar | Location / Trip Type options in the hero search | `GET /api/hero-filters/` |
| Featured Tours | home Featured Tours | `GET /api/tours/featured/` |

A package page always works while it is published: `GET /api/tours/<slug>/`.

Filters on `/api/tours/`: `?destination=bali&type=beach&days=4-7&price=5000-9999&currency=AED`.

Text boxes marked "one per line" (highlights, includes, excludes, hotels, itinerary points, info items) become lists in the API. Photos can be uploaded, or given as a website path such as `/images/home/tours/tour-hiker.webp`.

## The `content` app

Website content outside the packages. Only the data moves here; the website's design stays as it is. Every item has **Show on website** and **Order** (both editable from the list), and every photo can be uploaded or given as a website path (`/images/...`).

| Admin | Website section | API |
|---|---|---|
| Testimonials (home page) | Home "Testimonial" slider | `GET /api/testimonials/` |
| Offer banner (home page) | Home blue "Special offer for you" section: orange heading, title, paragraph, and **Show 50% discount image** (on/off) | `GET /api/offer-banner/` |
| Counters | Home numbers: Happy Travelers, Tent Sites, Satisfaction Rate, Years of Service | `GET /api/counters/` |
| Airline partners | "Our Airline Partners" row on the home and about pages (ticked logos only) | `GET /api/airline-partners/` (`?all=1` = every logo) |
| Video testimonials (about page) | About page "Testimonials" | `GET /api/video-testimonials/` |
| Gallery photos | Gallery page; no destination = "Happy Guests" tab | `GET /api/gallery/` (photos + filter tabs) |
| Blog posts | Blog page; tick **Home page** for the home Blog section | `GET /api/blog/`, `GET /api/blog/home/`, `GET /api/blog/<slug>/` |

Load what the website shows today (run `load_packages` first):

```bash
python manage.py load_content
```

## The `enquiry` app

Every form on the website is stored here, one admin list per category (plus **All enquiries**):

| Category (API slug) | Website form |
|---|---|
| Tour bookings (`tour-booking`) | Booking page reached from a package |
| Book Now (`book-now`) | Book Now page |
| Custom tour plans (`custom-tour`) | Custom Tour Planner |
| Contact us (`contact`) | Contact page |
| Travel insurance (`travel-insurance`) · Visa services (`visa`) · Indian transport (`transport`) · Hotel booking (`hotel`) · Ticketing (`ticketing`) · Umrah packages (`umrah`) · Passport services (`passport`) | Service pages |
| Welcome popup (`welcome-popup`) | Popup form (passwords are never stored) |
| Newsletter (`newsletter`) | Footer newsletter |
| Feedback (`feedback`) | Floating Feedback button |

`POST /api/enquiry/<category>/` with the form's fields (JSON or form-encoded) answers `201 {"status": "success", "reference": "MMT-000123"}` or `400 {"status": "error", "errors": {...}}`.
Name, phone and email are required on booking, plan, contact and service forms; everything else the form sends is kept and shown in the admin. A hidden `website` field catches bots, and one address can send 30 forms an hour.

In the admin the customer's data is read-only; our team sets **Status** (New → Contacted → Booked / done → Closed, or Spam) and **Our notes**, from the list or with bulk actions.

## The `site_content` app

| Admin | Website |
|---|---|
| Contact details (one row) | Header top bar (address, email, phone, Instagram, WhatsApp), footer email, policy pages' contact line |
| Offices | Footer offices, contact page office cards and map links |
| Office hours | Contact page "Office Hours" |
| Header menu items | Header menu and mobile menu (drop-down items are edited inside their parent) |
| Policy pages | Privacy Policy, Terms & Conditions, Refund Policy: "Last updated", intro and numbered sections. In a section, leave an empty line between paragraphs and start bullet lines with `- `. |

API: `GET /api/site/`, `GET /api/legal/<slug>/`.

## The `accounts` app

Customer accounts from the welcome popup (email, phone, password) and the Sign in / Register page (name, email, phone, password). Everyone signs in with their email and password. Passwords are stored only as Django password hashes; customers cannot open this admin. Untick **Can sign in** to block an account.

API (POST): `/api/accounts/register/`, `/api/accounts/login/` (10 wrong tries per 15 minutes per address).

## How the website uses it

The Next.js server (not the visitor's browser) reads the API, in `frontend/app/lib/backend.ts`:

- Pages are refreshed from the backend at most every **60 seconds**, so an admin change shows on the site within about a minute.
- If the backend is not running, every section quietly uses the data built into the frontend, so the site always looks the same.
- Forms, sign in and register are posted by the visitor's browser straight to this backend's `/api/` (so the
  website's domain must be in `CORS_ALLOWED_ORIGINS`).
- The frontend gets the backend URL from `NEXT_PUBLIC_BACKEND_URL` in `frontend/.env.development`
  (`http://127.0.0.1:8000`, for `npm run dev`) and `frontend/.env.production` (`https://core.madrasmoderntourism.com`).

## Seed data (`seed` app): your local data on the live site

`seed/data/` holds a snapshot of the website data, one file per section:

| File | What is in it |
| --- | --- |
| `tours.json` | destinations, trip types, tour packages, itineraries, photos, rates, info blocks |
| `content.json` | testimonials, video reviews, offer banner, counters, airline logos, gallery, blog |
| `site_content.json` | contact details, offices, office hours, menu, policy pages |
| `files/` | photos uploaded through the client panel or admin (copy of `media/`) |

Enquiries, customer accounts and staff users are never in the seed (personal data and passwords).

```bash
python manage.py export_seed              # after editing data locally: save it into seed/data/, then commit + push
python manage.py load_seed                # fill only empty sections (the deploy runs this every time)
python manage.py load_seed --replace      # replace this database's sections with the seed
python manage.py load_seed --replace --section tours   # one section only (tours / content / site_content)
```

The older `load_packages`, `load_content` and `load_site` commands still work; they load the hand-written
first version of the data.

## Deploy (core.madrasmoderntourism.com)

`.github/workflows/deploy-backend.yml` runs on every push to `assistant-frontend` that changes `backend/`:
tests first (nothing is deployed if they fail), then upload over SSH as the CloudPanel site user, `pip install`,
`migrate`, `collectstatic`, and a graceful Gunicorn reload on `127.0.0.1:8000` (CloudPanel's Nginx forwards the
domain to it; a `@reboot` cron entry starts it after a server restart). On the first deploy it creates `.env`
with a random secret key. Every deploy runs `load_seed`, which fills only empty sections from `seed/data/`, so
admin edits on the live site are never overwritten (run `load_seed --replace` on the server to force the seed). Secrets: `CORE_SSH_HOST`, `CORE_SSH_PORT`, `CORE_SSH_USER`, `CORE_SSH_KEY`, and `CORE_DB_PASSWORD`.

**Live database (MySQL).** CloudPanel -> core site -> Databases has the database `madras-tourism-db` and user
`madras-tourism-user`. Put that user's password in the GitHub secret `CORE_DB_PASSWORD` (never in the code or a
chat). Each deploy writes `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` into the server's `.env`,
checks the connection, runs `migrate` (creates the tables) and `load_seed` (fills them from `seed/data/` the first
time). Without the secret the backend keeps using `db.sqlite3`. Other names: repository variables `CORE_DB_NAME`
and `CORE_DB_USER`. Staff logins are not in the seed: after the first MySQL deploy, run `createsuperuser` and
`create_panel_user` on the server.

On the server (`ssh madrasmoderntourism-core@<server>`), from the site folder:

```bash
venv/bin/python manage.py createsuperuser   # admin login
venv/bin/python manage.py create_panel_user --username <name> --email <mail> --name "<Full name>"  # client panel login
venv/bin/python manage.py load_seed --replace   # put the committed seed data on live (overwrites live edits)
tail -50 logs/error.log                     # Gunicorn errors
```

## Server settings (`.env` next to manage.py, or environment variables)

| Variable | Example |
|---|---|
| `DJANGO_SECRET_KEY` | a long random string (required when `DJANGO_DEBUG=0`; created by the first deploy) |
| `DJANGO_DEBUG` | `0` on the server |
| `DJANGO_ALLOWED_HOSTS` | `core.madrasmoderntourism.com,127.0.0.1,localhost` |
| `CSRF_TRUSTED_ORIGINS` | `https://core.madrasmoderntourism.com,http://core.madrasmoderntourism.com` |
| `CORS_ALLOWED_ORIGINS` | `http://staging.madrasmoderntourism.com` |
| `FRONTEND_URL` | `http://staging.madrasmoderntourism.com` (admin photo previews) |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | MySQL database, user and password (set by the deploy from GitHub; no `DB_NAME` = SQLite) |
| `DB_HOST`, `DB_PORT` | `127.0.0.1`, `3306` |
| `DJANGO_HTTPS` | `1` once the domain has an SSL certificate (https only, secure cookies) |

Tests: `python manage.py test`
