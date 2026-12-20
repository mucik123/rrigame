import { CONTACT_DAMAGE, ENEMY_BASE_COUNT, ENEMY_SIZE, HURT_COOLDOWN, KINDS, walls } from "./config.js";
import { aabbOverlap, moveWithWalls } from "./collision.js";
import { world } from "./world.js";
import { generateWalls } from "./walls.js";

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

  const count = ENEMY_BASE_COUNT + n;
  for (let i = 0; i < count; i++) {
    // Od 2. vala naprej vsak drugi sovražnik (ali vsak po prvem) je runner, v 1. valu samo walker
    const kindKey = n >= 2 && i % 2 === 1 ? "runner" : "walker";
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
    });
  }
}

// Premakne posameznega sovražnika e proti središču igralca (seek) in upošteva zidove
export function updateEnemy(e, dt) {
  const { player } = world;

  // Vektor od središča sovražnika do središča igralca
  const enemyCenterX = e.x + e.w / 2;
  const enemyCenterY = e.y + e.h / 2;
  const playerCenterX = player.x + player.w / 2;
  const playerCenterY = player.y + player.h / 2;

  const dx = playerCenterX - enemyCenterX;
  const dy = playerCenterY - enemyCenterY;
  const dist = Math.hypot(dx, dy);

  // Če je razdalja nenavadno majhna (0), ne deli z ničlo
  if (dist > 0) {
    const step = e.speed * dt;
    const moveX = (dx / dist) * step;
    const moveY = (dy / dist) * step;

    // Premik gre skozi moveWithWalls (brez pathfindinga — ob zidu se ustavi)
    moveWithWalls(e, moveX, moveY, walls);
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
      break;
    }
  }
}