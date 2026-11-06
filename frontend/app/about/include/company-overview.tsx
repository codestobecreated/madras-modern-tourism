/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { btnBlue, container, cx, pill, reveal } from "../../home/include/ui";
import { company } from "./data";

const statement = "relative overflow-hidden p-[22px] rounded-[20px] text-white";

/**
 * Company overview: a photo collage with the motto badge, a short intro, three quick facts and the
 * mission / vision cards side by side.
 */
export default function CompanyOverview() {
  return (
    <section className="relative overflow-hidden bg-[#f2f5f9] py-[80px] max1024:py-[70px] max767:py-[56px]">
      <span className="absolute right-[-160px] top-[-160px] w-[420px] h-[420px] rounded-[50%] bg-orange opacity-[0.08] pointer-events-none" aria-hidden />
      <div className={cx(container, "relative grid grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-[60px] items-center max1024:grid-cols-1 max1024:gap-[44px]")}>
        {/* photo collage */}
        <div className={cx("relative h-[520px] max1024:max-w-[560px] max1024:w-full max1024:mx-auto max767:h-[400px]", reveal)}>
          <img src="/images/about/why-choose/big-photo.webp" alt="Travellers exploring together" className="absolute left-0 top-0 w-[78%] h-[86%] rounded-[30px] object-cover [box-shadow:0_20px_45px_rgba(16,26,44,0.15)]" />
          <img src="/images/about/why-choose/small-photo.webp" alt="Travellers planning their route" className="absolute right-0 bottom-0 w-[48%] h-[52%] rounded-[26px] object-cover border-[8px] border-solid border-[#f2f5f9] [box-shadow:0_20px_45px_rgba(16,26,44,0.18)]" />
          <div className="absolute left-[24px] bottom-[34px] max-w-[230px] p-[18px_20px] rounded-[18px] bg-orange text-white [box-shadow:0_16px_35px_rgba(255,157,61,0.4)] max767:left-[12px] max767:bottom-[16px] max767:max-w-[190px] max767:p-[14px]">
            <i className="fa-solid fa-quote-left text-[20px] text-white/70" aria-hidden />
            <p className="mt-[6px] font-grace text-[26px] leading-[1.1] max767:text-[21px]">You Dream It, We Plan It</p>
          </div>
        </div>

        <div className={reveal}>
          <span className={pill}><i className="fa-solid fa-plane text-blue" />Who We Are</span>
          <h2 className="mt-[14px] text-[44px] leading-[1.15] max767:text-[30px]">Company Overview</h2>
          <p className="mt-[14px] max-w-[560px] text-[16px] font-medium leading-[29px]">{company.overview}</p>

          <ul className="mt-[24px] grid grid-cols-3 gap-[12px] max767:grid-cols-1">
            {company.highlights.map((h) => (
              <li key={h.label} className="p-[16px] rounded-[16px] bg-white [box-shadow:0_8px_22px_rgba(16,26,44,0.06)] max767:flex max767:items-center max767:gap-[14px]">
                <span className="inline-flex items-center justify-center w-[40px] h-[40px] rounded-[12px] bg-cream text-orange max767:shrink-0"><i className={h.icon} /></span>
                <span className="block mt-[10px] max767:mt-0">
                  <strong className="block text-navy text-[16px] leading-[1.3]">{h.value}</strong>
                  <span className="block mt-[2px] text-[13px] leading-[1.4]">{h.label}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-[16px] grid grid-cols-2 gap-[12px] max767:grid-cols-1">
            <div className={cx(statement, "bg-[linear-gradient(135deg,#015fc9,#014a9e)]")}>
              <i className="fa-solid fa-bullseye absolute right-[-12px] bottom-[-16px] text-[90px] text-white/10" aria-hidden />
              <h3 className="flex items-center gap-[10px] text-white text-[19px]"><i className="fa-solid fa-bullseye text-[16px]" /> Our Mission</h3>
              <p className="relative mt-[8px] text-white/85 text-[14px] leading-[23px]">{company.mission}</p>
            </div>
            <div className={cx(statement, "bg-navy")}>
              <i className="fa-solid fa-eye absolute right-[-12px] bottom-[-16px] text-[90px] text-white/10" aria-hidden />
              <h3 className="flex items-center gap-[10px] text-white text-[19px]"><i className="fa-solid fa-eye text-[16px] text-orange" /> Our Vision</h3>
              <p className="relative mt-[8px] text-white/85 text-[14px] leading-[23px]">{company.vision}</p>
            </div>
          </div>

          <Link href="/services" className={cx(btnBlue, "mt-[26px]")}>Explore Our Services <i className="fa-solid fa-arrow-right" /></Link>
        </div>
      </div>
    </section>
  );
}
