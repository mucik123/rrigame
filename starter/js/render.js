import { walls } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { world } from "./world.js";

export function draw() {
  const { ctx, W, H, player, enemy, bullets, keys, state } = world;

  // Počisti platno (temno ozadje — dopolnjuje CSS)
  ctx.fillStyle = "#1a1d23";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#00ffea";
  for (const wall of walls) {
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
  }

  // Opcijsko (Korak 4): sovražnik spremeni barvo, če ga zadene kateri od izstrelkov
  const bulletHitEnemy = bullets.some((b) => aabbOverlap(b, enemy));
  ctx.fillStyle = bulletHitEnemy ? "#facc15" : enemy.color;
  ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);

  const touchingEnemy = aabbOverlap(player, enemy);

  // Igralec: dokler je hurtTimer > 0, uporabi ločeno barvo odziva na poškodbo
  if (player.hurtTimer > 0) {
    ctx.fillStyle = "#f43f5e";
  } else {
    ctx.fillStyle = touchingEnemy ? "#fb923c" : player.color;
  }
  ctx.fillRect(player.x, player.y, player.w, player.h);

  // Izris vseh aktivnih izstrelkov kot pravokotnikov/kvadratkov
  ctx.fillStyle = "#fde047";
  for (const b of bullets) {
    ctx.fillRect(b.x, b.y, b.w, b.h);
  }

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

  // Palica HP med igranjem (PLAYING)
  if (state === "PLAYING") {
    const barX = W - 152;
    const barY = 14;
    const barW = 140;
    const barH = 14;
    const hpRatio = Math.max(0, Math.min(1, player.hp / player.maxHp));

    ctx.fillStyle = "#111827";
    ctx.fillRect(barX, barY, barW, barH);

    ctx.fillStyle = "#22c55e";
    ctx.fillRect(barX, barY, barW * hpRatio, barH);
  }

  if (state === "PAUSED") {
    ctx.font = "24px monospace";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("PAVZA", 12, 72);
  }

  // Temnejši overlay in obvestilo ob koncu igre (GAME_OVER)
  if (state === "GAME_OVER") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.font = "36px monospace";
    ctx.fillStyle = "#ef4444";
    ctx.fillText("GAME OVER", W / 2, H / 2 - 12);

    ctx.font = "16px monospace";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Pritisni R za ponovni zagon", W / 2, H / 2 + 22);
    ctx.textAlign = "start";
  }
}