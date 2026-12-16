import { SetOption } from "@/components/SetOption";
import { setOptions } from "@/lib/set-option";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { Fragment } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { retiredCardTarget } from "@/lib/card-redirects";
import { culledSetSlug } from "@/lib/culled";
import { MERGED, mergedUrl } from "@/lib/merged";
import { gameHubOfSet, storeLowsOf, historyThrough } from "@/lib/data";
import { SITE } from "@/site.config";
import { relatedPicks } from "@/lib/related-picks";
import { byValue, summaryOf, historyOf, looseSingleSetId, meta, priceOf, productBySlug, productsInSet, refCents, setById, setBySlug } from "@/lib/data";
import { imageAt } from "@/lib/image";
import { money, pct } from "@/lib/format";
import { buyerRead } from "@/lib/buyer-read";
import { sourceNameServer } from "@/lib/sources";
import { MARKETS, marketInSentence, type Market, type Offer } from "@/lib/site-types";
import { shortName } from "@/lib/names";
import { PriceTable } from "@/components/PriceTable";
import { VaultOwn } from "@/components/vault/VaultOwn";
import { PriceAlert } from "@/components/PriceAlert";
import { WatchPrice } from "@/components/WatchPrice";
import { SeenPrice } from "@/components/SinceLastVisit";
import { lowestByMarket } from "@/lib/alert-feed";
import { priceRows, totalCents } from "@/lib/price-rows";
import { CardStickyBuyBar, CardTopBuy, CheckedAgo } from "@/components/CardBuy";
import { EbayCallout } from "@/components/EbayCallout";
import { PriceHistory } from "@/components/PriceHistory";
import { TileGrid } from "@/components/ProductTile";
import { JsonLd } from "@/components/JsonLd";
import { AdSlot } from "@/components/AdSlot";
import { InlineAds } from "@/components/InlineAds";
import { adSearch, cardAds } from "@/lib/card-ads";
import { amazonSearchUrls } from "@/lib/affiliate";
import { amazonCarries, amazonCells } from "@/lib/amazon-live";
import { abs } from "@/lib/site";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ShareButton } from "@/components/ShareButton";
import { attrHref, rarityHref, sealedHref } from "@/lib/hubs";

import { cardTitleCandidates, fitTitle } from "@/lib/seo-title";
import { namesGame, productTitleLadder, setPhrase } from "@/lib/game-seo";
import { cardIndexable, priceValidUntil } from "@/lib/indexing";
import { gtinLabel, gtinLd } from "@/lib/gtin";
import { lineOfSet } from "@/lib/lines";
import { gameTypeHubs } from "@/lib/game-hubs";
import { RecordView, RecentlyViewed } from "@/components/RecentlyViewed";

export const dynamic = "force-dynamic"; // one CDN copy per URL (next.config.js CDN_PAGES), never ISR

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = productBySlug(params.slug);
  if (!p) return {};
  const set = setById(p.setId);
  const ref = refCents(p.id);
  const name = shortName(p.name);
  // "<card> <number> Price — <game> <set>", stepped down to fit 60 characters (lib/seo-title.ts).
  // Sealed: the game's own words lead ("Digimon Ignition of X Booster Box (BT27) Price", lib/game-seo.ts, 2026-11-18).
  const title = fitTitle(p.kind === "sealed" ? productTitleLadder(name, set ?? null) : cardTitleCandidates(name, p.number, set?.name ?? null, false)).absolute;
  const stores = new Set(priceOf(p.id).offers.map((o) => o.source)).size;
  const game = set ? lineOfSet(set) : null;
  const lead = game && !namesGame(name, game) ? `${game.seo?.name ?? game.short} ${name}` : name;
  const description = `${lead} (${set ? setPhrase(set) : SITE.gameShort}${p.rarity ? `, ${p.rarity}` : ""}) ${ref ? `is worth about ${money(ref)} today` : "has no TCGplayer market price yet"}. Compare ${stores} live prices from TCGplayer, eBay and ${game ? `${game.short} ` : ""}stores, with price history.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/card/${p.slug}` },
    // Pack inserts (worth cents, DECISIONS.md 2026-10-28) and cards with no
    // price and no listing at all (lib/indexing.ts) stay out of the index.
    ...(cardIndexable(p, ref, priceOf(p.id).offers.length, set) ? {} : { robots: { index: false, follow: true } }),
    // The image is ./opengraph-image.tsx: the card and its real price gap (lib/share.ts).
    openGraph: { type: "website", siteName: SITE.name, url: `/card/${p.slug}`, title, description },
    twitter: { card: "summary_large_image" },
  };
}

export default function CardPage({ params }: { params: { slug: string } }) {
  const p = productBySlug(params.slug);
  // Merged into TCG Prices (owner, 2026-11-26): a product still listed here goes to the same page there.
  if (p && MERGED) permanentRedirect(mergedUrl(`/card/${p.slug}`));
  if (!p) {
    // A single card from before the site went sealed-only: a permanent redirect to its set (lib/card-redirects.ts).
    const to = retiredCardTarget(params.slug, (s) => (setBySlug(s)?.productCount ?? 0) > 0, gameHubOfSet);
    if (to) permanentRedirect(mergedUrl(to));
    // A sealed product the sealed focus culled (lib/import/focus.ts): its set, or its game when the set is empty.
    const culled = culledSetSlug(params.slug);
    if (culled != null) permanentRedirect(mergedUrl((setBySlug(culled)?.productCount ?? 0) > 0 ? `/sets/${culled}` : gameHubOfSet(culled)));
    // A single that TCGplayer filed as sealed (lib/data.ts isLooseSingle): its set, or the sealed hub.
    const loose = looseSingleSetId(params.slug);
    if (loose != null) {
      const set = setById(loose);
      permanentRedirect(mergedUrl(set && set.productCount > 0 ? `/sets/${set.slug}` : gameHubOfSet(set?.slug ?? "")));
    }
    notFound();
  }
  const set = setById(p.setId);
  const e = priceOf(p.id);
  const ref = refCents(p.id);
  const best = priceRows(e.offers, "US").cheapest;
  const m = meta();
  const series = historyOf(p);
  const name = shortName(p.name);
  const siblings = byValue(productsInSet(p.setId).filter((x) => x.kind === p.kind));
  const related = relatedPicks(
    siblings,
    p.id,
    (id) => summaryOf(id).inStockSources > 0,
  );
  const options = setOptions(p, e.offers, siblings, id => summaryOf(id).best, !!set?.upcoming);
  const inStock = e.offers.filter((o) => o.inStock);
  // "More <type> from <game>" (2026-11-10, more exploring): the same product type in the same game from other sets, most
  // valuable first, as a plain list of links under the set's own products.
  const line = lineOfSet(set);
  const typeHub = line && p.sealedType ? gameTypeHubs(line).find((h) => h.type === p.sealedType) ?? null : null;
  const sameType = typeHub ? typeHub.items.filter((x) => x.id !== p.id && x.setId !== p.setId).slice(0, 8) : [];
  const usOffers = inStock.filter((o) => o.currency === "USD");
  const read = buyerRead({
    name,
    sealedType: p.kind === "sealed" ? p.sealedType : null,
    refCents: ref,
    tcgLowCents: Object.values(e.tcg).map((t) => t.low).filter((c): c is number => c != null).sort((x, y) => x - y)[0] ?? null,
    history: series,
    today: historyThrough(),
    offers: e.offers,
    storeName: (o) => sourceNameServer(o as Offer),
    set: set ? { name: set.name, releasedOn: set.releasedOn, upcoming: set.upcoming } : null,
    siblings: p.kind === "sealed" ? productsInSet(p.setId).filter((x) => x.id !== p.id && x.kind === "sealed").map((x) => ({ name: shortName(x.name), sealedType: x.sealedType, refCents: refCents(x.id) })) : [],
    money,
    marketOrder: MARKETS,
    marketName: (mk) => marketInSentence(mk as Market),
  });
  // Sealed only: the markets' tagged searches, upgraded to the item's own page and this build's price where the API found them.
  const amazon = p.kind === "sealed" && amazonCarries(p) ? amazonCells(p.id, amazonSearchUrls(`${SITE.game} ${name}`)) : null;
  return (
    <article className="flex flex-col gap-8">
      {/* Product markup only when a real in-stock US offer backs it (2026-11-04,
          DECISIONS.md): Google treats a Product with none of offers, review or
          aggregateRating as an error, so a card with only a reference price
          emits no Product rather than an invalid one. */}
      {usOffers.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.name,
            image: p.image ? imageAt(p.image, "in_1000x1000") : undefined,
            sku: String(p.id),
            productID: `tcgplayer:${p.id}`,
            ...gtinLd(p.upc),
            brand: { "@type": "Brand", name: SITE.game },
            category: p.kind === "card" ? "Trading card" : "Sealed trading card product",
            url: abs(`/card/${p.slug}`),
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "USD",
              lowPrice: (Math.min(...usOffers.map((o) => o.cents)) / 100).toFixed(2),
              highPrice: (Math.max(...usOffers.map((o) => o.cents)) / 100).toFixed(2),
              offerCount: usOffers.length,
              availability: "https://schema.org/InStock",
              priceValidUntil: priceValidUntil(),
            },
          }}
        />
      )}
      <Breadcrumbs items={[line ? { name: line.short, href: `/games/${line.slug}` } : { name: "Sealed", href: "/sealed" }, ...(set ? [{ name: set.name, href: `/sets/${set.slug}` }] : []), { name }]} />
      <div className="grid gap-8 md:grid-cols-[minmax(0,320px)_1fr]">
        {/* Phones: the name, price and Buy come first; the big image and the
            details follow the prices (RiftCompare's card page, 2026-09-26). */}
        <div className="order-2 flex flex-col gap-4 md:order-1">
          {/* The photo on the site's plate, like every product card: a square reserved before the photo arrives (the bare image was
              laid out as a 400×560 card and jumped to the photo's own shape), white behind a white-backed photo in the dark theme. */}
          {p.image && (
            <div className="plate hidden aspect-square rounded-2xl md:block">
              <img src={imageAt(p.image, "400w")!} alt={p.kind === "sealed" ? name : `${name} ${SITE.gameShort} card`} className="h-full w-full object-contain p-5 mix-blend-multiply" width={400} height={400} />
            </div>
          )}
          <dl className="card-surface grid grid-cols-2 gap-x-3 gap-y-1.5 p-4 text-sm">
            {set && (<><dt className="text-muted">Set</dt><dd><Link className="link" href={`/sets/${set.slug}`}>{set.name}</Link></dd></>)}
            {p.number && (<><dt className="text-muted">Number</dt><dd>{p.number}</dd></>)}
            {p.rarity && (<><dt className="text-muted">Rarity</dt><dd>{rarityHref(p.rarity) ? <Link className="link" href={rarityHref(p.rarity)!}>{p.rarity}</Link> : p.rarity}</dd></>)}
            {p.upc && (<><dt className="text-muted">{gtinLabel(p.upc)} barcode</dt><dd className="tabular-nums">{p.upc}</dd></>)}
            <dt className="text-muted">TCGplayer ID</dt><dd className="tabular-nums">{p.id}</dd>
            {p.sealedType && (<><dt className="text-muted">Type</dt><dd>{sealedHref(p.sealedType) ? <Link className="link" href={sealedHref(p.sealedType)!}>{p.sealedType}</Link> : p.sealedType}</dd></>)}
            {Object.entries(p.attrs).slice(0, 8).map(([k, v]) => { const hubs = attrHref(k, v); return (<Fragment key={k}><dt className="text-muted">{k.replace(/([a-z])([A-Z])/g, "$1 $2")}</dt><dd>{hubs ? hubs.map((l, i) => <Fragment key={l.label}>{i > 0 ? ", " : ""}{l.href ? <Link className="link" href={l.href}>{l.label}</Link> : l.label}</Fragment>) : v}</dd></Fragment>); })}
          </dl>
        </div>
        <div className="order-1 flex min-w-0 flex-col gap-6 md:order-2">
          <header>
            <div className="flex items-start gap-3">
              {p.image && (
                <span className="plate block h-20 w-20 shrink-0 md:hidden">
                  <img src={imageAt(p.image, "200w")!} alt={name} className="h-full w-full object-contain p-1.5 mix-blend-multiply" width={80} height={80} />
                </span>
              )}
              <h1 className="min-w-0 flex-1 font-display text-2xl font-bold tracking-tight md:text-3xl">{name} {p.number && <span className="text-muted">{p.number}</span>} price</h1>
              <ShareButton path={`/card/${p.slug}`} name={`${name}${p.number ? ` ${p.number}` : ""}`} medium={p.kind === "sealed" ? "sealed" : "card"} offers={e.offers} compact className="mt-1" />
            </div>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2">
              {best ? (
                <p><span className="tabular font-display text-3xl font-bold text-ink">{money(totalCents(best))}</span> <span className="text-sm text-muted">cheapest at {sourceNameServer(best)}</span>{ref ? <span className="ml-2 text-sm text-muted">· TCGplayer market {money(ref)}</span> : null}</p>
              ) : ref ? (
                <p><span className="tabular font-display text-3xl font-bold text-ink">{money(ref)}</span> <span className="text-sm text-muted">TCGplayer market</span></p>
              ) : (
                <p className="text-sm text-muted">No TCGplayer market price yet</p>
              )}
              {(e.change7d != null || e.change30d != null) && (
                <p className="text-sm tabular-nums">7d <span className={e.change7d == null ? "text-muted" : e.change7d >= 0 ? "text-up" : "text-down"}>{pct(e.change7d)}</span> · 30d <span className={e.change30d == null ? "text-muted" : e.change30d >= 0 ? "text-up" : "text-down"}>{pct(e.change30d)}</span></p>
              )}
              <p className="text-sm text-muted">{inStock.length ? `${inStock.length} in-stock listing${inStock.length === 1 ? "" : "s"} worldwide` : "No in-stock listings right now"}</p>
            </div>
            <CardTopBuy offers={e.offers} productId={p.id} ebayQuery={`${SITE.ebay.query} ${name} ${p.number ?? ""}`.trim()} checkedAt={m?.updatedAt ?? null} />
            <VaultOwn id={p.id} name={`${name}${p.number ? ` ${p.number}` : ""}`} href={`/card/${p.slug}`} image={p.image ? imageAt(p.image, "200w") : null} prices={lowestByMarket(e.offers)} className="mt-3" />
            {Object.keys(e.tcg).length > 1 && (
              <p className="mt-2 flex flex-wrap gap-2 text-xs">
                {Object.entries(e.tcg).map(([k, v]) => (
                  <span key={k} className="tag">{k}: {money(v.market ?? v.mid ?? v.low)}</span>
                ))}
              </p>
            )}
            {SITE.priceAlerts && <WatchPrice site={SITE.key} productId={p.id} prices={lowestByMarket(e.offers)} />}
            {SITE.priceAlerts && <SeenPrice productId={p.id} prices={lowestByMarket(e.offers)} />}
          </header>
          <section>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className="font-display text-lg font-bold tracking-tight">Compare prices</h2>
              <CheckedAgo at={m?.updatedAt} />
            </div>
            <div className="mb-3"><EbayCallout offers={e.offers} productId={p.id} query={`${SITE.ebay.query} ${name} ${p.number ?? ""}`.trim()} /></div>
<PriceTable offers={e.offers} fx={m?.fx ?? { USD: 1 }} productId={p.id} page="card" amazon={amazon} image={p.image ? imageAt(p.image, "200w") : null} product={`${name}${p.number ? ` ${p.number}` : ""}`} checkedAt={m?.updatedAt ?? null} />
              {options.length > 0 && <SetOption options={options} />}
            {SITE.priceAlerts && <PriceAlert site={SITE.key} productId={p.id} prices={lowestByMarket(e.offers)} />}
          </section>
          {/* The one ad placement on a card page (owner, 2026-11-03): the small eBay + TCGplayer pair. Since 2026-11-10 it sits
              under the store prices, not above them: a visitor sees what they came for first (bounce). */}
          <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_CARD} />
          <section className="card p-4 sm:p-5">
            <h2 className="mb-3 font-display text-lg font-bold tracking-tight">Price history</h2>
            <PriceHistory tcg={series} lows={storeLowsOf(p)} fx={m?.fx} through={historyThrough()} days={365} />
          </section>
          <section className="prose-site max-w-none text-sm">
            <h2>Is {name} worth it?</h2>
            {/* Written from this product's own prices, stock and history (lib/buyer-read.ts, 2026-11-23 SEO quality pass). */}
            {read.map((t, k) => <p key={k}>{t}</p>)}
            <p className="text-muted">Prices from {SITE.stores.length} stores, TCGplayer and eBay are checked every day.</p>
          </section>
        </div>
      </div>
      {related.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-lg font-bold tracking-tight sm:text-xl">More from {set?.name}</h2>
          <TileGrid items={related} />
        </section>
      )}
      {line && typeHub && sameType.length > 0 && (
        <section>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className="font-display text-lg font-bold tracking-tight sm:text-xl">More {typeHub.label.toLowerCase()} from {line.name}</h2>
            <Link className="link -my-2 inline-flex min-h-10 items-center text-sm font-semibold" href={`/games/${line.slug}/${typeHub.slug}`}>All {typeHub.items.length} →</Link>
          </div>
          <ul className="card divide-y divide-line">
            {sameType.map((x) => {
              const r = refCents(x.id);
              return (
                <li key={x.id}>
                  <Link href={`/card/${x.slug}`} className="flex min-h-11 items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-raised">
                    <span className="min-w-0 truncate">{shortName(x.name)}</span>
                    <span className="tabular shrink-0 text-muted">{r ? money(r) : "—"}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <RecentlyViewed skip={p.slug} />
      <RecordView slug={p.slug} name={name} image={p.image ? imageAt(p.image, "200w") : null} type={p.sealedType ?? null} />
      <CardStickyBuyBar offers={e.offers} productId={p.id} />
      {/* Ads sit below the page's own content, never above it (2026-11-19, core-update quality pass). */}
      <InlineAds ads={cardAds({ setId: p.setId, kind: p.kind, exclude: p.id, fill: true, limit: 10 })} search={adSearch(set?.name, set)} page="card" />
    </article>
  );
}
