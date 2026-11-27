import { offices as builtInOffices, telLink, whatsappLink } from "../../home/include/data";
import { getSite } from "../../lib/backend";
import { container, cx, Heading, reveal } from "../../home/include/ui";

const line = "flex items-start gap-[12px] text-[15px] font-medium leading-[1.5]";
const lineIcon = "inline-flex shrink-0 items-center justify-center w-[34px] h-[34px] rounded-[10px] bg-white text-blue text-[14px]";

/** One card per office (Coimbatore and Dubai) with phones, emails, WhatsApp and the map link. */
export default async function InfoCards() {
  const offices = (await getSite())?.offices ?? builtInOffices;
  return (
    <section className="pt-[120px] pb-[60px] max1024:pt-[90px] max767:pt-[70px] max767:pb-[40px]">
      <div className={container}>
        <Heading
          tag="Get in touch"
          title="We'd Love to Hear From You"
          text="Questions about a tour, a booking or a custom trip? Reach our India or UAE team any way you like."
          center
        />
        <div className="grid grid-cols-2 gap-[28px] max1024:grid-cols-1">
          {offices.map((o) => (
            <div key={o.key} className={cx("group p-[30px] rounded-[16px] bg-[#f2f5f9] max767:p-[22px]", reveal)}>
              <div className="flex items-center gap-[16px]">
                <span className="flex shrink-0 items-center justify-center w-[60px] h-[60px] rounded-[50%] bg-blue text-white text-[22px] [transition:background_0.3s_ease] group-hover:bg-orange">
                  <i className="fa-solid fa-building" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[22px] leading-[1.25]">{o.name}</h3>
                  <p className="m-0 text-[14px]">{o.legal}</p>
                </div>
              </div>

              <ul className="mt-[22px] grid gap-[12px]">
                <li className={line}>
                  <span className={lineIcon}><i className="fa-solid fa-location-dot" /></span>
                  <span>
                    {o.address}
                    <a href={o.map} target="_blank" rel="noopener noreferrer" className="ml-[8px] text-blue text-[14px] font-semibold whitespace-nowrap hover:text-orange">
                      Open in Google Maps <i className="fa-solid fa-arrow-up-right-from-square text-[11px]" />
                    </a>
                  </span>
                </li>
                <li className={line}>
                  <span className={lineIcon}><i className="fa-solid fa-phone" /></span>
                  <span className="flex flex-wrap gap-x-[14px] gap-y-[4px]">
                    {o.phones.map((p) => <a key={p} href={telLink(p)} className="text-navy hover:text-orange whitespace-nowrap">{p}</a>)}
                  </span>
                </li>
                <li className={line}>
                  <span className={lineIcon}><i className="fa-solid fa-envelope" /></span>
                  <span className="flex flex-wrap gap-x-[14px] gap-y-[4px] min-w-0">
                    {o.emails.map((e) => <a key={e} href={`mailto:${e}`} className="text-navy hover:text-orange [overflow-wrap:anywhere]">{e}</a>)}
                  </span>
                </li>
              </ul>

              <a
                href={whatsappLink(o.whatsapp, "Hi Madras Modern Tourism, I'd like to know more about your packages.")}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-[22px] inline-flex items-center gap-[10px] h-[46px] px-[22px] rounded-[30px] bg-[#25d366] !text-white text-[15px] font-semibold hover:bg-[#1da851]"
              >
                <i className="fa-brands fa-whatsapp text-[18px]" /> WhatsApp {o.whatsapp}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
