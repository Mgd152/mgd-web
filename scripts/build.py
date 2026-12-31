#!/usr/bin/env python3
"""Write index.html from src/ and data.json. Run it after changing either: python3 scripts/build.py"""
import datetime, html, json, pathlib, re, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
SPOTIFY = "https://open.spotify.com/artist/3STYzv5CU439PuqKi0CCGf"
APPLE = "https://music.apple.com/us/artist/mgd/1743113481"
EMAIL = "mgdvn2008@gmail.com"
ARROW = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M8 5h11v11"/></svg>'
OUT = 'target="_blank" rel="noopener"'
e = html.escape
# advance widths of Dela Gothic One in 1/1000 em, so a title can be set as wide as its column
WIDTH = {" ": 200, "!": 309, "#": 924, "&": 771, "'": 294, "(": 358, ")": 358, "+": 572, ",": 272, "-": 490, ".": 272, "/": 499, "0": 917, "1": 588, "2": 835, "3": 881, "4": 924, "5": 884, "6": 856, "7": 777, "8": 876, "9": 856, "?": 764, "A": 943, "B": 894, "C": 943, "D": 893, "E": 867, "F": 860, "G": 919, "H": 918, "I": 661, "J": 884, "K": 916, "L": 804, "M": 1093, "N": 919, "O": 971, "P": 889, "Q": 971, "R": 883, "S": 924, "T": 939, "U": 920, "V": 903, "W": 1096, "X": 880, "Y": 943, "Z": 865, "a": 741, "b": 744, "c": 707, "d": 734, "e": 725, "f": 470, "g": 744, "h": 695, "i": 348, "j": 323, "k": 746, "l": 316, "m": 1098, "n": 695, "o": 736, "p": 734, "q": 734, "r": 577, "s": 709, "t": 513, "u": 695, "v": 698, "w": 880, "x": 683, "y": 698, "z": 671, "À": 943, "Á": 943, "Â": 943, "Ã": 943, "Ç": 943, "É": 867, "Ê": 867, "Í": 661, "Ó": 971, "Ô": 971, "Õ": 971, "Ú": 920, "Ü": 920, "à": 741, "á": 741, "â": 741, "ã": 741, "ç": 707, "é": 725, "ê": 725, "í": 340, "ó": 736, "ô": 736, "õ": 736, "ú": 695, "ü": 695}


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


def set_width(title):
    """Width in em of the widest line when the title is broken well: one line if short, else two, else three."""
    def em(words):
        return sum(WIDTH.get(c, 950) for c in " ".join(words)) / 1000

    def best(words, lines):
        if lines == 1 or len(words) == 1:
            return em(words)
        return min(max(em(words[:i]), best(words[i:], lines - 1)) for i in range(1, len(words)))
    words = title.split()
    for lines, limit in ((1, 7.2), (2, 9.5)):
        w = best(words, lines)
        if w <= limit:
            return w
    return best(words, 3)


def names(people):
    return people[0] if len(people) == 1 else ", ".join(people[:-1]) + " and " + people[-1]


def by(people):
    others = [p for p in people if p.upper() != "MGD"]
    return f"with {e(names(others))}" if others else ""


def lang(item):
    return f' lang="{item["lang"]}"' if item.get("lang") else ""


def on_spotify(r):
    return r.get("spotify") or "https://open.spotify.com/search/" + urllib.parse.quote(f'{r["title"]} MGD')


def render(data):
    rel, songs = data["releases"], data["songs"]
    n = rel[0]
    t = e(n["title"])
    tracks = f'{n["tracks"]} tracks' if n["tracks"] > 1 else "1 track"
    who = by(n["artists"])
    rows = "".join(f'<li><a href="{e(x["url"])}" {OUT}><span>{e(x["name"])}</span><span class="sr">, {x["on"]},</span><span>{x["seconds"] // 60}:{x["seconds"] % 60:02d}</span></a></li>' for x in n.get("list", []))
    new = f'''    <div class="new">
      <img src="covers/{n["cover"]}.webp" width="1000" height="1000" alt="{t} cover art">
      <div>
        <h3{lang(n)} style="--w:{set_width(n["title"]) + 0.02:.3f}">{t}</h3>
        {f'<p class="by">{who}</p>' if who else ""}
        <p class="when">{n["kind"]}, {tracks}. Out {day(n["date"])}.</p>
        <div class="acts">
          <a class="btn go" href="{e(on_spotify(n))}" {OUT}>{"Play on Spotify" if n.get("spotify") else "Find it on Spotify"}</a>
          <a class="btn alt" href="{e(n["apple"])}" {OUT}>Apple Music</a>
        </div>
        {f'<ol class="tracks" aria-label="Tracks on {t}">{rows}</ol>' if rows else ""}
      </div>
    </div>'''
    recent = "\n".join(f'''      <li>
        <a href="{e(on_spotify(r))}" {OUT}><img src="covers/{r["cover"]}-m.webp" width="560" height="560" alt="" loading="lazy" decoding="async"><span class="t"{lang(r)}>{e(r["title"])}</span><span class="w">{by(r["artists"]) or day(r["date"])}</span><span class="sr">, on Spotify</span></a>
      </li>''' for r in rel[1:5])
    top = "\n".join(f'''        <li style="--c:{s["tint"]}"><a href="https://open.spotify.com/track/{s["track"]}" {OUT}><span class="n" aria-hidden="true">{i}</span><img src="covers/{s["cover"]}{'' if i == 1 else '-s'}.webp"{' srcset="covers/' + s["cover"] + '-s.webp 256w, covers/' + s["cover"] + '.webp 1000w" sizes="(max-width:699px) 100vw, 92px"' if i == 1 else ''} width="256" height="256" alt="" loading="lazy" decoding="async"><span><span class="t"{lang(s)}>{e(s["title"])}</span>{f'<span class="w">with {e(s["with"])}</span>' if s["with"] else ''}</span><span class="v"><span aria-hidden="true">{short(s["streams"])[0]}</span><span class="sr">, {short(s["streams"])[1]} streams</span></span></a></li>''' for i, s in enumerate(songs, 1))
    big = "\n".join(f'''        <img {'class="on" src' if i == 0 else 'data-src'}="covers/{s["cover"]}.webp" width="1000" height="1000" alt=""{' loading="lazy"' if i == 0 else ''}>''' for i, s in enumerate(songs))
    ld = {"@context": "https://schema.org", "@type": "MusicGroup", "name": "MGD", "url": "https://mgdbrfunk.com/",
          "image": "https://mgdbrfunk.com/og.jpg", "genre": ["Phonk", "Brazilian funk"],
          "sameAs": [SPOTIFY, APPLE, "https://www.tiktok.com/@mgdofc", "https://www.instagram.com/tiktokmgd"]}
    css = (ROOT / "src/page.css").read_text(encoding="utf-8")
    parts = {"css": css.strip(), "js": (ROOT / "src/page.js").read_text(encoding="utf-8").strip(),
             "jsonld": json.dumps(ld, ensure_ascii=False).replace("</", "<\\/"), "spotify": SPOTIFY, "apple": APPLE, "email": EMAIL, "arrow": ARROW,
             "listeners": about(data["monthly_listeners"]), "new": new, "recent": recent, "top": top, "big": big,
             "tint1": songs[0]["tint"], "counted": day(data["kworb_updated"])}
    page = (ROOT / "src/page.html").read_text(encoding="utf-8")
    page = re.sub(r"\{\{(\w+)\}\}", lambda m: parts[m.group(1)], page)
    return page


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
