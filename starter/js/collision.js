// Preveri, ali se pravokotnika a in b (z x, y, w, h iz levega zgornjega kota) prekrivata
export function aabbOverlap(a, b) {
  return (
    a.x < b.x + b.w && // levi rob a je levo od desnega roba b
    a.x + a.w > b.x && // desni rob a je desno od levega roba b
    a.y < b.y + b.h && // zgornji rob a je nad spodnjim robom b
    a.y + a.h > b.y    // spodnji rob a je pod zgornjim robom b
  );
}

// Premakne entiteto po oseh x in y ter ob trku v zid vrne ustrezno os na prejšnjo vrednost
export function moveWithWalls(entity, moveX, moveY, walls) {
  const prevX = entity.x; // shrani prejšnjo x koordinato
  const prevY = entity.y; // shrani prejšnjo y koordinato

  entity.x += moveX; // premakni po osi x
  for (const wall of walls) {
    if (aabbOverlap(entity, wall)) {
      entity.x = prevX; // vrni x, če pride do prekrivanja z oviro
      break;
    }
  }

  entity.y += moveY; // premakni po osi y
  for (const wall of walls) {
    if (aabbOverlap(entity, wall)) {
      entity.y = prevY; // vrni y, če pride do prekrivanja z oviro
      break;
    }
  }
}