import type { Metadata } from "next";
import SiteShell from "../home/include/site-shell";
import LegalPage from "../home/include/legal-page";
import { getLegalPage } from "../lib/backend";
import { legal } from "./content";

export const metadata: Metadata = {
  title: "Privacy Policy | Madras Modern Tourism",
};

export default async function PrivacyPolicyPage() {
  const page = (await getLegalPage("privacy-policy")) ?? legal;
  return (
    <SiteShell current="/about" title="Privacy Policy">
      <LegalPage
        current="/privacy-policy"
        updated={page.updated}
        intro={page.intro}
        sections={page.sections}
      />
    </SiteShell>
  );
}
