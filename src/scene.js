import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { N, U, GATE_X, build, gates, lots, rnd } from './shapes.js';

const ACCENT = new THREE.Color('#ff5a1f');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,235,220,1)'); r.addColorStop(0.18, 'rgba(255,120,50,.75)');
  r.addColorStop(0.5, 'rgba(255,80,20,.16)'); r.addColorStop(1, 'rgba(255,80,20,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createScene(canvas, { sections, labels, still }) {
  const phone = matchMedia('(max-width:860px)');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !phone.matches;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;
  pm.dispose();
  scene.fog = new THREE.Fog('#08080a', 30, 56);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 100);
  camera.position.z = 32;

  const key = new THREE.DirectionalLight('#dfe8ff', 3.2);
  key.position.set(7, 14, 12); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 1, far: 50 });
  const rim = new THREE.DirectionalLight('#ff6a30', 3.4); rim.position.set(-12, 3, -7);
  const cool = new THREE.DirectionalLight('#4d79c9', 1.8); cool.position.set(12, -4, -8);
  scene.add(key, rim, cool);

  const group = new THREE.Group(); scene.add(group);
  const geo = new RoundedBoxGeometry(U * 0.93, U * 0.93, U * 0.93, 1, U * 0.1);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.36, metalness: 0.35 });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  mesh.setColorAt(0, ACCENT);
  group.add(mesh);

  // El paquete que recorre la cadena
  const glowMat = new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  const glow = new THREE.Sprite(glowMat);
  const beamMat = new THREE.MeshBasicMaterial({ color: '#ff6a2a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(1, 0.07, 0.07), beamMat);
  const lamp = new THREE.PointLight('#ff6a2a', 0, 9, 1.6);
  group.add(glow, beam, lamp);

  const shapes = build();
  const targets = shapes.map(s => s);        // hacia dónde se mueve cada figura
  const live = shapes.map(s => ({ pos: s.pos.slice(), scale: s.scale.slice(), hot: s.hot.slice() }));
  const dirty = shapes.map(() => 0);
  const seeds = Array.from({ length: N }, (_, i) => ({
    d: rnd(i, 5), tone: 0.035 + rnd(i, 6) * 0.05 + (rnd(i, 7) > 0.94 ? 0.22 : 0),
    off: [rnd(i, 8) - 0.5, rnd(i, 9) - 0.5, rnd(i, 10) - 0.5],
    axis: new THREE.Vector3(rnd(i, 11) - 0.5, rnd(i, 12) - 0.5, rnd(i, 13) - 0.5).normalize(),
  }));

  let W = 1, H = 1, vw = 1, vh = 1, marks = [];
  function measure() {
    W = innerWidth; H = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone.matches ? 1.5 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    vh = 2 * 32 * Math.tan(THREE.MathUtils.degToRad(15)); vw = vh * camera.aspect;
    marks = sections.map(el => { const r = el.getBoundingClientRect(); return { c: r.top + scrollY + r.height / 2, h: r.height }; });
  }
  measure();
  addEventListener('resize', measure);
  const ro = new ResizeObserver(measure); ro.observe(document.body);

  // Posición continua en la secuencia: 0 = portada, 1 = CineHub...
  function progress() {
    const c = scrollY + H / 2;
    for (let i = 0; i < marks.length - 1; i++) {
      const a = marks[i].c + marks[i].h * 0.22, b = marks[i + 1].c - marks[i + 1].h * 0.22;
      if (c < a) return i;
      if (c < b) return i + (c - a) / (b - a);
    }
    return marks.length - 1;
  }
  function placement(s) {
    if (s.wave) return phone.matches ? [0, -1, 0, 1] : [0, 0, 0, 1];
    return phone.matches
      ? [0, vh * 0.2, 0, Math.min(vw * 0.94 / s.w, vh * 0.36 / s.h)]
      : [s.x * vw * 0.235, 0, 0, Math.min(vw * 0.5 / s.w, vh * 0.74 / s.h)];
  }

  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = e => { mouse.x = e.clientX / W - 0.5; mouse.y = e.clientY / H - 0.5; };
  if (!still) addEventListener('pointermove', onMove);

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), col = new THREE.Color(), v = new THREE.Vector3();
  let cut = -1, paused = false, clock = 0, last = performance.now(), intro = still ? 1 : 0, S = progress(), raf, cycle = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const run = !paused && !still;
    if (run) clock += dt;
    intro = Math.min(1, intro + dt / 2.2);
    const goal = progress();
    S = still ? Math.round(goal) : mix(S, goal, 1 - Math.exp(-dt * 7));
    const i0 = clamp(Math.floor(S), 0, shapes.length - 1), i1 = Math.min(i0 + 1, shapes.length - 1), f = S - i0;

    // Puertas que se cierran y sacos que salen
    for (const k of [i0, i1]) if (dirty[k] > 0) {
      const a = still ? 1 : 1 - Math.exp(-dt * 7), L = live[k], T = targets[k];
      for (const key of ['pos', 'scale', 'hot']) for (let j = 0; j < L[key].length; j++) L[key][j] += (T[key][j] - L[key][j]) * a;
      dirty[k] -= still ? 9 : dt;
    }

    const A = live[i0], B = live[i1], sa = shapes[i0], sb = shapes[i1], g = ease(f);
    const pa = placement(sa), pb = placement(sb);
    // Se desplaza el encuadre y no el grupo: así la figura no se deforma hacia los bordes
    camera.setViewOffset(W, H, -mix(pa[0], pb[0], g) / vw * W, mix(pa[1], pb[1], g) / vh * H, W, H);
    group.scale.setScalar(mix(pa[3], pb[3], g));
    mouse.sx += (mouse.x - mouse.sx) * 0.06; mouse.sy += (mouse.y - mouse.sy) * 0.06;
    const sway = Math.sin(clock * 0.45) * 0.07;
    group.rotation.set(
      mix(sa.rot[0], sb.rot[0], g) + mouse.sy * 0.22,
      mix(sa.rot[1], sb.rot[1], g) + mouse.sx * 0.4 + sway * (sa.wave ? 0.2 : 1),
      mix(sa.rot[2], sb.rot[2], g));

    // Paquete: avanza hasta el final o choca con la puerta cerrada
    const hero = clamp(1 - S * 2.5) * clamp(intro * 3 - 2);
    const from = -34 * U, to = cut < 0 ? 34 * U : (GATE_X[cut] - 1) * U;
    if (run) cycle += dt * (14 / (to - from)); 
    if (cycle > 1.45) cycle = 0;
    const c = still ? 1 : Math.min(cycle, 1), after = clamp((cycle - 1) / 0.45), px = mix(from, to, c);
    glow.position.set(px, 0, 0); lamp.position.set(px, 0, 0);
    glow.scale.setScalar((cut < 0 ? 2.6 : 2.6 + after * 5)); glowMat.opacity = hero * (1 - after);
    lamp.intensity = hero * (1 - after) * 45;
    beam.scale.x = Math.max(px - from, 0.001); beam.position.x = (from + px) / 2; beamMat.opacity = hero * 0.75 * (1 - after);

    for (let i = 0; i < N; i++) {
      const sd = seeds[i], j = i * 3;
      const t = ease(clamp(f * 1.6 - sd.d * 0.6)), arc = Math.sin(t * Math.PI);
      let ay = A.pos[j + 1], by = B.pos[j + 1], heat = mix(A.hot[i], B.hot[i], t);
      if (sa.wave) { const h = Math.sin(A.pos[j] * 0.45 + clock * 1.1) + Math.cos(A.pos[j + 2] * 0.6 + clock * 0.8); ay += h * 0.75; heat += clamp(h - 1.25) * 1.3 * (1 - t); }
      if (sb.wave && i1 !== i0) { const h = Math.sin(B.pos[j] * 0.45 + clock * 1.1) + Math.cos(B.pos[j + 2] * 0.6 + clock * 0.8); by += h * 0.75; heat += clamp(h - 1.25) * 1.3 * t; }
      p3.set(mix(A.pos[j], B.pos[j], t) + sd.off[0] * arc * 9, mix(ay, by, t) + sd.off[1] * arc * 9, mix(A.pos[j + 2], B.pos[j + 2], t) + sd.off[2] * arc * 9);
      let turn = t * Math.PI * 2;
      if (intro < 1) {
        const e = 1 - Math.pow(1 - clamp(intro * 1.7 - sd.d * 0.7), 3);
        p3.x += sd.off[0] * 46 * (1 - e); p3.y += (sd.off[1] * 34 - 6) * (1 - e); p3.z += sd.off[2] * 34 * (1 - e);
        turn += (1 - e) * 7;
      }
      q.setFromAxisAngle(sd.axis, turn);
      const s = mix(A.scale[i], B.scale[i], t);
      m4.compose(p3, q, s3.setScalar(Math.max(s, 0.0001)));
      mesh.setMatrixAt(i, m4);
      // La compuerta se enciende cuando pasa el paquete
      if (hero > 0) { const d = (A.pos[j] - px) / 1.3; heat += Math.exp(-d * d) * 0.55 * hero * (1 - after) * (s > 0.7 ? 1 : 0); }
      heat = clamp(heat, 0, 1.2);
      const k = sd.tone;
      col.setRGB(mix(k, ACCENT.r * 1.5, heat), mix(k * 1.02, ACCENT.g * 1.5, heat), mix(k * 1.12, ACCENT.b * 1.5, heat));
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;

    group.updateMatrixWorld();
    labels.forEach((el, i) => {
      if (!el) return;
      v.set(GATE_X[i] * U, 3.35, 0).applyMatrix4(group.matrixWorld).project(camera);
      el.style.transform = `translate(${(v.x * 0.5 + 0.5) * W}px,${(-v.y * 0.5 + 0.5) * H}px) translate(-50%,-100%)`;
      el.style.opacity = hero;
    });
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  return {
    setCut(n) { cut = n; cycle = 0; targets[0] = gates(n); dirty[0] = 2; },
    setLots(left) { targets[2] = lots(left); dirty[2] = 2; },
    setPaused(b) { paused = b; },
    destroy() {
      cancelAnimationFrame(raf); removeEventListener('resize', measure); removeEventListener('pointermove', onMove); ro.disconnect();
      geo.dispose(); mat.dispose(); renderer.dispose();
    },
  };
}
