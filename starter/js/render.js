import { JUMP_DURATION, JUMP_HEIGHT, walls } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { world } from "./world.js";

export function draw() {
  const { ctx, W, H, player, enemies, bullets, keys, state, score, wave } = world;

  // Počisti platno (temno ozadje — dopolnjuje CSS)
  ctx.fillStyle = "#1a1d23";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#00ffea";
  for (const wall of walls) {
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
  }

  // Izris portala: vijoličen kvadrat, ki rahlo utripa, s temno sredino
  if (world.portal) {
    const p = world.portal;
    const pulse = Math.sin(performance.now() / 200) * 3; // utripanje za +-3 px

    ctx.fillStyle = "#a855f7";
    ctx.fillRect(p.x - pulse, p.y - pulse, p.w + pulse * 2, p.h + pulse * 2);

    ctx.fillStyle = "#3b0764";
    ctx.fillRect(p.x + 8, p.y + 8, p.w - 16, p.h - 16);
  }

  // Izris healingov na tleh: zelen kvadrat z belim križcem
  for (const heal of world.heals) {
    ctx.fillStyle = "#16a34a";
    ctx.fillRect(heal.x, heal.y, heal.w, heal.h);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(heal.x + heal.w / 2 - 2, heal.y + 4, 4, heal.h - 8); // navpična črta križca
    ctx.fillRect(heal.x + 4, heal.y + heal.h / 2 - 2, heal.w - 8, 4); // vodoravna črta križca
  }

  // Izris vseh sovražnikov iz seznama enemies
  for (const enemy of enemies) {
    // Opcijsko (Korak 4): sovražnik spremeni barvo, če ga zadene kateri od izstrelkov
    const bulletHitEnemy = bullets.some((b) => aabbOverlap(b, enemy));
    const enemyColor = bulletHitEnemy ? "#facc15" : enemy.color;

    if (enemy.kind === "jumper") {
      // Skakač je trikotnik; med skokom se dvigne in pod njim je senca
      let lift = 0;
      if (enemy.jumpTimer > 0) {
        const progress = 1 - Math.max(0, enemy.jumpTimer) / JUMP_DURATION; // od 0 do 1
        lift = Math.sin(progress * Math.PI) * JUMP_HEIGHT;

        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.fillRect(enemy.x + 4, enemy.y + enemy.h - 6, enemy.w - 8, 6); // senca
      }

      const ey = enemy.y - lift;
      ctx.fillStyle = enemyColor;
      ctx.beginPath();
      ctx.moveTo(enemy.x + enemy.w / 2, ey); // zgornji vrh
      ctx.lineTo(enemy.x + enemy.w, ey + enemy.h); // spodaj desno
      ctx.lineTo(enemy.x, ey + enemy.h); // spodaj levo
      ctx.closePath();
      ctx.fill();
    } else {
      // Walker in runner sta kvadrata
      ctx.fillStyle = enemyColor;
      ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
    }

    // Kratka HP palica nad sovražnikom samo, če ima maxHp > 1
    if (enemy.maxHp > 1) {
      const miniW = enemy.w;
      const miniH = 5;
      const miniX = enemy.x;
      const miniY = enemy.y - 8;
      const ratio = Math.max(0, Math.min(1, enemy.hp / enemy.maxHp));

      ctx.fillStyle = "#111827";
      ctx.fillRect(miniX, miniY, miniW, miniH);

      ctx.fillStyle = "#ef4444";
      ctx.fillRect(miniX, miniY, miniW * ratio, miniH);
    }
  }

  const touchingEnemy = enemies.some((enemy) => aabbOverlap(player, enemy));

  // Igralec: dokler je hurtTimer > 0, uporabi ločeno barvo odziva na poškodbo
  if (player.hurtTimer > 0) {
    ctx.fillStyle = "#f43f5e";
  } else {
    ctx.fillStyle = touchingEnemy ? "#fb923c" : player.color;
  }
  // Med skokom: izračunaj višino dviga (lok gor in dol) in nariši senco na tleh
  let lift = 0;
  if (player.jumpTimer > 0) {
    const progress = 1 - Math.max(0, player.jumpTimer) / JUMP_DURATION; // od 0 do 1
    lift = Math.sin(progress * Math.PI) * JUMP_HEIGHT;

    const playerColor = ctx.fillStyle; // zapomni si barvo igralca
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(player.x + 4, player.y + player.h - 6, player.w - 8, 6); // senca
    ctx.fillStyle = playerColor;
  }

  // Igralec se nariše za "lift" px višje, ko je v zraku
  const py = player.y - lift;
  ctx.fillRect(player.x, py, player.w, player.h);

  // Izris vseh aktivnih izstrelkov kot pravokotnikov/kvadratkov
  ctx.fillStyle = "#fde047";
  for (const b of bullets) {
    ctx.fillRect(b.x, b.y, b.w, b.h);
  }

  // Majhen "obraz" / smer — samo vizualni hint (opcijsko)
  ctx.fillStyle = "#93c5fd";
  ctx.fillRect(player.x + 8, py + 8, 6, 6);
  ctx.fillRect(player.x + 18, py + 8, 6, 6);

  // Majhen debug napis na platnu
  const rx = Math.round(player.x);
  const ry = Math.round(player.y);
  const isSprinting = keys.shift && (keys.w || keys.a || keys.s || keys.d);
  const label = isSprinting ? `x: ${rx}, y: ${ry} | SPRINT` : `x: ${rx}, y: ${ry}`;

  ctx.font = "13px monospace";
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.fillText(label, 12, 22);
  ctx.fillText(state, 12, 38);

  // HUD med igranjem (PLAYING): palica HP + točke in val na temnem pravokotniku
  if (state === "PLAYING") {
    const hudX = W - 176;
    const hudY = 10;
    const hudW = 164;
    const hudH = 84; // višje kot prej, da gre zraven še vrstica za skok

    // Temen pravokotnik za boljšo berljivost HUD-a
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(hudX, hudY, hudW, hudH);

    const barX = hudX + 12;
    const barY = hudY + 10;
    const barW = hudW - 24;
    const barH = 14;
    const hpRatio = Math.max(0, Math.min(1, player.hp / player.maxHp));

    // Ozadje palice HP in zelena palica, ki takoj sledi player.hp
    ctx.fillStyle = "#111827";
    ctx.fillRect(barX, barY, barW, barH);

    ctx.fillStyle = "#22c55e";
    ctx.fillRect(barX, barY, barW * hpRatio, barH);

    // Izpis točk (score) in trenutnega vala (wave) v HUD-u
    ctx.font = "13px monospace";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`SCORE: ${score}`, barX, barY + barH + 17);
    ctx.fillText(`VAL: ${wave}`, barX, barY + barH + 34);

    // Čas do naslednjega skoka (zaokroženo navzgor na cele sekunde)
    if (player.jumpCooldown > 0) {
      ctx.fillStyle = "#9ca3af"; // siva, ker skok še ni na voljo
      ctx.fillText(`SKOK: ${Math.ceil(player.jumpCooldown)} s`, barX, barY + barH + 51);
    } else {
      ctx.fillStyle = "#22c55e"; // zelena, ko lahko skočiš
      ctx.fillText("SKOK: pripravljen", barX, barY + barH + 51);
    }
  }

  // Ko je portal odprt, na sredini zgoraj napiši, kaj mora igralec narediti
  if (state === "PLAYING" && world.portal) {
    ctx.textAlign = "center";
    ctx.font = "18px monospace";
    ctx.fillStyle = "#c084fc";
    ctx.fillText("Val počiščen! Pojdi v portal", W / 2, 30);
    ctx.textAlign = "start";
  }

  if (state === "PAUSED") {
    ctx.font = "24px monospace";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("PAVZA", 12, 72);
  }

  // Temnejši overlay, končne točke in obvestilo ob koncu igre (GAME_OVER)
  if (state === "GAME_OVER") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.font = "36px monospace";
    ctx.fillStyle = "#ef4444";
    ctx.fillText("GAME OVER", W / 2, H / 2 - 22);

    // Prikaz končnih točk ob koncu igre
    ctx.font = "20px monospace";
    ctx.fillStyle = "#fde047";
    ctx.fillText(`KONČNE TOČKE: ${score}`, W / 2, H / 2 + 12);

    ctx.font = "16px monospace";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Pritisni R za ponovni zagon", W / 2, H / 2 + 42);
    ctx.textAlign = "start";
  }
}