import type { Metadata } from "next";
import SiteShell from "../home/include/site-shell";
import LegalPage from "../home/include/legal-page";
import { getLegalPage } from "../lib/backend";
import { legal } from "./content";

export const metadata: Metadata = {
  title: "Booking, Cancellation & Refund Policy | Madras Modern Tourism",
};

export default async function RefundPolicyPage() {
  const page = (await getLegalPage("refund-policy")) ?? legal;
  return (
    <SiteShell current="/about" title="Booking & Refund Policy">
      <LegalPage
        current="/refund-policy"
        updated={page.updated}
        intro={page.intro}
        sections={page.sections}
      />
    </SiteShell>
  );
}
