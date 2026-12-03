import type { Metadata } from "next";
import { SITE } from "@/site.config";
import { canon } from "@/lib/site";
import { fitTitle } from "@/lib/seo-title";
import { CompareLanding } from "@/components/CompareLanding";

export const dynamic = "force-dynamic"; // one CDN copy per URL (next.config.js CDN_PAGES), never ISR

const TITLE = "Compare Dragon Ball Super Fusion World Card Prices";

export function generateMetadata(): Metadata {
  const title = fitTitle([TITLE, "Compare Dragon Ball Fusion World Card Prices", "Compare Fusion World Card Prices"]);
  return {
    title,
    description: `Compare Dragon Ball Fusion World booster box, case and starter deck prices across TCGplayer, eBay, Amazon and ${SITE.stores.length} stores, cheapest in stock first.`,
    ...canon("/compare-dragon-ball-fusion-world-card-prices"),
    openGraph: { ...canon("/compare-dragon-ball-fusion-world-card-prices").openGraph, title: title.absolute },
  };
}

export default function CompareFusionWorldPage() {
  return (
    <CompareLanding
      lineId="fw"
      slug="compare-dragon-ball-fusion-world-card-prices"
      heading={TITLE}
      sub="The Dragon Ball Super Card Game's 2024 reboot: FB booster sets, FS starter decks and the Manga Boosters collectors chase. Booster boxes, cases and starter decks compared across TCGplayer, eBay, Amazon and every store we track, cheapest in stock first, updated daily."
      faqs={[
        { q: "Where is the cheapest place to buy a Fusion World booster box?", a: "It changes box by box. Search a set on BandaiCompare to see every store's price for its booster box, cheapest in-stock first, in your own currency, with a direct link to buy." },
        { q: "What Fusion World sealed products does BandaiCompare track?", a: "Booster boxes, booster box cases, booster packs and starter decks for every Fusion World FB set and FS starter deck, including the Manga Boosters." },
        { q: "How often are Fusion World prices updated?", a: "Every day. TCGplayer prices and store listings refresh daily, and eBay listings for every sealed product are re-checked every one to two days." },
        { q: "Does BandaiCompare list Fusion World single cards?", a: "No. BandaiCompare compares sealed product only: booster boxes, cases, packs and starter decks, where store prices differ the most." },
      ]}
      siblings={[
        { href: "/compare-bandai-card-prices", label: "Compare Bandai card prices" },
        { href: "/compare-union-arena-card-prices", label: "Compare Union Arena card prices" },
        { href: "/compare-digimon-card-prices", label: "Compare Digimon card prices" },
      ]}
    />
  );
}
