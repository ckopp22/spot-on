# Spot That

Fast portrait matching game: two round cards, tap the one object that appears on both.
Plain HTML, CSS and JavaScript modules. No build step. Design doc: `docs/MDD.md`.

## Run locally
```
python3 -m http.server 8080      # then open http://localhost:8080
node --test                      # run the tests
```
On desktop the game shows as a phone-shaped column. On localhost the service worker is off so you always see fresh files; add `?sw=1` to the URL (http://localhost:8080/?sw=1) to test offline caching.

## Release checklist
1. `node --test` passes.
2. `node tools/make-precache.mjs --bump` refreshes the offline file list in `sw.js` and bumps the cache version (`spot-on-vN`). Tests fail if the list is out of date.
3. Commit and push to `main`.

## Deploy to GitHub Pages
1. Repo `spot-on`, branch `main` (already set up).
2. Settings > Pages > Deploy from a branch > branch `main`, folder `/ (root)`.
3. The game appears at `https://ckopp22.github.io/spot-on/`. All paths in the project are relative, so the subfolder works.
4. A custom domain can be added later in the same Pages settings.

## Device QA (iPhone)
1. Open the Pages URL in Safari, tap Share > Add to Home Screen.
2. Open it from the home screen once while online (this fills the offline cache).
3. Turn on airplane mode, force-quit, reopen: Home, Settings, Solo, Survivor and 1v1 should all work, and coins and settings should still be there.
4. After a new release: open the app online once, close it fully, reopen. The new version replaces the old cache.
5. Check the notch/home-bar safe areas, an iPhone SE sized screen, Sound OFF, and Reduce Motion (Settings > Accessibility > Motion).

## Icons
`python3 tools/make-icons.py` (needs Pillow) redraws the app icons in `assets/icons/`.
