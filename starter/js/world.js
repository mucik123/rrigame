import { HEAL_INTERVAL, PLAYER_MAX_HP, PLAYER_SPEED } from "./config.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

export const world = {
  canvas,
  ctx,
  W: canvas.width,
  H: canvas.height,
  state: "PLAYING",
  score: 0, // skupno število točk igralca
  wave: 1, // trenutni val sovražnikov (začne pri 1)
  player: {
    x: canvas.width / 2 - 16,
    y: canvas.height / 2 - 16,
    w: 32,
    h: 32,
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
  shotTimer: 0, // čas do naslednjega dovoljenega strela (cooldown)
  portal: null, // portal do naslednjega vala (null = ni portala)
  heals: [], // healingi, ki ležijo na tleh
  healTimer: HEAL_INTERVAL, // odštevanje do naslednjega healinga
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