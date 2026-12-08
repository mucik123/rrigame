import "./input.js";
import { world } from "./world.js";
import { updatePlayer } from "./player.js";
import { draw } from "./render.js";

let lastTime = 0;

function update(dt) {
  if (world.state !== "PLAYING") return;

  updatePlayer(dt);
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