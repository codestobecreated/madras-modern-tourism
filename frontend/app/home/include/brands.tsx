/* eslint-disable @next/next/no-img-element */
import { airlineLogos } from "./client-media";
import { container, cx } from "./ui";

// Five partner airlines in the original single-row layout (the rest of the client's logos stay in client-media).
const featured = ["Air India Express", "Qatar Airways", "Singapore Airlines", "Turkish Airlines", "Air Arabia"];
const brands = featured.map((name) => airlineLogos.find((a) => a.name === name)).filter((a) => a !== undefined);

/** `partners`: logos ticked in the backend; without it, the five built-in ones. */
export default function Brands({ partners }: { partners?: { name: string; logo: string }[] }) {
  return (
    <section className="pb-[82px]">
      <div className={container}>
        {/* Title sits on a hairline that runs the full container width */}
        <p
          className={cx(
            "relative !mb-[40px] text-navy text-[16px] font-bold tracking-[-0.02em] text-center",
            "before:content-[''] before:absolute before:top-1/2 before:left-0 before:right-0 before:border-t before:border-t-line",
          )}
        >
          <span className="relative px-[20px] bg-white">Our Airline Partners</span>
        </p>
        <div className="flex flex-wrap items-center justify-around gap-[30px]">
          {(partners ?? brands).map((b) => (
            // logos keep their own brand colours
            <img
              key={b.name}
              src={b.logo}
              alt={b.name}
              title={b.name}
              loading="lazy"
              className="h-[44px] w-auto max-w-[170px] object-contain [transition:transform_0.3s_ease] hover:[transform:scale(1.06)] max767:h-[34px]"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
