import { CONTACT_DAMAGE, HURT_COOLDOWN } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { world } from "./world.js";

// Preveri stik igralca z nevarnostmi (enemy in opcijski hazards) ter uporabi hurtTimer
export function updateEnemies() {
  const { player, enemy, hazards } = world;

  // Še vedno teče cooldown po zadnjem zadetku, zato škode ne dodelimo
  if (player.hurtTimer > 0) return;

  // Združi dummy sovražnika in morebitne dodatne cone nevarnosti (če obstajajo)
  const dangers = [];
  if (enemy) dangers.push(enemy);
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