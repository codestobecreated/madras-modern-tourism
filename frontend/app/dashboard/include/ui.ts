// Shared classes for the client panel (website colours: blue, orange, navy).

export { cx } from "../../home/include/ui";

export const card = "rounded-[18px] bg-white [border:1px_solid_var(--color-line)] [box-shadow:0_6px_24px_rgba(16,26,44,0.05)]";
export const label = "block mb-[6px] text-navy text-[14px] font-semibold";
export const hint = "mt-[4px] text-[12px] text-body";
export const input =
  "w-full h-[44px] px-[14px] rounded-[10px] border border-solid border-line bg-soft text-[15px] text-navy outline-none [transition:border-color_0.2s,background_0.2s] focus:bg-white focus:border-blue";
export const textarea = input.replace("h-[44px]", "min-h-[110px] py-[10px] resize-y leading-[1.6]");
export const errText = "mt-[4px] text-[13px] text-[#e8484f]";

const btnBase =
  "inline-flex items-center justify-center gap-[8px] h-[42px] px-[20px] rounded-[30px] [border:0] text-[14px] font-semibold cursor-pointer [transition:background_0.2s,opacity_0.2s] disabled:opacity-50 disabled:cursor-not-allowed";
export const btnPrimary = `${btnBase} bg-blue text-white hover:bg-orange`;
export const btnOrange = `${btnBase} bg-orange text-white hover:bg-blue`;
export const btnGhost = `${btnBase} bg-white text-navy [border:1px_solid_var(--color-line)] hover:border-blue hover:text-blue`;
export const btnDanger = `${btnBase} bg-white text-[#e8484f] [border:1px_solid_#f3c4c6] hover:bg-[#e8484f] hover:text-white`;

/** On/off switch look for a checkbox label. */
export const toggle = (on: boolean) =>
  `relative inline-flex shrink-0 w-[42px] h-[24px] rounded-[20px] [transition:background_0.2s] ${on ? "bg-blue" : "bg-[#cfd6e1]"} after:content-[''] after:absolute after:top-[3px] after:w-[18px] after:h-[18px] after:rounded-[50%] after:bg-white after:[transition:left_0.2s] ${on ? "after:left-[21px]" : "after:left-[3px]"}`;

export const statusColor: Record<string, string> = {
  new: "bg-[#fde8e9] text-[#d63c43]",
  contacted: "bg-[#fff1e0] text-[#c86a06]",
  confirmed: "bg-[#e3f6ea] text-[#23864d]",
  closed: "bg-[#eef1f5] text-[#5d6b80]",
  spam: "bg-[#eef1f5] text-[#8a94a6]",
};
