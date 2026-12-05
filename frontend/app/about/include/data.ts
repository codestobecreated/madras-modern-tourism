// Static content for the About page. Images live in public/images/about/<section>/.

/** About page image, e.g. aboutImg("know-us/badge") -> /images/about/know-us/badge.webp */
export const aboutImg = (path: string) => `/images/about/${path}.webp`;

export const knowUs = {
  text: "Every journey begins with a dream, and at Madras Modern Tourism, we make it our mission to bring those dreams to life. With a passion for travel and a commitment to exceptional service, we bring together personalised planning, reliable arrangements and safe travel solutions to make every journey unforgettable. Relaxing getaways, family holidays, or adventures across continents—wherever you dream of going, we’re here to take you.",
  feature: {
    image: aboutImg("know-us/consultation"),
    title: "Free Consultation",
    text: "Tell us your dates and budget and we will sketch a plan for you, free.",
  },
  checks: [
    "Offices in Coimbatore, India and Dubai, UAE",
    "Tailor-made itineraries for every travel style and budget",
    "Flights, hotels, visas, transport and complete tour management",
  ],
  photoMain: aboutImg("know-us/main-photo"),
  photoMainCaption: "Beautiful Places",
  photoSmall: aboutImg("know-us/small-photo"),
  badge: aboutImg("know-us/badge"),
  shape: aboutImg("know-us/shape"),
};

/** Company story, mission, vision and core values, as supplied by the client. */
export const company = {
  overview:
    "A trusted travel company with offices in Coimbatore, India and Dubai, UAE. We plan holidays across India, the GCC and the world, handling flights, hotels, visas, transport and complete tours.",
  highlights: [
    { icon: "fa-solid fa-building", value: "2 Offices", label: "Coimbatore & Dubai" },
    { icon: "fa-solid fa-earth-asia", value: "India · GCC · World", label: "Holidays we plan" },
    { icon: "fa-solid fa-passport", value: "End to end", label: "Flights, hotels, visas & tours" },
  ],
  mission: "Expert-planned, end-to-end travel with support at every stage, so every trip is smooth, safe and affordable.",
  vision: "To be the most trusted and innovative travel partner, helping everyone explore the world with confidence and ease.",
  values: [
    { icon: "fa-solid fa-heart", title: "Customer First", text: "Customers are at the heart of everything we do, with personalised service and attention to detail." },
    { icon: "fa-solid fa-handshake", title: "Integrity & Transparency", text: "Honest, professional and ethical business that builds long-term trust." },
    { icon: "fa-solid fa-award", title: "Excellence in Service", text: "High-quality travel solutions delivered with efficiency and reliability." },
    { icon: "fa-solid fa-lightbulb", title: "Innovation", text: "We adapt to new travel trends and technology for modern, convenient travel." },
    { icon: "fa-solid fa-plane-departure", title: "Passion for Travel", text: "A team that loves exploring the world and helping travellers discover it with confidence." },
    { icon: "fa-solid fa-check-double", title: "Commitment", text: "Dedicated to making every journey smooth, enjoyable and unforgettable." },
  ],
};

/**
 * Guest stories for the About page carousel: the real review video from the client's Drive plus real written
 * reviews (photo + their words). Cards with a `video` play it; the others open their photo.
 */
export const videoReviews: { name: string; trip: string; image: string; poster: string; quote: string; video?: string; duration?: string }[] = [
  {
    name: "Our Bali guests",
    trip: "Bali",
    image: "/images/guests/diveeth-sivan-bali.webp",
    poster: "/videos/reviews/bali-review-poster.webp",
    video: "/videos/reviews/bali-review.mp4",
    duration: "0:43",
    quote: "Watch our guests share their Bali holiday experience with Madras Modern Tourism.",
  },
  {
    name: "Prabhu Shankar",
    trip: "Bali honeymoon",
    image: "/images/guests/prabhu-bali-2.webp",
    poster: "/images/guests/prabhu-bali-2.webp",
    quote: "Everything was exactly as promised, with no hidden charges. Thank you for making our honeymoon so memorable!",
  },
  {
    name: "Sivan Diveeth",
    trip: "Bali family trip",
    image: "/images/guests/diveeth-sivan.webp",
    poster: "/images/guests/diveeth-sivan-bali-2.webp",
    quote: "Very calm and gave full support from the moment I stepped into the office till the end of the trip.",
  },
  {
    name: "Sowmya",
    trip: "Dubai",
    image: "/images/guests/review-sowmya-dubai.webp",
    poster: "/images/guests/review-sowmya-dubai.webp",
    quote: "We had a great time here because of you all! He is very kind to us and gave us all the information we needed!",
  },
];

/** Team members with their photos, names and roles from the client's staff sheet. */
export const team = [
  { name: "Rajeshwari Perumal", role: "Managing Director", image: aboutImg("team/rajeshwari-perumal") },
  { name: "Johnsi Rani Rajeshkanna", role: "Coimbatore Branch Manager", image: aboutImg("team/johnsi-rani-rajeshkanna") },
  { name: "Mubeen Ahamed", role: "Senior Travel Consultant", image: aboutImg("team/mubeen-ahamed") },
  { name: "Mohamed Hasib", role: "Travel Consultant", image: aboutImg("team/mohamed-hasib") },
  { name: "Riswan Adiyattil", role: "Holiday Consultant", image: aboutImg("team/riswan-adiyattil") },
  { name: "Gokul Raj", role: "Visa Consultant", image: aboutImg("team/gokul-raj") },
  { name: "Jeevika", role: "Visa Consultant", image: aboutImg("team/jeevika") },
  { name: "Durga Devi", role: "Accountant", image: aboutImg("team/durga-devi") },
];
