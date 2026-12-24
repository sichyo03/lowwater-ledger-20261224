# Lowwater Ledger

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/sichyo03/lowwater-ledger-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/sichyo03/lowwater-ledger-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**"The road exists only while the sea is taking it back."**

You are Wren, tide-post rider on a 3,200m × 3,200m tidal flat. Twelve island
villages are joined by 36 causeways that exist only at low water. One resource
— the TIDE — drives everything: which roads are open and for how many minutes,
how fast you wade, whether your sail-cart bogs in wet sand, whether your skiff
floats its cargo in the channels, and whether Mara gets her fever medicine
before the flood cuts her village off.

- **World, generated for real:** 3,200m × 3,200m, 12 named villages, 36
  causeways each with its own sill height and flood window, 720 tide-posts
  (20 surveyed posts along every causeway), 96 delivery contracts for named
  people, 60 horizon landmarks (a bell tower or lighthouse for every village,
  plus 48 wreck ribs and salt spires across the flat), 7-tide campaign.
- **Three ways to travel:** on foot (wading depth slows you), sail-cart (fast
  on dry flat, bogged by wet sand and heavy cargo), skiff (channels at high
  water, draft vs cargo decides if you float).
- **Route choice with numbers:** every crossing offers fast vs safe vs wet,
  priced in metres, minutes-to-flood, crossing time and draft-vs-depth.
- **Consequences persist:** a missed village loses trust, owes a debt, and its
  lamp goes dark on the chart next tide. Staked tide-posts stay surveyed.
  Damaged trust stays damaged until you make it right. After 7 tides the
  ledger is balanced — or the sea keeps the roads.

## How to play

Open `game/index.html` in a browser (or serve the folder: `python3 -m http.server`).

- **WASD / arrows** — move
- **1 / 2 / 3** — on foot / sail-cart / skiff
- **M** — full chart (map matches the world geometry)
- **E** — deliver at the target village; elsewhere toggles route choice
- **Space** — stake the nearest tide-post (surveyed forever)
- **Click a village** — plan fast/safe/wet routes to it

Staged proof scenes: `game/index.html?shot=1` … `?shot=4`.

## Layout

- `main.ts` — Node entry: copies `game/` + `screenshots/` to the output dir
  and writes `dossier.json` via the vendored make.fun kit.
- `game/src/` — one module per job: `tide-simulation.js`,
  `causeway-network.js`, `route-planner.js`, `sail-cart-physics.js`,
  `skiff-draft.js`, `village-ledger.js`, `landmark-world.js`,
  `minimap-and-map.js`, `delivery-contracts.js`, `hud-tide-gauge.js`,
  `render-world.js`, `input-controls.js`, `shot-staging.js`,
  `seeded-rng.js`, `audio-synth.js`, `main.js`.

Entered on make.fun https://make.fun/?ref=sichyo03&utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000
