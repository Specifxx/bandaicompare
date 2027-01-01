# Decisions

Newest at the bottom. The engine's own history (the lean Rift Compare
playbook, eBay planning, matching rules, caching, forum, reports, seasons) is
in the sister repos' DECISIONS.md (`Specifxx/GundamCompare`,
`Specifxx/lorcanacompare`, `Specifxx/ygocompare`, `Specifxx/cyberpunkcompare`);
code comments that cite a DECISIONS heading mean theirs unless it is below.
The engine entries from 2026-11-02 and 2026-11-03 below were copied from
Cyberpunk Compare when this repo was made from it.

## 2026-11-02 — Self-updating price report

The owner wants growth that runs without him ("a more passive, working in the background solution"): no daily Reddit
posts. Links are the passive lever, and outreach needs a page worth linking to. `/price-report` is that page: one URL
for good, rebuilt from the committed data every release (`src/lib/market-report.ts`, pure, tested), so nobody writes
it. It says how often a US store undercuts TCGplayer's market price on cards from $5 and sealed from $10 (USD against
USD, never converted), lists the most valuable sealed products a US store has in stock (cases left out: almost none
are stocked), counts products in stock per market, shows the 30-day movers (7-day until a month of history exists) and
ends with a citation line. `revalidate = 86400`, in the sitemap and footer. The daily outreach task offers it to
writers and creators.

## 2026-11-02 — Black Friday page

`/black-friday` lists today's in-stock US store prices 8–60% under TCGplayer's market price (the same
`deals()` as the homepage and Deal Finder, stores only: eBay and Amazon rows are left out), sealed first, then cards, one row per product. One URL kept
every year so links and rankings carry over; it must be indexed weeks before the day (27 November 2026),
so it ships now. The homepage links it from 1 November to a week after Cyber Monday; the footer and
sitemap always do. Never a "was" price, a countdown, "ends soon" or an invented sale: we only know what a
store asked when we last read it. Dates and the split are pure (`src/lib/black-friday.ts`, tests in
`tests/black-friday.test.ts`). Part of the passive-growth plan (owner, 2026-11-02: no daily Reddit posts).

## 2026-11-02 — Free price widgets

`/embed/card/<slug>` is a live price badge any blog, deck guide or store can put in an `<iframe>`: the cheapest in-stock
store price in the chosen market (`?market=`, US by default; never TCGplayer, eBay, Amazon or a pre-order), else
TCGplayer's market price labelled as such. `/embed` lists the snippet (the iframe plus one plain text link, the only
part search engines credit) and a plain-HTML badge for the stores we compare. The daily outreach offers the widget
instead of asking for a link (owner, 2026-11-02: growth must be passive). The badge is a route handler reading only
`src/lib/data.ts`, noindex, cached a day by its CDN header; a missing slug answers 404 with a 5-minute cache.
RiftCompare has had the same widgets since 2026-09.

## 2026-11-02 — The monitor reports to Empire HQ; only red mails

The owner asked for one Monday email instead of a mail per site (the control tower, approved 2026-11-02). The ops
monitor now writes every result to `ops-status.json`, and its workflow force-pushes it as `status.json`, one orphan
commit, to this repo's public `ops-status` branch (never deployed, `vercel.json`). RiftCompare's ops monitor reads it
every three hours for Empire HQ (riftcompare.com/admin/hq) and the one Monday report, and mails the owner itself if
the file goes quiet for a day (a stopped monitor cannot mail). Only a FAILED check fails the run, which is GitHub's
email to the owner; warnings wait for HQ and Monday. The file carries status and the monitor's own sentences only,
the same as the public Actions log.


## 2026-11-02 — An announced set with written copy gets its pre-order page before any store lists it

`/preorders/<slug>` already built itself for every upcoming set with a sealed product. The gap was the months between
an announcement and the first store listing, when "<set> pre-order" is already searched: Gundam's GD07 Blazing Fist
had copy in `src/content/preorders.ts` but no page. `preorderSets` now takes a `curated` test, and `preorderSetList`
passes "has an entry in `PREORDER_COPY.sets`": such a set has its page while upcoming even with nothing sealed, saying
plainly that no store lists it yet. Promo groups and placeholders have no copy, so they still need a sealed product.
The header strip ("pre-orders are open") still waits for a real listing. Engine change, the same in all four repos.

## 2026-11-02 — Seasonal sale pages

`/boxing-day`, `/january-sales` and `/lunar-new-year` (owner-approved growth plan, 2026-11-02): one URL
each, kept every year like `/black-friday`, built weeks ahead so Google has indexed them before the day.
Dates, the year a page is about (it rolls over a week after the event) and the homepage window are pure
in `src/lib/sale-seasons.ts` (tests in `tests/sale-seasons.test.ts`); Lunar New Year is a published-date
table to 2040 (6 February 2027). The site covers several countries, so no page reads as one country's:
the opening sentence names every market we have stores in, and the page has one section per market,
in that market's own currency, never converted. Each section lists `storeDealsIn(market)`: the cheapest
in-stock store at least 10% (and at most 45%: past that it is likelier a wrong match than a sale) under
the median of three or more stores there, stores only; the US section also keeps the Black Friday
page's under-TCGplayer `deals()`. Never a "was" price, a countdown or an invented sale. The footer and
sitemap always link them; the homepage only from a few weeks before each event to two days after.

## 2026-11-02 — Price alerts through RiftCompare's shared service

The owner chose "Yes, one shared service" for email price alerts on the sister sites. This reverses part of
"No accounts, no database, no email" (2026-10-25): the site still has no accounts, no database and no mail key, but
the card page now has an "Email me when the price drops" form.

- **The form** (`components/PriceAlertForm.tsx`, the same file on every sister site; `PriceAlert.tsx` picks the
  visitor's market) posts `{site, productId, region, email, targetCents}` straight to
  `https://riftcompare.com/api/sister-alerts`. RiftCompare keeps the address (its own Neon project, private tables),
  sends one confirmation email (double opt-in), then checks daily. This site stores nothing and holds no key.
- **The prices** come from this site's own static `/alert-feed.json` (`lib/alert-feed.ts`), built with each deploy
  from the same files the pages read: per product, the lowest in-stock store or TCGplayer offer in each market, in
  that market's currency, never eBay, never converted; plus up to five of the site's own deals (store price under
  TCGplayer market) that another card site's alert email may end with. Served from the CDN (`revalidate` 86400),
  so it costs no function call.
- **Behind `SITE.priceAlerts`** (on for Gundam, Lorcana, YGO and Cyberpunk); the site's `key` must be registered in
  RiftCompare's `lib/sister-alerts/sites.ts`. The privacy page says what the form sends and links to RiftCompare's.
- RiftCompare's `sister-alerts.yml` fails (and its ops monitor reports it) when a site with alerts serves no fresh
  feed, so a broken feed here shows up there.

## Share buttons and shared lists (2026-11-02)

The owner wants word of mouth to drive growth. Every card and sealed page and
the quick view get a Share button (`components/ShareButton.tsx`): the phone's
own share sheet, else the link copied, no pop-up, no reward, no account. The
message names the real price gap in the visitor's market (`priceGap` in
`lib/share.ts`: cheapest and dearest in-stock item price from two different
sellers, never converted). The card page's share image
(`card/[slug]/opengraph-image.tsx`) draws the same gap for the US, the page's
baseline market; it is drawn on first request and kept a day (empty
`generateStaticParams`), so only cards someone shares cost a render.

Best Basket results get "Share this list": `/list?i=<id>*<qty>.<id>…` carries
the list in the URL (nothing stored), and `/list` is one static, noindex shell
that prices it in the visitor's market through `/api/basket`.

Every shared link carries `utm_source=share&utm_medium=<card|sealed|list>`.
The button sends a Vercel `share` event and `ShareArrival` one `share_visit`
event per tab when a shared link brings someone; RiftCompare's growth report
counts both per site. robots.txt allows `/*utm_source=share` (it blocks other
query strings) because X's and Reddit's preview fetchers obey robots.txt.

## Sites that grow each other: the family feed, cluster blocks and short footers (2026-11-02)

Owner, 2026-11-02: "We need each site to help each other grow as a team effort", and the
footer family lists were "a bit convoluted … I'm wondering if it actually helps". Plan:
"Sites that grow each other" in the consolidation doc (https://claude.ai/artifact/QjrWGrfBqH4sKctwdjwptK).

- **Three clusters** (`src/lib/family-network.ts`, the same file in every repo): card games
  (Rift, OP, Dex, MTG, Gundam, Lorcana, YGO, Cyberpunk), hobby (Wargame, Figure, Gunpla on
  Gundam Compare) and tech (Compare Empire, CamCompare). KaeYoung stays out.
- **The family feed.** Each site's own daily data job writes `family-feed.json` (its best real
  deals and pre-orders today, per region) beside the data it already commits, and copies its
  cluster sisters' feeds from raw.githubusercontent.com into `family-cluster.json`. Pages read
  the committed file: no database of another site, no request-time fetch, no new function. A
  feed older than four days, from the wrong site, with a link off its own host or a saving that
  isn't the arithmetic of its two prices is dropped (`validFeed`), so a block shows less, never a guess.
- **One block per page**, on the deals, Black Friday and pre-order pages: one tile per sister with
  its best item in the visitor's region, else the US price in its own currency. Labels never name
  a country. Plain followed links inside a cluster.
- **Footers: one short line.** The sites of our own cluster by name, then one "A Compare Empire
  site" link to https://compareempire.com/network, which lists every site. Why: nothing counts
  footer clicks, footer links get few, and Google gives little weight to sitewide links between
  one owner's look-alike sites (12 sites all cross-linked in every footer is the pattern it can
  read as a link scheme). Cross-traffic should come from the price blocks, which people have a
  reason to click.

## 2026-11-02 — Amazon Associates: following the Operating Agreement's Dos and Don'ts

The owner sent Amazon's own "Operating Agreement: Top Dos and Don'ts" page (2026-11-02: "make sure you
are following these instructions for all amazon affiliates"), and every site was audited against it.
The rules we keep, on every Compare Empire site:

- **Disclosure beside every Amazon link** ("Ad" / "Paid link"), and Amazon's statement "As an Amazon
  Associate I (we) earn from qualifying purchases." in the footer of every page.
- **Amazon's trademark notice** in the footer of every page: "Amazon and the Amazon logo are trademarks
  of Amazon.com, Inc. or its affiliates." No Amazon logo, screenshot, review or Amazon's own colours
  (its orange): the page "Don't use style or color of Amazon site which may cause confusion".
- **Links lead to a specific product** (an ASIN, or a search for that exact product's name), never a
  category or generic search: "All the links or buttons on your site should take customers to specific
  products on Amazon."
- **No Amazon link in a pop-up or layer**: the quick views show none; product pages carry the row.
- **Never Amazon prices in price tracking or alerts** ("Don't track prices or set price alerts"), and no
  Amazon link or trademark in any email, SMS or printed material.
- Every link tagged, rel="sponsored nofollow"; no incentive (cashback, discount) for buying through it.
- Engine: the footer carries the exact statement and trademark line; the quick view API sends no Amazon
  search; the Amazon row's button says "Check price" (not "View deal"); /go answers `no-store`.

## 2026-11-02 — Affiliates: the family's shared EPN campaign and TCGplayer link

Owner, 2026-11-02: Cyberpunk Compare uses the affiliate campaigns we already
have. eBay links carry EPN campaign 5339155912 (every Compare site's, from
RiftCompare's account) and TCGplayer links go through RiftCompare's Impact link
(`src/lib/affiliate.ts`, engine); the `cyberpunk-` prefix in `customid` /
`subId1` splits the earnings. The Impact site-verification meta copied from
YGO Compare is removed (it was YGO's), and the Chrome setup prompt has no
affiliate step. The eBay API keyset stays Cyberpunk's own (2026-11-01); the
affiliate campaign is not an API key.

## 2026-11-02 — Region switcher in the hero, with drawn flags

Owner: "the region switcher must be more prevalent on all sites, on the main home page hero, and have the
flags as well". The homepage hero now has a "Prices for" row of every region (flag + name, code on phones;
`MarketChooser`), the header menu shows the flag and code of the region in use (a native select laid
invisibly over them, so it stays keyboard- and screen-reader-friendly), and the price table's region pills
carry flags.

- **Flags are inline SVG (`src/components/Flag.tsx`), not emoji and not image files.** Windows draws a flag
  emoji as two letters ("US"), and image files would be new requests and hosting. No ids or clip paths, so
  a flag works inside a closed menu and many times on a page. The same file is in every Compare Empire
  repo that has a region switcher; keep the copies identical.
- Wording stays region-neutral: "Prices for", "Choose your region", never one country's spelling or name.

## 2026-11-02 — At most one production build every 12 hours, and no branch but production deploys

**Why.** The owner capped Vercel spend at $5–6 a day across every site. 1 November cost $11.82 (normally
$2–4), and Build CPU was the largest line ($4.26), followed by CDN requests and ISR writes, which every
build multiplies (a deploy empties the page cache, so the next crawl re-renders and re-writes every page).
The `[deploy]` gate itself held; its premise did not: sessions landed 7–14 `[deploy]` commits a day per site
(manual "release now" runs and `[deploy]` in merge subjects), RiftCompare, OP, MTG and DexCompare alike.
Compare Empire's site built on every push to its production branch (84 commits that day) and CamCompare on
every three-hourly price commit, because neither had the gate.

**What.**
- `scripts/vercel-ignore-build.sh` skips a production `[deploy]` commit when the last production
  deployment (`VERCEL_GIT_PREVIOUS_SHA`, set by Vercel in that step) is under 12 hours old; the commit
  rides the next release. `[urgent]` in the SUBJECT overrides it, and only when the owner says a release
  cannot wait. An unset or unreadable last deployment builds (fail open). `tests/deploy-gap.test.ts` pins it,
  and the file is the same in every Compare Empire repo.
- `vercel.json` `git.deploymentEnabled` starts with `"**": false` and enables only the production branch
  (Vercel: when a branch matches several rules, any `true` wins). No preview is built for any branch or pull
  request, `[preview]` included; the older per-branch `false` entries stay for orphan commits' own copies.
- So "push to prod" means land on the production branch; the release reaches visitors within a day.

## 2026-11-03 — Footers link only card sites to card sites; every other site lists no sisters

The owner asked whether linking every Compare Empire site together helps or is a risk for search and for how the
sites look. Verdict: a sitewide footer link between sites one person owns carries little ranking value (Google
discounts it), and a mesh of unrelated sites (camera, appliance and figure sites in a card site's footer) can read
as a link network and looks odd to a reader. The owner said do it.

- `footerSisters()` in `lib/family-network.ts` (same file in every repo) now returns the other card sites for a card
  site and nothing for any other site. Gundam's Gunpla side no longer pulls WargameCompare and FigureCompare into its
  footer; the engine footer's heading is "Other card games".
- WargameCompare, FigureCompare, CamCompare and Compare Empire show no sister list in their footers, only one
  "A Compare Empire site" link to compareempire.com/network (Compare Empire: its own /network), the one page that
  lists every site. KaeYoung still links none.
- Anchors stay the brand name only, and links stay plain followed links: they are honest links between sites with
  one owner, not paid, so no `sponsored`/`nofollow`.
- Kept: the "Other card games" / hobby / tech price blocks on deals, Black Friday and pre-order pages
  (`clusterSisters`). They sit on a few pages, show real prices a reader of that page may want, and are not sitewide.
## 2026-11-03 — The daily Price Duel: a sharing loop, not another push

**Why.** Every growth lever so far (outreach, posts, hubs, widgets, Bluesky) adds a fixed number of
visitors, so traffic grows in a straight line. The share buttons shipped on 2026-11-02 were tapped 14 times
in their first week across all sites and brought 0 visits: nobody shares a price comparison. People share a
score. A daily puzzle that is the same for everyone (the Wordle loop) gives players something to paste into
Discord, group chats and Reddit every day, and each paste is the invitation for the next player.

**What.**
- `/daily`: ten pairs of cards, tap the one worth more at TCGplayer's US market price (`refCents`, never
  converted, never a store price). Puzzle #1 is 2026-11-03 (`DAILY_EPOCH`, never changed: shared results
  carry the number); a new one at midnight UTC.
- No function, no database, no extra build: the page is ISR (a day, like every tool page) and carries the
  next seven days' puzzles; the client picks today's by UTC date. Cards are chosen by a hash of (day, id), so
  a build that adds or drops a card leaves a day's pairs almost unchanged, and a pair's prices are 1.25 to 8
  times apart, so a day's price moves don't flip an answer. Cards under US$1 or over US$2,000 and token sets
  are left out (`src/lib/daily.ts`, `tests/daily.test.ts`).
- The share text is the number, the score, the emoji grid, the streak and the link with
  `utm_source=share&utm_medium=daily`; it names no price, so it spoils nothing. Progress and the streak live
  in localStorage only. Events: `daily_done { score }` and `share { medium: daily }`, read by RiftCompare's
  growth report like every other share.
- Measure: share taps and share visits with medium `daily` in the weekly growth report. Drop it if it brings
  nothing in four weeks.

## 2026-11-03 — The Price Duel as a widget

**Why.** The growth plan's fourth loop: a widget on a creator's or club's page shows our name to their audience,
so it grows with their traffic. Creators want something that changes daily more than a static price badge.

**What.** `/embed/daily` is a script-free HTML widget: today's puzzle number and first pair (art and names,
prices hidden) and one link to `/daily?utm_source=embed&utm_medium=daily`. A route handler reading the date, so
its only cache is the CDN header, held until midnight UTC (`secondsToUtcMidnight`). It reads the same pool as
`/daily` (`src/lib/daily-data.ts`). The snippet is on `/embed` with the iframe and one plain text link.

## 2026-11-03 — The quick view shows the product's own link

**Why.** Owner: "quickview popup should have a link change as well for all sites, instead of using the same link". The
pop-up kept the list page's URL, so a copied or bookmarked link lost the product, and Back left the page instead of
closing the pop-up.

**What.** Opening a quick view pushes the product page's own existing URL (/card/<slug>) with `history.pushState`
(`src/lib/quick-view-url.ts`, the same file on every site). Back closes it and restores the list's URL, Forward reopens it,
closing it (×, Escape, the backdrop) steps back, so the history never fills with pop-ups. "See price history and details"
only hides the pop-up and navigates to the URL already shown, which Next turns into a replace: Back from the product page
goes to the list. The entry copies Next's own history state (`__NA` and the router tree), so the app router passes the
push through and the page under the pop-up never re-renders.

**SEO.** No new URL exists: the link is the canonical product page, which a reload, a share or a crawler gets in full
server HTML. Never a `?view=` or `#` variant (duplicate URLs, extra CDN copies). Pinned by `tests/quick-view-url.test.ts`.
## 2026-11-03 SEO audit: alt text, homepage title brand, ItemLists (engine)

Bill's network SEO audit (homepages only) found empty `alt` on product photos on every engine site and no brand in
Cyberpunk's title ("Cyberpunk TCG Card Prices — Compare 160 Stores": the long game name pushed " | Cyberpunk Compare" past
60 characters, and `fitTitle` then took the bare title). Every product photo, search thumbnail, ad tile and the logo now
has descriptive `alt` (the name). The homepage title ladder tries every candidate WITH the brand before any without, so
Cyberpunk reads "Cyberpunk TCG Card Prices — 160 Stores | Cyberpunk Compare". The homepage lists its shelf and chase cards
as an ItemList and sealed hubs got one like set pages'. Already in place and kept: Product + AggregateOffer on card,
sealed and kit pages, BreadcrumbList on every deep page, Organization/WebSite/FAQPage on the homepage, llms.txt.
hreflang is deliberately absent: the market is picked in the browser on ONE URL per page, so there are no regional
alternates to declare. `tests/seo-audit.test.ts` pins it.

## 2026-11-03 Sealed hero on the homepage (engine option `homeSealedHero`)

Bill: "if sealed products are driving most of our sales on some of our websites then for those websites we must make it
a big part of the home page and attention grab". The growth report for the week to 2026-11-02 says which: YGO Compare
earned A$39.93, A$38.40 of it from `preorders_pinned` eBay (sealed pre-orders); DexCompare and MTG Compare are
sealed-only and already open on sealed; OP Compare's money came from the card quick view and RiftCompare's from cards
and pre-orders together, so neither changes. On YGO the homepage opened with card ad strips and showed sealed fourth.

`SITE.homeSealedHero` (off by default) puts `components/SealedHero.tsx` straight under a shortened title block (on a
phone the header already has search and market, so the hero's paragraph, market chips, search box and button row are
hidden there): the newest booster box as a spotlight with its photo, cheapest store price, a Buy button through `/go`
(`home_sealed_hero`, `home_sealed_preorder`) and a labelled "Ad" eBay line (`home_sealed_hero_ebay`), then six more
boxes and each set on pre-order with its boxes. It replaces the plain sealed shelf. Built by `lib/sealed-hero.ts` from
the same committed data (a few set shards, no new read on any other page), every market's prices sent and the
visitor's picked in the browser like every price island. Store prices only in their own currency; eBay, Amazon and
TCGplayer are never "the cheapest store". A saving is shown only when real: the cheapest store against the middle
in-stock store of that market (3+ stores, 5–45%), or in the US against TCGplayer's market price (3–45%).
`tests/sealed-hero.test.ts` pins it. On for YGO and Cyberpunk (a sealed-first launch); Gundam and Lorcana have no
affiliate sales yet to say either way, so they keep the shelf. Judge it by `home_sealed_*` tags in the growth report.

## Rate us and "What people say", run by RiftCompare (2026-11-03)

Engine change, in all four repos. The owner wanted RiftCompare's rating pop-up on every site, each site's reviews public, and
every written review approved in RiftCompare's admin; star ratings count at once. The site stores nothing: the corner card
(`components/site-reviews/RateCard.tsx`, in the root layout) posts cross-origin to `https://riftcompare.com/api/site-reviews`
(keyed by `SITE.key`, which must be on RiftCompare's list), and the homepage's "What people say" reads the score and approved
reviews from `https://riftcompare.com/api/site-reviews/<key>` in the browser (public JSON, CDN six hours): no function, no data
read, no build step. The card copies RiftCompare's corner card, not its rating drive: never on arrival, after 4 pages and 3
minutes or on return from a store tab, at most three times 14 days apart, always closable; "Rate us" in the footer opens it.
While no ad script is on the page it says "We don't run banner ads, so if this helped, please leave us a review." (owner, same
day). No email asked for, never review markup. RiftCompare's DECISIONS.md, "Every site's reviews, approved in one queue".

## Why one site for three Bandai card games — 2026-11-03

The owner asked for the next site that fits the affiliate setup the family
already has (TCGplayer, eBay, Amazon). TCGplayer pays the most per click, so
another card game on TCGplayer, built on this engine, is the cheapest growth.
Union Arena, Dragon Ball Super Fusion World and the Digimon Card Game are three
games from one publisher with overlapping players; each alone is a thinner site
than Gundam, together they are bigger than most of the family:

| Game | TCGplayer category | Products | Cards US$10+ | Sum of market prices |
| --- | --- | --- | --- | --- |
| Union Arena | 81 | 7,461 | 1,088 | US$192,811 |
| Fusion World | 80 | 4,568 | 942 | US$152,543 |
| Digimon | 63 | 9,805 | 962 | US$88,815 |
| (Gundam, for scale) | 86 | 2,330 | 562 | US$105,222 |

A free store check (2026-11-03, Shopify search over the 1,281 stores the
sister sites know) found 591 that list at least one of the three: US 219,
Canada 131, Europe 99, Australia 70, UK 57, New Zealand 8, Singapore 6. Union
Arena is mostly sold in North America and Singapore; Fusion World and Digimon
everywhere. `research/store-search-2026-11-03.txt` has the list.

Dragon Ball Super Masters (category 27, the older game) is left out: its last
sets are winding down and its numbers overlap Fusion World's starter decks.

## The name: BandaiCompare, with a not-affiliated line — 2026-11-03

The owner chose BandaiCompare (bandaicompare.com) after being told a domain on
a company's own trademark is the easiest kind for that company to claim
(AnimeCardCompare was the recommendation). So, as WargameCompare does for Games
Workshop: `SITE.disclaimer` says plainly in the footer, /about and /terms that
the site is not affiliated with, endorsed by or sponsored by Bandai or Bandai
Namco; no Bandai logo, card art or character is used anywhere (the logo is
three fanned blank cards, the look is pure CSS), and product photos are
TCGplayer's and the stores' own, hotlinked.

## Several games on one engine site: `SITE.lines` — 2026-11-03

The engine was one TCGplayer category per site. `SITE.lines` (off by default)
lists several: the import reads each category into one catalogue and tags each
set with its game (`SetInfo.line`); a set name two games share gets the
game's slug in front. Each game gets a hub at `/games/<slug>` (its sets, booster
boxes and most valuable cards), a homepage tile and a menu link; set pages say
their game and walk to the next set of the same game; eBay searches and
TCGplayer links use the game's own words (`lib/lines.ts`), and ad strips on a
set or game page stay inside that game. Single-game sites are unchanged: every
helper falls back to `SITE.ebay.query` and `SITE.tcgplayerSlug`, and set slugs
are exactly as before.

## Card numbers: NumberStyle "series" — 2026-11-03

Fusion World and Digimon number cards like the other "code" games (FB11-084,
BT25-104; Digimon's TCGplayer number carries the rarity after a space). Union
Arena's are "UE24BT/REZ-1-053": product, series, volume and number, and stores
write "REZ-1-053". "series" keys Union Arena cards on series-volume-number and
the rest as "code" does, so one index holds all three. The volume stays in the
key (a series' second volume is a different set). One Union Arena number exists
as SR, SR*, SR** and SR*** at very different prices, so `rarityMustAgree` is on
with the star spellings as aliases: an "SR***" listing never prices the plain
SR. Tests: `tests/series-numbers.test.ts`.

## Its own eBay app, and Amazon until then — 2026-11-03

Owner rule (2026-11-01): a new site never shares another site's eBay keys. The
eBay pass is a no-op (a green run) until `EBAY_CLIENT_ID` and
`EBAY_CLIENT_SECRET` exist in this repo's secrets; `dailyBudget` 2,500 (half a
5,000-call app) and the import at 03:17 UTC, apart from the other card sites.
Until the keys arrive the site earns through TCGplayer and Amazon.

## A bright, friendly look, light by default — 2026-11-03

The first draft was a dark manga page. The owner asked for "nice and friendly like the Bandai
card games", so `src/content/site.css` is now a warm light page with soft blobs of the three game
colours, rounded type (M PLUS Rounded 1c), rounded white panels, pill buttons with a pressed
shadow and one bright panel per game on the homepage, each with its three most valuable cards
fanned out (TCGplayer's photos, hotlinked). The logo is three cards on a sunny tile. Dark stays one
tap away. The engine gained `SITE.theme.defaultMode` ("light" opens light; a visitor's own pick
still wins) and `pageLight` for the browser bar; both are off on every other site. A multi-game
header leaves out Cards, Movers and Forum so the three games fit one row; the footer still links
them. The owner's card-engine redesign (sidebar, RiftCompare-style homepage) lands on all five
engine repos from its own thread.

## eBay: Cyberpunk Compare's keyset, 2,500 each — 2026-11-03

Reverses the entry above from earlier today. The owner (10:27 UTC) put BandaiCompare on
Cyberpunk Compare's eBay app rather than a new one: a 5,000-call app split 2,500 / 2,500,
BandaiCompare's run at 03:17 UTC against Cyberpunk's 00:17 so the quota day is never hit
twice at once. The rule stands that a site never takes a sister's keys without the owner
saying so; this is the owner saying so. Coverage over depth: `minPriceUsd` 10, every sealed
product, the rest rotated by `planEbayRefresh`. The EPN campaign is the family's one
(5339155912, `customid` prefix `bandai`); Amazon uses the US tag from Vercel and the AU
fallback until the site's own tracking IDs exist.

## Display font: Plus Jakarta Sans, like every engine site — 2026-11-03

The owner called the per-game display fonts "way too tacky" (redesign thread, 2026-11-03), so
the engine sets every site's `displayFont` to Plus Jakarta Sans and BandaiCompare follows; the
rounded M PLUS face from earlier today is gone. The site's own look stays in `src/content/site.css`
(colours, game tiles, pill buttons), which never names a font.

## Dark by default after all — 2026-11-03

The owner (11:17 UTC): "default theme should be dark theme as well", so `defaultMode` is unset and
BandaiCompare opens dark like every engine site; the bright light page stays one tap away and
keeps its own styling in `src/content/site.css`. The engine option stays, off everywhere.

## A tamer palette — 2026-11-03

The owner (21:57 UTC, with a screenshot of the live home page): "the website theme is a bit
annoying and the colours hurt the eye, can we make it more tame?" The first look was a
pink–orange–yellow rainbow (wordmark, header and footer rules, nav links), a sunburst behind
the hero and colour blobs on the page. Now one warm orange (`#e8893a`) carries the brand, the
wordmark fades amber to orange, the rules are thin, the hero is one quiet gradient with no rays
or sparkles, and the three game colours are muted and appear only on the game tiles and hub
headers (`SITE.lines[].color`). The logo uses the same muted set. The Christmas decoration is
the family's (owner, 2026-11-01) and stays. Nothing about URLs, titles, metadata or content
changed. Released with `[deploy] [urgent]` because the owner was looking at the live page.

## A card's headline price is what it sells for; empty tools stay off the rail (2026-11-03)

Visitors to the Reddit launch posts called the site "AI slop". The site itself gave them the reason: the
reference price fell back from TCGplayer's market price to its mid and low, and a product nobody has
sold has only a seller's ask, so a $28,000 ask on a serial-numbered card, a $10,000 "Sukuna (015)
(SR***)" and a $7,000 "Cinderella (015) (PcSR***)" topped the trending row, every "most valuable" list,
the newest set's chase cards, the Price Duel and the set values (418 of 9,611 products had no market
price; 110 of them asked $500 or more). Alongside that, "Today's top deals" were eBay listings 50% under
a $1,488 card (a different or damaged copy, never a deal), and the rail linked six tools of which three
said "not enough history yet" on a one-day-old site.

Now `referenceCents` is TCGplayer's market price only (`tests/reference-price.test.ts`); a product
without one has no headline price, ranks nowhere and says so on its card page. Deals (`deals()`,
`dealRows()`) come from stores only, never an eBay row. Movers, Rising Cards and the monthly report are
left off the rail, the phone row, the footer and the tools hub until a week of history exists
(`historyOn()`, passed from server components into `navGroups`/`phoneNav`). Engine change, synced to the
four sister repos.

## Zero-data card pages are noindex; a schema price is good until tomorrow (2026-11-04)

From the owner's Gemini SEO research (the 20-action plan, 2026-11-04): a programmatic page with nothing of its
own is what Google's scaled-content and soft-404 rules describe. A card page with no TCGplayer market price AND
no store or eBay listing now carries `noindex, follow` (`src/lib/indexing.ts` `cardIndexable`, used by
`/card/[slug]`): still reachable and still passing links, out of the index. Cards of an upcoming set are kept
(no price because the set is not out; reveal-week searches are theirs), pack inserts stay out as before, and
nothing is deleted or moved (owner, 2026-11-03: narrow, never delete). The sitemap rule (`sitemapMinCardCents`)
is unchanged and stricter, so no sitemap URL is noindex. The card page's `AggregateOffer` also carries
`priceValidUntil` = tomorrow, as RiftCompare's does: prices refresh with the daily import. The rest of the
plan was already in place (Product + AggregateOffer, set hubs with set value, `/methodology`, tiered sitemaps
with lastmod, "Prices checked" times, llms.txt, no sister footers) or declined: EV calculators (no verified
pull rates, and we never invent a number), graded-tier pages (no graded data), footprint "isolation" (one
engine on purpose), /de and /ja editions (not yet). `tests/seo-audit.test.ts`.

## 2026-11-04 — No Product markup without an offer

Search Console (owner, 4 Nov) showed gundamcompare.com with 20 invalid Product
snippets, all "Either offers, review, or aggregateRating should be specified":
cards with a TCGplayer reference price (so indexed) but no in-stock US store
listing, for which the card page emitted a Product with `offers` undefined.
Google treats that as an error, not a thin item. The card page now renders the
Product block only when at least one in-stock US offer backs it (engine change,
synced from Gundam Compare); a card with only a reference price has no Product
markup rather than an invalid one. `tests/seo-audit.test.ts` pins it.

## 2026-11-04 — Big-store gap: stores from the per-region research

The owner asked for every big store captured with no gaps, on every site. Research per region named 16 readable TCG
hosts not in `src/content/stores.ts`; `scripts/probe-stores.ts` on a runner read each. Added: **Eclipse Games** (AU, `digimon-tcg-english`) and **Hobbyco** (AU, `dragon-ball-super-card-game` and `digimon`; its wider `dragon-ball` collection is figures and is left out), both sealed. Eclipse TCG (EU) has one Japanese Fusion World box, which the matcher refuses anyway; Magic Traders (EU) has no Bandai collection; the other
candidates (Cura Cards, Games Paradise, Gumnut, Jenes, Card Chasers, Capybara, Card Arena, Games Haven, Jeux Kingdom,
OBO, Leisure Games) have no collection for this game. Site content only: nothing in `engine.json` changed.
Not addable, and why (the same list every card site hit): the biggest US and UK names run platforms with no public feed or a robots.txt that forbids reading — BigCommerce (Star City Games, Game Nerdz, Game Goblins, ToyWiz, Magic Madhouse), CrystalCommerce stores whose robots.txt disallows everything (Three Kings Loot, Carta Magica, Gamekeeper, The Connection, Card Titan, Collector's Cache, Nerd Rage, Pastimes), bot walls that answer 403 or a Cloudflare challenge (Chaos Cards, Big Orbit, Wayland, Firestorm, Mighty Ape AU and NZ, Gamesmen, EB Games, MTG Mate, Imaginaire, Le Valet, Bazaar of Magic, FantasyWelt, Keepseven, Nedgame, Poromagia, Dave & Adam's, Pro-Play, Pokémon Center, Red Hobby) and custom storefronts (Card Kingdom, CoolStuffInc, ABUGames, CoreTCG, Ideal808, Noble Knight, Miniature Market, Play-in, Parkage, Agora Hobby, Hobby Master NZ). A bot wall is never worked around. A BigCommerce reader would unlock the most (Star City Games, Miniature Market, Game Nerdz, Magic Madhouse, Game Goblins) and is the next adapter worth writing.

## 2026-11-04 — HBT Collectables is removed and banned: they asked not to be linked

HBT Collectables (hbtcollectables.com, AU) answered the store outreach email by sending it to their lawyers as
"unauthorised linking" under their site's terms. The owner's call: take them off every site, apologise, send them
no more visitors. Here the store leaves `src/content/stores.ts` (so `decodeOffer` drops any row of theirs an older
data commit still holds) and its rows leave `data/public/` (prices, summary counts, meta) and the research
files. Both hosts are on RiftCompare's `data/store-vetting/banned.json`, so the weekly vetting goes red if any
site lists them again. Not a judgement on the store: it does not want the traffic, so we don't send it. The
change rides the next daily data release.

## 2026-11-04 — List your store: stores come to us

The owner stopped cold email outreach ("not really doing anything") and set the aim: be popular enough that stores
ask us, and encourage the ones that do. Every Compare Empire site now has `/list-your-store` (shared
`ListYourStore.tsx` + the `ListStore` form in `ReportForms.tsx`), linked from the footer, `/contact` and the stores
page: what a store gets (free, no contract, never pays to rank), what we need (a readable shop, own currency,
established), and what happens next (checked within a few days, reply through the store's own contact details).
The request is filed as a `suggest-store` report with `issue: "owner"`; RiftCompare's daily reports triage puts
those first and asks for a reply within two days. No email is asked for (the reports branch is public); no pop-up,
no cold email. RiftCompare and OP Compare keep their `/stores/suggest` page (now the owner pitch) and redirect
`/list-your-store` to it.

## 2026-11-05: Amazon's own price on the sealed pages' Amazon row, from the Creators API

The owner's US Associates account was approved today and he asked for Amazon's API prices as price rows on every site.
In this engine (sealed products only; singles keep no Amazon row), two script-side steps and one reader:

- `scripts/amazon-asins.ts` runs in the daily refresh after the import (`refresh-prices.yml`), in every market with its
  own Amazon and our tag (US, UK, CA, AU, DE for the eurozone; Singapore has none). It searches Amazon for each sealed
  product with an in-stock store offer (most stores first, `AMAZON_SEARCH_BUDGET` a market a day) and keeps a result ONLY
  when the store matcher (`lib/import/match.ts` `matchSealed`) lands on that product: the rule that matches the stores
  matches Amazon, a wrong merge being worse than a missing price. ASINs and misses go in `data/amazon/asins-<MARKET>.json`
  (keyed by product id; ASINs may be stored; a miss is retried after 30 days) and ride the data commit;
  `status-<MARKET>.json` says what the last run did, and the ops monitor reads it ("Amazon ASIN finder": informational
  until access, a warning once a market's finder stops running).
- `scripts/fetch-amazon-prices.ts` runs first in every Vercel build, fetches today's prices for those ASINs (`getItems`,
  ten a call, one a second, `AMAZON_BUILD_CALLS` a market, 30 by default) into the git-ignored `data/amazon-live/`, and
  drops a price under 60% or over 160% of the product's in-stock store median. Prices are never committed: Amazon's
  licence lets a price be kept 24 hours and shown with its time.
- `lib/amazon-live.ts` `amazonCells` upgrades the card page's per-market Amazon searches to the item's own tagged page
  and, while under 24 hours old, its price; `PriceTable` shows it in the Amazon row (still third, under eBay and
  TCGplayer) with "as of <time> <market clock>" and the licence's disclaimer, and the browser hides the price after 24
  hours (`AmazonPrice.tsx`) because the page sits in the CDN for hours. The row stays an ad outside the store order:
  never ranked, never the cheapest, never in deals, movers, alerts, history, the feed, metadata or the quick view
  (`tests/amazon-api.test.ts` pins the reader to the card page and the client to the scripts). Both files are traced into
  the functions (`next.config.js`).

One credential serves every store: `AMAZON_CREATORS_AU_CLIENT_ID` / `_CLIENT_SECRET` / `_VERSION` as GitHub secrets and
Vercel Production variables (the same values on every site; `AMAZON_CREATORS_<MARKET>_*` would override for one store).
Access is per marketplace and opens by itself once that store's account has qualifying sales (about 10 in 30 days); a
refused store is skipped, so the feature costs nothing until then and switches on without a code change. Engine code, landed from
Lorcana Compare the same day.

## 2026-11-06 — Awin: a store that accepts the family pays from the next build, with no step by hand (engine)

**Decision (owner: "check if we are making the most of Awin, and if it's not there, just do it"):** the family's Awin
account (Compare Empire, publisher 3144410) is read each morning by Compare Empire's `scripts/awin-sync.ts`, which
publishes the programmes that accepted us, with their tracked domains, in its public `data/awin/programmes.json`. Each
engine site copies it in its build (`scripts/fetch-awin.ts` → `src/lib/awin-programmes.json`; the committed copy is an
empty list). The `/go` redirect's `tagged()` sends a link to a joined advertiser's own domain through its Awin deep link
(`clickref=<site>-<sub>`); every other store keeps its utm-tagged link. Order and prices never change.

## 2026-11-06 — Store thumbs up and down, one tally shared by every site

**Decision (owner: "a little mini area where you can rate a shop … thumbs up a store or thumbs down a store … across all
the sites you can now see that these stores are trusted"):** every store row carries two tiny thumbs beside the store's
name (`src/components/StoreVote.tsx`, the same file on every Compare Empire site), with counts once a store has votes and
a green "Trusted" mark from 3 thumbs up and 80% of the votes. RiftCompare keeps the votes and serves one public tally
(`riftcompare.com/api/store-votes`, CDN six hours), keyed by the store's host without "www.", so a shop listed on several
sites shares its thumbs; this site stores nothing and fetches the tally in the browser only (no function, no build
step). One vote per browser per store, a few per network, marketplaces (eBay, Amazon, TCGplayer…) get none. Votes never
order prices, hide a store or decide the cheapest. RiftCompare's DECISIONS.md, 2026-11-06, has the rules; change the
component there first and copy it.
## 2026-11-06 — Side rails: eBay left, TCGplayer right, the column a little thinner from 1280px (engine)

**Decision (owner: "I really like what the Dex Compare and MTG Compare engine have, where the actual site is a little
thinner and then you have the two ad banners, one for eBay, one for TCGplayer, on the sides … make sure that everything
else fits and is aligned"):** from 1280px (every regular 16:9 and 16:10 screen) the page column (`max-w-7xl`: the
header's contents, the pre-order strip, `main` and the footer) narrows to `min(80rem, 100% - 320px)` (`globals.css`, "The
side rails"), and `components/SideAds.tsx` fixes a 136px rail 12px outside each side of it, under the header to the
window's foot: real cards and sealed with today's eBay Buy It Now price in the visitor's market down the left (beside the
navigation rail; eBay US where a market has under four tiles), TCGplayer's market price down the right. Ten tiles each,
newest sets' leading products first (`cardAds({ limit: 10 })`, the card ad pair's own selection), scrolling inside the
rail. As the card ad pair, this overrides the 2026-11-03 "only the small pair" ad rule for wide screens only.

- Browser only. The rails mount after hydration, only while the window is 1280px+ and tall enough for one whole tile,
  and only then ask `/api/rails` (CDN-held six hours). Nothing is in the server HTML: no SEO change; CLS 0 because the
  room is CSS and a fixed element takes none. URLs, titles, metadata, h1/h2 and text are unchanged.
- Realigned for the thinner column: the homepage hero band fills the column (rounded) instead of bleeding to the window,
  so nothing runs under a rail; product and kit tile grids show five across from 1280px and six again from 1440px
  (`.tile-grid`). Below 1280px nothing changes.
- Every link is sponsored, through `/go` with its own tag (`side-ebay-rail`, `side-tcg-rail`, `-all`), labelled "Ad".
  `tests/side-ads.test.ts`.

## 2026-11-06 — Buy links open the store's checkout

**Decision (owner: "for all the sites that we can, send them directly to the checkout page, with the item in the
basket"):** an in-stock Shopify store row opens that store's checkout with the priced item in the cart, through
Shopify's cart permalink (`/cart/<variant id>:1`), as RiftCompare (#340) and OP Compare (#99) do. The engine's Shopify
reader has always stored `?variant=<id>` on every offer URL, so no import change is needed: `goHref` adds `c=1` to an
in-stock store row's `/go` link whose URL names a variant, and `/go` → `tagged(…, { checkout: true })` returns the cart
link with the usual referral tags plus `utm_content=checkout`. Awin stores keep their tracked product link (Awin is
asked first); eBay, TCGplayer, Amazon, sold-out rows and non-Shopify stores keep product pages. `buy_click` carries
`link_type`. `lib/checkout-link.ts`, `tests/checkout-link.test.ts`. Engine change: same in all three repos. Revert by
dropping the `c` flag in `goHref`.

## 2026-11-06 — The phone dock: the side rails' ads on screens too narrow for them

Owner: "how can we have those [eBay and TCGplayer side rail ads] on mobile phone … like I have a Z Fold 7 … but also iPhones.
How do we get those ads to show on phones in the best way that doesn't interrupt user experience, but will also potentially
get a couple of clicks."

**Pattern:** below the rails' width, one bar along the foot of the screen (`AdDock.tsx`, fed by the rails' own tiles in
`SideAds.tsx`), the phone buy bar's size and rules: 64px plus the safe area, slides on transform only (CLS 0), never on the
first screen (only after 60% of a screen is scrolled), hidden while any other ad unit, the footer, a dialog, the menu or the
keyboard is in view, never on a page with the buy bar (product pages keep their own units), ✕ for the visit. On a phone it
shows one tile at a time with a View button, eBay and TCGplayer taking turns: the next tile peeks at the edge and swipes, and
each time the dock comes back it shows the next one (nothing animates on its own). From 640px (tablets) both sides at once.
Nothing is in the server HTML and nothing is requested until the visitor scrolls a third of a screen: no SEO change.
Placements `listings-dock` / `tcgplayer-strip-dock` (or the site's equivalents) so its clicks can be read on their own.

**Why this pattern (viewport simulation, Playwright, a local build):** Galaxy Z Fold cover screen (411×960, ~21:9), iPhone SE,
iPhone 16 (393×852), iPhone 16 Pro Max (440×956), iPad (820×1180); home, browse, a guide and a product page, stopping every
half screen. Without the dock an ad unit was in view at 8–20% of stops; with it 75–90% on the home page and guides, ~70% on
browse, 0% on product pages (by design). Never two units in a phone screen because of the dock, layout shift unchanged, the
bar is 7% of the Fold cover screen and 10% of an iPhone SE (Better Ads' "large sticky ad" line is 30%). Rejected: an extra
in-flow strip (the pages already have one unit per screen at most and in-flow ads are what the visitor already scrolls past),
a corner chip that opens a sheet (an overlay, and a tap before any product shows), a ticker under the header (covers the top
of the page, where searchers land). Split halves (eBay | TCGplayer) were tried on phones first: at 375px each title was cut to
a word, so phones show one at a time.

**Measure:** the dock's placements against the strips' in the ~11-10 / ~11-17 checks. If pages per visit drop on phones,
raise DOCK_ARM or drop the dock from that site first.

## 2026-11-06 — A cart list on every site

**Decision (owner: "I really like the cart feature … all of our websites"; built on RiftCompare first, TCGEmpire
#346):** every store price row gets an "Add to cart" button, and the header a cart with its count on every width.
`/cart` (static, noindexed, out of the sitemap) groups the lines by store with ONE "Check out at <store>" button per
store: Shopify's cart permalink `/cart/<variant>:<qty>,…`, which fills that store's cart and opens its checkout. The
list lives in the visitor's browser only (`localStorage` `ce_cart_v1`): no account, no database, no function. The page
re-checks each line's price and stock from the store's own `/products/<handle>.js` in the browser (Shopify serves it
with CORS open) and leaves a sold-out line out. A line is cartable only when the row's own buy link already is a cart
permalink (the single-click checkout links), so Awin and partner stores, and rows whose variant we don't know, stay
"manual" lines on their own tracked links; eBay, Amazon, TCGplayer and Cardmarket are never lines. Shared files, the
same in every site (port fixes by hand): `src/lib/cart-list.ts`, `src/components/cart/*` (`cart-config.ts` is the
one per-site file; styles imported once from the root layout), `tests/cart-list.test.ts`.

## 2026-11-06 — eBay and Amazon rows are full price rows, on top, outlined

**Decision (owner: "eBay prices and Amazon prices should function exactly like a normal store price row. So you can also
add to cart … if it's in stock … it just sits on the very top. And it has a different colored outline"):** the eBay row
is always the first row, with a green outline, and Amazon the second, with an amber one. Both carry everything a store
row has: the stock line, the store thumbs (one tally per eBay / Amazon domain, `ebay.com.au`, `amazon.com`…) and the
cart button. They are "manual" cart lines on their own tagged links (`src/lib/cart-list.ts`), never a Shopify checkout;
an Amazon line's price is dropped from the visitor's list after 24 hours (Amazon's licence), and the cart then says to
see today's price on Amazon. With no Amazon price the row reads "Also check on Amazon", a tagged link. Unchanged: neither
is counted as a store, "Best price", a deal, an alert price or the reference price; TCGplayer and Cardmarket stay
references (no thumbs, no cart line); no Amazon link in a pop-up.
On this engine (Lorcana, Cyberpunk, Bandai) TCGplayer, when pinned, now sits under Amazon: `pinnedOrder` no longer puts
a cheaper TCGplayer row above eBay (it did from 2026-10-27).


## 2026-11-06: one price story on a product page (shopper review)

A shopper review of Cyberpunk Compare found a box page that disagreed with itself. Engine fixes, in all three sites:
the card page's summary sentence names the cheapest in-stock **US** listing (it sorted every currency by its number
and printed "£93.99" on a US page); a lone in-stock listing is tagged "Only listing", never "Best price" (one $1,200
TCGplayer row on an $800 card); a list tile's price is labelled "market" (it is TCGplayer's market price, per the
reference-price rule, while the homepage shelf shows the cheapest store); and the homepage sealed shelf says
"Pre-order at <store>" when its cheapest store is a pre-order of a product already out ($107.95 at Flipside on the
home page, absent from the box page's in-stock table).

## 2026-11-06: The quick view carries the tagged Amazon link (owner)

Since 2026-11-02 the quick view showed no Amazon link (or, on KaeYoung and ScentCompare, an "Amazon" row that opened our
own product page), read as Amazon's ban on links in pop-ups. The owner noticed the quick view sends nobody to Amazon and
chose (2026-11-06) to put the product page's own tagged Amazon link there. Amazon's Participation Requirements, item
(o): "You will not post or serve any Special Links … within any pop-up or pop-under windows, transitional page ads, or
layer ads, except for pop-up windows in conjunction with your Site promoting Products closely associated with the
materials on your Site." A quick view the visitor opens for one product, showing that same product, fits the exception;
the owner accepted the remaining risk. The quick view shows the link only (the item's own page where the ASIN is known,
else the tagged search), never Amazon's price: that stays on the product page under the 24-hour licence. Uninvited
overlays (a phone ad dock, a corner card, an exit pop-up) still never carry Amazon, and an Amazon page is never framed
(item (n)).

## 2026-11-07 — The low-traction cull: cheap cards leave the catalogue, culled URLs 301 to their set

Owner, 2026-11-07: apply Compare Empire's focus cull ("less is more") to every site; cut products with no
traction to lower costs and keep only what people want. Search Console (56 days, exported daily to this
repo's `demand` branch by RiftCompare's sister-demand job) shows card pages under $1 get almost no
impressions and no clicks: nobody compares store prices for a bulk common, and thousands of near-empty
pages are what keep a new domain "Discovered – not indexed".

- `SITE.catalogMinCardCents` (the floor that already existed for BandaiCompare) is now set on every engine
  site: Lorcana $1 (≈3,990 → 1,840 products), Cyberpunk $1 (nothing yet: every set is under 120 days old),
  BandaiCompare $5, up from $1 (≈9,990 → 6,370). Sealed always stays; sets released in the last 120 days
  or upcoming stay whole.
- A card page with a click or 10+ impressions in Search Console stays whatever its price
  (`lib/import/demand.ts`, read from the `demand` branch at import; no branch means the floor alone).
- The import writes `data/public/culled.json` (card slug → set slug); `/card/<culled slug>` 301s to the set
  (`lib/culled.ts`). A card that climbs back over the floor gets its page back at the same URL.
- Price history keeps every card, so a returning card keeps its chart.

(item (n)).

## 2026-11-07 — Meta descriptions fit 120–160 characters

The owner's Search Console and Bing audit (2026-11-07) flagged Lorcana Compare's (the shared engine's) meta descriptions as too short. Every
page's description now passes through `fitDescription` (`src/lib/seo-title.ts`): a description under 120 characters
gains true site-wide sentences it does not already say (store count with TCGplayer and eBay, daily prices in your
currency, cheapest in stock first, free with no account, the site's name), and one over 160 ends at its last full
sentence inside 160, else at a word with an ellipsis. It never adds a fact about the page itself. Titles, URLs and
headings are unchanged. `tests/meta-description.test.ts` pins the window and fails a page whose metadata sets a
description without it. Engine change, so Cyberpunk Compare and BandaiCompare get it byte for byte.
## 2026-11-07 — Black Friday strip and Cyber Monday page (owner: "capture all of the Black Friday SEO")

Black Friday is 27 November 2026 and Cyber Monday 30 November. Three additions, every Compare site:

- **`/cyber-monday`**, its own URL for its own searches ("<game> cyber monday deals"), kept every year like
  `/black-friday`, listing the same real store deals. In the sitemap and footer; the two pages link each other.
- **The holiday strip**: one line under the header on every page, in the server HTML, linking `/black-friday`
  from 1 November to the Saturday after it, then `/cyber-monday` to the day after Cyber Monday, then nothing
  (`saleStrip` in `lib/black-friday.ts`, tested). The same link leads the nav while it shows. A link, never a
  pop-up (pop-up policy: no uninvited interruption on a visit's first page), never a countdown or "ends soon".
- **More on both pages, nothing taken away**: the URL, title and h1 of `/black-friday` are unchanged; below the
  existing rows come each other market's own store deals (its currency, never converted) and four visible
  questions (the dates, whether stores have sales, shipping, how often it updates). No FAQ rich-result markup:
  Google shows those only for government and health sites since 2023, so the text is what ranks.

## 2026-11-07: A case listing must be the case (engine)

An eBay seller wrote to MTG Compare that a 120-pack sleeved case was a six-box case's "best price, 26% below the median"
(mtgcompare #94). The engine audit found the same shape here: an acrylic case for one box, a "Sealed W/ Case" box, a
"Half Case (6 boxes)", an "Open case of 4 … Illumineers Trove" and 48 sleeved packs, each filed as a Booster Box Case.
`wrongCase` (`lib/import/ebay.ts`, inside `listingMatches`, so the next import also purges stored offers without a call)
refuses on any case product: an item in or with a case, a half or open case, sleeved packs unless the product is
sleeved, a case of another product type, and, where `SITE.caseUnits` / `SITE.casePacks` give the count (Lorcana 4 boxes
/ 96 packs, Cyberpunk 6, Bandai Union Arena 16, Fusion World and Digimon 12: the counts sellers and stores state), a
title whose stated counts are none of it. Only stated counts are read; no count configured means no opinion. The
eBay price never sets a deal or the headline price here (TCGplayer market does), so no outlier guard was needed.

## Black Friday indexing push (2026-11-07)

Owner: get every Black Friday page indexed. The sale pages (`/black-friday`, `/cyber-monday` and the other seasonal
pages) were in the sitemap but not in the daily IndexNow list, which sends only the hubs it names: they are named now.
A blog post, `<game>-black-friday-2026`, lists the newest sets' sealed product with today's prices (`{{sealed:SETID}}`
tokens, so the "prices to beat" stay live) and five checks for a real deal, and links to both pages; the pages link
back to every post whose title or keywords say Black Friday or Cyber Monday (`postsAbout`). No FAQ schema, no
countdown, no "was" price.

## 2026-11-08 — One Our sites page instead of footer cross-links

From the owner's Search Console audit of DexCompare: its only links from other sites were ~9,000 site-wide footer
links from our own sites, all to its home page, with the brand or a keyword as the anchor. They pass no authority,
and a network of same-owner sites linking each other from every page is the pattern Google's link-spam policy warns
about. CamCompare indexes well with more of them, so they are not what holds a site back, but they buy nothing.
DexCompare's footer went first (CompareEmpire #153); every other site now does the same: the footer links one
internal page, `/our-sites`, and that page links each other family site once, by its plain name, from
`FAMILY_SITES` (`lib/family-network.ts`, unchanged; `footerSisters` stays for the shared test). Every other footer
link, page URL and title is unchanged. Cross-traffic still comes from the price blocks on the deals and pre-order pages.

## 2026-11-08 — The store focus: keep what stores sell (BandaiCompare)

Owner: "we might need to cull bandaicompare a bit since it's a bit large". After the $5 floor (2026-11-07) the
catalogue still held 6,368 products, and 3,142 of its 5,558 cards and 607 of its 810 sealed products were in stock at
no store: pages with nothing to compare. Search Console has almost nothing yet (the site is five days old; no card
page has a click or ten impressions), so demand can't be the test; the stores are.

`SITE.catalogFocus` (`lib/import/focus.ts`, engine option, off unless set) runs after the store pass, on the whole
catalogue's matches, and keeps a card in stock at 2 stores in one market, or worth $20 with any store listing it, or
$50 outright (the chase cards people search for whoever sells them); sealed in stock at any store, listed by 2, from a
set out in the last 120 days or not out yet, or a priced booster box or case. Search demand always stays. A product
the last focused import kept stays while 2 stores in one market still list it, so one store's stock doesn't flap a
page between 200 and 301. It runs before eBay, so the shared Cyberpunk keyset's 2,500 calls (unchanged) go only to
products that keep a page. On the 2026-11-07 data: 6,368 → ~2,600 products (2,266 cards, 328 sealed), 200 of 246 sets
keep a page. A culled product 301s to its set (`culled.json`, now for every culled product); a released set left
empty 301s to its game hub. Slugs are settled before any cull, so kept URLs never change. To widen or narrow, change
the three numbers, never a page.

## 2026-11-08 — Christmas is one quiet line, not a costume

Owner: "some of the christmas themes on our websites are a bit too much - the theme must match the domain". The
2026-11-01 Christmas look (falling snow, a strand of lights, trees, presents, candy canes, stockings, a Santa hat on the
logo, candy-cane stripes and seasonal palette swaps) is gone, with its art in `public/xmas/`. The season keeps at most ONE
touch, drawn in the site's own colours: the gifts line in the hero (`ChristmasGifts`, `.xmas-pill`), a plain pill that inherits the hero's text colour, with no gift icon or red glow. (wording still `SITE.christmas`). It still starts and ends by itself (`lib/season.ts`, 1 November to
Boxing Day), and the tests pin that nothing else comes back. Black Friday and Cyber Monday (strip, pages, nav) are
unchanged. The same rule went to every sister site: the site's own identity first.

## 2026-11-08 — Sealed only, on the Dex / MTG Compare engine's look (BandaiCompare)

**Asked (owner, 2026-11-08):** "cull it way more … we should not have cards at all. It should be using the dex compare
engine … only sealed products … completely change BandaiCompare and deploy urgently."

**Done**, following YGO Compare's 2026-11-06 port (its entry is the model; this site took its engine files whole):

- **The look:** the Dex / MTG Compare engine's presentation as YGO Compare runs it today (header and Browse menu,
  `<dialog>` phone menu, sidebar, tiles, quick view, eBay + TCGplayer banner and side rails, the full-width hero with
  two featured products, cart list). BandaiCompare's own colours stay as tokens in `app/globals.css`: the warm orange
  of the 2026-11-03 tamed look, a cool blue for highlights and a deep navy at night (dark by default). `content/site.css`
  keeps only the game colours on the game tiles and hub headers. Product, set, game, sealed-type and pre-order pages
  are one CDN copy a day (`CDN_PAGES`), never ISR.
- **Leaves the card-engine family:** `engine.json` and the sync/drift scripts are gone; Lorcana and Cyberpunk are the
  card engine now. Port engine changes by hand.
- **Sealed only:** `SITE.sealedOnly`, exactly as YGO Compare. The three games, the `/games` hubs and multi-game
  matching stay; the game hubs now show booster boxes, starter decks and each set's sealed count and box price.
- **Culled hard (`SITE.catalogFocus`, `lib/import/focus.ts`, rewritten for sealed):** a booster box, case, starter
  deck, starter deck display or collection keeps a page when any store has it in stock (or lists a new set's
  pre-order); a pack, prerelease pack or anything else needs 2 stores in one market; inserts and loose singles
  never; Search Console demand always stays. Hysteresis keys on `meta.sealedFocused` (not the card-era `focused`) so
  the first sealed run starts from today's stock. On the 2026-11-08 data: ~6,370 products (810 sealed) → ~190
  (80 booster boxes, 21 cases, 36 starter decks, 48 packs), ~120 set pages. The eight singles-only stores are removed.
- **URLs:** every card URL (the 5,558 in the catalogue and the ~15,500 the earlier culls had redirected, 21,058 in
  all) is frozen in `data/redirects/cards.json` and 301s to its set, or its game hub when the set has no sealed
  product left. Culled sealed URLs 301 the same way through `culled.json`. `/cards/*`, `/list`, the card tools and
  the two card-table guides (most expensive Union Arena cards, the three price curves) 301 from `next.config.js`.
  The rarity and card-number guides stay as text, their card tables and card-page claims rewritten for sealed.
- **Sitemap:** ~350 URLs (home, game hubs, sealed hubs, ~120 sets, ~190 products, pre-orders, guides).
- **eBay:** `planSealedCoverage` spends Bandai's 2,500 of the Cyberpunk keyset on the kept sealed products in the
  US, UK, Canada and Australia. Cap unchanged.
- **Not ported from the card engine:** `fitDescription` (the 2026-11-07 meta description length pass), because
  YGO Compare's engine never had it; descriptions here were rewritten by hand for sealed.

**Release:** the owner asked for an urgent deploy: after merge, *Refresh prices* runs the sealed import, then one
`[deploy] [urgent]` release. Reindex: sitemap resubmitted in Search Console and Bing, IndexNow after the release.

## 2026-11-08 — The card share image is text only (Vercel cost cap)

Vercel's billing (owner's team, 2026-11-08) showed ISR writes as the biggest line on the team after Compare Empire's
CPU, and Observability put ~90% of this engine family's ISR write units on one route: `/card/[slug]/opengraph-image`.
Each image carried the card's art and came out at ~580 KB, and Vercel bills every cached copy by the 8 KB write unit
(~72 units per image, written again each day and after every deploy as crawlers fetch `og:image`). The image keeps
everything that makes it worth sharing (name, set and number, the US price gap or TCGplayer market) and drops the art:
flat colour and text render at ~49 KB, about a twelfth. `tests/share.test.ts` fails if `<img>` or `imageAt` comes back.
The page itself still shows the art; only the link thumbnail lost it.

## 2026-11-08 — The alert form asks, unticked, for a weekly price drops email

Owner, on the 2026-11-08 competitor scan: "implement all of this" (gap #5, a weekly email of the biggest price drops).
The shared `PriceAlertForm.tsx` (byte-identical on every sister site) gains one UNTICKED box, "Also email me this site's
biggest price drops once a week", sent as `weekly` beside the alert. RiftCompare's alert service does the rest
(TCGEmpire DECISIONS.md, "A weekly biggest-drops email for the sister sites"): it rides the same double opt-in, builds
one edition a week from this site's own `/alert-feed.json`, links only to this site's pages (no eBay or Amazon), and
every email has a one-click stop. This site still stores no address and holds no mail key, and nothing new pops up.

## 2026-11-08 — Store badges, free price data and My collection (competitor scan)

The owner approved the competitor scan's ideas (Collectr and PriceCharting keep people coming back with "what is my
collection worth"; Scryfall grew on free data credited with a link; price sites earn links from the stores they list).
- **Store badge.** `/list-your-store` ends with "Already listed? Add our badge": the site's plain-HTML "prices compared on"
  badge (an ordinary link: no iframe, script, image or tracking) and its code to copy. `ListYourStore.tsx` takes it as the
  optional `badge` prop and stays the same file in every site. Stores see it when they come to us; nobody is emailed about it
  (cold outreach stays stopped).
- **Free price data.** `/prices.json` (`lib/price-api.ts`): every product's cheapest in-stock price per market, in that
  market's currency, with an absolute link to its comparison; never eBay, never converted. Free for any use with a visible
  link back (the licence and an attribution snippet are in the file and on the widgets page). Built from the same numbers as
  `/alert-feed.json` and served as a static file: no function runs for it and only a release changes it. Open CORS.
- **My collection.** "I own this" on the card page (`VaultOwn`, in the visitor's market like the rest of the page) (`components/vault`, `lib/vault.ts`, the same files in every site)
  keeps a list in the browser only (`ce_vault_v1`: no account, no database, nothing sent to us). `/collection` (a static,
  noindex shell) values it from `/prices.json` in the market each item was added in, one total per market (never converted):
  worth today, the change since the items were added, the change since the last look (one total per market and day in
  `ce_vault_days_v1`), and a share line with the real totals (`utm_medium=collection`). Values are the price to buy it again
  at a store, and the page says so. Linked from the footer.

## 2026-11-08 — "Is this a good price?": paste a store link

Owner, 2026-11-08 (the competitor scan's gap #7, "implement all of this"), ported from MTG Compare (mtgcompare #106): a visitor
pastes a store's product link at `/tools/is-this-a-good-price` (`components/LinkChecker.tsx`, `lib/link-check.ts`)
and sees whether it is a good price.

- The browser asks `/api/check/<host>` for that store's listings: our own stored rows, only for a store in `SITE.stores`
  (anything else is a 404), force-dynamic and kept by the CDN for a day, never ISR, built from the committed price files (every shard read once per instance). It never fetches the pasted
  page. Each listed product comes with its cheapest and median in-stock STORE price in the store's market (eBay and TCGplayer never count).
- A link is keyed by host and path (`linkPath`: a Shopify product is `/products/<handle>` from any collection or market prefix); two
  products under one path need the `?variant=` to tell them apart, or there is no answer (a wrong product is worse than none).
- Verdict (`priceVerdict`): within 1% of the cheapest in stock is the best price; under the median fair; within 3% of it typical;
  above it "you can pay less", with the saving. A listing that was out of stock says so instead. eBay, Amazon, marketplaces, stores
  we don't read and unmatched pages fall back to a search from the link's words, each linking to its price table.
- Pasting a link into the header search opens the checker (`#link=` in the fragment, so the CDN keeps one copy of the page).


## 2026-11-08 — Foreign products found by their handle, and a title naming another set's code

Gundam Compare had a store's Japanese Stardust Trails box ("...-gd06-jpn", S$70) on the English box's page:
`isForeign` knew "jp" and "japanese" but not "JPN", and many stores say the language only in the URL handle. The same
matcher runs here, so the fix is ported (Gundam Compare DECISIONS.md, 2026-11-08).

- `isForeign` (`lib/import/match.ts`) also refuses JPN, JAP, CHN, KOR, Thai, Indonesian, "(kr)" and Japanese, Chinese or
  Korean script; the importer checks the listing's URL handle for the same words (`handleOf`). The handle is read for the
  language only, never the set: stores duplicate a listing and retitle it, leaving the old set in the handle.
- A sealed title that names a release code (letters + two digits the catalogue knows: "[GD05]", "FB-10", "MP23") must
  name the product's own set, or a set whose name the product's set carries. A store's typo loses a row rather than a
  guess putting it on the wrong page.
- bandaicompare: replaying the stored rows, 55 Japanese boxes, packs and cases (Universe TCG's "...-japanese" handles) stop matching.


## 2026-11-09 — Navigation by game first, then product type and set (owner: "if you only care about soccer you don't care about basketball")

Three games share this site, and the header offered Sealed, Sets and Pre-orders across all of them: a Fusion World player opening
`/sealed/booster-box` met Union Arena and Digimon boxes too. Audit: `/mnt/project-files/nav-audit/bandai.json`.

- Each game is a header item with a dropdown (`lib/shop-nav.ts`, `HeaderNav.tsx`: CSS-only, plain links in the server HTML): its
  product types and its newest sets. "All sealed" keeps the cross-game types and the pre-orders; "Browse" became "More". The sidebar and
  phone menu lead with one group per game, then "All games, by type".
- New hub `/games/<game>/<type>` (`lib/game-hubs.ts` `gameTypeHubs`): one game's booster boxes, starter decks and so on, built from the
  sets the game already owns, so it can never hold another game's product. It exists for any type the game has; under
  `GAME_TYPE_MIN` (3) products it is noindex, out of the sitemap and out of the menus. `/games/<game>` and `/sealed/<type>` link to
  it ("Union Arena only"). Breadcrumb is Games > game > type. `/games/:slug/:type` has its CDN rule.
- The header search says "Search sealed or set code…" and finds a product by its set code.
- Not done: the sidebar does not fold the other two games while one is open (it is server-light and stateless), and /sets stays one
  page grouped by game. Existing URLs, titles, canonicals and JSON-LD unchanged; the footer's single /our-sites link stays.

## 2026-11-09: one mega-menu component for the header dropdowns (owner)

- Bill: navigation like the best modern sites, one shared pattern across the Dex / MTG engine family. `components/NavMenu.tsx` (the same
  file in DexCompare, MTG, Gundam, Wargame, YGO and Bandai; keep them identical) wraps every header dropdown: the panel is always in the
  server's HTML as plain links (closed it is only `invisible`, so crawlers read it and keyboards skip it), it opens on hover with intent
  (90 ms in, 200 ms grace out), a chevron button toggles it for touch and click, focus into the item opens it, ArrowDown/Up/Home/End move
  through the links, Escape closes and returns focus, focus leaving or a press outside closes it, one menu open at a time, a navigation
  closes it (`aria-expanded`, `aria-controls`, `aria-haspopup`). The label stays a real link.
- New: a Deals dropdown at xl (the "Deals & stock" group; "More" keeps the group too, since the row has no room for Deals below xl).
  The game dropdowns and All sealed existed. The market picker already switches in place.
- No URL, title, canonical, h1 or JSON-LD changed; no read or page added; the phone menu and the sidebar are unchanged.
- Not done: removing the side panel (the menus do not yet cover its deep groups, and it carries the current-section state for the
  deep levels; revisit once the menus have been in use), a phone bottom sheet (the `<dialog>` menu stays), and the side rails and
  footer links, which are the owner's own decisions. Deals is a hover menu: nothing is added to the deploy cadence.

## 2026-11-10: Cost cut checked, and a plainer, more explorable layout (owner: "cut it down", deploy urgently)

Vercel billing for the bandaicompare project (team billing export, USD): 3 Nov $0.78, 4 Nov $1.39, 5 Nov $1.27, 6 Nov $3.71,
7 Nov $3.40, 8 Nov $0.09, 9 Nov $0.10. ISR writes were the bill (682,760 writes, $2.73 on 7 Nov) and fell to 704 writes on 9 Nov
after sealed only (#41) and the text-only share image (#42): about $3 a month now. What is left is ~2,200 function calls per 12
hours on `/card/[slug]`, almost all crawlers following the frozen single-card redirects (each cached a day by the CDN); that
fades as search engines drop the old URLs and is not worth a rewrite. Builds take 4 CPU minutes ($0). The import runs in GitHub
Actions on a public repository (free), and eBay and Amazon calls cost nothing, so no store or API pass was cut.

The redesign is functional, not visual: the homepage drops the animated hero background and the illustrated game panels for one
plain row per game with links to its type hubs, shows the visitor's recently viewed products first ("Pick up where you left
off", localStorage only, drawn in the browser so pages stay one CDN copy), and puts the eBay/TCGplayer banner after the deals;
the product page shows the store prices before the small ad pair and adds "More <type> from <game>" (the same product type from
the game's other sets) and recently viewed. URLs, titles, descriptions and the h1s are unchanged.

## 2026-11-10: eBay budget 2,500 to 1,000; the Cyberpunk keyset now carries MotorCompare too (owner)

The eBay review (`/mnt/project-files/strategy/ebay-api-distribution-2026-11-10.html`) measured this site at 764 calls a day
since it went sealed only (191 products in four markets, every pair searched daily), against a 2,500 budget. The keyset
used 1,124 of its 5,000 a day. MotorCompare, starved at 600 on Compare Empire's full keyset, moves here. The owner approved
the split: MotorCompare 3,300, BandaiCompare 1,000, Cyberpunk Compare 600 (4,900, 100 spare). 1,000 leaves room for about
59 more sealed products before the plan has to rotate. Raise it only with the owner, and only by taking the same amount
from one of the other two.

## 2026-11-12: the front page features the pricier items (owner)

**Ask.** Bill: promote the more expensive items, so a sale earns more commission; the cheap ones should not be advertised on the
front page. For the TCG sites that means sealed: booster boxes and the like.

**What.** `SITE.featureMinCents` = 3000 ($30). The home page's sealed shelf (`featuredSealed`), today's top deals (`deals()`: the
reference price must clear it, not just 500), the pre-order boxes in the shelf's tabs and the newest set's grid carry only products at or
above it (TCGplayer market; `worthFeaturing` in `lib/data.ts`). Cheaper products keep their page, their set and hub listings, search,
alerts and the sitemap; only the front page's selection changed, so URLs, titles, metadata and JSON-LD structure are as before.
Starter Deck Display joins the shelf's fill types. A pre-order with no TCGplayer price yet is still shown. Store rows within a
product are still sorted by price, never by commission; the reference price is TCGplayer's market and eBay is never a deal.


**Why this floor.** From the day's data (TCGplayer market, sealed): booster packs median $5.00, starter decks $13.64, starter-deck displays $45.21, booster boxes $300 to $1,600. The floor keeps the real
earners and drops packs and the cheapest decks. Revisit with the click-to-sale numbers (which placements earn) in the Monday report.


## 2026-11-12: a tasteful festive layer on the Christmas season (owner)

Bill asked on 2026-11-08 to strip the over-the-top Christmas theme ("the theme must match the domain"), and on 2026-11-12 asked for it to be
more festive again. We chose tasteful accents, not a return of the costume.

**What.** Behind the existing season window (`data-season="christmas"`, 1 November to Boxing Day, the visitor's date, `?season=` preview) and
ONE off switch, `CHRISTMAS_FESTIVE_LAYER` in `src/lib/season.ts` (it sets `data-festive` on `<html>` and gates the card's markup): (1) a one-line
"Christmas gift guide" card on the home page, an inline SVG gift in `currentColor`, linking the existing `/black-friday` deals page (the site has no gift guide post), in the site's own surface and
text colours with a cranberry 3px left border and a pine icon; it is a link in the server HTML, not a heading, so every title, meta, h1 and h2 is
unchanged; (2) a 3px two-tone hairline (cranberry then pine, flat, no stripes) at the very top of the page, drawn by `body::before` from CSS
alone, with lighter tones in the dark theme for contrast; (3) the same two colour tokens (`--xmas-red`, `--xmas-pine`) on the gifts pill's border and the
Black Friday strip's bottom border, no new elements. There is no gift page here, so the card links the Black Friday page.

**Still gone, and pinned.** No snow, lights, Santa hats, candy-cane stripes, palette swap, sparkles, animation, image, webfont, extra request,
pop-up, floating rail or layout shift; no client JavaScript. The test pins both the new pieces and the absence of `@keyframes`, snow, flake,
canvas and repeating gradients in the Christmas CSS.

**Taking it off.** Set `CHRISTMAS_FESTIVE_LAYER = false` after New Year, or let the window end on 26 December: the card, the hairline and the
accents all go together. Without the layer the quiet gifts pill of 8 November (linking /sealed) is what remains.


## 2026-11-12: the festive layer is released urgently (owner)

The owner said to deploy the festive layer urgently once every site had it, so this merge carries `[deploy] [urgent]` in its subject: one production build now, instead of waiting for the next release. No other change.

## 2026-11-12 — Amazon strip beside eBay and TCGplayer on the product page (owner)

The owner said most of his own spending is on Amazon and asked for Amazon links as visible as eBay's and TCGplayer's. The pinned Amazon price-table
row already existed (2026-11-06); what eBay and TCGplayer had and Amazon lacked was the photo strip. `CompactCardAds` now draws a third row, "amazon",
on the product page only, for US visitors, from products with a real ASIN in `data/amazon/asins-US.json` (`cardAds({ amazon: true })`), at least three
tiles. Tiles carry NO price ("View"): Amazon's licence. The link is the item's own tagged `/dp/` page, rel sponsored, through /go (`source=amazon`),
with the disclosure and Associate line. Plain text word, no Amazon logo or orange. Never in the quick view or the rails or the dock (the quick view
and rails call `cardAds` without the flag; `tests/card-ads.test.ts` pins it). Markets other than the US have no ASIN data yet, so they see no strip.

**Right side rail (owner, 2026-11-12: "just go ahead").** On a wide screen the right-hand rail shows the same Amazon tiles (no price, "View", tagged
/dp/ links, "Ad · Amazon Associate", plain "amazon" word) to US visitors when at least two products have an ASIN; every other visitor, and a site
without ASINs, keeps the TCGplayer rail. The phone dock never carries Amazon. The "All" link goes to the first tile's own page, never a category search.

## 2026-11-12 — Amazon only where Amazon carries the product (owner)

The owner: no Amazon links where Amazon doesn't sell the item (RiftCompare first). `amazonCarries` (lib/amazon-live.ts) gates the sealed page's and the quick
view's Amazon row: a real amazon.com ASIN, or else a mainstream retail type (booster box and pack, sleeved pack, starter, structure or other deck, tin,
collection, Illumineer's Trove). Cases, prerelease kits, displays, inserts and "Other" get no Amazon row.

## 2026-11-12 — A calmer price table (owner left the design to us; DexCompare's rule)

The owner found DexCompare's quick view too busy ("all the colored rows … a bit much") and left the redesign to us (CompareEmpire #196). The same
rows are here, so the same rule: a price table has ONE filled button, the best price's. The pinned rows' outlines of 2026-11-06 and 11-07 (eBay
green, Amazon amber, Fetch violet, the cheapest sky blue) are gone (`PIN_OUTLINE` keeps its keys and draws nothing); eBay's blue, Amazon's and
Fetch's filled buttons are the other rows' neutral button; the quick view's "See price history and details" is a ghost button. The cheapest row
keeps its tint and "Best price" badge. Rows keep their order, "Ad" / "Marketplace" tags and links; no URL, title, heading or text changed.
Measure outbound clicks per placement on 19 Nov against the week before.

## 2026-11-12: Only eBay and TCGplayer are paid placements

Owner: "we just want eBay and TCGplayer as the paid links at the top. That is why our revenue is declining." The Amazon row now
draws only with a real Creators API price (no "Also check on Amazon" search row), the Amazon side rail and photo strip added earlier
today are removed (the right rail is TCGplayer again), Fetch TCG (AU) is an ordinary store row ranked by price (no pin, no Ad or
Marketplace tag), and the pinned eBay and TCGplayer buttons are filled so they stand out. `tests/paid-rows.test.ts` pins it.

## 2026-11-13: urgent release

Owner asked for every site to be released now: the unpriced-Amazon fix, Fetch as an ordinary store row and the blue TCGplayer button had been merged without a deploy marker. One build, via this commit's subject.

## 2026-11-13: the side rails are off; the ads are the strips inside the page

Owner: visitors looked down, the side banners "don't look as good" and spoil the site's look, so the eBay and TCGplayer (or Amazon) rails come off every site and the page column gets the side space back. The ads that stay are the horizontal strips inside the page and, on small screens, the phone dock (after a scroll, never on a product page). The rail code stays behind one constant (`SIDE_RAILS = false` in the rail component, or `SITE.sideRails` on MotorCompare): nothing is rendered or fetched while it is false, and the CSS that narrowed the column for them is gone. Measured before the change (Vercel Web Analytics, unique visitors, Oct 30 to Nov 5 against Nov 6 to Nov 12, the rails having shipped Nov 6): DexCompare 4,200 to 4,972 with bounce 57% to 43%; RiftCompare 3,399 to 3,179 (its fall was Oct 29, a week before the rails); OP Compare 1,123 to 1,016. The measure to watch next is clicks per placement for the strips, not visitors. Never re-add rails, a floating banner or a gutter ad without the owner.
## 2026-11-13: Bots get the shop link untagged

A crawler that ignores robots.txt opened about 10,000 TCGplayer buy links on YGO, Gundam, Lorcana and Cyberpunk
Compare over 11–13 Nov (one or two per product, 8,183 sub-IDs, no sales), tripling the clicks Impact counted for us.
That costs no commission, but a flood of clicks that never buy is what gets a partner account reviewed. `/go` now
asks `looksLikeBot` (`src/lib/bot-click.ts`): no User-Agent, a crawler's or script's User-Agent, no Accept-Language
or no Sec-Fetch-Mode (every current browser sends it on a navigation) means a bot. A bot is still redirected to the
shop, just without our tracking, so no person is ever refused a link; at worst a very old browser goes untagged.
The rules may only mark more obvious bots, each with a test in `tests/bot-click.test.ts`.

## 2026-11-13: one native horizontal ad block inside the page, in place of the side rails and the strips

Owner: with the side rails off, replace them with ONE bigger, subtler horizontal ad that sits in the page content and looks like the
site: the site's own card, border and surface tokens, a small muted "Ad" pill, no loud colours, nothing floating, no side space.
`components/InlineAds.tsx` (picked by `lib/inline-ads.ts`) is that block: a full-column-width card of up to six larger tiles (172px,
a 154px photo, two title lines, the price and a plain "eBay · Buy It Now" or "TCGplayer · market" line), eBay and TCGplayer taking
turns with eBay first, scrolling sideways on a narrow column (`.scroller`). Only eBay and TCGplayer, never Amazon (owner, 2026-11-12);
the kit pages (`SITE.kits`) show their eBay kit tiles alone. Every link is rel sponsored through /go under `<page>-inline-ebay`,
`<page>-inline-tcg` and their `-all` twins (page: home, card, set, sealed, sealed-type, kit, kits, kit-grade), so the Monday digest
counts it apart from the old `home-ebay`, `side-ebay`, `-mini` and `kit-ebay-kit-strip` tags.

It is browser-only like the rails were: the server sends an empty box of the block's exact height (`INLINE_H`) and the tiles draw
after hydration, only when `inlineReady` finds three, judged on the baseline market so the server and the browser agree: no SEO
change and CLS 0. ONE per page, never in the hero or above a first product list, below the price table on card and kit pages, after
the grid on lists, never beside a buy button and never in the quick view (which keeps its small pair). The home banner (`LandingAds`),
the card page's small pair, the kit page's two strips and the rail code (`SideAds`: both rails, `rail-scroll`) are deleted; the phone
dock stays (`DockAds.tsx`, the rails' old file trimmed to it) and yields to the block. `tests/inline-ads.test.ts`,
`tests/card-ads.test.ts` and `tests/shell.test.ts` pin it. Measure clicks per `*-inline-*` placement against the old strips on 20 Nov.

## 2026-11-13: the collection's button and link are written with their class, not :where()

"+ I own this" drew with its words against its border, and "See my collection" took the text colour instead of the accent:
`vault.css` wrote both as `:where(.ce-vault-btn)` / `:where(.ce-vault-link)`, which weigh nothing, and Tailwind's preflight styles a
bare `<button>` (no padding, the parent's size and weight) and a bare `<a>` (the parent's colour). Both are now plain class rules;
the rest of the file keeps `:where()`. Ported from YGO Compare #154 / DexCompare #210. `tests/vault.test.ts` reads the reset itself
and the components' markup, so any class on an element the reset styles is held to the same.

## 2026-11-13: a readable buy button in the dark theme, and a "More" link that says where it goes

- `.btn-buy` was white on `--open`; the dark theme (the default) makes `--open` a bright green, so its words read at 2.0:1. They are now
  the surface colour (dark on the bright green, white on the light theme's dark green, as before). `tests/contrast.test.ts` measures
  every filled control in `globals.css` from the colour tokens in both themes, at 4.5:1 or better.
- The header's "More" (`/tools`) was a link Lighthouse's SEO check counts as having no descriptive text (YGO Compare went 92 to 100 on
  the same fix). It carries `rest: "tools and guides"`, drawn as `sr-only` words after the label: still "More" to the eye.
  `tests/header-links.test.ts`. Ported from YGO Compare #154. The store thumbs buttons stay tiny on purpose (owner).

## 2026-11-14: The price rows' cart button says "Add to cart"

The owner, opening the price rows: "there needs to be an add to cart button ... right now, it just sends it to the site". The
cart button was already on every store row, but as a bare grey cart icon on a computer (lost on the tinted best-price row) and
as small coloured text on a phone, so it read as decoration. `CartAddButton` now carries its words by default ("Add to cart",
"In cart" once added; "Add" beside the icon below 640px where a row has no room), with a firmer neutral border, and the phone's
text button (`inline`) is drawn as a bordered button (`cart.css`). Neutral, never a new colour: the buy button stays the one
filled action and the calm three-colour rule holds. Nothing else moved: which rows can be added (open store rows, eBay and
Amazon with a live price; never a marketplace or a search row), the line's buy link and its affiliate tag, the row order, the
buy button and every placement are unchanged. A caller can still ask for the bare icon (`label={false}`).

## 2026-11-14: eBay and Amazon are never the cheapest

A product page on a sister engine showed an eBay row badged "Best price" and named eBay in its "Cheapest in" box:
`priceRows` took the first in-stock row whatever its source, and `summarize` kept eBay as a market's cheapest (so list
tiles and the quick buy could lead with an eBay price). Both now skip eBay and Amazon (`neverCheapest` in
`src/lib/price-rows.ts`); eBay keeps its pinned row and its own ad list (`e`), and a paid alternative is never cheaper
than the cheapest. `tests/never-cheapest.test.ts` pins it. The summary is rebuilt by the next import.

## 2026-11-14: every page after the home page in the home page's voice (owner: "make all the other pages more aesthetic as well")

Each page type was opened at 390px and 1440px in both themes, before and after (screenshots in the project files,
`redesign/2026-11-14-polish/bandai/r2-*`). Most of this is YGO Compare's two passes of the same day (#156, #157), ported by hand
where this repo's pages differ; nothing was added to a page: no block, promo, badge or colour.

- **Header, every desktop width.** The one row was wider than the screen from 1024px to 1600px (1,516px at 1440), so the cart
  sat off the right edge. The search box now takes the room that is left (8 to 16rem), the gaps are 8px, the wordmark shows from
  1400px (the mark is the home link below that, as on a phone) and the season's link ("Black Friday") shows from xl, where Deals
  does. Every link is still in the server HTML; the eBay item is unchanged.
- **One page head** (`PageHead`, `.page-h1`, `.page-sub`): the sealed hub, the type hubs, the game hubs and their type pages, sets,
  movers, tools, pre-orders, the sale pages and the static pages lost their heavy black h1s for the same display h1 and one muted
  line. The game hub's coloured left stripe is gone (calm palette). Every h1's text is unchanged.
- **Product tiles** (home, lists, sets): the stock pill is a coloured dot and grey words (nothing pulses), the week's move sits on
  the price line (on a phone it was cut off at the tile's edge: "-46", "-56.7"), and a product without a market price says "No
  market price yet" instead of a lone dash.
- **Product page**: the photo sits on the site's plate in a reserved square; "Price history" is in the site's card; an unpriced
  product says so instead of dashes; the price table's empty state says what to do; the region buttons fit one row on a phone; a
  long store name wraps instead of pushing the buttons off; the "Best price" badge stays on one line. The set page's buy box shows
  two lines of a product's name (three rows read alike at one line) and its photos on the plate.
- **Lists**: section titles in the home page's h2 size; "All 31 →" and chips are 40px targets (`.chip` has `min-h-10`); the game
  hub's set table shows the box price on a phone with the date and count under the set name (it cut off its last column), and
  dates read "13 Nov 2026" in tables and eyebrows (the JSON-LD dates are the ISO strings they were).
- **Reading pages** (`.prose-site`): a 68-character measure, a heading scale, quiet list markers, tables that scroll in their own
  box. Guides index: a quiet list. Stores: one folding row per market with its count (`Fold`, a native `<details>`; every store,
  link and count still in the HTML). A set's guides fold the same way under their h2.
- **Search and 404**: Enter opens the highlighted or only match, a search with no match offers All sealed, Sets and Deals, and the
  404 offers Home, All sealed, Sets and Deals beside the search. Its h1 is unchanged.
- **Motion**: a chip gives a little when pressed and a fold opens with a 200ms rise; transform and opacity only, off under
  `prefers-reduced-motion`.

**Not touched, on purpose.** No paid link, ad block, pinned eBay, TCGplayer or Amazon row, buy button, affiliate tag or
placement name was added, removed, moved, reordered or reworded: on seventeen sampled URLs the server HTML's sponsored links (18
on a busy product page, 38 on the deal finder) are the same hrefs with the same words in the same order as a build of `main`, so
the 19 November clicks-per-placement recheck is unaffected. On the same pages the title, meta description, canonical, robots,
Open Graph, JSON-LD and h1 are identical, no h2 was lost and the internal links are the same set. No URL, redirect, font,
library, colour, client script, `revalidate` or caching change. Left for the owner: the home page's hero still shows two product
cards on a desktop (the TCG rule since 13 November says a hero is words, search and ways in), and the desktop sidebar is still
there; both are the home page's structure, which this pass keeps. No deploy marker: this rides the next release.

## 2026-11-14 — Review of the day's redesign: three contrast fixes and a fold that turned under reduced motion

An independent check of today's merges (#70, #71, #75) against a build of the commit before #75 (`08eae8c`, same day's data),
twelve URLs (home, two product pages, a set, the sealed hub, a game hub, sets, a guide, stores, the deal finder, movers, a 404) at
390×844 and 1440×900 in both themes. It found no regression from the redesign: no horizontal scroll on any of the 48 views (before:
every desktop page was 1,516px wide at 1440 and /movers 599px on a phone), layout shift at most 0.00004, no console or hydration
error, every focused element shows its ring, no infinite animation under reduced motion. With scripts off the title, meta
description, canonical, robots, Open Graph, JSON-LD and h1 are identical on every URL, no h2 or internal link is lost, and the
sponsored links are the same hrefs and words in the same order (2 to 38 a page). All 378 sitemap URLs answer 200, are indexable and
canonical to themselves; robots.txt blocks only `/api/`, `/go` and query strings; unknown pages answer 404.

What this pass changed (each was there before today, and is a colour or a motion only):

- **Home**: the hero's discount badge ("−17%") was white on the dark theme's bright green, 2.0:1; it is written in the surface
  colour like `.btn-buy` since #71 (8.5:1 dark, 5.7:1 light).
- **Every page, light theme**: the Black Friday strip's "see the deals →" was brand orange on the strip's soft orange, 4.4:1; it is
  `text-brand-strong`, the token made for brand text on brand-soft. Same words, same link.
- **Product tiles**: "No image yet" is `text-neutral-600` on the plate (was 4.3:1).
- **Folds** (stores, a set's guides): the plus-to-cross turn now runs only when the visitor allows motion.

No paid link, ad block, pinned row, buy button, affiliate tag or placement name changed, and no URL, metadata, text or link
changed, so the 19 November clicks-per-placement recheck is unaffected. Not changed, as paid rows: the eBay logo's own letter
colours in the pinned eBay row. No deploy marker: this rides the next release.

## 2026-11-16: Black Friday and Cyber Monday pages as deal cards, grouped by game

Ported from TCG Prices (its DECISIONS entry of the same date): hero with the real Black Friday and Cyber Monday dates, jump chips,
the six biggest savings under TCGplayer, a section per game and each other market, every deal a card with the saving badge, View deal
and a labelled Add to cart. Stores only, no "was" price, no deadline or urgency copy, no pop-up. URLs, titles, h1 and FAQ unchanged.

## 2026-11-17: TCGplayer Cyber Weekend note on the deal pages

TCGplayer's Impact email (17 Nov) announced Cyber Weekend 2026: 9AM New York time 28 Nov to 11PM 1 Dec, 10% store credit on all
products (subscribers 13%+). The deal pages carry one text line under the hero from 20 Nov, "on now" from the start, gone after
the end (`lib/cyber-weekend.ts`, read in the browser so a CDN-held page switches off on time). Text only: no banner, no link of its
own, no pop-up, never in a price row or a ranking. Update the two instants next year.

## 2026-11-17: booster packs on the home shelf

Owner: the front page "feels like it's just the booster boxes". The home shelf gains a "Booster packs" tab (`heroPacks()` in `lib/sealed-hero.ts`): the newest released sets first, at most two packs a set, up to eight, each at its own cheapest-store price. A pack no store sells is left out and no box price is divided into a pack price. Homepage only; sealed pages, URLs and metadata are unchanged.

## 2026-11-17: URL freeze, and two sides of the network, one footer link

Owner, from the Grok growth report (items 5 and 9): stop the sitewide cross-links between the sites, and freeze URLs.
The network now has two sides (`TCG_SIDE`, `sameSide`, `isTcgSide` in `src/lib/family-network.ts`, the same file in every repo): the
card-game and wargame sites on one, perfume, K-beauty, car parts, cameras, figures, sports cards and tech on the other. `clusterSisters`
and `footerSisters` return same-side sites only, so deal and pre-order tiles, the data jobs' copied feeds and the `/our-sites` (or
`/network`) list never cross. The footer keeps its single link to `/our-sites`; the "Every Compare Empire site" link to
compareempire.com is gone from the card sites. SportsCardCompare is on the other side from the card sites (its search results no
longer offer their searches). Where this repo had a repeated block of sister links (a blog "Also from us" aside, "Compare other TCGs"
on every card page, non-card sisters in `SITE.sisterSites`) it is removed. A contextual link from a guide to another game stays.
DexCompare's links read dexcompare.io (the old host is still accepted in a feed until Dex republishes). Not changed: price alerts,
`alert-feed.json`, the family feeds and the sister data reads: they are data, not links. Also a "URL freeze" rule in CLAUDE.md:
no mass path change without a redirect map, agents never flip hosts, no pop-unders or surprise navigation (this repo had none).

## 2026-11-17: /go treats a request that did not come from our own page as a bot

Impact showed 700 to 800 TCGplayer clicks a day across the TCG sites; Vercel's browser-side buy clicks showed about 165 a day. `lib/bot-click.ts` already sent a crawler on untagged
by User-Agent, Accept-Language and Sec-Fetch-Mode; DexCompare found on 15 November that a crawler with a whole browser's headers passes those (2,835 go_clicks on a day with 632
visitors). The same rule is now here: a Sec-Fetch-Site other than same-origin or same-site (a /go URL opened directly is "none", one followed from elsewhere "cross-site") is a bot;
an absent header is left alone. A bot is still sent on, untagged, and nothing is logged. A bot clicking in a real browser on our page still passes; that needs a Vercel Firewall rate limit.

## 2026-11-17: Fiverr first-time-shopper review of DexCompare, applied here (owner)

The owner bought a professional first-time-shopper QA review of DexCompare and asked for every finding that generalises to reach every site.
Applied here (the full reasoning is in DexCompare's DECISIONS.md, same date):

- **Cart hand-off:** the cart drawer opens with "You pay each store on its own site. We never take payment." (normal-size text, first thing in the
  drawer); "Total before postage" became "Estimated total (before postage)"; the add button's tooltip says you pay at the store. The label stays
  "Add to cart" (owner, 2026-11-14: a literal "Add to cart" on every row).
- **The quick view sets the tab title and description while it is open** and restores them on close (the tab used to keep the list's title).
- **A total beside the shipping figure** on a row that charges postage ("+ $X shipping · ≈ $Y total").
- **The pinned eBay row's button is the ink `btn-ad`,** the filled orange/primary button is a store's (the cheapest store's "Buy now").
- Already true here, no change: an eBay or Amazon row is never "the cheapest" or "Best price" (`neverCheapest`), so the table never contradicts its own headline.

## 2026-11-18: The return nudge, a targeted prompt for a visitor who has clicked a store (owner)

Earnings fell and the owner asked for "targeted ads … in very subtle ways". The leak: about 70% of buy clicks go to stores that pay nothing, and
Amazon clicks fell to near zero on 13 Nov. The one targeted placement shipped (the owner asked for it explicitly; it applies the rule "no pop-ups
for new visitors" by needing a store click first): after a click on a STORE row, when the visitor comes back to the tab (away 4 s or more, within
30 minutes), a small dismissible card says "Back from <store>?" with the same product's eBay and TCGplayer links already on the page, labelled Ad,
rel sponsored, `from=<placement>_nudge`. Once a session, 20 s or ✕ or Esc, never Amazon, never a price or "best", yields to the rating card.
**Measured, not assumed:** half the visitors are the control arm (localStorage `rn-arm`). `nudge_eligible` fires for both arms; `nudge_shown` and
`nudge_click` for "on"; every `buy_click` carries `nudge_arm`. Lift = paid (eBay or TCGplayer) buy clicks per `nudge_eligible`, on against off, plus
the placement's own clicks (`from` ends `_nudge`). Rollback: remove `<ReturnNudge />` from the root layout. `lib/return-nudge.ts`,
`components/ReturnNudge.tsx`, `tests/return-nudge.test.ts`.

## 2026-11-18: cart checkout opens every store or none (owner)

Checkout (`openAll`, `src/lib/cart-checkout.ts`) opens one blank tab per store inside the click, and only when every one opens does it send each to its store's own tagged link. If the browser refuses any, it closes the ones that opened, visits nothing, and the drawer shows the allow-pop-ups steps and a "Try again" button. Before, the first store opened and the rest were refused, which left the visitor with one tab. Chrome 157 on dexcompare.io and on url-opener.com (the owner's model, which does the same close-and-ask) both give one tab until pop-ups are allowed for the site; with them allowed, all open. No browser API grants that permission from a click, so the steps stay.

## 2026-11-18: Search and sort the movers by % gain or loss (visitor feedback, RiftCompare)

A RiftCompare visitor asked to "search and sort index by % of gain or loss (better than just toggling the gainers or losers button)". `/movers`
now opens with one list (`MoversTable.tsx`) of every product in its four lists, merged per product with both its 7-day and 30-day change: a
search box, a "Sort by" menu (biggest % move either way, biggest gain, biggest loss, price, name), a 7/30-day switch and a Risers/Fallers
toggle. It reads the rows the page already ranks (`movers()`), so no new data or fetch; every % is the product's own TCGplayer market change.
The four lists stay below it. It hides itself until there are two movers.

## 2026-11-18: Home pages rank items by demand (owner: "the most popular items should be on the homepage in that order")

The owner wants every site's home page to lead with the items most likely to earn a click, revenue and a purchase. Each home list
(shelf, grid, picks, deals, pre-orders, popular cards) is now ordered by `src/lib/home-rank.ts`, the same pure file in every repo:

- **Demand**, real numbers only: each item's product page views and buy clicks, last 28 days plus the last 7 again (recent counts
  twice), from Vercel Web Analytics through RiftCompare's public `/api/demand/<site>` (`src/lib/analytics/item-demand.ts` there; top
  100 product pages a window, `buy_product` events by product where a site sends them). A buy click weighs 20 views. Log scale, so
  one runaway item cannot take the list.
- **Value**, from the item's own facts: in stock and at how many stores, a paid row with a price, the price (commission is a share of
  it, on a soft curve), a release in the last 30/90 days or an open pre-order, a price under its usual.
- `score = value × (1 + log(1 + views + 20 × clicks))`.
- **Safe fallback:** under 30 views and clicks across a list, demand is ignored and value alone decides; equal scores keep the list's
  old order. `NEXT_PUBLIC_HOME_RANK=off` (Vercel variable) turns it off without a code change.
- **No feedback loop:** the 4th slot, and every 8th after, goes to the best-valued item with no demand yet, so a new item is seen
  before it can be clicked; the 7-day weight lets a leader fall when it stops being clicked.
- **Data path, no database:** the daily data job runs `scripts/pull-demand.sh <site> <file>`, which commits the demand file to
  `main` with no deploy marker (it rides the release). That file's git history is the log of what the ranking saw each day.
- Heroes stay words, search and ways in (owner, 2026-11-13): the ranking orders the lists, it adds no product to a hero.
- Measure: buy clicks per visitor sitewide and on home pages, the week before (11-18 Nov) against the two weeks after the release;
  a demand file under 30 views for a list means that list ran on the fallback and is read apart.

Here: the home page lists (featured shelf, packs, pre-order rows, the newest set's row, deals) are ranked; `data/demand.json` is written into the daily data commit by `refresh-prices.yml`.
## 2026-11-18: The phone bottom nav, ported from TCG Prices (owner: "happy to have that nav bar on all our sites")

The owner tried TCG Prices' bottom bar (`?bn=1`) on his phone, asked for the lag gone (done there: opaque, transform only, no layout
reads while scrolling) and for it on every site. `components/BottomNav.tsx` is that file, made to stand alone so the same bytes run on
YGO, Gundam, Bandai, Lorcana and Cyberpunk Compare: its own icons and its own "current tab" rule (`navActive`), no site helpers.

- Tabs: Home, Search, Deals (`/tools/deal-finder`, current on `/movers` and `/preorders` too), Cart (opens the cart drawer), Menu
  (clicks `button[aria-controls='site-menu']`; Lorcana and Cyberpunk's menu button gained that and the dialog its id). These sites have
  no search page, so Search puts the cursor in the header's own search box, and the bar steps aside for the keyboard.
- Placement is TCG Prices' and Rift's lesson: `fixed` to the foot plus `env(safe-area-inset-bottom)`, moved by `transform`, never a
  measured address-bar height (`tests/bottom-nav.test.ts`). Hidden on scroll down, zoomed, typing, any open dialog, a buy-bar page, or
  over an Add to cart button; the ad dock yields to it (`html[data-bottomnav]`).
- `SITE.bottomNav`: shipped "optin" (`?bn=1`) with a release of its own, then "on" for every phone visitor in the next daily release; "off" is the rollback and ignores `?bn=1` (`?bn=0` hides it for one visitor).
- Measured before merging, on a local production build: iPhone SE, Pixel 7, Z Fold cover and iPhone 15 Pro Max, 64 checks a site
  (shows at the top flush to the screen's edge, hides on scroll down, back on the first flick up, every tab works, never over an Add to
  cart on a product page swept top to bottom and back, no layout shift, hidden while pinch-zoomed, never on a desktop): all pass. At 4x
  CPU throttle, no frame over 33 ms with or without the bar.

## 2026-11-18: llms.txt points AI agents at the free price file

`/prices.json` already existed, but nothing an agent reads said so. `llms.txt` now has a "Free price data and citing" block: the file, that it is free and open to every origin, the date to quote and a suggested credit line. No new route, no spend.
## 2026-11-18: Feedback asks: "Was this page useful?" in the footer, a /feedback page, counted by the daily triage (owner)

The owner: "We need more feedback so can we find a way to get more". One RiftCompare visitor's note (sort the movers by %
gain or loss) became a feature the same day, but across the network three weeks brought about 58 star ratings and fewer than
ten written notes. Rift's own record also holds "too many popups asking for my opinion", so every ask here is inline.

- `components/FeedbackAsk.tsx` (the same file on every site): one line at the top of the footer, "Was this page useful?
  Yes / No". The tap is sent at once (a vote alone counts); only then does an optional "What would make it better?" box
  open. Never a pop-up, nothing fixed or floating, hidden for the rest of the visit on a page already answered, and in no
  quick view (the Dex / MTG quick-view A/B, 20 Nov to 3 Dec, is untouched).
- `/feedback`: the full form (an idea, something wrong, something missing) and "You asked, we built it", the changes
  visitors' notes have led to; add a line there when a note leads to a change. noindex, linked from the footer and the menu.
- Both post to `/api/report` as kind `feedback` (`lib/reports-github.ts`). A note is an inbox file like any report; a bare
  vote is `votes/<site>/<day>/<time>-up|down-<rand>.json`, counted from its file name by RiftCompare's daily *Reports
  triage*, which now prints a 7-day feedback table per site and flags every note for a look. No email address is asked
  for or kept: the thanks shows the site's inbox for anyone who wants a reply.

## 2026-11-18: an eBay row may be "Best price" again (owner)

The owner withdrew the 2026-11-14 rule that eBay is never "the cheapest" or "Best price": the genuinely cheapest row carries the badge and
the "Cheapest in" line, whichever row it is. `cheapestOf` (`lib/price-rows.ts`): an in-stock eBay listing strictly cheaper than the cheapest
store, and not more than 25% under it (`EBAY_MAX_UNDER_STORES`: that is a wrong product, not a deal), is the cheapest; TCGplayer was always a
candidate. Amazon still never is (its price is licensed for 24 hours and is not in the data). The summary (list tiles, alerts, reports, the
alert feed) stays stores only. Row order unchanged: eBay, TCGplayer, Amazon, then the stores.
## 2026-11-18: Barcodes on sealed pages (owner: "unique identifiers … are easy SEO results")

Search Console (TCGEmpire maintenance task `gsc-identifiers`, 90 days to 15 Nov): KaeYoung's every Google click came from a typed barcode,
and Gundam Compare's kit JANs and ScentCompare's EANs draw impressions too. TCGplayer's catalogue (`extendedData` "UPC") carries a barcode
for about half of the sealed products, so the import keeps it as `Product.upc` (`lib/gtin.ts`, the same file as TCG Prices): check digit
verified, an 11-digit UPC given back its leading zero, dropped when TCGplayer files one code on two or more products (a case code on every
blister). Never taken from a store title, never invented. The product page shows it with the TCGplayer ID, its Product markup carries
`gtin12`/`gtin13` and `productID: tcgplayer:<id>`, and `/api/search` finds a product by its whole barcode or TCGplayer id (exact only).
## 2026-11-18: Leave nudge, an A/B test of a small "Before you go" card (owner: "we could have pop up affiliate clicks")

The owner asked for more clicks on the paid links and said pop-ups that drive them are fine. The return nudge (earlier today) only
reaches visitors who clicked a store; most product-page readers click nothing. `components/LeaveNudge.tsx` (`lib/leave-nudge.ts`) shows
the page's OWN eBay and TCGplayer links for that product in the return nudge's small card, when a reader who clicked no buy link is
leaving: on a desktop when the pointer leaves the window through the top after 8 s on the page, on a phone after 35 s of reading with a
scroll. Never on load, never after any buy click this session, once a session and once every three days per visitor, never Amazon,
never a price or "best" claim, never a modal (a `role=status` card with a close button and an "Ad" label, gone after 25 s), yields
to dialogs, the rating card and the return nudge. Only on `/card/<slug>` and only when the page's own paid links name one product (ad
units that show other products are ignored).

- A/B: half the visitors never see it (localStorage `ln-arm`). `leave_eligible` {arm, trigger} fires in both arms, `leave_shown`
  and `leave_click` in the "on" arm, every `buy_click` carries `leave_arm`, and its links say `from=<placement>_leave`. Lift = paid
  buy clicks per eligible visitor, on against off; read after two weeks (2 Dec). Keep it if paid clicks rise and total buy clicks do
  not fall; otherwise remove it.
- Rollback: remove `<LeaveNudge />` from `app/layout.tsx`.
- Not on DexCompare or MTG Compare until their quick-view A/B test ends (3 Dec), so the two tests never mix.

## 2026-11-18: the Amazon button is amber, and the quick view's "See full page" is a real button (owner)

The owner wants the Amazon row to stand apart from the site's own buy button and from eBay's and TCGplayer's. `.btn-amazon` (`globals.css`) is now a calm amber
(`#F5A524`, hover `#DC8A0B`, 1px border `#B7791F`) with near-black words (`#111`, about 9:1), written with no theme variant so it reads the same in the light
and the dark theme (`tests/contrast.test.ts` measures it where it lists the class). `PriceTable` draws the Amazon row's link with it (the row on the product page
and in the quick view are the same component). The row's order, price, "Ad" pill, `rel="sponsored nofollow noopener"`, tracking and link are unchanged, and the
Cheapest logic is untouched. This reverses the old comment that kept Amazon's own orange off the site; the owner's call, but the Associates agreement's wording on
styling that could pass for Amazon's own is worth a look if Amazon objects. No priced row means no Amazon row (2026-11-12), so there is no unpriced search row to colour.

The quick view's bottom link ("See price history and details", a ghost button) became a full-width `btn-primary` at least 48px tall, "See full page: price history and
details", still pinned under the scrolling prices so it is on screen on a phone without scrolling. One button only. `tests/amazon-button-amber.test.ts` pins both.
## 2026-11-18: Share for a deal, and guides, sets and Deal Finder can be shared (owner)

Owner: "a share feature … the ability to share pages and guides", then "if you share … you can open Deal Finder … gives
incentive". Ported from TCG Prices (same `lib/share.ts` and `ShareButton`). Half of browsers (`share_arm` in localStorage,
`pickShareArm`) see "Share · get a deal"; after a share completes the button opens a small card under itself (the visitor's own
tap, ✕ to close) with today's best store deal in their market and a link to Deal Finder, from the static `/share-deal.json`
(`force-static`, built with the release, fetched only then). Store rows only, never eBay, Amazon or TCGplayer, and nothing that
was not already free. The other half is the control. Events `share { medium, arm }`, `share_unlock { medium }`,
`share_visit { medium }`. Guides, set pages and Deal Finder gain the button. Read the share rate per arm after two weeks; keep
the offer only if it raises sharing.

## 2026-11-18: the amber of the Amazon button is not Amazon's own orange

The first cut used #FFA41C, which is Amazon's brand orange. Amazon's Associates agreement bars styling that could pass for Amazon, so the button is now a distinct, calmer amber (#F5A524, hover #DC8A0B, border #B7791F, dark text #111): still clearly different from the site's normal buy button, not Amazon's colour.
## 2026-11-18: The cart A/B: half of the visitors see no cart

Owner, 2026-11-18: "I never intended the cart to be like a very big feature … we cannot sustain click leaks." On OP Compare the
share of visitors who clicked a buy link fell from 20-31% (1-13 Nov) to 11-12% on 14-15 Nov, the day a labelled "Add to cart" went
on every price row, with visitors flat (Vercel); OP Compare and Compare Empire have the cart switched off. Here it is a test:
`cartArm()` in `lib/cart-list.ts` puts each visitor in localStorage `cart-arm` "on" or "off" (50/50; storage that fails is "off").
The "off" arm sees no Add to cart button, and no header or bottom-nav cart unless its cart already holds lines. Every `buy_click`
carries `cart_arm`. Verdict 2 Dec: buy clickers and paid buy clicks per arm (the arms are equal halves of visitors). Keep the cart
only if the "on" arm is not lower; otherwise `cartArm()` returns "off" for everyone. Not on Dex or MTG Compare (their quick-view
A/B runs to 3 Dec).

## 2026-11-18: a return-visit beacon, so retention has a number on every site

Owner, 2026-11-18: "we want new visitors and we want to retain those visitors". Vercel Web Analytics cannot tell a returning
visitor from a new one, and Google Analytics runs on only four of the sites (consent-gated on two). `lib/return-visit.ts` keeps one
small localStorage record (`rv`: first day, last day, visit days) and `components/ReturnBeacon.tsx` (root layout, renders nothing)
sends ONE `return_visit` event the first time a returning visitor opens the site on a new day. New visitors send nothing (Vercel's
visitor count is the denominator), so it costs at most one event per returning visitor per day. Properties are buckets only:
`k` = "<days since last visit>:<page type>", `age` = days since first visit, `n` = visit days, `via` (direct, search, email, share,
social, ai, other), plus the arm of each live 50/50 test (`rn`, `ln`, `share`, `cart`, `watch`) so every retention lever reads its
return rate on against off. No id, date or URL leaves the browser. The identical file is in every Compare repo; read weekly by the
retention thread. Rollback: remove `<ReturnBeacon />` from the layout.

## 2026-11-18: "Watch this price" under the price, as a 50/50 test (retention lever 1)

Retention baseline (18 Nov): a RiftCompare account comes back about ten times as often as a plain visitor, yet the sister sites held 5
price alerts between them, because the alert ask was a quiet link under the long price table. `components/WatchPrice.tsx` adds a
one-tap "Watch this price · free email when it drops" button in the product header, beside "I own this", that opens the same shared
alert form in place (RiftCompare's alert service, double opt-in, weekly email still an unticked box). Half of the visitors (localStorage
`watch-arm` = off) see no button; the link under the table stays for everyone. The form now sends a window event `price-alert`
{kind: open | saved, from: top | page}; the page turns it into `watch_open` / `watch_signup` {arm, from}, and `watch_eligible` {arm}
counts once a visitor-day on a product page. Read ~2 Dec: alerts per eligible visitor and the `return_visit` rate of each arm. A button
in the page, never a pop-up. Rollback: remove `<WatchPrice />` from the card page.

## 2026-11-18: "Since your last visit": cheaper since you looked, as a 50/50 test (retention lever 2)

The owner (2026-11-18): "we want new visitors and we want to retain those visitors". A returning visitor had nothing new
to come back to. Now a product page notes, in the visitor's own browser, the lowest prices it showed (`SeenPrice`,
localStorage `seen-prices`, at most 30 products). On the first page of a LATER day, `SinceLastVisit` reads this site's
static `/alert-feed.json` (the same prices the alert service reads, rebuilt every release, CDN-cached) and, when a product
they looked at is now at least 1% cheaper in their market, shows ONE in-page line under the header naming up to three of
them with the old and new price (`lib/since-visit.ts`). Then the noted prices move to today's, so a drop is told once.

- Never a first visit (nothing is noted yet), never a pop-up or overlay, worked out at most once a day, one ✕ hides it.
  It is personal and conditional, so it does not count as the shell's one promo strip.
- 50/50 `since-arm`, assigned only when there is a drop to show: `since_eligible` {arm, drops} in both arms,
  `since_shown` and `since_click` {pos} in the "on" arm. `return_visit` now carries `since` (lib/return-visit.ts
  `ARM_KEYS`, the same file everywhere), so the lever reads its return rate on against off. Read about 2 Dec.
- Nothing leaves the browser but the arm and counts. Same-site paths only; prices are the feed's (store and TCGplayer
  in-stock lows, never eBay, never converted).

## Collection value card (owner, 2026-11-18: "we need more shareable artefacts")

My collection's "Share my collection" now draws a 1200×630 picture of the visitor's own totals (value, change since
added, item count, three most valuable items, "Track yours free at <host>") in the browser with a canvas
(`components/vault/collection-card.ts`, ported from TCG Prices) and hands it to the share sheet as a file; where files
can't be shared it saves the PNG and copies the link. No server, no function, no Vercel image cost, nothing sent to us.
Link: `/?utm_source=share&utm_medium=collection&utm_campaign=collection-card`. Counted in Vercel as `share {kind:
collection, how: image|text|saved|copy}`, only once it really went out.

## Movers and Deal Finder share images (owner, 2026-11-18: "we need more shareable artefacts")

`/movers` (this week's four risers and three fallers) and `/tools/deal-finder` (today's five biggest US store deals,
the `shareDeals` rows of the share-for-a-deal card: never eBay, Amazon or TCGplayer) get their own
`opengraph-image.tsx`, one image each, text only (2026-11-08 cost cap), a day in the CDN; their pages drop the
`images` key so the sibling file is the preview. `/movers` gets a share button (medium `movers`). Ported from TCG Prices.

## The weekly Hot 100 at /hot-100 — 2026-11-18

**What.** A new page, `/hot-100`, with its own share image: every product whose TCGplayer market price rose over the
last seven days, biggest rise first, up to 100, each with its place on last week's chart (▲ / ▼ / NEW). Built only from
the committed daily price history (`lib/hot100.ts`, pure; `hotInputs()` in `lib/data.ts` reads one history file per
set). A week with fewer real risers (products worth $3 or more) is the Hot 37, never padded with flat or falling ones,
the same honesty rule as RiftCompare's Hot 40. `/movers` links to it.

**Why.** Owner, 2026-11-18: RiftCompare's Hot chart works on Reddit as a plain link and title and brings real visits;
every site should have one stable URL to post once a week (tagged `utm_source=reddit&utm_medium=social&utm_campaign=hot100-<site>-<date>`).
Shipped with `[deploy] [urgent]` on the owner's ask for today's links. `tests/hot100.test.ts`.

## Titles in each game's own words (Cardmarket's playbook, ported from TCG Prices) — 2026-11-18

**What.** Set and sealed product titles lead with the game and, where players search by it, the set code
(`lib/game-seo.ts`, `GameLine.seo`): "Digimon Ignition of X (BT27) Booster Box & Sealed Prices", "Fusion World Reach
the God Booster Box (FB12) Price". Before, they led with `SITE.gameShort` ("Union Arena, DBS & Digimon"), which never
fitted, so titles fell back to the bare set name with no game. Set and product breadcrumbs go Home > game > set, and a
set page's neighbours and "Other sets" stay inside its own game. URLs, h2s and the sitemap are unchanged.

**Why.** Owner, 2026-11-18: apply Cardmarket's playbook (Semrush, "How Cardmarket wins search"): metadata templated per
game in the community's language, and a game > set > product tree. Same change as tcgcompare #93. `tests/game-seo.test.ts`.

## 2026-11-18: The dock A/B: the phone ad dock stays up above the bottom nav for half of the visitors

Owner, 2026-11-18: "right above the nav bar, we should have those ads show up … very, very visible for mobile phone users." Since
the phone bottom nav went on (18 Nov) the eBay/TCGplayer dock (`AdDock.tsx`) yielded to it: one bar at a time, the dock only while
scrolling down. `dockArm()` in `lib/dock-arm.ts` puts each visitor in localStorage `dock-arm` "on" or "off" (50/50; storage that
fails is "off"). "On": the dock no longer yields to `html[data-bottomnav]`; it is lifted 57px (the nav's height) with `translate`
while the nav shows, so both bars are visible and neither covers the other (dock 64px + nav 57px, about 15% of a phone screen,
under Better Ads' 30% line). Every other dock rule stands: never on the first screen or a product page, yields to other ad units,
the footer, dialogs and the keyboard, ✕ for the visit, labelled Ad, rel sponsored. "Off": unchanged. Every `buy_click` carries
`dock_arm`. Verdict 2 Dec: buy clickers and paid buy clicks per arm. EPN's Network Agreement (Exhibit A §1.4, §2.5) puts any
promotional method it does not expressly permit under prior written approval; the dock has run since 2026-11-06, this changes only
when it shows. Not on Dex or MTG Compare (their phone A/B runs to 3 Dec).

## 2026-11-18: Back in stock alerts on sold-out products, free for everyone

**Owner** (retention programme, decision card 18 Nov): back-in-stock alerts are free for everyone. RiftCompare's
`/api/sister-alerts` takes `kind: "restock"` with an email alone, under the same double opt-in (TCGEmpire #512).

**What.** `PriceAlertForm` is now two forms behind one name: with an in-stock store price in the visitor's region it is the
price-drop alert as before; with none it is "Email me when it's back in stock" (one email field, `kind: "restock"`). Both are
inline, never a pop-up, on the card page and the top watch strip. A sold-out product is not in `/alert-feed.json`; the service
holds a restock watch while its item is missing and fires on the first in-stock price. Event `restock_signup` {member, region},
read per site with the retention programme on 2 Dec. `tests/restock-alert.test.ts`.

## 2026-11-18: A plain store that is cheapest gets a plain "Best price" tag, not the loud green

Owner, 2026-11-18. The row carrying the Best price badge was drawn loudly (green tint, green chip, the table's one filled button), and
when that row was a store that pays us nothing it pulled clicks away from our paid rows (eBay, TCGplayer, Amazon, Awin / Impact
stores). `bestTreatment()` in `lib/best-price.ts`: when the cheapest row is paid (`isPaidRow`: eBay, TCGplayer, Amazon, or a store whose
link goes through one of our programmes) everything stays exactly as it was; when it is a plain store, the row has no tint, the tag is a
small neutral chip (`BestPriceTag`), the price stays fully visible, the button is the calm one, and an "i" (title, aria-label, tap to
show a line) says "Prices and stock change: also check eBay and TCGplayer", naming only the rows the list really has and only when it
has one; never that eBay is cheaper. The phone top buy block and sticky bar (`CardBuy`) and the set quick-buy list use the same
test for their button. Not touched: sort order, which row is cheapest, links, rel, tracking, labels, JSON-LD, feeds, alerts, deal and
price-drop badges. Measure: paid clicks per 100 buy clicks (`buy_click`) before and after. `tests/best-price.test.ts`.

## 2026-11-18: The ad-look A/B: half of the visitors see the sponsored units in their brands' colours

The owner (18 Nov): the banner ads "can look more attractive … more decorated and more highlighted so people can actually click on
them". Since 12 Nov the units have been drawn in the calm palette (ink button, no brand colours). Now half of the visitors
(`lib/ad-look.ts`, localStorage `ad-look`, 50/50, storage failure is the old look) see look "b": the inline eBay / TCGplayer block
gets its brand's stripe along the top (eBay's four colours, TCGplayer's blue), a tint, a filled brand-colour button with a slow
shine, a lift on hover and the price in the brand colour; the phone dock gets the eBay stripe and a filled button; the leave
nudge gets the stripe and a stronger shadow. Paint only (globals.css, "The ad-look A/B", under `html[data-adlook="b"]`): no size,
position, timing, label, wording or rule changes, CLS 0, every motion off under reduced motion. `<html data-adlook>` is set when
a sponsored unit mounts, and buy_click carries `ad_look`. Read on 2 Dec: paid clicks per 100 visitors, "b" against "a"; the
winner becomes the only look. Not on Dex or MTG (their phone A/B runs to 3 Dec).
## 2026-11-18 — The bottom nav is a floating pill, and closing the cart gives it back

Owner, 2026-11-18: "after you open the cart and then you close it, the little bottom navigation disappears", and the nav should be
"the little football field kind of shape … floating above the bottom a little bit" (Catchback's), with the eBay / TCGplayer ad dock
sitting on top of it.

- **The bug.** A header that mounts the cart button twice (desktop and phone copies) mounted two `CartDrawer`s. Only one draws, but both
  ran the scroll-lock effect: the second saved the first's `overflow: hidden` as "previous" and put it back on close, so the page stayed
  locked and `BottomNav` (and the ad dock) read it as an open dialog forever. Now only the drawer that draws locks scroll or checks
  live prices (`mounted` in both effects). Sites with one header button never hit it, but carry the same guard.
- **The pill.** Geometry only, colours stay the site's own: 12px from each side (at most 460px wide), rounded ends, a soft shadow, and
  `bottom: var(--bn-gap)` where `--bn-gap` is `max(8px, safe-area − 14px)`, so it floats above the home indicator without the old full
  safe-area band. `--bn-h` (54px) and `--bn-space` (height + gap) are on `:root`; the stacked ad dock, nudges and toasts sit
  `var(--bn-space)` + a small gap up, and the body's bottom padding follows it. Hidden, it slides fully off-screen (transform only, CLS 0).
- **Measured** (local build, dock stacked): Pixel 7 412×915 nav + dock take 129px (14.1%); iPhone 15 393×852 with a 34px safe area
  143px (16.8%); iPhone SE 375×667 129px (19.3%); the old flush bar took about the same plus the full safe area.

## 2026-11-19: Core-update quality pass: fewer links, ads below content, no leave pop-up, who runs the site

Google's November 2026 core update took several sister sites to near-zero impressions (a quality verdict, not a technical
fault). BandaiCompare held, and its catalogue is already culled to ~190 products, so its indexing rules are unchanged.

- **Fewer links**: the header shows three tools and the tools page, no forum, creators or feedback link, and 6 sets a game
  (was 8). The footer drops seasonal sale pages, the report, widgets, pre-orders, collection, stores, forum, creators,
  feedback and list-your-store. Cross-site cluster tiles are off (`CROSS_SITE_BLOCKS = false`).
- **Ads below content** (owner, 2026-11-19: "all the ads that can negatively impact our indexing let's remove and have more
  strategically placed ads"): the one ad block sits after each page's own content (after the price table, the grid, the FAQ),
  never under the hero or the breadcrumbs. The exit "leave nudge" pop-up is off (`LEAVE_NUDGE_ON = false`). The phone dock
  (small, after a scroll, dismissible) stays.
- **Who runs it**: the about page names the co-founders (Bill and George), says AI tools help with code and guides while
  prices are matched by a program, and gives the running cost (about A$790 a month for the group, our books to 15 Nov 2026).

## 2026-11-19: The dock A/B ends: the phone ad strip sits above the bottom nav for everyone (owner)

The owner, 2026-11-19: "I want it for all the sites, so people have like an ad on their phone right there." The dock A/B of
2026-11-18 (`lib/dock-arm.ts`) ends early with its "on" arm for every visitor: the eBay (and, where the site has it, TCGplayer) dock is
stacked just above the phone bottom nav whenever it shows, instead of taking turns with the nav. Its own rules are unchanged: after a
scroll, labelled "Ad", ✕ for the visit, never Amazon. `dock_arm` on buy_click now always reads "on".

## 2026-11-19: Starter decks: a store's "ST26" is the set's number, and a title may leave it out

Digimon's two December starter decks (Starter Deck 25: Rubeusdramon, 26: Yukinamon, 4 Dec) had no page: stores list
them ("Digimon Card Game - Digimon Yukinamon ST26 Starter Deck (Preorder)", "Starter Deck - Rubeusdramon (Pre-Order)"),
but `matchSealed` needed every word of the set's name in the title, "26" included, and stores write the number as a
code or not at all. The same gap held every Digimon and several Fusion World starter decks to 1–8 stores while Union
Arena's had 15–29.

- A set-name number is also met by a starter code with that number (`ST26`, `[ST21]`, `ST-7`, `FS06`, `SD6`;
  `starterDeckNumbers`), or may be left out when the title carries no number of its own (a year aside).
- A title that gives a number must give the set's own: "Yukinamon Starter Deck ST25" and "Starter Deck 24 - Yukinamon"
  match nothing. Every other test still holds: the set's other words, the product's own words (FS01 "Starter Deck 1:
  Son Goku" still needs its "1"), the type and the tie rule.
- Measured on the 2026-11-03 store probe's sample titles: 71 listings gained, none lost or moved to another product.
  Real titles in `tests/match.test.ts`.

## 2026-11-19: No ads on Premium, account, collection, watches, sign-in or giveaway pages

A production check on a sister site found /premium opening on phones under ad blocks. Premium promises no ads, and these are
conversion and utility pages, so the layout's ad units (DockAds) stand down on them (`lib/ad-free-paths.ts`,
`AdRouteGate.tsx`, `tests/ad-free-paths.test.ts`).

## 2026-11-19 — A calmer home page on a phone

Owner, 2026-11-19: "way too much going on in the mobile version of the home page" (KaeYoung first; the same pass on every
site). Below sm the hero is the headline, the words and the link to every sealed product; the creators bubble, the market
row, trending chips and counts show from sm up (the header already carries the search and the market). The newest set's
shelf is ONE sideways row on a phone (`rail` on `TileGrid`, `.phone-rail` in globals.css), and the guide cards show from
sm up. Measured on a 390px phone: 6,752 px tall before, 5,592 after. Layout only: URLs, titles, the h1 and the h2
outline, metadata and JSON-LD are the same, the server HTML is the same at every width, and the desktop page is unchanged.

## 2026-11-19: Search-engine-first audit after the November 2026 core update

Google's core-update guidance asks whether a page exists mainly to help people or mainly to catch a search, and names
content "spread across a large network of sites" and re-dating pages to look fresh as warning signs. What changed here:

- **Seasonal sale pages.** The same template put Boxing Day, January sales and Lunar New Year (and Valentine's Day where
  a site has it) pages on every Compare site, indexed all year, each listing the same deals as the Black Friday page.
  `saleIndexable` in `lib/sale-seasons.ts`: Lunar New Year and Valentine's Day pages are never indexed, Boxing Day and
  January sales only from three weeks before the homepage links them until a week after they end; out of season they are
  noindex, follow and out of the sitemap (`withoutOffSeasonSales`). The URLs stay live all year (URL freeze).
- **Honest sitemap dates.** About, methodology, store-listing and similar prose pages no longer carry a lastmod of the
  latest import: their words do not change with prices.

Black Friday and Cyber Monday pages are unchanged (in season). Judge the effect on 1 to 8 Dec against 3 to 9 Nov.

## 2026-11-19: eBay's button is eBay blue again

Owner (2026-11-19): "our eBay clicks have still stagnated. We're nowhere near our all-time high … I really need to increase it."
Vercel buy clicks: eBay about 240 a day across the network before 12 Nov, about 170 since; 5-11 Nov vs 12-18 Nov DexCompare 706 to
489, RiftCompare 298 to 165, OP Compare 153 to 61. The fall starts on 12 Nov, when the calm palette made eBay's button ink;
TCGplayer, which kept its own blue button, rose (DexCompare 545 to 779, MTG Compare 160 to 363). So eBay's buttons wear eBay's own
blue again (#3665f3, white ink, fixed in both themes) on every site; nothing else about the rows changes (no outline, tint, order or
label), and the cheapest row keeps its mark. RiftCompare and OP Compare had started a 50/50 the same morning; it ended for
everyone. Read: eBay buy clicks per 100 visitors, the week after release vs 12-18 Nov.

## 2026-11-19 — Idle: no agent work, no eBay calls; the daily import stays for TCG Prices

Owner, 2026-11-19: "bandai compare seems to be a bad idea it's not earning anything at all". The Monday report of 16 Nov:
A$4.17 earned in 30 days (one TCGplayer sale, week of 2 Nov), A$0 since; 143 visitors and 0 buy clicks in a week; 6
Google clicks; 4 pages in Bing; Vercel A$0.17 that week (A$35.89 over four weeks, almost all before the 10 Nov cost cut).
The site stays live and unchanged (host, URLs, pages). Its agent loop is off. The scheduled import no longer spends eBay
calls (`EBAY_REFRESH` is false unless a manual run ticks eBay), freeing its 1,000 a day on Cyberpunk Compare's keyset for the
owner to move. The daily import and its release stay: TCG Prices reads this site's store data for Union Arena, Fusion World
and Digimon and skips a sister whose data is over 72 hours old, and a release costs about A$0.02 a day here. The ops monitor
reads an old eBay run as expected. Undo by restoring the old `EBAY_REFRESH` expression and the input default.

## 2026-11-19: The price history chart draws two lines, OP Compare's look (owner)

Owner: "I really really like opcompare's price history where you have the tcgplayer market price as well as the cheapest
price locally. Can we pls copy it across all our tcg websites?" `components/PriceHistory.tsx` replaces `PriceChart.tsx` on
the card page and in the quick view (which lists at most 10 rows): the cheapest in-stock store price in the visitor's market
(solid red) against TCGplayer's market price (dashed gold, `data/history`, converted at the import's rate outside the US and
labelled "converted"), Now / Low / High / change from the store line, 7D / 30D / 90D / All tabs only where the history is
longer, and a crosshair tooltip with both lines. Either line draws alone where the other has no data. The axis ends on the
import's own day (`historyThrough()`), never the clock, so server and browser draw the same chart.

The store line is new data: the daily import now records the cheapest in-stock store price per product per market
(`lib/import/store-lows.ts`, `data/store-lows/<setId>.json`, change-only points in the market's own cents, 0 = nothing in
stock, never eBay, Amazon, TCGplayer or a pre-order; 730 days kept), the same file TCG Prices keeps. It starts empty here and fills from the next import (TCG Prices also reads directory stores for these games, so its lows are not this site's).
Pure maths in `lib/history-chart.ts`, pinned by `tests/history-chart.test.ts`.
## 2026-11-19 — A graded-slab variant never prices the raw card

A store can sell a raw card and its slabs as variants of ONE Shopify product ("Near Mint" A$344, "Graded - Beckett
9.5" US$115, found on OP Compare). `pickVariant` took the cheapest in-stock variant, so the slab priced the card.
It now drops every variant `isGradedVariant` reads as a slab (PSA, BGS, CGC, SGC, Beckett, TAG/AGS grades, Graded,
Slab, ACE grading) before choosing; a product with only slabs gives no offer. `tests/graded-variant.test.ts`.

## Amazon API allowance: mostly ScentCompare, card sites at zero (owner, 2026-11-19)

Amazon's Creators API limit is per Associates account (one a country), shared by every site on it: 1 call a second and
8,640 a day for the first 30 days (the US until about 8 Dec 2026), then 1 a day per US$0.05 of shipped revenue the API
referred in 30 days. The owner: "be very frugal", no Amazon calls for card sites ("people aren't buying on Amazon"), and
half or more for ScentCompare, the best performer. Each site's daily calls (environment variables can only lower them):

| Site | searchItems a day (US / other) | getItems at build (US / other) |
|---|---|---|
| ScentCompare | 2,000 / 600 | 200 / 100 |
| KaeYoung | 600 / 300 | 100 / 60 |
| DexCompare | 300 | 30 |
| MTG Compare, WargameCompare | 100 | 20 |
| Compare Empire | 100 | 30 |
| CamCompare | 150 (AU only) | about 30 (AU only) |
| Rift, OP, YGO, Lorcana, Cyberpunk, Gundam (and kits), Bandai, SportsCardCompare, TCG Prices, Figure, Motor | 0 | 0 |

US total at most about 3,600 calls a day (ScentCompare about 61%, ScentCompare and KaeYoung together about 81%), against
8,640 until about 8 Dec 2026 and a revenue-based limit after it (1 a day per US$0.05 of API-referred shipped revenue).

Here both defaults are 0: no search, no price call; the Amazon row keeps its tagged search link. Raising them is the owner's call.

## 2026-11-19: [urgent] needs eight hours too: a network ceiling of 57 builds a day

[urgent] in a commit subject used to skip the 12-hour gap altogether. On 17 and 18 Nov the network built production 94
and 137 times a day, almost all of them [urgent] (about eight builds per site per day), and Vercel reached $10.27 a day
against the $6 cap: every build rewrites the ISR cache and burns build CPU. `scripts/vercel-ignore-build.sh` now builds an
[urgent] commit only when production last built at least `URGENT_MIN_GAP_HOURS` (8) ago; a plain [deploy] still waits 12.
So one site builds at most three times a day, and the 19 production projects at most 57 a day (normally about 25).
Batch urgent changes into one release instead of one per merge. Pinned by `tests/deploy-gap.test.ts`. The same change
went to every Compare site's gate.

## 2026-11-19: Idle: import and release weekly

BandaiCompare is idle (eBay paused the same day), like FigureCompare and MotorCompare. Its daily import and the fallback
release were the site's one build a day; both now run Mondays only (`refresh-prices.yml`, `production-deploy.yml`), and
the ops monitor's age checks allow a week plus a day before amber. Prices refresh weekly; nothing else changes.

## 2026-11-19: Weekly releases: import daily, build on Mondays

The owner approved the boardroom plan's capacity move ("Let's do it", 19 Nov): BandaiCompare releases once a week. `refresh-prices.yml`
still imports every day (eBay, stores, the alert feed's inputs and the data history keep their daily rhythm), but only
Monday's (UTC) data commit carries `[deploy]`; the other days' data rides it. The fallback in `production-deploy.yml` runs
on Mondays at 22:00 UTC and releases only when nothing has in six days. What visitors see, the alert feed included, is
refreshed weekly. Why: the build budget goes to the sites that earn.

This also corrects the earlier entry the same day ("Idle: import and release weekly"): the IMPORT stays daily, because TCG
Prices reads BandaiCompare's store data for Union Arena, Fusion World and Digimon and drops a sister over 72 hours old. The
ops monitor's freshness bounds go back to 30 and 54 hours.

## The Hot 100's share image shows the chart with photos (2026-11-20)

The owner's Reddit snapshot posts (a title and a link, nothing else) live on the link's thumbnail: the Rift "rising cards"
snapshot gets about 2,000 views a day each. Our Hot 100 image was a text list. It now draws the #1 riser large with its
TCGplayer photo and #2 to #6 beside it with theirs, each with its real 7-day rise and price, from the same `hotChart` the page
lists. The photos (TCGplayer's 200-pixel images) are fetched when the image is drawn, once a day (ISR, a day), each with a
six-second timeout and kept only as PNG or JPEG (`src/lib/og-photo.ts`); a photo that fails draws a plain tile. Every other
share image stays text only (the Vercel cost cap, 2026-11-08): this is the one a link post lives on.

## 2026-11-20: A Santa hat on the logo and lights under the header

**Owner, 2026-11-20:** "change the logo for all of our websites so that it's Christmas themed now. Put a Santa hat on top
of the logos … and add some decorations here and there, like some Christmas lights … and yeah, Santa Claus." The owner
asked for hats and lights by name, so they come back after the 2026-11-08 tone-down, kept to the header.

- The logo mark wears a Santa hat (class `xmas-cap` on its wrapper), a string of lights hangs under the sticky header
  (`xmas-garland`), and the home page's gift-guide line, where there is one, gets a small Santa. All of it is the
  `xmas-logo` block in `globals.css`, the same block on every Compare site (RiftCompare's DECISIONS has the history).
- CSS only: three inline SVG data URIs (~2.5 KB of stylesheet), no request, no script, no animation. Every piece is
  `position: absolute` and `pointer-events: none`: no layout shift, no tap caught, nothing in the server HTML changes
  but two class names, so titles, metadata and structured data are untouched. Favicons and share images are unchanged.
- Off switch: `CHRISTMAS_FESTIVE_LAYER` (`lib/season.ts`, the `data-festive` attribute on `<html>`); the Christmas window
  also ends it on 27 December by itself. Remove after New Year: delete the block and the two classes.

## 2026-11-22: Bot rules never untag a real person

The owner (22 Nov): "make sure that there are literally zero false negatives when you filter bots, and false positives are okay."
A buy link sent untagged to a real person is a lost sale; a bot sent tagged costs nothing we can see. `lib/bot-click.ts` had
untagged anything with no Accept-Language, no Sec-Fetch-Mode, or a Sec-Fetch-Site of "none" or "cross-site". Real people
send all of those: iOS before 16.4 and some in-app browsers send no Sec-Fetch-*, and a link opened from Discord, an email, a
pasted URL or a translate proxy is "none" or "cross-site". "yandex" and "baidu" also matched real browsers' UAs (YaBrowser
builds, baiduboxapp). Now `looksLikeBot` (the one thing that untags) is only an empty User-Agent or a self-named crawler or
script; the header checks moved to `suspectClick`, which at most leaves a click out of the server-side click log, never the tag.
The 10-14 Nov crawler with full browser headers will reach the networks tagged again: accepted by the owner's rule.

## 2026-11-23: "Is it worth it?" and the set pages are written from each product's own data (SEO quality pass)

A live audit of the sitemap's pages on 23 Nov (random pages per type, `<main>` text without header, footer, nav and forms;
5-word shingles shared by more than a fifth of the sample counted as template) found the product pages of this engine thin:
a median of 57 words of a page's own on YGO Compare, 69 on TCG Prices, against 653 on DexCompare. The
"Is it worth it?" section was one templated sentence on every product page.

`lib/buyer-read.ts` (pure, the same file as YGO Compare's and TCG Prices'; `tests/buyer-read.test.ts`) now writes it from
the product's own data: each market's in-stock store count, cheapest and dearest and what the gap saves; the cheapest
US-dollar store against TCGplayer's market price (never converted); one store versus many, sold out, pre-orders only;
TCGplayer's lowest listing and the cheapest US eBay Buy It Now (never counted as stores); TCGplayer's price since we started
recording it, its tracked range and where today sits; the set's release and age, the product's rank among the set's priced
sealed products and how many of its cheapest pack it costs (a price ratio, never a claim about contents). `setRead` adds
"<set> prices at a glance" under each set page's grid the same way. Nothing is said without data on the render to back it. Judge on 1 to 8 Dec against 3 to 9 Nov.

## 2026-11-26: The header's string of Christmas lights is removed (owner)

Owner, 2026-11-26: "I don't really like the Christmas lights on the very top." The string of lights hanging under the header
(2026-11-20) is removed on every Compare site: the `.xmas-garland::after` rule is gone from the `xmas-logo` block in `globals.css`
and the class is off the header. The Santa hat on the logo stays, and nothing else of the Christmas layer changes.

## 2026-11-25: The home ad block moves mid-page, and a TCGplayer column fills the empty right side on very wide windows (owner)

Owner, 2026-11-25: "Why are the display ads at the very bottom of the site? … there's so much space on the left and the right
side of the website." Ported from YGO Compare and Gundam Compare (same day):

- The home page's one ad block (`InlineAds`) moves from under the FAQ to mid-page: after the deals, sealed and the newest set,
  before the reviews, guides and questions. Never under the hero, never above a price.
- `GutterAds.tsx`: from 1900px wide, one slim, labelled column of the import's own TCGplayer tiles sits in the empty space right
  of the page's 1392px content, inside `<main>` (now `relative`), never over the sidebar, the page, the header or the footer; its
  card is sticky under the header. A light-ad site: TCGplayer only, right only, never eBay or Amazon. Browser-only (CLS 0), never
  for ad-free members, the app or the ad-free pages (`AdRouteGate`), rel sponsored through /go under `gutter-tcg`, skipping the
  banner's products (`pastBanner`). Not the old side rail: the page keeps its full width. `tests/card-ads.test.ts` pins it.

## 2026-11-26: Merged into TCG Prices

The owner asked whether to split BandaiCompare into one site per game or merge it into TCG Prices ("Bandai Compare
literally has earned us nothing"). Four weeks to 22-23 Nov: A$4 earned, 299 visitors, 1 buy click; the best page in
Google had 19 impressions and no click. TCG Prices already had the three games as game hubs (357 products to our 219,
202 of ours under the same slug) and already took this site's store prices. New per-game sites would start from zero
(no new site before 18 Jan). Merged.

- Every page 301s, one hop, to its TCG Prices twin: `data/redirects/tcgprices.json` (frozen, 508 paths: 389 to the same
  path there, sets with no sealed product there and the 17 old Digimon products TCG Prices culled to the game's hub, the
  three evergreen guides to the same guides, which moved there) through `next.config.js`, then every other path to the
  same path on tcgprices.app. `/card/<slug>` stays with the card page, which sends a retired single or culled product
  through the same map (`lib/merged.ts`). `tests/merged.test.ts` pins it.
- Stays on this host: `/alert-feed.json` (RiftCompare's sister alerts still read it for the alerts people already have),
  `/api/*` (the eBay deletion hook), `robots.txt`, `sitemap.xml` (so Google recrawls the old URLs and sees the 301s),
  `/go`, `ads.txt`, the IndexNow key.
- The daily import, store probe and ops monitor keep running: TCG Prices reads this repo's prices and store list for
  Union Arena, Fusion World and Digimon (`sisters.ts` there), the 100 eurozone shops of today included. The Monday
  release stays, for the alert feed and the sitemap. The domain keeps renewing.
- The ops monitor's "Merged into TCG Prices" check fails if `/`, a game hub or a sealed hub stops 301ing there.

## 2026-11-29 — Prime Protector is asked for prices as Austria

Prime Protector (primeprotector.at), one of the eurozone shops of the EU sweep (2026-11-26), failed the import's currency
check every day since: asked with `?country=ES` (the eurozone default in `countryOf`) its Shopify Markets answers in US
dollars, so the import refused it. Asked as `AT` it charges EUR (Gundam Compare #281, MTG Compare). Its row now carries
`country: "AT"`; every other eurozone store keeps ES (`tests/store-country.test.ts`). The currency check is unchanged.

## 2026-11-29 — European shops' Display and Booster titles (the feed TCG Prices reads)

As YGO Compare, Gundam Compare and TCG Prices the same day. This import is still the store price feed for TCG Prices'
Union Arena, Fusion World and Digimon, and the 26 Nov EU sweep's shops say "Display" for the booster box and a lone
"Booster" for one pack. `sealedTitle` in `lib/import/match.ts` spells those out, and `matchSealed` tries it ONLY when the
title as written matched nothing (no earlier match moves). Because three games share one index, a spelled-out title that
names a game (Union Arena, Dragon Ball / Fusion World, Digimon) must land on that game's product: "Dragon Ball Super: Wild
Resurgence (BT21) - Display" is not Digimon's Resurgence box. A bare upper-case DE/FR/IT/ES/PT refuses.

Two refusals found on the way: `isForeign` now reads a bracketed "(DE)", "[FR]" (`FOREIGN_TAG`; inside FOREIGN's `\b…\b`
it never matched after a space) and the German and Spanish names of languages ("Japanisch", "Japonés", "Japonais"…), so a
"24er Display Japanisch" can never sit on the English box's page. On the 723 probe sample titles: 39 English listings
now match, no earlier match changed.

## 2026-12-05: Paid rows blend in as ordinary price rows

2026-12-05, owner (Bill): paid rows blend in as ordinary price rows at the top; only the Best price tag and a small Ad tag remain; no coloured or larger pinned rows.

The eBay, TCGplayer and Amazon rows keep their place above the stores and wear the store rows' button classes. A paid row is never tinted, and the blue TCGplayer and "Ad" buttons are gone from the table. The "Sponsored" labels on the strips near the table are now "Ad".

## 2026-12-22: A listing under a product's name that is something else

TCG Prices shows this import's prices for Digimon, Union Arena and Fusion World, and 13 of the 582 lowest were not the product: a US$0.40 single card
as the Time Stranger Promo Pack, tournament winner and dash packs at £3.95 as three booster packs, one pack at C$5.99 as a case of Animal Colosseum
boxes, a £20.95 "Special Limited Set Booster Box LM06 - Billion Bullet" as the Special Limited Set. Gundam, Lorcana, Cyberpunk and YGO Compare had the
same fault and got the same file today. All 5,282 sealed listings of today's shops were read through the new rules: 206 are refused, each read by eye.

- **`lib/import/stray.ts`** asks after a sealed match whether the listing IS that product, and can only refuse: a card's whole name in front (the import
  reads every TCGplayer card name, `cardNames`), "Near Mint - Foil" as the option, one pack on the case's page, "in store only", "dented", a ticket. New
  here, and to be copied to the four others: other packs that carry a set's name (double, winner, dash, power-up, upgrade and memorial packs, index
  cards), and names that are only shop words. There are cards called "En" and "Release"; without that, "Digimon Card Game EN - Machine Black ST5 Starter
  Deck" would have gone.
- **A title that names a game is that game's product**, also as written (`namesAnotherGame` in `lib/import/match.ts`; since 29 Nov it was asked only of
  the spelled-out title). Dragon Ball Super Masters' Wild Resurgence stood on Digimon's Resurgence, a Union Arena box on a Digimon set, One Piece's
  Awakening of the New Era on New Awakening: 58 listings, seven of them in stock. "DBS" is Dragon Ball too.
- **A Digimon code is found**: TCGplayer writes "LM-06", shops "LM06", so no Digimon title was ever checked against its own set's code.
- The import's log counts them per shop ("left out (another item under a product's name)").
- Undo: the `strayListing` block in `scripts/import-all.ts`, the two `namesAnotherGame` calls, the hyphen in `setCodesInTitle`. `tests/stray.test.ts`,
  `tests/match.test.ts`.

## 2027-01-01: The feed is read twice a day, not once

Owner: "can we update our price that are not ebay prices twice as frequently as currently pls? expecially tcgplayer".

- `refresh-prices.yml` gains a run at 15:17 UTC. No Amazon call, no release (Mondays included), no eBay (off on every schedule here).
- It is the price feed TCG Prices reads for Union Arena, Fusion World and Digimon. Undo: delete the added cron line.
