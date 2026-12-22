// Zvoki igre: datoteke so v mapi assets/zvoki/ in morajo imeti točno ta imena (format .mp3)
const SOUND_FILES = {
  strel: "assets/zvoki/strel.mp3", // igralec ustreli
  poskodba: "assets/zvoki/poskodba.mp3", // sovražnik poškoduje igralca
  skok: "assets/zvoki/skok.mp3", // igralec skoči
  heal: "assets/zvoki/heal.mp3", // igralec pobere healing
  konec: "assets/zvoki/konec.mp3", // GAME OVER
  val: "assets/zvoki/val.mp3", // začetek novega vala
};

const VOLUME = 0.3; // glasnost vseh zvokov (0 = tiho, 1 = najglasneje)

// Vnaprej naloži vse zvoke, da ob predvajanju ni zamika
const sounds = {};
for (const name in SOUND_FILES) {
  sounds[name] = new Audio(SOUND_FILES[name]);
}

// Zadnja predvajana kopija vsakega zvoka, da jo lahko kasneje ustavimo
const lastPlayed = {};

// Predvaja zvok po imenu, npr. playSound("strel")
export function playSound(name) {
  const sound = sounds[name];
  if (!sound) return;

  // Kopija omogoča, da se isti zvok predvaja večkrat hkrati (npr. hitri streli)
  const copy = sound.cloneNode();
  copy.volume = VOLUME;
  lastPlayed[name] = copy;

  // Če datoteke ni ali je brskalnik ne more predvajati, igra teče naprej brez zvoka
  copy.play().catch(() => {});
}

// Ustavi zvok po imenu, npr. stopSound("konec")
export function stopSound(name) {
  if (lastPlayed[name]) {
    lastPlayed[name].pause();
  }
}

// Glasba v ozadju: navadna in posebna za vsakega bossa
const tracks = {
  normal: new Audio("assets/zvoki/glasba.mp3"),
  boss: new Audio("assets/zvoki/bossglasba.mp3"), // prvi boss (5. val)
  boss2: new Audio("assets/zvoki/boss2glasba.mp3"), // drugi boss (10. val)
  boss3: new Audio("assets/zvoki/boss3glasba.mp3"), // tretji boss (15. val)
};
for (const name in tracks) {
  tracks[name].loop = true; // ko se konča, se začne znova
  tracks[name].volume = 0.15; // tišja od ostalih zvokov, da jih ne preglasi
}

let music = tracks.normal; // glasba, ki je trenutno izbrana

// Zamenja glasbo ob začetku vala; name je "normal", "boss", "boss2" ali "boss3"
export function switchMusic(name) {
  let next = tracks[name];
  if (next.error) next = tracks.boss; // če datoteke ni, vzemi glasbo prvega bossa
  if (next.error) next = tracks.normal; // če tudi te ni, vzemi navadno
  if (next === music) return;

  music.pause();
  music = next;
  // Boss glasba se začne od začetka, navadna pa nadaljuje, kjer se je ustavila
  if (music !== tracks.normal) music.currentTime = 0;
  startMusic();
}

// Ob novi igri: navadna glasba se začne od začetka
export function resetMusic() {
  tracks.normal.currentTime = 0;
}

// Zažene glasbo ali jo nadaljuje, kjer se je ustavila
export function startMusic() {
  if (music.paused) {
    music.play().catch(() => {}); // brez datoteke igra teče naprej brez glasbe
  }
}

// Začasno ustavi glasbo
export function pauseMusic() {
  music.pause();
}
