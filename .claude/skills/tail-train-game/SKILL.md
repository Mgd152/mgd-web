---
name: tail-train-game
description: Game design for "Tail Train" (working title), a Roblox-style pet game where hatched pets follow the player in a snake-like line that earns money, can be cut by rivals, and is used to lasso wild pets. Fun solo, better with others. Use when designing, balancing, scripting or building UI/prototypes for this game, or when asked for a "steal a ___"-like game that is not a reskin.
---

# Tail Train (working title)

Same economy as the egg-stealing genre (eggs, rarity odds, pets that pay per second, rebirth, index, gacha shop). The verb is different: **your pets are a tail behind you, and the tail is your tool, your income and your risk.** Build all UI with the `brick-sim-ui` skill.

## Core loop (3–5 minutes)

1. Leave the pen with a short tail.
2. Grab eggs in zones → they hatch after a short carry and join the tail.
3. **Lasso**: run a closed loop around wild pets or coin piles; whatever is inside when your head touches your own tail is captured. Longer tail = bigger loop = bigger catch.
4. Tail pays `sum(pet income) × parade multiplier` every second while outside.
5. Go home and **bank** (pets are safe, pay 25%) or stay out (100%, up to ×3 with a streak) and risk the tail.
6. Spend: pen slots, tail length cap, speed, turn radius, eggs. Rebirth resets cash for a permanent multiplier.

## Rule 1: fun with one player

Nothing in the loop may require another human. Every multiplayer interaction has an NPC equivalent that is present from second one.

| Multiplayer | Solo equivalent (always on) |
|---|---|
| Rival cuts your tail | **Snatchers**: NPCs that run at your tail from the side. Count and speed scale with tail value, not with time played |
| You cut a rival's tail | **Bot trains**: NPC walkers with their own tails, named like players, at 3 skill tiers. Cut them the same way |
| Fighting over an egg | **Guardians** per zone with a readable patrol and a 1s wind-up |
| Trading / flexing | Index completion, pen showcase, daily parade route with a par time |
| Server events | Timed solo events: stampede (huge herd, 20s to lasso), golden egg run, night ×30 hatch |

Solo skill expression (what makes it fun alone):
- **Lasso geometry**: a tight loop is safe and small, a wide loop is greedy and leaves the tail exposed. Loop around a snatcher to stun it for 3s.
- **Tail order**: the rarest pet sits next to your back by default; reorder in the pen. Decoy pets at the end are cheap to lose.
- **Greed meter**: each 20s outside without banking adds +0.25× (cap ×3). Banking resets it. This is the main decision of every run.
- **Boss nests**: a giant guardian; loop it three times while dodging to crack a guaranteed high-tier egg.

Bots and snatchers fill the map to the same density a 12-player server would have. With real players present, remove bots one for one. A solo player should not be able to tell the difference in the first session.

## Losing feels fair

- A cut takes at most the last 30% of the tail, never the 2 pets nearest the player.
- Cut pets drop as a pile for 6s; the owner can re-lasso them before the thief picks up.
- 5s shield after being cut. No losses inside the pen or the spawn ring.
- First 10 minutes: snatchers only take decoys.

## Numbers to start from

- Odds per egg tier: 48 / 30.9 / 15 / 5 / 1 / 0.1.
- Tail cap: 6 at start, +2 per upgrade, 40 max. Follow spacing 3.5 studs. Each 10 pets: −4% speed, +8% turn radius.
- Snatcher pressure = `clamp(tailValue / playerNetWorth, 0.2, 1.5)`.
- Rebirth 1 at $1M → ×1.3, each next cost ×8, multiplier +0.3.
- Monetization: egg packs (1/3/10/50), x2 cash, x2 luck (server-wide), tail shield, extra pen slot, VIP. Nothing sold removes the cut risk entirely.

## Screens needed (use brick-sim-ui recipes)

HUD (add: tail length `12/18`, greed multiplier meter, bank prompt near the pen), Shop (featured egg), Index, Rebirth, Settings, Tail order editor (drag to reorder a horizontal strip, rarity-colored cards), Cut alert (red flash + "−3 PETS! RE-LASSO!" with 6s ring).

## Build order

1. Tail follow + lasso capture with wild pets only. If this is not fun in a grey box alone, stop and fix it.
2. Snatchers + bank/greed meter.
3. Eggs, odds, pen income, shop.
4. Bot trains, then real PvP cutting.
5. Rebirth, index, events, monetization.
