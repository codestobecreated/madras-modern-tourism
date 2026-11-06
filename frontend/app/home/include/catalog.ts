// Site catalogue shared by the pages: tour packages (from Madras Modern Tourism quotations),
// destinations, tour types and news. Swap for backend data when the API is ready.

import { asset, img, type Tour } from "./data";
import { uaeTours } from "./catalog-uae";

/** `pax` is the group size (or people sharing a room when `label` says so, e.g. "Double sharing"). */
export type RateTable = { title: string; note?: string; rows: { pax: number; price: number; label?: string }[] };

export type TourDetail = Tour & {
  destination: string; // destination slug
  type: string; // tour type slug
  overview: string;
  highlights: string[];
  itinerary: { day: string; title: string; points: string[] }[];
  includes: string[];
  excludes: string[];
  gallery: string[];
  /** Per-person rates by group size (one table per hotel when there are hotel options). */
  rates?: RateTable[];
  hotels?: string[];
  /** Real guest video for the card's video button (falls back to the sample clip). */
  video?: string;
  /** Extra info blocks such as child policy, tip policy and terms. */
  notes?: { title: string; items: string[] }[];
};

const day = (n: number, title: string, points: string[]) => ({ day: `Day ${n}`, title, points });

const baliHotels = ["Natya Kuta", "Radhana", "Boss Legian (Superior / Business Thematic)"];

const baliIncludes = (nights: number) => [
  "Welcome flower garland",
  "Airport–hotel–airport transfers",
  `${nights} nights' hotel accommodation with breakfast`,
  "English-speaking driver",
  "Tours and meals as per the program",
  "One bottle of mineral water during tours",
  "Entrance fees as per the itinerary",
];

const baliExcludes = [
  "International air tickets",
  "Visa on arrival: IDR 500,000 per person (as quoted by the supplier; subject to official charges)",
  "Nusa Penida island retribution fee: IDR 25,000 per person",
  "Personal expenses",
  "Tips and gratuities for the driver/guide",
  "Any services not specifically mentioned under inclusions",
];

const baliTerms = {
  title: "Important remarks",
  items: [
    "This quotation is an offer only; no booking has been made yet.",
    "Rates and availability are dynamic and subject to change until booking confirmation.",
    "Hotel accommodation is subject to availability at the time of booking.",
    "Early check-in and late check-out depend on hotel availability and may cost extra.",
    "The final itinerary and inclusions are subject to supplier confirmation.",
  ],
};

const baliDays = {
  arrival: day(1, "Arrival in Bali", ["Meet and greet upon arrival", "Transfer to the hotel", "Hotel check-in and leisure time"]),
  uluwatu: day(2, "Water Sports & Uluwatu Temple", [
    "Full-day water sports combo: Banana Boat, Jet Ski and Parasailing",
    "Visit Uluwatu Temple",
    "Traditional Kecak Dance performance",
  ]),
  penida: day(3, "West Nusa Penida Island Tour", [
    "Kelingking Beach, Broken Beach, Angel's Billabong and Crystal Bay",
    "Local lunch at Nusa Penida",
    "Island retribution fee of IDR 25,000 per person is excluded",
  ]),
};

export const allTours: TourDetail[] = [
  {
    slug: "bali-3-nights-4-days",
    video: "/videos/reviews/bali-review.mp4",
    title: "Bali Escape – 3 Nights / 4 Days",
    text: "Water sports, Uluwatu Temple with Kecak dance and a day on Nusa Penida island.",
    image: asset("destinations/dest-beach"),
    rating: 4.8, reviews: 24, duration: "4 Days - 3 Nights", group: "2-15", location: "Bali, Indonesia",
    price: 12603, badge: "Best Seller",
    destination: "bali", type: "beach",
    overview:
      "A short Bali holiday with comfortable hotel stays, sightseeing, transfers and exciting activities: a full day of water sports, sunset at Uluwatu Temple with the Kecak dance, and the famous cliffs and beaches of West Nusa Penida.",
    highlights: ["Banana Boat, Jet Ski and Parasailing combo", "Uluwatu Temple and Kecak Dance", "Kelingking Beach, Broken Beach and Crystal Bay on Nusa Penida", "Daily breakfast at your hotel"],
    itinerary: [baliDays.arrival, baliDays.uluwatu, baliDays.penida, day(4, "Departure", ["Breakfast at the hotel", "Transfer to the airport for your return flight"])],
    includes: baliIncludes(3),
    excludes: baliExcludes,
    gallery: [asset("destinations/dest-beach"), asset("tours/tour-paraglide"), asset("destinations/dest-harbour"), asset("gallery/gallery-plane")],
    hotels: baliHotels,
    rates: [{
      title: "Per person rate (INR)",
      note: "3 nights with breakfast",
      rows: [
        { pax: 2, price: 14781 }, { pax: 4, price: 13296 }, { pax: 6, price: 13989 },
        { pax: 8, price: 13197 }, { pax: 12, price: 12603 }, { pax: 15, price: 12702 },
      ],
    }],
    notes: [baliTerms],
  },
  {
    slug: "bali-4-nights-5-days",
    video: "/videos/reviews/bali-review.mp4",
    title: "Bali Explorer – 4 Nights / 5 Days",
    text: "Everything in the Bali escape plus Ubud, Kintamani volcano views and a coffee plantation.",
    image: asset("tours/tour-paraglide"),
    rating: 4.9, reviews: 31, duration: "5 Days - 4 Nights", group: "2-15", location: "Bali, Indonesia",
    price: 14682,
    destination: "bali", type: "adventure",
    overview:
      "Our most complete Bali package: water sports and Uluwatu Temple, the island tour of West Nusa Penida, and a day inland through the craft villages of Celuk and Mas, Ubud Palace and market, Kintamani volcano and a coffee plantation.",
    highlights: ["Water sports combo and Uluwatu Kecak Dance", "West Nusa Penida island tour with lunch", "Ubud Palace, Ubud Market and Kintamani volcano", "Coffee plantation and agro-tourism visit"],
    itinerary: [
      baliDays.arrival, baliDays.uluwatu, baliDays.penida,
      day(4, "Kintamani & Ubud Tour", ["Visit Celuk and Mas villages", "Explore Ubud Palace and Ubud Market", "Views of the Kintamani volcano", "Coffee plantation and agro-tourism attractions"]),
      day(5, "Departure", ["Breakfast at the hotel", "Transfer to the airport for your return flight"]),
    ],
    includes: baliIncludes(4),
    excludes: baliExcludes,
    gallery: [asset("tours/tour-paraglide"), asset("destinations/dest-beach"), asset("tours/tour-hiker"), asset("destinations/dest-harbour")],
    hotels: baliHotels,
    rates: [{
      title: "Per person rate (INR)",
      note: "4 nights with breakfast",
      rows: [
        { pax: 2, price: 17454 }, { pax: 4, price: 15375 }, { pax: 6, price: 16464 },
        { pax: 8, price: 15375 }, { pax: 12, price: 14682 }, { pax: 15, price: 14880 },
      ],
    }],
    notes: [baliTerms],
  },
  {
    slug: "kuala-lumpur-signature-journey",
    title: "Kuala Lumpur Signature Journey",
    text: "Putrajaya cruise, KL Tower, Genting Highlands cable car and a full day at Sunway Lagoon.",
    image: asset("destinations/dest-plaza"),
    rating: 4.7, reviews: 18, duration: "5 Days - 4 Nights", group: "2-8", location: "Kuala Lumpur, Malaysia",
    price: 26100,
    destination: "kuala-lumpur", type: "family",
    overview:
      "Five days in Malaysia's capital with daily breakfast and private transfers: Putrajaya with a lake cruise, the Kuala Lumpur city tour with KL Tower, Genting Highlands by cable car with a Batu Caves stop, and a full day at Sunway Lagoon Theme Park.",
    highlights: [
      "Putrajaya sightseeing with Cruise Tasik Putrajaya",
      "Kuala Lumpur city tour with KL Tower Observation Deck",
      "Genting Highlands with two-way cable car tickets",
      "Batu Caves photo stop",
      "Full-day Sunway Lagoon Theme Park visit",
      "Private airport transfers and sightseeing transportation",
    ],
    itinerary: [
      day(1, "Arrival in Kuala Lumpur | Putrajaya Tour", [
        "Arrive at Kuala Lumpur International Airport",
        "Half-day Putrajaya tour with Cruise Tasik Putrajaya",
        "Dataran Putra, Putra Mosque (photo stop), Perdana Putra and Seri Perdana (drive past)",
        "Putrajaya's iconic bridges and the International Convention Centre",
        "Hotel check-in; evening free for leisure",
      ]),
      day(2, "Kuala Lumpur City Tour (Breakfast)", [
        "Half-day city tour including KL Tower Observation Deck",
        "King's Palace, Independence Square and Petronas Twin Towers (photo stops)",
        "National Monument",
        "Evening free for leisure",
      ]),
      day(3, "Genting Highlands Tour (Breakfast)", [
        "Full-day Genting Highlands excursion",
        "Complimentary 20-minute stop at Batu Caves",
        "Scenic two-way cable car ride",
        "Return to the hotel in the evening",
      ]),
      day(4, "Sunway Lagoon Theme Park (Breakfast)", [
        "Full-day visit to Sunway Lagoon Theme Park",
        "Six zones: Amusement Park, Water Park, Wildlife Park, Scream Park, Nickelodeon Lost Lagoon and Extreme Park",
        "Return transfer to the hotel",
      ]),
      day(5, "Departure (Breakfast)", ["Breakfast and hotel check-out", "Transfer to Kuala Lumpur International Airport"]),
    ],
    includes: [
      "Four nights' accommodation in Kuala Lumpur",
      "Daily breakfast at the hotel",
      "Private air-conditioned airport transfers",
      "Private air-conditioned sightseeing transfers as per the itinerary",
      "Putrajaya sightseeing and Cruise Tasik Putrajaya entrance",
      "Kuala Lumpur city tour with KL Tower Observation Deck entrance",
      "Genting Highlands tour with two-way cable car tickets",
      "Sunway Lagoon Theme Park entrance",
    ],
    excludes: [
      "International and domestic flight tickets",
      "Malaysian tourism tax of MYR 10 per room per night",
      "Midnight transfer surcharge (11:00 PM – 6:00 AM), if applicable",
      "Peak-season, public holiday and school holiday surcharges, if applicable",
      "Optional tours, excursions and personal expenses",
      "Any services not specifically mentioned under inclusions",
    ],
    gallery: [asset("destinations/dest-plaza"), asset("promos/promo-friends"), asset("destinations/dest-harbour"), asset("promos/promo-couple")],
    hotels: [
      "Ramada Encore by Wyndham Chinatown (3★) – Standard Room",
      "Furama Bukit Bintang (3★) – Superior Room",
      "Royal Chulan Kuala Lumpur (4★) – Superior Room",
      "Pullman Kuala Lumpur City Centre (4★) – Deluxe Room",
      "Four Points by Sheraton KL City Centre (4★) – Deluxe Room",
    ],
    rates: [
      { title: "Ramada Encore Chinatown (3★)", note: "Standard Room (Deluxe)", rows: [{ pax: 2, price: 31800 }, { pax: 3, price: 33200 }, { pax: 4, price: 26100 }, { pax: 6, price: 28700 }, { pax: 8, price: 30100 }] },
      { title: "Furama Bukit Bintang (3★)", note: "Superior Room", rows: [{ pax: 2, price: 36600 }, { pax: 3, price: 36900 }, { pax: 4, price: 27900 }, { pax: 6, price: 33500 }, { pax: 8, price: 33800 }] },
      { title: "Royal Chulan Kuala Lumpur (4★)", note: "Superior Room", rows: [{ pax: 2, price: 40400 }, { pax: 3, price: 40600 }, { pax: 4, price: 29000 }, { pax: 6, price: 37200 }, { pax: 8, price: 37500 }] },
      { title: "Pullman KL City Centre (4★)", note: "Deluxe Room", rows: [{ pax: 2, price: 46600 }, { pax: 3, price: 44800 }, { pax: 4, price: 29600 }, { pax: 6, price: 43500 }, { pax: 8, price: 41700 }] },
      { title: "Four Points by Sheraton KLCC (4★)", note: "Deluxe Room", rows: [{ pax: 2, price: 49800 }, { pax: 3, price: 41900 }, { pax: 4, price: 29500 }, { pax: 6, price: 46600 }, { pax: 8, price: 38700 }] },
    ],
    notes: [{
      title: "Terms & conditions",
      items: [
        "Rates are per adult on a sharing basis, in INR.",
        "Rates are subject to availability and reconfirmation at the time of booking.",
        "No hotel rooms or services are blocked until confirmation.",
        "Final pricing depends on travel dates, number of passengers, room configuration and children's ages.",
        "The itinerary may be adjusted according to operational requirements.",
        "Flight tickets are not included unless specifically stated.",
      ],
    }],
  },
  {
    slug: "vietnam-da-nang-4-nights-5-days",
    title: "Vietnam Da Nang – 4 Nights / 5 Days",
    text: "Ba Na Hills Golden Bridge, Hoi An Ancient Town, Coconut Village and Hue city tour.",
    image: asset("destinations/dest-harbour"),
    rating: 4.8, reviews: 15, duration: "5 Days - 4 Nights", group: "2+", location: "Da Nang, Vietnam",
    price: 28680,
    destination: "da-nang", type: "culture",
    overview:
      "Four nights in Da Nang at a 3-star hotel (Anfada Hotel, Deluxe Room) with private airport transfers and shared (SIC) sightseeing with a guide: Ba Na Hills and the Golden Bridge, Hoi An's Coconut Village and Ancient Town, and the imperial city of Hue via the Hai Van Pass.",
    highlights: [
      "Ba Na Hills two-way cable car, Golden Bridge and Fantasy Park",
      "Basket boat ride at Hoi An Coconut Village",
      "Hoi An Ancient Town with a lantern boat ride",
      "Hue Imperial Citadel, Khai Dinh Tomb and Thien Mu Pagoda",
      "Lunch included on Days 2 and 4",
    ],
    itinerary: [
      day(1, "Arrival in Da Nang", ["Arrival at Da Nang Airport", "Private airport transfer", "Free time for leisure", "Overnight stay in Da Nang"]),
      day(2, "Ba Na Hills Full-Day Tour (Breakfast, Lunch)", ["Two-way cable car ride", "Golden Bridge and French Village", "Fantasy Park entry", "Shared tour with guide"]),
      day(3, "Coconut Village + Hoi An Ancient Town (Breakfast)", ["Hoi An Coconut Village", "Basket boat experience", "Explore Hoi An Ancient Town", "Lantern boat ride", "Shared tour with guide"]),
      day(4, "Hue City Tour (Breakfast, Lunch)", ["Scenic drive via Hai Van Pass", "Khai Dinh Tomb", "Imperial Citadel", "Thien Mu Pagoda", "Shared tour with guide"]),
      day(5, "Departure (Breakfast)", ["Breakfast at the hotel", "Private transfer to the airport", "Departure from Da Nang"]),
    ],
    includes: [
      "4 nights' accommodation in a 3-star hotel with daily breakfast",
      "Private airport transfers",
      "Sightseeing tours as per the itinerary (shared SIC)",
      "English-speaking guide on group tours",
      "Entrance fees for attractions in the itinerary",
      "Ba Na Hills two-way cable car and Fantasy Park entry",
      "Basket boat and lantern boat experiences",
      "Lunch on Days 2 and 4",
    ],
    excludes: [
      "International airfare",
      "Vietnam e-visa",
      "Driver and guide tips",
      "Meals not mentioned in the itinerary",
      "Beverages and personal expenses",
      "Travel insurance",
      "Early check-in and late check-out",
      "Additional expenses",
    ],
    gallery: [asset("destinations/dest-harbour"), asset("destinations/dest-plaza"), asset("destinations/dest-beach"), asset("tours/tour-photographer")],
    hotels: ["Anfada Hotel (3★) – Deluxe Room"],
    notes: [
      {
        title: "Child policy",
        items: [
          "Children 4 years: free of cost in the hotel (without bed).",
          "Child 0–3 years or under 100 cm: free on the land part.",
          "Child 4–7 years or 100–129 cm: 80% of the adult land charge; any entrance fees are paid directly.",
        ],
      },
      {
        title: "Tip policy",
        items: [
          "Tip for driver and guide is compulsory: USD 3–5 per person per day, collected in advance or on arrival.",
          "Tips for bellman, boat, cruise, cyclo and restaurants are at your discretion.",
          "Children from 4 years tip the same as adults.",
        ],
      },
      {
        title: "Terms & conditions",
        items: [
          "Rate is per adult, valid until 24 October 2026, subject to availability and reconfirmation.",
          "Hotel arrangements are subject to availability at the time of confirmation.",
          "Standard check-in is 3:00 PM and check-out is 12:00 PM.",
          "SIC tours run on a shared basis; schedules and vehicles are managed by the local operator.",
          "Each passenger may carry one 24-inch suitcase and one small handbag.",
          "A refundable or incidental hotel deposit may be required at check-in.",
        ],
      },
    ],
  },
  {
    slug: "sri-lanka-4-nights-5-days",
    title: "Sri Lanka – 4 Nights / 5 Days",
    text: "Kandy, the tea hills of Nuwara Eliya and two nights on the beach at Bentota.",
    image: asset("tours/tour-hiker"),
    rating: 4.8, reviews: 12, duration: "5 Days - 4 Nights", group: "2+", location: "Kandy · Nuwara Eliya · Bentota, Sri Lanka",
    price: 27650,
    destination: "sri-lanka", type: "culture",
    overview:
      "A private tour from the hill country to the coast: Pinnawala Elephant Orphanage and the Temple of the Tooth Relic in Kandy, tea estates and Gregory Lake in Nuwara Eliya (\"Little England\"), then two nights at a Bentota beach resort with a Madhu River boat safari. Breakfast and dinner daily, private A/C transfers with an English/Arabic speaking guide.",
    highlights: [
      "Pinnawala Elephant Orphanage feeding and river bathing",
      "Spice Garden with a complimentary head & shoulder massage",
      "Temple of the Tooth Relic and Kandy Lake",
      "Ramboda Falls, Hanuman temple and Ceylon tea factory tasting",
      "Madhu River boat safari and turtle hatchery",
      "Breakfast & dinner daily (half board)",
    ],
    itinerary: [
      day(1, "Arrival in BIA ➔ Kandy", [
        "Meet & greet at Bandaranaike International Airport by our representative",
        "En-route visit Pinnawala Elephant Orphanage: elephants feeding and river bathing",
        "En-route Spice Garden with a complimentary head & shoulder massage",
        "Evening visit to the Temple of the Tooth Relic",
        "Check in at Kandy and enjoy an evening walk around Kandy Lake",
      ]),
      day(2, "Kandy ➔ Nuwara Eliya (\"Little England\")", [
        "After breakfast, drive to Nuwara Eliya through scenic tea hill landscapes",
        "En-route Ramboda Hanuman temple, Ramboda Falls and a Ceylon tea factory with tea tasting",
        "Gregory Lake for boating/cycling, colonial architecture and the historic Post Office",
        "Evening: Seetha Amman Temple (optional)",
        "Overnight stay at Nuwara Eliya",
      ]),
      day(3, "Nuwara Eliya ➔ Bentota Beach Resort", [
        "After breakfast, transfer to the coast at Bentota",
        "Check in at the beach resort and unwind on the sandy shores",
        "Leisure time for beach activities and water sports (Jet Ski, Banana Boating)",
        "Overnight stay at Bentota",
      ]),
      day(4, "Bentota Coastal Excursions", [
        "Morning boat safari on the Madhu River: mangroves, islets and birdlife",
        "Visit a turtle hatchery conservation centre",
        "Sunset relaxation on Bentota Beach",
      ]),
      day(5, "Bentota ➔ Airport Departure", ["Breakfast at the hotel", "Private transfer to Bandaranaike International Airport for your flight"]),
    ],
    includes: [
      "Airport pick-up & drop-off at Bandaranaike International Airport",
      "Private transfers in an A/C coach with an English/Arabic speaking guide",
      "Breakfast & dinner at the hotel (half board)",
      "Sightseeing transfers in each city as per itinerary (without entrance fees)",
      "24/7 dedicated customer care",
      "Complimentary head & shoulder massage at the Spice Garden",
      "1 free SIM card with internet per room",
      "2 × 500 ml water bottles per person per day",
    ],
    excludes: [
      "International airfare and entry visa fees (www.eta.gov.lk)",
      "Entrance fees to monuments and sightseeing locations",
      "Lunch",
      "Meals outside the specified meal plan and personal expenses",
      "Camera & video permits at attractions",
      "GST, tips, driver portages, early check-in and late check-out",
    ],
    gallery: [asset("tours/tour-hiker"), asset("destinations/dest-beach"), asset("tours/tour-photographer"), asset("destinations/dest-harbour")],
    hotels: [
      "Standard (3★): Rivendell Kandy · Oakray Summerhill Breeze, Nuwara Eliya · Hibiscus Beach Hotel, Bentota – Deluxe rooms",
      "Superior (4★): Radisson Kandy · Rippon Grand Hills / The Blackpool, Nuwara Eliya · Hibiscus Beach Hotel, Bentota – Deluxe rooms",
      "Stay: Kandy 1 night · Nuwara Eliya 1 night · Bentota 2 nights, half board (breakfast & dinner)",
    ],
    rates: [
      { title: "Standard Package (3★)", note: "Half board", rows: [{ pax: 2, price: 29630, label: "Double sharing" }, { pax: 3, price: 27650, label: "Triple sharing" }] },
      { title: "Superior Package (4★)", note: "Half board", rows: [{ pax: 2, price: 31630, label: "Double sharing" }, { pax: 3, price: 28245, label: "Triple sharing" }] },
    ],
    notes: [{
      title: "Policy note",
      items: [
        "Rates are per person, in INR, on a half-board basis.",
        "Rates valid for South Asian & Middle East nationalities only (minimum 2–3 pax).",
        "Rooms are subject to availability.",
        "Standard check-in 14:00 | check-out 12:00.",
        "Travel is by flat-roof van with a private guide.",
      ],
    }],
  },
  {
    slug: "thailand-pattaya-bangkok-3-nights-4-days",
    title: "Thailand Pattaya & Bangkok – 3 Nights / 4 Days",
    text: "Tiger Topia, Alcazar Show, Coral Island by speedboat, Safari World and a Bangkok temple tour.",
    image: asset("tours/thailand-beach"),
    rating: 4.7, reviews: 9, duration: "4 Days - 3 Nights", group: "2+", location: "Pattaya · Bangkok, Thailand",
    price: 20800,
    destination: "thailand", type: "beach",
    overview:
      "A quick Thailand holiday: two nights in Pattaya with Tiger Topia, the Alcazar Cabaret Show and a speedboat trip to Coral Island, then Safari World & Marine Park on the way to Bangkok and a city and temple tour before your flight. Private transfers in a 12-seater van, daily breakfast and three lunches included.",
    highlights: [
      "Tiger Topia with Tiger Shoot & Feed or Crocodile Feeding",
      "Alcazar Cabaret Show (regular seating)",
      "Coral Island (Koh Larn) by speedboat with Indian lunch",
      "Safari World & Marine Park with lunch",
      "Golden Buddha Temple and Mini Reclining Buddha",
    ],
    itinerary: [
      day(1, "Bangkok ➔ Pattaya", [
        "Arrival at Bangkok Suvarnabhumi International Airport (BKK)",
        "Private transfer to your Pattaya hotel",
        "En-route Tiger Topia with entry ticket, including Tiger Shoot & Feed or Crocodile Feeding",
        "Alcazar Cabaret Show with regular seating",
        "Return to the hotel; overnight in Pattaya",
      ]),
      day(2, "Coral Island Tour (Breakfast, Lunch)", [
        "Pattaya Coral Island tour on a shared (SIC) basis",
        "Speedboat ride to Coral Island (Koh Larn)",
        "Beach time, swimming and leisure",
        "Indian lunch at a restaurant",
        "Overnight in Pattaya",
      ]),
      day(3, "Pattaya ➔ Bangkok via Safari World (Breakfast, Lunch)", [
        "Check out and drive to Bangkok by private transfer",
        "En-route Safari World & Marine Park with entry tickets and lunch",
        "Check in at your Bangkok hotel; overnight in Bangkok",
      ]),
      day(4, "Bangkok City Tour & Departure (Breakfast)", [
        "Check out for the Bangkok city and temple tour",
        "Golden Buddha Temple (Wat Traimit)",
        "Wat Maha Phruettharam (Mini Reclining Buddha) and Gems Gallery",
        "Private transfer to Suvarnabhumi Airport for departure",
      ]),
    ],
    includes: [
      "3 nights' hotel accommodation (2 nights Pattaya, 1 night Bangkok)",
      "Daily breakfast at the hotels from Day 2 to Day 4",
      "Private airport and hotel transfers in a 12-seater commuter van",
      "Tiger Topia admission ticket",
      "Alcazar Cabaret Show ticket (regular seating)",
      "Coral Island tour by shared speedboat with Indian lunch",
      "Safari World & Marine Park admission tickets with lunch",
      "Bangkok city and temple tour with applicable entrance tickets",
    ],
    excludes: [
      "International and domestic flight tickets",
      "Travel insurance",
      "Water sports and optional activities at Coral Island",
      "Personal expenses, laundry, tips and other incidentals",
      "Any services not specifically mentioned under inclusions",
    ],
    gallery: [asset("tours/thailand-beach"), asset("tours/bangkok-temple"), asset("tours/bangkok-street"), asset("destinations/dest-beach")],
    hotels: [
      "Pattaya: Golden Beach Pattaya – Superior Room, 2 nights, breakfast (CP)",
      "Bangkok: The Ecotel Hotel – Superior Room, 1 night, breakfast (CP)",
    ],
    rates: [{ title: "Per person rate (INR)", note: "Breakfast (CP)", rows: [{ pax: 2, price: 20800, label: "Twin/Double sharing" }] }],
    notes: [{
      title: "Important notes",
      items: [
        "Extra bed (third adult in a room): ₹19,800 per person.",
        "All services are subject to availability and reconfirmation at the time of booking.",
        "The Coral Island tour operates on a shared (SIC) basis.",
        "Water sports and optional activities are paid directly by guests.",
        "Safari World & Marine Park is generally closed on Mondays.",
        "Changes to the itinerary or additional services may cost extra.",
      ],
    }],
  },
  {
    slug: "thailand-pattaya-bangkok-4-nights-5-days",
    title: "Thailand Pattaya & Bangkok – 4 Nights / 5 Days",
    text: "Tiger Topia, Alcazar Show, Coral Island, Nongnooch Village, Safari World and a Bangkok temple tour.",
    image: asset("tours/tour-photographer"),
    rating: 4.8, reviews: 11, duration: "5 Days - 4 Nights", group: "2+", location: "Pattaya · Bangkok, Thailand",
    price: 27500,
    destination: "thailand", type: "family",
    overview:
      "Two nights each in Pattaya and Bangkok: Tiger Topia and the Alcazar Cabaret Show, a speedboat day on Coral Island, Nongnooch Village with its shows, a full day at Safari World & Marine Park and a Bangkok city and temple tour. Private transfers in a 12-seater van, daily breakfast and four lunches included.",
    highlights: [
      "Tiger Topia with Tiger Shoot & Feed or Crocodile Feeding",
      "Alcazar Cabaret Show (regular seating)",
      "Coral Island (Koh Larn) by speedboat with Indian lunch",
      "Nongnooch Village with shows, sightseeing bus and Indian lunch",
      "Full day at Safari World & Marine Park with lunch",
      "Golden Buddha Temple and Mini Reclining Buddha",
    ],
    itinerary: [
      day(1, "Bangkok Arrival ➔ Pattaya", [
        "Arrival at Bangkok Suvarnabhumi International Airport (BKK)",
        "Private transfer to your Pattaya hotel",
        "En-route Tiger Topia with entry ticket, including Tiger Shoot & Feed or Crocodile Feeding",
        "Alcazar Cabaret Show with regular seating",
        "Return to the hotel; overnight in Pattaya",
      ]),
      day(2, "Coral Island Tour (Breakfast, Lunch)", [
        "Pattaya Coral Island tour on a shared (SIC) basis",
        "Speedboat ride to Coral Island (Koh Larn)",
        "Beach time and swimming; water sports at additional cost",
        "Indian lunch at a restaurant in Pattaya",
        "Overnight in Pattaya",
      ]),
      day(3, "Pattaya ➔ Nongnooch Village ➔ Bangkok (Breakfast, Lunch)", [
        "Check out and drive to Nongnooch Village by private transfer",
        "Entry ticket, shows and sightseeing bus",
        "Indian lunch",
        "Continue to Bangkok and check in; overnight in Bangkok",
      ]),
      day(4, "Safari World & Marine Park (Breakfast, Lunch)", [
        "Private return transfer from your Bangkok hotel",
        "Park attractions with entry tickets and lunch",
        "Overnight in Bangkok",
      ]),
      day(5, "Bangkok City Tour & Departure (Breakfast)", [
        "Check out for the Bangkok city and temple tour",
        "Golden Buddha Temple (Wat Traimit)",
        "Wat Maha Phruettharam (Mini Reclining Buddha) and Gems Gallery",
        "Private transfer to Suvarnabhumi Airport for departure",
      ]),
    ],
    includes: [
      "4 nights' hotel accommodation (2 nights Pattaya, 2 nights Bangkok)",
      "Daily breakfast at the hotels from Day 2 to Day 5",
      "Private airport and hotel transfers in a 12-seater commuter van",
      "Tiger Topia admission ticket",
      "Alcazar Cabaret Show ticket (regular seating)",
      "Coral Island tour by shared speedboat with Indian lunch",
      "Nongnooch Village entry, shows and sightseeing bus with Indian lunch",
      "Safari World & Marine Park admission tickets with lunch",
      "Bangkok city and temple tour with applicable entrance tickets",
    ],
    excludes: [
      "International and domestic flight tickets",
      "Travel insurance",
      "Water sports and optional activities at Coral Island",
      "Personal expenses, laundry, tips and other incidentals",
      "Any services not specifically mentioned under inclusions",
    ],
    gallery: [asset("tours/tour-photographer"), asset("promos/promo-friends"), asset("destinations/dest-beach"), asset("destinations/dest-plaza")],
    hotels: [
      "Pattaya: Golden Beach Pattaya – Superior Room, 2 nights, breakfast (CP)",
      "Bangkok: The Ecotel Hotel – Superior Room, 2 nights, breakfast (CP)",
    ],
    rates: [{ title: "Per person rate (INR)", note: "Breakfast (CP)", rows: [{ pax: 2, price: 27500, label: "Twin/Double sharing" }] }],
    notes: [{
      title: "Important notes",
      items: [
        "Extra bed (third adult in a room): ₹26,500 per person.",
        "All services are subject to availability and reconfirmation at the time of booking.",
        "The Coral Island tour operates on a shared (SIC) basis.",
        "Water sports and optional activities are paid directly by guests.",
        "Safari World & Marine Park is generally closed on Mondays.",
        "Changes to the itinerary or additional services may cost extra.",
      ],
    }],
  },
  {
    slug: "dubai-4-nights-5-days",
    title: "Dubai Group Tour – 4 Nights / 5 Days",
    text: "Marina Dhow Cruise, Burj Khalifa 124th floor, premium desert safari, Miracle Garden and Global Village.",
    image: asset("tours/dubai-skyline"),
    rating: 4.8, reviews: 7, duration: "5 Days - 4 Nights", group: "4+", location: "Dubai, UAE",
    price: 0,
    destination: "dubai", type: "family",
    overview:
      "A Dubai group holiday with private coaster transfers and Indian meals: a Dubai Marina dhow cruise with dinner, the city tour with Burj Khalifa (124th floor), Dubai Aquarium and Dubai Mall, a premium desert safari with BBQ dinner and shows, and a day at Miracle Garden, Butterfly Garden and Global Village.",
    highlights: [
      "Dubai Marina Dhow Cruise with dinner",
      "Burj Khalifa 124th floor (non-prime hours)",
      "Dubai Aquarium & Underwater Zoo and Dubai Mall",
      "Premium desert safari with BBQ dinner, belly dance and Tanoura show",
      "Dubai Miracle Garden, Butterfly Garden and Global Village",
      "3 lunches and 2 dinners at local Indian restaurants",
    ],
    itinerary: [
      day(1, "Arrival in Dubai + Dhow Cruise", [
        "Meet and greet at Sharjah Airport",
        "Private transfer to your Dubai hotel",
        "Standard Dubai Marina Dhow Cruise with transfers and dinner on board",
      ]),
      day(2, "Dubai City Tour + Burj Khalifa + Dubai Aquarium (Breakfast)", [
        "Half-day Dubai city tour with an English-speaking licensed DTCM guide",
        "Burj Khalifa, 124th floor (non-prime hours)",
        "Dubai Aquarium & Underwater Zoo",
        "Dubai Mall and the Dubai Fountain area, subject to operating schedules",
      ]),
      day(3, "Leisure + Premium Desert Safari (Breakfast)", [
        "Morning at leisure",
        "Afternoon pick-up for a premium desert safari",
        "Desert activities, BBQ dinner, belly dance, Tanoura show and camp activities",
      ]),
      day(4, "Miracle Garden + Butterfly Garden + Global Village (Breakfast)", [
        "Dubai Miracle Garden",
        "Dubai Butterfly Garden",
        "Global Village for cultural pavilions, shopping, entertainment and dining",
        "English-speaking guide included for the day",
      ]),
      day(5, "Departure (Breakfast)", ["Breakfast at the hotel", "Check out and private transfer to Sharjah Airport"]),
    ],
    includes: [
      "Meet and greet at Sharjah Airport",
      "Coaster bus transfers for all tours and airport movements",
      "4 nights' hotel accommodation with 4 breakfasts",
      "Entrance tickets as per the itinerary",
      "3 lunches at a local Indian restaurant",
      "2 dinners at a local Indian restaurant",
      "2 dinners on the dhow cruise and the desert safari",
      "2 × 500 ml water bottles per person per day during tours",
      "Applicable taxes and VAT",
    ],
    excludes: [
      "Flight tickets",
      "Dubai tourist visa",
      "Meals and sightseeing other than those mentioned",
      "Tourism Dirham: AED 10–15 per room per night (approx. ₹420)",
      "Personal expenses",
    ],
    gallery: [asset("tours/dubai-skyline"), asset("tours/dubai-burj-al-arab"), asset("tours/dubai-desert"), asset("tours/dubai-night")],
    hotels: [
      "Admiral Plaza (3★) – double sharing",
      "Four Points by Sheraton, Dubai (4★) – double sharing",
    ],
    notes: [
      {
        title: "Documents required",
        items: [
          "Original passport valid for at least 6 months from the date of arrival.",
          "Valid UAE tourist visa (mandatory for Indian passport holders).",
          "Confirmed flight tickets and hotel booking details.",
          "For children, birth certificates and other documents if required by the airline or immigration.",
        ],
      },
      {
        title: "Important notes",
        items: [
          "Prices on request: contact us for a quote for your dates and group size.",
          "Visits are subject to opening dates, operating hours, ticket availability and local conditions.",
          "Transfers are private in one 30-seater coaster, subject to luggage capacity and final vehicle confirmation.",
          "Standard hotel check-in/check-out times apply unless early check-in or late check-out is confirmed.",
          "Restaurant menus and meal timings are subject to final confirmation with the supplier.",
          "Attractions may have long queues in peak season; fast-track services are recommended where available.",
          "Quotations are valid for 7 days from issue, subject to availability and reconfirmation at booking.",
        ],
      },
    ],
  },
  ...uaeTours,
];

export const findTour = (slug: string) => allTours.find((t) => t.slug === slug);

/**
 * Per-person price for a group size: uses the first rate table (the cheapest hotel)
 * and the largest listed group size that fits, otherwise the "from" price.
 */
export const priceFor = (t: TourDetail, guests: number) => {
  const rows = t.rates?.[0]?.rows;
  if (!rows?.length) return t.price;
  const fit = [...rows].sort((a, b) => a.pax - b.pax).filter((r) => r.pax <= guests).pop();
  return (fit ?? rows[0]).price;
};

export const destinations = [
  { slug: "bali", name: "Bali", country: "Indonesia", subtitle: "TRAVEL TO", image: asset("destinations/bali"), text: "Temples, cliffs and beaches: Uluwatu, Nusa Penida and Ubud, Indonesia." },
  { slug: "kuala-lumpur", name: "Kuala Lumpur", country: "Malaysia", subtitle: "PLACES IN", image: asset("destinations/kuala-lumpur"), text: "Petronas Towers, Genting Highlands and Sunway Lagoon, Malaysia." },
  { slug: "da-nang", name: "Da Nang", country: "Vietnam", subtitle: "TRAVEL TO", image: asset("destinations/da-nang"), text: "Ba Na Hills, Hoi An Ancient Town and Hue, Vietnam." },
  { slug: "sri-lanka", name: "Sri Lanka", country: "Sri Lanka", subtitle: "TRAVEL TO", image: asset("destinations/sri-lanka"), text: "Kandy temples, Nuwara Eliya tea hills and Bentota beaches." },
  { slug: "thailand", name: "Thailand", country: "Thailand", subtitle: "TRAVEL TO", image: asset("tours/thailand-beach"), text: "Pattaya's Coral Island, Safari World and Bangkok's temples." },
  { slug: "dubai", name: "Dubai", country: "UAE", subtitle: "PLACES IN", image: asset("tours/dubai-skyline"), text: "Burj Khalifa, desert safari, dhow cruise and Global Village." },
  // Destinations of the UAE-office packages (photos are placeholders until real ones arrive)
  { slug: "georgia", name: "Georgia", country: "Georgia", subtitle: "TRAVEL TO", image: asset("tours/tour-hiker"), text: "Tbilisi old town, Kazbegi mountains and Mtskheta." },
  { slug: "armenia", name: "Armenia", country: "Armenia", subtitle: "TRAVEL TO", image: asset("destinations/dest-plaza"), text: "Yerevan, Khor Virap and Garni–Geghard." },
  { slug: "salalah", name: "Salalah", country: "Oman", subtitle: "PLACES IN", image: asset("destinations/dest-beach"), text: "Khareef green hills, Mughsail Beach and Wadi Darbat." },
  { slug: "russia", name: "Russia", country: "Russia", subtitle: "TRAVEL TO", image: asset("tours/tour-photographer"), text: "Moscow, Northern Lights in Murmansk and St. Petersburg." },
  { slug: "egypt", name: "Egypt", country: "Egypt", subtitle: "TRAVEL TO", image: asset("tours/dubai-desert"), text: "Pyramids of Giza, Nile cruise, Luxor and Aswan." },
  { slug: "kenya", name: "Kenya", country: "Kenya", subtitle: "TRAVEL TO", image: asset("tours/tour-hiker"), text: "Maasai Mara safari, Lake Naivasha and Nairobi." },
  { slug: "zanzibar", name: "Zanzibar", country: "Tanzania", subtitle: "TRAVEL TO", image: asset("tours/thailand-beach"), text: "White-sand beaches, Stone Town and spice farms." },
  { slug: "nepal", name: "Nepal", country: "Nepal", subtitle: "TRAVEL TO", image: asset("tours/tour-paraglide"), text: "Kathmandu temples, Bhaktapur and Pokhara's Phewa Lake." },
  { slug: "china", name: "China", country: "China", subtitle: "TRAVEL TO", image: asset("tours/bangkok-temple"), text: "Forbidden City, Great Wall and Shanghai's Bund." },
  { slug: "jordan", name: "Jordan", country: "Jordan", subtitle: "TRAVEL TO", image: asset("tours/dubai-desert"), text: "Amman, Petra, Jerash and the Dead Sea." },
  { slug: "turkey", name: "Turkey", country: "Turkey", subtitle: "TRAVEL TO", image: asset("destinations/dest-plaza"), text: "Istanbul's palaces and Cappadocia's landscapes." },
  { slug: "bhutan", name: "Bhutan", country: "Bhutan", subtitle: "TRAVEL TO", image: asset("tours/tour-paraglide"), text: "Thimphu, Punakha, Paro and Tiger's Nest." },
  { slug: "switzerland", name: "Switzerland", country: "Switzerland", subtitle: "TRAVEL TO", image: asset("tours/tour-photographer"), text: "Lucerne, Interlaken, Mount Titlis and the Schilthorn." },
];

export const tourTypeList = [
  { slug: "beach", title: "Beach & Islands", icon: "fa-solid fa-umbrella-beach", text: "Island tours, beaches and water sports." },
  { slug: "adventure", title: "Adventure", icon: "fa-solid fa-person-hiking", text: "Volcano views, island hopping and active days." },
  { slug: "family", title: "Family & Theme Parks", icon: "fa-solid fa-children", text: "Theme parks, cable cars and easy city tours." },
  { slug: "culture", title: "Culture & Heritage", icon: "fa-solid fa-landmark", text: "Ancient towns, citadels and temples." },
];

export type Post = { slug: string; date: string; month: string; title: string; image: string; author: string; excerpt: string; body: string[] };

export const allPosts: Post[] = [
  {
    slug: "top-8-places-to-stay-in-tamil-nadu",
    date: "04", month: "Nov", title: "Top 8 Amazing Places to Stay in Tamil Nadu", image: img("1602216056096-3b40cc0c9944"), author: "Admin",
    excerpt: "From Chettinad mansions to tea-estate bungalows, these stays are part of the trip.",
    body: [
      "Tamil Nadu has stays that are destinations in themselves. In Karaikudi, restored Chettinad mansions serve multi-course banana-leaf lunches in courtyards lined with Burma teak.",
      "Up in the Nilgiris, colonial tea-estate bungalows come with fireplaces and morning walks through the bushes, while Pondicherry's White Town has quiet heritage guesthouses a short walk from the promenade.",
      "Ask our planners to mix one special stay into any tour: it changes the whole trip.",
    ],
  },
  {
    slug: "journeys-are-best-with-friends",
    date: "04", month: "Nov", title: "Journeys are best measured with friends", image: img("1527631746610-bca00a040d60"), author: "Admin",
    excerpt: "Group trips need a little planning and a lot of snacks. Here's how we make them easy.",
    body: [
      "Travelling with friends means splitting bills, agreeing on wake-up times and making space for everyone's must-sees.",
      "Our group packages handle the logistics: one vehicle, rooms close together and a guide who keeps the day moving while leaving room for detours.",
    ],
  },
  {
    slug: "top-5-destinations-adventure-travel",
    date: "04", month: "Nov", title: "Top 5 destinations & adventure travel", image: img("1506905925346-21bda4d32df4"), author: "Admin",
    excerpt: "Paragliding, treks and reef dives: where to go for an adrenaline weekend.",
    body: [
      "Kodaikanal for paragliding, the Nilgiris for ridge treks, Valparai for wildlife, Pondicherry for scuba and Yelagiri for climbing.",
      "Each of these works as a long weekend from Chennai or Bengaluru, and we can combine two on a five-day trip.",
    ],
  },
];

export const findPost = (slug: string) => allPosts.find((p) => p.slug === slug);
