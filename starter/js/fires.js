import { FIRE_COUNT, FIRE_H, FIRE_W } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { world } from "./world.js";

const EDGE_GAP = 60; // prostor ob robu ringa, kjer ni ognja
const GAP = 70; // najmanjši prostor med ognji in okoli igralca, da se lahko umakneš

// Naključno postavi ognjene ovire (samo v valu s tretjim bossom)
export function spawnFires() {
  const { W, H, player, fires } = world;
  fires.length = 0;

  for (let attempt = 0; attempt < 200 && fires.length < FIRE_COUNT; attempt++) {
    const fire = {
      x: EDGE_GAP + Math.random() * (W - EDGE_GAP * 2 - FIRE_W),
      y: EDGE_GAP + Math.random() * (H - EDGE_GAP * 2 - FIRE_H),
      w: FIRE_W,
      h: FIRE_H,
    };

    // Povečan pravokotnik, da ogenj ni preblizu igralca ali drugega ognja
    const area = { x: fire.x - GAP, y: fire.y - GAP, w: fire.w + GAP * 2, h: fire.h + GAP * 2 };
    const tooClose = aabbOverlap(area, player) || fires.some((other) => aabbOverlap(area, other));

    if (!tooClose) fires.push(fire);
  }
}
