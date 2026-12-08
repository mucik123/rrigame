import { world } from "./world.js";

function mapKey(e) {
  if (e.key === "ArrowUp") return "w";
  if (e.key === "ArrowDown") return "s";
  if (e.key === "ArrowLeft") return "a";
  if (e.key === "ArrowRight") return "d";
  if (e.key === "Shift") return "shift";
  return e.key.toLowerCase();
}

window.addEventListener("keydown", (e) => {
  const k = mapKey(e);
  if (k === "p" && !e.repeat) {
    if (world.state === "PLAYING") {
      world.state = "PAUSED";
    } else if (world.state === "PAUSED") {
      world.state = "PLAYING";
    }
    return;
  }

  if (k in world.keys) {
    world.keys[k] = true;
    if (k === "shift" || e.key.startsWith("Arrow") || "wasd".includes(k)) {
      e.preventDefault();
    }
  }
});

window.addEventListener("keyup", (e) => {
  const k = mapKey(e);
  if (k in world.keys) {
    world.keys[k] = false;
  }
});