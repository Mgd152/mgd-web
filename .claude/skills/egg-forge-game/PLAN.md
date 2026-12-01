# Egg Forge (working title) — Game Design Plan

A Roblox pet game. Players go down a mountain, push raw eggs up to the summit, smash them with a hammer to raise their rarity at the risk of breaking them, then hatch pets that earn money.

The game is in English. All in-game text uses the terms in the glossary below.

Tags used in this document:
- **[DECIDED]** the owner decided this.
- **[PROPOSED]** proposed by Claude; the owner has not objected but has not explicitly confirmed. Every number is in this group and **none has been playtested**.
- **[OPEN]** not decided.

UI follows the separate `brick-sim-ui` skill, which is shared across games and does not depend on this document.

## Glossary (in-game terms)

| Term | Meaning |
|---|---|
| Raw | The lowest tier; every egg picked up on the map is a Raw egg |
| Rare, Epic, Legendary, Mythic, Divine | Tiers reached by smashing. Divine is the last tier |
| Mutated | The form above Divine, reached from a max-size Divine egg |
| Strange Egg | A raw egg that spawns already mutated |
| Smash | A hammer hit on the anvil |
| Miss / Break / Jackpot / Mega Jackpot | Outcomes of a gamble hit |
| Leg Power | The single trainable stat |
| Leg Machine | The training machine in the pen |
| Anvil, Pen, Incubator, Index, Guardian | As named |

---

## 1. One-line tutorial

"Push a raw egg up to the anvil. Smash it to make it rarer. Stop whenever you want. If it breaks, it's gone."

## 2. Core loop [DECIDED]

1. From the summit, slide down into a zone.
2. Touch a raw egg; it attaches in front of you. Push it up the slope to the summit.
3. Put it on the anvil and smash: the egg grows, and at full size it pops into the next tier.
4. Choose to hatch now or keep smashing. If it breaks, the egg is lost.
5. Place it in an incubator in your pen; it hatches into a pet that earns money per second.
6. Train on the Leg Machine while eggs incubate. Money buys hammers, machines and pen slots. Go to a deeper zone.

Things the game does **not** have [DECIDED]: rebirth, free egg gifting, pet trading.

Base requirements [DECIDED]: fun with a single player; a newcomer understands the game from the tutorial alone; gacha that makes players curious, with rare things many players want to hunt.

---

## 3. Map

### Layout [DECIDED]

```
                    [ SUMMIT ]
        plaza: anvils, shop, Index, Leg Machine
        player pens in a ring (safe zone)
              /            |            \
           zone A        zone B        zone C        tier 1
              |         /    \            |
           zone D    zone E  zone F    zone G        tier 2
              |                 |          |
            ???               ???       zone H       tier 3

        [ EVENT PLOT ] next to the plaza
        [ WORLD 2 PORTAL ] on the plaza
```

- Players start at the top. Zones branch downhill. Go down for eggs, push them up.
- Each zone has its own name, color and egg type named after the zone (for example Jungle Egg, written in jungle green).
- Raw eggs are scattered everywhere in a zone.
- An egg from a lower tier must be pushed through the tiers above it to reach the summit.

### Details [PROPOSED]

- Uphill routes: mostly gentle slope with **rest ledges** at intervals; a few steep sections as shortcuts beside a longer safe line.
- One hazard style per zone (mud that slows, narrow bridges, slippery ice, lava edges, low gravity).
- Way down: slides from the summit to each zone the player can reach.
- Deeper inside a zone, raw eggs are denser and the Strange Egg chance is higher.
- Several ways up to the summit rather than one gate, to reduce ambushes.

### Stopping newcomers from skipping ahead [PROPOSED]

No locked gates. Anyone may walk into any zone and look. Each egg type shows "Needs Leg Power N"; **without enough Leg Power the egg will not attach**. (It must be a hard block, not a slowdown; otherwise a high-level player drops a good egg next to the gate for a newcomer, which is gifting in disguise.)

### Expansion [PROPOSED]

- Append new zones at the end of a branch (each branch at most 3 deep); every branch ends in a "???" path.
- One empty plot next to the plaza for holiday event zones.
- World 2 through a portal, unlocked by completing a share of World 1's Index (Mutated slots do not count).

### [OPEN]

Number and names of zones at launch.

---

## 4. Pushing eggs

### [DECIDED]

- An egg is about the character's size or slightly smaller.
- The egg **attaches to the player while pushing; no physics**.
- There is a single stat, **Leg Power**, trained on **one Leg Machine**.

### [PROPOSED]

- Touching a raw egg attaches it in front of you. One egg per player. A button drops it; a dropped egg stays where it is.
- While pushing you move slower, depending on egg weight versus Leg Power; slower again on slopes.
- You cannot swing the hammer while pushing; drop the egg first.
- When hit, the egg detaches and slides back to the nearest rest ledge. Whoever touches it first (with enough Leg Power) pushes on.
- An egg belongs to whoever carries it through the summit gate.
- An egg is lost only when its pusher is knocked into a river, lava or the void while attached, or when it breaks on the anvil.
- Abandoned eggs despawn after a while.
- The server sets the egg's position from the pusher and still validates climb time per egg against cheating.

### Leg Machine [PROPOSED]

- Leg Power sets how heavy an egg you can push, how fast you push uphill, and how fast you run empty-handed.
- Standing on the machine trains passively (AFK allowed). Timed taps train faster. Nearby pets add a bonus.
- Machines come in tiers bought with in-game money. Each tier has a cap, so idle training cannot skip zones.

---

## 5. Eggs and tiers

### [DECIDED]

- An egg from a harder zone is inherently better (higher base income), but it is only a raw egg.
- Every egg starts at the lowest tier. Smashing raises it.
- Tier ladder: **Raw → Rare → Epic → Legendary → Mythic → Divine**. Divine is the last tier.
- Smashing makes the egg **grow**, with **glow and effects increasing**; at full size it **pops into the next tier's form**. A break loses the egg.
- An unsmashed raw egg can still hatch, into a **junk pet**.
- The egg's name is written in the zone color; the tier is written in the tier color.
- The **Mutated form** is the peak of a normal egg smashed all the way. Its multiplier is **double Divine**. The egg scales **×100**, with effects.
- Income multiplies by zone; the best zone's multiplier must be huge.
- Divine is hard to reach, so its value must be high.

### Preventing misunderstanding [PROPOSED]

Players must not think rarer eggs already exist on the map to hunt for.

- The lowest tier is called **RAW**, never Common. No tier word ever appears on the map.
- Label on a map egg: zone name, `RAW ○○○○○○`, "Take it to the anvil".
- All raw eggs in one zone look identical: dull, no glow. Color and light appear only on the anvil.
- Unskippable first 30 seconds: push one raw egg, land two guaranteed hits so it pops to Rare, then show the two buttons HATCH / SMASH.
- A board next to the anvils draws the six-tier ladder: "Any raw egg can reach Divine".

### Tier multipliers [PROPOSED]

| Tier | Multiplier |
|---|---|
| Raw (junk pet) | ×1 |
| Rare | ×3 |
| Epic | ×10 |
| Legendary | ×40 |
| Mythic | ×200 |
| Divine | ×5,000 |
| Mutated | ×10,000 |

### Zone base income [PROPOSED]

Accelerating: $1 → $10 → $250 → $15K → $2.5M per second. Large numbers are abbreviated (K, M, B, T, Qa).

**Income per second = zone base × tier multiplier × color variant.**

A Divine from zone N is worth about an Epic from zone N+2. A cheap-zone Divine is worth showing off but does not beat deep-zone eggs.

### Egg size by tier [PROPOSED]

Raw ×1, Rare ×1.2, Epic ×1.5, Legendary ×2, Mythic ×4, Divine ×4–5 (still on the anvil), Mutated ×100 (rises into the sky, hangs over the pen while incubating, visible to the whole server, sky tinted by the zone color, server-wide announcement).

---

## 6. Smashing

### [DECIDED]

- A hit can: succeed, **Miss**, **Break**, or **Jackpot**.
- The higher the tier, the higher the Break chance and the higher the Jackpot chance.
- **Size hits are safe** (grow or Miss only). **The hit that pops the egg into the next tier is the gamble.**
- **A max-size Divine needs one final gamble hit** to become Mutated. A break loses it.
- Jackpot has two levels, as in the table below.

### Gamble hit odds [PROPOSED]

| Egg is at | Tier up | Miss | Break | Jackpot | Mega Jackpot |
|---|---|---|---|---|---|
| Raw | 65% | 22.9% | 10% | 2% | 0.1% |
| Rare | 55% | 21.7% | 18% | 5% | 0.3% |
| Epic | 42% | 19.4% | 30% | 8% | 0.6% |
| Legendary | 28% | 14% | 45% | 12% | 1% |
| Mythic | 15% | 3% | 60% | 20% | 2% |

| Egg is at | Jackpot | Mega Jackpot |
|---|---|---|
| Raw | Jump 3 tiers (Legendary) | Straight to Divine |
| Rare | Jump 3 tiers (Mythic) | Straight to Divine |
| Epic | Straight to Divine | Divine at max size |
| Legendary | Straight to Divine | Becomes Mutated |
| Mythic | Divine at max size | Becomes Mutated, guaranteed the rarer pet |

With this table roughly 1 raw egg in 14 survives to Divine. Odds of the final Divine gamble: **[OPEN]**.

### Details [PROPOSED]

- The next hit's odds are always on screen before the player commits.
- Every hit costs money; cost rises with tier. The wooden hammer is free on the first tiers. The Divine gamble hit is the game's biggest money sink.
- Only 2–3 size hits per tier, or a timing bar (a well-timed hit grows two steps), so this phase is not a chore.
- Miss = nothing happens; only the hit's cost is lost.
- On Break, the silhouette of the pet that would have hatched flies up and away.
- Jackpot: the egg flashes gold and pops through each tier in sequence. Mega Jackpot: white screen, rainbow text, server-wide announcement.
- Each player has their own anvil in the pen; plaza anvils are for showing off.
- Better hammers improve smashing odds.
- Balance note: in pure money terms, gambling from Mythic to Divine always beats stopping. If everyone smashes to the end, lower the Divine multiplier or raise the Mythic Break chance.

---

## 7. Incubating, hatching, gacha

### [PROPOSED]

- Incubation time grows with tier (about 10 seconds to 4 hours). Faster during in-game night; helper pets shorten it; incubator slots are limited.
- Incubating eggs and pets in a pen cannot be taken by anyone.
- The hatch reveals in beats: silhouette → which pet → color variant → the "1 in X" number and a server announcement if rare enough.
- Hatch gacha: which pet within the tier, then color variant (Gold 1/20, Rainbow 1/100, Dark 1/1,000). No Huge/Titanic; "size" belongs to eggs only.

### Index

- One page per zone: the first slot is the junk pet, then pets per tier, and **the last two slots are the two best pets, which come only from the Mutated form** [DECIDED]; they show as silhouettes until owned.
- Completing a page gives a small permanent income bonus [PROPOSED].

---

## 8. Spare pets: selling and fusing

### [DECIDED]

- Spare pets can be **sold at the shop** for money.
- Pets can be **fused**.
- **No trading.**

### [PROPOSED]

- Fuse 3 identical pets to raise the color variant by one.
- Pen slots are limited and are the economy's main brake; more are bought with in-game money.

---

## 9. Mutated eggs and shop eggs

### [DECIDED]

- **Pre-mutated eggs** exist. They skip the tier ladder and **only need size hits to max**.
- Buying eggs in the shop can yield a mutated egg.
- **No free egg gifting.** Gifting is only possible with Robux. Gifting 50 eggs to a newcomer lets them progress fast.
- Shop eggs are a **limited line**; **a new egg every 2 weeks**.
- Each run is **one Index page of 10–12 pets**.

### [PROPOSED]

- Strange Egg on the mountain: occasionally a raw egg spawns already mutated (about 1/2,000, higher in deeper zones). It looks unlike any other raw egg, the whole zone can see it, and guardians chase harder while it is pushed. The owner accepts that players will server-hop to hunt it [DECIDED: leave it].
- A mutated egg starts at Divine; size hits to max turn it Mutated. A mutated egg bought from the shop cannot break; a Miss only costs the hit.
- Shop eggs go straight to the pen, need no pushing, and are smashed like any egg.
- Each egg is sold for 14 days and then removed forever; never sold again. On holidays a special egg replaces it and comes with an event zone.
- A 12-pet page: Raw 1, Rare 3, Epic 2, Legendary 2, Mythic 1, Divine 1, Mutated 2. Completing it gives a permanent badge. Missed slots stay empty forever, with the date.
- Limited pets take their base income from the owner's deepest zone, fixed at hatch time; limited eggs must be hatched before the run ends.
- The shop shows the next egg as a silhouette with a countdown. One free egg per run through a quest.
- Robux also sells utilities: ×2 training, ×2 cash, ×2 luck server-wide, extra incubator, VIP.

### [OPEN]

- Whether gifted eggs take their base income from the receiver's zone or the giver's. By receiver, a newcomer gets 50 permanently weak pets, which contradicts "progress fast". Claude suggests the giver's.
- Whether non-paying players can earn more limited eggs through quests.

---

## 10. Hammer, PvP, guardians

### [DECIDED]

- Players **always have a hammer** and use it to **hit each other**.
- **Guardians cannot be hit.**
- No newcomer protection zone is needed: tier 1 eggs are junk and not worth stealing.

### [PROPOSED]

- Hitting a player: knockback, about 1 second stun, the egg detaches. No health, nobody dies.
- Eggs never break from being hit.
- Hammer cooldown about 2 seconds; 3 seconds of immunity after being hit; the plaza and pens are safe zones.
- All hammers knock back equally; better hammers differ only in smashing odds.
- Guardians patrol the whole zone, telegraph attacks about 1 second ahead, have a leash range, and can be outrun with enough Leg Power. First-zone guardians are slow and easy to dodge.
- The hammer also hits NPC thieves and breaks rolling rocks.

---

## 11. Solo play [requirement DECIDED, details PROPOSED]

No part of the loop needs another person: guardians, rolling rocks, NPC thieves that go for dropped eggs, NPC pushers on the same routes, timed events (egg rain, Strange Egg alert), training while eggs incubate.

Because pushing has no physics, the climb is only fun through guardians, hazards, hammers and route choice. In solo play the first two must be built carefully.

---

## 12. Future updates [PROPOSED]

Cheapest first: limited egg every 2 weeks → new color variant (multiplies every existing pet) → new hammers and anvils → event zone → new zone at a branch end → new world.

Get right from the start: content lives in data tables, not hard-coded; pets are assembled from parts (body, ears, horns, wings, colors) so a 12-pet page is one palette plus two or three new parts.

---

## 13. Roblox rules (verify against current policy before launch)

- Random items paid for with Robux must disclose their odds, including the mutated-egg chance, and must be disabled in countries that restrict them.
- In-game gifting usually needs the receiver in the same server, or a stored pending gift.

---

## 14. Known risks

- Pushing is now just walking slower with an egg attached. If guardians and hazards are bland, the climb becomes a wait.
- Without rebirth, money only goes up; there must be enough sinks or long-time players buy everything.
- Solo developer: 12 pets every 2 weeks is only feasible with part-based pets. Prepare 3 runs before launch.
- Server-hopping for Strange Eggs (accepted).
- The ×100 sky egg: no rule yet for where it hangs when several exist, or how it persists when its owner leaves.

---

## 15. Build order

1. Grey-box test: one slope, two rest ledges, one guardian, one bot with a hammer, one attached egg. If it is not fun, stop and fix it.
2. Anvil: size hits, gamble hit, Break, Jackpot, egg growing and popping into tiers.
3. Incubate, hatch, pet income, pen, selling and fusing.
4. Leg Machine, Leg Power, the first two zones.
5. Shop, limited eggs, Index.
6. Remaining zones, events, Strange Eggs, Robux store.

Build an economy simulator (odds, prices, hours played) before locking numbers.

## 16. Screens (per `brick-sim-ui`)

HUD (money, Leg Power, zone requirement hint), Anvil (egg center stage, size bar, odds for the next hit, HATCH / SMASH buttons, hit cost), Hatch reveal, Shop with the limited egg banner and gift buttons, Index (zone pages and limited pages), Leg Machine and hammer upgrade, Sell and Fuse, Settings. There is no Rebirth screen.
