// The compare landing pages' reads (BandaiCompare's four: the hub plus one per
// game). Pure functions of the site's own data: nothing here invents a price,
// a count or a ranking. A page renders only what these return.
import { byValue, deals, products, productsInSet, refCents, setById, sets, storeDealsIn, type Deal, type StoreDeal } from "@/lib/data";
import { gameView, type GameView } from "@/lib/game-hubs";
import { rankProducts } from "@/lib/home-demand";
import { lineById, LINES } from "@/lib/lines";
import type { GameLine, Market, Product, SetInfo } from "@/lib/site-types";
import { MARKETS } from "@/lib/site-types";

export const COMPARE_PAGES = [
  { slug: "compare-bandai-card-prices", game: "Bandai", line: null as GameLine | null },
  { slug: "compare-union-arena-card-prices", game: "Union Arena", line: "ua" },
  { slug: "compare-dragon-ball-fusion-world-card-prices", game: "Dragon Ball Super Fusion World", line: "fw" },
  { slug: "compare-digimon-card-prices", game: "Digimon Card Game", line: "dg" },
] as const;

/** A game's compare landing page, by its line id. */
export const compareSlugForLine = (lineId: string): string =>
  COMPARE_PAGES.find((p) => p.line === lineId)?.slug ?? "compare-bandai-card-prices";

/** The game's line, or null for the hub (all three games). */
export const compareLine = (lineId: string | null): GameLine | null => (lineId ? lineById(lineId) : null);

/** The sealed products one compare page covers: one game's, or every game's on the hub. */
export function compareSealed(line: GameLine | null): Product[] {
  const all = products().filter((p) => p.kind === "sealed" && p.sealedType !== "Insert");
  if (!line) return all;
  const ids = new Set(sets().filter((s) => s.line === line.id).map((s) => s.id));
  return all.filter((p) => ids.has(p.setId));
}

/** Most likely to earn first (the homepage's own demand ranking), labelled "Popular now", never "most searched". */
export const comparePopular = (line: GameLine | null): Product[] => rankProducts(compareSealed(line)).slice(0, 6);

/** In-stock store offers below TCGplayer market, this page's games only. */
export function compareDeals(line: GameLine | null, limit = 6): Deal[] {
  const all = deals(40);
  if (!line) return all.slice(0, limit);
  return all.filter((d) => setById(d.p.setId)?.line === line.id).slice(0, limit);
}

/** Highest TCGplayer market value in stock, with a photo. */
export const compareValuable = (line: GameLine | null): Product[] =>
  byValue(compareSealed(line).filter((p) => p.image)).slice(0, 6);

/** One row of the by-set table: the set, its sealed count and its booster box's reference price. */
export interface CompareSetRow {
  set: SetInfo;
  sealed: number;
  boxCents: number | null;
}

export function compareSetRows(line: GameLine | null): CompareSetRow[] {
  if (!line) {
    // The hub: each game's newest set first, so no game dominates the table.
    const rows: CompareSetRow[] = [];
    for (const l of LINES) rows.push(...compareSetRows(l).slice(0, 4));
    return rows;
  }
  const v: GameView = gameView(line);
  return v.sets.map((s) => {
    const sealed = productsInSet(s.id).filter((p) => p.kind === "sealed" && p.sealedType !== "Insert");
    const box = sealed.find((p) => p.sealedType === "Booster Box");
    return { set: s, sealed: sealed.length, boxCents: box ? refCents(box.id) : null };
  });
}

/** The cheapest store deal in each market today (this page's games only); a market with no store deal today is left out. */
export function compareMarketDeals(line: GameLine | null): { market: Market; deal: StoreDeal }[] {
  const out: { market: Market; deal: StoreDeal }[] = [];
  for (const m of MARKETS) {
    const found = storeDealsIn(m, 24).find((d) => !line || setById(d.p.setId)?.line === line.id);
    if (found) out.push({ market: m, deal: found });
  }
  return out;
}

/** A game's totals for the intro line: its sets and sealed products. */
export function compareTotals(line: GameLine | null): { sets: number; sealed: number } {
  if (!line) return { sets: LINES.reduce((n, l) => n + gameView(l).sets.length, 0), sealed: compareSealed(null).length };
  const v = gameView(line);
  return { sets: v.sets.length, sealed: v.sealed };
}
