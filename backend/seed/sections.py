"""What goes into the seed snapshot, and in which order.

Each section is one file in seed/data/ and is loaded on its own, so a section the server already has data for
is left alone while an empty one is filled.

Not included on purpose:
  * enquiry  - real customer messages (personal data) stay on the server they were sent to.
  * accounts - website customer accounts (personal data, passwords).
  * auth     - staff users and passwords; make them on the server with `create_panel_user`.
"""

# section name -> (file name, "app_label.Model" list in load order: a model comes after the models it points to)
SECTIONS = {
    "tours": (
        "tours.json",
        [
            "tours.Destination",   # destinations (Bali, Dubai, Kerala ...)
            "tours.TripType",      # trip types (Honeymoon, Family ...)
            "tours.Tour",          # tour packages with all their tick boxes
            "tours.ItineraryDay",  # day-by-day plan of each package
            "tours.TourImage",     # package photo gallery
            "tours.RateRow",       # price table rows
            "tours.TourNote",      # info blocks (inclusions, policies ...)
        ],
    ),
    "content": (
        "content.json",
        [
            "content.Testimonial",       # written customer reviews
            "content.VideoTestimonial",  # video reviews
            "content.OfferBanner",       # home page special offer banner
            "content.Counter",           # numbers strip (happy travellers ...)
            "content.AirlinePartner",    # airline logos
            "content.GalleryPhoto",      # gallery page photos
            "content.BlogPost",          # news & articles
        ],
    ),
    "site_content": (
        "site_content.json",
        [
            "site_content.SiteSettings",  # phone, e-mail, social links ...
            "site_content.Office",        # office addresses
            "site_content.OfficeHour",    # opening hours
            "site_content.MenuItem",      # header / footer menu
            "site_content.LegalPage",     # privacy, terms ... pages
            "site_content.LegalSection",  # paragraphs of those pages
        ],
    ),
}

# Uploaded photos (from the client panel or Django admin) are copied here so the seed is complete.
# Not called "media": the deploy package leaves out every folder with that name.
FILES_DIR = "files"

# Local addresses that may be inside saved photo links; the export turns them into the live backend address.
LOCAL_ORIGINS = ("http://127.0.0.1:8000", "http://localhost:8000")
LIVE_BACKEND_URL = "https://core.madrasmoderntourism.com"
