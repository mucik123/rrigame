import {
  PLAYER_SIZE,
  PORTAL_SIZE,
  PORTAL_X,
  PORTAL_Y,
  WALL_MAX_COUNT,
  WALL_MAX_LENGTH,
  WALL_MAX_THICKNESS,
  WALL_MIN_COUNT,
  WALL_MIN_LENGTH,
  WALL_MIN_THICKNESS,
  walls,
} from "./config.js";
import { aabbOverlap } from "./collision.js";
import { world } from "./world.js";

const EDGE_GAP = 50; // prostor ob robu platna, kjer ni zidov (tam se pojavijo sovražniki)
// Najmanjši prostor med zidovi in okoli igralca; vedno širši od igralca, da gre lahko skozi
const GAP = PLAYER_SIZE + 20;

// Naključno celo število med min in max (vključno)
function randomInt(min, max) {
  return Math.floor(min + Math.random() * (max - min + 1));
}

// Vrne kopijo pravokotnika, povečano za "gap" na vseh straneh
function grow(rect, gap) {
  return { x: rect.x - gap, y: rect.y - gap, w: rect.w + gap * 2, h: rect.h + gap * 2 };
}

// Zbriše stare zidove in naključno postavi nove (kliče se ob začetku vsakega vala)
export function generateWalls() {
  const { W, H, player } = world;
  walls.length = 0; // isti seznam ostane, samo izpraznimo ga

  const count = randomInt(WALL_MIN_COUNT, WALL_MAX_COUNT);

  // Mesto, kjer se pojavi portal; tja ne sme priti zid
  const portalSpot = { x: PORTAL_X, y: PORTAL_Y, w: PORTAL_SIZE, h: PORTAL_SIZE };

  // Poskušaj postavljati zidove, dokler jih ni dovolj (ali zmanjka poskusov)
  for (let attempt = 0; attempt < 200 && walls.length < count; attempt++) {
    // Naključno izberi vodoraven ali navpičen zid
    const length = randomInt(WALL_MIN_LENGTH, WALL_MAX_LENGTH);
    const thickness = randomInt(WALL_MIN_THICKNESS, WALL_MAX_THICKNESS); // vsak zid ima svojo debelino
    const horizontal = Math.random() < 0.5;
    const w = horizontal ? length : thickness;
    const h = horizontal ? thickness : length;

    // Naključna pozicija, ki ni preblizu roba platna
    const wall = {
      x: randomInt(EDGE_GAP, W - EDGE_GAP - w),
      y: randomInt(EDGE_GAP, H - EDGE_GAP - h),
      w,
      h,
    };

    // Zid ne sme biti na igralcu, na mestu portala ali preblizu drugega zidu
    const nearPlayer = aabbOverlap(grow(wall, GAP), player);
    const nearPortal = aabbOverlap(grow(wall, GAP), portalSpot);
    const nearWall = walls.some((other) => aabbOverlap(grow(wall, GAP), other));

    if (!nearPlayer && !nearPortal && !nearWall) {
      walls.push(wall);
    }
  }

  // Healingi, ki bi bili zdaj v novem zidu, izginejo
  world.heals = world.heals.filter((heal) => !walls.some((wall) => aabbOverlap(heal, wall)));
}
