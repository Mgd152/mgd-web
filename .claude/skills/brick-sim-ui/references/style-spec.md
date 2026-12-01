# Brick Simulator UI — style spec

Derived from a frame-by-frame pass (30 fps, every transition stepped through) over a 20s phone recording of a simulator game UI running in an editor. The recording is 576px wide, filmed at an angle and in a dark room, so colors are estimates and anything under ~3px is inferred. Values are for a 1280×720 stage.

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
| edge | `color-mix(in srgb, <c2> 42%, #06060c)` | border of any surface |
| lip | `color-mix(in srgb, <c2> 68%, #000)` | 5px bottom extrusion of buttons |
| `--gold` | `#ffd23a` | multipliers, requirement text, "next" values |
| money green | `#86f04a` | currency number, gem prices `#7dff6a` |
| font | `Montserrat 900` → `Gotham` → `Arial Black` | all UI text, uppercase, letter-spacing −0.01em |

Palettes (top → bottom): red `#ff5b4a→#d21f1f`, green `#7fe33a→#22a622`, blue `#4fc3ff→#1b6fe0`, orange `#ffc23d→#f07c12`, purple `#c58cff→#7a3be0`, grey `#d7dbe2→#8b93a1`.

Rarity cards: COMMON `#f1f3f6→#b4bbc7`, RARE `#6fe0ff→#1b8fe0`, EPIC `#c58cff→#6b2fd6`, LEGENDARY `#ffd84a→#e8920f`, MYTHIC `#ff6b5a→#c41b1b`, SECRET `#6a7080→#2a2e38`. Rarity title colors: white, `#7fe6ff`, `#d8a8ff`, `#ffd84a`, `#ff7a3a`, `#c8ced9`.

Panels:

| Panel | wall `--bgc` | header `--h1→--h2` | body `--b1→--b2` | `--edge` |
|---|---|---|---|---|
| Settings | `#3b3f4b` | `#eceef2→#b3b9c4` | `#8a909c→#5d6370` | `#23262e` |
| Index | `#1a4390` | `#62c6ff→#2484e6` | `#2f86e6→#1757b4` | `#0a2452` |
| Rebirth | `#1c7a26` | `#86ec4e→#35b535` | `#41c041→#1f8d24` | `#0b3d10` |
| Shop | `#8a2226` | `#ff8468→#e3352d` | `#e84a3e→#a82222` | `#4a0c0c` |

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
| Header icon | 108, left −52, top −44, rotate −12° | hue stroke | — | — |

## Textures

All three are single SVG data-URI layers (see the `:root` block of the template):

- `--tex-tile` 24×24: one rounded square (rx 4.5), fill white 9%, stroke black 15%, a short white highlight on its top edge. Scale it per surface: 37px on headers, 26px on bodies, 19–22px on rows/cards, 14px on small boxes.
- `--tex-brick` 48×24: two rows of rounded bricks, second row offset by half, same emboss. Use at 44×22 on buttons.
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
| brick / tile texture | `ImageLabel` ScaleType Tile (TileSize 44×22 or 24×24), white emboss PNG at ~85% transparency above the gradient frame |
| bottom lip | a darker Frame behind, Position +(0,5), same `UICorner` |
| inner rim / top gloss | inner Frame with `UIStroke` white 85% transparent; thin white Frame at top 50% transparent |
| radius | `UICorner` 4–8px |
| hover | `MouseEnter`: tween a `UIScale` to 1.08 (Back, Out, 0.12s), tween a white overlay Frame to 0.7 transparency, start emitting 2D particles (pooled ImageLabels tweened with gravity) |
| open | set panel Position to the opener's AbsolutePosition, `UIScale` 0.2 → 1.05 → 1 (0.3s), Rotation a few degrees → 0 to fake the skew; fade the wall `CanvasGroup`; `BlurEffect` in Lighting or blur the HUD CanvasGroup |
| stagger | loop children: `task.delay(0.11 + i*0.026, …)` tween each child's `UIScale` 0 → 1 (Back, Out, 0.26s) |
| wall | full-screen tiled stud image tinted with `ImageColor3`, plus a radial vignette image on top |
| toggle flash | tween overlay transparency 0.15 → 1 over 0.22s |
| tab scroll | tween `ScrollingFrame.CanvasPosition` 0.16s Cubic Out; set the selected tab from `CanvasPosition` in `GetPropertyChangedSignal` |
