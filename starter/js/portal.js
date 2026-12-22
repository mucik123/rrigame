import { PORTAL_SIZE, walls } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { spawnWave } from "./enemies.js";
import { world } from "./world.js";

// Postavi portal na naključno prosto mesto, ne v zid in ne preblizu igralca
function spawnPortal() {
  const { W, H, player } = world;
  let portal = null;

  // Desni zgornji kot, kjer je HUD (tam se portal ne bi videl)
  const hudArea = { x: W - 190, y: 0, w: 190, h: 110 };

  for (let attempt = 0; attempt < 40; attempt++) {
    portal = {
      x: Math.random() * (W - PORTAL_SIZE),
      y: Math.random() * (H - PORTAL_SIZE),
      w: PORTAL_SIZE,
      h: PORTAL_SIZE,
    };

    const hitsWall = walls.some((wall) => aabbOverlap(portal, wall));
    // Razdalja med portalom in igralcem, da portal ni takoj pod igralcem
    const dist = Math.hypot(portal.x - player.x, portal.y - player.y);

    const underHud = aabbOverlap(portal, hudArea);

    if (!hitsWall && !underHud && dist > 150) break;
  }

  world.portal = portal;
}

// Ko je val počiščen, se pojavi portal; ko gre igralec vanj, se začne naslednji val
export function updatePortal() {
  const { player, enemies } = world;

  // Vsi sovražniki so mrtvi in portala še ni -> ustvari ga
  if (enemies.length === 0 && !world.portal) {
    spawnPortal();
  }

  // Igralec je stopil v portal -> odstrani portal in začni naslednji val
  if (world.portal && aabbOverlap(player, world.portal)) {
    world.portal = null;
    world.bullets.length = 0; // počisti stare izstrelke
    world.rapidTimer = 0; // hitro streljanje se ne prenese v naslednji val
    world.powerups.length = 0; // metki na tleh tudi ne
    spawnWave(world.wave + 1);
  }
}
