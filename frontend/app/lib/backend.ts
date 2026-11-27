// Server-side reads from the Django backend (backend/ in this repo).
// Every function returns `undefined` when the backend is not reachable, and each component then keeps using its
// built-in data, so the site looks and works the same with or without the backend.

import type { Post, TourDetail } from "../home/include/catalog";
import type { NavItem, Tour } from "../home/include/data";
import type { LegalSection } from "../home/include/legal-page";

/** Server-to-server address of the backend (the browser never calls it directly; forms go through /backend-api). */
export const BACKEND_URL = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");

/** How long (seconds) a page keeps backend data before fetching it again. */
const REVALIDATE = 60;
const TIMEOUT_MS = 2500;

/** JSON null -> missing key, so backend objects match the optional fields of the built-in data. */
function dropNulls<T>(value: T): T {
  if (Array.isArray(value)) return value.map(dropNulls) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== null).map(([k, v]) => [k, dropNulls(v)]),
    ) as T;
  }
  return value;
}

async function get<T>(path: string): Promise<T | undefined> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/${path}`, {
      next: { revalidate: REVALIDATE },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return undefined;
    return dropNulls((await res.json()) as T);
  } catch {
    return undefined;
  }
}

/** A list from the backend, or undefined when it is unreachable or empty (an empty list would blank a section). */
async function list<T>(path: string, key: string): Promise<T[] | undefined> {
  const data = await get<Record<string, T[]>>(path);
  const items = data?.[key];
  return Array.isArray(items) && items.length > 0 ? items : undefined;
}

export type TourCardData = Tour & { destination: string; type: string };

// --- tours app ---
export type ToursPageData = {
  tours: TourCardData[];
  /** Filter names, taken from the packages above (admin order). */
  destinations: { slug: string; name: string; country: string }[];
  trip_types: { slug: string; title: string; icon: string }[];
};
export async function getToursPage() {
  const data = await get<ToursPageData>("tours/");
  return data?.tours?.length ? data : undefined;
}
export const getTours = async () => (await getToursPage())?.tours;
export const getFeaturedTours = () => list<TourCardData>("tours/featured/", "tours");
export const getTour = (slug: string) => get<TourDetail>(`tours/${encodeURIComponent(slug)}/`);

export type DestinationCard = {
  id: number;
  name: string;
  slug: string;
  subtitle: string;
  listings_count: number;
  image_url: string;
  card_style: "orange" | "blue";
};
export const getDestinationList = () => list<DestinationCard>("destinations/", "destinations");

export type HeroFilters = {
  locations: { id: number; name: string; slug: string; children?: { name: string; slug: string }[] }[];
  trip_types: { id: number; name: string; slug: string }[];
};
export async function getHeroFilters() {
  const data = await get<HeroFilters>("hero-filters/");
  return data?.locations?.length ? data : undefined;
}

// --- content app ---
export type Testimonial = { name: string; role: string; image: string; text: string };
export const getTestimonials = () => list<Testimonial>("testimonials/", "testimonials");

export type VideoReview = { name: string; trip: string; image: string; poster: string; quote: string; video?: string; duration?: string };
export const getVideoReviews = () => list<VideoReview>("video-testimonials/", "videoReviews");

export type SpecialOffer = { tag: string; title: string; text: string; button_label: string; button_url: string; image: string };
export const getSpecialOffer = () => get<SpecialOffer>("special-offer/");

export type CounterItem = { value: number; suffix: string; label: string; decimals: number; icon: string };
export const getCounters = () => list<CounterItem>("counters/", "counters");

export type AirlinePartner = { name: string; logo: string };
export const getAirlinePartners = () => list<AirlinePartner>("airline-partners/", "partners");

export type GalleryPhoto = { src: string; destination: string; caption: string };
export type GalleryData = { photos: GalleryPhoto[]; filters: { slug: string; name: string }[] };
export async function getGallery() {
  const data = await get<GalleryData>("gallery/");
  return data?.photos?.length ? data : undefined;
}

export type BlogCard = { slug: string; date: string; month: string; title: string; image: string; author: string; excerpt: string };
export const getPosts = () => list<Post>("blog/", "posts");
export const getHomePosts = () => list<BlogCard>("blog/home/", "posts");
export const getPost = (slug: string) => get<Post>(`blog/${encodeURIComponent(slug)}/`);

// --- site_content app: header, footer, contact page, policy pages ---
export type Office = {
  key: string;
  name: string;
  legal: string;
  city: string;
  address: string;
  phones: string[];
  emails: string[];
  whatsapp: string;
  map: string;
};
export type SiteData = {
  contact: { address: string; email: string; phone: string };
  socials: { instagram: string };
  offices: Office[];
  hours: { day: string; time: string }[];
  navItems: NavItem[];
};
/** Contact details, offices, office hours and the header menu (one request, shared by the whole page). */
export async function getSite() {
  const data = await get<SiteData>("site/");
  return data?.contact && data.offices?.length && data.navItems?.length ? data : undefined;
}

export type LegalPageData = { updated: string; intro: string; sections: LegalSection[] };
export async function getLegalPage(slug: string) {
  const data = await get<LegalPageData>(`legal/${encodeURIComponent(slug)}/`);
  return data?.sections?.length ? data : undefined;
}
