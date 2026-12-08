import { BULLET_COOLDOWN, BULLET_SIZE, BULLET_SPEED, walls } from "./config.js";
import { aabbOverlap } from "./collision.js";
import { world } from "./world.js";

// Izstreli nov projektil iz središča igralca proti trenutnemu položaju miške
export function shoot() {
  const { player, mouse, bullets } = world;

  // Središče igralca kot izhodišče za izračun smeri strela
  const centerX = player.x + player.w / 2;
  const centerY = player.y + player.h / 2;

  const dirX = mouse.x - centerX;
  const dirY = mouse.y - centerY;
  const dist = Math.hypot(dirX, dirY);

  // Če je miška skoraj na istem mestu kot središče igralca, ne izstreli
  if (dist < 20 ) return;

  // Enotni vektor smeri
  const vx = dirX / dist;
  const vy = dirY / dist;

  // Kvadratek postavimo tako, da je njegovo središče poravnano s središčem igralca
  bullets.push({
    x: centerX - BULLET_SIZE / 2,
    y: centerY - BULLET_SIZE / 2,
    w: BULLET_SIZE,
    h: BULLET_SIZE,
    vx,
    vy,
  });

  // Ponastavi cooldown, da prepreči neskončen rafal vsak frejm
  world.shotTimer = BULLET_COOLDOWN;
}

// Premakne vse izstrelke in odstrani tiste, ki gredo izven platna ali v oviro
export function updateBullets(dt) {
  const { bullets, W, H } = world;

  // Zanka gre od konca proti začetku, da splice ne preskoči naslednjega elementa
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += b.vx * BULLET_SPEED * dt;
    b.y += b.vy * BULLET_SPEED * dt;

    // Odstrani izstrelek, če je popolnoma izven meja platna
    const outOfBounds = b.x + b.w < 0 || b.x > W || b.y + b.h < 0 || b.y > H;

    // Opcijsko (Korak 4): izstrelek izgine ob trku z oviro
    const hitWall = walls.some((wall) => aabbOverlap(b, wall));

    if (outOfBounds || hitWall) {
      bullets.splice(i, 1);
    }
  }
}