import "./input.js";
import { world } from "./world.js";
import { updatePlayer } from "./player.js";
import { spawnWave, updateEnemies, updateEnemy } from "./enemies.js";
import { shoot, updateBullets } from "./bullets.js";
import { updateHeals } from "./heals.js";
import { updatePowerups } from "./powerups.js";
import { updatePortal } from "./portal.js";
import { HEAL_INTERVAL } from "./config.js";
import { draw } from "./render.js";
import { pauseMusic, playSound, resetMusic, stopSound } from "./sound.js";
import { saveScore } from "./scores.js";
import { updateDistances } from "./pathfinding.js";
import { updateHazards } from "./boss.js";

let lastTime = 0;

// Ponastavi stanje igre, igralca, sovražnike in izstrelke na začetne vrednosti
export function resetGame() {
  const { player, W, H, bullets } = world;

  player.x = W / 2 - player.w / 2;
  player.y = H / 2 - player.h / 2;
  player.hp = player.maxHp;
  player.hurtTimer = 0;
  player.jumpTimer = 0; // igralec začne na tleh
  player.jumpCooldown = 0;

  // Ponastavi rezultat, val in sovražnike za 1. val
  world.score = 0;
  world.portal = null; // ob ponovnem zagonu ni portala
  resetMusic(); // glasba se začne od začetka (pred spawnWave, ki zamenja glasbo)
  spawnWave(1);

  // Počisti vse aktivne izstrelke in ponastavi časovnike
  bullets.length = 0;
  world.shotTimer = 0;

  // Počisti healinge na tleh in ponastavi odštevanje do naslednjega
  world.heals.length = 0;
  world.healTimer = HEAL_INTERVAL;

  // Počisti metke na tleh in izklopi hitro streljanje
  world.powerups.length = 0;
  world.rapidTimer = 0;

  stopSound("konec"); // ustavi zvok GAME OVER, če se še predvaja

  world.state = "PLAYING";
}

function update(dt) {
  if (world.state !== "PLAYING") return;

  updatePlayer(dt);

  // Pojavljanje in pobiranje healingov (+1 HP)
  updateHeals(dt);

  // Pobiranje metkov (2x hitrejše streljanje) in odštevanje njihovega učinka
  updatePowerups(dt);

  // Izračunaj poti okoli zidov do igralca
  updateDistances();

  // Premakni vsakega sovražnika proti igralcu med stanjem PLAYING
  for (const enemy of world.enemies) {
    updateEnemy(enemy, dt);
  }

  // Premakni bankovce, ki jih je izstrelil boss
  updateHazards(dt);

  // Preveri trke z nevarnostmi in uporabi hurtTimer cooldown
  updateEnemies();

  // Če je zdravje padlo na 0 ali manj, preklopi v GAME_OVER
  if (world.player.hp <= 0) {
    world.state = "GAME_OVER";
    saveScore(world.score); // zabeleži rezultat na lestvico
    pauseMusic(); // ustavi glasbo, da se sliši zvok konca
    playSound("konec"); // zvok konca igre (zaigra samo enkrat, ker update v GAME_OVER ne teče)
    return;
  }

  // Odštevanje cooldowna pred naslednjim strelom
  if (world.shotTimer > 0) {
    world.shotTimer = Math.max(0, world.shotTimer - dt);
  }

  // Ob držanju/kliku gumba miške ustreli, ko cooldown poteče
  if (world.mouse.down && world.shotTimer <= 0) {
    shoot();
  }

  updateBullets(dt);

  // Ko je val počiščen, se pojavi portal; naslednji val se začne, ko igralec stopi vanj
  updatePortal();
}

/**
- Glavna zanka: requestAnimationFrame kliče to funkcijo vsak frejm.
- @param {number} timestamp — čas iz rAF (ms)
 */
function loop(timestamp) {
  if (!lastTime) lastTime = timestamp;

  let dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  if (dt > 0.05) dt = 0.05;

  update(dt);
  draw();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);