import {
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
import { playSound } from "./sound.js";
import { getTarget } from "./pathfinding.js";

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

// Nastavi številko vala n in napolni world.enemies (val 1: walkerji, val 2+: walker + runner)
export function spawnWave(n) {
  const { enemies } = world;
  world.wave = n;
  enemies.length = 0;

  // Vsak val dobi nove naključne zidove (pred sovražniki, da se ne pojavijo v zidu)
  generateWalls();

  playSound("val"); // zvok ob začetku novega vala

  const count = ENEMY_BASE_COUNT + n;
  for (let i = 0; i < count; i++) {
    // Izbira tipa: od 5. vala vsak tretji je skakač, od 2. vala vsak drugi runner, ostali walker
    let kindKey = "walker";
    if (n >= JUMPER_FROM_WAVE && i % 3 === 2) {
      kindKey = "jumper";
    } else if (n >= 2 && i % 2 === 1) {
      kindKey = "runner";
    }
    const spec = KINDS[kindKey];
    const pos = findEdgeSpawnPosition(ENEMY_SIZE, ENEMY_SIZE);

    enemies.push({
      x: pos.x,
      y: pos.y,
      w: ENEMY_SIZE,
      h: ENEMY_SIZE,
      kind: kindKey, // tip sovražnika se ne spreminja med igro
      speed: spec.speed,
      hp: spec.hp,
      maxHp: spec.hp, // shranimo maxHp za izris HP palice, ko je maxHp > 1
      color: spec.color,
      points: spec.points,
      canJump: spec.canJump === true, // samo skakač ima to sposobnost
      jumpTimer: 0, // > 0 pomeni, da je sovražnik v zraku
      jumpCooldown: 0, // čas do naslednjega skoka
    });
  }
}

// Premakne posameznega sovražnika e proti igralcu; walker in runner gresta okoli zidov
export function updateEnemy(e, dt) {
  const { player } = world;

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

// Preveri stik igralca z nevarnostmi (seznam enemies in opcijski hazards) ter uporabi hurtTimer
export function updateEnemies() {
  const { player, enemies, hazards } = world;

  // Še vedno teče cooldown po zadnjem zadetku, zato škode ne dodelimo
  if (player.hurtTimer > 0) return;

  // Združi aktivne sovražnike in morebitne dodatne cone nevarnosti (če obstajajo)
  const dangers = [];
  if (Array.isArray(enemies)) dangers.push(...enemies);
  if (Array.isArray(hazards)) dangers.push(...hazards);

  // Ob prvem prekrivanju z nevarnostjo zmanjšaj HP in nastavi hurtTimer
  for (const danger of dangers) {
    if (aabbOverlap(player, danger)) {
      player.hp = Math.max(0, player.hp - CONTACT_DAMAGE);
      player.hurtTimer = HURT_COOLDOWN;
      playSound("poskodba"); // zvok, ko igralec izgubi HP
      break;
    }
  }
}