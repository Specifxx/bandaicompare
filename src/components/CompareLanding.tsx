import Link from "@/components/Link";
import { SITE } from "@/site.config";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { TileGrid } from "@/components/ProductTile";
import { abs } from "@/lib/site";
import { MARKET_LABEL, marketInSentence } from "@/lib/site-types";
import { compareDeals, compareLine, compareMarketDeals, comparePopular, compareSetRows, compareTotals, compareValuable } from "@/lib/compare-landing";
import { money, shortDate } from "@/lib/format";
import { shortName } from "@/lib/names";

/**
 * One compare landing page, shared by the hub and the three per-game pages:
 * the intro with real counts, Popular now (the homepage's demand ranking),
 * deals under TCGplayer market, the most valuable sealed products, the sets,
 * the cheapest store deal in each market, and the FAQ. Every figure comes
 * from the site's own data (lib/compare-landing.ts); nothing is invented.
 */
export function CompareLanding({
  lineId,
  slug,
  heading,
  sub,
  faqs,
  siblings,
}: {
  lineId: string | null;
  slug: string;
  heading: string;
  sub: string;
  faqs: { q: string; a: string }[];
  siblings: { href: string; label: string }[];
}) {
  const line = compareLine(lineId);
  const totals = compareTotals(line);
  const popular = comparePopular(line);
  const deals = compareDeals(line);
  const valuable = compareValuable(line);
  const setRows = compareSetRows(line);
  const markets = compareMarketDeals(line);
  const storeCount = SITE.stores.length;
  const crumbParent = line ? { name: line.name, href: `/games/${line.slug}` } : { name: "Games", href: "/games" };
  return (
    <div className="flex flex-col gap-8">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: abs("/") }, { "@type": "ListItem", position: 2, name: crumbParent.name, item: abs(crumbParent.href) }, { "@type": "ListItem", position: 3, name: heading, item: abs(`/${slug}`) }] }} />
      {popular.length > 0 && (
        <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: `${heading} — popular now`, itemListElement: popular.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/card/${p.slug}`), name: p.name })) }} />
      )}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <div>
        <Breadcrumbs items={[crumbParent, { name: heading }]} />
        <header className="game-hero">
          <h1 className="page-h1">{heading}</h1>
          <p className="page-sub">{sub}</p>
          <p className="mt-2 text-sm tabular-nums text-muted">
            {totals.sets} sets · {totals.sealed} sealed products, compared across TCGplayer, eBay, Amazon and {storeCount} stores.
          </p>
        </header>
      </div>

      {popular.length > 0 && (
        <section>
          <h2 className="mb-5 font-display text-2xl font-bold tracking-tight sm:text-[28px]">Popular now</h2>
          <TileGrid items={popular} />
        </section>
      )}

      {deals.length > 0 && (
        <section>
          <h2 className="mb-5 font-display text-2xl font-bold tracking-tight sm:text-[28px]">Cheaper than most stores today</h2>
          <p className="mb-4 text-sm text-muted">In-stock store listings below TCGplayer market, refreshed daily.</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {deals.map((d) => (
              <Link key={`${d.p.id}${d.offer.source}`} href={`/card/${d.p.slug}`} className="card group flex min-w-0 items-center gap-3 p-3 transition-colors hover:border-ink/40">
                <span className="plate h-20 w-14 shrink-0">{d.p.image && <img src={d.p.image} alt={d.p.name} className="h-full w-full object-contain p-0.5" loading="lazy" />}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold group-hover:text-brand">{shortName(d.p.name)}</p>
                  <p className="text-xs text-muted">Market {money(d.market)}</p>
                  <p className="tabular text-sm"><b className="text-open">{money(d.offer.cents, d.offer.currency)}</b> <span className="text-xs text-muted">({d.saving}% under)</span></p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {valuable.length > 0 && (
        <section>
          <h2 className="mb-5 font-display text-2xl font-bold tracking-tight sm:text-[28px]">Highest-priced in stock</h2>
          <TileGrid items={valuable} />
        </section>
      )}

      {line === null && (
        <section>
          <h2 className="mb-5 font-display text-2xl font-bold tracking-tight sm:text-[28px]">Compare by game</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {siblings.map((s) => (
              <Link key={s.href} href={s.href} className="card group p-5 transition-colors hover:border-ink/40">
                <p className="font-semibold group-hover:text-brand">{s.label}</p>
                <p className="mt-1 text-sm text-muted">Booster boxes, cases and starter decks, cheapest in stock first.</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {setRows.length > 0 && (
        <section>
          <h2 className="mb-5 font-display text-2xl font-bold tracking-tight sm:text-[28px]">Compare by set</h2>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-raised text-left text-xs uppercase tracking-wide text-muted">
                <tr><th className="px-3 py-2">Set</th><th className="hidden px-3 py-2 sm:table-cell">Released</th><th className="hidden px-3 py-2 text-right sm:table-cell">Sealed</th><th className="px-3 py-2 text-right">Booster box</th></tr>
              </thead>
              <tbody>
                {setRows.map(({ set, sealed, boxCents }) => (
                  <tr key={set.id} className="border-t border-line transition-colors hover:bg-raised/60">
                    <td className="px-3 py-1"><Link className="link inline-flex min-h-10 items-center" href={`/sets/${set.slug}`}>{set.name}</Link>{set.upcoming && <span className="tag ml-2">Upcoming</span>}<span className="block pb-1.5 text-xs tabular-nums text-muted sm:hidden">{shortDate(set.releasedOn)} · {sealed} sealed</span></td>
                    <td className="hidden whitespace-nowrap px-3 py-2 tabular-nums text-muted sm:table-cell">{shortDate(set.releasedOn)}</td>
                    <td className="hidden px-3 py-2 text-right tabular-nums sm:table-cell">{sealed}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-right font-semibold tabular-nums">{boxCents ? money(boxCents) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {markets.length > 0 && (
        <section>
          <h2 className="mb-5 font-display text-2xl font-bold tracking-tight sm:text-[28px]">Compare by market</h2>
          <p className="mb-4 text-sm text-muted">The cheapest in-stock store deal in each market today, in that market&apos;s own currency.</p>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-raised text-left text-xs uppercase tracking-wide text-muted">
                <tr><th className="px-3 py-2">Market</th><th className="px-3 py-2">Cheapest store deal</th><th className="px-3 py-2 text-right">Price</th></tr>
              </thead>
              <tbody>
                {markets.map(({ market, deal }) => (
                  <tr key={market} className="border-t border-line transition-colors hover:bg-raised/60">
                    <td className="whitespace-nowrap px-3 py-2 font-semibold">{MARKET_LABEL[market]}</td>
                    <td className="px-3 py-1"><Link className="link inline-flex min-h-10 items-center" href={`/card/${deal.p.slug}`}>{shortName(deal.p.name)}</Link><span className="block pb-1.5 text-xs tabular-nums text-muted sm:hidden">{deal.saving}% under the middle store {marketInSentence(market)}</span></td>
                    <td className="whitespace-nowrap px-3 py-2 text-right font-semibold tabular-nums">{money(deal.offer.cents, deal.offer.currency)} <span className="text-xs font-normal text-muted">({deal.saving}% under)</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="max-w-3xl">
        <h2 className="mb-3 font-display text-2xl font-bold tracking-tight">Frequently asked questions</h2>
        {faqs.map((f) => (
          <details key={f.q} className="border-b border-line py-3">
            <summary className="cursor-pointer font-medium">{f.q}</summary>
            <p className="mt-2 text-sm leading-6 text-muted">{f.a}</p>
          </details>
        ))}
      </section>

      <nav aria-label="More compare pages" className="flex flex-wrap gap-2">
        {siblings.map((s) => (
          <Link key={s.href} href={s.href} className="chip">{s.label} →</Link>
        ))}
      </nav>
    </div>
  );
}
