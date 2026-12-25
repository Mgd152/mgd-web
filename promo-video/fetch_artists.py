#!/usr/bin/env python3
"""Every main artist of a song, as the stores credit them. Run this before the preset is written (owner's rule).

    python3 fetch_artists.py "<title> <artist>"          e.g. "cromatico super slowed dj ra1zy"
Asks Deezer (contributors with their role) and Apple Music (the full artist line). Pick the release whose version and length match the
owner's file; every name with role Main belongs on the card, in the stores' order and spelling.
"""
import json, subprocess, sys, urllib.parse
def get(url):
    r = subprocess.run(['curl', '-sS', '-m', '30', url], capture_output=True).stdout
    try: return json.loads(r)
    except ValueError: return {}
q = ' '.join(sys.argv[1:]); words = [w for w in q.lower().split() if len(w) > 2]
print('Deezer'); seen = 0
for r in get('https://api.deezer.com/search?' + urllib.parse.urlencode({'q': q, 'limit': 15})).get('data', []):
    if words[0] not in r['title'].lower(): continue
    t = get(f"https://api.deezer.com/track/{r['id']}"); c = t.get('contributors', []); seen += 1
    print(f"  {t.get('title')} | main: {', '.join(x['name'] for x in c if x.get('role') == 'Main')} | other: {', '.join(x['name'] + ' (' + str(x.get('role')) + ')' for x in c if x.get('role') != 'Main') or '-'} | {t.get('duration')} s | {t.get('release_date')} | {t.get('isrc')}")
    if seen == 8: break
print('Apple Music')
for r in get('https://itunes.apple.com/search?' + urllib.parse.urlencode({'term': q, 'entity': 'song', 'limit': 15})).get('results', []):
    if words[0] in r.get('trackName', '').lower(): print(f"  {r['trackName']} | {r['artistName']} | {round(r.get('trackTimeMillis', 0) / 1000)} s | {r.get('releaseDate', '')[:10]}")
