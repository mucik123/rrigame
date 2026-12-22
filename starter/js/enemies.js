import {
  BOSS2_AIM_TIME,
  BOSS2_SIZE,
  BOSS2_WAVE,
  BOSS3_SIZE,
  BOSS3_WAVE,
  BOSS_H,
  BOSS_CYCLE,
  BOSS_HIT_MARGIN,
  BOSS_LEVEL_MULT,
  BOSS_SHOT_DELAY,
  BOSS_W,
  BOSS_WAVE,
  CONTACT_DAMAGE,
  ENEMY_BASE_COUNT,
  ENEMY_JUMP_COOLDOWN,
  ENEMY_SIZE,
  HURT_COOLDOWN,
  JUMP_DURATION,
  JUMPER_FROM_WAVE,
  KINDS,
  walls,
} from "./config.js";
import { aabbOverlap, moveWithWalls } from "./collision.js";
import { world } from "./world.js";
import { generateWalls } from "./walls.js";
import { playSound, switchMusic } from "./sound.js";
import { getTarget } from "./pathfinding.js";
import { updateBoss, updateChargingBoss } from "./boss.js";
import { spawnFires } from "./fires.js";

// Poišče veljavno pozicijo na robu platna, ki se ne prekriva z igralcem ali zidovi
function findEdgeSpawnPosition(w, h) {
  const { W, H, player } = world;
  const maxX = Math.max(0, W - w);
  const maxY = Math.max(0, H - h);

  // Poskusi več naključnih točk na 4 robovih platna
  for (let attempt = 0; attempt < 40; attempt++) {
    const edge = Math.floor(Math.random() * 4);
    let x = 0;
    let y = 0;

    if (edge === 0) {
      // Zgornji rob
      x = Math.random() * maxX;
      y = 0;
    } else if (edge === 1) {
      // Desni rob
      x = maxX;
      y = Math.random() * maxY;
    } else if (edge === 2) {
      // Spodnji rob
      x = Math.random() * maxX;
      y = maxY;
    } else {
      // Levi rob
      x = 0;
      y = Math.random() * maxY;
    }

    const candidate = { x, y, w, h };
    const hitsPlayer = aabbOverlap(candidate, player);
    const hitsWall = walls.some((wall) => aabbOverlap(candidate, wall));

    // Ne postavi sovražnika v zid ali neposredno na igralca
    if (!hitsPlayer && !hitsWall) {
      return { x, y };
    }
  }

  // Rezervna pozicija na robu, če bi bila naključna mesta zasedena
  return { x: 0, y: 0 };
}

// Doda sovražnika izbranega tipa (ključ iz KINDS) na dano mesto
function addEnemy(kindKey, x, y, w, h) {
  const spec = KINDS[kindKey];
  world.enemies.push({
    x,
    y,
    w,
    h,
    kind: kindKey, // tip sovražnika se ne spreminja med igro
    speed: spec.speed,
    hp: spec.hp,
    maxHp: spec.hp, // shranimo maxHp za izris HP palice, ko je maxHp > 1
    color: spec.color,
    points: spec.points,
    canJump: spec.canJump === true, // samo skakač ima to sposobnost
    jumpTimer: 0, // > 0 pomeni, da je sovražnik v zraku
    jumpCooldown: 0, // čas do naslednjega skoka
    shotTimer: BOSS_SHOT_DELAY, // čas do naslednjega strela (samo boss)
    shotCount: 0, // koliko napadov je že naredil (samo boss)
    charges: spec.charges === true, // ali se zaletava v igralca (boss2 in boss3)
    phase: "AIM", // kaj trenutno dela (boss2 in boss3): AIM, DASH ali REST
    phaseTimer: BOSS2_AIM_TIME, // čas do konca faze (boss2 in boss3)
    spin: 0, // zasuk slike med zaletom v radianih (boss2 in boss3)
    angle: 0, // smer zaleta v radianih (boss2 in boss3)
    hasThrown: false, // ali je v tem počitku že vrgel matične plošče (samo boss3)
    rage: 1, // kolikokrat hitreje napada (samo boss; 1 = navadno, raste z vsakim krogom)
  });
}

// Vrne tip bossa za val n ali null, če v tem valu ni bossa
function bossForWave(n) {
  // Val prevedemo v prvi krog: 20 -> 5, 25 -> 10, 30 -> 15, 35 -> 5 ...
  const w = ((n - 1) % BOSS_CYCLE) + 1;
  if (w === BOSS_WAVE) return "boss";
  if (w === BOSS2_WAVE) return "boss2";
  if (w === BOSS3_WAVE) return "boss3";
  return null;
}

// Začne val z bossom: brez zidov, boss zgoraj na sredini, igralec spodaj
function spawnBoss(kind, n) {
  const { W, H, player } = world;
  walls.length = 0;
  player.x = W / 2 - player.w / 2;
  player.y = H - player.h - 40;

  if (kind === "boss") {
    addEnemy("boss", W / 2 - BOSS_W / 2, 60, BOSS_W, BOSS_H);
  } else if (kind === "boss2") {
    addEnemy("boss2", W / 2 - BOSS2_SIZE / 2, 60, BOSS2_SIZE, BOSS2_SIZE);
  } else {
    addEnemy("boss3", W / 2 - BOSS3_SIZE / 2, 60, BOSS3_SIZE, BOSS3_SIZE);
    spawnFires(); // tretji boss ima na mapi še ognjene ovire
  }

  // Krog bossa: 0 za vale 5-15, 1 za 20-30, 2 za 35-45 ...
  const level = Math.floor((n - 1) / BOSS_CYCLE);
  const mult = BOSS_LEVEL_MULT ** level; // 1, 1.5, 2.25 ...

  // Vsak krog ima boss več HP in hitreje napada
  const boss = world.enemies[0];
  boss.hp = Math.round(boss.hp * mult);
  boss.maxHp = boss.hp;
  boss.rage = mult;
  boss.shotTimer /= mult;
  boss.phaseTimer /= mult;
}

// Nastavi številko vala n in napolni world.enemies (val 1: walkerji, val 2+: walker + runner, vsak 5. val: boss)
export function spawnWave(n) {
  const { enemies } = world;
  world.wave = n;
  enemies.length = 0;
  world.hazards.length = 0; // počisti stare izstrelke bossov
  world.fires.length = 0; // in ognjene ovire

  playSound("val"); // zvok ob začetku novega vala

  // Vsak boss ima svojo glasbo, ostali vali navadno
  const bossKind = bossForWave(n);
  switchMusic(bossKind ?? "normal");

  if (bossKind) {
    spawnBoss(bossKind, n);
    return; // v tem valu ni drugih sovražnikov
  }

  // Vsak val dobi nove naključne zidove (pred sovražniki, da se ne pojavijo v zidu)
  generateWalls();

  const count = ENEMY_BASE_COUNT + n;
  for (let i = 0; i < count; i++) {
    // Izbira tipa: od 6. vala vsak tretji je skakač, od 2. vala vsak drugi runner, ostali walker
    let kindKey = "walker";
    if (n >= JUMPER_FROM_WAVE && i % 3 === 2) {
      kindKey = "jumper";
    } else if (n >= 2 && i % 2 === 1) {
      kindKey = "runner";
    }
    const pos = findEdgeSpawnPosition(ENEMY_SIZE, ENEMY_SIZE);
    addEnemy(kindKey, pos.x, pos.y, ENEMY_SIZE, ENEMY_SIZE);
  }
}

// Premakne posameznega sovražnika e proti igralcu; walker in runner gresta okoli zidov
export function updateEnemy(e, dt) {
  const { player } = world;

  // Drugi in tretji boss se zaletavata v igralca
  if (e.charges) {
    updateChargingBoss(e, dt);
    return;
  }

  // Prvi boss se ne premika, samo strelja
  if (e.kind === "boss") {
    updateBoss(e, dt);
    return;
  }

  // Skakač gre naravnost proti igralcu (zid preskoči), ostali po poti okoli zidov
  const target = e.canJump
    ? { x: player.x + player.w / 2, y: player.y + player.h / 2 }
    : getTarget(e);

  // Vektor od središča sovražnika do cilja
  const enemyCenterX = e.x + e.w / 2;
  const enemyCenterY = e.y + e.h / 2;

  const dx = target.x - enemyCenterX;
  const dy = target.y - enemyCenterY;
  const dist = Math.hypot(dx, dy);

  // Odštevanje cooldowna za skok (samo pri skakačih)
  if (e.jumpCooldown > 0) {
    e.jumpCooldown = Math.max(0, e.jumpCooldown - dt);
  }

  // Če je razdalja nenavadno majhna (0), ne deli z ničlo
  if (dist > 0) {
    const step = e.speed * dt;
    const moveX = (dx / dist) * step;
    const moveY = (dy / dist) * step;

    if (e.jumpTimer > 0) {
      // V zraku: skakač gre čez zidove
      e.x += moveX;
      e.y += moveY;
    } else {
      const oldX = e.x;
      const oldY = e.y;

      // Premik gre skozi moveWithWalls (ob zidu se ustavi)
      moveWithWalls(e, moveX, moveY, walls);

      // Če ga je zid ustavil (ni prišel tja, kamor je hotel), skakač skoči
      const blocked = e.x !== oldX + moveX || e.y !== oldY + moveY;
      if (e.canJump && blocked && e.jumpCooldown <= 0) {
        e.jumpTimer = JUMP_DURATION;
        e.jumpCooldown = ENEMY_JUMP_COOLDOWN;
      }
    }
  }

  // Odštevanje časa skoka; če bi pristal na zidu, ostane v zraku, dokler ne pride z njega
  if (e.jumpTimer > 0) {
    e.jumpTimer -= dt;
    const onWall = walls.some((wall) => aabbOverlap(e, wall));
    if (e.jumpTimer <= 0 && onWall) {
      e.jumpTimer = 0.01;
    }
  }
}

// Preveri stik igralca z nevarnostmi (sovražniki, izstrelki bossov in ogenj) ter uporabi hurtTimer
export function updateEnemies() {
  const { player, enemies, hazards } = world;

  // Še vedno teče cooldown po zadnjem zadetku, zato škode ne dodelimo
  if (player.hurtTimer > 0) return;

  // Združi sovražnike, izstrelke bossov in ognje v en seznam
  const dangers = [...enemies, ...hazards, ...world.fires];

  // Manjši pravokotnik na sredini igralca: izstrelek, ogenj ali zalet mora zadeti telo, ne praznega roba slike
  const body = {
    x: player.x + BOSS_HIT_MARGIN,
    y: player.y + BOSS_HIT_MARGIN,
    w: player.w - BOSS_HIT_MARGIN * 2,
    h: player.h - BOSS_HIT_MARGIN * 2,
  };

  // Ob prvem prekrivanju z nevarnostjo zmanjšaj HP in nastavi hurtTimer
  for (const danger of dangers) {
    const isNormalEnemy = enemies.includes(danger) && !danger.charges;
    const hitBox = isNormalEnemy ? player : body;
    if (aabbOverlap(hitBox, danger)) {
      player.hp = Math.max(0, player.hp - CONTACT_DAMAGE);
      player.hurtTimer = HURT_COOLDOWN;
      playSound("poskodba"); // zvok, ko igralec izgubi HP

      // Izstrelek, ki je zadel igralca, izgine
      const hazardIndex = hazards.indexOf(danger);
      if (hazardIndex !== -1) hazards.splice(hazardIndex, 1);
      break;
    }
  }
}