// The compare landing pages (2026-12-02): one hub page plus one per game, all
// built from the site's own data. Nothing here invents a price or a count.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { COMPARE_PAGES, compareDeals, compareMarketDeals, comparePopular, compareSetRows, compareTotals, compareValuable } from "../src/lib/compare-landing";
import { fitTitle, TITLE_MAX } from "../src/lib/seo-title";

const pageSrc = (slug: string) => readFileSync(`src/app/${slug}/page.tsx`, "utf8");

test("all four compare pages exist, one hub plus one per game", () => {
  assert.equal(COMPARE_PAGES.length, 4);
  for (const p of COMPARE_PAGES) assert.ok(existsSync(`src/app/${p.slug}/page.tsx`), p.slug);
  assert.deepEqual(
    COMPARE_PAGES.map((p) => p.slug),
    ["compare-bandai-card-prices", "compare-union-arena-card-prices", "compare-dragon-ball-fusion-world-card-prices", "compare-digimon-card-prices"],
  );
});

test("each compare page's title fits in 60 characters with the brand", () => {
  const shared = readFileSync("src/components/CompareLanding.tsx", "utf8");
  assert.match(shared, /"FAQPage"/);
  assert.match(shared, /"ItemList"/);
  for (const p of COMPARE_PAGES) {
    const src = pageSrc(p.slug);
    const titleConst = src.match(/const TITLE = "([^"]+)"/)?.[1];
    assert.ok(titleConst, p.slug);
    const m = src.match(/fitTitle\(\[([^\]]+)\]\)/);
    assert.ok(m, p.slug);
    const candidates = [titleConst, ...[...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1])];
    assert.ok(fitTitle(candidates).absolute.length <= TITLE_MAX, `${p.slug}: ${fitTitle(candidates).absolute}`);
    assert.match(src, /faqs=\{\[/);
  }
});

test("each compare page covers real sets and sealed products, with a popular list and a most-valuable list", () => {
  for (const p of COMPARE_PAGES) {
    const line = p.line ? { id: p.line } as never : null;
    const totals = compareTotals(line as never);
    assert.ok(totals.sets > 0 && totals.sealed > 0, `${p.slug}: ${JSON.stringify(totals)}`);
    assert.ok(comparePopular(line as never).length > 0, `${p.slug}: no popular products`);
    assert.ok(compareValuable(line as never).length > 0, `${p.slug}: no most-valuable products`);
    assert.ok(compareSetRows(line as never).length > 0, `${p.slug}: no set rows`);
  }
});

test("deals are real savings under TCGplayer market, market deals are real savings under the middle store", () => {
  for (const p of COMPARE_PAGES) {
    const line = p.line ? { id: p.line } as never : null;
    for (const d of compareDeals(line as never)) assert.ok(d.saving >= 8 && d.saving <= 60, `${p.slug}: ${d.p.name} ${d.saving}%`);
    for (const { deal } of compareMarketDeals(line as never)) assert.ok(deal.saving >= 10 && deal.saving <= 45, `${p.slug}: ${deal.p.name} ${deal.saving}%`);
  }
  const markets = compareMarketDeals(null);
  assert.ok(markets.length >= 5, `expected a deal in at least 5 markets, got ${markets.length}`);
  assert.ok(markets.length <= 6);
});

test("the sitemap lists all four compare pages, and the footer links the hub", () => {
  const sitemap = readFileSync("src/app/sitemap.ts", "utf8");
  for (const p of COMPARE_PAGES) assert.ok(sitemap.includes(`"/${p.slug}"`), p.slug);
  assert.ok(readFileSync("src/components/Footer.tsx", "utf8").includes('"/compare-bandai-card-prices"'));
});
