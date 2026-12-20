# Terrace Duster

[![make.fun](https://img.shields.io/badge/make.fun-best--flight--game-blue)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![play offline](https://img.shields.io/badge/play-offline%20in%20browser-orange)](game/index.html)

A crop-duster flight game over flooded rice terraces. Spray every marked
field to at least 85% coverage before the tank and fuel run dry. Wind pushes
the spray sideways, power lines and egrets punish low flying, and the refill
strip on the valley floor is your only way back to a full tank.

## Fly

Open `game/index.html` in a desktop browser. No network, no build step.

- Arrow keys or WASD: pitch and bank
- Shift / Ctrl: throttle up and down
- Space (hold): spray
- Mouse: gentle steering toward the pointer
- R: restart the sortie, P: pause

## Hand in

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to `out/` and writes `out/dossier.json`.
