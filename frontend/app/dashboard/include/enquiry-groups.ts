// Enquiry form types, grouped the way the team works on them, with an icon and a one-line hint each.

export type EnquiryType = { value: string; icon: string; hint: string };
export type EnquiryGroup = { title: string; note: string; tone: string; types: EnquiryType[] };

export const enquiryGroups: EnquiryGroup[] = [
  {
    title: "Tour & travel bookings",
    note: "Customers who want to book a trip",
    tone: "bg-[#e8f1fd] text-blue",
    types: [
      { value: "tour_booking", icon: "fa-solid fa-suitcase-rolling", hint: "Booking form on a tour package page" },
      { value: "book_now", icon: "fa-solid fa-bolt", hint: "Quick “Book Now” requests" },
      { value: "custom_tour", icon: "fa-solid fa-map-location-dot", hint: "Plan-my-own-trip requests" },
      { value: "hotel", icon: "fa-solid fa-hotel", hint: "Hotel room bookings" },
      { value: "ticketing", icon: "fa-solid fa-plane-departure", hint: "Flight / train / bus tickets" },
      { value: "umrah", icon: "fa-solid fa-kaaba", hint: "Umrah package requests" },
    ],
  },
  {
    title: "Travel services",
    note: "Documents, insurance and transport",
    tone: "bg-[#fff2e5] text-[#d97a1c]",
    types: [
      { value: "visa", icon: "fa-solid fa-passport", hint: "Visa applications" },
      { value: "passport", icon: "fa-solid fa-id-card", hint: "New / renewal passport help" },
      { value: "travel_insurance", icon: "fa-solid fa-shield-heart", hint: "Travel insurance quotes" },
      { value: "transport", icon: "fa-solid fa-car-side", hint: "Car / cab / transport in India" },
    ],
  },
  {
    title: "Messages & sign-ups",
    note: "General questions and newsletter",
    tone: "bg-[#e9f7ef] text-[#23864d]",
    types: [
      { value: "contact", icon: "fa-solid fa-envelope-open-text", hint: "Contact us page messages" },
      { value: "welcome_popup", icon: "fa-solid fa-window-restore", hint: "Welcome pop-up on the home page" },
      { value: "newsletter", icon: "fa-solid fa-newspaper", hint: "Newsletter sign-ups" },
      { value: "feedback", icon: "fa-solid fa-comment-dots", hint: "Customer feedback" },
    ],
  },
];

export const enquiryType = (value: string) => enquiryGroups.flatMap((g) => g.types).find((t) => t.value === value);
