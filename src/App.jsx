import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import Art from './Art.jsx';
import { BEYOND, CONTACT, PATH, PROFILE, PROJECTS, ROLE, TOOLS, WORK } from './content.js';

const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mail = `mailto:${CONTACT.mail}`;
const clamp = v => Math.max(0, Math.min(1, v));
const Letters = ({ children }) => [...children].map((c, i) => <span key={i} style={{ '--i': i, '--c': i - (children.length - 1) / 2 }}>{c}</span>);

function Copy() {
  const [txt, setTxt] = useState('Copiar correo');
  const copy = async () => {
    try { await navigator.clipboard.writeText(CONTACT.mail); setTxt('Correo copiado'); } catch { setTxt(CONTACT.mail); }
    setTimeout(() => setTxt('Copiar correo'), 2500);
  };
  return <button className="btn" onClick={copy}><span aria-live="polite">{txt}</span></button>;
}

export default function App() {
  const canvas = useRef(), sun = useRef(), api = useRef();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const root = document.documentElement, sections = [...document.querySelectorAll('main>section')];
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.2 });
    document.querySelectorAll('.show').forEach(s => io.observe(s));
    const lenis = still ? null : new Lenis({ autoRaf: true, anchors: true, lerp: 0.09 });

    const words = [...document.querySelectorAll('.manifesto i')], manifesto = document.querySelector('#perfil');
    const plates = [...document.querySelectorAll('.plate')], name = document.querySelector('.cover h1');
    let raf, mx = 0, my = 0, x = 0, y = 0;
    const move = e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; } };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const h = innerHeight;
      x += (mx - x) * 0.06; y += (my - y) * 0.06;
      root.style.setProperty('--x', x.toFixed(4)); root.style.setProperty('--y', y.toFixed(4));
      name.style.setProperty('--p', clamp(scrollY / h).toFixed(3));
      const m = manifesto.getBoundingClientRect(), q = clamp((h * 0.45 - m.top) / (m.height - h * 0.75));
      words.forEach((w, i) => { w.style.opacity = 0.14 + 0.86 * clamp(q * (words.length + 3) - i); });
      // Cada proyecto se aleja cuando el siguiente se le pone delante
      plates.forEach((el, i) => {
        const next = plates[i + 1], r = el.getBoundingClientRect();
        el.style.setProperty('--away', next ? clamp(1 - (next.getBoundingClientRect().top - r.top) / h).toFixed(3) : 0);
        el.style.setProperty('--enter', clamp(r.top / h).toFixed(3));
      });
    };
    if (!still) { addEventListener('pointermove', move); loop(); }

    let dead = false;
    import('./scene.js').then(({ createScene }) => {
      if (dead) return;
      api.current = createScene(canvas.current, { sections, sun: sun.current, still });
      canvas.current.classList.add('on');
    }).catch(e => { root.classList.add('no3d'); console.warn('Sin WebGL: la página sigue funcionando sin la escena 3D.', e); });
    return () => { dead = true; cancelAnimationFrame(raf); removeEventListener('pointermove', move); io.disconnect(); lenis?.destroy(); api.current?.destroy(); };
  }, []);

  const call = b => () => api.current?.setCall(b);
  const pause = () => { api.current?.setPaused(!paused); setPaused(!paused); };

  return <>
    <a className="skip" href="#contenido">Saltar al contenido</a>
    <div className="sun" ref={sun} aria-hidden="true" />
    <canvas ref={canvas} aria-hidden="true" />

    <header>
      <a className="name" href="#inicio" aria-label="CB, César Beltrán, ir al inicio">CB</a>
      <nav aria-label="Secciones"><a href="#perfil">Perfil</a><a href="#obra">Proyectos</a><a href="#trayectoria">Trayectoria</a></nav>
      <a className="write" href={mail}>Escríbeme</a>
    </header>

    <main id="contenido">
      <section id="inicio" className="cover">
        <h1 aria-label="César Beltrán"><span aria-hidden="true"><Letters>César</Letters></span><span aria-hidden="true"><Letters>Beltrán</Letters></span></h1>
        <div className="front show">
          <p className="role">{ROLE}</p>
          <div className="cta"><a className="btn main" href={mail}>Escríbeme</a><a className="btn" href="#obra">Ver proyectos</a></div>
        </div>
      </section>

      <section id="perfil"><div className="hold">
        <h2 className="manifesto" aria-label={PROFILE.phrase}>{PROFILE.phrase.split(' ').map((w, i) => <i key={i} aria-hidden="true">{w} </i>)}</h2>
        <div className="show"><p className="lead">{PROFILE.text}</p>
          <dl className="facts">{PROFILE.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
      </div></section>

      {WORK.map(w => (
        <section key={w.id} id={w.id} className={'facet' + (w.right ? ' right' : '')}><div className="show">
          <h2>{w.title}</h2>
          <p className="lead">{w.text}</p>
          <ul className="does">{w.list.map(l => <li key={l}>{l}</li>)}</ul>
        </div></section>
      ))}

      <section id="obra" aria-label="Proyectos">
        {PROJECTS.map(w => (
          <article key={w.id} className={'plate ' + w.id}><div className="sheet">
            <h2>{w.url ? <a href={w.url}>{w.name}</a> : w.name}</h2>
            <Art id={w.id} />
            <div className="about"><p className="line">{w.line}</p>
              <dl>{w.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><small>{w.tech}</small></div>
          </div></article>
        ))}
      </section>

      <section id="trayectoria" className="facet"><div className="show">
        <h2>De alumno a tutor, en el mismo lugar.</h2>
        <ol className="path">{PATH.map(([k, v]) => <li key={k}><h3>{k}</h3><p>{v}</p></li>)}</ol>
      </div></section>

      <section id="herramientas"><div className="show">
        {TOOLS.map(t => <div key={t.title}><h2>{t.title}</h2><ul className={'words' + (t.off ? ' off' : '')}>{t.list.map(l => <li key={l}>{l}</li>)}</ul></div>)}
        <div><h2>Y cuando cierro el editor</h2><p className="lead">{BEYOND}</p></div>
      </div></section>

      <section id="contacto">
        <h2 className="show"><span>¿Hay alguien ahí?</span></h2>
        <div className="end show">
          <p className="lead">Si tienes un sistema por construir o algo que ordenar, cuéntame.</p>
          <div className="cta" onPointerEnter={call(true)} onPointerLeave={call(false)} onFocus={call(true)} onBlur={call(false)}><a className="btn main" href={mail}>Escríbeme</a><Copy /></div>
          <p className="nets"><a href={mail}>{CONTACT.mail}</a>{CONTACT.github && <a href={CONTACT.github}>GitHub</a>}{CONTACT.linkedin && <a href={CONTACT.linkedin}>LinkedIn</a>}</p>
        </div>
      </section>
    </main>
    <footer><span>César Beltrán. Huancayo, Perú.</span>{!still && <button onClick={pause}>{paused ? 'Reanudar animación' : 'Pausar animación'}</button>}</footer>
  </>;
}
