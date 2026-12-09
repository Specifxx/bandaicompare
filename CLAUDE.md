# Working in this repo

**Merged into TCG Prices (owner, 2026-11-26; DECISIONS.md).** bandaicompare.com 301s every page to its twin on
tcgprices.app (`data/redirects/tcgprices.json`, frozen; `next.config.js`, `lib/merged.ts`). This repo now exists for its
daily store import, which TCG Prices reads as the price feed for Union Arena, Fusion World and Digimon, and for the
alert feed RiftCompare reads. Site work goes to `Specifxx/tcgcompare`; here only keep the import and the redirects working.

Read `README.md` first. This is BandaiCompare (Union Arena, Dragon Ball Super Fusion World and the
Digimon Card Game on one site, `SITE.lines`), **sealed only** since 2026-11-08 (owner): booster boxes,
cases, packs and starter decks, no single cards. It runs the **Dex / MTG Compare engine's look** on its
own data layer, as YGO Compare (2026-11-06), Gundam Compare and WargameCompare do. It is NO LONGER a sister
of the Lorcana / Cyberpunk card engine: there is no `engine.json`, no engine-drift check and nothing to
sync. Change this repo on its own; port engine presentation changes by hand (YGO Compare is the closest
model). Game-specific facts still live in `src/site.config.ts` and `src/content/`.

## Sealed only, culled hard (owner, 2026-11-08; DECISIONS.md)

- `SITE.sealedOnly`: the import drops cards after every slug is settled (`keepSlugs` in
  `scripts/import-all.ts` keeps yesterday's slug by product id), and `sealedOnlyCatalog` in `lib/data.ts`
  drops any card or loose single a data file still holds.
- `SITE.catalogFocus` (`lib/import/focus.ts`), after the store pass and before eBay: a booster box, case,
  starter deck, starter deck display or collection keeps a page when any store has it in stock (or lists a
  new set's pre-order); a pack or anything else needs 2 stores in one market; inserts never; Search Console
  demand always stays. About 190 products. A culled product's URL is in `data/public/culled.json` and 301s
  to its set (`lib/culled.ts`); a set with no sealed product 301s to its game hub (`gameHubOfSet`).
- Every single-card URL the site had is in `data/redirects/cards.json` (frozen; never edit, never grow).
  `/card/<slug>` is still the sealed product page; a card slug found there gets a permanent redirect to
  its set, or its game hub (`lib/card-redirects.ts`). `/cards/*`, the card tools, `/list` and the two
  card-table guides 301 from `next.config.js` (`RETIRED`). Never let an old URL 404, and never put a card,
  a card hub or a retired page back in the sitemap (`tests/sealed-only.test.ts`). The ops monitor checks
  one old card URL redirects.

## Deploys are gated — do not add `[deploy]` to commit subjects

**One production build per 12 hours, and production only (owner, 2026-11-02: Vercel spend capped at $5–6 a
day).** `scripts/vercel-ignore-build.sh` skips a `[deploy]` commit within 12 hours of the last production
deployment (it rides the next release); `[urgent]` in the subject shortens that to 8 hours (never less: 2026-11-19, a network ceiling of 57 builds a day), only when the owner says
so. `vercel.json` disables every branch except production (`"**": false`), so no preview is ever built.
Never dispatch a manual release just to ship a merge. DECISIONS.md, 2026-11-02.
**No gap since 2026-12-04 (owner: "get rid of the limit"; "the daily price releases must always ignore the limits"):** the
12-hour and 8-hour gaps are 0 and a price data commit always builds; urgent code releases had kept every site's price release
out on 3 Dec. `[deploy]` in the subject still decides what builds.

Production builds only when the commit SUBJECT carries `[deploy]`
(`scripts/vercel-ignore-build.sh`). **Weekly releases (owner, 2026-11-19):** `refresh-prices.yml` imports daily, but only
MONDAY's (UTC) data commit carries the marker; that is the one build a week. The import still runs daily because TCG Prices reads this data. Never put
`[deploy]` in a subject on your own initiative. "Push to prod" means land on
`main` and ride the next weekly release, unless the owner says it is urgent.
Previews build only with `[preview]` in the subject, when the owner asks.

## No accounts, no database, no email

The site is price comparison only: no sign-in, no Premium, no
email service and no database. Everything it serves is the committed JSON
under `data/` (`src/lib/data.ts`).

**Price alerts are the one exception (owner, 2026-11-02):** the card page's
"Email me when the price drops" form (`PriceAlertForm.tsx`, `SITE.priceAlerts`)
posts to RiftCompare's shared alert service, which keeps the address, emails
and reads this site's static `/alert-feed.json` (`src/lib/alert-feed.ts`) once
a day. This site still stores no address and holds no mail key; never add one.
Keep the feed's price the lowest in-stock store price, never eBay or converted.

## The name

"Bandai" is the company's own trademark; the owner chose the domain anyway
(2026-11-03, after the risk was explained). Keep `SITE.disclaimer` (not
affiliated with, endorsed by or sponsored by Bandai or Bandai Namco) in the
footer, `/about` and `/terms`. Never use Bandai, Bandai Namco, Union Arena,
Dragon Ball or Digimon logos, card art, characters or key art as decoration:
card and product images are TCGplayer's and the stores' own, hotlinked. Never
write copy that reads as official ("the official", "Bandai's store").

## Cost rules (from Rift Compare, where breaking them exhausted Neon projects)

1. Public data stays in committed files under `data/`; don't add a database
   read to any page or route.
2. No `generateStaticParams` that prerenders data-heavy pages at build. Card
   and set pages use an empty list (cached on first visit).
3. No page or route handler revalidates under 21600 seconds (six hours);
   86400 for slow content. A route handler caches through its CDN header.
4. Never write anything private to `data/` — it is public with the source.

## eBay

**0 calls since 2026-12-09 (owner: give the spare eBay calls to MTG Compare).** BandaiCompare shares Cyberpunk Compare's eBay
app (owner, 2026-11-03), now MTG Compare 4,200 and Cyberpunk Compare 600 (MotorCompare paused); this site merged into TCG Prices,
which shows no eBay price. `SITE.ebay.dailyBudget` 0 (was 1,000),
counted in `data/state/ebay-usage.json`, the run at 03:17 UTC (Cyberpunk's is
00:17) so the two never overlap. Sealed only (2026-11-08): the plan is
`planSealedCoverage` in `src/lib/import/ebay.ts` (every kept sealed product except inserts, in the US, UK,
Canada and Australia; US boxes and new sets every 24 h, the rest 48 h, other markets 48/72 h). The
pass is a no-op until `EBAY_CLIENT_ID` / `EBAY_CLIENT_SECRET` (the same values
as cyberpunkcompare's secrets) exist. Never raise the cap or point it at any
other keyset without the owner. Cyberpunk's `/api/ebay/account-deletion` is the
keyset's registered endpoint; this site's stays deployed too.

## Amazon's price on sealed pages (owner, 2026-11-05)

`scripts/amazon-asins.ts` (daily refresh) finds each sealed product's ASIN on each market's own Amazon, kept only when
`matchSealed` lands on that product; `scripts/fetch-amazon-prices.ts` (first in every build) fetches those prices into the
git-ignored `data/amazon-live/`; `lib/amazon-live.ts` gives the card page its Amazon row's link and 24-hour price. Prices
are never committed, never a sort, cheapest, deal, feed or quick view. Credentials `AMAZON_CREATORS_AU_*` (GitHub + Vercel)
serve every store; a store without API access is skipped. `tests/amazon-api.test.ts`; the ops monitor reads the status.

## Matching

`src/lib/import/match.ts`: a wrong match is worse than none. Every card match
needs the number AND the name (or an exact name inside a named set); ties are
no match; foreign-language products are never matched; a store price under a
quarter or over four times TCGplayer's is dropped. **Three numbering schemes in
one index** (`numberStyle: "series"`): Fusion World FB11-084, Digimon BT25-104,
Union Arena REZ-1-053 (the volume is part of the key). **Star rarities**: one
Union Arena number exists as SR, SR*, SR** and SR***; a title that names a
rarity must name the card's own (`rarityMustAgree`, star spellings in
`rarityAliases`). Add a test in `tests/match.test.ts` or
`tests/series-numbers.test.ts` for every new title format.

## The site watches itself

`ops-monitor.yml` runs `scripts/ops-monitor.ts` every three hours; a failing
check fails the run, and GitHub emails the owner. When you add a scheduled job,
external API or anything with a limit, add a check there.

## URL freeze, and no surprise navigation (owner, 2026-11-17; Grok growth report, items 5 and 9)

- **Public URLs are frozen.** No mass path change (renaming a path pattern, moving a folder of pages, a new slug scheme) ships
  without a redirect map that 301s every old URL to its new one, and a test that pins it. An old URL never 404s.
- **Hosts never change.** An agent never flips a site's host or domain. The one change in force is DexCompare's move to
  dexcompare.io (owner); every other host stays as it is.
- **No pop-unders, no `window.open` on load, no cross-host redirects, no interstitials, no ad-network pop scripts.** The only
  automatic navigation is a same-host market choice, and a click never opens anything but what it names.
- **Two sides, one footer link.** The trading-card and wargame sites (tcgprices, Rift, OP, MTG, Dex, Gundam, Lorcana, YGO, Cyberpunk,
  Bandai, Wargame) are one side of the network; Scent, KaeYoung, Motor, Cam, Figure, Sports cards and Compare Empire are the other.
  A site never lists, tiles, searches or links a site on the other side (`sameSide` in `lib/family-network.ts`, the same file in every
  repo). A page carries at most ONE link to another site of ours, in the footer, to `/our-sites` (brand names, one URL each).
  A contextual link from a guide to another game is allowed when it is natural; a block repeated on every page is not.

## Checks

```
npm run typecheck
npm run lint
npm test
```

Record non-obvious decisions in `DECISIONS.md` (newest at the bottom).
