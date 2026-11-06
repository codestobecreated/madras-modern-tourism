import type { Metadata } from "next";
import SiteShell from "../home/include/site-shell";
import { container, cx, section } from "../home/include/ui";
import AuthForm from "./include/auth-form";

export const metadata: Metadata = {
  title: "Sign in or Register | Madras Modern Tourism",
};

const perks = [
  { icon: "fa-solid fa-suitcase-rolling", title: "Track your bookings", text: "See every trip, request and update in one place." },
  { icon: "fa-solid fa-bolt", title: "Faster booking", text: "Your details are filled in for you next time." },
  { icon: "fa-solid fa-tags", title: "Member-only offers", text: "Get early access to deals and seasonal discounts." },
  { icon: "fa-solid fa-shield-halved", title: "Secure OTP login", text: "No password to remember; just your verified mobile number." },
];

/** Sign in / register with mobile OTP, beside the benefits of having an account. */
export default function AccountPage() {
  return (
    <SiteShell current="/account" title="Sign in or Register">
      <section className={cx(section, "!pt-[50px] max1024:!pt-[40px] max767:!pt-[32px]")}>
        <div className={cx(container, "grid grid-cols-[minmax(0,1fr)_minmax(0,460px)] gap-[40px] items-stretch max1024:grid-cols-1")}>
          <div className="relative overflow-hidden p-[40px] rounded-[24px] bg-[linear-gradient(135deg,#015fc9,#014a9e)] text-white max767:p-[26px] max1024:order-2">
            <i className="fa-solid fa-plane absolute right-[-30px] top-[-20px] text-[180px] text-white/5 rotate-[-20deg]" aria-hidden />
            <span className="font-grace text-orange text-[28px] leading-none">Vanakkam!</span>
            <h2 className="mt-[8px] text-white text-[34px] leading-[1.2] max767:text-[26px]">Your travel account</h2>
            <p className="mt-[10px] max-w-[460px] text-white/80 text-[16px] leading-[1.7]">
              Sign in with your mobile number to manage trips, enquiries and offers. New here? Register in under a minute.
            </p>
            <ul className="mt-[28px] grid grid-cols-2 gap-[16px] max767:grid-cols-1">
              {perks.map((p) => (
                <li key={p.title} className="flex items-start gap-[12px] p-[16px] rounded-[16px] bg-white/10">
                  <span className="inline-flex shrink-0 items-center justify-center w-[42px] h-[42px] rounded-[12px] bg-orange text-white"><i className={p.icon} /></span>
                  <span>
                    <strong className="block text-white text-[16px] leading-[1.3]">{p.title}</strong>
                    <span className="mt-[2px] block text-white/75 text-[14px] leading-[1.5]">{p.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-[32px] rounded-[24px] bg-white border border-solid border-line [box-shadow:0_14px_40px_rgba(16,26,44,0.08)] max767:p-[20px]">
            <AuthForm />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
