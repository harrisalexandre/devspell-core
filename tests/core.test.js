import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng, hashString } from '../src/random.js';
import { clamp, lerp, normalizeAngle, projectIsometric, unprojectIsometric } from '../src/geometry.js';
import { findPath, hasLineOfSight } from '../src/pathfinding.js';

test('seeded RNG is reproducible', () => {
  const a = createRng(123), b = createRng(123);
  assert.deepEqual(Array.from({ length: 8 }, a), Array.from({ length: 8 }, b));
});
test('RNG helpers stay within bounds', () => {
  const rng = createRng(7);
  for (let i = 0; i < 100; i++) assert.ok(rng.int(2, 5) >= 2 && rng.int(2, 5) <= 5);
  assert.equal(rng.pick(['only']), 'only');
  assert.equal(rng.weighted([['x', 1]]), 'x');
});
test('string hashing is stable', () => assert.equal(hashString('core'), hashString('core')));
test('geometry helpers work', () => {
  assert.equal(clamp(12, 0, 10), 10);
  assert.equal(lerp(0, 10, 0.5), 5);
  assert.ok(Math.abs(normalizeAngle(3 * Math.PI) - Math.PI) < 1e-9 || Math.abs(normalizeAngle(3 * Math.PI) + Math.PI) < 1e-9);
});
test('isometric projection round-trips', () => {
  const point = { x: 4, y: 7 };
  const screen = projectIsometric(point.x, point.y);
  const world = unprojectIsometric(screen.x, screen.y);
  assert.ok(Math.abs(world.x - point.x) < 1e-9);
  assert.ok(Math.abs(world.y - point.y) < 1e-9);
});
test('A* finds a route and avoids blocked corners', () => {
  const walls = new Set(['1,0','0,1']);
  const path = findPath({ width: 3, height: 3, isWalkable: (x,y) => !walls.has(`${x},${y}`), start: [0,0], goal: [2,2] });
  assert.equal(path, null);
  const open = findPath({ width: 3, height: 3, isWalkable: () => true, start: [0,0], goal: [2,2] });
  assert.equal(open.length, 2);
});
test('line of sight detects obstacles', () => {
  assert.equal(hasLineOfSight((x,y) => !(x === 1 && y === 0), 0, 0, 2, 0), false);
});
