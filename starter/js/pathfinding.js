import { ENEMY_SIZE, GAME_H, GAME_W, walls } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { world } from "./world.js";

const CELL = 10; // velikost enega polja mreže v px
const COLS = GAME_W / CELL;
const ROWS = GAME_H / CELL;

// Za vsako polje: število korakov do igralca (-1 = zid ali nedosegljivo)
const distances = new Array(COLS * ROWS).fill(-1);

// Ali bi bil sovražnik s središčem v točki (x, y) v zidu?
function hitsWall(x, y) {
  const half = ENEMY_SIZE / 2;
  const box = { x: x - half, y: y - half, w: ENEMY_SIZE, h: ENEMY_SIZE };
  return walls.some((wall) => aabbOverlap(box, wall));
}

// Ali lahko sovražnik gre naravnost od točke a do točke b? Preverjamo vsakih 5 px
function isPathClear(a, b) {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 5);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    if (hitsWall(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
  }
  return true;
}

// Središče igralca ali sovražnika
function centerOf(entity) {
  return { x: entity.x + entity.w / 2, y: entity.y + entity.h / 2 };
}

// Polje mreže, v katerem je točka
function cellAt(point) {
  return { col: Math.floor(point.x / CELL), row: Math.floor(point.y / CELL) };
}

// Razdalja polja; polja zunaj platna so nedosegljiva
function distanceAt(col, row) {
  if (col < 0 || row < 0 || col >= COLS || row >= ROWS) return -1;
  return distances[row * COLS + col];
}

// Izračuna razdalje do igralca za vsa polja (iskanje v širino, BFS); kliče se enkrat na frejm
export function updateDistances() {
  distances.fill(-1);

  // Začnemo pri igralcu in se širimo na sosednja polja, dokler ne obiščemo vseh
  const start = cellAt(centerOf(world.player));
  distances[start.row * COLS + start.col] = 0;
  const queue = [start];

  for (let i = 0; i < queue.length; i++) {
    const { col, row } = queue[i];
    const next = distanceAt(col, row) + 1;

    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const c = col + dc;
      const r = row + dr;
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue; // zunaj platna
      if (distanceAt(c, r) !== -1) continue; // polje smo že obiskali
      if (hitsWall((c + 0.5) * CELL, (r + 0.5) * CELL)) continue; // zid

      distances[r * COLS + c] = next;
      queue.push({ col: c, row: r });
    }
  }
}

// Vrne točko, proti kateri naj gre sovražnik, da pride do igralca okoli zidov
export function getTarget(enemy) {
  const from = centerOf(enemy);
  const playerCenter = centerOf(world.player);

  // Če na poti ni zidu, gre naravnost proti igralcu
  if (isPathClear(from, playerCenter)) return playerCenter;

  // Sledi poljem z vedno manjšo razdaljo in si zapomni zadnje, do katerega lahko gre naravnost
  let { col, row } = cellAt(from);
  let best = Infinity;
  let target = playerCenter; // če poti ni, gre naravnost kot prej

  while (true) {
    let nextCell = null;

    // Med sosednjimi polji poišči tisto, ki je najbližje igralcu
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const d = distanceAt(col + dc, row + dr);
        if (d === -1 || d >= best) continue;

        const point = { x: (col + dc + 0.5) * CELL, y: (row + dr + 0.5) * CELL };
        if (!isPathClear(from, point)) continue;

        best = d;
        nextCell = { col: col + dc, row: row + dr };
        target = point;
      }
    }

    if (!nextCell) return target; // dlje naravnost ne more
    col = nextCell.col;
    row = nextCell.row;
  }
}
