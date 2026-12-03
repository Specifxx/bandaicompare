import type { Metadata } from "next";
import { SITE } from "@/site.config";
import { canon } from "@/lib/site";
import { fitTitle } from "@/lib/seo-title";
import { CompareLanding } from "@/components/CompareLanding";

export const dynamic = "force-dynamic"; // one CDN copy per URL (next.config.js CDN_PAGES), never ISR

const TITLE = "Compare Digimon Card Prices";

export function generateMetadata(): Metadata {
  const title = fitTitle([TITLE, "Digimon Card Prices"]);
  return {
    title,
    description: `Compare Digimon booster box, case and starter deck prices across TCGplayer, eBay, Amazon and ${SITE.stores.length} stores, cheapest in stock first, updated daily.`,
    ...canon("/compare-digimon-card-prices"),
    openGraph: { ...canon("/compare-digimon-card-prices").openGraph, title: title.absolute },
  };
}

export default function CompareDigimonPage() {
  return (
    <CompareLanding
      lineId="dg"
      slug="compare-digimon-card-prices"
      heading={TITLE}
      sub="Bandai's Digimon TCG since 2020: BT and EX booster sets, starter decks and Rare Pull alternate arts. Booster boxes, cases and starter decks compared across TCGplayer, eBay, Amazon and every store we track, cheapest in stock first, updated daily."
      faqs={[
        { q: "Where is the cheapest place to buy a Digimon booster box?", a: "It changes box by box. Search a set on BandaiCompare to see every store's price for its booster box, cheapest in-stock first, in your own currency, with a direct link to buy." },
        { q: "What Digimon sealed products does BandaiCompare track?", a: "Booster boxes, booster box cases, booster packs and starter decks for every Digimon BT and EX set, including the newest release." },
        { q: "How often are Digimon prices updated?", a: "Every day. TCGplayer prices and store listings refresh daily, and eBay listings for every sealed product are re-checked every one to two days." },
        { q: "Does BandaiCompare list Digimon single cards?", a: "No. BandaiCompare compares sealed product only: booster boxes, cases, packs and starter decks, where store prices differ the most." },
      ]}
      siblings={[
        { href: "/compare-bandai-card-prices", label: "Compare Bandai card prices" },
        { href: "/compare-union-arena-card-prices", label: "Compare Union Arena card prices" },
        { href: "/compare-dragon-ball-fusion-world-card-prices", label: "Compare Dragon Ball Fusion World card prices" },
      ]}
    />
  );
}
