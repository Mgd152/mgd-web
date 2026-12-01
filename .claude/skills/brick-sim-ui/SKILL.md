---
name: brick-sim-ui
description: Build game UI in the glossy "simulator" lego-brick style (embossed brick/tile textures, saturated gradients, heavy geometric white text with charcoal stroke, extruded buttons, panels that fly in over a lit lego wall with floating props and hover particles). Use when the user asks for a simulator/tycoon/clicker game HUD, shop, settings, index/collection, rebirth, daily rewards or any cartoony mobile/Roblox-style game menu, in HTML/CSS or as a spec for Roblox Studio ScreenGui.
---

# Brick Simulator UI

A working reference lives in `assets/template.html` (HUD + Settings + Index + Rebirth + Shop, fully interactive). **Start from it**: copy it, keep the token block, the `.tx` / `.btn` / `.hdr` / `.body` / `.scene` systems, the three texture variables and the SVG icon sprite, then change content. Expected result: `references/screens/*.jpg`. Measurements, timings and the Roblox mapping: `references/style-spec.md`.

## The rules that make the look

1. **Everything is axis-aligned and packed tight.** No tilted buttons. Clusters are flush grids with 4–6px gaps (2×2 menu tiles, a row of nav buttons with the middle one taller). The only rotated thing is the big icon on a panel header (−12°).
2. **Text: heavy geometric sans, white, charcoal stroke, extruded down.** `Montserrat 900` (Roblox: GothamBlack), ALL CAPS, fill white, 2px stroke `#211e2b` in 8 directions plus a 4px downward extrusion (3px / 7px for titles). Classes `.tx`, `.tx-lg`. Colored text (money `#86f04a`, gold `#ffd23a`, rarity colors, tiered "+N LEVELS" labels) keeps the same stroke.
3. **Edges are a dark shade of the surface's own hue, and thin.** 2.5–3px border via `color-mix(in srgb, var(--c2) 42%, #06060c)`. Never one universal black outline. Icons follow the same rule: stroke = dark version of their fill, 3–4 wide, plus one white highlight.
4. **Embossed brick textures, not dots.** Buttons, toggles, tabs: `--tex-brick` (offset bricks 44×22). Headers, rows, cards, panel bodies: `--tex-tile` (rounded-square tiles, 14–37px). Round lego studs appear **only** on the modal backdrop wall (`--tex-wall`). Each texture is one SVG data-URI layer on top of a 2-stop vertical gradient.
5. **Extruded, glossy buttons.** Inset top highlight, faint inner rim, then a 5px bottom lip in a darker shade of the hue with a 1.5px edge under it. Radius 4–6px. Saturated palettes, light top → dark bottom: red `#ff5b4a→#d21f1f`, green `#7fe33a→#22a622`, blue `#4fc3ff→#1b6fe0`, orange `#ffc23d→#f07c12`, purple `#c58cff→#7a3be0`, grey `#d7dbe2→#8b93a1`. Green = confirm/ON/progress, red = close/OFF/shop, purple = premium/skip, orange = XP/boost, blue = info/index.
6. **Hover = grow + white wash + particles.** `scale(1.08)`, a white overlay at ~30%, and small bricks in the button's color bursting out and falling (7 on enter, 2 every 130ms while hovered). Inside Rebirth the particles are little green up-arrows that float upward. Press: `scale(.95)` and the lip collapses.
7. **Panel anatomy.** Header tab (inset 16px, tiles texture, rounded top only) with a 44px title; themed icon overlapping the top-left corner; glossy red square **X** overlapping top-right. Body: darker slab, dark-hue border, 4px light inner rim, 9px hard drop. Content pieces each get their own border + inner rim.
8. **Backdrop.** Opening a panel blurs the HUD and fades in a lego wall in the panel's hue (grey / navy / green / maroon), lit in the center and vignetted to near-black at the edges, with 4–6 large themed props at the sides, half of them blurred, drifting slowly. Ambient particles: gold sparks (Index), rising green arrows (Rebirth).
9. **Motion.** Panel flies in **from the button that opened it**: starts at that button's position, `scale(.2)` with a `rotateY(30deg)` skew, overshoots to 1.05, settles — 300ms. Backdrop fades 230ms. Then content **staggers** in (`scale(0)→1` with overshoot, 26ms apart): title, X, rows/cards/tabs, header icon last (~330ms). Close is fast: 130ms fade + slight shrink. Toggle change = white flash 220ms. Tab click = fast eased scroll (~160ms) and the selected tab follows the scroll position.

## HUD layout (1280×720 stage, scaled to fit)

- Top center: SHOP (red) · MY BASE (blue, taller, picture behind the label) · UPGRADES (green). Top right: square grey gear tile → Settings.
- Left: wide DAILY REWARDS (orange→green→teal, ribbon stripes) with a bobbing red "!" badge; under it a 2×2 grid of square tiles SHOP / PASS / REBIRTH / INDEX, icon above label.
- Bottom left: rebirth count (green arrow + gold number), big green money, green "+" tile, "FRIEND BOOST: +0%".
- Bottom center: gold "x3 MULTIPLIER", orange XP bar on a dark track ("LEVEL 5" / "57/100 XP"), three green "+N LEVELS" buttons with yellow / cyan / violet labels.
- Right rail: STARTER PACK (gift on a sunburst) with gem price, x2 MONEY (orange→green), x2 LUCK (yellow→green→blue→purple), each with a green gem price; bottom-right three small active boosts (icon + "x1.1").

## Panel recipes

- **Settings**: grey rows, icon left, label, and the toggle is the **right segment of the row itself** (full height, green ON / red OFF, small grey end cap). Icon reflects state (speaker with waves ↔ speaker with ×).
- **Index**: scrolling list of rarity sections — rarity-colored title, thin progress line, "6/8" — each a 4×2 grid of square cards 5px apart. Owned card: rarity color, light sunburst, orange shield with "?", name. Locked: same color darkened ~40%, black shield with gold padlock, "???". Thin scroll track, then a tab column (COMMON grey, RARE cyan, EPIC purple, LEGENDARY gold, MYTHIC red, SECRET charcoal); selected tab = pale wash + white outline + white pointer; total bar "18 / 48" under the tabs.
- **Rebirth**: two cards whose small labels ("REBIRTH n") sit on the card's top edge; "x1 COINS" ▶ "x1.3 COINS" (gold, brighter card); darker requirements box with an orange bar on a navy track; green REBIRTH · "OR" · lavender SKIP (gem price, gold "KEEP YOUR STATS"). Faint icon watermark across the top of the body.
- **Shop** (extension, not in the reference clip): three offer cards in their own colors, big icon, name, gold sub-line, green price button, optional orange "BEST VALUE" ribbon.

## Workflow

1. Copy `assets/template.html`. Rename the title, keep tokens and textures.
2. New panel = duplicate a `<section class="scene">`: set `--bgc` (wall), `--h1/--h2` (header), `--b1/--b2` (body), `--edge`, `--rim`, choose props. Give the opener `data-open="<id>"`; the fly-in origin is computed from it.
3. New icons go in the sprite as `<symbol>`: gradient fill (`url(#gGrn)` etc.), stroke in the dark shade of that hue, one white highlight.
4. Do not reuse a class name for two things (a stray `.arrow` collision once broke both the particles and the stagger order).
5. Render with Playwright and look at every panel, a hover state and a mid-transition frame. Check for: tilted buttons, black outlines, dot studs on buttons, text without stroke, content appearing all at once.
6. For Roblox Studio use the mapping table in `references/style-spec.md`.

Keep it original: no real game names, logos or platform currency icons; use generic gems/coins.
