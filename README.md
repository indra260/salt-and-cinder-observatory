# Salt & Cinder: The Tide-Locked Observatory — 3 Painted Scenes, 21 Labeled Hotspots, 4 Verbs, 7 Inventory Objects, 1 Puzzle Chain, 1 Lit Lens

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/indra260/salt-and-cinder-observatory/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/indra260/salt-and-cinder-observatory/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure, painted entirely in canvas
with no external assets and no network. Mara, the lantern-keeper's
apprentice, must relight a tide-locked observatory before the fleet rides
the ebb home past the reef.

## What's inside (verified contents)

- **3 connected painted scenes** — Salt Pier and the observatory exterior,
  the Keeper's Workshop, and the Lens Chamber — with gradients, stars and
  moon, a glittering sea, seven bobbing fleet lanterns, parallax headlands,
  stone and wood textures, and warm lantern glow throughout.
- **21 labeled hotspots** (7 per scene) with glowing dashed outlines, name
  pills, and a verb cursor that reads "Use Brass Key on…" as you hover.
- **A visible animated character** — Mara walks to clicked points with a
  stride cycle, swinging lantern and satchel; Old Tam keeps the pier.
- **4 verbs** — Look, Take, Use, Talk — by button or keys 1–4, plus a Hint
  button (H), an objective tracker ribbon, and dialogue lines with speaker
  names and portrait medallions.
- **An inventory strip** starting with 2 objects (Brass Key, Oil Flask) and
  7 collectable object types in all: key, oil flask, empty flask, rope
  coil, crank handle, storm matches, star chart.
- **A real puzzle chain** — unlock the tide gate, search the workshop, fill
  the brass reservoir, raise the great lens with the winch, and light the
  great lamp for the ending screen with its sweeping light beam.
- **Keyboard support** — arrows/WASD walk, E interacts, 1–4 choose verbs,
  H shows a hint, R restarts.
- **Sound** — WebAudio oscillator cues (unlock, pour, crank, bell, ignite),
  muted until the first click.
- **Save progress** in localStorage, restored on the next visit.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server; `game/index.html` plays
offline in desktop Chrome.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` via `buildDossier` from `vendor/makefun-game.ts`.

## Source map

- `game/src/config.js` — stage geometry, palette, verbs, item catalogue
- `game/src/world.js` — the 3 scenes, 21 hotspots, all dialogue lines
- `game/src/state.js` — game state, puzzle chain, objectives, saving
- `game/src/paint.js` — canvas-painted backgrounds for every scene
- `game/src/character.js` — Mara and Old Tam, walk cycle, lantern glow
- `game/src/render.js` — title/objective bars, hotspots, dialogue, verbs,
  inventory strip, verb cursor, ending banner
- `game/src/input.js` — mouse and keyboard handling
- `game/src/audio.js` — WebAudio oscillator sound cues
- `game/src/main.js` — boot, animation loop, screenshot staging
- `main.ts` / `serve.ts` — dossier handover and local static server

Controls at a glance: click a glowing hotspot and Mara walks over and acts;
click the floor to walk; click an inventory object, then its target.

## License

MIT — see `LICENSE`.
