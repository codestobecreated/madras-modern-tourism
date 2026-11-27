import type { Metadata } from "next";
import "../home/home.css";
import Header from "../home/include/header";
import PageBanner from "../home/include/page-banner";
import Brands from "../home/include/brands";
import Footer from "../home/include/footer";
import BackToTop from "../home/include/back-to-top";
import FloatingActions from "../home/include/floating-actions";
import WelcomePopup from "../home/include/welcome-popup";
import RevealOnScroll from "../home/include/reveal-on-scroll";
import GetToKnow from "./include/get-to-know";
import CompanyOverview from "./include/company-overview";
import CtaBanner from "./include/cta-banner";
import Team from "./include/team";
import CoreValues from "./include/core-values";
import VideoReviews from "./include/video-reviews";
import { getAirlinePartners, getVideoReviews } from "../lib/backend";

export const metadata: Metadata = {
  title: "About Us | Madras Modern Tourism",
};

export default async function AboutPage() {
  const [reviews, partners] = await Promise.all([getVideoReviews(), getAirlinePartners()]);
  return (
    <div className="mmt w-full overflow-x-hidden bg-white font-jakarta text-[16px] leading-[1.8] text-body">
      <Header current="/about" />
      <main>
        <PageBanner title="About Us" />
        <GetToKnow />
        <CompanyOverview />
        <CoreValues />
        <VideoReviews items={reviews} />
        <CtaBanner />
        <Team />
        <div className="pt-[90px]">
          <Brands partners={partners} />
        </div>
      </main>
      <Footer />
      <FloatingActions />
      <WelcomePopup />
      <BackToTop />
      <RevealOnScroll />
    </div>
  );
}
