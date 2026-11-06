import { container, cx, Heading, reveal } from "../../home/include/ui";
import { company } from "./data";

/** The six core values as icon cards. */
export default function CoreValues() {
  return (
    <section className="py-[70px] max767:py-[50px]">
      <div className={container}>
        <Heading tag="Our Core Values" title="What We Stand For" center className="mb-[36px]" />
        <div className="grid grid-cols-3 gap-[22px] max1024:grid-cols-2 max767:grid-cols-1">
          {company.values.map((v) => (
            <div key={v.title} className={cx("group/v flex items-start gap-[16px] p-[24px] rounded-[18px] bg-white border border-solid border-line [transition:all_0.3s_ease] hover:border-transparent hover:[box-shadow:0_14px_30px_rgba(16,26,44,0.1)] hover:[transform:translateY(-4px)]", reveal)}>
              <span className="inline-flex shrink-0 items-center justify-center w-[54px] h-[54px] rounded-[14px] bg-cream text-orange text-[22px] [transition:all_0.3s_ease] group-hover/v:bg-orange group-hover/v:text-white">
                <i className={v.icon} />
              </span>
              <span>
                <strong className="block text-navy text-[18px] leading-[1.3]">{v.title}</strong>
                <span className="mt-[6px] block text-[14px] leading-[1.6]">{v.text}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
