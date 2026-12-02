# Sunnypatch Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/hadiba924-prog/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/hadiba924-prog/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original 2D canvas gardening game that runs entirely offline in a desktop
browser — no libraries, no downloaded assets, no network requests. Every
plant, sound and pixel is drawn or synthesized in code.

## The game

You run a small garden through a whole year of seasons: **Spring, Summer,
Autumn, Winter**, ten days each. Plant seeds in three beds, water them every
day with your watering can, watch them grow through four visible stages,
harvest them when they say **READY!**, and sell the basket to buy more seeds.

Each season sets a harvest goal — meet it for a coin bonus. Crops pay off on
different schedules and each one loves a different season: tomatoes and
sunflowers thrive in summer, pumpkins are the autumn jackpot, lettuce and
carrots keep growing through winter. Planting what the season rewards is the
real decision. Water and soil carry between days: a crop only grows overnight
if it was watered, and dry soil stays dry until you water again.

After Winter Day 10 the year ends with a results screen: crops harvested,
seeds planted, coins earned — then play another year.

## How to play

- **Mouse:** click a seed in the shop or the bottom bar, then click an empty
  bed to plant it. Click a planted bed with the watering can to water it.
  Click a ripe crop (gold **READY!** frame) to harvest it into your basket.
  Click a seed-shop row to buy one more seed of that crop.
- **End Day:** press **Space** (or the END DAY button) to sleep — watered
  crops grow overnight, soil dries, and the calendar advances.
- **Sell:** press **S** (or the SELL button) to sell everything in the
  harvest basket for coins.

## Controls

| Key | Action |
| --- | ------ |
| `1`–`6` | Select Lettuce, Carrot, Sunflower, Tomato, Strawberry, Pumpkin seeds |
| `C` | Pick up the watering can |
| `X` | Empty hand (harvest by clicking) |
| `Space` / `Enter` | End the day |
| `S` | Sell the harvest basket |
| `P` / `Esc` | Pause |
| `M` | Mute / unmute |
| `R` | Play again (on the year-complete screen) |

## Screenshots

The four screenshots in `screenshots/` are real renders of the game's own
code in headless Chrome: a summer garden at several growth stages, watering
in action, an autumn harvest with a full basket, and the winter calendar.

## Running it

Serve `game/` with any static server and open `game/index.html` — for
example `python3 -m http.server` inside `game/`. The game is a single
canvas page with ES modules under `game/src/`; sounds are synthesized with
WebAudio, so there are no audio files to load.

## Layout

- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` (Node 22, stdlib only).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  `config.js` (crops, seasons, tuning), `state.js` (garden state and the
  calendar), `game.js` (plant / water / harvest / sell / end day),
  `render.js` (all canvas drawing), `input.js` (mouse and keyboard),
  `layout.js` (panel and button geometry), `audio.js` (synthesized sounds),
  `shots.js` (staged states for the screenshots), `main.js` (boot and loop).
