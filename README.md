# mgd-web

The website at [mgdbrfunk.com](https://mgdbrfunk.com).

- `index.html`: the page visitors get. It is written by a script, so do not edit it by hand.
- `src/`: the page's source. `page.html` holds the text and structure, `page.css` the look. `engine.js` is the clock that reads the bass, `scenes.js` draws the fog, the fire and the pond, `page.js` runs the cards, the player and the top 10, `demo.js` the demo form.
- `data.json`: what changes over time (newest releases, top 10 songs, monthly listeners, and for each song its preview address and the colours of its cover).
- `beats/`: the bass (30-150 Hz), spectrum, kicks and drop of each preview. Everything that moves on the page follows these numbers.
- `covers/`, `assets/`: cover art in three sizes; artwork with its depth map, fonts, and the waves traced from the artwork.
- `scripts/update.py`: refreshes `data.json` and `covers/` from Apple Music, Spotify's public embed and kworb.net.
- `scripts/beat.py`, `scripts/colour.py`: measure a preview, and take four colours from a cover.
- `scripts/build.py`: writes `index.html` from `src/` and `data.json`. Run it after changing either.
- `.github/workflows/update.yml`: runs both once a day and commits the result, so a new EP shows up as the latest release by itself.

By hand:

- `versions` in `data.json` chooses which version of a release is shown and played, for example `{"pipelia": "Slowed"}`. Without an entry it is the original. The newest release is also the song that starts when the page opens.
- Spotify does not give the monthly listeners to the daily job. Change `monthly_listeners` in `data.json` when it has moved.
- A new release links to a Spotify search until its album link is added to `spotify_links` in `data.json`, for example `"pipelia": "https://open.spotify.com/album/..."`. The name is the one used in `covers/`.

Porkbun Static Hosting publishes every commit on `main`. The hosting was set up again on 31 Dec 2026 after the first plan lapsed; if the plan ever ends, the site needs GitHub Connect linked again (Porkbun, Static Hosting page, GitHub Connect, repository `mgd-web`, branch `main`).
