export const GAME_TITLE = "MARKO JACK VS DIGITALCI"; // ime igre na začetnem zaslonu
export const GAME_W = 800; // širina igre v "igralnih" pikslih
export const GAME_H = 450; // višina igre v "igralnih" pikslih
export const RENDER_SCALE = 2; // platno ima 2× več pikslov za ostrejšo sliko (1600 × 900)

export const PLAYER_SIZE = 44; // velikost igralca v px (širina in višina)
export const PLAYER_SPEED = 320; // piksli na sekundo (delta-time)
export const SPRINT_MULTIPLIER = 1.6; // množitelj hitrosti ob sprintu
export const JUMP_DURATION = 0.45; // koliko sekund traja skok (takrat gre igralec čez zidove)
export const JUMP_COOLDOWN = 7; // koliko sekund moraš čakati od enega skoka do naslednjega
export const JUMP_HEIGHT = 14; // za koliko px se igralec vizualno dvigne na vrhu skoka

export const BULLET_SPEED = 400; // hitrost izstrelka v pikslih na sekundo
export const BULLET_COOLDOWN = 0.40; // najkrajši čas med streli v sekundah
export const BULLET_SIZE = 15; // velikost kvadratnega izstrelka (širina in višina v px)

export const PLAYER_MAX_HP = 3; // začetno in največje zdravje igralca
export const HURT_COOLDOWN = 0.8; // čas nedotakljivosti po prejeti škodi (v sekundah)
export const CONTACT_DAMAGE = 1; // količina HP, ki jo igralec izgubi ob stiku z nevarnostjo
export const POINTS_PER_KILL = 100; // osnovno število točk ob uničenju sovražnika (rezerva)
export const ENEMY_SIZE = 32; // velikost sovražnika v pikslih (širina in višina)
export const ENEMY_BASE_COUNT = 2; // osnovno število sovražnikov pred prištevanjem številke vala

export const PORTAL_SIZE = 56; // velikost portala za naslednji val (širina in višina v px)

export const HEAL_SIZE = 36; // velikost healinga na tleh (širina in višina v px)
export const HEAL_INTERVAL = 15; // na koliko sekund se pojavi nov healing
export const HEAL_MAX = 1; // največ healingov hkrati na tleh
export const HEAL_AMOUNT = 1; // koliko HP doda en healing

// Tipa sovražnikov: walker (trpežnejši, počasnejši) in runner (hitrejši, 1 HP)
export const KINDS = {
  walker: {
    speed: 95, // hitrost sledenja v px/s
    hp: 2, // začetno zdravje (maxHp > 1 -> dobi majhno HP palico)
    color: "#b90000", // temnejša rdeča za lažje vizualno ločevanje
    points: 150, // točke ob uničenju walkerja
  },
  runner: {
    speed: 175, // hitrejši premik proti igralcu v px/s
    hp: 1, // 1 HP (brez HP palice nad glavo)
    color: "#f97316", // oranžna barva za hiter odziv/ločitev od walkerja
    points: 100, // točke ob uničenju runnerja
  },
  jumper: {
    speed: 175, // enako hiter kot runner
    hp: 1, // 1 HP kot runner
    color: "#f472b6", // roza trikotnik
    points: 200, // več točk, ker je težji nasprotnik
    canJump: true, // ko ga ustavi zid, skoči čezenj
  },
};

export const JUMPER_FROM_WAVE = 5; // od katerega vala naprej se pojavljajo skakači (trikotniki)
export const ENEMY_JUMP_COOLDOWN = 2; // koliko sekund mora skakač čakati med skoki

export const WALL_MIN_THICKNESS = 20; // najtanjši zid v px
export const WALL_MAX_THICKNESS = 40; // najdebelejši zid v px
export const WALL_TILE_SIZE = 40; // velikost ene ploščice slike zid.png v px
export const WALL_MIN_LENGTH = 80; // najkrajši zid v px
export const WALL_MAX_LENGTH = 180; // najdaljši zid v px
export const WALL_MIN_COUNT = 3; // najmanj zidov v valu
export const WALL_MAX_COUNT = 5; // največ zidov v valu

// Seznam zidov trenutnega vala; ob vsakem novem valu ga napolni generateWalls() v walls.js
export const walls = [];