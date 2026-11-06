import type { Metadata } from "next";
import SiteShell from "../home/include/site-shell";
import LegalPage, { type LegalSection } from "../home/include/legal-page";

export const metadata: Metadata = {
  title: "Booking, Cancellation & Refund Policy | Madras Modern Tourism",
};

// Booking and payment wording supplied by the client; cancellation charges and refund timing as approved earlier.
const sections: LegalSection[] = [
  {
    id: "booking-payment",
    title: "Booking advance and balance payment",
    body: [
      [
        "Tour booking advance: a minimum of 35% of the total holiday package cost is required to confirm the booking.",
        "Balance payment: the remaining 65% must be paid at least 7 days before the travel date.",
        "Booking confirmation: all bookings are subject to availability and confirmation from the respective service providers.",
        "Special bookings: certain hotels, airlines, peak-season packages and international services may require higher advance payments or full payment at the time of booking.",
        "Payment delays: failure to make payments within the specified deadlines may result in cancellation of reservations or changes in the quoted prices.",
      ],
    ],
  },
  {
    id: "who-can-pay",
    title: "Who can pay",
    body: [
      [
        "Payment by immediate family members or kin is permissible (for example, a father or mother paying for their children), provided the payer is a traveller on the same tour.",
        "Where a husband, wife and two children are travelling together, the husband's card is acceptable for payment.",
        "A cardholder may not use their card to pay for another individual's tour package.",
        "The card used to pay for the tour's foreign exchange must belong to the cardholder themselves.",
      ],
    ],
  },
  {
    id: "foreign-exchange",
    title: "Foreign exchange (FX) payments",
    body: [
      [
        "For packages that include an FX component, any initial deposit collected in Indian Rupees (INR) will be deducted from the balance FX payment at the time of final payment.",
        "The rate of exchange (ROE) for the entire FX component of the tour is calculated at the prevailing ROE at the time of final payment.",
      ],
    ],
  },
  {
    id: "visas-tickets",
    title: "Visa fees and tickets",
    body: [
      [
        "Visa application fees, embassy fees, appointment charges and service fees may be non-refundable once the application or processing has commenced.",
        "Ticket bookings are subject to airline/train/bus availability, fare rules and ticketing conditions. Date changes, cancellations, refunds and name corrections are subject to the respective provider's policies and applicable charges.",
      ],
    ],
  },
  {
    id: "cancellation-charges",
    title: "Cancellation charges",
    body: [
      "Send your cancellation request by email or WhatsApp with your booking reference; the cancellation date is the day we receive your written request. Charges are a percentage of the total package cost:",
      [
        "30 days or more before departure: 25% of the package cost.",
        "15 to 29 days before departure: 50% of the package cost.",
        "7 to 14 days before departure: 75% of the package cost.",
        "Less than 7 days before departure, or no-show: 100% (no refund).",
      ],
      "During peak season, festivals and holiday periods, some hotels and services are non-refundable from the time of booking; these will be mentioned on your confirmation.",
    ],
  },
  {
    id: "refund-process",
    title: "Refund process",
    body: [
      "Approved refunds are made to the original payment method within 14 working days after we receive the refund from suppliers. Bank charges, if any, are borne by the traveller.",
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <SiteShell current="/about" title="Booking & Refund Policy">
      <LegalPage
        current="/refund-policy"
        updated="5 November 2026"
        intro="This policy explains how bookings, payments, cancellations and refunds work for holidays booked with Madras Modern Tourism. Specific terms on your booking confirmation take priority over this general policy."
        sections={sections}
      />
    </SiteShell>
  );
}
