// Listings that carry a sealed product's name and are something else. Every title is a real shop's, read on 2026-12-22.
import test from "node:test";
import assert from "node:assert/strict";
import { cardNames, strayListing } from "../src/lib/import/stray";

const CARDS = cardNames(
  [
    "Dan Yuki", "Inori Misono", "DemiDevimon", "BlackWarGreymon", "BP Counter (Black) (B)", "Shin (Mini) : DA", "Son Goku (Mini) : DA", "Wicked Soul Discovered",
    "Vegeta", "Paragus (Dragon Ball Pattern)", "Loogamon", "En", "Release", "X", "Hero", "Rubeusdramon", "Gallantmon", "Limit Ultra Kamehameha, Mighty Blast", "Petrification", "Hinukamuy",
  ],
  "Union Arena, Dragon Ball Super Fusion World and Digimon",
  ["Resurgence Booster", "Cyber Eden", "Starter Deck 6: Son Goku (Mini)"],
);
const why = (title: string, product: string, option = "") => strayListing(title, option, product, CARDS);

test("a title that opens with a card's name is that card, not the pack it comes from", () => {
  for (const [title, product, option] of [
    ["Dan Yuki [P] (Digimon Story: Time Stranger Promo Pack) [Promotional Cards]", "Time Stranger Promo Pack", "Near Mint Foil"], // US$0.40, the cheapest "pack" in the US
    ["Digimon TCG: Inori Misono (Digimon Story: Time Stranger Promo Pack) - Digimon Promotion Cards", "Time Stranger Promo Pack"],
    ["BlackWarGreymon (Resurgence Booster Reprint) [Resurgence Booster]", "Resurgence Booster Pack", "Near Mint Foil"],
    ["BP Counter (Black) (B)  - UP01BT GODDESS OF VICTORY NIKKE Precious Booster", "GODDESS OF VICTORY: NIKKE Precious Booster Pack", "Near Mint"],
    ["Shin (Mini) : DA (Bonus Pack Alternate Art) [Starter Deck: Son Goku (Mini)]", "Starter Deck 6: Son Goku (Mini)", "Near Mint Holofoil"],
    ["2026 DBS CG—Wicked Soul Discovered (DB Pattern) #069 Story Booster 01—C Foil", "Story Booster 01 Booster Pack"],
    ["2026 Dragon Ball Super Card Game—Vegeta #071 Story Booster 01—Secret Rare Foil", "Story Booster 01 Booster Pack"],
    ["2026 DBS Card Game—Paragus (Dragon ball Pattern) #047 Story Booster 01—C Foil", "Story Booster 01 Booster Pack"],
    ["Loogamon (Legend Pack 2024) (Loogamon) [Blast Ace] Foil", "Blast Ace Booster Pack", "Near Mint"],
  ])
    assert.match(why(title, product, option) ?? "", /^the card "/, title);
  assert.equal(why("Limit Ultra Kamehameha, Mighty Blast (Championship 2025 Finals Premium Pack) Single Card", "Ultra Limit Booster Pack"), "one card");
  assert.equal(why("Petrification (Box Topper) [Time Stranger]", "Petrification (Box Topper)", "Near Mint - Foil"), "one card");
});

test("the rest of what a shop sells under a product's name", () => {
  for (const [what, title, product, option] of [
    ["another product", "Digimon TCG: Blast Ace Double Pack Set", "Blast Ace Booster Pack"],
    ["another product", "Double Pack Set Volume 2 - Exceed Apocalypse (DP02)", "Exceed Apocalypse Booster Pack"],
    ["another product", "Digimon Card Game - Winner Pack - Blast Ace", "Blast Ace Booster Pack"], // GBP 3.95, the cheapest "booster" in the UK
    ["another product", "Digimon Card Game - Double Diamond Dash Pack", "Double Diamond Booster Pack"],
    ["another product", "Digimon Card Game - Great Legend - Power Up Pack", "Great Legend Booster Pack"],
    ["another product", "Digimon Card Game - Chain of Liberation - Upgrade Pack", "Chain of Liberation Booster Pack"],
    ["another product", "Digimon Card Game - Secret Crisis - Movie Memorial Pack", "Secret Crisis Booster Pack"],
    ["another product", "Digimon - Index Card - Player 1 (Release Special Booster Ver 1.5)", "Release Special Booster Ver.1.5 Booster Pack"],
    ["another product", "Starter Deck 07: Gallantmon Index Card (Guilmon) [Starter Deck: Gallantmon]", "Gallantmon Starter Deck", "Near Mint"],
    ["one pack of it", "Digimon Animal Colosseum Booster Box / Case SALE! Pack", "Animal Colosseum Booster Box Case", "Pack"],
    ["not the product", "Special Booster 2.0 Release Event ticket - Sun, 3 Nov 2024", "Release Special Booster 2.0 Pack"],
    ["not posted", "DIGIMON: CYBER EDEN BOOSTER BOX BT22 - INSTORE ONLY", "Cyber Eden Booster Box"],
    ["not posted", "Union Arena: Goddess of Victory NIKKE Precious Booster Box [ UP01BT ] In-Store Pick Up", "GODDESS OF VICTORY: NIKKE Precious Booster Box"],
    ["damaged", "Dragon Ball Super - Fusion World Manga 01 Booster Box (dented)", "Manga Booster 01 Booster Box"],
  ])
    assert.equal(why(title, product, option), what, title);
});

test("the products themselves stay, also where a card is called En, Release or like the deck", () => {
  for (const [title, product, option] of [
    ["Dragon Ball Super Card Game - (EN) Fusion World Son Goku (mini) Starter Deck FS06", "Starter Deck 6: Son Goku (Mini)"],
    ["Dragon Ball Super Card Game - (EN) Fusion World Raging Roar FB03 Booster Pack", "Raging Roar Booster Pack"],
    ["Digimon Card Game EN - Machine Black ST5 Starter Deck", "Machine Black Starter Deck"],
    ["Digimon Card Game - Release Special Booster Ver.2.0 Booster Pack", "Release Special Booster 2.0 Pack"],
    ["Starter Deck Gallantmon ST-7 - Digimon Card Game - EN", "Gallantmon Starter Deck"],
    ["Digimon Card Game - Rubeusdramon ST25 - Starter Deck", "Rubeusdramon Starter Deck"],
    ["Digimon Card Game - BT09 - X Record Booster Pack", "X Record Booster Pack"],
    ["Digimon Card Game - Hero of Hope ST21 - Starter Deck", "Hero of Hope Starter Deck"],
    ["Starter Deck 8: Vegeta (Mini) Super Saiyan 3", "Starter Deck 8: Vegeta (Mini) Super Saiyan 3", "Vegeta (Mini) Super Saiyan 3"],
    ["2023 Digimon Card Game: Resurgence (RB01) Booster Pack", "Resurgence Booster Pack"],
    ["Digimon - Starter Deck - Dragon of Courage", "Dragon of Courage Starter Deck"],
    ["Union Arena TCG: UE25BT—My Hero Academia Special Booster Pack", "My Hero Academia Special Booster - Booster Pack"],
    ["Union Arena Re:ZERO -Starting Life in Another World- [UE24BT] Booster Pack", "Re:ZERO -Starting Life in Another World- - Booster Pack", "Booster Pack"],
    ["Digimon Card Game Next Adventure BT07 Booster Box / 24 Packs", "Next Adventure Booster Box"],
    ["Union Arena Tokyo Ghoul Starter Deck UE18ST Bandai Trading Card Game TCG with 50 Card Pre-Constructed Deck, Promo Pack, Action Point Cards", "Tokyo Ghoul - Starter Deck"],
  ])
    assert.equal(why(title, product, option), null, title);
});
