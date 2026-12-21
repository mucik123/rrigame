import { world } from "./world.js";
import { resetGame } from "./game.js";
import { startJump } from "./player.js";
import { pauseMusic, startMusic } from "./sound.js";

function mapKey(e) {
  if (e.key === "ArrowUp") return "w";
  if (e.key === "ArrowDown") return "s";
  if (e.key === "ArrowLeft") return "a";
  if (e.key === "ArrowRight") return "d";
  if (e.key === "Shift") return "shift";
  return e.key.toLowerCase();
}

// Pretvori koordinate miške iz okna brskalnika v koordinate platna (canvas)
function mouseOnCanvas(e) {
  const rect = world.canvas.getBoundingClientRect();
  // Delimo z velikostjo igre (world.W/H), ne platna, ker ima platno več pikslov
  const scaleX = world.W / rect.width;
  const scaleY = world.H / rect.height;

  world.mouse.x = (e.clientX - rect.left) * scaleX;
  world.mouse.y = (e.clientY - rect.top) * scaleY;
}

// Vklopi ali izklopi celozaslonski način (cel <main>, da je platno lahko na sredini)
function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  } else {
    document.querySelector("main").requestFullscreen().catch(() => {});
  }
}

window.addEventListener("keydown", (e) => {
  // F11: celozaslonska igra namesto običajnega celozaslonskega brskalnika
  if (e.key === "F11") {
    e.preventDefault();
    if (!e.repeat) toggleFullscreen();
    return;
  }

  const k = mapKey(e);

  // Na začetnem zaslonu deluje samo ENTER, ki začne igro
  if (world.state === "MENU") {
    if (e.key === "Enter") resetGame();
    return;
  }

  // Ponovni zagon igre s tipko r / R (brez ponavljanja ob držanju tipke)
  if (k === "r" && !e.repeat) {
    resetGame();
    return;
  }

  // Skok s preslednico (Space); preventDefault prepreči drsenje strani
  if (e.key === " ") {
    e.preventDefault();
    if (!e.repeat) startJump();
    return;
  }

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

// Posodobi položaj miške ob premiku po platnu
world.canvas.addEventListener("mousemove", (e) => {
  mouseOnCanvas(e);
});

// Zaznaj pritisk levega gumba miške na platnu
world.canvas.addEventListener("mousedown", (e) => {
  if (e.button === 0) {
    mouseOnCanvas(e);
    world.mouse.down = true;
  }
});

// Sprosti gumb miške kjerkoli v oknu
window.addEventListener("mouseup", (e) => {
  if (e.button === 0) {
    world.mouse.down = false;
  }
});

// Glasba igra med igranjem, v pavzi in ob GAME OVER pa je ustavljena.
// Kličemo jo ob tipki/kliku, ker brskalnik pred tem ne dovoli zvoka.
function updateMusic() {
  if (world.state === "PLAYING") {
    startMusic();
  } else {
    pauseMusic();
  }
}

// Ta dva poslušalca sta zadnja, da P in R najprej spremenita stanje igre
window.addEventListener("keydown", updateMusic);
window.addEventListener("mousedown", updateMusic);
