export const GAME_TITLE = "MARKO JACK VS DIGITALCI"; // ime igre na začetnem zaslonu
export const GAME_W = 800; // širina igre v "igralnih" pikslih
export const GAME_H = 450; // višina igre v "igralnih" pikslih
export const RENDER_SCALE = 2; // platno ima 2× več pikslov za ostrejšo sliko (1600 × 900)

export const PLAYER_SIZE = 44; // velikost igralca v px (širina in višina)
export const PLAYER_SPEED = 320; // piksli na sekundo (delta-time)
export const SPRINT_MULTIPLIER = 1.6; // množitelj hitrosti ob sprintu
export const JUMP_DURATION = 0.45; // koliko sekund traja skok (takrat gre igralec čez zidove)
export const JUMP_COOLDOWN = 3; // koliko sekund moraš čakati od enega skoka do naslednjega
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
// Stalna točka portala: vodoravno na sredini, malo nad sredino (da ni na začetni poziciji igralca)
export const PORTAL_X = GAME_W / 2 - PORTAL_SIZE / 2;
export const PORTAL_Y = GAME_H / 2 - PORTAL_SIZE / 2 - 100;

export const HEAL_SIZE = 36; // velikost healinga na tleh (širina in višina v px)
export const HEAL_INTERVAL = 15; // na koliko sekund se pojavi nov healing
export const HEAL_MAX = 1; // največ healingov hkrati na tleh
export const HEAL_AMOUNT = 1; // koliko HP doda en healing

export const POWERUP_SIZE = 30; // velikost metka na tleh (širina in višina v px)
export const POWERUP_CHANCE = 0.04; // verjetnost, da se ob zadetku bossa pojavi metek (0.04 = 4 %)
export const POWERUP_MAX = 1; // največ metkov hkrati na tleh
export const POWERUP_DURATION = 8; // koliko sekund je streljanje 2x hitrejše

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
  boss: {
    speed: 0, // boss stoji pri miru
    hp: 50, // toliko zadetkov zdrži
    color: "#facc15", // barva, če slike boss1.png ni
    points: 2000, // točke za premaganega bossa
  },
  boss2: {
    speed: 620, // hitrost zaleta v px/s (igralec teče 320)
    hp: 60, // toliko zadetkov zdrži
    color: "#38bdf8", // barva, če slike boss2.png ni
    points: 4000, // točke za premaganega bossa
    charges: true, // zaletava se v igralca
  },
  boss3: {
    speed: 620, // hitrost zaleta v px/s
    hp: 80, // toliko zadetkov zdrži
    color: "#a3a3a3", // barva, če slike boss3.png ni
    points: 6000, // točke za premaganega bossa
    charges: true, // zaletava se v igralca kot boss2
  },
};

export const JUMPER_FROM_WAVE = 6; // od katerega vala naprej se pojavljajo skakači (trikotniki)
export const ENEMY_JUMP_COOLDOWN = 2; // koliko sekund mora skakač čakati med skoki

export const BOSS3_WAVE = 15; // v katerem valu pride tretji boss (ognjene ovire namesto zidov)
// Po 15. valu se bossi ponavljajo (20 = boss iz 5, 25 = iz 10, 30 = iz 15 ...)
export const BOSS_CYCLE = 15; // na koliko valov se ponovi isti boss
export const BOSS_LEVEL_MULT = 1.5; // vsak krog: boss ima toliko krat več HP in toliko krat hitreje napada
export const BOSS3_SIZE = 100; // velikost tretjega bossa v px (širina in višina)
export const FIRE_COUNT = 4; // koliko ognjenih ovir je v valu s tretjim bossom
export const FIRE_W = 70; // širina ognja v px
export const FIRE_H = 40; // višina ognja v px

export const BOSS2_WAVE = 10; // v katerem valu pride drugi boss (sam, brez zidov)
export const BOSS2_SIZE = 90; // velikost drugega bossa v px (širina in višina)
export const BOSS2_AIM_TIME = 0.9; // koliko sekund meri pred zaletom (takrat se umakni)
export const BOSS2_FAST_AIM_TIME = 0.55; // koliko sekund meri, ko ima manj kot pol HP
export const BOSS2_LOCK_TIME = 0.25; // zadnji del merjenja, ko smeri ne spreminja več
export const BOSS_SPIN_SPEED = 15; // hitrost vrtenja med zaletom v radianih na sekundo (6.28 = en obrat)
export const BOSS2_REST_TIME = 1; // koliko sekund počiva po zaletu

export const BOSS_WAVE = 5; // v katerem valu pride prvi boss (sam, brez zidov)
export const BOSS_W = 170; // širina bossa v px
export const BOSS_H = 158; // višina bossa v px
export const BOSS_SHOT_DELAY = 1.3; // koliko sekund med napadi bossa
export const BOSS_FAST_DELAY = 0.85; // koliko sekund med napadi, ko ima manj kot pol HP
export const BOSS_BULLET_SPEED = 190; // hitrost bankovca v px/s
export const BOSS_BULLET_SIZE = 18; // velikost območja, kjer bankovec zadene igralca
export const BOSS_HIT_MARGIN = 10; // za koliko px je igralec "manjši" pri zadetku z bankovcem (lažje izmikanje)
export const BOSS_FAN_ANGLE = 0.35; // kot med tremi bankovci v radianih (približno 20 stopinj)
export const BOSS_RING_COUNT = 14; // koliko bankovcev poleti v krogu na vse strani

export const WALL_MIN_THICKNESS = 20; // najtanjši zid v px
export const WALL_MAX_THICKNESS = 40; // najdebelejši zid v px
export const WALL_TILE_SIZE = 40; // velikost ene ploščice slike zid.png v px
export const WALL_MIN_LENGTH = 80; // najkrajši zid v px
export const WALL_MAX_LENGTH = 180; // najdaljši zid v px
export const WALL_MIN_COUNT = 3; // najmanj zidov v valu
export const WALL_MAX_COUNT = 5; // največ zidov v valu

// Seznam zidov trenutnega vala; ob vsakem novem valu ga napolni generateWalls() v walls.js
export const walls = [];