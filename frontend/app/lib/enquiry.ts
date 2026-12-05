// Sends a website form to the backend's enquiry app (POST /api/enquiry/<category>/ on the backend URL from
// ./base-url.ts). It runs in the background and never throws, so each form behaves exactly as before.

import { apiUrl } from "./base-url";

export type EnquiryCategory =
  | "tour-booking"
  | "book-now"
  | "custom-tour"
  | "contact"
  | "travel-insurance"
  | "visa"
  | "transport"
  | "hotel"
  | "ticketing"
  | "umrah"
  | "passport"
  | "welcome-popup"
  | "newsletter"
  | "feedback";

/** Service page slug -> enquiry category. */
export const serviceCategory: Record<string, EnquiryCategory> = {
  "travel-insurance": "travel-insurance",
  "visa-services": "visa",
  "indian-transport": "transport",
  "hotel-booking": "hotel",
  ticketing: "ticketing",
  "umrah-packages": "umrah",
  "passport-services": "passport",
};

export function sendEnquiry(category: EnquiryCategory, data: Record<string, unknown>) {
  try {
    const page = typeof window === "undefined" ? "" : window.location.pathname + window.location.search;
    fetch(apiUrl(`enquiry/${category}`), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, page }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // never let a backend problem affect the form
  }
}
