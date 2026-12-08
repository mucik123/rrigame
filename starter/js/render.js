import { walls } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { world } from "./world.js";

export function draw() {
  const { ctx, W, H, player, enemy, keys, state } = world;

  // Počisti platno (temno ozadje — dopolnjuje CSS)
  ctx.fillStyle = "#1a1d23";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#00ffea";
  for (const wall of walls) {
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
  }

  ctx.fillStyle = enemy.color;
  ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);

  const touchingEnemy = aabbOverlap(player, enemy);

  // Igralec
  ctx.fillStyle = touchingEnemy ? "#fb923c" : player.color;
  ctx.fillRect(player.x, player.y, player.w, player.h);

  // Majhen "obraz" / smer — samo vizualni hint (opcijsko)
  ctx.fillStyle = "#93c5fd";
  ctx.fillRect(player.x + 8, player.y + 8, 6, 6);
  ctx.fillRect(player.x + 18, player.y + 8, 6, 6);

  // Majhen debug napis na platnu
  const rx = Math.round(player.x);
  const ry = Math.round(player.y);
  const isSprinting = keys.shift && (keys.w || keys.a || keys.s || keys.d);
  const label = isSprinting ? `x: ${rx}, y: ${ry} | SPRINT` : `x: ${rx}, y: ${ry}`;

  ctx.font = "13px monospace";
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.fillText(label, 12, 22);
  ctx.fillText(state, 12, 38);

  if (state === "PAUSED") {
    ctx.font = "24px monospace";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("PAVZA", 12, 72);
  }
}