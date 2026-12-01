---
name: egg-forge-game
description: Game design for "Egg Forge" (working title), a Roblox-style pet game where players push raw eggs up a mountain, smash them on an anvil with a hammer to grow and evolve them through rarity tiers at the risk of breaking, then hatch pets that earn money. Fun solo, PvP with hammers in deeper zones, gacha, biweekly limited eggs. Use when designing, balancing, scripting or building UI/prototypes for this game.
---

# Egg Forge (working title)

Decisions below were made with the owner and are settled unless marked **proposed** (numbers nobody has playtested) or **open**. Build all UI with the `brick-sim-ui` skill.

## One-line tutorial

"Push a raw egg up to the anvil. Smash it to make it rarer. Stop whenever you want. If it breaks, it is gone."

## Core loop

1. Slide down from the summit into a zone.
2. Walk into any raw egg: it **attaches in front of you** and you push it uphill. No physics; the egg is welded to the pusher and moved by the server.
3. At the summit, put it on an anvil and **smash**: it grows; at full size it pops into the next tier.
4. Hatch now or keep smashing. Break = egg lost.
5. Incubate in your pen, hatch, the pet earns money per second.
6. Train Leg Power while eggs incubate; buy better hammer, machine, pen slots; go deeper.

No rebirth. No free egg gifting or transfer between players.

## Map

- **Summit plaza (safe zone)**: anvils in the middle (smashing is a public show), shop, Index, leg machine, player pens in a ring.
- **Branches run downhill** from the summit; branches can fork. Zones sit in tiers: tier 1 next to the summit, deeper tiers below. An egg from tier 3 must be pushed through tiers 2 and 1.
- **Raw eggs are scattered everywhere** in a zone and respawn; all raw eggs of one zone look identical. Deeper inside a zone = denser eggs and a higher Strange Egg chance.
- Uphill routes: mostly gentle slope with **rest ledges**; short steep shortcuts beside a longer safe line. Hazards per zone (mud, narrow bridges, ice that will not hold the egg, lava edges, low gravity).
- Fast way down: slides from the summit to every unlocked zone.
- Gating is physical: anyone may walk into any zone, but heavier eggs need more Leg Power ("Needs Leg Power 200"). No locked gates inside a world.
- Expansion: append zones at the end of a branch (keep each branch ≤ 3 deep), a locked "???" path at every branch end, one empty **event plot** by the plaza, and **World 2** behind a portal unlocked by Index completion.

## Pushing (no physics)

- Touching a free egg attaches it to you (one egg per player). A button drops it; a dropped egg stays where it is.
- While attached you move slower: speed depends on egg weight vs Leg Power, and drops further on slopes. Too little Leg Power = you barely move.
- You cannot swing the hammer while pushing; drop the egg first.
- Getting hit (player hammer, guardian, hazard) detaches the egg and the server slides it back to the nearest rest ledge. Whoever touches it next owns the push.
- An egg belongs to whoever carries it through the summit gate.
- Eggs are lost only when their pusher is knocked into a kill area (river, lava, void) while attached, or on the anvil.
- Because position is server-set, teleport and speed cheats on eggs are not possible beyond normal character checks; still validate climb time per egg.

## Eggs and tiers

- Zone decides the egg's name, color and base income. Name is written in the zone color ("FROST EGG").
- Every egg starts as **RAW** (never call it Common, never show a rarity word on the map). Label on the map: zone name, `RAW ○○○○○○`, "Take it to the anvil". Raw eggs are dull and unlit.
- Tier ladder made on the anvil: **Raw → Rare → Epic → Legendary → Mythic → Divine**. Divine is the last tier.
- A Raw egg can be hatched as-is into that zone's junk pet (first Index slot of the zone).
- Visuals escalate per tier: bigger, more glow, rays, particles; the shell keeps the zone's pattern.
- **Mutation**: a Divine egg at max size can take one final gamble to become the **Mutated form**: income ×2 of Divine, egg scales ×100 and floats in the sky over the owner's pen while it incubates, server-wide announcement.

Income per second = zone base × tier multiplier (× color variant).

| Tier | Multiplier (proposed) |
|---|---|
| Raw (junk pet) | ×1 |
| Rare | ×3 |
| Epic | ×10 |
| Legendary | ×40 |
| Mythic | ×200 |
| Divine | ×5,000 |
| Mutated | ×10,000 |

Divine is deliberately a big step (25× Mythic) because few eggs survive to it; Mutated is always 2× Divine. A Divine from zone N is worth roughly an Epic from zone N+2, so cheap-zone Divines matter without beating deep zones.

Zone base (proposed, accelerating): $1 → $10 → $250 → $15K → $2.5M per second. Show big numbers abbreviated (K, M, B, T, Qa).

## Smashing rules

- **Size hits are safe**: each hit either grows the egg one step or misses. Every hit costs money; cost rises with tier. The wooden hammer is free on the first tiers.
- **The pop hit is the gamble**: when the egg is at full size, the next hit rolls tier up / miss / break / jackpot. The odds for that hit are always shown before the player commits.
- Break and jackpot both rise with tier; miss shrinks.

| Egg is at | Tier up | Miss | Break | Jackpot | Mega Jackpot (all proposed) |
|---|---|---|---|---|---|
| Raw | 65% | 22.9% | 10% | 2% | 0.1% |
| Rare | 55% | 21.7% | 18% | 5% | 0.3% |
| Epic | 42% | 19.4% | 30% | 8% | 0.6% |
| Legendary | 28% | 14% | 45% | 12% | 1% |
| Mythic | 15% | 3% | 60% | 20% | 2% |

Mega Jackpot takes its share from Miss, so Break and Tier up are unchanged.

| Egg is at | Jackpot reward | Mega Jackpot reward |
|---|---|---|
| Raw | jump 3 tiers (Legendary) | straight to Divine |
| Rare | jump 3 tiers (Mythic) | straight to Divine |
| Epic | straight to Divine | Divine at max size |
| Legendary | straight to Divine | becomes Mutated |
| Mythic | Divine at max size | becomes Mutated, guaranteed the rarer of the two pets |

- Jackpot: egg flashes gold and pops through each tier in sequence. Mega Jackpot: white screen, rainbow text, server announcement.
- Jackpots do not skip the economy: a Divine from a cheap zone is still a small income, because zone base dominates.
- On the final Divine gamble a jackpot gives the rarer of the two Mutated pets.
- With these odds roughly 1 raw egg in 14 survives to Divine. If size hits could also break (3 per tier) it would be about 1 in 2,600, which is why they are safe.
- On break, show the silhouette of the pet that would have hatched flying away.
- Anvils exist only at the summit.

## Hatching and gacha

- Incubation time grows with tier (proposed: 10s → 4h). Faster at in-game night and with helper pets; limited incubator slots.
- Reveal in beats: silhouette → pet → color variant flash → "1 in X" and server announcement if rare enough.
- Layers: which pet inside the tier, then color variant (Gold 1/20, Rainbow 1/100, Dark 1/1000, proposed). No Huge/Titanic layer; "size" belongs to eggs only.
- Index per zone: junk pet first, pets per tier, last two slots are the Mutated pets shown as silhouettes.
- A hatched pet left unclaimed in the pen can be taken; eggs still incubating cannot.

## Strange Eggs and shop eggs

- **Strange Egg**: rarely a raw egg spawns already mutated (proposed 1/2,000, higher deeper in). It looks unmistakably different, the whole zone can see it, guardians chase harder while it is pushed. It starts at Divine and only needs size hits to reach the Mutated form.
- **Shop eggs** are a separate limited line, bought with Robux, delivered straight to the pen (no pushing), smashed like any egg. A purchase has a small disclosed chance to be a mutated egg, which only needs size hits and cannot break.
- **Limited schedule**: one new egg every 2 weeks, sold for 14 days, never sold again. Holiday eggs replace the regular one a few times a year and come with an event zone on the event plot.
- Each limited egg is one Index page of 10–12 pets: Raw 1, Rare 3, Epic 2, Legendary 2, Mythic 1, Divine 1, Mutated 2. Completing a page gives a permanent badge and a small permanent income bonus; missed slots stay empty with the date.
- Limited pets take their base income from the deepest zone the owner has unlocked, **fixed at hatch time**; limited eggs must be hatched before their run ends.
- Gifting exists only as a Robux purchase for another player (the gift button beside each price). Next egg is teased as a silhouette with a countdown; one free egg per run through a quest.

## Hammer, PvP, guardians

- Every player always holds a hammer. It smashes eggs, hits other players and NPC thieves, breaks rolling rocks.
- Hitting a player: knockback and ~1s stun, they lose grip and their egg rolls back to the nearest ledge; anyone may then push it. Eggs never break from PvP, only on the anvil or by falling off the map.
- Limits: ~2s hammer cooldown, 3s immunity after being hit, summit plaza and pens are safe. No extra newcomer zone: tier 1 eggs are worthless to steal. All hammers knock back equally; better hammers only improve smashing odds.
- **Guardians cannot be hit, stunned or killed.** They patrol the whole zone, telegraph attacks ~1s, have a leash range, and are outrun with enough Leg Power.
- Other players' eggs are always pushable (no blocking bridges); abandoned eggs despawn.

## Leg Power

One stat, one machine in the pen. Leg Power sets how heavy an egg you can push, uphill push speed and run speed. Standing on the machine trains passively (AFK allowed); timed taps train faster; nearby pets add a bonus. Each machine tier has a cap, so idle training cannot skip zones.

## Solo play

Nothing requires another human: guardians, rolling rocks, NPC thieves that go for unattended eggs, NPC pushers on the same routes, timed events (egg rain, Strange Egg alert), training while eggs incubate.

## Update axes (cheapest first)

Limited egg every 2 weeks → new color variant (multiplies every existing pet) → hammers and anvils → event zone → new zone at a branch end → new world. Keep all content in data tables; build pets from parts (see `pet()` in the brick-sim-ui template) so a 12-pet page is a palette plus two or three new parts.

## Platform notes (verify against current Roblox rules before launch)

Paid random items need their odds disclosed, including the mutated-egg chance, and must be disabled where restricted. In-game gifting usually needs the receiver in the server or a stored pending gift.

## Open

- Pushing is now just walking slower with an egg attached, so the fun has to come from route choice, hazards, guardians and hammers. Prototype one grey slope with two ledges, one guardian and one bot with a hammer before anything else.
- All numbers above marked proposed.
- Where a ×100 sky egg hangs when several exist, and persistence when its owner leaves.
- Number and names of launch zones.

## Screens (brick-sim-ui recipes)

HUD (money, Leg Power, zone requirement hint), Anvil (egg center stage, size bar, odds table for the next hit, HATCH / SMASH buttons, hit cost), Hatch reveal, Shop with the limited egg banner and gift buttons, Index (zone pages + limited pages), Leg machine / hammer upgrade (reuse the "current ▶ next + requirement bar" panel), Settings. There is no Rebirth screen.
