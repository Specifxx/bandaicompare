// Premium members see all ads (owner, 2026-12-02): no ad is hidden, suppressed or replaced for a member, and ad-free is not a
// Premium benefit anywhere. BandaiCompare has no Premium tier and no ad-free flag machinery; this pins that the gutter ads and
// the ad dock never check for a member flag either. It reads sources only, so it runs without React or a database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("premium members see all ads: no ad-free flag, hiding rule or gate anywhere", () => {
  assert.doesNotMatch(src("src/app/globals.css"), /data-adfree/, "no CSS rule hides ads for members");
  for (const p of ["src/components/GutterAds.tsx", "src/components/AdDock.tsx"]) assert.doesNotMatch(src(p), /data-adfree/, `${p} shows its ads to members too`);
});
