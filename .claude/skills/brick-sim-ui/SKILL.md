---
name: brick-sim-ui
description: Build game UI in the chunky "simulator" lego-brick style (thick dark outlines, studded brick textures, saturated gradient buttons, white stroked display text, pop-in panels over a themed brick backdrop with floating 3D props). Use when the user asks for a simulator/tycoon/clicker game HUD, shop, settings, index/collection, rebirth, daily rewards or any cartoony mobile/Roblox-style game menu, in HTML/CSS or as a spec for Roblox Studio ScreenGui.
---

# Brick Simulator UI

A ready, working reference lives in `assets/template.html` (HUD + Settings + Index + Rebirth + Shop, all interactive). **Start from it**: copy it, keep the token block, the `.tx` / `.btn` / `.hdr` / `.body` / `.scene` systems and the SVG icon sprite, then change content. Screenshots of the expected result: `references/screens/*.jpg`. Full measurements and recipes: `references/style-spec.md`.

## The 8 rules that make the look

1. **Ink outline on everything.** One outline color `--ink:#16121f`. Buttons/panels: `border:3-4px solid var(--ink)`. Icons: SVG `stroke:#16121f; stroke-width:5-6; stroke-linejoin:round`. Never thin borders, never grey borders.
2. **Stroked display text.** Font `Lilita One` (fallback Luckiest Guy / Arial Black), ALL CAPS, white fill, 8-direction ink text-shadow (2px; 3px for titles) + one extra drop `0 4.5px` (`0 7px` for titles). Classes `.tx` and `.tx-lg`. Colored text (money green `#86f04a`, gold `#ffd23a`, rarity colors) keeps the same ink stroke.
3. **Lego studs.** Every colored surface = `var(--studs)` (ONE radial-gradient layer: lit disc + dark rim) tiled 18–22px over a vertical 2-stop gradient. Keep `--studs` a single layer, otherwise `background-size` lists misalign and you get stripes.
4. **Chunky bevel.** `box-shadow: inset 0 3px 0 rgba(255,255,255,.45), inset 0 -5px 0 rgba(0,0,0,.25), 0 4px 0 var(--ink)` — top highlight, bottom shade, hard ink drop shadow (no blur).
5. **Saturated 2-stop palettes**, light top → dark bottom: red `#ff5b4a→#d21f1f`, green `#7fe33a→#22a622`, blue `#4fc3ff→#1b6fe0`, orange `#ffc23d→#f07c12`, purple `#c58cff→#7a3be0`, grey `#d7dbe2→#8b93a1`. Meaning: green = confirm/progress/ON, red = close/OFF/shop, purple = premium/skip, orange = boosts, blue = info/index.
6. **Slight tilt, never straight rows.** Neighbouring buttons alternate `--r` between -3deg and +3deg; the featured one is bigger. Hover `scale(1.07)` with overshoot easing `cubic-bezier(.3,1.6,.5,1)`; active `scale(.94) translateY(2px)` and the drop shadow collapses.
7. **Panel anatomy.** Studded header tab (narrower than body, inset 18px, rounded top only) with a huge stroked title; a big themed icon overlapping its top-left corner rotated -12deg; a red square **X** overlapping top-right; body = darker studded slab with an 8px ink drop. Inside: rows/cards each with their own outline + bevel.
8. **Themed full-screen backdrop.** Opening a panel swaps the world for a dark brick wall in the panel's hue (grey = settings, navy = index, deep green = rebirth, maroon = shop), radial vignette, 3–5 big floating props on the sides (gears/nuts, lego blocks, arrows, coins/gems/gifts), some blurred for depth, slow drift. Rebirth adds rising green sparkles. Panel pops in `scale(.55) rotate(-4deg) → 1` with `cubic-bezier(.25,1.55,.45,1)` ~420ms; closes in 200ms.

## HUD layout (16:9 stage 1280×720, scaled to fit)

- Top center: 3 tilted nav buttons (SHOP red, MY BASE blue bigger, UPGRADES green). Top right: round gear → Settings.
- Left: wide DAILY REWARDS (green with diagonal color stripes) + red bouncing "!" badge; under it a 2×2 grid of square icon tiles (SHOP, PASS, REBIRTH, INDEX), icon above label.
- Bottom left: rebirth count (green arrow + gold number), giant green money `$572,831` + green "+" button, "FRIEND BOOST: +0%".
- Bottom center: gold "x3 MULTIPLIER", orange XP bar with "LEVEL 5" / "57/100 XP", row of three "+N LEVELS" green buttons.
- Right rail: STARTER PACK gift tile with price, x2 MONEY / x2 LUCK offer buttons with prices; bottom-right small active boosts (icon + "x1.1").

## Panel recipes

- **Settings**: rows = grey studded slab, icon left, label, toggle button right (green ON / red OFF, squash animation on flip).
- **Index/Collection**: left scrolling list of rarity sections (colored title + thin line + "2/8"), 4-col grid of square cards in the rarity color; owned = yellow shield with "?" + name, locked = black shield with gold padlock + "???". Right column = rarity tabs (COMMON grey, RARE cyan, EPIC purple, LEGENDARY gold, MYTHIC red, SECRET charcoal), selected tab gets white outline + white pointer triangle; total progress bar "16 / 48" at bottom.
- **Rebirth**: two cards "REBIRTH n / x1 COINS" ▶ "REBIRTH n+1 / x1.3 COINS (gold)", requirements box with orange progress bar "620K / 1M", then green REBIRTH · "OR" · purple SKIP (gem price, "KEEP YOUR STATS").
- **Shop**: 3 offer cards in their own colors, big icon, name, gold sub-line, green price button; optional tilted orange ribbon "BEST VALUE".

## Workflow

1. Copy `assets/template.html`. Rename title, keep tokens.
2. Add/replace panels by duplicating a `<section class="scene">` block: set `--bgc` (backdrop), `--h1/--h2` (header), `--b1/--b2` (body), pick props from the sprite.
3. New icons go into the `<svg>` sprite as `<symbol>`: flat fill or 2-stop gradient (`url(#gGrn)` etc.), ink stroke 5–6, one white highlight stroke at ~55% opacity.
4. Render with Playwright and look at every panel before shipping; check for: stud stripes (bg-size mismatch), text without stroke, straight un-tilted rows, thin/grey borders.
5. For Roblox Studio, translate with the table in `references/style-spec.md` (UIStroke, UIGradient, UICorner, TweenService).

Keep it original: no real game names, logos or brand currency icons; use generic gems/coins.
