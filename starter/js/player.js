import { SPRINT_MULTIPLIER } from "./config.js";
import { world } from "./world.js";

/**
 * Premakne igralca glede na WASD / puščice, opcijsko sprinta s Shift
 * in omeji položaj na rob platna.
 * @param {number} dt — čas od zadnjega frejma v sekundah
 */
export function updatePlayer(dt) {
  const { player, keys, W, H } = world;

  let dx = 0;
  let dy = 0;

  if (keys.w) dy -= 1;
  if (keys.s) dy += 1;
  if (keys.a) dx -= 1;
  if (keys.d) dx += 1;

  // Diagonalno premikanje: normaliziraj, da ni hitrejše
  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
  }

  const speedMultiplier = keys.shift ? SPRINT_MULTIPLIER : 1;
  const currentSpeed = player.speed * speedMultiplier;

  player.x += dx * currentSpeed * dt;
  player.y += dy * currentSpeed * dt;

  // Omejitev na platno (clamp)
  player.x = Math.max(0, Math.min(W - player.w, player.x));
  player.y = Math.max(0, Math.min(H - player.h, player.y));
}