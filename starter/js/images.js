// Slike igre: datoteke so v mapi assets/slike/ in morajo imeti točno ta imena (format .png)
const IMAGE_FILES = {
  igralec: "assets/slike/igralec.png", // igralec
  walker: "assets/slike/walker.png", // počasen sovražnik z 2 HP
  runner: "assets/slike/runner.png", // hiter sovražnik
  jumper: "assets/slike/jumper.png", // skakač (od 6. vala)
  boss: "assets/slike/boss1.png", // boss v 5. valu
  boss2: "assets/slike/boss2.png", // boss v 10. valu
  boss3: "assets/slike/boss3.png", // boss v 15. valu
  plosca: "assets/slike/plosca.png", // matična plošča, ki jo strelja boss3
  ogenj: "assets/slike/ogenj.png", // ognjena ovira
  denar: "assets/slike/denar.png", // bankovec, ki ga strelja boss
  izstrelek: "assets/slike/izstrelek.png", // izstrelek (slika naj kaže v desno)
  heal: "assets/slike/heal.png", // healing na tleh (+1 HP)
  metek: "assets/slike/metek.svg", // metek na tleh (2x hitrejše streljanje)
  ozadje: "assets/slike/ozadje.png", // ozadje čez celo platno
  zid: "assets/slike/zid.png", // vzorec zidu (se ponavlja)
  portal: "assets/slike/portal.png", // portal do naslednjega vala
};

// Vnaprej naloži vse slike
const images = {};
for (const name in IMAGE_FILES) {
  const img = new Image();
  img.src = IMAGE_FILES[name];
  images[name] = img;
}

// Vrne sliko, če je naložena; sicer null (takrat se nariše navaden lik)
export function getImage(name) {
  const img = images[name];
  if (img && img.complete && img.naturalWidth > 0) {
    return img;
  }
  return null;
}
