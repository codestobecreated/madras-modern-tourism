import "./home.css";
import Header from "./include/header";
import Hero from "./include/hero";
import TripSearch from "./include/trip-search";
import Destinations from "./include/destinations";
import About from "./include/about";
import FeaturedTours from "./include/featured-tours";
import TourTypes from "./include/tour-types";
import Testimonials from "./include/testimonials";
import OfferBanner from "./include/offer-banner";
import Counters from "./include/counters";
import Gallery from "./include/gallery";
import WhyChoose from "./include/why-choose";
import Blog from "./include/blog";
import Brands from "./include/brands";
import Promos from "./include/promos";
import Footer from "./include/footer";
import BackToTop from "./include/back-to-top";
import FloatingActions from "./include/floating-actions";
import WelcomePopup from "./include/welcome-popup";
import RevealOnScroll from "./include/reveal-on-scroll";
import {
  getAirlinePartners,
  getCounters,
  getDestinationList,
  getFeaturedTours,
  getHeroFilters,
  getHomePosts,
  getOfferBanner,
  getTestimonials,
} from "../lib/backend";

export default async function HomePage() {
  // Backend data where available; each section falls back to its built-in data.
  const [filters, destinationList, featured, testimonials, counters, posts, partners, offerBanner] = await Promise.all([
    getHeroFilters(),
    getDestinationList(),
    getFeaturedTours(),
    getTestimonials(),
    getCounters(),
    getHomePosts(),
    getAirlinePartners(),
    getOfferBanner(),
  ]);
  return (
    <div className="mmt w-full overflow-x-hidden bg-white font-jakarta text-[16px] leading-[1.8] text-body">
      <Header />
      <main>
        <Hero />
        <TripSearch filters={filters} />
        <Destinations initial={destinationList} />
        <About />
        <FeaturedTours tours={featured} />
        <TourTypes />
        <Testimonials items={testimonials} />
        <OfferBanner banner={offerBanner} />
        <Counters items={counters} />
        <Gallery />
        <WhyChoose />
        <Blog items={posts} />
        <Brands partners={partners} />
        <Promos />
      </main>
      <Footer />
      <FloatingActions />
      <WelcomePopup />
      <BackToTop />
      <RevealOnScroll />
    </div>
  );
}
