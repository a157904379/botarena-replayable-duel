# BotArena

[![make.fun](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/a157904379/botarena-replayable-duel/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/a157904379/botarena-replayable-duel/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

Open **game/index.html** in desktop Chrome directly. No build, server, downloads or network required. Select the two bots and an unsigned 32-bit seed, then New duel and Play. Click a timeline number to inspect a specific dispatch.

![Arena in progress](screenshots/1-arena.jpg)

## Rules and replay

Each leg starts at 24 units per player. On 30 orders the lowest valid integer bid wins (seat 1 wins ties). Bids must exceed 3 points per unit, fit capacity and not exceed the ceiling. Only the winner spends units and banks bid minus cost. No valid bid means no delivery. The same orders run again with seats reversed. Combined points decide the duel, including draws.

Replay reconstructs the full match from players and seed. Try Taktik vs Zufall-fix, seed 2026: inspect order 7 in both legs. The hash is a short FNV-1a fingerprint of the serialized log, not an authentication mechanism. Developer exports the complete match as JSON and validates imports by replaying the same bots and comparing every field. Use the original bot versions to import.

Leaderboard runs each pair over three consecutive seeds (wrapping at 2^32). Each two-leg duel earns 3/1/0 league points; ties in the table sort by average combined score. Compare uses the first three other bots in registry order for both versions. Totals are test-bot scores across the same nine duels per version. Each changed winner or profit has links to both replays.

## Add a bot

Append a pure, synchronous strategy to `game/bots.js`, then reload. Give each revision a distinct name to compare them:

```js
registerBot('Scout', 'Economy', ({size, ceiling, cost, capacity, left, roll}) => {
  if (capacity < size || ceiling <= cost) return null;
  return cost + 1;
});
```

The frozen state includes the current order size, ceiling, cost, your remaining capacity, orders left including this one, and a seeded uniform roll in [0,1). Return an integer or `null` to pass. No external state, clocks or Math.random. Strategies are trusted local code, not sandboxed plugins. The referee filters invalid offers and treats exceptions as a missed bid.

## Verify and package

From the repository root, with Node 22.18+:

```sh
node test.mjs
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The grader uses `/output` by default. The packaging entrypoint and unchanged dossier vendor come from the make.fun kit (MIT). Local toolbar icons: Lucide (ISC, with Feather-derived icons under MIT; see [notices](game/icons/LICENSE)). Original canvas sprites and skyline. Application licensed under MIT.
