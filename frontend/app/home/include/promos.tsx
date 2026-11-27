/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { asset, promos } from "./data";
import type { SpecialOffer } from "../../lib/backend";
import { container, cx, reveal } from "./ui";

// Smaller pill than the shared `btn`: 12/24 padding, 15px text.
const promoBtn =
  "inline-flex items-center gap-[10px] px-[24px] py-[12px] [border:0] rounded-[30px] bg-orange !text-white text-[15px] font-bold leading-none whitespace-nowrap hover:bg-white hover:!text-blue hover:[transform:translateY(-2px)]";

/** One compact full-width offer banner: text and button on the left, the photo filling the right side. */
export default function Promos({ offer }: { offer?: SpecialOffer }) {
  const p = offer ?? promos[0];
  const text = offer?.text ?? "Tour packages, visas, hotels and transport, all planned for you by our India and Dubai teams.";
  const buttonLabel = offer?.button_label ?? "Book Now";
  const buttonUrl = offer?.button_url ?? "/tours-filter-sidebar";
  return (
    <section className="relative z-[1]">
      <div className={container}>
        <div
          className={cx(
            "group/promo relative flex items-center h-[230px] overflow-hidden rounded-[30px_30px_30px_0] bg-blue",
            "max767:h-auto max767:flex-col max767:items-stretch",
            reveal,
          )}
        >
          <div className="relative z-[1] w-[58%] p-[0_40px] max1024:w-[62%] max1024:p-[0_28px] max767:w-full max767:p-[32px_24px_24px]">
            <span className="block font-grace text-orange text-[20px] font-medium leading-[28.8px]">{p.tag}</span>
            <h3 className="mt-[2px] text-white text-[30px] leading-[1.2] max1024:text-[24px]">{p.title}</h3>
            <p className="mt-[6px] mb-[18px] max-w-[440px] text-white/80 text-[15px] leading-[1.6]">
              {text}
            </p>
            <Link href={buttonUrl} className={promoBtn}>
              {buttonLabel} <i className="fa-solid fa-arrow-right text-[12px]" />
            </Link>
          </div>

          <img
            className={cx(
              "absolute right-0 top-0 h-full w-[42%] object-cover object-[left_center] [transition:transform_2.2s_ease] group-hover/promo:[transform:scale(1.08)]",
              "max1024:w-[38%] max767:relative max767:w-full max767:h-[200px]",
            )}
            src={p.image}
            alt=""
            loading="lazy"
          />
          <img className="absolute left-[50%] bottom-[14px] w-[90px] opacity-[0.9] max767:hidden" src={asset("promos/promo-leaf")} alt="" />
        </div>
      </div>
    </section>
  );
}
