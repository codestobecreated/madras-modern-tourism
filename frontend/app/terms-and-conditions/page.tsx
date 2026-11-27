import type { Metadata } from "next";
import SiteShell from "../home/include/site-shell";
import LegalPage from "../home/include/legal-page";
import { getLegalPage } from "../lib/backend";
import { legal } from "./content";

export const metadata: Metadata = {
  title: "Terms & Conditions | Madras Modern Tourism",
};

export default async function TermsPage() {
  const page = (await getLegalPage("terms-and-conditions")) ?? legal;
  return (
    <SiteShell current="/about" title="Terms & Conditions">
      <LegalPage
        current="/terms-and-conditions"
        updated={page.updated}
        intro={page.intro}
        sections={page.sections}
      />
    </SiteShell>
  );
}
