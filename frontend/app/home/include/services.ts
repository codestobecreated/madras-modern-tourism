// Travel services (insurance, visa, transport, hotels): shared by the home section, the Services menu,
// the /services overview and each /services/<slug> page with its own enquiry form.

import { hotelLogos } from "./client-media";

export type ServiceField = {
  name: string;
  label: string;
  type: "text" | "date" | "number" | "select" | "chips" | "textarea";
  required?: boolean;
  options?: string[];
  placeholder?: string;
  /** Span both columns of the form grid. */
  full?: boolean;
  min?: number;
  max?: number;
  /** For a date: must be after this other date field (return / check-out). */
  after?: string;
};

export type ServiceFormStep = { title: string; text: string; fields: ServiceField[] };

/** A partner: the real logo when supplied, otherwise a placeholder wordmark (icon + name). */
export type Partner = { name: string; icon?: string; color?: string; logo?: string };

export type Service = {
  slug: string;
  title: string;
  icon: string;
  short: string;
  intro: string;
  image: string;
  /** Three short points for the home cards and overview page. */
  points: string[];
  includes: { icon: string; title: string; text: string }[];
  steps: string[];
  formTitle: string;
  form: ServiceFormStep[];
  partners: { title: string; text: string; list: Partner[] };
  /** "Why choose …" reasons about the service itself (no company name). */
  why?: { title: string; text: string; reasons: { icon: string; title: string; text: string }[] };
};

const countries = ["Thailand", "Dubai (UAE)", "Malaysia", "Indonesia (Bali)", "Vietnam", "Sri Lanka", "Singapore", "Other"];

export const services: Service[] = [
  {
    slug: "travel-insurance",
    title: "Travel Insurance",
    icon: "fa-solid fa-shield-heart",
    short: "Cover for medical needs, delays and lost baggage on every trip.",
    intro:
      "Travel with confidence and peace of mind. We help you choose a suitable travel insurance plan for domestic and international journeys, covering eligible risks such as medical emergencies, hospitalisation, trip cancellations, baggage loss and flight delays, as per the policy terms and conditions.",
    image: "/images/home/tours/tour-hiker.webp",
    points: ["Medical & emergency cover", "Trip delay & cancellation", "Baggage loss protection"],
    includes: [
      { icon: "fa-solid fa-kit-medical", title: "Medical emergencies", text: "Hospital, treatment and emergency evacuation abroad." },
      { icon: "fa-solid fa-plane-circle-xmark", title: "Trip cancellation", text: "Get back non-refundable costs when plans change." },
      { icon: "fa-solid fa-suitcase", title: "Baggage & passport", text: "Cover for lost, delayed or stolen baggage and documents." },
      { icon: "fa-solid fa-headset", title: "24x7 assistance", text: "Help line support wherever you are travelling." },
    ],
    steps: ["Submit a travel insurance enquiry", "Our team calls to understand your trip", "Get suitable plan options", "We assist with the application"],
    formTitle: "Get an insurance quote",
    form: [
      {
        title: "Trip details",
        text: "Where are you going and for how long?",
        fields: [
          { name: "destination", label: "Destination country", type: "select", required: true, options: countries },
          { name: "plan", label: "Plan type", type: "chips", required: true, options: ["Single trip", "Multi trip (annual)", "Student", "Senior citizen"] },
          { name: "start", label: "Travel start date", type: "date", required: true },
          { name: "end", label: "Return date", type: "date", required: true, after: "start" },
        ],
      },
      {
        title: "Travellers",
        text: "Who needs cover?",
        fields: [
          { name: "travellers", label: "Number of travellers", type: "number", required: true, min: 1, max: 20 },
          { name: "ages", label: "Age of each traveller", type: "text", required: true, placeholder: "e.g. 34, 31, 6" },
          { name: "medical", label: "Any pre-existing medical conditions?", type: "chips", options: ["No", "Yes"], full: true },
        ],
      },
    ],
    why: {
      title: "Why choose travel insurance?",
      text: "A small cost before you fly can save you from large bills and stress when plans go wrong far from home.",
      reasons: [
        { icon: "fa-solid fa-hospital", title: "Medical costs abroad", text: "Hospital bills overseas can be very high; insurance covers treatment and evacuation." },
        { icon: "fa-solid fa-plane-slash", title: "Cancelled or delayed trips", text: "Get back non-refundable bookings when flights or plans change." },
        { icon: "fa-solid fa-suitcase-rolling", title: "Lost baggage & passport", text: "Help and compensation if bags or documents go missing." },
        { icon: "fa-solid fa-file-circle-check", title: "Visa requirement", text: "Many countries ask for valid travel insurance with the visa application." },
      ],
    },
    partners: {
      title: "Our insurance partners",
      text: "We help with policy enquiries, documentation and purchase through our insurance partners.",
      list: [
        { name: "TATA AIG General Insurance", icon: "fa-solid fa-shield-halved", color: "#015fc9" },
        { name: "ICICI Lombard General Insurance", icon: "fa-solid fa-shield-halved", color: "#e8484f" },
        { name: "Aditya Birla Capital", icon: "fa-solid fa-shield-halved", color: "#b8860b" },
      ],
    },
  },
  {
    slug: "visa-services",
    title: "Visa Services",
    icon: "fa-solid fa-passport",
    short: "Tourist, e-visa and business visa help for any country.",
    intro:
      "We provide visa assistance for international travellers to destinations worldwide. Send a visa enquiry for any country and our team will follow up to understand your requirements and guide you through documents, application, appointments and processing.",
    image: "/images/home/about/about-couple.webp",
    points: ["Tourist, e-visa & business visas", "Immigration support", "Documentation & application help"],
    includes: [
      { icon: "fa-solid fa-umbrella-beach", title: "Tourist visas", text: "Holiday, honeymoon and family-visit visas for any country." },
      { icon: "fa-solid fa-laptop", title: "E-visas", text: "Online e-visa applications handled end to end." },
      { icon: "fa-solid fa-briefcase", title: "Business visas", text: "Visas for meetings, conferences and work trips." },
      { icon: "fa-solid fa-file-pen", title: "Documents & immigration", text: "Document guidance, application help and immigration support." },
    ],
    steps: ["Submit your visa enquiry", "Get required documents and fees", "We help prepare the application", "Appointment and processing support"],
    formTitle: "Visa enquiry",
    form: [
      {
        title: "Visa details",
        text: "Which visa do you need?",
        fields: [
          { name: "destination", label: "Destination country", type: "text", required: true, placeholder: "Any country, e.g. UK, Schengen, Japan" },
          { name: "visaType", label: "Visa type", type: "chips", required: true, options: ["Tourist visa", "E-visa", "Business visa", "Immigration support"] },
          { name: "travelDate", label: "Planned travel date", type: "date", required: true },
          { name: "applicants", label: "Number of applicants", type: "number", required: true, min: 1, max: 20 },
        ],
      },
      {
        title: "Passport",
        text: "A few quick checks before we start.",
        fields: [
          { name: "nationality", label: "Nationality", type: "text", required: true, placeholder: "e.g. Indian" },
          { name: "passport", label: "Passport valid for 6+ months?", type: "chips", required: true, options: ["Yes", "No", "Not sure"] },
          { name: "previous", label: "Visited this country before?", type: "chips", options: ["No", "Yes"], full: true },
        ],
      },
    ],
    why: {
      title: "Why use a visa service?",
      text: "Visa rules differ for every country and change often. Expert help means fewer mistakes and less waiting.",
      reasons: [
        { icon: "fa-solid fa-circle-exclamation", title: "Avoid rejections", text: "Most refusals come from missing or wrong documents; a checklist prevents them." },
        { icon: "fa-solid fa-clock", title: "Save time", text: "No guesswork on forms, photos, fees or which centre to visit." },
        { icon: "fa-solid fa-scale-balanced", title: "Up-to-date rules", text: "Requirements are checked against the latest embassy guidelines." },
        { icon: "fa-solid fa-user-shield", title: "Safe handling", text: "Your passport and personal details are handled carefully." },
      ],
    },
    partners: {
      title: "Visa processing partners",
      text: "Applications are coordinated through the relevant embassies, consulates and visa centres.",
      list: [
        { name: "VisaEase Desk", icon: "fa-solid fa-passport", color: "#015fc9" },
        { name: "PassportPro", icon: "fa-solid fa-id-card", color: "#7b3fe4" },
        { name: "GlobalDocs", icon: "fa-solid fa-globe", color: "#0f9d76" },
        { name: "e-Visa Connect", icon: "fa-solid fa-laptop", color: "#0aa2c0" },
        { name: "StampRight", icon: "fa-solid fa-stamp", color: "#e8484f" },
        { name: "BorderLink", icon: "fa-solid fa-route", color: "#f07c12" },
      ],
    },
  },
  {
    slug: "indian-transport",
    title: "Indian Transport Services",
    icon: "fa-solid fa-bus",
    short: "Cabs, buses and transfers for travel across India.",
    intro:
      "From airport pickups to week-long road trips, we arrange clean vehicles with experienced drivers across Tamil Nadu and the rest of India, sized for solo travellers, families and large groups.",
    image: "/images/home/tours/bangkok-street.webp",
    points: ["Airport & railway transfers", "Outstation road trips", "Cars to tempo travellers & buses"],
    includes: [
      { icon: "fa-solid fa-plane-arrival", title: "Airport transfers", text: "On-time pickups and drops at every major airport." },
      { icon: "fa-solid fa-car-side", title: "Outstation trips", text: "One-way, round trip or multi-day travel by road." },
      { icon: "fa-solid fa-van-shuttle", title: "Group vehicles", text: "Tempo travellers and buses for family and group tours." },
      { icon: "fa-solid fa-id-card", title: "Verified drivers", text: "Experienced, licensed drivers who know the routes." },
    ],
    steps: ["Share your route and dates", "Get vehicle options and fare", "Confirm your booking", "Driver details sent before pickup"],
    formTitle: "Book a vehicle",
    form: [
      {
        title: "Trip details",
        text: "Where should we pick you up?",
        fields: [
          { name: "tripType", label: "Trip type", type: "chips", required: true, options: ["Airport / railway transfer", "One way", "Round trip", "Multi-day tour"], full: true },
          { name: "pickup", label: "Pickup location", type: "text", required: true, placeholder: "e.g. Chennai Airport" },
          { name: "drop", label: "Drop location", type: "text", required: true, placeholder: "e.g. Pondicherry" },
          { name: "date", label: "Pickup date", type: "date", required: true },
          { name: "time", label: "Pickup time", type: "select", options: ["Early morning (before 7 AM)", "Morning (7 AM–12 PM)", "Afternoon (12–5 PM)", "Evening (5–9 PM)", "Night (after 9 PM)"] },
        ],
      },
      {
        title: "Vehicle",
        text: "Pick a vehicle that fits your group.",
        fields: [
          { name: "vehicle", label: "Vehicle type", type: "chips", required: true, options: ["Sedan (4)", "SUV (6–7)", "Tempo Traveller (12–17)", "Bus (20+)"], full: true },
          { name: "passengers", label: "Number of passengers", type: "number", required: true, min: 1, max: 60 },
          { name: "days", label: "Number of days", type: "number", min: 1, max: 30 },
        ],
      },
    ],
    why: {
      title: "Why book transport in advance?",
      text: "Pre-booked vehicles with local drivers make road travel in India smoother, safer and easier to budget.",
      reasons: [
        { icon: "fa-solid fa-tags", title: "Fixed, clear fares", text: "Know the price before you travel, with no surge or meter surprises." },
        { icon: "fa-solid fa-user-check", title: "Experienced drivers", text: "Licensed drivers who know local roads, ghats and routes." },
        { icon: "fa-solid fa-clock", title: "On-time pickups", text: "No waiting at airports or stations; your ride is ready when you land." },
        { icon: "fa-solid fa-users", title: "Right size for groups", text: "From sedans to buses, everyone travels together comfortably." },
      ],
    },
    partners: {
      title: "Our transport booking partners",
      text: "Cabs, coaches and tempo travellers from trusted operators across India.",
      list: [
        { name: "Chennai Cabs Co.", icon: "fa-solid fa-taxi", color: "#f0a500" },
        { name: "SouthLine Travels", icon: "fa-solid fa-bus", color: "#015fc9" },
        { name: "Kaveri Coaches", icon: "fa-solid fa-bus-simple", color: "#0f9d76" },
        { name: "MetroRide", icon: "fa-solid fa-car-side", color: "#e8484f" },
        { name: "Ghat Roadways", icon: "fa-solid fa-mountain", color: "#7b3fe4" },
        { name: "Coastal Tempo", icon: "fa-solid fa-van-shuttle", color: "#0aa2c0" },
      ],
    },
  },
  {
    slug: "hotel-booking",
    title: "Hotel Booking",
    icon: "fa-solid fa-hotel",
    short: "Budget to luxury hotels, resorts and villas worldwide.",
    intro:
      "We offer hotel booking worldwide, helping you find the right stay at competitive prices. From budget-friendly stays to luxury hotels, resorts and internationally recognised hotel brands, we have options for every travel style and budget.",
    image: "/images/about/why-choose/big-photo.webp",
    points: ["Domestic & international hotels", "Budget, premium & luxury", "Corporate & group bookings"],
    includes: [
      { icon: "fa-solid fa-earth-asia", title: "Domestic & international", text: "Hotel reservations in India and around the world." },
      { icon: "fa-solid fa-star", title: "Budget to luxury", text: "Budget, premium and luxury hotels, including leading international chains." },
      { icon: "fa-solid fa-umbrella-beach", title: "Resorts & villas", text: "Resorts, villas and holiday apartments for families and groups." },
      { icon: "fa-solid fa-building", title: "Corporate & groups", text: "Group and corporate bookings with best available rates." },
    ],
    steps: ["Submit your hotel enquiry", "Get the best available options", "Choose your stay", "Booking confirmation sent to you"],
    formTitle: "Hotel booking enquiry",
    form: [
      {
        title: "Stay details",
        text: "Where and when do you need a room?",
        fields: [
          { name: "city", label: "City / destination", type: "text", required: true, placeholder: "e.g. Dubai, Ooty, Bangkok" },
          { name: "guests", label: "Number of guests", type: "number", required: true, min: 1, max: 60 },
          { name: "checkIn", label: "Check-in date", type: "date", required: true },
          { name: "checkOut", label: "Check-out date", type: "date", required: true, after: "checkIn" },
        ],
      },
      {
        title: "Hotel preference",
        text: "What kind of stay suits you?",
        fields: [
          { name: "category", label: "Hotel category", type: "chips", required: true, options: ["Budget", "3 Star", "4 Star", "5 Star / Luxury", "Resort / Villa"], full: true },
          { name: "rooms", label: "Number of rooms", type: "number", min: 1, max: 30 },
          { name: "bookingType", label: "Booking type", type: "chips", options: ["Leisure", "Corporate", "Group"] },
        ],
      },
    ],
    why: {
      title: "Why book hotels through a travel expert?",
      text: "Personal help finding the right room at the right price, without hours of comparing websites.",
      reasons: [
        { icon: "fa-solid fa-tags", title: "Best available rates", text: "Competitive prices across budget, premium and luxury hotels." },
        { icon: "fa-solid fa-circle-check", title: "Trusted properties", text: "Well-reviewed hotels and internationally recognised brands." },
        { icon: "fa-solid fa-people-group", title: "Groups & corporate", text: "One contact for multiple rooms, events and business stays." },
        { icon: "fa-solid fa-headset", title: "Personal support", text: "Help with changes, special requests and check-in questions." },
      ],
    },
    partners: {
      title: "Hotel booking partners",
      text: "International hotel chains, leading brands and trusted stays around the world.",
      list: hotelLogos,
    },
  },
];

export const findService = (slug: string) => services.find((s) => s.slug === slug);
