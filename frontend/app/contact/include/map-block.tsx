import { offices as builtInOffices } from "../../home/include/data";
import { getSite } from "../../lib/backend";
import { cx, reveal } from "../../home/include/ui";

const builtInHours = [
  { day: "Monday – Friday", time: "9:00 AM – 7:00 PM" },
  { day: "Saturday", time: "10:00 AM – 5:00 PM" },
  { day: "Sunday", time: "Closed" },
];

export default async function MapBlock() {
  const site = await getSite();
  const offices = site?.offices ?? builtInOffices;
  const hours = site?.hours?.length ? site.hours : builtInHours;
  return (
    <div className={cx("flex flex-col gap-[28px]", reveal)}>
      <div className="grid gap-[16px]">
        {offices.map((o) => (
          <a
            key={o.key}
            href={o.map}
            target="_blank"
            rel="noopener noreferrer"
            className="group/map relative flex items-center gap-[18px] p-[24px] rounded-[10px] overflow-hidden bg-[#f2f5f9] [transition:box-shadow_0.3s_ease] hover:[box-shadow:0_14px_30px_rgba(16,26,44,0.1)]"
          >
            <span className="flex shrink-0 items-center justify-center w-[56px] h-[56px] rounded-[14px] bg-orange text-white text-[22px]"><i className="fa-solid fa-map-location-dot" /></span>
            <span className="min-w-0">
              <strong className="block text-navy text-[18px] leading-[1.3]">{o.name}</strong>
              <span className="text-[14px]">{o.address}</span>
            </span>
            <span className="ml-auto text-blue text-[14px] font-semibold whitespace-nowrap group-hover/map:text-orange max767:hidden">View map <i className="fa-solid fa-arrow-right text-[11px]" /></span>
          </a>
        ))}
      </div>
      <div className="p-[30px] rounded-[10px] bg-blue text-white">
        <h3 className="flex items-center gap-[10px] !text-white text-[24px] leading-[30px]">
          <i className="fa-regular fa-clock" /> Office Hours
        </h3>
        <ul className="mt-[16px]">
          {hours.map((h) => (
            <li key={h.day} className="flex justify-between gap-[16px] py-[10px] border-b border-b-white/20 last:border-b-0 text-[16px] font-medium">
              <span>{h.day}</span>
              <span className="font-semibold">{h.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
