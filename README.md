# Sunpetal Hollow — a gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sontv01034/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sontv01034/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete gardening game that runs offline in a desktop browser from static
files. Plant seeds, water the beds, chase the rain, spray the pests, and
harvest at the right moment: earn **600 coins before the 28-day spring season
ends**.

## How to play

- **Goal:** earn 600 coins by the end of Day 28 (950 for 2 stars, 1300 for 3).
- **Plant:** pick a seed packet in the Seed Shop (or press `1`–`6`), then click
  a bed. Seeds cost coins; every crop has its own grow time and sell price.
- **Water:** press `Q` for the watering can and click a bed. Wet soil grows
  crops; dry soil stalls them, and two dry days wither a crop.
- **Weather:** rain waters every bed for free, sun dries the soil out. The
  season calendar shows past weather and each crop's peak window.
- **Peak season:** harvesting a crop inside its peak window pays **1.5×** —
  plant for the season, not just for today.
- **Pests:** bugs stop a crop growing. Spray them with `T` (2 coins) or clear
  the plot with the trowel (`R`).
- **Harvest:** press `E` and click a ripe (gold ★ READY) crop.
- **End the day:** press `Space` or the End Day button; crops grow overnight.
- `H` help, `M` mute, `N` play again after the season ends.

## The crops

| Crop | Days | Sell | Peak days |
| --- | --- | --- | --- |
| Sunpetal | 2 | 9 | 1–9 |
| Star Carrot | 3 | 15 | 4–13 |
| Frost Lettuce | 3 | 19 | 10–18 |
| Moonberry | 5 | 34 | 8–20 |
| Dew Corn | 6 | 46 | 14–24 |
| Ember Gourd | 8 | 78 | 18–28 |

## Run it

Serve `game/` with any static server and open `index.html` — no build step,
no network requests, no libraries. For example:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

## Layout

- `game/index.html` — the page (canvas + status line).
- `game/src/config.js` — crops, weather, season constants.
- `game/src/state.js` — the garden's state.
- `game/src/world.js` — the rules: planting, watering, harvest, pests, days.
- `game/src/render.js` — all canvas drawing (plants, beds, panels, calendar).
- `game/src/input.js` — mouse and keyboard.
- `game/src/audio.js` — tiny synthesised sounds (WebAudio, no files).
- `game/src/shots.js` — staged screenshot scenes + the scripted self-test.
- `game/src/main.js` — bootstrap and frame loop.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`.

## License

MIT — see [LICENSE](LICENSE).
