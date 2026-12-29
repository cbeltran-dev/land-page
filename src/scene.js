import * as THREE from 'three';
import { N, FIGURES, rnd } from './sheets.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * t * (t * (t * 6 - 15) + 10);
const { sin, cos, exp, PI } = Math;
const BONE = new THREE.Color('#d9d0c1'), HOT = new THREE.Color('#ff4f14');

/* Un encuadre por sección. sx: desplazamiento en pantalla · sun: [x, y, tamaño, opacidad, eclipse] */
const VIEW = [
  { yaw: 0.35, pitch: 0.2, dist: 10.2, fy: -0.12, sx: 0.3, sun: [0.8, 0.5, 0.66, 1, 0] },
  { yaw: -0.55, pitch: 0.42, dist: 11.2, fy: 0.05, sx: 0.26, sun: [0.75, 0.42, 0.5, 0.75, 0.25] },
  { yaw: -0.8, pitch: 0.4, dist: 12.2, fy: 0, sx: 0.25, sun: [0.93, 0.32, 0.46, 0.45, 0.9] },
  { yaw: 0.4, pitch: 0.3, dist: 9, fy: 0, sx: -0.24, sun: [0.24, 0.5, 0.6, 0.85, 0.1] },
  { yaw: 0, pitch: 0.55, dist: 8.2, fy: 0, sx: 0.23, sun: [0.74, 0.5, 0.74, 0.5, 0.9] },
  { yaw: 0, pitch: 0, dist: 9, fy: 0, sx: 0, sun: [0.5, 0.5, 0.3, 0.2, 1] },
  { yaw: 0.25, pitch: 0.36, dist: 9.4, fy: 0, sx: 0.25, sun: [0.8, 0.26, 0.34, 1, 0] },
  { yaw: -0.5, pitch: 0.06, dist: 11, fy: 0, sx: 0.27, sun: [0.8, 0.5, 0.62, 0.45, 0.7] },
  { yaw: 0, pitch: 0.2, dist: 12, fy: -0.86, sx: 0, sun: [0.5, 0.34, 0.54, 1, 0] },
];
const KEYS = ['yaw', 'pitch', 'dist', 'fy', 'sx'];

function sheet(w, h, r, d) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -d / 2);
  return g;
}

export function createScene(canvas, { sections, sun, still }) {
  const phone = matchMedia('(max-width:860px)');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  const key = new THREE.DirectionalLight('#fff3e2', 3); key.position.set(-5, 6, 5); key.castShadow = true;
  key.shadow.mapSize.setScalar(phone.matches ? 1024 : 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.015;
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 0.5, far: 20 });
  const rim = new THREE.DirectionalLight('#ff5a1f', 4); rim.position.set(4, 1, -5);
  scene.add(key, rim, new THREE.HemisphereLight('#8f9bb0', '#5a1e0a', 0.55));

  const group = new THREE.Group(); scene.add(group);
  const geo = sheet(1.45, 2, 0.05, 0.022), mat = new THREE.MeshStandardMaterial({ roughness: 0.82 });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; group.add(mesh);
  const tones = Array.from({ length: N }, (_, i) => (i % 9 === 4 ? HOT.clone() : BONE.clone().multiplyScalar(0.72 + rnd(i, 9) * 0.28)));
  const seeds = Array.from({ length: N }, (_, i) => ({ d: rnd(i, 5) * 0.6 + i / N * 0.4, out: [rnd(i, 6) - 0.5, rnd(i, 7) - 0.5, rnd(i, 8) - 0.2] }));

  let W = 1, H = 1, marks = [];
  function measure() {
    W = innerWidth; H = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone.matches ? 1.75 : 2));
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    marks = sections.map(el => { const r = el.getBoundingClientRect(); return { c: r.top + scrollY + r.height / 2, h: r.height }; });
  }
  measure(); addEventListener('resize', measure);
  const ro = new ResizeObserver(measure); ro.observe(document.body);

  // En secciones altas la figura se mantiene hasta que queda media pantalla por recorrer
  function progress() {
    const c = scrollY + H / 2, hold = m => Math.max(m.h * 0.16, m.h / 2 - H * 0.34);
    for (let i = 0; i < marks.length - 1; i++) {
      const a = marks[i].c + hold(marks[i]), b = marks[i + 1].c - hold(marks[i + 1]);
      if (c < a) return i;
      if (c < b) return i + (c - a) / (b - a);
    }
    return marks.length - 1;
  }

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  let clock = 0, tap = -9;
  const onMove = ev => { if (ev.pointerType === 'mouse') { mouse.x = ev.clientX / W - 0.5; mouse.y = ev.clientY / H - 0.5; } };
  const onTap = () => { tap = clock; };
  if (!still) { addEventListener('pointermove', onMove); addEventListener('pointerdown', onTap); }

  const v = {}, a = new THREE.Vector3(), b = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), s3 = new THREE.Vector3(), m4 = new THREE.Matrix4(), col = new THREE.Color();
  let S = progress(), last = performance.now(), raf, paused = false, intro = still ? 1 : 0, call = 0, called = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!paused && !still) clock += dt;
    intro = Math.min(1, intro + dt / 2.2);
    const goal = progress(); S = still ? Math.round(goal) : mix(S, goal, 1 - exp(-dt * 5.5));
    const i0 = clamp(Math.floor(S + 1e-4), 0, VIEW.length - 1), i1 = Math.min(i0 + 1, VIEW.length - 1), f = clamp(S - i0), g = ease(f), small = phone.matches;
    for (const k of KEYS) v[k] = mix(VIEW[i0][k], VIEW[i1][k], g);
    const sn = VIEW[i0].sun.map((n, k) => mix(n, VIEW[i1].sun[k], g));
    called = mix(called, call, still ? 1 : 1 - exp(-dt * 5));
    mouse.sx += (mouse.x - mouse.sx) * 0.05; mouse.sy += (mouse.y - mouse.sy) * 0.05;

    // En la portada la figura se ajusta al hueco que deja el nombre
    const cover = clamp(1 - S), fit = Math.max(1, H / W / 0.58) - 1;
    const dist = v.dist * (small ? 1.75 + 0.45 * cover : 1 + fit * cover), pitch = v.pitch + mouse.sy * 0.3;
    camera.position.set(0, v.fy + sin(pitch) * dist, cos(pitch) * dist); camera.lookAt(0, v.fy, 0);
    camera.setViewOffset(W, H, small ? 0 : -v.sx * W, small ? H * mix(0.19, -0.035, cover) : 0, W, H);
    group.rotation.y = v.yaw + mouse.sx * 0.7;

    const since = clock - tap;
    for (let i = 0; i < N; i++) {
      const sd = seeds[i], t = ease(clamp(f * 1.6 - sd.d * 0.6)), arc = sin(t * PI);
      let s = FIGURES[i0](i, clock, a, qa);
      if (t > 0 && i1 !== i0) { const s1 = FIGURES[i1](i, clock, b, qb); a.lerp(b, t); qa.slerp(qb, t); s = mix(s, s1, t); }
      a.x += sd.out[0] * arc * 3; a.y += sd.out[1] * arc * 2.4; a.z += sd.out[2] * arc * 2.6;
      if (since < 3) { const k = exp(-(((a.length() - since * 1.7) / 0.35) ** 2)) * 0.22 * (1 - since / 3); a.multiplyScalar(1 + k); }
      if (intro < 1) { const e = 1 - Math.pow(1 - clamp(intro * 1.8 - i / N * 0.8), 4); a.y -= (1 - e) * 4.5; s *= e; }
      mesh.setMatrixAt(i, m4.compose(a, qa, s3.setScalar(Math.max(s, 0.0001))));
      col.copy(tones[i]); if (i === 0) col.lerp(HOT, called);
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    rim.intensity = 1.4 + 3.2 * sn[3];

    // El sol vive en CSS, detrás del nombre
    const st = sun.style, d = Math.min(W, H * 1.25);
    st.setProperty('--sx', `${(small ? 0.5 : sn[0]) * W - mouse.sx * 30}px`);
    st.setProperty('--sy', `${(small ? mix(0.31, 0.535, cover) : sn[1]) * H - mouse.sy * 20}px`);
    st.setProperty('--sd', `${sn[2] * d * (1 + called * 0.07) * ease(clamp(intro * 1.5)) * (small ? mix(1.3, 1.1, cover) : 1 / (1 + fit * cover))}px`);
    st.setProperty('--so', sn[3]); st.setProperty('--se', sn[4]);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  return {
    setCall(on) { call = on ? 1 : 0; },
    setPaused(on) { paused = on; },
    destroy() {
      cancelAnimationFrame(raf); removeEventListener('resize', measure); removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onTap); ro.disconnect();
      geo.dispose(); mat.dispose(); renderer.dispose();
    },
  };
}
