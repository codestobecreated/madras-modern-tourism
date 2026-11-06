/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import SiteShell from "../home/include/site-shell";
import { services } from "../home/include/services";
import { btn, btnMotion, container, cx, Heading, section } from "../home/include/ui";

export const metadata: Metadata = {
  title: "Services | Madras Modern Tourism",
};

/** All travel services as photo cards, each leading to its own page and enquiry form. */
export default function ServicesPage() {
  return (
    <SiteShell current="/services" title="Services">
      <section className={cx(section, "!pt-[50px] max1024:!pt-[40px] max767:!pt-[32px]")}>
        <div className={container}>
          <Heading tag="Services" title="Everything Around Your Trip" text="Beyond tour packages, our team handles the paperwork, transport and stays so you can simply travel." center reveal={false} className="mb-[36px]" />

          <div className="grid grid-cols-2 gap-[30px] max767:grid-cols-1 max767:gap-[20px]">
            {services.map((s, i) => (
              <Link key={s.slug} href={`/services/${s.slug}`} className="group/svc flex flex-col overflow-hidden rounded-[22px] bg-white border border-solid border-line [transition:transform_0.3s_ease,box-shadow_0.3s_ease] hover:[transform:translateY(-4px)] hover:[box-shadow:0_18px_40px_rgba(16,26,44,0.1)]">
                <span className="relative block h-[230px] overflow-hidden bg-[#ccc] max767:h-[190px]">
                  <img src={s.image} alt="" loading={i < 2 ? undefined : "lazy"} className="w-full h-full object-cover [transition:transform_0.8s_ease] group-hover/svc:scale-[1.06]" />
                  <span className="absolute inset-0 bg-[linear-gradient(to_top,rgba(16,26,44,0.55),transparent_55%)]" />
                  <span className="absolute right-[18px] top-[16px] text-white/90 text-[34px] font-bold leading-none">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <span className="flex flex-1 flex-col p-[0_26px_24px]">
                  <span className="relative z-[1] -mt-[30px] mb-[14px] inline-flex self-start items-center justify-center w-[60px] h-[60px] rounded-[18px] bg-orange text-white text-[26px] border-[4px] border-solid border-white">
                    <i className={s.icon} />
                  </span>
                  <strong className="text-navy text-[22px] leading-[1.3] group-hover/svc:text-orange">{s.title}</strong>
                  <span className="mt-[8px] text-[15px] leading-[1.6]">{s.short}</span>
                  <span className="mt-[16px] grid gap-[8px]">
                    {s.points.map((p) => (
                      <span key={p} className="flex items-center gap-[10px] text-navy text-[14px] font-medium">
                        <i className="fa-solid fa-check text-[12px] text-orange" /> {p}
                      </span>
                    ))}
                  </span>
                  <span className="mt-auto pt-[20px] inline-flex items-center gap-[8px] text-blue text-[15px] font-bold">
                    View details & enquire <i className="fa-solid fa-arrow-right text-[12px] [transition:transform_0.3s_ease] group-hover/svc:[transform:translateX(4px)]" />
                  </span>
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-[50px] flex flex-wrap items-center justify-between gap-[20px] p-[34px] rounded-[24px] bg-[linear-gradient(135deg,#015fc9,#014a9e)] text-white max767:p-[22px]">
            <div>
              <h2 className="text-white text-[26px] max767:text-[22px]">Planning a full trip?</h2>
              <p className="mt-[6px] text-white/80">Pair any service with one of our tour packages for a hassle-free holiday.</p>
            </div>
            <Link href="/tours-filter-sidebar" className={cx(btn, btnMotion)}>Browse tours</Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
