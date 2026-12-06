# THE LAST LIGHT

[![Make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/xclouds8/the-last-light-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/xclouds8/the-last-light-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete point-and-click game for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): old lighthouse keeper Ansel must light the great lamp before the storm swallows the sea.

## The game

One painted room, one storm, one lamp. The great lamp is cold, its wick is locked inside the cabinet, and the only key hangs around Ansel's neck — on a cord he cannot reach while the wind howls. Find the key, open the cabinet, ready the wick, strike a match, and light the lamp before the dark wins.

- **3 hotspots** — the great lamp, the lamp cabinet, the storm window — each answers back, with a hover glow and a label.
- **2 inventory objects** — a brass key and a matchbox — always visible in the strip at the bottom. Click to pick one up, click a hotspot to use it.
- **Dialogue** — Ansel speaks every step of the way, in a line at the bottom of the screen. Using the wrong thing in the wrong order teaches the order instead of punishing it: the matches never run out, so the game can never soft-lock.
- **A living room** — seeded rain on the window, a lamp that breathes and sweeps its beam across the sea once lit, and sounds synthesised live with WebAudio (wind, a match strike, a cabinet creak, the lamp's flare). No audio files, no network.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Mouse and keyboard: click hotspots, `1` / `2` select the key / matchbox, `Esc` puts an item down, `R` restarts, `M` mutes.

## Layout

- `game/` — the playable game, static files only: `index.html`, `src/` (one file per job: `puzzle`, `dialogue`, `inventory`, `scene`, `effects`, `audio`, `assets`, `main`), `assets/` (four painted images).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.
- `serve.ts` — a tiny static server for local playtesting.
- `shots.json` — the four staged screenshots.
- `vendor/makefun-game.ts` — the kit's library, unchanged.
