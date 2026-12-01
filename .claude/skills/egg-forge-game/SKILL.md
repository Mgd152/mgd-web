---
name: egg-forge-game
description: Game design plan for "Egg Forge" (working title), a Roblox-style pet game where players push raw eggs up a mountain, smash them on an anvil with a hammer to grow and evolve them through rarity tiers at the risk of breaking, then hatch pets that earn money. Use when designing, balancing, scripting or building UI/prototypes for this specific game.
---

# Egg Forge (working title)

The full plan is `PLAN.md` in this folder (English, like the game; it includes the glossary of in-game terms). Read it before doing any work on this game. It is the single source of truth; do not restate its rules elsewhere.

How to use it:
- Items tagged **[DECIDED]** are the owner's decisions. Do not change them without asking.
- Items tagged **[PROPOSED]** were proposed by Claude and not objected to. Every number is in this group and none has been playtested; say so whenever you quote one.
- Items tagged **[OPEN]** are undecided. Ask before building on them.
- When the owner decides something new, edit `PLAN.md` in place and move the tag.

Hard constraints from the owner: fun with a single player; a newcomer understands the game from the tutorial alone; gacha with rare things worth hunting; no rebirth, no free egg gifting, no trading; guardians cannot be hit; eggs attach to the pusher (no physics); one trainable stat.

The owner talks in Vietnamese; reply in Vietnamese but keep in-game terms and all game text in English.

UI: build every screen with the separate `brick-sim-ui` skill. That skill is game-agnostic and must stay free of Egg Forge rules.
