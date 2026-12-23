# DevSpell Core

A small, framework-free JavaScript toolkit for browser-based 2D games.

This repository contains reusable technical utilities only. It is independent from the DevSpell game and does not include its characters, world, story, art, audio, game data, monetization, backend, or production services.

## Modules

- **Deterministic random** — seeded PRNG, integer/range helpers, weighted choice, and string hashing.
- **Grid pathfinding** — A* on 4- or 8-direction grids, with optional diagonal corner blocking.
- **Geometry** — interpolation, clamping, distance, angle, and isometric projection helpers.
- **Browser input** — pointer, touch, and keyboard state for canvas games, with cleanup support.

## Requirements

- Node.js 20+ for tests
- Modern browser for the input module

## Use

```bash
npm test
```

Import individual modules:

```js
import { createRng } from './src/random.js';
import { findPath } from './src/pathfinding.js';
import { clamp, lerp } from './src/geometry.js';
```

## Scope

DevSpell Core is a general-purpose technical project. DevSpell's game content and creative materials remain separate and are not part of this repository.

## License

MIT. See [LICENSE](./LICENSE).
