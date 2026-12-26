# Lowwater Ledger

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/sichyo03/lowwater-ledger-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/sichyo03/lowwater-ledger-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**"The road exists only while the sea is taking it back."**

You are Wren, the tide-post rider. Forty-eight island villages sit on mounds
above a vast tidal flat, joined by salt causeways that exist only between
tides. Every delivery — fever medicine, insulin, a birth letter, lamp oil —
is a race against rising water, and every village you fail remembers: its
trust falls, its lamp goes dark on the chart next tide, and the debt is
written into a ledger that runs for twelve tides.

## One linked resource: the tide

There is no separate stamina bar, fuel gauge, or timer. The tide is all of
them at once:

- Each of the 192 causeways has its own sill height, so each drowns at a
  different minute. The chart badges your routes and a sample of the rest
  with their flood countdowns.
- Wading speed, sail-cart speed (wind on firm sand, bogged in floodwater),
  and skiff draft versus cargo weight all read the same water level.
- The route planner prices three ways across in metres and minutes against
  the flood, with plain verdicts: *SAFE — go now*, *TIGHT — no stops*,
  *TOO LATE — take the skiff*.
- Delivery windows, village trust, and which lamps are lit tonight all
  follow from where the water was when you crossed.

## The world, in numbers the code actually generates

- 6,400 m × 6,400 m of tidal flat, seeded and organic — no grid anywhere
- 48 named villages, 192 curved causeways, 7,680 painted tide-posts
- 384 delivery contracts, 480 landmarks (wreck ribs, salt spires, drowned
  chapels, bell buoys), 864 named villagers
- 12 tides of persistent trust, lamps, and debts in the ledger

Every headline number in the HUD is the length of an array the generator
built. The chart geometry matches the simulated world positions exactly.

## Controls

| Key | Action |
| --- | --- |
| WASD / arrow keys | Move |
| 1 / 2 / 3 | On foot / sail-cart / skiff |
| M | Full nautical chart |
| E | Deliver |
| R | Rescue nearest stranded walker (96 lanterns on the posts) |

The tide rises in real time while you play. Roads flood, the foam edge
advances across the flats, and the route verdicts change under you.

## Layout

- `game/index.html` — canvas shell, no network, no external assets
- `game/src/world-generation.js` — seeded villages, causeways, posts,
  contracts, landmarks, villagers
- `game/src/tide-simulation.js` — the one linked resource
- `game/src/causeway-network.js`, `route-planner.js` — flood countdowns and
  three priced ways across
- `game/src/sail-cart.js`, `skiff-draft.js` — vehicle physics against water
- `game/src/village-ledger.js` — trust, lamps, debts across twelve tides
- `game/src/render-world.js`, `render-chart.js`, `hud.js` — painterly
  canvas rendering: layered sky, hazed landmarks, wet-sand sheen, foam,
  a hand-inked parchment chart
- `game/src/main.js` — loop, input, and the four staged proof scenes
  (`?shot=1..4`)
- `screenshots/` — cover mid-crossing, full chart, village delivery,
  skiff-and-ledger at dusk
- `main.ts` — builds the submission dossier into `MAKEFUN_OUTPUT_DIR`

## Running it

Open `game/index.html` through any static file server, or build the dossier:

```sh
MAKEFUN_OUTPUT_DIR=/output node main.ts
```

Canvas 2D only. No dependencies, no network calls, no external assets —
every house, wave, and face is drawn in code.

Entered on make.fun https://make.fun/?ref=sichyo03&utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000
