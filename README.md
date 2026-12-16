# spot-the-difference-game-2

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/z1ef/spot-the-difference-game-2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/z1ef/spot-the-difference-game-2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Double Take v2 is a spot-the-difference game with twelve procedurally painted scenes — a sunny garden, a beach day, a harbor at dawn, a cat café, a cozy farm, a night market, a snowy village, a desert oasis, a library corner, a rainy city, a coral reef and a star observatory. Each scene is drawn twice by the same code from the same parameters, so the pair matches pixel for pixel except for the planted differences: 78 in all, five to seven per scene, each one well clear of the others. Click either picture to ring a difference on both sides; chained finds build a streak bonus with floating score popups and sparkle bursts, wrong clicks shake the picture and cost points and time (near misses cost less and tell you you're warm), and three hints per scene pulse a ring around a hidden change and name the corner to search. The clock turns gold as par approaches and red once it passes; beat par for a time bonus and up to three stars per scene, with a results breakdown after every scene and a full-run summary — total time, mistakes, hints, stars and best score — at the end. Synthesized WebAudio chimes, drifting clouds, falling snow and rain, and a confetti shower at each finish. The whole game plays by keyboard too — arrows move the ring, Enter marks, Tab switches picture — pausing blurs the pictures so there's no free peeking, and the layout stacks cleanly on phone widths with larger touch targets.

**v2 changes:** four new scenes (beach, farm, rainy city, coral reef) and every scene trimmed to five–seven well-spaced differences; misclick shake, score popups and find bursts; near-miss "warm" feedback; par-time clock colouring and progress pips; per-scene and all-scenes result breakdowns with a saved best score; quadrant-named hints; pause blur; clearer start-screen instructions; roomier mobile layout.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step and no network requests: every script, style and sound is generated from files under `game/`. The entry hand-in program is `main.ts` (Node 22): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=3p1xdg1h&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
