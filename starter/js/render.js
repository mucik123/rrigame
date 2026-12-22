import { GAME_TITLE, JUMP_DURATION, JUMP_HEIGHT, WALL_TILE_SIZE, walls } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { world } from "./world.js";
import { getImage } from "./images.js";
import { scores } from "./scores.js";

// Izpiše lestvico najboljših rezultatov; prvi je večji, zlat in se sveti
function drawScores(ctx, centerX, startY) {
  ctx.font = "16px monospace";
  ctx.fillStyle = "#9ca3af";
  ctx.fillText("NAJBOLJŠI REZULTATI", centerX, startY);

  scores.forEach((score, i) => {
    if (i === 0) {
      ctx.save();
      ctx.shadowColor = "#facc15";
      ctx.shadowBlur = 25 + Math.sin(performance.now() / 250) * 15; // sij utripa
      ctx.font = "bold 28px monospace";
      ctx.fillStyle = "#fde047";
      ctx.fillText(`1. ${score}`, centerX, startY + 38);
      ctx.restore(); // ostali napisi so brez sija
    } else {
      ctx.font = "18px monospace";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`${i + 1}. ${score}`, centerX, startY + 42 + i * 26);
    }
  });
}

// Vrstice s kontrolami na začetnem zaslonu: [tipka, opis]
const CONTROLS = [
  ["WASD / puščice", "premikanje"],
  ["Shift", "sprint"],
  ["Levi klik", "streljanje"],
  ["Space", "skok čez zid"],
  ["P", "pavza"],
  ["R", "nova igra"],
  ["F11", "cel zaslon"],
];

// Nariše začetni zaslon: naslov, kontrole, rekord in navodilo za začetek
function drawMenu(ctx, W, H) {
  // Zatemni ring, da se napisi dobro vidijo
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, 0, W, H);

  // Igralec na levi in nasprotnik na desni (če sliki obstajata)
  const playerImage = getImage("igralec");
  const enemyImage = getImage("walker");
  if (playerImage) ctx.drawImage(playerImage, 45, 140, 165, 220);
  if (enemyImage) ctx.drawImage(enemyImage, W - 235, 170, 190, 190);

  ctx.textAlign = "center";

  // Naslov s sijem
  ctx.save();
  ctx.shadowColor = "#ef4444";
  ctx.shadowBlur = 30;
  ctx.font = "bold 58px monospace";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(GAME_TITLE, W / 2, 100);
  ctx.restore(); // ostali napisi so brez sija

  // Kontrole: tipka je desno poravnana, opis levo, da nastaneta dva stolpca
  ctx.font = "15px monospace";
  CONTROLS.forEach(([key, text], i) => {
    const y = 155 + i * 25;
    ctx.textAlign = "right";
    ctx.fillStyle = "#fde047";
    ctx.fillText(key, W / 2 + 5, y);
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(text, W / 2 + 25, y);
  });

  ctx.textAlign = "center";

  // Rekord pokaži samo, če je že kakšen rezultat zabeležen
  if (scores.length > 0) {
    ctx.font = "bold 18px monospace";
    ctx.fillStyle = "#fde047";
    ctx.fillText(`REKORD: ${scores[0]}`, W / 2, 348);
  }

  // Utripajoče navodilo (prosojnost gre od 0.4 do 1)
  ctx.globalAlpha = 0.7 + Math.sin(performance.now() / 300) * 0.3;
  ctx.font = "bold 22px monospace";
  ctx.fillStyle = "#22c55e";
  ctx.fillText("Pritisni ENTER za začetek", W / 2, 395);
  ctx.globalAlpha = 1;
  ctx.textAlign = "start";
}

// Zapolni zid s ploščicami slike, da se slika ne raztegne pri dolgih zidovih
function drawWallImage(ctx, img, wall) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(wall.x, wall.y, wall.w, wall.h);
  ctx.clip(); // riši samo znotraj zidu, kar gleda čez, se odreže

  for (let x = wall.x; x < wall.x + wall.w; x += WALL_TILE_SIZE) {
    for (let y = wall.y; y < wall.y + wall.h; y += WALL_TILE_SIZE) {
      ctx.drawImage(img, x, y, WALL_TILE_SIZE, WALL_TILE_SIZE);
    }
  }
  ctx.restore(); // odstrani omejitev risanja
}

export function draw() {
  const { ctx, W, H, player, enemies, bullets, keys, state, score, wave } = world;

  // Počisti platno (temno ozadje — dopolnjuje CSS)
  ctx.fillStyle = "#1a1d23";
  ctx.fillRect(0, 0, W, H);

  // Slika ozadja čez celo platno (če obstaja)
  const backgroundImage = getImage("ozadje");
  if (backgroundImage) {
    ctx.drawImage(backgroundImage, 0, 0, W, H);
  }

  // Na začetnem zaslonu ne rišemo igre, samo meni
  if (state === "MENU") {
    drawMenu(ctx, W, H);
    return;
  }

  // Zidovi: slika zid.png (če obstaja) ali navadna barva
  const wallImage = getImage("zid");
  ctx.fillStyle = "#00ffea";
  for (const wall of walls) {
    if (wallImage) {
      drawWallImage(ctx, wallImage, wall);
    } else {
      ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    }
  }

  // Izris portala, ki rahlo utripa: slika portal.png (če obstaja) ali vijoličen kvadrat
  if (world.portal) {
    const p = world.portal;
    const pulse = Math.sin(performance.now() / 200) * 3; // utripanje za +-3 px

    const portalImage = getImage("portal");

    if (portalImage) {
      ctx.drawImage(portalImage, p.x - pulse, p.y - pulse, p.w + pulse * 2, p.h + pulse * 2);
    } else {
      ctx.fillStyle = "#a855f7";
      ctx.fillRect(p.x - pulse, p.y - pulse, p.w + pulse * 2, p.h + pulse * 2);

      ctx.fillStyle = "#3b0764";
      ctx.fillRect(p.x + 8, p.y + 8, p.w - 16, p.h - 16);
    }
  }

  // Izris healingov na tleh: slika heal.png (če obstaja) ali zelen kvadrat z belim križcem
  const healImage = getImage("heal");
  for (const heal of world.heals) {
    if (healImage) {
      ctx.drawImage(healImage, heal.x, heal.y, heal.w, heal.h);
      continue; // slika je narisana, križca ne rišemo
    }

    ctx.fillStyle = "#16a34a";
    ctx.fillRect(heal.x, heal.y, heal.w, heal.h);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(heal.x + heal.w / 2 - 2, heal.y + 4, 4, heal.h - 8); // navpična črta križca
    ctx.fillRect(heal.x + 4, heal.y + heal.h / 2 - 2, heal.w - 8, 4); // vodoravna črta križca
  }

  // Izris metkov na tleh: slika metek.svg (ali rumen kvadrat) z utripajočim sijem
  const powerupImage = getImage("metek");
  for (const p of world.powerups) {
    ctx.save();
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 15 + Math.sin(performance.now() / 150) * 8;
    if (powerupImage) {
      ctx.drawImage(powerupImage, p.x, p.y, p.w, p.h);
    } else {
      ctx.fillStyle = "#fde047";
      ctx.fillRect(p.x, p.y, p.w, p.h);
    }
    ctx.restore();
  }

  // Izris ognjenih ovir: slika ogenj.png (če obstaja) ali oranžen pravokotnik; plamen niha v višino
  const fireImage = getImage("ogenj");
  for (const fire of world.fires) {
    const flicker = Math.sin(performance.now() / 90 + fire.x) * 3;
    if (fireImage) {
      ctx.drawImage(fireImage, fire.x, fire.y - flicker, fire.w, fire.h + flicker);
    } else {
      ctx.fillStyle = "#f97316";
      ctx.fillRect(fire.x, fire.y - flicker, fire.w, fire.h + flicker);
    }
  }

  // Izris vseh sovražnikov iz seznama enemies
  for (const enemy of enemies) {
    // Opcijsko (Korak 4): sovražnik spremeni barvo, če ga zadene kateri od izstrelkov
    const bulletHitEnemy = bullets.some((b) => aabbOverlap(b, enemy));
    const enemyColor = bulletHitEnemy ? "#facc15" : enemy.color;

    // Med skokom (samo skakač) se sovražnik dvigne in pod njim je senca
    let enemyLift = 0;
    if (enemy.jumpTimer > 0) {
      const progress = 1 - Math.max(0, enemy.jumpTimer) / JUMP_DURATION; // od 0 do 1
      enemyLift = Math.sin(progress * Math.PI) * JUMP_HEIGHT;

      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(enemy.x + 4, enemy.y + enemy.h - 6, enemy.w - 8, 6); // senca
    }
    const ey = enemy.y - enemyLift;

    // Boss2 in boss3 med merjenjem z rdečo črto pokažeta, kam se bosta zaletela
    if (enemy.charges && enemy.phase === "AIM") {
      const cx = enemy.x + enemy.w / 2;
      const cy = enemy.y + enemy.h / 2;
      ctx.strokeStyle = "rgba(239, 68, 68, 0.45)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(enemy.angle) * 1000, cy + Math.sin(enemy.angle) * 1000);
      ctx.stroke();
    }

    // Slika za ta tip sovražnika (walker.png, runner.png, jumper.png), če obstaja
    const enemyImage = getImage(enemy.kind);

    if (enemyImage) {
      // Nariši sliko v velikosti sovražnika; bossa med zaletom zavrtimo okoli središča
      ctx.save();
      ctx.translate(enemy.x + enemy.w / 2, ey + enemy.h / 2);
      ctx.rotate(enemy.spin); // pri ostalih sovražnikih je 0
      ctx.drawImage(enemyImage, -enemy.w / 2, -enemy.h / 2, enemy.w, enemy.h);
      ctx.restore();
    } else if (enemy.kind === "jumper") {
      // Brez slike: skakač je trikotnik
      ctx.fillStyle = enemyColor;
      ctx.beginPath();
      ctx.moveTo(enemy.x + enemy.w / 2, ey); // zgornji vrh
      ctx.lineTo(enemy.x + enemy.w, ey + enemy.h); // spodaj desno
      ctx.lineTo(enemy.x, ey + enemy.h); // spodaj levo
      ctx.closePath();
      ctx.fill();
    } else {
      // Brez slike: walker in runner sta kvadrata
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
  const playerImage = getImage("igralec");

  if (playerImage) {
    // S sliko: ob poškodbi igralec utripa (napol prozoren)
    if (player.hurtTimer > 0) ctx.globalAlpha = 0.5;
    ctx.drawImage(playerImage, player.x, py, player.w, player.h);
    ctx.globalAlpha = 1; // vrni normalno prosojnost
  } else {
    // Brez slike: kvadrat z dvema očesoma
    ctx.fillRect(player.x, py, player.w, player.h);

    ctx.fillStyle = "#93c5fd";
    // Oči so postavljene glede na velikost igralca, da ostanejo na pravem mestu
    ctx.fillRect(player.x + player.w * 0.25, py + player.h * 0.25, 6, 6);
    ctx.fillRect(player.x + player.w * 0.6, py + player.h * 0.25, 6, 6);
  }

  // Izris izstrelkov bossov: slika denar.png ali plosca.png (če obstaja) ali zelen pravokotnik
  for (const m of world.hazards) {
    const itemImage = getImage(m.image);
    // Bankovec je 2x širši kot visok, matična plošča je kvadratna
    const itemW = m.image === "denar" ? m.w * 2 : m.w * 1.6;
    const itemH = m.image === "denar" ? m.h : m.h * 1.6;

    ctx.save();
    ctx.translate(m.x + m.w / 2, m.y + m.h / 2); // premik v središče izstrelka
    ctx.rotate(Math.atan2(m.vy, m.vx)); // obrni v smer leta
    if (itemImage) {
      ctx.drawImage(itemImage, -itemW / 2, -itemH / 2, itemW, itemH);
    } else {
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(-itemW / 2, -itemH / 2, itemW, itemH);
    }
    ctx.restore();
  }

  // Izris vseh aktivnih izstrelkov: slika (če obstaja) ali rumen kvadratek
  const bulletImage = getImage("izstrelek");
  ctx.fillStyle = "#fde047";
  for (const b of bullets) {
    if (bulletImage) {
      // Sliko zavrtimo v smer leta izstrelka (slika mora kazati v desno)
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y + b.h / 2); // premik v središče izstrelka
      ctx.rotate(Math.atan2(b.vy, b.vx)); // kot smeri leta
      ctx.drawImage(bulletImage, -b.w / 2, -b.h / 2, b.w, b.h);
      ctx.restore(); // vrni platno v normalno stanje
    } else {
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
  }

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
    // Višje, da gre zraven vrstica za skok, in še ena, ko je hitro streljanje vklopljeno
    const hudH = world.rapidTimer > 0 ? 101 : 84;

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

    // Preostali čas 2x hitrejšega streljanja
    if (world.rapidTimer > 0) {
      ctx.fillStyle = "#fde047";
      ctx.fillText(`STRELI 2x: ${Math.ceil(world.rapidTimer)} s`, barX, barY + barH + 68);
    }
  }

  // Ko je portal odprt, na sredini zgoraj napiši, kaj mora igralec narediti
  if (state === "PLAYING" && world.portal) {
    // Temna podlaga pod vrvmi ringa, da se napis dobro vidi
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(W / 2 - 155, 38, 310, 30);

    ctx.textAlign = "center";
    ctx.font = "bold 18px monospace";
    ctx.fillStyle = "#fde047"; // rumena
    ctx.fillText("Val počiščen! Pojdi v portal", W / 2, 59);
    ctx.textAlign = "start";
  }

  if (state === "PAUSED") {
    ctx.font = "24px monospace";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("PAVZA", 12, 72);
  }

  // Temnejši overlay, končne točke in obvestilo ob koncu igre (GAME_OVER)
  if (state === "GAME_OVER") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = "center";
    ctx.font = "36px monospace";
    ctx.fillStyle = "#ef4444";
    ctx.fillText("GAME OVER", W / 2, 85);

    // Prikaz končnih točk ob koncu igre
    ctx.font = "20px monospace";
    ctx.fillStyle = "#fde047";
    ctx.fillText(`KONČNE TOČKE: ${score}`, W / 2, 120);

    // Lestvica najboljših rezultatov
    drawScores(ctx, W / 2, 170);

    ctx.font = "16px monospace";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("Pritisni R za ponovni zagon", W / 2, 385);
    ctx.textAlign = "start";
  }
}