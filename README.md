# NORTHLIGHT RESCUE — 48 rescues, 12 ice fields, 120 flares, 16 rival pilots, 4 storm tiers, 3 modes, 24 upgrades

[![make.fun bounty](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/leoncapcom6/makefun-northlight-rescue/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/leoncapcom6/makefun-northlight-rescue/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)

An Arctic night rescue flight game that runs offline in a desktop browser.
You fly a search-and-rescue aircraft over cracked sea ice under the aurora:
find stranded crews with your searchlight, mark the ice with flares, pick the
survivors up low and slow, then thread the approach brackets and land on a
flare-lit ice runway before fuel, storm or airframe damage ends the sortie.

## The sortie

- **48 rescues** across **12 named ice fields**, from Kestrel Shelf to
  Widow's Anvil, each with its own wind, ice pressure and runway heading.
- **120 flares** to spend marking ships, survivors and thresholds; a flare
  dropped in the right place is worth more than one dropped early.
- **16 rival pilots** working the same ice — beat them to a crew and the
  rescue is yours, dawdle and they take the points.
- **4 storm tiers** (Clear Night, Ground Drift, Whiteout, Polar Low) that
  push the aircraft sideways, eat visibility and punish fast landings.
- **3 modes**: Rescue Campaign (the full 48), Flare Rush (timed marking
  runs) and Storm Landing (touch down in the worst weather you can pick).
- **24 upgrades** across engine, tanks, wings, searchlight, skis and
  instruments, bought with rescue points between sorties. Every upgrade is
  fuel you did not carry: the hangar makes you choose.

## Controls

| Input | Action |
| --- | --- |
| Arrow keys / A, D | Bank and pitch (turn discipline matters: hard banks bleed speed) |
| W / S or Shift / Ctrl | Throttle up / down |
| Mouse move | Gentle steering toward the pointer |
| F or mouse click | Drop a flare |
| L | Toggle the searchlight |
| C | Cockpit view with lit analog gauges |
| M | Mission map and hangar (buy upgrades, pick the next ice field) |
| 1 / 2 / 3 | Rescue Campaign / Flare Rush / Storm Landing |
| R | Restart the sortie after a crash or a completed landing |

Fly slow and low over a lit crew to pick them up. Stall warning means the
wing is about to quit: nose down, throttle up, or the ice decides for you.
Land on the flare runway inside the approach brackets, slow and shallow —
a hard arrival costs airframe, and the damage panel remembers every one.

## Running it

Open `game/index.html` in desktop Chrome, or serve the folder:

```sh
node serve.ts   # http://localhost:8080
```

No network, no libraries, no build step: hand-written canvas 2.5D in
`game/src/`, one job per file. `main.ts` hands the entry in by copying
`game/` and `screenshots/` to the output directory and writing
`dossier.json` with the kit's `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
