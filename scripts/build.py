#!/usr/bin/env python3
"""Write index.html from src/ and data.json. Run it after changing either: python3 scripts/build.py"""
import datetime, html, json, pathlib, re, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
SPOTIFY = "https://open.spotify.com/artist/3STYzv5CU439PuqKi0CCGf"
APPLE = "https://music.apple.com/us/artist/mgd/1743113481"
EMAIL = "mgdvn2008@gmail.com"
ARROW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 15 15 5M7 5h8v8"/></svg>'
PLAY = '<svg class="ic pla" viewBox="0 0 20 20" aria-hidden="true"><path d="M5.6 2.9v14.2c0 .8.9 1.3 1.6.9l11-7.1c.6-.4.6-1.3 0-1.7l-11-7.1c-.7-.5-1.6 0-1.6.8z"/></svg>'
PAUSE = '<svg class="ic pau" viewBox="0 0 20 20" aria-hidden="true"><path d="M5.4 2.6h2.4c.6 0 1 .4 1 1v12.8c0 .6-.4 1-1 1H5.4c-.6 0-1-.4-1-1V3.600c0-.6.4-1 1-1zm6.800 0h2.400c.6 0 1 .4 1 1v12.800c0 .6-.4 1-1 1h-2.400c-.6 0-1-.4-1-1V3.600c0-.6.4-1 1-1z"/></svg>'
HOME = ["#02140e", "#0b8f66", "#8df7d3", "#1a9fb0"]      # the artwork's own colours
WORDS = "Got a good demo or a track with potential? Send it to MGD."
OUT = 'target="_blank" rel="noopener"'
e = html.escape


def floor1(x):
    s = f"{int(x * 10) / 10:.1f}"
    return s[:-2] if s.endswith(".0") else s


def short(n):
    """Never more than was counted: 84,218,525 reads 84M, 8,703,482 reads 8.7M."""
    if n >= 1e7:
        return f"{int(n / 1e6)}M", f"{int(n / 1e6)} million"
    if n >= 1e6:
        return f"{floor1(n / 1e6)}M", f"{floor1(n / 1e6)} million"
    return f"{int(n / 1e3)}K", f"{int(n / 1e3)},000"


def about(n):
    if n >= 950_000:
        r = round(n / 1e6, 1)
        return f"About {r:g}\u00a0million"
    return f"About {round(n, -4):,}"


def day(iso):
    d = datetime.date.fromisoformat(iso.replace("/", "-"))
    return f"{d.day} {d:%B %Y}"


def names(people):
    """Every main artist, in the stores' order: yatashi, MGD & LLOYDS PH."""
    return people[0] if len(people) == 1 else ", ".join(people[:-1]) + " & " + people[-1]


def credit(song):
    return names(song.get("artists") or ["MGD"] + [p for p in song["with"].split(", ") if p])


def lang(item):
    return f' lang="{item["lang"]}"' if item.get("lang") else ""


def on_spotify(r):
    return r.get("spotify") or "https://open.spotify.com/search/" + urllib.parse.quote(f'{r["title"]} MGD')


def render(data):
    rel, songs, sound = data["releases"][:5], data["songs"], data.get("sounds", {})
    heard = lambda c: bool(sound.get(c, {}).get("audio"))
    rel = [dict(r) for r in rel]
    for r in rel:                                  # a release can be shown, played and linked as one of its versions
        v = sound.get(r["cover"], {}).get("version")
        if v:
            r["title"] += f" ({v})"
            r["spotify"] = next((x["url"] for x in r.get("list", []) if x["name"] == v and x["on"] == "Spotify"), r.get("spotify"))
            r["apple"] = sound[r["cover"]].get("link") or r["apple"]
    listing, seen = [], set()
    for x, who in [(r, names(r["artists"])) for r in rel] + [(s, credit(s)) for s in songs]:
        c = x["cover"]
        if c not in seen:
            seen.add(c)
            listing.append({"id": c, "title": x["title"], "by": who, "cover": c, "pal": sound.get(c, {}).get("pal", HOME),
                            **({"audio": sound[c]["audio"]} if heard(c) else {}), **({"beat": 1} if (ROOT / f"beats/{c}.json").exists() else {})})

    ring = rel[-2:] + rel[:-2]          # the newest in the middle, older ones to both sides

    def button(x, cls, inner, more=""):
        label = f'Play {x["title"]}{more}'
        name = "" if more else f' aria-label="{e(label)}"'       # a row reads its own visible text, after "Play"
        return f'<button class="{cls}" type="button" data-play="{x["cover"]}" data-name="{e(label)}"{name}>{inner}</button>'

    cards = "\n".join(f'''        <li class="slot"{" data-new" if r is rel[0] else ""}><article class="card" data-song="{r["cover"]}" aria-labelledby="c-{r["cover"]}">
          <div class="art"><img src="covers/{r["cover"]}{"" if r is rel[0] else "-m"}.webp" srcset="covers/{r["cover"]}-m.webp 560w, covers/{r["cover"]}.webp 1000w" sizes="(min-width:700px) 336px, 72vw" width="1000" height="1000" alt="" decoding="async"><i class="lamp"></i>{button(r, "chip", PLAY + PAUSE) if heard(r["cover"]) else ""}</div>
          <h3 id="c-{r["cover"]}"{lang(r)}>{e(r["title"])}</h3>
          <p class="by">{e(names(r["artists"]))}<br>{r["kind"]}, {day(r["date"])}</p>
          <canvas class="bars" aria-hidden="true"></canvas>
          <div class="pair"><a href="{e(on_spotify(r))}" {OUT} aria-label="{e(r["title"])} on Spotify">Spotify</a><a href="{e(r["apple"])}" {OUT} aria-label="{e(r["title"])} on Apple Music">Apple Music</a></div>
          <i class="dim"></i>
        </article></li>''' for i, r in enumerate(ring))

    def row(i, s):
        link, n = f"https://open.spotify.com/track/{s['track']}", short(s["streams"])
        play = heard(s["cover"])
        inner = (('<span class="sr">Play </span>' if play else "") + f'<span class="pic"><img src="covers/{s["cover"]}-s.webp" width="256" height="256" alt="" loading="lazy" decoding="async">{PLAY + PAUSE if play else ""}</span>'
                 f'<span class="txt"><b{lang(s)}>{e(s["title"])}</b> {f"<small>with {e(s['with'])}</small> " if s["with"] else ""}<small>{n[0]} streams</small></span>')
        more = (f' with {s["with"]}' if s["with"] else "") + f" {n[0]} streams"
        pick = button(s, "pick", inner, more) if play else f'<a class="pick" href="{link}" {OUT} aria-label="{e(s["title"] + more)}, opens Spotify">{inner}</a>'
        return (f'        <li class="row" data-song="{s["cover"]}"><span class="n" aria-hidden="true">{i}</span>{pick}'
                f'<a class="out" href="{link}" {OUT} aria-label="{e(s["title"])} on Spotify">{ARROW}</a></li>')

    first = next((r for r in rel if heard(r["cover"])), None)
    ld = {"@context": "https://schema.org", "@type": "MusicGroup", "name": "MGD", "url": "https://mgdbrfunk.com/",
          "image": "https://mgdbrfunk.com/og.jpg", "genre": ["Phonk", "Brazilian funk"],
          "sameAs": [SPOTIFY, APPLE, "https://www.tiktok.com/@mgdofc", "https://www.instagram.com/tiktokmgd"]}
    src = lambda name: (ROOT / "src" / name).read_text(encoding="utf-8").strip()
    script = "(function(){\n\"use strict\";\n" + "\n".join(src(n) for n in ("engine.js", "scenes.js", "page.js", "demo.js")) + "\n})();"
    parts = {"css": src("page.css"), "js": script, "spotify": SPOTIFY, "apple": APPLE, "email": EMAIL, "arrow": ARROW, "play": PLAY, "pause": PAUSE,
             "jsonld": json.dumps(ld, ensure_ascii=False).replace("</", "<\\/"), "listeners": about(data["monthly_listeners"]),
             "cards": cards, "ticks": "<i></i>" * len(rel), "rows": "\n".join(row(i, s) for i, s in enumerate(songs, 1)),
             "words": " ".join(f'<span style="--i:{i}">{e(w)}</span>' for i, w in enumerate(WORDS.split())),
             "bigcover": songs[0]["cover"], "bigtitle": e(songs[0]["title"]), "bigby": e(credit(songs[0])),
             "firstcover": (first or rel[0])["cover"], "firsttitle": e((first or rel[0])["title"]), "counted": day(data["kworb_updated"]),
             "songs": json.dumps({"home": HOME, "releases": [r["cover"] for r in rel], "opening": (first or rel[0])["cover"], "list": listing}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")}
    return re.sub(r"\{\{(\w+)\}\}", lambda m: parts[m.group(1)], src("page.html") + "\n")


def main():
    data = json.loads((ROOT / "data.json").read_text(encoding="utf-8"))
    page = render(data)
    path = ROOT / "index.html"
    if not path.exists() or path.read_text(encoding="utf-8") != page:
        path.write_text(page, encoding="utf-8")
        site = ROOT / "sitemap.xml"
        s = site.read_text(encoding="utf-8")
        site.write_text(re.sub(r"<lastmod>[^<]*</lastmod>", f"<lastmod>{datetime.date.today().isoformat()}</lastmod>", s), encoding="utf-8")
        print("index.html written,", len(page), "characters")
    else:
        print("index.html is up to date")


if __name__ == "__main__":
    main()
