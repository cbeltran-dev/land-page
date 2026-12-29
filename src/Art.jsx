/* Ilustraciones 2.5D de cada proyecto, hechas con planos en CSS 3D. */
const POSTERS = [
  <><circle cx="60" cy="70" r="34" fill="#ff5a1f" /><path d="M0 104h120v76H0z" fill="#060607" /><path d="M0 116h120M0 128h120M0 144h120M0 164h120" stroke="#ff5a1f" strokeWidth="2" /></>,
  <>{[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={8 + i * 9} y={14 + i * 13} width={104 - i * 18} height={152 - i * 26} fill="none" stroke="#060607" strokeWidth="3" />)}</>,
  <><path d="M60 24c44 0 60 66 60 66s-16 66-60 66S0 90 0 90s16-66 60-66z" fill="#e8e1d5" transform="matrix(.84 0 0 .6 9.6 36)" /><circle cx="60" cy="90" r="25" fill="#060607" /><circle cx="60" cy="90" r="9" fill="#ff5a1f" /></>,
  <>{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M8 ${30 + i * 10}q26 ${-26 + i * 3} 52 0t52 0`} fill="none" stroke="#e8e1d5" strokeWidth="2" />)}</>,
  <><path d="M60 20L104 160H16z" fill="#060607" /><circle cx="60" cy="112" r="10" fill="#e8e1d5" /></>,
];
const TONES = ['#1b1a1a', '#d8d1c4', '#2a100a', '#141415', '#ff5a1f'];

export default function Art({ id }) {
  if (id === 'cinehub') return <div className="art posters" aria-hidden="true">{POSTERS.map((p, i) => (
    <svg key={i} viewBox="0 0 120 180" style={{ '--k': i - 2, background: TONES[i] }}>{p}</svg>))}</div>;
  if (id === 'sgiv') return <div className="art iso notebook" aria-hidden="true"><div>
    <span className="page">{Array.from({ length: 7 }, (_, i) => <svg key={i} viewBox="0 0 200 20" preserveAspectRatio="none"><path d={`M4 12q8-${8 + i % 3 * 3} 14 0t14 0 12-2 ${16 + i * 2} 1 14-4 18 0 ${10 + i % 2 * 12} 2 22-1`} /></svg>)}</span>
    {[62, 88, 45, 74, 96, 54, 80].map((w, i) => <i key={i} style={{ '--i': i, '--w': w + '%' }} />)}
  </div></div>;
  return <div className="art iso layers" aria-hidden="true"><div>{[0, 1, 2, 3].map(i => <span key={i} style={{ '--i': i }} />)}<b /></div></div>;
}
