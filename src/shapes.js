// Cada figura coloca los mismos N bloques. Un bloque: posición, escala y si lleva el color de acento.
export const N = 1100;
export const U = 0.42; // separación entre bloques

const rnd = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export { rnd };

function make(fill, extra) {
  const pos = new Float32Array(N * 3), scale = new Float32Array(N), hot = new Float32Array(N);
  let n = 0;
  const add = (x, y, z, h = 0, s = 1) => {
    if (n >= N) return;
    pos.set([x * U, y * U, z * U], n * 3);
    scale[n] = s; hot[n] = h; n++;
  };
  fill(add);
  // Los que sobran flotan como polvo alrededor
  while (n < N) {
    const a = rnd(n) * 6.283, r = 13 + rnd(n, 1) * 9;
    add(Math.cos(a) * r, (rnd(n, 2) - 0.5) * 22, Math.sin(a) * r, 0, 0.25 + rnd(n, 3) * 0.35);
  }
  return { pos, scale, hot, ...extra };
}

/* Portada: cuatro compuertas. Los primeros 98 bloques son las puertas de JWT y Roles. */
export const GATE_X = [-22, -7.5, 7.5, 22];
export function gates(cut) {
  return make(add => {
    for (let g = 0; g < 2; g++)
      for (let y = -3; y <= 3; y++) for (let z = -3; z <= 3; z++) {
        const i = g * 49 + (y + 3) * 7 + z + 3;
        if (cut === g) add(GATE_X[g], y, z, 1);
        else {
          const a = rnd(i) * 6.283, r = 10 + rnd(i, 1) * 5;
          add(GATE_X[g] + (rnd(i, 2) - 0.5) * 16, Math.cos(a) * r, Math.sin(a) * r, 0, 0.3 + rnd(i, 3) * 0.3);
        }
      }
    for (const gx of GATE_X)
      for (let d = 0; d < 2; d++)
        for (let y = -6; y <= 6; y++) for (let z = -6; z <= 6; z++)
          if (Math.abs(y) > 3 || Math.abs(z) > 3) add(gx + d - 0.5, y, z);
  }, { w: 20, h: 11, rot: [0.3, -0.92, 0], x: 0.92 });
}

/* CineHub: pantalla curva con botón de reproducir y butacas */
const cinema = make(add => {
  for (let c = 0; c < 38; c++) for (let r = 0; r < 17; r++) {
    const x = c - 18.5, y = r - 3;
    const tri = x > -4.5 && x < 6 && Math.abs(r - 8) < (6 - x) * 0.52;
    add(x, y, -10 + x * x * 0.018 + (tri ? 1.6 : 0), tri ? 1 : 0);
  }
  for (let r = 0; r < 5; r++) for (let c = 0; c < 39; c++) {
    if (c % 3 === 2) continue;
    const x = c - 18.5, z = 1 + r * 3.6, y = -9 + r * 0.9;
    add(x, y, z); add(x, y, z + 1); add(x, y + 1, z + 1);
  }
}, { w: 16.5, h: 11, rot: [0.36, 0.5, 0], x: -1 });

/* SGIV: tres lotes. Una capa de 36 bloques equivale a 2,5 sacos. */
export const LOTS = [20, 30, 25];
export function lots(left) {
  return make(add => {
    LOTS.forEach((total, l) => {
      for (let y = 0; y < total / 2.5; y++) for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) {
        const x = (l - 1) * 9 + a - 2.5, z = b - 2.5;
        if (y < left[l] / 2.5) add(x, y - 6, z, y === left[l] / 2.5 - 1 ? 1 : 0);
        else add(x + 20 + rnd(y * 36 + a * 6 + b, l) * 14, y + 6 + rnd(a, b) * 10, z + 8, 0, 0);
      }
    });
  }, { w: 12, h: 8.5, rot: [0.5, -0.62, 0], x: 1 });
}

/* Tienda: API por capas, con una petición que las atraviesa */
const layers = make(add => {
  for (let l = 0; l < 4; l++) for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) {
    const mid = (a === 7 || a === 8) && (b === 7 || b === 8);
    add(a - 7.5, (l - 1.5) * 6.5, b - 7.5, mid ? 1 : 0);
  }
  for (let g = 0; g < 3; g++) for (let y = 1; y < 6; y++) for (let q = 0; q < 4; q++)
    add((q & 1) - 0.5, (g - 1.5) * 6.5 + y + 0.25, (q >> 1) - 0.5, 1, 0.55);
}, { w: 10.5, h: 12, rot: [0.5, 0.78, 0], x: -1 });

/* Enseñanza: una escalera, de los fundamentos al último peldaño */
const stairs = make(add => {
  for (let s = 0; s < 12; s++) for (let y = 0; y <= s; y++) for (let z = 0; z < 13; z++)
    add((s - 5.5) * 1.9, y * 1.15 - 7, z - 6, y === s && (z === 6 || s === 11) ? 1 : 0);
}, { w: 12.5, h: 10, rot: [0.42, -0.6, 0], x: 1 });

/* Tecnologías: un suelo que ondula (la altura se anima en scene.js) */
const wave = make(add => {
  for (let a = 0; a < 50; a++) for (let b = 0; b < 22; b++) add((a - 24.5) * 1.5, -11, (b - 13) * 1.5, 0);
}, { w: 0, h: 0, rot: [0.2, 0, 0], x: 0, wave: true });

/* Contacto: un sobre */
const envelope = make(add => {
  for (let c = 0; c < 36; c++) for (let r = 0; r < 24; r++) {
    const x = c - 17.5, y = r - 11.5;
    const flap = Math.abs(y - (Math.abs(x) * 0.78 - 2.6)) < 0.75;
    const edge = c === 0 || c === 35 || r === 0 || r === 23;
    add(x, y, flap ? 1.6 : edge ? 0.7 : 0, flap ? 1 : 0);
  }
}, { w: 16, h: 11, rot: [0.16, -0.5, 0.06], x: 1 });

export const build = () => [gates(-1), cinema, lots(LOTS), layers, stairs, wave, envelope];
