---
name: brick-sim-ui
description: Build game UI in the glossy Roblox "simulator" style (hue-shifted candy gradients with a neon bottom line, embossed glyph/tile textures, heavy white text with charcoal stroke, extruded buttons, panels that fly in over a glowing lego wall, hover particles) including an egg/gacha shop with a featured banner, rarity-escalating pet cards, gamepass and currency cards. Use when the user asks for a simulator/tycoon/clicker/pet-game HUD, shop, egg shop, settings, index/collection, rebirth, daily rewards or any cartoony mobile/Roblox-style game menu, in HTML/CSS or as a spec for Roblox Studio ScreenGui.
---

# Brick Simulator UI

This skill is game-agnostic: it defines the look, not any game's rules. The template's content (egg names, pets, prices, the Rebirth panel) is sample data; a game's own plan decides which screens exist. The Rebirth recipe doubles as the generic "current ▶ next + requirement bar + confirm" upgrade panel.

A working reference lives in `assets/template.html` (HUD + Shop + Settings + Index + Rebirth, fully interactive). **Start from it**: copy it, keep the token block, the `.tx` / `.btn` / `.hdr` / `.body` / `.scene` / `.sc` systems, the texture variables and the SVG icon sprite, then change content. Expected result: `references/screens/*.jpg`. Measurements, timings and the Roblox mapping: `references/style-spec.md`.

## The rules that make the look

1. **Color is the main thing. Gradients shift hue, not just lightness.** Yellow→orange, lime→green, cyan→blue, pink→red, magenta→violet, white→cyan. A same-hue light→dark gradient reads flat and "web", not Roblox. Every button also gets a **neon line** along its inner bottom edge (a lighter tint of its top color) and a soft inner white glow. Premium items use a rainbow or a dark multi-hue gradient with a gold border.
2. **Light comes from the panel.** The modal wall is a saturated version of the panel's hue with a colored glow blended in at the center (`mix-blend-mode: screen`) and a dark-violet vignette at the edges; the panel itself casts a blurred glow of the same color behind it. Never a grey or black dim.
3. **Everything is axis-aligned and packed tight.** Clusters are flush grids with 4–6px gaps. Only accents tilt: the header icon (−12°), "NEW!" badges, "Popular!" / "Best Deal!" tags.
4. **Text: heavy geometric sans, white, charcoal stroke, extruded down.** `Montserrat 900` (Roblox: GothamBlack; `FredokaOne` is the other common choice), ALL CAPS, 2px stroke `#211e2b` + 4px downward extrusion (`.tx`), 3px / 7px for titles (`.tx-lg`), 1.5px / 3px for anything ≤15px (`.tx-sm`). Important words get a **gradient fill** (gold, or rainbow for the top rarity) with `.grad` + `data-t`.
5. **Edges are a dark shade of the surface's own hue, and thin** (2.5–3px, `color-mix(in srgb, var(--c2) 36%, #080814)`). Never one universal black outline. Icons: stroke = dark shade of their fill, one white highlight.
6. **Embossed textures everywhere, one layer each.** Buttons, toggles, tabs: `--tex-glyph` (alternating small square and "L", 40×20). Headers, rows, cards, panel bodies: `--tex-tile` (rounded squares). Headers add diagonal gloss stripes. Shop cards use halftone dots; section bars use repeating diagonal stripes. Round lego studs only on the wall (`--tex-wall`).
7. **Extruded buttons.** Inset top highlight, neon bottom line, then a 5px lip in a darker shade of the hue with a thin edge under it. Radius 4–6px. Green = confirm/buy/ON, red = close/OFF, purple-pink = gift/premium, orange-yellow = XP/boost/shop cards, blue = info.
8. **Hover = grow + white wash + particles** (`scale(1.08)`, 30% white overlay, bricks in the button's color bursting and falling; arrows in Rebirth). Press: `scale(.95)`, lip collapses.
9. **Panel anatomy.** Glossy header tab (inset 16px) with a 44px title, themed icon overlapping top-left, red square **X** overlapping top-right. Body: darker slab, 4px light inner rim, 9px hard drop. Optional icon+label category rail floating to the right of the panel.
10. **Motion.** Panel flies in from the button that opened it (`scale(.2)` + `rotateY(30deg)` → overshoot → rest, 300ms), HUD blurs, wall fades 230ms, then content staggers in 26ms apart, header icon last. Close 130ms. Idle life everywhere: egg bobs, sunbursts rotate, rainbow border spins, "NEW!" pulses, ambient sparks rise.

## Do not ship UI that looks AI-made

These are the tells. If any is on screen, it is not done.

| AI tell | Do this instead |
|---|---|
| Same-hue gradient (light blue → dark blue), or purple→blue on everything | Two different hues per gradient; each panel owns one hue family |
| Soft blurred drop shadows, glassmorphism, translucent cards | Hard offset shadows (0 blur): lip, extrusion, 9px panel drop. Blur only for depth props and glows |
| 1px borders, hairlines, subtle grey dividers | 2.5–3px edges in a dark shade of the fill; no divider lines at all, separate with color blocks |
| Thin or regular-weight text, sentence case, grey secondary text | Weight 900, caps, white with stroke; secondary text is smaller or gold, never grey |
| Plain text on a surface | Every word is stroked (`.tx`, `.tx-sm`, `.tx-lg`); key words gradient-filled |
| Emoji or icon-font line icons | Chunky filled SVG icons with gradient, dark-hue stroke and a highlight |
| Flat untextured surfaces | Glyph / tile / halftone / stripes on every colored surface, one layer |
| Everything the same size in an even grid, all centered | Size shows importance: featured item taller, cards grow with rarity, one hero per screen |
| Elements politely inside their boxes | Break the frame: header icon and X overlap corners, badges hang off edges, labels sit on borders, the pet row overlaps the egg |
| Generous whitespace, 24px gaps, big rounded corners (12px+) | Tight 4–10px gaps, 4–8px radius, screen edges filled with HUD clusters |
| Grey/black modal overlay | Saturated wall in the panel hue, colored glow, floating props |
| Static screen; fade-only transitions | Idle motion everywhere, overshoot easing, fly-in from the opener, stagger, particles on hover |
| Placeholder content ("Item 1", "$100", "Lorem") | Game-real content: `$572,831`, `57/100 XP`, `0.1%`, `6d 17h 02m 59s`, struck old price, "Best Deal!" |
| Pastel or desaturated palette, tasteful restraint | Full saturation. If it looks loud, it is right |
| One accent color | 4–6 saturated hues on screen at once, each with a job (green buy, red close, purple gift, gold value) |
| Tailwind-looking buttons (pill, flat, hover darken) | Extruded brick with neon line; hover grows and washes white; press sinks |

Self-check before showing anything: screenshot it, shrink it to thumbnail size, and ask "would this pass as a screenshot from a top Roblox simulator?" If the thumbnail reads as a web dashboard, the colors are too flat or the layout too airy.

## HUD layout (1280×720 stage, scaled to fit)

- World behind: saturated sky, bright green checker ground, a few blurred colored blocks at the horizon.
- Top center: SHOP (red) · MY BASE (blue, taller) · UPGRADES (green). Top right: square grey gear tile.
- Left: wide DAILY REWARDS (orange→green→teal) with a bobbing red "!" badge; a 2×2 grid of tiles SHOP / PASS / REBIRTH / INDEX.
- Bottom left: rebirth count, big green money, "+" tile, "FRIEND BOOST". Bottom center: gold "x3 MULTIPLIER", orange XP bar, three "+N LEVELS" buttons with tiered label colors.
- Right rail: starter pack on a sunburst, x2 MONEY / x2 LUCK multi-hue buttons with gem prices; bottom-right small active boosts.

## Panel recipes

- **Shop (egg / gacha shop)**: lime→green header, dark purple body, scrolling list, category rail on the right.
  - *Featured banner* (332px tall): illustrated scene behind (SVG sky gradient, nebula glows, stars, planet, layered peaks), gold gradient frame with corner diamonds, big bobbing egg with rotating rays on the left, tilted pulsing "NEW!" badge, gold-gradient title, "Limited time!", live countdown top-right.
  - *Pet odds row*: six cards bottom-aligned that **grow with rarity** (72 → 156px), dark translucent with a tinted sunburst, percent bottom-right. Tier 5 gets a gold gradient border and yellow percent; tier 6 a spinning rainbow border, glow, and a rainbow italic rarity label above it. The row may overlap the egg.
  - *Buy row*: [gift] [price] × 4. Prices 50 / 10 / 3 / 1 eggs; the biggest pack is a dark multi-hue gradient with gold border and a struck-through old price; the others lime-green; quantity label hangs under each button; gift buttons are pink→violet squares with a white gift.
  - *Below*: a lime "SERVER LUCK! 1x → 2x" card; striped orange section bars ("GAMEPASSES", "CURRENCY"); halftone cards with a rotating sunburst behind the icon, gold-gradient name, small description, gift + price; tilted "Popular!" / "Best Deal!" tags; the best deal card in a different hue.
  - Pets are generated by `pet()` in the template (blocky head/body, ear type, horns, wings, tail, crown, halo, colors). Invent your own creatures and egg theme; do not copy another game's pets or names.
- **Settings**: grey rows; the toggle is the right segment of the row (green ON / red OFF, white flash on change); icon reflects state.
- **Index**: scrolling rarity sections (colored title, progress line, "6/8"), 4×2 cards 5px apart; owned = sunburst + orange "?" shield; locked = same hue darkened + black shield with gold lock. Tab column: selected tab = pale wash + white outline + pointer, follows scroll. Total bar under the tabs.
- **Rebirth**: two cards with labels sitting on their top edge, "x1 COINS" ▶ "x1.3 COINS" (gold, brighter card), darker requirements box with an orange bar on a navy track, green REBIRTH · "OR" · lavender SKIP.

## Workflow

1. Copy `assets/template.html`. Rename the title, keep tokens and textures.
2. New panel = duplicate a `<section class="scene">`: set `--bgc` (wall), `--glow`, `--h1/--h2`, `--b1/--b2`, `--edge`, `--rim`, choose props. Give the opener `data-open="<id>"`.
3. New button color = set `--c1` (top) and `--c2` (bottom) with **different hues**; `--ln`, lip and edge derive automatically.
4. New icons go in the sprite as `<symbol>`: gradient fill, dark-hue stroke, one white highlight. White-on-color icons (gift, gem on a price button) get a dark stroke.
5. Never reuse a class name for two things (collisions with `.arrow` and `.x` have broken layout and stagger order before).
6. Render with Playwright and look at every panel, a hover state and a mid-transition frame. Check: flat same-hue gradients, grey dimming, black outlines, unstroked text, muddy small text (use `.tx-sm`), content appearing all at once, rows overflowing their banner.
7. For Roblox Studio use the mapping table in `references/style-spec.md`.

Keep it original: no real game names, pets, logos or platform currency icons; use generic gems/coins/cash.
