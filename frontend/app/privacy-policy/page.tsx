import type { Metadata } from "next";
import SiteShell from "../home/include/site-shell";
import LegalPage, { type LegalSection } from "../home/include/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy | Madras Modern Tourism",
};

// Wording supplied by the client.
const sections: LegalSection[] = [
  {
    id: "about-this-policy",
    title: "About this policy",
    body: [
      "Madras Modern Tourism operates the website www.madrasmoderntourism.com. This Privacy Policy sets out how Madras Modern Tourism uses and protects any information you give us when you use this website. If we ask you to provide information by which you can be identified, you can be assured it will only be used in accordance with this statement.",
      "We use your data to provide and improve our Service. By using the Service, you agree to the collection and use of information in accordance with this policy. Unless otherwise defined here, terms used in this Privacy Policy have the same meaning as in our Terms and Conditions.",
    ],
  },
  {
    id: "information-we-collect",
    title: "Information we collect",
    body: [
      "We may collect several different types of information to provide and improve our Service. While using our Service, we may ask you to provide personally identifiable information that can be used to contact or identify you (“Personal Data”), including but not limited to:",
      [
        "Email address",
        "First name and last name",
        "Phone number",
        "Address, State, Province, ZIP/Postal code, City",
        "Passport, visa or other identity details submitted for a tour booking",
        "Travel dates, destinations and group/traveller details for the tour package you enquire about or book",
      ],
    ],
  },
  {
    id: "how-we-use",
    title: "How we use your data",
    body: [
      [
        "To provide and maintain the Service",
        "To notify you of changes to our Service",
        "To allow you to participate in interactive features of our Service when you choose to do so",
        "To provide customer care and support",
        "To provide analysis or valuable information so that we can improve the Service",
        "To monitor the usage of the Service",
        "To detect, prevent and address technical issues",
      ],
    ],
  },
  {
    id: "security",
    title: "Security of data",
    body: [
      "We are committed to ensuring that your information is secure. In order to prevent unauthorised access or disclosure, we have put in place suitable physical, electronic and managerial procedures to safeguard and secure the information we collect online.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <SiteShell current="/about" title="Privacy Policy">
      <LegalPage
        current="/privacy-policy"
        updated="5 November 2026"
        intro="Madras Modern Tourism is committed to protecting your privacy. This policy explains what information we collect when you use our website or book with us, and how we use and protect it."
        sections={sections}
      />
    </SiteShell>
  );
}
