import { getPrices } from "@/lib/piyasa";
import PriceBoard from "./price-board";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  return <PriceBoard initial={await getPrices()} />;
}
