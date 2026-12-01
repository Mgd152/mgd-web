# Brick Simulator UI — style spec

Derived frame-by-frame from a reference clip of a simulator game UI (HUD → Settings → Index → Rebirth). Values are for a 1280×720 stage.

## Tokens

| Token | Value | Use |
|---|---|---|
| `--ink` | `#16121f` | every outline, text stroke, hard drop shadow |
| `--gold` | `#ffd23a` | multipliers, requirement text, "next" values, prices accents |
| money green | `#86f04a` | currency number |
| font | `Lilita One`, fallback `Luckiest Guy`, `Arial Black` | all UI text, uppercase |
| red | `#ff5b4a → #d21f1f` | close X, OFF, shop |
| green | `#7fe33a → #22a622` | confirm, ON, progress fill, levels |
| blue | `#4fc3ff → #1b6fe0` | index, info, "my base" |
| orange | `#ffc23d → #f07c12` | XP / requirement bars, boosts, legendary |
| purple | `#c58cff → #7a3be0` | premium, skip, epic, gifts |
| grey | `#d7dbe2 → #8b93a1` | settings, common, neutral |

Rarity cards: COMMON `#e6e9ee→#9aa3b0`, RARE `#6fe0ff→#1b8fe0`, EPIC `#c58cff→#6b2fd6`, LEGENDARY `#ffd84a→#e8920f`, MYTHIC `#ff6b5a→#c41b1b`, SECRET `#5a5f6b→#22252d`.

Backdrops (`--bgc`): settings `#2b2f39`, index `#123574`, rebirth `#13531a`, shop `#5a1416`.

## Sizes

| Element | Size | Border | Radius | Text |
|---|---|---|---|---|
| Top nav button | 116–150 × 58–64 | 3px | 9 | 19–28px |
| Square menu tile | 98 × 96 | 3px | 9 | 17px, icon 58×52 above |
| Wide button (daily) | 250 × 58 | 3px | 9 | 19px |
| Level bar | 390 × 44 | 3px | 8 | 23px / 19px |
| Panel header | panel width − 36, h 74 | 4px (no bottom) | 14 top | title 50px `.tx-lg` |
| Panel body | 560–720 wide, padding 20, gap 12 | 4px | 14 | — |
| Settings row | h 62 | 3px | 8 | 26px, icon 46 |
| Toggle | 104 × 48 | 3px | 9 | 26px |
| Index card | square, 4 per row, gap 10 | 3px | 8 | 13px name, icon 58 |
| Rarity tab | 140 × 40 | 3px | 9 | 18px |
| Close X | 56 × 56, offset right −30 top −16, rotate 4deg | 3px | 8 | 32px |
| Header icon | 104 × 104, offset left −46 top −40, rotate −12deg | ink stroke 6 | — | — |

## CSS recipes

```css
--studs: radial-gradient(circle at 48% 44%, rgba(255,255,255,.26) 0 22%, rgba(255,255,255,.10) 23% 26%, rgba(0,0,0,.20) 27% 31%, transparent 32%);
.surface{ background: var(--studs), linear-gradient(var(--c1), var(--c2)); background-size: 20px 20px, 100% 100%; }
.bevel{ box-shadow: inset 0 3px 0 rgba(255,255,255,.45), inset 0 -5px 0 rgba(0,0,0,.25), 0 4px 0 var(--ink); }
.tx{ color:#fff; text-shadow: -2px -2px 0 var(--ink), 2px -2px 0 var(--ink), -2px 2px 0 var(--ink), 2px 2px 0 var(--ink),
     0 -2.5px 0 var(--ink), 0 2.5px 0 var(--ink), -2.5px 0 0 var(--ink), 2.5px 0 0 var(--ink), 0 4.5px 0 var(--ink); }
/* brick wall backdrop */
background: var(--studs) 0 0/40px 40px,
  repeating-linear-gradient(90deg, rgba(0,0,0,.35) 0 4px, transparent 4px 160px),
  repeating-linear-gradient(0deg,  rgba(0,0,0,.35) 0 4px, transparent 4px 80px), var(--bgc);
/* + ::after radial vignette transparent 20% → rgba(0,0,0,.72) 85% */
```

Motion:
- Panel open: `scale(.55) rotate(-4deg) opacity 0 → scale(1)`, 420ms, `cubic-bezier(.25,1.55,.45,1)`. Backdrop `scale(1.15) → 1` + fade, 450ms.
- Close: scale .7 + fade, 200ms ease-in.
- Hover: `scale(1.07)` 140ms overshoot. Press: `scale(.94) translateY(2px)`, drop shadow 4px → 1px.
- Idle: notification badge bob ±4px + 8deg, 1.1s; props drift −14px + rotate, 6s; sparkles rise 3–7s.
- Feedback: floating "+$12,345" rises 70px and fades; center toast scales 0.5 → 1.12 → 1 then floats up.

## Roblox Studio translation

| Web | Roblox |
|---|---|
| ink border | `UIStroke` Color `22,18,31`, Thickness 3–4, ApplyStrokeMode Border |
| text stroke | `TextStrokeTransparency 0` is too thin → use `UIStroke` on the TextLabel (ApplyStrokeMode Contextual, Thickness 2.5–3.5) + a duplicate label offset (0,4) in ink color for the drop |
| font | `Enum.Font.FredokaOne` or `LuckiestGuy` |
| 2-stop gradient | `UIGradient` Rotation 90, ColorSequence top→bottom |
| studs | tiled `ImageLabel` (ScaleType Tile, TileSize 20×20) with a white stud PNG at ~25% transparency over the gradient frame |
| bevel | 2 thin Frames: top white @ 55% transparency, bottom black @ 75% |
| hard drop shadow | duplicate Frame in ink, Position +(0,4), ZIndex −1 |
| radius | `UICorner` 0,8–0,14 |
| tilt | `Rotation` ±2–4 |
| pop / hover | `TweenService` on a `UIScale` (Back / Out, 0.35s for open; 0.12s for hover 1.07) |
| backdrop | full-screen Frame with tiled brick image + `ImageLabel` props + vignette image; `BlurEffect` in Lighting for depth |
