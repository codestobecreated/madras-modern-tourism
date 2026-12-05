"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { clearSession, getSession, sessionSnapshot } from "./api";
import { cx } from "./ui";

const subscribe = (fn: () => void) => {
  window.addEventListener("storage", fn);
  return () => window.removeEventListener("storage", fn);
};

const nav = [
  { href: "/dashboard", label: "Overview", icon: "fa-solid fa-house" },
  { href: "/dashboard/packages", label: "Tour Packages", icon: "fa-solid fa-suitcase-rolling" },
  { href: "/dashboard/offer", label: "Special Offer", icon: "fa-solid fa-tags" },
  { href: "/dashboard/gallery", label: "Gallery", icon: "fa-solid fa-images" },
  { href: "/dashboard/enquiries", label: "Enquiries", icon: "fa-solid fa-inbox" },
];

/** Panel frame: side menu + top bar. Pages other than sign-in need a staff session. */
export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const isLogin = path === "/dashboard/login";
  // null on the server and during hydration; the stored session (or "") in the browser
  const raw = useSyncExternalStore(subscribe, sessionSnapshot, () => null);
  const session = raw ? getSession() : null;
  const user = session?.user ?? null;
  const ready = raw !== null && Boolean(session);

  useEffect(() => {
    if (raw !== null && !session && !isLogin) router.replace("/dashboard/login");
  }, [raw, session, isLogin, router]);

  if (isLogin) return <>{children}</>;
  if (!ready) return <div className="min-h-screen grid place-items-center text-body">Loading…</div>;

  const signOut = () => {
    clearSession();
    router.replace("/dashboard/login");
  };

  return (
    <div className="min-h-screen bg-soft font-jakarta text-body">
      <aside
        className={cx(
          "fixed z-[30] inset-y-0 left-0 w-[250px] flex flex-col bg-navy text-white/80 [transition:transform_0.25s]",
          // on phones/tablets the menu slides in from the left when opened
          !menu && "max1024:[transform:translateX(-100%)]"
        )}
      >
        <Link href="/dashboard" className="flex items-center gap-[10px] m-[18px] p-[10px_14px] rounded-[12px] bg-white">
          <img src="/images/shared/logo.png" alt="Madras Modern Tourism" className="h-[38px] w-auto" />
        </Link>
        <p className="px-[24px] mb-[8px] text-[11px] uppercase tracking-[1.5px] text-white/40">Manage website</p>
        <nav className="flex-1 px-[12px] grid content-start gap-[4px]">
          {nav.map((n) => {
            const on = n.href === "/dashboard" ? path === n.href : path.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setMenu(false)}
                className={cx(
                  "flex items-center gap-[12px] h-[46px] px-[14px] rounded-[12px] text-[15px] font-medium [transition:background_0.2s,color_0.2s]",
                  on ? "bg-blue !text-white" : "!text-white/75 hover:bg-white/10 hover:!text-white"
                )}
              >
                <i className={cx(n.icon, "w-[18px] text-center", on ? "text-white" : "text-orange")} />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="m-[12px] p-[14px] rounded-[12px] bg-white/5 text-[13px]">
          <p className="m-0 text-white font-semibold">{user?.name}</p>
          <p className="m-0 text-white/50 break-all">{user?.email || user?.username}</p>
          <div className="mt-[10px] flex gap-[8px]">
            <a href="/" target="_blank" rel="noopener noreferrer" className="flex-1 text-center h-[34px] leading-[34px] rounded-[20px] bg-white/10 !text-white text-[12px] hover:bg-white/20">
              <i className="fa-solid fa-arrow-up-right-from-square mr-[6px]" />View site
            </a>
            <button type="button" onClick={signOut} className="flex-1 h-[34px] rounded-[20px] bg-orange text-white text-[12px] font-semibold [border:0] cursor-pointer hover:bg-white hover:text-navy">
              Sign out
            </button>
          </div>
        </div>
      </aside>
      {menu && <button type="button" aria-label="Close menu" onClick={() => setMenu(false)} className="fixed inset-0 z-[20] bg-black/40 [border:0] min1025:hidden" />}

      <div className="min1025:pl-[250px]">
        <header className="sticky top-0 z-[10] flex items-center gap-[12px] h-[64px] px-[24px] bg-white/90 backdrop-blur [border-bottom:1px_solid_var(--color-line)] max767:px-[16px]">
          <button type="button" aria-label="Open menu" onClick={() => setMenu(true)} className="min1025:hidden w-[40px] h-[40px] rounded-[10px] bg-soft [border:0] text-navy cursor-pointer">
            <i className="fa-solid fa-bars" />
          </button>
          <p className="m-0 text-navy font-semibold">Madras Modern Tourism · Client panel</p>
        </header>
        <main className="p-[28px] max767:p-[16px]">{children}</main>
      </div>
    </div>
  );
}
