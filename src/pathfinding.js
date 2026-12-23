class MinHeap {
  constructor() { this.values = []; this.priorities = []; }
  get size() { return this.values.length; }
  push(value, priority) {
    const values = this.values, priorities = this.priorities;
    values.push(value); priorities.push(priority);
    let i = values.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (priorities[parent] <= priorities[i]) break;
      [values[parent], values[i]] = [values[i], values[parent]];
      [priorities[parent], priorities[i]] = [priorities[i], priorities[parent]];
      i = parent;
    }
  }
  pop() {
    if (!this.size) return undefined;
    const values = this.values, priorities = this.priorities;
    const first = values[0], lastValue = values.pop(), lastPriority = priorities.pop();
    if (values.length) {
      values[0] = lastValue; priorities[0] = lastPriority;
      let i = 0;
      while (true) {
        const left = i * 2 + 1, right = left + 1;
        let smallest = i;
        if (left < values.length && priorities[left] < priorities[smallest]) smallest = left;
        if (right < values.length && priorities[right] < priorities[smallest]) smallest = right;
        if (smallest === i) break;
        [values[i], values[smallest]] = [values[smallest], values[i]];
        [priorities[i], priorities[smallest]] = [priorities[smallest], priorities[i]];
        i = smallest;
      }
    }
    return first;
  }
}

const DIRECTIONS_4 = [[1,0,1],[-1,0,1],[0,1,1],[0,-1,1]];
const DIRECTIONS_8 = [...DIRECTIONS_4,[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]];

/**
 * A* path search on a rectangular grid.
 * isWalkable(x, y) must return true for traversable cells.
 * Returns cell-center points, or null when no route is found.
 */
export function findPath({ width, height, isWalkable, start, goal, diagonal = true, preventCornerCutting = true, maxVisited = width * height * 4 }) {
  if (!(width > 0 && height > 0) || typeof isWalkable !== 'function') throw new TypeError('Invalid grid configuration');
  let [sx, sy] = start.map(Math.floor), [gx, gy] = goal.map(Math.floor);
  if (sx < 0 || sy < 0 || sx >= width || sy >= height || !isWalkable(sx, sy)) return null;
  if (gx < 0 || gy < 0 || gx >= width || gy >= height || !isWalkable(gx, gy)) return null;
  if (sx === gx && sy === gy) return [{ x: goal[0], y: goal[1] }];

  const key = (x, y) => y * width + x;
  const startKey = key(sx, sy), goalKey = key(gx, gy);
  const costs = new Map([[startKey, 0]]);
  const cameFrom = new Map();
  const open = new MinHeap();
  open.push(startKey, 0);
  const directions = diagonal ? DIRECTIONS_8 : DIRECTIONS_4;
  let visited = 0;

  while (open.size && visited < maxVisited) {
    const current = open.pop();
    if (current === goalKey) {
      const path = [];
      let cursor = goalKey;
      while (cursor !== startKey) {
        const x = cursor % width, y = Math.floor(cursor / width);
        path.push({ x: x + 0.5, y: y + 0.5 });
        cursor = cameFrom.get(cursor);
      }
      path.reverse();
      path[path.length - 1] = { x: goal[0], y: goal[1] };
      return path;
    }
    visited++;
    const x = current % width, y = Math.floor(current / width);
    for (const [dx, dy, stepCost] of directions) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height || !isWalkable(nx, ny)) continue;
      if (dx && dy && preventCornerCutting && (!isWalkable(x + dx, y) || !isWalkable(x, y + dy))) continue;
      const next = key(nx, ny), candidate = costs.get(current) + stepCost;
      if (candidate >= (costs.get(next) ?? Infinity)) continue;
      costs.set(next, candidate);
      cameFrom.set(next, current);
      const hx = Math.abs(nx - gx), hy = Math.abs(ny - gy);
      const heuristic = diagonal ? Math.max(hx, hy) + (Math.SQRT2 - 1) * Math.min(hx, hy) : hx + hy;
      open.push(next, candidate + heuristic);
    }
  }
  return null;
}

/** Grid line-of-sight test using evenly spaced samples. */
export function hasLineOfSight(isWalkable, ax, ay, bx, by) {
  const steps = Math.ceil(Math.hypot(bx - ax, by - ay) * 3);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (!isWalkable(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t))) return false;
  }
  return true;
}
