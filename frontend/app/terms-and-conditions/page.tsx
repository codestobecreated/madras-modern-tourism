import type { Metadata } from "next";
import SiteShell from "../home/include/site-shell";
import LegalPage, { type LegalSection } from "../home/include/legal-page";

export const metadata: Metadata = {
  title: "Terms & Conditions | Madras Modern Tourism",
};

// Wording supplied by the client.
const sections: LegalSection[] = [
  {
    id: "offers-prices",
    title: "Offers, prices and availability",
    body: [
      "Conditions apply. All advertised products, offers and prices are current at the time of communication and based on existing and often limited availability. Final pricing and availability of offers/services may vary based on market conditions and prevailing foreign exchange rates.",
      "Please confirm all relevant details with our sales staff before making a booking. All prevailing taxes are applicable at existing rates.",
    ],
  },
  {
    id: "package-inclusions",
    title: "What our packages include",
    body: [
      [
        "Group holidays include airfare as per the specific hub/hubs (unless specified), quality hotels, meals as per itinerary, visa fees (where applicable), insurance, sightseeing as per itinerary, transfers and the services of our tour manager.",
        "Customised holidays include quality hotels, meals as per itinerary, visa fees (where applicable), insurance, transfers and sightseeing as per itinerary.",
        "India/domestic packages include quality hotels, meals as per itinerary, transfers and sightseeing as per itinerary. Airfare and the services of our tour manager may or may not be included (unless specified).",
      ],
    ],
  },
  {
    id: "flights",
    title: "Flight bookings",
    body: [
      "All domestic and international flight bookings are subject to airline availability, fare rules and ticketing conditions. Date changes, cancellations, refunds and name corrections are subject to the respective airline's policies and applicable charges.",
    ],
  },
  {
    id: "visas",
    title: "Visa assistance",
    body: [
      "Madras Modern Tourism provides assistance for tourist visas, e-visas, business visas and immigration-related support for various international destinations.",
      "Visa requirements, documentation and processing timelines vary by country and applicant profile. Customers must provide genuine, accurate and complete documents and information. Visa fees, embassy charges, appointment fees and service charges are subject to change.",
      "Visa applications are processed by the respective embassy, consulate or immigration authority. Visa approval, rejection, processing time and entry permission are entirely at the discretion of the relevant authorities.",
    ],
  },
  {
    id: "our-role",
    title: "Our role as travel agents",
    body: [
      "We are travel agents and holiday organisers only. Our role is that of an agent of the client to secure proper services for the tour from independent contractors and service providers such as airlines, cruise operators, hotels and coach services. We do not control or operate any airline, cruise line, coach or hotel.",
      "We take care in selecting all the components of your holiday; however, as we only select them, we have no control over their operation. Therefore, we cannot be responsible for any injury, death, loss or damage caused by the act, default or omission of the management or employees of any hoteliers, airlines, cruise operators or coaches, who are independent contractors operating outside our normal selection process.",
    ],
  },
  {
    id: "sightseeing",
    title: "Sightseeing and experiences",
    body: [
      "We undertake to deliver the mentioned sightseeing/experiences on a best-effort basis. Weather, government restrictions and regulations are beyond our control.",
      "Please confirm all relevant details with our sales staff or the relevant product page before making a booking.",
    ],
  },
];

export default function TermsPage() {
  return (
    <SiteShell current="/about" title="Terms & Conditions">
      <LegalPage
        current="/terms-and-conditions"
        updated="5 November 2026"
        intro="These terms apply to holidays, flights, visas and other services booked with Madras Modern Tourism (India) and Madras Modern Tourism LLC (Dubai)."
        sections={sections}
      />
    </SiteShell>
  );
}
