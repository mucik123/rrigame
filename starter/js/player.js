import { JUMP_COOLDOWN, JUMP_DURATION, SPRINT_MULTIPLIER, walls } from "./config.js";
import { aabbOverlap, moveWithWalls } from "./collision.js";
import { world } from "./world.js";
import { playSound } from "./sound.js";

// Začne skok (tipka Space), če igralec ni že v zraku in je cooldown potekel
export function startJump() {
  const { player } = world;
  if (world.state !== "PLAYING") return;
  if (player.jumpTimer > 0 || player.jumpCooldown > 0) return;

  player.jumpTimer = JUMP_DURATION;
  player.jumpCooldown = JUMP_COOLDOWN; // 7 s čakanja, šteje se od trenutka skoka
  playSound("skok"); // zvok skoka
}

/**
 * Premakne igralca glede na WASD / puščice, opcijsko sprinta s Shift
 * in omeji položaj na rob platna. Med skokom gre igralec čez zidove.
 * @param {number} dt — čas od zadnjega frejma v sekundah
 */
export function updatePlayer(dt) {
  const { player, keys, W, H } = world;

  // Vsak frejm v PLAYING odštej čas nedotakljivosti (hurtTimer)
  if (player.hurtTimer > 0) {
    player.hurtTimer = Math.max(0, player.hurtTimer - dt);
  }

  // Odštevanje cooldowna za skok
  if (player.jumpCooldown > 0) {
    player.jumpCooldown = Math.max(0, player.jumpCooldown - dt);
  }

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

  const moveX = dx * currentSpeed * dt;
  const moveY = dy * currentSpeed * dt;

  if (player.jumpTimer > 0) {
    // V zraku: premik brez trkov z zidovi (igralec gre čez zid)
    player.x += moveX;
    player.y += moveY;
  } else {
    // Na tleh: običajen premik, zidovi ustavijo igralca
    moveWithWalls(player, moveX, moveY, walls);
  }

  // Omejitev na platno (clamp)
  player.x = Math.max(0, Math.min(W - player.w, player.x));
  player.y = Math.max(0, Math.min(H - player.h, player.y));

  // Odštevanje časa skoka
  if (player.jumpTimer > 0) {
    player.jumpTimer -= dt;

    // Če bi igralec pristal na zidu, ostane v zraku, dokler ne pride z njega
    const onWall = walls.some((wall) => aabbOverlap(player, wall));
    if (player.jumpTimer <= 0 && onWall) {
      player.jumpTimer = 0.01;
    }
  }
}
