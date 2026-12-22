import { GAME_H, GAME_W, HEAL_INTERVAL, PLAYER_MAX_HP, PLAYER_SIZE, PLAYER_SPEED, RENDER_SCALE } from "./config.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Platno ima več pikslov kot igra (ostrejša slika), logika pa ostane v velikosti GAME_W × GAME_H
canvas.width = GAME_W * RENDER_SCALE;
canvas.height = GAME_H * RENDER_SCALE;
ctx.scale(RENDER_SCALE, RENDER_SCALE); // vse risanje se samodejno poveča

export const world = {
  canvas,
  ctx,
  W: GAME_W, // širina igre (ne platna)
  H: GAME_H, // višina igre (ne platna)
  state: "MENU", // MENU -> PLAYING <-> PAUSED, na koncu GAME_OVER
  score: 0, // skupno število točk igralca
  wave: 1, // trenutni val sovražnikov (začne pri 1)
  player: {
    x: GAME_W / 2 - PLAYER_SIZE / 2, // začetek na sredini
    y: GAME_H / 2 - PLAYER_SIZE / 2,
    w: PLAYER_SIZE,
    h: PLAYER_SIZE,
    speed: PLAYER_SPEED,
    hp: PLAYER_MAX_HP, // trenutno zdravje igralca
    maxHp: PLAYER_MAX_HP, // največje zdravje igralca
    hurtTimer: 0, // preostali čas zaščite/cooldowna po zadetku
    jumpTimer: 0, // preostali čas skoka (> 0 pomeni, da je igralec v zraku)
    jumpCooldown: 0, // čas do naslednjega dovoljenega skoka
    color: "#d4f63b",
  },
  // Seznam aktivnih sovražnikov na platnu (napolni ga spawnWave)
  enemies: [],
  bullets: [], // aktivni projektili na platnu
  hazards: [], // bankovci in matične plošče, ki jih streljajo bossi
  fires: [], // ognjene ovire na tleh (samo pri tretjem bossu)
  shotTimer: 0, // čas do naslednjega dovoljenega strela (cooldown)
  portal: null, // portal do naslednjega vala (null = ni portala)
  heals: [], // healingi, ki ležijo na tleh
  healTimer: HEAL_INTERVAL, // odštevanje do naslednjega healinga
  powerups: [], // metki na tleh (samo v boss fightu)
  rapidTimer: 0, // preostali čas 2x hitrejšega streljanja
  mouse: {
    x: 0,
    y: 0,
    down: false, // ali je levi gumb miške pritisnjen
  },
  keys: {
    w: false,
    a: false,
    s: false,
    d: false,
    shift: false,
  },
};