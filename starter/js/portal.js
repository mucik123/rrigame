import { PORTAL_SIZE, PORTAL_X, PORTAL_Y } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { spawnWave } from "./enemies.js";
import { world } from "./world.js";

// Postavi portal vedno na isto točko blizu sredine (tam generateWalls nikoli ne postavi zidu)
function spawnPortal() {
  world.portal = {
    x: PORTAL_X,
    y: PORTAL_Y,
    w: PORTAL_SIZE,
    h: PORTAL_SIZE,
  };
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
