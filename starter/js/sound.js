// Zvoki igre: datoteke so v mapi assets/zvoki/ in morajo imeti točno ta imena (format .mp3)
const SOUND_FILES = {
  strel: "assets/zvoki/strel.mp3", // igralec ustreli
  zadetek: "assets/zvoki/zadetek.mp3", // izstrelek zadene sovražnika
  poskodba: "assets/zvoki/poskodba.mp3", // sovražnik poškoduje igralca
  skok: "assets/zvoki/skok.mp3", // igralec skoči
  heal: "assets/zvoki/heal.mp3", // igralec pobere healing
  portal: "assets/zvoki/portal.mp3", // igralec stopi v portal
  konec: "assets/zvoki/konec.mp3", // GAME OVER
};

const VOLUME = 0.5; // glasnost vseh zvokov (0 = tiho, 1 = najglasneje)

// Vnaprej naloži vse zvoke, da ob predvajanju ni zamika
const sounds = {};
for (const name in SOUND_FILES) {
  sounds[name] = new Audio(SOUND_FILES[name]);
}

// Predvaja zvok po imenu, npr. playSound("strel")
export function playSound(name) {
  const sound = sounds[name];
  if (!sound) return;

  // Kopija omogoča, da se isti zvok predvaja večkrat hkrati (npr. hitri streli)
  const copy = sound.cloneNode();
  copy.volume = VOLUME;

  // Če datoteke ni ali je brskalnik ne more predvajati, igra teče naprej brez zvoka
  copy.play().catch(() => {});
}
