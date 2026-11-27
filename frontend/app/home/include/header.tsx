import { getSite } from "../../lib/backend";
import HeaderClient from "./header-client";

/** Site header: menu and contact details come from the backend when it is available. */
export default async function Header({ current = "/" }: { current?: string }) {
  return <HeaderClient current={current} site={await getSite()} />;
}
