# Gobble Run v2 — Turkey's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/xnightgarap-95jp/turkey-run-game-01-v2/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/xnightgarap-95jp/turkey-run-game-01-v2/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original 2D canvas turkey escape game for the [make.fun turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01). Thanksgiving is coming and the farmer is coming faster: run 900 metres from the farmyard, through the kitchen, and out the window — or become dinner.

This is a rebuild of the v1 entry, which placed 2980th of 4864 in blind round 1. A headless bot playtest of v1 showed why: a competent bot escaped only 1 run in 20 and died on the oven flame 47 times out of 59 stumbles — the flame toggled with no warning and its hitbox was wider than the drawn flame. v2 fixes the fairness, shortens the run, and redraws the scenes so they read at a glance when shrunk.

## How it plays

- **Jump** (Space / ↑ / click) over fences, pots and oven flames; **hide** (↓ / S) in the hay bales while the farmer searches; **dash** (Shift / X) when he lunges.
- The **farmer chases** from behind: every stumble lets him catch up, every corn cob and clean dash opens the gap. If the gap closes, you are caught.
- **Oven flames telegraph**: the coils glow orange for 0.6 s before the flame burns, and the flame hitbox matches the flame you see — jumping it is skill, not a lottery.
- **Golden corn** arcs over hazards (+60 score, +22 gap) and **near-miss jumps** pay +15 — risk and skill are rewarded, not just survived.
- Two stages that grow harder: **Stage 1 — The Farmyard** (fences, hay, mud puddles, corn) and **Stage 2 — The Kitchen** (flaming ovens, falling carving knives, steaming pots).
- HUD shows score, distance, corn, lives, a live farmer-proximity meter with its red lunge zone, and a dash-cooldown bar. Title screen, pause, and end screens for **caught** or **escaped**, with restart — plus a session best score, so there is a reason to run again.
- Synthesised WebAudio sound (gobbles, jumps, pickups, the farmer closing in) — no audio files, no network. M to mute.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only: `game/index.html` opens in desktop Chrome and plays offline, with no network request.

## Layout

- `game/index.html`, `game/style.css` — page shell
- `game/src/main.js` — state machine, turkey physics, frame loop, session best
- `game/src/config.js` — tuning, palette, stages
- `game/src/world.js` — spawning, collisions, farmer chase AI, oven flame cycle, near-miss
- `game/src/art.js` — all art, drawn fresh with canvas paths
- `game/src/render.js` — scenery, HUD, title and end screens
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesised WebAudio effects
- `game/src/shots.js` — deterministic screenshot poses (`?shot=start|farm|kitchen|end`)
- `game/src/random.js` — seeded RNG
- `main.ts` — the make.fun entrypoint: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's library, unchanged

## License

MIT — see [LICENSE](LICENSE).
