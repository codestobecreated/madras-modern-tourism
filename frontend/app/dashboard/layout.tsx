import type { Metadata } from "next";
import "../home/home.css";
import Shell from "./include/shell";

export const metadata: Metadata = {
  title: "Client panel | Madras Modern Tourism",
  robots: { index: false, follow: false },
};

/** The client's panel for packages, the special offer, the gallery and enquiries. */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
