import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';

const MAIL = 'hire@cbeltran.dev';
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const GATES = ['Filtro JWT', 'Roles', 'Servicio', 'Base de datos'];
const LOTS = [20, 30, 25];

/* Título que se levanta palabra por palabra en 3D */
function Rise({ as: T = 'h2', children }) {
  return (
    <T className="rise" aria-label={children}>
      {children.split(' ').map((w, i) => <span key={i} aria-hidden="true"><i style={{ '--i': i }}>{w}</i>{' '}</span>)}
    </T>
  );
}

/* Panel 2.5D: se inclina con el puntero y sus hijos .z1/.z2 flotan a distinta altura */
function Tilt({ className = '', children }) {
  const ref = useRef();
  const move = e => {
    if (still || e.pointerType !== 'mouse') return;
    const r = ref.current.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    ref.current.style.cssText = `--rx:${(0.5 - y) * 12}deg;--ry:${(x - 0.5) * 14}deg;--mx:${x * 100}%;--my:${y * 100}%`;
  };
  return (
    <div className="scene3d" onPointerMove={move} onPointerLeave={() => { ref.current.style.cssText = ''; }}>
      <div ref={ref} className={'panel ' + className}>{children}</div>
    </div>
  );
}

const Mail = ({ children = 'Escríbeme' }) => <a className="btn main" href={`mailto:${MAIL}`}><span>{children}</span></a>;
const Tech = ({ list }) => <ul className="tech" aria-label="Tecnologías">{list.map((t, i) => <li key={t} style={{ '--i': i }}>{t}</li>)}</ul>;
const Keys = ({ list, off }) => <ul className={'keys' + (off ? ' off' : '')}>{list.map((t, i) => <li key={t} style={{ '--i': i }}><span>{t}</span></li>)}</ul>;

function Request({ onCut }) {
  const [token, setToken] = useState(true), [role, setRole] = useState(true);
  const cut = !token ? 0 : !role ? 1 : -1;
  useEffect(() => { onCut(cut); }, [cut]);
  const [code, why] = {
    '-1': ['200 OK', 'Token y rol válidos: la petición llega hasta la base de datos.'],
    0: ['401 Unauthorized', 'Sin token: se corta en el filtro JWT.'],
    1: ['403 Forbidden', 'Falta el rol: se corta antes del servicio.'],
  }[cut];
  return (
    <Tilt className="request">
      <p className="mono z1">DELETE /peliculas/42</p>
      <div className="switches z1">
        <button role="switch" aria-checked={token} onClick={() => setToken(!token)}>Enviar token</button>
        <button role="switch" aria-checked={role} onClick={() => setRole(!role)}>Rol de administrador</button>
      </div>
      <div className="result z2" role="status"><b className="mono" key={code}>{code}</b><p>{why}</p></div>
      <p className="note">Simulación en tu navegador, no una API real.</p>
    </Tilt>
  );
}

function Fifo({ onChange }) {
  const [left, setLeft] = useState(LOTS), [msg, setMsg] = useState('Primero sale lo que entró primero.');
  useEffect(() => { onChange(left); }, [left]);
  const sell = () => {
    let need = 15; const used = [];
    const next = left.map((q, i) => { const t = Math.min(q, need); need -= t; if (t) used.push(`${t} del lote ${i + 1}`); return q - t; });
    setLeft(next);
    setMsg(used.length ? `Salen ${used.join(' y ')}.` : 'No queda stock. Reinicia para volver a probar.');
  };
  return (
    <Tilt className="fifo">
      <h3 className="z1">Lotes FIFO</h3>
      <dl className="z2">{left.map((q, i) => <div key={i}><dt>Lote {i + 1}</dt><dd key={q}>{q}</dd></div>)}</dl>
      <p className="msg" role="status">{msg}</p>
      <div className="cta z1">
        <button className="btn main" onClick={sell}><span>Vender 15 sacos</span></button>
        <button className="btn" onClick={() => { setLeft(LOTS); setMsg('Primero sale lo que entró primero.'); }}><span>Reiniciar</span></button>
      </div>
      <p className="note">Explicación del concepto con datos de ejemplo. No es una captura del sistema.</p>
    </Tilt>
  );
}

function Copy() {
  const [txt, setTxt] = useState('Copiar correo');
  const copy = async () => {
    try { await navigator.clipboard.writeText(MAIL); setTxt('Correo copiado'); } catch { setTxt('Cópialo aquí abajo'); }
    setTimeout(() => setTxt('Copiar correo'), 2500);
  };
  return <button className="btn" onClick={copy}><span aria-live="polite">{txt}</span></button>;
}

export default function App() {
  const canvas = useRef(), labels = useRef([]), api = useRef(), pending = useRef({ cut: -1, lots: LOTS });
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const sections = [...document.querySelectorAll('main>section')];
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.12 });
    document.querySelectorAll('.body').forEach(s => io.observe(s));
    const lenis = still ? null : new Lenis({ autoRaf: true, anchors: true, lerp: 0.11 });

    // Cada bloque de texto entra y sale con perspectiva según el scroll
    let raf;
    const wide = matchMedia('(min-width:861px)');
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const h = innerHeight;
      sections.forEach(s => {
        const r = s.getBoundingClientRect();
        if (r.bottom < -h || r.top > 2 * h) return;
        const p = wide.matches ? (r.top + r.height / 2 - h / 2) / h : 0;
        const d = Math.sign(p) * Math.max(0, Math.abs(p) - 0.12);
        s.style.setProperty('--p', Math.max(-1, Math.min(1, d)).toFixed(3));
      });
    };
    if (!still) loop();

    let dead = false;
    import('./scene.js').then(({ createScene }) => {
      if (dead) return;
      api.current = createScene(canvas.current, { sections, labels: labels.current, still });
      if (pending.current.cut !== -1) api.current.setCut(pending.current.cut);
      if (pending.current.lots !== LOTS) api.current.setLots(pending.current.lots);
      canvas.current.classList.add('on');
    }).catch(e => { document.documentElement.classList.add('no3d'); console.warn('Sin WebGL: la página sigue funcionando sin la escena 3D.', e); });
    return () => { dead = true; cancelAnimationFrame(raf); io.disconnect(); lenis?.destroy(); api.current?.destroy(); };
  }, []);

  const onCut = n => { pending.current.cut = n; api.current?.setCut(n); };
  const onLots = l => { pending.current.lots = l; api.current?.setLots(l); };
  const pause = () => { api.current?.setPaused(!paused); setPaused(!paused); };

  return <>
    <a className="skip" href="#contenido">Saltar al contenido</a>
    <canvas ref={canvas} aria-hidden="true" />
    <div className="labels" aria-hidden="true">{GATES.map((g, i) => <span key={g} ref={el => { labels.current[i] = el; }}>{g}</span>)}</div>

    <header>
      <a className="name" href="#inicio">César Beltrán</a>
      <nav aria-label="Secciones"><a href="#proyectos">Proyectos</a><a href="#ensenanza">Enseñanza</a><a href="#tecnologias">Tecnologías</a></nav>
      <Mail />
    </header>

    <main id="contenido">
      <section id="inicio"><div className="body">
        <Rise as="h1">Construyo backends en Java y enseño a construirlos.</Rise>
        <p className="lead">Soy César Beltrán, desarrollador en Huancayo, Perú. Trabajo con Spring Boot y soy tutor de Java en CodiGo by Tecsup.</p>
        <div className="cta"><Mail /><a className="btn" href="#proyectos"><span>Ver proyectos</span></a></div>
        <Request onCut={onCut} />
      </div></section>

      <section id="proyectos" className="right"><div className="body">
        <Rise>CineHub</Rise>
        <p className="lead">Catálogo de películas con usuarios, roles y valoraciones. Cinco entidades relacionadas, filtros JWT, endpoints públicos y protegidos, y un frontend en React conectado a la API.</p>
        <Tech list={['Java', 'Spring Boot', 'Spring Security', 'PostgreSQL', 'React', 'Docker']} />
      </div></section>

      <section id="sgiv"><div className="body">
        <Rise>SGIV, inventario y ventas</Rise>
        <p className="state">En desarrollo</p>
        <p className="lead">Un negocio familiar de alimento balanceado registra hoy sus operaciones en un cuaderno. Estoy diseñando el sistema que lo reemplazará: lotes FIFO, Kardex, ventas al crédito y cierre de caja diario.</p>
        <Tech list={['Spring Boot', 'PostgreSQL', 'React']} />
        <Fifo onChange={onLots} />
      </div></section>

      <section id="tienda" className="right"><div className="body">
        <Rise>Tienda</Rise>
        <p className="lead">API REST por capas para profundizar en Spring Boot: permisos por rol, manejo global de excepciones, paginación y caché con Redis.</p>
        <Tech list={['Java 17', 'Spring Security', 'PostgreSQL', 'Redis', 'MongoDB']} />
      </div></section>

      <section id="ensenanza"><div className="body">
        <Rise>Si lo puedo explicar, lo entiendo.</Rise>
        <p className="lead">Doy tutorías individuales y grupales en CodiGo by Tecsup, desde programación orientada a objetos hasta Spring Boot avanzado. Llegué como alumno del bootcamp y un docente me recomendó como tutor.</p>
        <Tilt className="course">
          <p className="hours z2"><b>14</b> horas</p>
          <div className="z1"><h3>Productividad Exponencial con IA</h3>
          <p>También dicto este taller virtual. Preparo las sesiones, las guías y las demostraciones.</p></div>
        </Tilt>
      </div></section>

      <section id="tecnologias" className="full"><div className="body">
        <Rise>Con qué trabajo</Rise>
        <div className="cols">
          <div><h3>Lo he usado en proyectos</h3><Keys list={['Java 17', 'Spring Boot', 'Spring Security', 'JWT', 'JPA/Hibernate', 'MapStruct', 'PostgreSQL', 'Redis', 'MongoDB', 'React', 'Tailwind CSS', 'Docker', 'Docker Compose', 'Maven']} /></div>
          <div><h3>Lo estoy aprendiendo</h3><Keys off list={['Microservicios con Eureka y API Gateway', 'CQRS', 'RAG y agentes de IA']} /></div>
        </div>
      </div></section>

      <section id="contacto"><div className="body">
        <Rise>¿Buscas a alguien para tu backend?</Rise>
        <p className="lead">Cuéntame qué estás construyendo.</p>
        <div className="cta"><Mail /><Copy /></div>
        <a className="mail" href={`mailto:${MAIL}`}>{MAIL}</a>
      </div></section>
    </main>
    <footer><span>César Beltrán. Huancayo, Perú.</span>{!still && <button onClick={pause}>{paused ? 'Reanudar animación' : 'Pausar animación'}</button>}</footer>
  </>;
}
