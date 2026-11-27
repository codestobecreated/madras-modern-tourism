import type { Metadata } from "next";
import SiteShell from "../home/include/site-shell";
import { container, cx, section } from "../home/include/ui";
import FilterTours from "./include/filter-tours";
import { getToursPage } from "../lib/backend";

export const metadata: Metadata = {
  title: "Tours | Madras Modern Tourism",
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ToursFilterSidebarPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const destination = first(sp.destination) ?? "";
  const type = first(sp.type) ?? "";
  const data = await getToursPage();
  return (
    <SiteShell current="/tours-filter-sidebar" title="Tours">
      <section className={cx(section, "!pt-[50px] max1024:!pt-[40px] max767:!pt-[32px]")}>
        <div className={container}>
          {/* re-mount when the query changes so the filters pick up the new values */}
          <FilterTours key={`${destination}|${type}`} destination={destination} type={type} tours={data?.tours} options={data} />
        </div>
      </section>
    </SiteShell>
  );
}
