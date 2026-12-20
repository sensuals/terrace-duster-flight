# Terrace Duster

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/sensuals/terrace-duster-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/sensuals/terrace-duster-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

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
