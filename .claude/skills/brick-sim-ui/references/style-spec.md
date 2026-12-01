# Brick Simulator UI — style spec

Motion and layout are derived from a frame-by-frame pass (30 fps, every transition stepped through) over a 20s phone recording of a simulator game UI running in an editor. The recording is 576px wide, filmed at an angle and in a dark room, so colors are estimates and anything under ~3px is inferred. Values are for a 1280×720 stage.

Color, the glyph texture and the shop were then pushed further using four stills the user supplied (an egg-shop banner, a button-swatch sheet, an in-game shop, a shop template): hue-shifted gradients, a neon bottom line, square/L glyph emboss, gloss stripes, halftone, gold and rainbow accents.

## Reference timeline

| Time | What happens |
|---|---|
| 0.0–3.4s | HUD. Cursor sweeps SHOP → MY BASE → UPGRADES; each hovered button washes pale and throws particles in its own color (red, then green) |
| 3.5–3.7s | Settings opens (~230ms): panel grows from small and skewed, HUD blurs out, wall fades in |
| 3.8–8.5s | Toggles clicked: MUSIC off, SOUNDS off (icon changes to muted), LOW GRAPHICS off→on, then all back on. Each change flashes pale for ~100ms |
| 8.5–8.7s | Close (~130ms), straight back to HUD |
| 9.7–10.1s | Index opens from the INDEX tile; cards and tabs pop in one after another, header icon last |
| 11.4–11.7s | MYTHIC tab clicked: list scrolls COMMON → RARE → EPIC → LEGENDARY → MYTHIC in ~160ms, selected tab tracks it |
| 12.1–13.3s | Scroll back up to LEGENDARY |
| 14.3–14.6s | Rebirth opens from the REBIRTH tile; big arrow props slide in from the sides |
| 15.6–18.2s | Hover REBIRTH then SKIP: button washes pale, small green arrows float up around it |
| 18.3s | Close |

## Tokens

| Token | Value | Use |
|---|---|---|
| `--ink` | `#211e2b` | text stroke and extrusion only |
| edge | `color-mix(in srgb, <c2> 36%, #080814)` | border of any surface |
| lip | `color-mix(in srgb, <c2> 78%, #000)` | 5px bottom extrusion of buttons |
| `--ln` | `color-mix(in srgb, <c1> 60%, #fff)` | 4px neon line on the inner bottom edge of a button |
| `--rb` | `linear-gradient(90deg,#ff4a6a,#ffb02e,#fff04a,#5fe03a,#3ad0ff,#b06aff)` | top-rarity text, border, premium |
| `--goldg` | `linear-gradient(#fffbb0,#ffd81a 45%,#ff8a0a)` | gradient-filled titles |
| `--gold` | `#ffd23a` | multipliers, requirement text, "next" values |
| money green | `#86f04a` | currency number, gem prices `#7dff6a` |
| font | `Montserrat 900` → `Gotham` → `Arial Black` | all UI text, uppercase, letter-spacing −0.01em |

Palettes (top → bottom, hue shifts on purpose): red `#ff7896→#ee1230` (pink→red), green `#d6ff3e→#1fc42c` (lime→green), blue `#84f4ff→#1f74ff` (cyan→blue), orange `#fff34c→#ff9010` (yellow→orange), purple `#f47cff→#6a34f5` (magenta→violet), grey `#f8fafd→#98a4b8`. Gift button `#ff96ff→#a02cf0`. Biggest pack: `linear-gradient(90deg,#d0143c,#8a1aa8 38%,#3a2ab8 58%,#1fa63a)` with a `#ffd21a` border.

Rarity cards: COMMON `#f1f3f6→#b4bbc7`, RARE `#92f6ff→#1f86f0`, EPIC `#ee9cff→#6a2fe0`, LEGENDARY `#fff24a→#ff9610`, MYTHIC `#ff8e8a→#e01228`, SECRET `#6a7080→#2a2e38`. Rarity title colors: white, `#7fe6ff`, `#d8a8ff`, `#ffd84a`, `#ff7a3a`, `#c8ced9`.

Panels:

| Panel | wall `--bgc` | `--glow` | header `--h1→--h2` | body `--b1→--b2` | `--edge` |
|---|---|---|---|---|---|
| Settings | `#4b5168` | `rgba(190,205,255,.42)` | `#eceef2→#b3b9c4` | `#8a909c→#5d6370` | `#23262e` |
| Index | `#1c58d8` | `rgba(70,200,255,.6)` | `#8af4ff→#1f8cff` | `#2aa2ff→#2046d8` | `#0a2452` |
| Rebirth | `#1ea82e` | `rgba(180,255,80,.6)` | `#dcff4a→#2fd03a` | `#58de3a→#12962c` | `#0b3d10` |
| Shop | `#6a2cd0` | `rgba(255,100,230,.5)` | `#dcff4a→#2fd03a` | `#5a4686→#352a56` | `#160e2a` |

Wall lighting: `::before` = `radial-gradient(ellipse 58% 62% at 50% 48%, var(--glow), transparent)` with `mix-blend-mode: screen`; `::after` = vignette `transparent 32% → rgba(6,3,22,.5) 72% → rgba(6,3,22,.88)`. Panel glow: `.panel::before`, inset −70px/−100px, `radial-gradient(closest-side, var(--glow), transparent)`, blur 16px, z-index −1.

World: sky `#2a92ff → #74d0ff → #d6f6ff`, ground checker `#72e852 / #5cd843`, far blocks blurred 5px.

## Sizes

| Element | Size | Border | Radius | Text |
|---|---|---|---|---|
| Nav button | 112–148 × 56 (middle 66) | 2.5 | 4 | 16–25 |
| Menu tile | 102 × 100, 4–6 gap | 2.5 | 5 | 15, icon 60×54 above |
| Daily rewards | 208 × 54 | 2.5 | 6 | 17 |
| XP bar | 390 × 42 | 2.5 | 5 | 20 / 16 |
| "+N LEVELS" | 126 × 42 | 2.5 | 6 | 15 |
| Panel header | panel − 32, h 74 | 3, no bottom | 8 top | 44 `.tx-lg` |
| Panel body | 560–720 wide, padding 20, gap 10 | 3 + 4 inner rim | 8 | — |
| Settings row | h 62 | 2.5 | 5 | 23, icon 46 |
| Toggle segment | 112 × row height | 0 / 2.5 sides | 0 | 23 |
| Index card | square, 4 per row, gap 5 | 2.5 + 2 inner | 4 | 11, icon 60 |
| Rarity tab | 148 × 42, gap 7 | 2.5 | 6 | 15 |
| Close X | 52 × 52, right −28, top −14 | 2.5 | 5 | 28 |
| Featured banner | list width × 332 | 3 dark + 5 gold gradient | 0 | title 42, timer 23 |
| Pet odds card | 72 / 80 / 92 / 108 / 130 / 156 square, gap 8 | 3 (4 on top tier) | 0 | percent = 15% of size + 4 |
| Price button | flex × 46 (big pack flex 1.3) | 2.5 | 6 | 27, label 13 hanging −14 |
| Gift button | 48 × 46 | 2.5 | 6 | icon 30 |
| Section bar | list width × 42 | 2.5 | 5 | 25 gold gradient |
| Shop card | grid cell, padding 10–14 | 2.5 + 2.5 inner | 5 | name 22–23, desc 12 |
| Category rail item | icon 56 + label 15 | — | — | 18px right of the panel |
| Header icon | 108, left −52, top −44, rotate −12° | hue stroke | — | — |

## Textures

All three are single SVG data-URI layers (see the `:root` block of the template):

- `--tex-tile` 24×24: one rounded square (rx 4.5), fill white 9%, stroke black 15%, a short white highlight on its top edge. Scale it per surface: 37px on headers, 26px on bodies, 19–22px on rows/cards, 14px on small boxes.
- `--tex-glyph` 40×20: a 10px square outline and a 10px "L", each drawn twice (dark copy offset +1/+1 at 17%, light copy at 36%) so it reads as embossed. Use at 40×20 on buttons, toggles, tabs.
- `--tex-wall` 200×200: two rows of 200×100 bricks (second offset 100) with dark seams, a faint light seam beside each, and a 4×4 grid of studs (r 15: drop shadow, lit disc, dark rim, highlight arc). Covered by `radial-gradient(ellipse at 50% 46%, rgba(255,255,255,.16) 0, transparent 34%, rgba(0,0,0,.55) 70%, rgba(0,0,0,.86) 100%)`.

Always write `background: var(--tex-x), linear-gradient(...)` with `background-size: <tex size>, 100% 100%`. Because each texture is one layer the size list always matches.

## CSS recipes

```css
.btn{ border:2.5px solid var(--edge); border-radius:6px;
  background:var(--tex-brick),linear-gradient(var(--c1),var(--c2)); background-size:44px 22px,100% 100%;
  box-shadow: inset 0 2.5px 0 rgba(255,255,255,.5), inset 0 0 0 2px rgba(255,255,255,.12), 0 5px 0 var(--lip), 0 6.5px 0 var(--edge); }
.btn::after{ content:""; position:absolute; inset:0; background:#fff; opacity:0; }   /* hover wash .3, selected tab .42, toggle flash .85→0 */
.tx{ color:#fff; text-shadow: -2px -2px 0 var(--ink), 2px -2px 0 var(--ink), -2px 2px 0 var(--ink), 2px 2px 0 var(--ink),
     0 -2px 0 var(--ink), 0 2px 0 var(--ink), -2px 0 0 var(--ink), 2px 0 0 var(--ink),
     0 4px 0 var(--ink), -1.5px 4px 0 var(--ink), 1.5px 4px 0 var(--ink); }
.card.got::before{ background:repeating-conic-gradient(from 0deg at 50% 42%, rgba(255,255,255,.3) 0 9deg, transparent 9deg 18deg);
     mask:radial-gradient(circle at 50% 42%, #000 0, transparent 68%); }              /* sunburst behind an owned item */
.card.lock::before{ background:rgba(6,6,16,.42); }                                    /* locked = same hue, darkened */
```

## Shop recipes

```css
/* gradient-filled stroked text: ink copy carries the stroke, gradient copy sits on top */
.tx.grad{position:relative;display:inline-block;color:var(--ink)}
.grad::after{content:attr(data-t);position:absolute;left:0;top:0;white-space:nowrap;
  background:var(--g,var(--goldg));-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none}
/* gold frame */
.feat::after{border:5px solid;border-image:linear-gradient(135deg,#fff8b0,#ffc21a 30%,#a85a00 50%,#ffd84a 70%,#fff8b0) 1;
  box-shadow:inset 0 0 0 2px #4a2200,inset 0 0 40px rgba(20,0,60,.55)}
/* rarity borders: fill clipped to padding-box, gradient clipped to border-box */
.pc.t5{border-color:transparent;background:linear-gradient(rgba(70,30,6,.55),rgba(70,30,6,.55)) padding-box,linear-gradient(#fff8b0,#ff9a0a) border-box}
@property --a{syntax:'<angle>';inherits:false;initial-value:0deg}
.pc.t6{border-color:transparent;background:linear-gradient(rgba(34,10,70,.5),rgba(34,10,70,.5)) padding-box,
  conic-gradient(from var(--a),#ff4a6a,#ffb02e,#fff04a,#5fe03a,#3ad0ff,#b06aff,#ff4a6a) border-box;animation:spinb 2.6s linear infinite}
/* section bar stripes, card halftone */
.sbar{background:repeating-linear-gradient(115deg,rgba(255,255,255,.24) 0 18px,transparent 18px 54px),linear-gradient(var(--s1),var(--s2))}
.sc{background:radial-gradient(rgba(255,255,255,.42) 1.7px,transparent 2.3px),linear-gradient(var(--s1),var(--s2));background-size:11px 11px,100% 100%}
/* header gloss */
.hdr{background:linear-gradient(115deg,transparent 0 16%,rgba(255,255,255,.34) 16% 23%,transparent 23% 27%,rgba(255,255,255,.22) 27% 30%,transparent 30% 70%,rgba(255,255,255,.24) 70% 76%,transparent 76%),var(--tex-tile),linear-gradient(var(--h1),var(--h2))}
```

Odds used in the template: 48 / 30.9 / 15 / 5 / 1 / 0.1 (sums to 100). Hatch = weighted roll per egg, show the rarest result, pulse that card (`scale 1.28`, brightness flash, 700ms) and burst particles from it.

Shop idle motion: egg bob 2.4s, egg rays one turn per 26s, card sunbursts one turn per 20s, rainbow border one turn per 2.6s, "NEW!" badge pulse 1.4s, countdown ticks every second.

## Motion

| What | Spec |
|---|---|
| Panel open | from opener's center (`--ox/--oy`), `perspective(900px) rotateY(30deg) scale(.2)` opacity 0 → 70%: `rotateY(-5deg) scale(1.05)` → rest. 300ms `cubic-bezier(.2,.8,.3,1)` |
| HUD under modal | `filter: blur(7px) brightness(.85)`, 200ms |
| Wall | opacity 0→1, 230ms |
| Props | slide in from their side (`±120px, 40px`, scale .6) 500ms, then drift −14px with a few degrees of rotation, 6s loop |
| Content stagger | `scale(0)→1`, 260ms `cubic-bezier(.3,1.5,.5,1)`, delay `110ms + i·26ms` (cap i at 24); header icon at 330ms |
| Close | 130ms: panel `scale(.92)` + fade, wall and props fade |
| Hover | `scale(1.08)` 120ms overshoot, white wash 30% |
| Press | `scale(.95) translateY(3px)`, lip 5px → 2px |
| Hover particles | 10px bricks in the button color: 7 on enter, 2 per 130ms; rise 25–95px then fall 130px, spin up to ±300°, 650–1200ms. Rebirth: 13px arrows, float up ~150px and fade |
| Toggle | white flash .85 → 0 over 220ms, label and icon swap immediately |
| Tab jump | list scroll eased `1-(1-t)^3` over 160ms; selected tab + scroll thumb follow scroll position |
| Ambient | Index: 14 gold sparks rising on the right side. Rebirth: 38 green arrows rising, 2.5–6s each |
| Feedback | "+$12,345" floats up 70px and fades; center toast `scale .5 → 1.12 → 1`, then drifts up |

## Roblox Studio translation

| Web | Roblox |
|---|---|
| font | `Enum.Font.GothamBlack` (Montserrat Black), TextScaled off, uppercase strings |
| text stroke + extrusion | `UIStroke` on the TextLabel (Color `33,30,43`, Thickness 2–3, LineJoinMode Round) + a duplicate label in the stroke color at Position +(0,4), ZIndex −1 |
| surface edge | `UIStroke` ApplyStrokeMode Border, Thickness 2.5–3, Color = dark shade of the fill |
| 2-stop gradient | `UIGradient` Rotation 90 |
| glyph / tile texture | `ImageLabel` ScaleType Tile (TileSize 40×20 or 24×24), white emboss PNG at ~80% transparency above the gradient frame |
| hue-shifted gradient + neon line | `UIGradient` with two different hues; a 4px Frame pinned to the bottom inside the button in the light tint |
| gradient text | `UIGradient` on the TextLabel (white TextColor3), stroke via a duplicate label behind |
| rainbow border | `UIStroke` + `UIGradient` child, tween the gradient's `Rotation` 0→360 in a loop |
| sunburst | rays `ImageLabel` behind the icon, tween `Rotation` linearly, 20s per turn |
| halftone / stripes | tiled dot or stripe PNG at low alpha over the gradient frame |
| colored wall light | additive glow `ImageLabel` (radial white PNG tinted with the panel hue) under the panel, plus a dark vignette image on top of the wall |
| bottom lip | a darker Frame behind, Position +(0,5), same `UICorner` |
| inner rim / top gloss | inner Frame with `UIStroke` white 85% transparent; thin white Frame at top 50% transparent |
| radius | `UICorner` 4–8px |
| hover | `MouseEnter`: tween a `UIScale` to 1.08 (Back, Out, 0.12s), tween a white overlay Frame to 0.7 transparency, start emitting 2D particles (pooled ImageLabels tweened with gravity) |
| open | set panel Position to the opener's AbsolutePosition, `UIScale` 0.2 → 1.05 → 1 (0.3s), Rotation a few degrees → 0 to fake the skew; fade the wall `CanvasGroup`; `BlurEffect` in Lighting or blur the HUD CanvasGroup |
| stagger | loop children: `task.delay(0.11 + i*0.026, …)` tween each child's `UIScale` 0 → 1 (Back, Out, 0.26s) |
| wall | full-screen tiled stud image tinted with `ImageColor3`, plus a radial vignette image on top |
| toggle flash | tween overlay transparency 0.15 → 1 over 0.22s |
| tab scroll | tween `ScrollingFrame.CanvasPosition` 0.16s Cubic Out; set the selected tab from `CanvasPosition` in `GetPropertyChangedSignal` |
