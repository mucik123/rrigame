import { world } from "./world.js";

export function draw() {
  const { ctx, W, H, player, keys } = world;

  // Počisti platno (temno ozadje — dopolnjuje CSS)
  ctx.fillStyle = "#1a1d23";
  ctx.fillRect(0, 0, W, H);

  // Igralec
  ctx.fillStyle = player.color;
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
}