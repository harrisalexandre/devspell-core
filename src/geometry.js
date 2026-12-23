export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const lerp = (start, end, amount) => start + (end - start) * amount;
export const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
export const distanceSquared = (ax, ay, bx, by) => (bx - ax) ** 2 + (by - ay) ** 2;
export const angleBetween = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

export function normalizeAngle(angle) {
  const fullTurn = Math.PI * 2;
  return ((angle + Math.PI) % fullTurn + fullTurn) % fullTurn - Math.PI;
}

export function projectIsometric(x, y, tileWidth = 64, tileHeight = 32) {
  return { x: (x - y) * tileWidth / 2, y: (x + y) * tileHeight / 2 };
}

export function unprojectIsometric(screenX, screenY, tileWidth = 64, tileHeight = 32) {
  return {
    x: screenY / tileHeight + screenX / tileWidth,
    y: screenY / tileHeight - screenX / tileWidth,
  };
}
