"""Read-only JSON API. Field names match the data the website uses today, so it can switch over unchanged."""

from django.http import Http404, JsonResponse
from django.views.decorators.http import require_GET

from .models import AirlinePartner, BlogPost, Counter, GalleryPhoto, SpecialOffer, Testimonial, VideoTestimonial


def url(request, file_field, path):
    if file_field:
        return request.build_absolute_uri(file_field.url)
    return path or ""


def active(model):
    return model.objects.filter(is_active=True)


@require_GET
def testimonials(request):
    return JsonResponse({"testimonials": [
        {"name": t.name, "role": t.role, "image": url(request, t.photo, t.photo_path), "text": t.text}
        for t in active(Testimonial)
    ]})


@require_GET
def video_testimonials(request):
    items = []
    for v in active(VideoTestimonial):
        item = {
            "name": v.name,
            "trip": v.trip,
            "image": url(request, v.photo, v.photo_path),
            "poster": url(request, v.poster, v.poster_path),
            "quote": v.quote,
        }
        video = url(request, v.video, v.video_path)
        if video:
            item["video"] = video
        if v.duration:
            item["duration"] = v.duration
        items.append(item)
    return JsonResponse({"videoReviews": items})


@require_GET
def special_offer(request):
    o = active(SpecialOffer).first()
    if not o:
        raise Http404("No special offer")
    return JsonResponse({
        "tag": o.tag, "title": o.title, "text": o.text, "button_label": o.button_label,
        "button_url": o.button_url, "image": url(request, o.image, o.image_path),
    })


@require_GET
def counters(request):
    return JsonResponse({"counters": [
        {"value": float(c.value), "suffix": c.suffix, "label": c.label, "decimals": c.decimals, "icon": c.icon}
        for c in active(Counter)
    ]})


@require_GET
def airline_partners(request):
    """Logos ticked "Show on website" (the home and about pages show the same row). ?all=1 lists every logo."""
    qs = AirlinePartner.objects.all() if request.GET.get("all") == "1" else active(AirlinePartner)
    return JsonResponse({"partners": [{"name": a.name, "logo": url(request, a.logo, a.logo_path)} for a in qs]})


@require_GET
def gallery(request):
    photos = list(active(GalleryPhoto).select_related("destination"))
    items = [
        {"src": url(request, p.image, p.image_path), "destination": p.destination.slug if p.destination else "guests",
         "caption": p.caption}
        for p in photos
    ]
    # Filter tabs: All, Happy Guests, then each destination that has photos (in destination order).
    dests = sorted({p.destination for p in photos if p.destination}, key=lambda d: (d.order, d.name))
    filters = [{"slug": "all", "name": "All"}]
    if any(p.destination is None for p in photos):
        filters.append({"slug": "guests", "name": "Happy Guests"})
    filters += [{"slug": d.slug, "name": d.name} for d in dests]
    return JsonResponse({"photos": items, "filters": filters})


def post_json(request, p, full=False):
    data = {
        "slug": p.slug,
        "date": p.date.strftime("%d"),
        "month": p.date.strftime("%b"),
        "published": p.date.isoformat(),
        "title": p.title,
        "image": url(request, p.image, p.image_path),
        "author": p.author,
        "excerpt": p.excerpt,
    }
    if full:
        data["body"] = p.paragraphs
    return data


@require_GET
def blog(request):
    return JsonResponse({"posts": [post_json(request, p, full=True) for p in active(BlogPost)]})


@require_GET
def blog_home(request):
    return JsonResponse({"posts": [post_json(request, p) for p in active(BlogPost).filter(show_on_home=True)]})


@require_GET
def blog_post(request, slug):
    p = active(BlogPost).filter(slug=slug).first()
    if not p:
        raise Http404("Post not found")
    return JsonResponse(post_json(request, p, full=True))
