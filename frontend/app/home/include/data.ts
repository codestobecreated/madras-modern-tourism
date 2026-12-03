// Static content for the home page sections. Swap these for backend data as the API grows.

export const BACKEND_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";

export const img = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

/** Main (India) contact used in the header, forms and floating buttons. */
export const contact = {
  address: "Coimbatore, India · Dubai, UAE",
  email: "holidays@mm-tourism.com",
  phone: "+91 95660 48018",
};

/** Both offices: India packages are handled from Coimbatore, UAE packages from Dubai. */
export const offices = [
  {
    key: "india",
    name: "Coimbatore Office",
    legal: "Madras Modern Tourism",
    city: "Coimbatore, Tamil Nadu, India",
    address: "398/4, Perur Main Road, Selvapuram South, Coimbatore, Tamil Nadu 641026, India",
    phones: ["+91 95660 48018", "+91 75300 12744", "+91 75300 65344"],
    emails: ["holidays@mm-tourism.com", "Rajeshwari@mm-tourism.com"],
    whatsapp: "+91 95660 48018",
    map: "https://maps.app.goo.gl/Ao32ydtW9KqhP5rTA",
  },
  {
    key: "uae",
    name: "Dubai Office",
    legal: "Madras Modern Tourism LLC",
    city: "Al Qusais, Dubai, United Arab Emirates",
    address: "115/02 M Floor, Sheikha Mhara Ahmed Al Ghrair Building, Al Qusais, Dubai, UAE",
    phones: ["+971 52 688 0615", "+971 4 591 2828", "+971 58 928 1100", "+971 56 994 8926"],
    emails: ["tours@mm-tourism.com", "sales@mm-tourism.com", "Rajeshwari@mm-tourism.com"],
    whatsapp: "+971 52 688 0615",
    map: "https://maps.app.goo.gl/9yUazzERvWzDHmwu5",
  },
];

export const socials = {
  instagram: "https://www.instagram.com/madrasmoderntourismindia",
};

/** wa.me link for a phone number with an optional pre-filled message. */
export const whatsappLink = (phone: string, text?: string) =>
  `https://wa.me/${phone.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** tel: link for a displayed phone number. */
export const telLink = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;

export type NavItem = { label: string; href: string; children?: NavItem[] };

export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Tours", href: "/tours-filter-sidebar" },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "Travel Insurance", href: "/services/travel-insurance" },
      { label: "Worldwide Visa", href: "/services/visa-services" },
      { label: "Transportation Services", href: "/services/indian-transport" },
      { label: "Hotel Reservations", href: "/services/hotel-booking" },
      { label: "Ticketing", href: "/services/ticketing" },
      { label: "Umrah Packages", href: "/services/umrah-packages" },
      { label: "Passport Services", href: "/services/passport-services" },
    ],
  },
  { label: "Gallery", href: "/gallery" },
  {
    label: "Blog",
    href: "/news",
    children: [{ label: "Latest Posts", href: "/news" }],
  },
  { label: "Contact", href: "/contact" },
];

export const heroSlides = [
  { script: "Amazing places to relax", title: "Beginning of your Travel Journey" },
  { script: "Explore Tamil Nadu", title: "Temples, Coasts & Hill Stations" },
  { script: "Unforgettable memories", title: "Plan Your Perfect Getaway" },
];

export const aboutFeatures = [
  { icon: "fa-solid fa-person-hiking", title: "Friendly Guides", text: "Local experts who know every street, story, and hidden gem." },
  { icon: "fa-solid fa-suitcase-rolling", title: "Safe Travel", text: "Verified hotels and homestays, licensed drivers, and 24/7 trip support. Travel Safely. Explore Freely." },
];

export const aboutChecks = [
  "Award winning travel agency",
  "Hand-picked hotels and homestays",
  "Flexible, fully customisable itineraries",
];

/** Home page image by section folder, e.g. asset("tours/tour-hiker") -> /images/home/tours/tour-hiker.webp */
export const asset = (path: string) => `/images/home/${path}.webp`;

export type Currency = "INR" | "AED";

/** Package price in its currency (India packages in ₹, UAE packages in AED); 0 means priced on request. */
export const money = (n: number, currency: Currency = "INR") =>
  n > 0 ? (currency === "AED" ? `AED ${n.toLocaleString("en-US")}` : `₹${n.toLocaleString("en-IN")}`) : "On request";

/** Rupee price; 0 means the package is priced on request. */
export const inr = (n: number) => money(n);

/** Rough AED to INR rate, only for sorting and filtering mixed-currency lists (never shown as a price). */
export const aedToInr = 23;

export type Tour = {
  slug: string;
  title: string;
  text: string;
  image: string;
  rating: number;
  reviews: number;
  duration: string;
  group: string;
  location: string;
  price: number;
  oldPrice?: number;
  badge?: string;
  /** Defaults to INR; UAE (Dubai office) packages are priced in AED. */
  currency?: Currency;
};

/** Real customer reviews (from the client's "Happy Guests" posters and messages). */
export const testimonials = [
  {
    name: "Prabhu Shankar",
    role: "Bali honeymoon · Google review",
    image: "/images/guests/prabhu-bali-2.webp",
    text: "From booking to the end of the trip, everything was perfectly organized and smoothly managed. Everything was exactly as promised, with no hidden charges. Thank you, Madras Tourism, for making our honeymoon so memorable. Highly recommended!",
  },
  {
    name: "Sivan Diveeth",
    role: "Bali family trip",
    image: "/images/guests/diveeth-sivan.webp",
    text: "A huge thanks to Mohammed Hasib bro for his effort and concern from the moment I stepped into the office till the end of the trip. Very calm and gave full support. Hope we will be doing lots and lots of trips together in the upcoming days!",
  },
  {
    name: "Sowmya",
    role: "Dubai trip",
    image: "/images/guests/review-sowmya-dubai.webp",
    text: "We had a great time here because of you all! We are very happy!! A very big thanks to Mr. Mohamed Hasib, because of him only we selected this travel agency. He is very kind to us and gave us all the information we needed!",
  },
];

export const counters = [
  { value: 30.3, suffix: "k", label: "Happy Travelers", decimals: 1, icon: "fa-solid fa-person-walking-luggage" },
  { value: 40.5, suffix: "k", label: "Tent Sites", decimals: 1, icon: "fa-solid fa-campground" },
  { value: 88.9, suffix: "%", label: "Satisfaction Rate", decimals: 1, icon: "fa-solid fa-thumbs-up" },
  { value: 6.3, suffix: "+", label: "Years of Service", decimals: 2, icon: "fa-solid fa-headset" },
];

export const gallery = [
  asset("tours/tour-paraglide"),
  asset("destinations/dest-beach"),
  asset("tours/tour-hiker"),
  asset("gallery/gallery-plane"),
  asset("tours/tour-photographer"),
];

export const whyChoose = [
  { icon: "fa-solid fa-plane-departure", title: "Professional & Certified" },
  { icon: "fa-solid fa-credit-card", title: "Best Price Guarantee" },
  { icon: "fa-solid fa-laptop", title: "Get Instant Tour Bookings" },
  { icon: "fa-solid fa-person-hiking", title: "Experienced Guide" },
];

export const posts = [
  { date: "04", month: "Nov", title: "Top 8 Amazing Places to Stay in Tamil Nadu", image: img("1602216056096-3b40cc0c9944") },
  { date: "04", month: "Nov", title: "Journeys are best measured with friends", image: img("1527631746610-bca00a040d60") },
  { date: "04", month: "Nov", title: "Top 5 destinations & adventure travel", image: img("1506905925346-21bda4d32df4") },
];

// Placeholder partner names; swap for real partner logos.
export const promos = [
  { tag: "Special offer", title: "Book Your Adventure Today!", image: asset("promos/promo-couple"), tone: "blue" },
];

export const footerLinks = {
  Company: [
    { label: "Tour Listings", href: "/tours-filter-sidebar" },
    { label: "Our Services", href: "/services" },
    { label: "Custom Tour Planner", href: "/custom-tour" },
  ],
  Explore: [
    { label: "About", href: "/about" },
    { label: "Gallery", href: "/gallery" },
    { label: "Testimonials", href: "/#testimonials" },
    { label: "Blog", href: "/news" },
    { label: "Contact Now", href: "/contact" },
  ],
};
