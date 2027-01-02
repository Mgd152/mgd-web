#!/usr/bin/env python3
"""Refresh data.json and covers/ for mgdbrfunk.com, then run build.py to rewrite the page.

Songs:    MGD's table on kworb.net, with every version of a song (Slowed, Sped Up, ...) added up.
Releases: the newest EPs and singles listed for MGD on Apple Music (public iTunes lookup).
Credits:  artist names as Spotify prints them in its public embed.
Covers:   Apple Music, or Spotify when Apple does not have the song; saved here as WebP.
Sound:    the address of Apple's 30-second preview, plus its bass measured into beats/ (the page moves to it).
If a source cannot be read, the old values are kept.
"""
import datetime, html, io, json, pathlib, re, sys, tempfile, unicodedata, urllib.request

ARTIST = "3STYzv5CU439PuqKi0CCGf"
KWORB = f"https://kworb.net/spotify/artist/{ARTIST}_songs.html"
SPOTIFY = f"https://open.spotify.com/artist/{ARTIST}"
APPLE = "https://itunes.apple.com/lookup?id=1743113481&entity=album&limit=200&country=us"
ROOT = pathlib.Path(__file__).resolve().parent.parent
PATH = ROOT / "data.json"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def kworb_rows(page):
    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", page, flags=re.S):
        link = re.search(r'open\.spotify\.com/track/([A-Za-z0-9]+)"[^>]*>(.*?)</a>', tr, flags=re.S)
        nums = re.findall(r"<td[^>]*>\s*([\d,]{4,})\s*</td>", tr)
        if link and nums:
            title = html.unescape(re.sub(r"<[^>]+>", "", link.group(2))).strip()
            rows.append((title, int(nums[0].replace(",", "")), link.group(1)))
    return rows


def entity(path):
    page = get("https://open.spotify.com/embed/" + path)
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', page, flags=re.S)
    return json.loads(m.group(1))["props"]["pageProps"]["state"]["data"]["entity"]


def embed(track):
    """What Spotify's public embed says about a track: its artists and its cover."""
    e = entity("track/" + track)
    art = sorted(e["visualIdentity"]["image"], key=lambda i: -i.get("maxWidth", 0))
    return [a["name"] for a in e["artists"]], art[0]["url"] if art else ""


def slug(title):
    t = unicodedata.normalize("NFKD", title).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-") or "cover"


def apple_albums():
    rows = [r for r in json.loads(get(APPLE))["results"] if r.get("wrapperType") == "collection"]
    out = []
    for r in rows:
        kind = "Single" if r["collectionName"].endswith(" - Single") else "EP" if r["collectionName"].endswith(" - EP") else "Album"
        out.append({"title": re.sub(r" - (EP|Single)$", "", r["collectionName"]).strip(), "kind": kind,
                    "artists": [a.strip() for a in re.split(r", | & ", r["artistName"])], "date": r["releaseDate"][:10],
                    "tracks": r["trackCount"], "apple": r["collectionViewUrl"].split("?")[0],
                    "art": re.sub(r"/\d+x\d+bb\.(jpg|png)$", "/1200x1200bb.jpg", r["artworkUrl100"])})
    return sorted(out, key=lambda r: r["date"], reverse=True)


def version(title, base):
    """PIPELIA (Slowed) and PIPELIA - Slowed are both the Slowed version of PIPELIA."""
    if title.strip().lower() == base.lower():
        return "Original"
    m = re.match(re.escape(base) + r"\s*(?:-\s*|[(\[])(.+?)[)\]]?$", title.strip(), flags=re.I)
    return m.group(1) if m else title.strip()


def track_list(release):
    """The newest release track by track: from Spotify when its album link is known, else from Apple Music."""
    base = release["title"]
    if "/album/" in release.get("spotify", ""):
        try:
            rows = entity("album/" + release["spotify"].split("/album/")[1].split("?")[0])["trackList"]
            return [{"name": version(t["title"], base), "seconds": round(t["duration"] / 1000),
                     "url": "https://open.spotify.com/track/" + t["uri"].split(":")[-1], "on": "Spotify"} for t in rows]
        except Exception as e:  # noqa: BLE001
            print("spotify track list skipped:", e)
    number = release["apple"].rstrip("/").split("/")[-1]
    for country in ("us", "gb", "vn"):             # one store can list a new EP before its songs
        rows = json.loads(get(f"https://itunes.apple.com/lookup?id={number}&entity=song&country={country}"))["results"]
        rows = sorted((r for r in rows if r.get("wrapperType") == "track"), key=lambda r: (r.get("discNumber", 1), r.get("trackNumber", 0)))
        if rows:
            return [{"name": version(r["trackName"], base), "seconds": round(r["trackTimeMillis"] / 1000),
                     "url": r["trackViewUrl"].replace("&uo=4", ""), "on": "Apple Music"} for r in rows]
    return []


def save_cover(url, name):
    """Three sizes in covers/: <name>.webp at 1000 px, <name>-m.webp at 560 and <name>-s.webp at 256."""
    if all((ROOT / f"covers/{name}{size}.webp").exists() for size in ("", "-m", "-s")):
        return
    from PIL import Image
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
        im = Image.open(io.BytesIO(r.read())).convert("RGB")
    (ROOT / "covers").mkdir(exist_ok=True)
    big = im if im.width <= 1000 else im.resize((1000, 1000), Image.LANCZOS)
    big.save(ROOT / f"covers/{name}.webp", quality=80, method=6)
    im.resize((560, 560), Image.LANCZOS).save(ROOT / f"covers/{name}-m.webp", quality=80, method=6)
    im.resize((256, 256), Image.LANCZOS).save(ROOT / f"covers/{name}-s.webp", quality=82, method=6)


def find_preview(title, version, albums, mine):
    """The store's own 30-second preview and the song's page: of the original, or of the version asked for."""
    norm = lambda t: re.sub(r"[\s()\[\]-]+", " ", t).strip().lower()
    want = norm(f"{title} {version}" if version else title)
    hit = [r for r in mine if norm(r["trackName"]) == want]
    for a in (a for a in albums if not hit and norm(a["title"]) == norm(title)):
        number = a["apple"].rstrip("/").split("/")[-1]
        for country in ("us", "gb", "vn"):         # the stores do not all list the same songs
            rows = [r for r in json.loads(get(f"https://itunes.apple.com/lookup?id={number}&entity=song&country={country}"))["results"] if r.get("previewUrl")]
            rows.sort(key=lambda r: r.get("trackNumber", 0))
            hit = [r for r in rows if norm(r["trackName"]) == want] or (rows[:1] if not version else [])
            if hit:
                break
    for country in ("gb", "vn"):
        if hit or not version:
            break
        rows = json.loads(get(APPLE.replace("entity=album", "entity=song").replace("country=us", "country=" + country)))["results"]
        hit = [r for r in rows if r.get("previewUrl") and norm(r["trackName"]) == want]
    if not hit:
        return "", ""
    link = re.sub(r"apple\.com/[a-z]{2}/", "apple.com/us/", hit[0]["trackViewUrl"]).replace("&uo=4", "")
    return hit[0]["previewUrl"], link


def alive(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={**UA, "Range": "bytes=0-99"}), timeout=20) as r:
            return r.status in (200, 206)
    except Exception:  # noqa: BLE001
        return False


def sounds(data, albums, today):
    """For every song on the page: its preview, the measured bass in beats/ and the four colours of its cover."""
    import beat
    import colour
    kept, mine = data.setdefault("sounds", {}), None
    wanted = {r["cover"]: r["title"] for r in data["songs"] + data["releases"]}
    for name, title in wanted.items():
        s = kept.setdefault(name, {})
        version = data.get("versions", {}).get(name, "")       # for example {"pipelia": "Slowed"}; empty means the original
        if s.get("version", "") != version:
            for key in ("audio", "looked", "link"):
                s.pop(key, None)
            s["version"] = version
            (ROOT / f"beats/{name}.json").unlink(missing_ok=True)
        if "pal" not in s:
            s["pal"] = colour.palette(name)
        file = ROOT / f"beats/{name}.json"
        try:
            if s.get("audio") and alive(s["audio"]) and file.exists():
                continue
            if not s.get("audio") and s.get("looked", "") > (datetime.date.fromisoformat(today) - datetime.timedelta(days=7)).isoformat():
                continue
            if mine is None:
                rows = json.loads(get(APPLE.replace("entity=album", "entity=song")))["results"]
                mine = [r for r in rows if r.get("wrapperType") == "track" and r.get("previewUrl")]
            url, link = find_preview(title, version, albums, mine)
            s["looked"] = today
            if not url:
                s.pop("audio", None)
                continue
            if url != s.get("audio") or not file.exists():
                with tempfile.NamedTemporaryFile(suffix=".m4a") as tmp:
                    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                        tmp.write(r.read())
                    tmp.flush()
                    result = beat.analyse(tmp.name)
                file.parent.mkdir(exist_ok=True)
                file.write_text(json.dumps(result, separators=(",", ":")), encoding="utf-8")
            s["audio"] = url
            if link:
                s["link"] = link
        except Exception as e:  # noqa: BLE001
            print("sound skipped for", title, "-", e)
    data["sounds"] = {k: v for k, v in kept.items() if k in wanted}


def song_meta(base, track, albums):
    """Credits, cover and colour for a song that is new to the list."""
    people, art = embed(track)
    name = slug(base)
    match = [a for a in albums if a["title"].lower() == base.lower()]
    save_cover(match[0]["art"] if match else art, name)
    return {"title": base, "artists": people, "with": ", ".join(p for p in people if p.upper() != "MGD"), "cover": name}


def main():
    data = json.loads(PATH.read_text(encoding="utf-8"))
    before = json.dumps(data, sort_keys=True)
    today = datetime.date.today().isoformat()
    status = {}
    albums = []

    try:
        albums = apple_albums()
        fresh = [a for a in albums if a["date"] <= today and "INSTRUMENTAL" not in a["title"].upper()
                 and any(p.upper() == "MGD" for p in a["artists"])][:5]
        if len(fresh) < 5:
            raise ValueError(f"only {len(fresh)} releases")
        links = data.setdefault("spotify_links", {})   # direct Spotify links, by cover name; without one the page links to a search
        releases = []
        for a in fresh:
            name = slug(a["title"])
            save_cover(a.pop("art"), name)
            releases.append({**a, "cover": name, **({"spotify": links[name]} if name in links else {})})
        releases[0]["list"] = track_list(releases[0])
        data["releases"] = releases
        status["apple"] = f"ok, newest is {releases[0]['title']}"
    except Exception as e:  # noqa: BLE001
        status["apple"] = f"failed: {e}"[:200]
        print("releases skipped:", e)

    try:
        page = get(KWORB)
        rows = kworb_rows(page)
        if len(rows) < 10 or sum(n for _, n, _ in rows) < data.get("total_streams", 0) * 0.5:
            raise ValueError(f"kworb table looks wrong ({len(rows)} rows)")
        groups = {}
        for title, n, track in rows:
            groups.setdefault(title.split(" - ")[0].strip(), []).append((n, track))
        meta = data.setdefault("meta", {})
        songs = []
        for base, versions in sorted(groups.items(), key=lambda kv: -sum(n for n, _ in kv[1]))[:10]:
            top_track = max(versions)[1]
            m = meta.get(base.lower())
            if m is None:
                m = meta[base.lower()] = song_meta(base, top_track, albums)
            songs.append({**m, "versions": len(versions), "streams": sum(n for n, _ in versions), "track": top_track})
        data["songs"] = songs
        data["total_streams"] = sum(n for _, n, _ in rows)
        data["tracks"] = len(rows)
        m = re.search(r"Last updated:\s*([\d/]+)", page)
        if m:
            data["kworb_updated"] = m.group(1)
        status["kworb"] = f"ok, {len(rows)} tracks"
    except Exception as e:  # noqa: BLE001
        status["kworb"] = f"failed: {e}"[:200]
        print("kworb update skipped:", e)

    try:
        page = html.unescape(get(SPOTIFY))
        m = re.search(r"([\d][\d.,]*)\s*([KM]?)\s+monthly listeners", page)
        if not m:
            raise ValueError("monthly listeners not found")
        raw, unit = m.group(1), m.group(2)
        n = float(raw.replace(",", "")) * {"K": 1e3, "M": 1e6}[unit] if unit else int(re.sub(r"[.,]", "", raw))
        old = data.get("monthly_listeners", 0)
        # a rounded figure such as "1.4M" only replaces the exact one when it has really moved
        if not unit or abs(n - old) > 0.06 * max(old, 1):
            data["monthly_listeners"] = int(n)
        data["listeners_checked"] = today
        status["spotify"] = f"ok, read {raw}{unit}"
    except Exception as e:  # noqa: BLE001
        status["spotify"] = f"failed: {e}"[:200]
        print("spotify listeners skipped:", e)

    try:
        sounds(data, albums, today)
        status["sound"] = f"ok, {sum(1 for v in data['sounds'].values() if v.get('audio'))} of {len(data['sounds'])} songs have a preview"
    except Exception as e:  # noqa: BLE001
        status["sound"] = f"failed: {e}"[:200]
        print("sounds skipped:", e)

    # what the last run managed to read, so a quiet failure is visible in the file
    data["sources"] = status

    if json.dumps(data, sort_keys=True) != before:
        data["updated"] = today
        PATH.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print("data.json updated")
    else:
        print("no change")


if __name__ == "__main__":
    sys.exit(main())
