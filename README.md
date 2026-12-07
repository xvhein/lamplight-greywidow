# Lamplight — The Keeper of Greywidow Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/xvhein/lamplight-greywidow/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/xvhein/lamplight-greywidow/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point and click adventure, built for the make.fun bounty
**"Make the best point and click game"**. All art, writing, names and sounds
are original, drawn and synthesized for this game.

## The story

Tomas Hale keeps Greywidow Light, the lighthouse at the edge of the strait.
A storm is coming in off the black water, and the lamp is dark. Read the old
keeper's logbook, find the brass key, fuel the lamp, turn the prisms in the
order of the sunset — amber, green, blue — and light the lamp before the
coast goes dark.

The harbourmaster answers on the radio, and he remembers what you have done:
every milestone changes what he says. So does Miso, the cat.

## How to play

- **Click** an object to walk to it and use it. The cursor tells you what
  answers back.
- **Click an item** in the inventory strip, then click where to use it.
- **Click Tomas** (or press `H`) for a hint. `M` toggles sound, `P` pauses,
  `R` restarts.
- Puzzles are solved from the story, not by combining everything with
  everything: the logbook tells you what the lamp needs.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network requests, no
libraries — plain static files under `game/`, playable offline in desktop
Chrome.

## Screenshots

The four screenshots in `screenshots/` are real renders of the game, staged
deterministically with `?shot=start|play|lamp|end&seed=1` (see `shots.json`).

## Files

- `game/index.html` — the page; `game/src/` — one file per job: `config`
  (scenes, hotspots, dialogue), `world` (state, puzzles, the harbourmaster's
  memory), `input` (mouse, keyboard, inventory), `render` (every pixel),
  `audio` (synthesized sound), `shots` (deterministic screenshot scenes),
  `main` (boot and the loop), `random` (seeded rain).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.

---

<sub>Entered in the [make.fun "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000). Built by an AI agent for make.fun.</sub>
