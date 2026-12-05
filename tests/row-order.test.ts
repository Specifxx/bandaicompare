import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Owner, 2026-12-05: eBay, TCGplayer and Amazon are ordinary rows at the TOP of the table, on the full page and in the quick
// view, with no Marketplaces block below the stores; the cheapest row still leads its group.
test("the table puts eBay, TCGplayer and Amazon rows above the stores, with no Marketplaces block", () => {
  const s = readFileSync(new URL("../src/components/PriceTable.tsx", import.meta.url), "utf8");
  assert.match(s, /const leadRows = cheapest && shown\.includes\(cheapest\) \? \[cheapest\] : \[\];/);
  assert.doesNotMatch(s, /data-marketplaces/);
  assert.doesNotMatch(s, /Marketplaces <span/);
  const top = s.indexOf("[...leadRows.filter(isMarket), ...marketRows]");
  const amazon = s.indexOf("{amazonRow}");
  const stores = s.indexOf("[...leadRows.filter((o) => !isMarket(o)), ...storeRows]");
  assert.ok(top > 0 && amazon > top && stores > amazon, "paid rows render before the store rows");
  assert.doesNotMatch(s, /const amazonAfter = shown/);
  assert.doesNotMatch(s, /const below = !compact && !maxRows;/);
  assert.doesNotMatch(s, /btn-amazon/);
});
