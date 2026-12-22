import { HEAL_AMOUNT, HEAL_INTERVAL, HEAL_MAX, HEAL_SIZE, walls } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { world } from "./world.js";
import { playSound } from "./sound.js";

// Postavi nov healing na naključno prosto mesto na tleh (ne v zid in ne na igralca)
function spawnHeal() {
  const { W, H, player, heals } = world;

  // Poskusi nekaj naključnih mest, dokler ne najdeš prostega
  for (let attempt = 0; attempt < 30; attempt++) {
    const heal = {
      // da healing ne gleda čez rob platna, od širine in višine odštej HEAL_SIZE
      x: Math.random() * (W - HEAL_SIZE),
      y: Math.random() * (H - HEAL_SIZE),
      w: HEAL_SIZE,
      h: HEAL_SIZE,
    };

    const hitsWall = walls.some((wall) => aabbOverlap(heal, wall));
    const hitsPlayer = aabbOverlap(heal, player);
    // Healing ne sme biti pod bossom, ker ga ne bi mogel varno pobrati
    const hitsBoss = world.enemies.some((e) => e.kind.startsWith("boss") && aabbOverlap(heal, e));

    const hitsFire = world.fires.some((fire) => aabbOverlap(heal, fire)); // tudi v ognju ne

    if (!hitsWall && !hitsPlayer && !hitsBoss && !hitsFire) {
      heals.push(heal);
      return;
    }
  }
}

// Vsak frejm: odštevaj čas do novega healinga in preveri, ali ga je igralec pobral
export function updateHeals(dt) {
  const { player, heals } = world;

  // Odštevanje časa; ko pride do 0, se pojavi nov healing (če jih ni že preveč)
  world.healTimer -= dt;
  if (world.healTimer <= 0) {
    if (heals.length < HEAL_MAX) {
      spawnHeal();
    }
    world.healTimer = HEAL_INTERVAL;
  }

  // Igralec pobere healing samo, če nima polnega HP
  for (let i = heals.length - 1; i >= 0; i--) {
    if (aabbOverlap(player, heals[i]) && player.hp < player.maxHp) {
      player.hp = Math.min(player.maxHp, player.hp + HEAL_AMOUNT);
      heals.splice(i, 1); // odstrani pobrani healing
      playSound("heal"); // zvok pobranega healinga
    }
  }
}
