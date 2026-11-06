/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteShell from "../../home/include/site-shell";
import { contact } from "../../home/include/data";
import { findService, services } from "../../home/include/services";
import { btn, btnBlue, btnMotion, container, cx, section } from "../../home/include/ui";
import ServiceForm from "../include/service-form";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const s = findService((await params).slug);
  return { title: `${s?.title ?? "Service not found"} | Madras Modern Tourism`, description: s?.short };
}

/** One service: intro, what's included, how it works, and its own enquiry form beside the contact card. */
export default async function ServicePage({ params }: { params: Params }) {
  const s = findService((await params).slug);
  if (!s) notFound();

  const others = services.filter((o) => o.slug !== s.slug);
  const wa = `https://wa.me/${contact.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I'd like to know about your ${s.title}.`)}`;

  return (
    <SiteShell current="/services" title={s.title}>
      <section className={cx(section, "!pt-[50px] !pb-[60px] max1024:!pt-[40px] max767:!pt-[32px]")}>
        <div className={container}>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-[44px] items-center max1024:grid-cols-1">
            <div className="relative h-[440px] overflow-hidden rounded-[24px] max767:h-[260px]">
              <img src={s.image} alt={s.title} className="w-full h-full object-cover" />
              <span className="absolute left-[18px] top-[18px] inline-flex items-center justify-center w-[64px] h-[64px] rounded-[18px] bg-orange text-white text-[28px] [box-shadow:0_10px_25px_rgba(16,26,44,0.2)]">
                <i className={s.icon} />
              </span>
            </div>
            <div>
              <span className="text-[13px] font-semibold tracking-[1px] text-blue uppercase">Our services</span>
              <h2 className="mt-[6px] text-[40px] leading-[1.15] max767:text-[30px]">{s.title}</h2>
              <p className="mt-[14px] text-[17px] leading-[1.7]">{s.intro}</p>
              <ul className="mt-[20px] grid gap-[10px]">
                {s.points.map((p) => (
                  <li key={p} className="flex items-center gap-[12px] text-navy text-[15px] font-semibold">
                    <i className="fa-solid fa-circle-check text-orange" /> {p}
                  </li>
                ))}
              </ul>
              <div className="mt-[26px] flex flex-wrap gap-[12px]">
                <a href="#service-form" className={cx(btnBlue, btnMotion)}>Enquire now <i className="fa-solid fa-arrow-down" /></a>
                <a href={wa} target="_blank" rel="noopener noreferrer" className={cx(btn, "!bg-[#25d366] hover:!bg-blue")}>
                  <i className="fa-brands fa-whatsapp" /> WhatsApp us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {s.why && (
        // "Why choose" block in the same style as the home page "Why choose us" section
        <section className="relative overflow-hidden py-[70px] [background:#fdf6ee_url(/images/home/why-choose/why-bg.webp)_center/cover] max767:py-[50px]">
          <div className={cx(container, "grid grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] gap-[40px] items-center max1024:grid-cols-1")}>
            <div>
              <span className="text-[13px] font-semibold tracking-[1px] text-blue uppercase">Why choose it</span>
              <h2 className="mt-[4px] text-[34px] leading-[1.2] max767:text-[26px]">{s.why.title}</h2>
              <p className="mt-[10px] max-w-[620px] text-[16px] leading-[1.7]">{s.why.text}</p>
              <div className="mt-[24px] grid grid-cols-2 overflow-hidden rounded-[26px] bg-white [box-shadow:0_10px_30px_rgba(0,0,0,0.08)] max767:grid-cols-1">
                {s.why.reasons.map((r) => (
                  <div
                    key={r.title}
                    className="group/item flex items-start gap-[16px] p-[22px] even:[border-left:1px_solid_#dfdfdf] nth-[n+3]:[border-top:1px_solid_#dfdfdf] max767:even:[border-left:0] max767:nth-[n+2]:[border-top:1px_solid_#e8ebf1]"
                  >
                    <span className="inline-flex shrink-0 items-center justify-center w-[56px] h-[56px] rounded-[50%] bg-[#fdf8f4] text-navy text-[22px] [transition:all_0.35s_ease] group-hover/item:bg-orange group-hover/item:text-white">
                      <i className={r.icon} />
                    </span>
                    <span>
                      <strong className="block text-navy text-[17px] leading-[1.3]">{r.title}</strong>
                      <span className="mt-[4px] block text-[14px] leading-[1.6]">{r.text}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[380px] aspect-square max1024:max-w-[300px]">
              <span className="absolute inset-[-14px] rounded-[50%] bg-orange" aria-hidden />
              <img src={s.image} alt="" className="relative w-full h-full rounded-[50%] object-cover border-[12px] border-solid border-white" />
            </div>
          </div>
        </section>
      )}

      <section className="py-[70px] bg-soft max767:py-[50px]">
        <div className={container}>
          <h2 className="text-center text-[32px] max767:text-[26px]">What&apos;s included</h2>
          <div className="mt-[30px] grid grid-cols-[repeat(4,minmax(0,1fr))] gap-[20px] max1024:grid-cols-2 max767:grid-cols-1">
            {s.includes.map((it) => (
              <div key={it.title} className="p-[24px] rounded-[18px] bg-white [transition:transform_0.3s_ease,box-shadow_0.3s_ease] hover:[transform:translateY(-4px)] hover:[box-shadow:0_14px_30px_rgba(16,26,44,0.08)]">
                <span className="inline-flex items-center justify-center w-[52px] h-[52px] rounded-[14px] bg-cream text-orange text-[22px]"><i className={it.icon} /></span>
                <h3 className="mt-[16px] text-[18px] leading-[1.3]">{it.title}</h3>
                <p className="mt-[6px] text-[14px] leading-[1.6]">{it.text}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-[60px] text-center text-[32px] max767:text-[26px]">How it works</h2>
          <ol className="mt-[30px] grid grid-cols-[repeat(4,minmax(0,1fr))] gap-[20px] max1024:grid-cols-2 max767:grid-cols-1">
            {s.steps.map((st, i) => (
              <li key={st} className="relative flex items-center gap-[14px] p-[18px] rounded-[16px] bg-white">
                <span className="inline-flex shrink-0 items-center justify-center w-[42px] h-[42px] rounded-[50%] bg-blue text-white font-bold">{i + 1}</span>
                <span className="text-navy text-[15px] font-semibold leading-[1.4]">{st}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* partner logos (real logos where the client supplied them, otherwise a placeholder wordmark) */}
      <section className="pt-[70px] max767:pt-[50px]">
        <div className={container}>
          <div className="text-center">
            <span className="text-[13px] font-semibold tracking-[1px] text-blue uppercase">Trusted partners</span>
            <h2 className="mt-[4px] text-[32px] max767:text-[26px]">{s.partners.title}</h2>
            <p className="mt-[6px] mx-auto max-w-[560px] text-[15px]">{s.partners.text}</p>
          </div>
          <div className="mt-[30px] flex flex-wrap justify-center gap-[16px] max767:gap-[12px]">
            {s.partners.list.map((p) => (
              <div
                key={p.name}
                title={p.name}
                className="group/logo flex items-center justify-center gap-[10px] w-[180px] h-[86px] px-[14px] rounded-[16px] text-center max767:w-[calc(50%-6px)] bg-white border border-solid border-line [transition:all_0.3s_ease] hover:border-transparent hover:[box-shadow:0_12px_28px_rgba(16,26,44,0.1)] hover:[transform:translateY(-3px)]"
              >
                {p.logo ? (
                  <img src={p.logo} alt={p.name} loading="lazy" className="max-w-full max-h-[56px] object-contain" />
                ) : (
                  <>
                    <span className="text-[24px] leading-none" style={{ color: p.color }}><i className={p.icon} /></span>
                    <span className="text-[16px] font-extrabold leading-[1.1] tracking-[-0.3px] max767:text-[14px]" style={{ color: p.color }}>{p.name}</span>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="service-form" className="py-[70px] scroll-mt-[90px] max767:py-[50px]">
        <div className={container}>
          <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-[30px] [align-items:start] max1024:grid-cols-1">
            <div>
              <h2 className="mb-[6px] text-[32px] max767:text-[26px]">{s.formTitle}</h2>
              <p className="mb-[24px] text-[15px]">Fill in the details below and our team will get back to you within one working day.</p>
              <ServiceForm slug={s.slug} />
            </div>

            <aside className="grid gap-[20px] min1025:sticky min1025:top-[110px]">
              <div className="p-[26px] rounded-[20px] bg-navy text-white/80">
                <h3 className="text-white text-[20px]">Need help now?</h3>
                <p className="mt-[6px] text-[14px]">Talk to our team directly.</p>
                <div className="mt-[18px] grid gap-[12px] text-[15px]">
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-[12px] !text-white hover:!text-orange">
                    <span className="inline-flex items-center justify-center w-[38px] h-[38px] rounded-[50%] bg-white/10"><i className="fa-solid fa-phone" /></span> {contact.phone}
                  </a>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-[12px] !text-white hover:!text-orange">
                    <span className="inline-flex items-center justify-center w-[38px] h-[38px] rounded-[50%] bg-[#25d366]"><i className="fa-brands fa-whatsapp" /></span> Chat on WhatsApp
                  </a>
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-[12px] !text-white hover:!text-orange">
                    <span className="inline-flex shrink-0 items-center justify-center w-[38px] h-[38px] rounded-[50%] bg-white/10"><i className="fa-solid fa-envelope" /></span>
                    <span className="min-w-0 text-[14px] [overflow-wrap:anywhere]">{contact.email}</span>
                  </a>
                </div>
              </div>

              <div className="p-[22px] rounded-[20px] bg-soft">
                <h3 className="text-[18px]">Other services</h3>
                <div className="mt-[14px] grid gap-[10px]">
                  {others.map((o) => (
                    <Link key={o.slug} href={`/services/${o.slug}`} className="group/svc flex items-center gap-[12px] p-[10px] rounded-[12px] bg-white text-navy font-semibold text-[15px] hover:text-orange">
                      <span className="inline-flex shrink-0 items-center justify-center w-[38px] h-[38px] rounded-[10px] bg-cream text-orange group-hover/svc:bg-orange group-hover/svc:text-white"><i className={o.icon} /></span>
                      <span className="flex-1">{o.title}</span>
                      <i className="fa-solid fa-arrow-right text-[12px]" />
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
