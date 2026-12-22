import { POWERUP_CHANCE, POWERUP_DURATION, POWERUP_MAX, POWERUP_SIZE, walls } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { world } from "./world.js";
import { playSound } from "./sound.js";

// Ko igralec zadene bossa, se z majhno verjetnostjo na tleh pojavi metek (hitrejše streljanje)
export function trySpawnPowerup() {
  const { W, H, player, powerups } = world;

  if (powerups.length >= POWERUP_MAX) return; // na tleh je lahko samo omejeno število
  if (Math.random() > POWERUP_CHANCE) return; // tokrat nič

  // Poskusi nekaj naključnih mest, dokler ne najdeš prostega
  // Od širine in višine odšteje POWERUP_SIZE, da metek ne gleda čez rob platna.
  for (let attempt = 0; attempt < 30; attempt++) {
    const powerup = {
      x: Math.random() * (W - POWERUP_SIZE),
      y: Math.random() * (H - POWERUP_SIZE),
      w: POWERUP_SIZE,
      h: POWERUP_SIZE,
    };

    //Tako preveri, da metek ni v zidu, pod igralcem (tam bi ga takoj pobral), pod bossom (tam ga ne moreš varno pobrati) in v ognju.
    const hitsWall = walls.some((wall) => aabbOverlap(powerup, wall));
    const hitsPlayer = aabbOverlap(powerup, player);
    const hitsBoss = world.enemies.some((e) => aabbOverlap(powerup, e));
    const hitsFire = world.fires.some((fire) => aabbOverlap(powerup, fire));
    // Če je mesto prosto, dodaj metek na seznam powerups
    if (!hitsWall && !hitsPlayer && !hitsBoss && !hitsFire) {
      powerups.push(powerup);
      return;
    }
  }
}

// Vsak frejm: odštevaj čas hitrega streljanja in preveri, ali je igralec pobral metek
export function updatePowerups(dt) {
  const { player, powerups } = world;

  if (world.rapidTimer > 0) {
    world.rapidTimer = Math.max(0, world.rapidTimer - dt);
  }

  for (let i = powerups.length - 1; i >= 0; i--) {
    if (aabbOverlap(player, powerups[i])) {
      world.rapidTimer = POWERUP_DURATION; // streljanje je nekaj časa 2x hitrejše
      powerups.splice(i, 1);
      playSound("heal"); // isti zvok kot pri pobranem healingu
    }
  }
}
