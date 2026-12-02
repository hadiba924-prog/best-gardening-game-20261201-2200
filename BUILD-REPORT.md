# Build report — Sunnypatch Garden

Entry for `best-gardening-game-20261201-2200`, built 2 Dec 2026 in this
session (after the 2026-12-01T22:00:00Z opening). Everything in this folder
was authored fresh here; `vendor/makefun-game.ts` is the kit's copy,
byte-for-byte (sha256 verified against `kit.json`).

## The game

**Sunnypatch Garden** — an original 2D canvas gardening game, no libraries,
no downloaded assets, no network requests. Three beds × eight plots, six
crops (Lettuce, Carrot, Sunflower, Tomato, Strawberry, Pumpkin) with
different grow times, prices and season affinities; four seasons of ten days
each with a harvest goal and coin bonus per season; watering can in hand,
seed shop and harvest basket with sell; title, pause and year-complete
screens; synthesized WebAudio sounds; keyboard (1–6, C, X, Space, S, P, M)
and mouse controls. A full year (40 days) ends with a results screen and
restart.

## Files

- `main.ts` — entry program, Node 22 stdlib only. Clears only the *contents*
  of the output dir (never the dir itself), copies `game/` + `screenshots/`,
  writes `dossier.json` via `buildDossier`.
- `vendor/makefun-game.ts` — kit copy, unchanged (sha256
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`).
- `game/index.html` + `game/src/` — `config.js`, `state.js`, `game.js`,
  `render.js`, `input.js`, `layout.js`, `audio.js`, `shots.js`, `main.js`
  (1,665 lines total, one job per file).
- `LICENSE` — canonical MIT text, Copyright (c) 2026 Aldi Sopa.
- `README.md` — game description, controls, and the three make.fun badges
  (all three badge URLs verified HTTP 200 with curl).

## Screenshots (real renders, headless Chrome, 1280×720)

| File | Size | Shows |
| --- | --- | --- |
| `1-summer-garden.jpg` | 147,579 B | Summer Day 6, crops at stages 0–3, READY frames, can in hand, calendar + seed shop + basket |
| `2-watering-action.jpg` | 137,595 B | Spring Day 4, can over a bed with droplets falling |
| `3-autumn-harvest.jpg` | 144,854 B | Autumn Day 8, ripe pumpkins, full basket (22 items, SELL 350c), goal met |
| `4-winter-calendar.jpg` | 135,351 B | Winter Day 2, calendar on screen, hardy crops only |

## Verification (all passed)

- `MAKEFUN_OUTPUT_DIR=out node main.ts` run twice (two separate dirs):
  exit 0 both times, `dossier.json` byte-identical —
  sha256 `c36378aa5ed4b85dd61d256ac9b35bebf20126191b57e4c1b743a68778c23687`
  (811,920 bytes, under the 1.5 MiB cap).
- Same output dir run twice in a row: exit 0 both times, same hash.
- `diff -r` of the two outputs: identical. Output holds `dossier.json` +
  `game/` + `screenshots/`, no dotfiles, 1.43 MB total.
- Headless Chrome (Playwright `chromium_headless_shell`): every screenshot
  load reported **0 console errors and 0 failed network requests**; the
  title screen was also probed with 0 errors.
- Interactive smoke test via CDP (real clicks + keys): START → select
  Tomato → plant → water with `C` → end day with Space. Result: Day 2,
  "Morning! 1 crop grew overnight.", tomato sprout visible, seed count
  2 → 1, 0 console errors, 0 failed requests.
- Screenshots visually inspected: beds with crops at several growth
  stages, watering can in hand (over the garden and in the IN HAND panel),
  seed + harvest inventory, season calendar with day grid — all legible.

## Limitations (honest notes)

- Real keyboard/mouse input was tested only through CDP-synthesized events,
  not a human hand on a physical keyboard.
- Sounds are synthesized WebAudio; they were not listened to — only the
  code paths were exercised (no errors on click/key handlers).
- The game was tested in headless Chrome; desktop Chrome with a real
  window was not available in this environment.
- Winter's look is a pale sky + snow specks; beds do not get snow caps.
