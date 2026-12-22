import {
  BOSS2_AIM_TIME,
  BOSS2_FAST_AIM_TIME,
  BOSS2_LOCK_TIME,
  BOSS2_REST_TIME,
  BOSS_BULLET_SIZE,
  BOSS_BULLET_SPEED,
  BOSS_FAN_ANGLE,
  BOSS_FAST_DELAY,
  BOSS_RING_COUNT,
  BOSS_SHOT_DELAY,
  BOSS_SPIN_SPEED,
} from "./config.js";
import { world } from "./world.js";

// Izstreli en predmet iz središča bossa pod danim kotom (v radianih); image je "denar" ali "plosca"
function throwItem(boss, angle, image) {
  world.hazards.push({
    x: boss.x + boss.w / 2 - BOSS_BULLET_SIZE / 2,
    y: boss.y + boss.h / 2 - BOSS_BULLET_SIZE / 2,
    w: BOSS_BULLET_SIZE,
    h: BOSS_BULLET_SIZE,
    vx: Math.cos(angle),
    vy: Math.sin(angle),
    image,
  });
}

// Vrže več predmetov v pahljači proti igralcu (srednji leti naravnost vanj)
function throwFan(boss, count, image) {
  const { player } = world;
  const dx = player.x + player.w / 2 - (boss.x + boss.w / 2);
  const dy = player.y + player.h / 2 - (boss.y + boss.h / 2);
  const middle = Math.atan2(dy, dx);

  for (let i = 0; i < count; i++) {
    throwItem(boss, middle + (i - (count - 1) / 2) * BOSS_FAN_ANGLE, image);
  }
}

// Boss stoji pri miru in strelja; kliče se vsak frejm
export function updateBoss(boss, dt) {
  boss.shotTimer -= dt;
  if (boss.shotTimer > 0) return;
  boss.shotCount += 1;

  if (boss.shotCount % 4 === 0) {
    // Vsak četrti napad: bankovci v krogu na vse strani
    for (let i = 0; i < BOSS_RING_COUNT; i++) {
      throwItem(boss, (i / BOSS_RING_COUNT) * Math.PI * 2, "denar");
    }
  } else {
    // Navaden napad: trije bankovci proti igralcu (levo, naravnost, desno)
    throwFan(boss, 3, "denar");
  }

  // Ko ima boss manj kot pol HP, strelja hitreje; v višjih krogih (rage > 1) še hitreje
  const delay = boss.hp < boss.maxHp / 2 ? BOSS_FAST_DELAY : BOSS_SHOT_DELAY;
  boss.shotTimer = delay / boss.rage;
}

// Boss2 in boss3 se zaletavata v igralca. Ponavljata tri faze: AIM (meri) -> DASH (zalet) -> REST (počiva)
export function updateChargingBoss(boss, dt) {
  const { player, W, H } = world;
  boss.phaseTimer -= dt;

  // Čas počitka; v višjih krogih (rage > 1) počiva krajši čas
  const restTime = BOSS2_REST_TIME / boss.rage;

  if (boss.phase === "AIM") {
    // Med merjenjem sledi igralcu, tik pred zaletom pa smer zaklene, da se lahko umakneš
    if (boss.phaseTimer > BOSS2_LOCK_TIME / boss.rage) {
      const dx = player.x + player.w / 2 - (boss.x + boss.w / 2);
      const dy = player.y + player.h / 2 - (boss.y + boss.h / 2);
      boss.angle = Math.atan2(dy, dx);
    }
    if (boss.phaseTimer <= 0) boss.phase = "DASH";
  } else if (boss.phase === "DASH") {
    boss.x += Math.cos(boss.angle) * boss.speed * dt;
    boss.y += Math.sin(boss.angle) * boss.speed * dt;
    boss.spin += BOSS_SPIN_SPEED * dt; // med zaletom se vrti

    // Zalet se konča, ko boss zadene rob ringa
    const clampedX = Math.max(0, Math.min(W - boss.w, boss.x));
    const clampedY = Math.max(0, Math.min(H - boss.h, boss.y));
    if (clampedX !== boss.x || clampedY !== boss.y) {
      boss.x = clampedX;
      boss.y = clampedY;
      boss.phase = "REST";
      boss.spin = 0; // po zaletu spet stoji pokonci
      boss.phaseTimer = restTime;
      boss.hasThrown = false;
    }
  } else if (boss.kind === "boss3" && !boss.hasThrown && boss.phaseTimer <= restTime / 2) {
    // Boss3 sredi počitka vrže matične plošče: 3, pod polovico HP pa 5
    throwFan(boss, boss.hp < boss.maxHp / 2 ? 5 : 3, "plosca");
    boss.hasThrown = true;
  } else if (boss.phaseTimer <= 0) {
    // Konec počitka: spet začne meriti (hitreje, če ima manj kot pol HP, in v višjih krogih)
    boss.phase = "AIM";
    const aimTime = boss.hp < boss.maxHp / 2 ? BOSS2_FAST_AIM_TIME : BOSS2_AIM_TIME;
    boss.phaseTimer = aimTime / boss.rage;
  }
}

// Premakne bankovce in matične plošče ter odstrani tiste, ki so zunaj platna
export function updateHazards(dt) {
  const { hazards, enemies, W, H } = world;

  // Ko je boss premagan, izginejo vsi izstrelki in ognji
  if (enemies.length === 0) {
    hazards.length = 0;
    world.fires.length = 0;
    world.powerups.length = 0; // tudi metki na tleh izginejo
  }

  for (let i = hazards.length - 1; i >= 0; i--) {
    const m = hazards[i];
    m.x += m.vx * BOSS_BULLET_SPEED * dt;
    m.y += m.vy * BOSS_BULLET_SPEED * dt;

    if (m.x + m.w < 0 || m.x > W || m.y + m.h < 0 || m.y > H) {
      hazards.splice(i, 1);
    }
  }
}
