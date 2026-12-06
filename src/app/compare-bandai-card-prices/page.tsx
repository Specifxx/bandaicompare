import type { Metadata } from "next";
import { SITE } from "@/site.config";
import { canon } from "@/lib/site";
import { fitTitle } from "@/lib/seo-title";
import { CompareLanding } from "@/components/CompareLanding";

export const dynamic = "force-dynamic"; // one CDN copy per URL (next.config.js CDN_PAGES), never ISR

const TITLE = "Compare Bandai Card Prices";

export function generateMetadata(): Metadata {
  const title = fitTitle([TITLE, "Bandai Card Prices"]);
  return {
    title,
    description: `Compare Union Arena, Fusion World and Digimon sealed prices across TCGplayer, eBay, Amazon and ${SITE.stores.length} stores, cheapest in stock first, updated daily.`,
    ...canon("/compare-bandai-card-prices"),
    openGraph: { ...canon("/compare-bandai-card-prices").openGraph, title: title.absolute },
  };
}

export default function CompareBandaiPage() {
  return (
    <CompareLanding
      lineId={null}
      slug="compare-bandai-card-prices"
      heading={TITLE}
      sub="Union Arena, Dragon Ball Super Fusion World and Digimon sealed prices compared across TCGplayer, eBay, Amazon and every store we track in the US, UK, Canada, Australia, Europe and Singapore, cheapest in stock first, updated daily."
      faqs={[
        { q: "What is BandaiCompare?", a: `BandaiCompare is a free sealed price comparison site for Union Arena, Dragon Ball Super Fusion World and Digimon Card Game. It compares booster boxes, cases, packs and starter decks across TCGplayer, eBay, Amazon and ${SITE.stores.length} online game stores, and updates prices every day.` },
        { q: "Where is the cheapest place to buy a Bandai booster box?", a: "It changes box by box. Search a set on BandaiCompare to see every store's price for its booster box, cheapest in-stock first, in your own currency, with a direct link to buy." },
        { q: "How often are Bandai prices updated?", a: "Every day. TCGplayer prices and store listings refresh daily, and eBay listings for every sealed product are re-checked every one to two days." },
        { q: "Does BandaiCompare list single cards?", a: "No. BandaiCompare compares sealed product only: booster boxes, cases, packs and starter decks, where store prices differ the most." },
      ]}
      siblings={[
        { href: "/compare-union-arena-card-prices", label: "Compare Union Arena card prices" },
        { href: "/compare-dragon-ball-fusion-world-card-prices", label: "Compare Dragon Ball Fusion World card prices" },
        { href: "/compare-digimon-card-prices", label: "Compare Digimon card prices" },
      ]}
    />
  );
}
