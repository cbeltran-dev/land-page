// Las mismas N hojas forman una figura por sección.
// Cada función escribe la posición (p), el giro (q) y el tamaño de la hoja i en el instante t.
import { Euler, Quaternion } from 'three';

export const N = 72;
export const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, PI, tanh, exp } = Math, TAU = PI * 2;
const e = new Euler(), flat = new Quaternion().setFromEuler(new Euler(-PI / 2, 0, 0));
const upright = (q, x, y, z, order = 'YXZ') => q.setFromEuler(e.set(x, y, z, order));
const lying = (q, x, y, z) => q.setFromEuler(e.set(x, y, z, 'YXZ')).multiply(flat);

export const FIGURES = [
  // Portada: columna de hojas en espiral
  (i, t, p, q) => { const u = i / (N - 1); p.set(0, (u - 0.5) * 3.7, 0); lying(q, 0, u * PI * 1.35 + t * 0.12 + sin(t * 0.5 + u * 5) * 0.09, 0); return 0.92 + 0.16 * cos(u * TAU); },
  // Perfil: un cuaderno del que se levantan las últimas hojas
  (i, t, p, q) => {
    const u = i / (N - 1), up = Math.max(0, u - 0.66) / 0.34, a = up * up;
    p.set(a * 0.5, -1.15 + i * 0.026 + a * 2.1 + sin(t * 0.8 + i) * 0.02 * up, 0);
    lying(q, sin(t * 0.6 + i * 0.5) * 0.1 * up, (rnd(i) - 0.5) * 0.07 + a * 1.1, a * 0.35 + sin(t * 0.7 + i * 0.4) * 0.08 * up); return 1.12;
  },
  // Sistemas: un archivo que alguien está revisando
  (i, t, p, q) => { const z = (i / (N - 1) - 0.5) * 4.8, c = sin(t * 0.32) * 1.7, lean = tanh((z - c) / 0.16); p.set(0, 0.04 * exp(-(((z - c) / 0.3) ** 2)) * 6, z + lean * 0.3); upright(q, lean * 0.36, 0, 0); return 0.86; },
  // Enseñanza: escalera de caracol
  (i, t, p, q) => { const u = i / (N - 1), a = u * TAU * 2.1 + t * 0.1; p.set(cos(a) * 1.05, (u - 0.5) * 3.9, -sin(a) * 1.05); lying(q, 0, a + PI / 2, 0); return 0.5; },
  // IA: un libro abierto en todas las direcciones
  (i, t, p, q) => { const a = i / N * TAU + t * 0.1, s = 1 + 0.13 * sin(a * 3 - t * 1.4), r = 0.86 * s; p.set(cos(a) * r, sin(a * 2 + t * 0.7) * 0.12, -sin(a) * r); upright(q, 0, a, 0); return s; },
  // Proyectos: hojas sueltas al fondo
  (i, t, p, q) => { const a = rnd(i) * TAU, r = 2.2 + rnd(i, 1) * 3; p.set(cos(a) * r, (rnd(i, 2) - 0.5) * 5 + sin(t * 0.4 + i) * 0.1, -1.5 - rnd(i, 3) * 4); upright(q, rnd(i, 4) * 6 + t * 0.1, rnd(i, 5) * 6 + t * 0.13, 0); return 0.36; },
  // Trayectoria: un camino que sube
  (i, t, p, q) => { const u = i / (N - 1); p.set(sin(u * 5.6 + 0.4) * 1.25, -1.5 + u * 3 + sin(t * 1.1 - i * 0.3) * 0.035, 2.4 - u * 6.5); lying(q, 0, cos(u * 5.6 + 0.4) * -0.75, 0); return 0.46; },
  // Herramientas: un muro que se da vuelta por olas
  (i, t, p, q) => { const c = i % 9, r = Math.floor(i / 9), w = sin(t * 0.55 - c * 0.35 - r * 0.22); p.set((c - 4) * 0.46, (r - 3.5) * 0.53, 0); upright(q, 0, tanh(w * 3.2) * PI / 2 + PI / 2, 0); return 0.25; },
  // Contacto: una puerta
  (i, t, p, q) => {
    if (i === 0) { p.set(0, -0.12, 0); upright(q, 0, sin(t * 0.35) * 0.16, 0); return 0.96; }
    const ring = i < 14 ? 0 : i < 37 ? 1 : 2, n = [13, 23, 35][ring], k = [1, 14, 37][ring], a = (i - k) / n * TAU + (ring % 2 ? -1 : 1) * t * 0.05, r = 1 + ring * 0.72;
    p.set(cos(a) * r, -1.12 + sin(t * 0.9 - ring) * 0.03, -sin(a) * r); lying(q, 0, a + PI / 2, 0); return 0.31;
  },
];
