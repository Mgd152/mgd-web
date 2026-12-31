# mgd-web

The website at [mgdbrfunk.com](https://mgdbrfunk.com).

- `index.html`, `hero.jpg`: the page.
- `data.json`: the numbers the page shows (top 10 songs, total streams, monthly listeners).
- `scripts/update.py`: rebuilds `data.json` from kworb.net and Spotify.
- `.github/workflows/update.yml`: runs the script once a day and commits the result.

Porkbun Static Hosting publishes every commit on `main`. The hosting was set up again on 31 Dec 2026 after the first plan lapsed; if the plan ever ends, the site needs GitHub Connect linked again (Porkbun, Static Hosting page, GitHub Connect, repository `mgd-web`, branch `main`).
