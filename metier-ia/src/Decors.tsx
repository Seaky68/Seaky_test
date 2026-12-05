import React from 'react';
import { random } from 'remotion';
import { C, H, SOL_Y, W, POLICE_TITRE } from './theme';

const T = C.trait;
type P = { f: number; nuit?: boolean; tableau?: string };


// ---------- Accessoires de détail ----------
const Horloge: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={58} fill="#fffdf6" stroke={T} strokeWidth={6} />
    <circle r={46} fill="none" stroke="#e8e0cc" strokeWidth={3} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} y1={-44} x2={0} y2={-36} stroke={T} strokeWidth={i % 3 ? 2 : 4} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-24} stroke={T} strokeWidth={6} strokeLinecap="round" transform={`rotate(${f * 0.5 + 60})`} />
    <line x1={0} y1={0} x2={0} y2={-36} stroke={T} strokeWidth={4} strokeLinecap="round" transform={`rotate(${f * 6})`} />
    <circle r={5} fill={C.rouge} />
  </g>
);

const Etagere: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const cols = ['#e5383b', '#2b47c9', '#2a9d8f', '#f4b400', '#8e5bd0', '#f28482', '#4c9a5a'];
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 1].map((r) => (
        <g key={r}>
          {Array.from({ length: 8 }).map((_, i) => {
            const h = 70 + ((i * 37 + r * 11) % 30);
            const pench = i === 6 && r === 0;
            return <rect key={i} x={10 + i * 30} y={r * 120 + 100 - h} width={24} height={h} rx={3} fill={cols[(i + r * 3) % cols.length]} stroke={T} strokeWidth={2.5}
              transform={pench ? `rotate(14 ${34 + i * 30} ${r * 120 + 100})` : undefined} />;
          })}
          <rect x={0} y={r * 120 + 100} width={270} height={14} fill={C.boisFonce} stroke={T} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};

const Tasse: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1].map((i) => (
      <path key={i} d={`M ${-6 + i * 12} -40 q 8 -12 0 -24 q -8 -12 0 -24`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round"
        opacity={0.35 + 0.35 * Math.sin(f / 8 + i * 2)} transform={`translate(0 ${-((f / 2 + i * 10) % 14)})`} />
    ))}
    <path d="M -18 -34 L 18 -34 L 14 0 L -14 0 Z" fill="#fff" stroke={T} strokeWidth={3} />
    <path d="M 17 -26 q 14 2 10 14 q -3 8 -13 6" fill="none" stroke={T} strokeWidth={3} />
    <rect x={-16} y={-24} width={32} height={8} fill={C.rouge} opacity={0.8} />
  </g>
);

const LampeBureau: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -60 0 L 60 0 L 0 260 Z" fill="#fff6c8" opacity={0.18} transform="translate(0 -150)" />
    <ellipse cx={0} cy={0} rx={30} ry={8} fill="#4a4f5a" stroke={T} strokeWidth={3} />
    <line x1={0} y1={0} x2={-20} y2={-90} stroke="#4a4f5a" strokeWidth={8} strokeLinecap="round" />
    <line x1={-20} y1={-90} x2={20} y2={-150} stroke="#4a4f5a" strokeWidth={8} strokeLinecap="round" />
    <path d="M 0 -170 L 50 -150 L 30 -120 Z" fill={C.or} stroke={T} strokeWidth={3} />
  </g>
);

const Rayons: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <path d={`M ${x} ${y} L ${x + w} ${y} L ${x + w - 260} ${SOL_Y + 260} L ${x - 380} ${SOL_Y + 260} Z`} fill="url(#rayon)" opacity={0.9}>
    <title>{h}</title>
  </path>
);

const Poster: React.FC<{ x: number; y: number; texte: string; couleur: string; rot?: number }> = ({ x, y, texte, couleur, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-70} y={-95} width={140} height={190} fill={couleur} stroke={T} strokeWidth={4} />
    <circle cx={0} cy={-20} r={38} fill="rgba(255,255,255,0.85)" />
    <path d="M -22 -14 L -6 4 L 26 -36" stroke={couleur} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <text x={0} y={60} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={30} fill="#fff">{texte}</text>
    <circle cx={0} cy={-88} r={6} fill={C.rouge} stroke={T} strokeWidth={2} />
  </g>
);

const Tapis: React.FC<{ x: number; y: number; w: number; couleur: string }> = ({ x, y, w, couleur }) => (
  <g>
    <ellipse cx={x} cy={y} rx={w / 2} ry={70} fill={couleur} stroke={T} strokeWidth={3} />
    <ellipse cx={x} cy={y} rx={w / 2 - 30} ry={48} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={5} strokeDasharray="18 12" />
  </g>
);

const Arbre: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-200} width={28} height={200} fill="#8a5a3b" stroke={T} strokeWidth={3} />
    <g transform={`rotate(${Math.sin(f / 25) * 1.5} 0 -200)`}>
      <circle cx={-60} cy={-250} r={70} fill="#5aa469" stroke={T} strokeWidth={3} />
      <circle cx={55} cy={-260} r={75} fill="#5aa469" stroke={T} strokeWidth={3} />
      <circle cx={0} cy={-320} r={85} fill="#66b876" stroke={T} strokeWidth={3} />
      <circle cx={-25} cy={-345} r={22} fill="rgba(255,255,255,0.22)" />
    </g>
    <rect x={-44} y={-6} width={88} height={12} rx={4} fill="#9b8f7a" stroke={T} strokeWidth={2} />
  </g>
);

const Lampadaire: React.FC<{ x: number; nuit?: boolean }> = ({ x, nuit }) => (
  <g>
    {nuit && <circle cx={x + 50} cy={SOL_Y - 430} r={170} fill="url(#lueur)" />}
    <rect x={x - 8} y={SOL_Y - 440} width={16} height={460} fill="#3d4352" stroke={T} strokeWidth={3} />
    <path d={`M ${x} ${SOL_Y - 440} Q ${x} ${SOL_Y - 480} ${x + 50} ${SOL_Y - 470}`} stroke="#3d4352" strokeWidth={10} fill="none" />
    <path d={`M ${x + 25} ${SOL_Y - 470} L ${x + 75} ${SOL_Y - 470} L ${x + 65} ${SOL_Y - 440} L ${x + 35} ${SOL_Y - 440} Z`} fill={nuit ? '#ffe28a' : '#e8e8e0'} stroke={T} strokeWidth={3} />
  </g>
);

const Oiseaux: React.FC<{ f: number }> = ({ f }) => (
  <g stroke={T} strokeWidth={4} fill="none" strokeLinecap="round">
    {[0, 1, 2].map((i) => {
      const x = ((f * (2.2 + i * 0.4) + i * 260) % 1400) - 150;
      const y = 420 + i * 50 + Math.sin(f / 10 + i) * 12;
      const b = 8 * Math.sin(f / 3 + i);
      return <path key={i} d={`M ${x - 16} ${y - b} Q ${x - 8} ${y - 8} ${x} ${y} Q ${x + 8} ${y - 8} ${x + 16} ${y - b}`} />;
    })}
  </g>
);

const Boutiques: React.FC<{ nuit?: boolean }> = ({ nuit }) => {
  const c = [C.rouge, C.vert, C.bleu, C.or];
  return (
    <g>
      {[20, 290, 540, 820].map((x, i) => (
        <g key={i}>
          <rect x={x} y={SOL_Y - 190} width={220} height={190} fill={nuit ? '#3a3f66' : '#f4ecdc'} stroke={T} strokeWidth={3} />
          <rect x={x + 18} y={SOL_Y - 140} width={120} height={120} fill={nuit ? '#ffd76a' : '#bfe3f7'} stroke={T} strokeWidth={3} />
          <rect x={x + 150} y={SOL_Y - 140} width={52} height={140} fill={C.boisFonce} stroke={T} strokeWidth={3} />
          {Array.from({ length: 6 }).map((_, k) => (
            <path key={k} d={`M ${x + k * 37} ${SOL_Y - 200} L ${x + (k + 1) * 37} ${SOL_Y - 200} L ${x + (k + 1) * 37} ${SOL_Y - 170} Q ${x + k * 37 + 18} ${SOL_Y - 155} ${x + k * 37} ${SOL_Y - 170} Z`}
              fill={k % 2 ? '#fff' : c[i]} stroke={T} strokeWidth={2.5} />
          ))}
        </g>
      ))}
    </g>
  );
};

const VilleLointaine: React.FC<{ nuit?: boolean }> = ({ nuit }) => (
  <g fill={nuit ? '#2f3460' : '#b9d6e8'} opacity={0.9}>
    {[[0, 240, 120], [110, 320, 90], [190, 200, 140], [320, 380, 100], [410, 260, 130], [540, 340, 110], [640, 220, 150], [780, 300, 120], [890, 380, 100], [980, 250, 120]].map(([x, h, w], i) => (
      <rect key={i} x={x} y={SOL_Y - 640 - h * 0.6} width={w} height={h} />
    ))}
  </g>
);

const Soleil: React.FC<{ f: number }> = ({ f }) => (
  <g transform="translate(860 300)">
    <circle r={140 + 6 * Math.sin(f / 20)} fill="#fff3c4" opacity={0.45} />
    <circle r={70} fill="#ffe08a" />
  </g>
);

const Ciel: React.FC<P> = ({ f, nuit }) => (
  <g>
    <defs>
      <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={nuit ? '#141733' : C.ciel1} />
        <stop offset="1" stopColor={nuit ? '#2b2f5c' : C.ciel2} />
      </linearGradient>
    </defs>
    <rect width={W} height={SOL_Y} fill="url(#ciel)" />
    {nuit
      ? Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={random(`e${i}`) * W} cy={random(`f${i}`) * 700} r={2 + random(`g${i}`) * 2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />)
      : [[160, 330, 1], [760, 220, 1.2], [560, 520, 0.8]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${((x + f * (0.4 + i * 0.15)) % (W + 300)) - 150} ${y}) scale(${s})`}>
          <ellipse cx={0} cy={20} rx={95} ry={38} fill="#fff" /><circle cx={-35} cy={0} r={42} fill="#fff" /><circle cx={25} cy={-12} r={52} fill="#fff" />
        </g>
      ))}
  </g>
);

const Fenetres: React.FC<{ x: number; y: number; cols: number; rows: number; nuit?: boolean; seed: string }> = ({ x, y, cols, rows, nuit, seed }) => (
  <g>
    {Array.from({ length: cols * rows }).map((_, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const allume = nuit && random(`${seed}${i}`) > 0.45;
      return (
        <g key={i}>
          <rect x={x + c * 62} y={y + r * 92} width={38} height={50} fill={nuit ? (allume ? '#ffd76a' : '#2c3157') : C.vitre} stroke={T} strokeWidth={2.5} />
          <rect x={x + c * 62 - 5} y={y + r * 92 + 50} width={48} height={7} fill={nuit ? '#555b85' : '#c9bb9c'} stroke={T} strokeWidth={2} />
        </g>
      );
    })}
  </g>
);

const Immeubles: React.FC<P> = ({ nuit }) => {
  const b = [
    { x: -20, w: 300, h: 620, c: C.immeuble1 },
    { x: 270, w: 250, h: 520, c: C.immeuble2 },
    { x: 510, w: 300, h: 700, c: C.immeuble1 },
    { x: 800, w: 300, h: 580, c: C.immeuble2 },
  ];
  return (
    <g>
      {b.map((m, i) => (
        <g key={i} opacity={nuit ? 0.85 : 1}>
          <rect x={m.x} y={SOL_Y - m.h} width={m.w} height={m.h} fill={nuit ? '#4a4f7a' : m.c} stroke={T} strokeWidth={3} />
          <rect x={m.x - 6} y={SOL_Y - m.h - 12} width={m.w + 12} height={14} fill={nuit ? '#3a3f66' : '#cfc2a4'} stroke={T} strokeWidth={3} />
          <rect x={m.x + m.w - 70} y={SOL_Y - m.h - 50} width={34} height={38} rx={4} fill="#333" />
          <Fenetres x={m.x + 30} y={SOL_Y - m.h + 40} cols={Math.floor((m.w - 30) / 62)} rows={Math.floor((m.h - 80) / 92)} nuit={nuit} seed={`b${i}`} />
        </g>
      ))}
      <path d={`M 0 ${SOL_Y - 560} Q 270 ${SOL_Y - 520} 540 ${SOL_Y - 555} T 1080 ${SOL_Y - 540}`} stroke={T} strokeWidth={2} fill="none" />
    </g>
  );
};

const SolRue: React.FC<P> = ({ nuit }) => (
  <g>
    <rect y={SOL_Y} width={W} height={H - SOL_Y} fill={nuit ? '#4b4a5c' : C.sol} />
    <rect y={SOL_Y} width={W} height={26} fill={nuit ? '#5a596c' : '#d6cab6'} stroke={T} strokeWidth={2} />
    {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={i * 95} y1={SOL_Y + 26} x2={i * 95 - 40} y2={SOL_Y + 300} stroke="rgba(0,0,0,0.07)" strokeWidth={3} />)}
    <line x1={0} y1={SOL_Y + 120} x2={W} y2={SOL_Y + 120} stroke="rgba(0,0,0,0.06)" strokeWidth={3} />
    <rect y={SOL_Y + 300} width={W} height={H - SOL_Y - 300} fill={nuit ? '#3a3a48' : '#8f8b86'} />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={40 + i * 200} y={SOL_Y + 420} width={110} height={16} rx={4} fill="#f4f1e8" opacity={0.85} />)}
  </g>
);

const MurInterieur: React.FC<{ couleur?: string; parquet?: boolean; nuit?: boolean }> = ({ couleur = C.mur, parquet = true, nuit }) => (
  <g>
    <rect width={W} height={SOL_Y} fill={nuit ? '#5d5a72' : couleur} />
    <rect width={W} height={SOL_Y} fill="url(#solgrad)" />
    <rect y={SOL_Y - 300} width={W} height={300} fill="rgba(0,0,0,0.05)" />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={30 + i * 120} y={SOL_Y - 270} width={90} height={220} rx={6} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={4} />)}
    <rect y={SOL_Y - 300} width={W} height={10} fill="rgba(255,255,255,0.5)" />
    <rect y={SOL_Y - 30} width={W} height={30} fill={nuit ? '#4a4860' : C.murOmbre} stroke={T} strokeWidth={2} />
    {parquet ? (
      <g>
        <rect y={SOL_Y} width={W} height={H - SOL_Y} fill={nuit ? '#8a6f55' : '#cdb38f'} />
        {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={i * 135} y1={SOL_Y} x2={i * 135 - 60} y2={H} stroke="#b39672" strokeWidth={3} />)}
        {Array.from({ length: 6 }).map((_, i) => <line key={`h${i}`} x1={0} y1={SOL_Y + 60 + i * i * 22} x2={W} y2={SOL_Y + 60 + i * i * 22} stroke="#bfa27e" strokeWidth={2} opacity={0.5} />)}
        <rect y={SOL_Y} width={W} height={H - SOL_Y} fill="url(#solgrad)" />
      </g>
    ) : <rect y={SOL_Y} width={W} height={H - SOL_Y} fill="#d9dde3" />}
  </g>
);

const FenetreVille: React.FC<{ x: number; y: number; w: number; h: number; nuit?: boolean }> = ({ x, y, w, h, nuit }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={nuit ? '#1b1e3d' : '#bfe3f7'} stroke={T} strokeWidth={5} />
    {[0.1, 0.38, 0.65].map((p, i) => <rect key={i} x={x + w * p} y={y + h * (0.35 + i * 0.12)} width={w * 0.22} height={h * (0.65 - i * 0.12)} fill={nuit ? '#3a3f6a' : '#d8cdb5'} stroke={T} strokeWidth={2.5} />)}
    <line x1={x + w / 2} y1={y} x2={x + w / 2} y2={y + h} stroke="#fff" strokeWidth={8} />
    <line x1={x} y1={y + h * 0.45} x2={x + w} y2={y + h * 0.45} stroke="#fff" strokeWidth={8} />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={T} strokeWidth={5} />
  </g>
);

const Cadre: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect x={x} y={y} width={210} height={150} fill="#fffdf6" stroke={T} strokeWidth={5} />
    <path d={`M ${x + 20} ${y + 130} L ${x + 80} ${y + 50} L ${x + 120} ${y + 100} L ${x + 150} ${y + 70} L ${x + 190} ${y + 130} Z`} fill="#7fb77e" />
  </g>
);

const Plante: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    {[-30, 0, 30].map((a, i) => <ellipse key={i} cx={x + a * 0.8} cy={y - 90} rx={22} ry={60} fill="#4c9a5a" stroke={T} strokeWidth={3} transform={`rotate(${a} ${x} ${y - 30})`} />)}
    <path d={`M ${x - 40} ${y - 40} L ${x + 40} ${y - 40} L ${x + 30} ${y + 20} L ${x - 30} ${y + 20} Z`} fill="#d1684a" stroke={T} strokeWidth={4} />
  </g>
);

const Ecran: React.FC<{ x: number; y: number; w: number; h: number; texte?: string; f: number; graphe?: boolean }> = ({ x, y, w, h, texte, f, graphe }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={10} fill="#2b2f45" stroke={T} strokeWidth={5} />
    <rect x={x + 12} y={y + 12} width={w - 24} height={h - 24} rx={5} fill="#e9f4ff" />
    {graphe && [0.2, 0.35, 0.5, 0.7, 0.9].map((v, i) => {
      const hh = (h - 70) * Math.min(1, v * Math.min(1, f / 25));
      return <rect key={i} x={x + 30 + i * ((w - 60) / 5)} y={y + h - 24 - hh} width={(w - 60) / 5 - 14} height={hh} fill={i === 4 ? C.rouge : C.bleu} />;
    })}
    {texte && <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={Math.min(56, (w * 1.5) / Math.max(4, texte.length))} fill={C.bleu}>{texte}</text>}
  </g>
);

const BureauMeuble: React.FC<{ x: number; f: number; ecran?: string }> = ({ x, f, ecran }) => (
  <g>
    <Ecran x={x + 70} y={SOL_Y - 330} w={230} h={160} f={f} texte={ecran} graphe={!ecran} />
    <rect x={x + 170} y={SOL_Y - 172} width={30} height={40} fill="#2b2f45" />
    <rect x={x} y={SOL_Y - 135} width={380} height={26} rx={4} fill={C.bois} stroke={T} strokeWidth={4} />
    <rect x={x + 20} y={SOL_Y - 110} width={20} height={150} fill={C.boisFonce} stroke={T} strokeWidth={3} />
    <rect x={x + 340} y={SOL_Y - 110} width={20} height={150} fill={C.boisFonce} stroke={T} strokeWidth={3} />
    <rect x={x + 300} y={SOL_Y - 175} width={40} height={42} rx={6} fill="#fff" stroke={T} strokeWidth={3} />
  </g>
);

const Bureau: React.FC<P> = ({ f, nuit, tableau }) => (
  <g>
    <MurInterieur nuit={nuit} />
    <FenetreVille x={640} y={420} w={330} h={420} nuit={nuit} />
    {!nuit && <Rayons x={640} y={420} w={330} h={420} />}
    <Horloge x={470} y={420} f={f} />
    <Cadre x={120} y={470} />
    <Etagere x={90} y={640} />
    <Tapis x={560} y={SOL_Y + 190} w={620} couleur="#c96f5a" />
    <BureauMeuble x={60} f={f} ecran={tableau} />
    <Tasse x={115} y={SOL_Y - 135} f={f} />
    <LampeBureau x={390} y={SOL_Y - 135} />
    <Plante x={980} y={SOL_Y + 10} />
  </g>
);

const OpenSpace: React.FC<P> = ({ f, nuit, tableau }) => (
  <g>
    <MurInterieur couleur="#e6eaee" parquet={false} nuit={nuit} />
    {[180, 540, 900].map((x, i) => (
      <g key={i}>
        <line x1={x} y1={0} x2={x} y2={120} stroke={T} strokeWidth={3} />
        <path d={`M ${x - 70} 160 L ${x + 70} 160 L ${x + 40} 120 L ${x - 40} 120 Z`} fill="#fff6d5" stroke={T} strokeWidth={3} />
      </g>
    ))}
    {tableau && <rect x={290} y={375} width={500} height={80} rx={8} fill="#2a9d8f" opacity={0.18} />}
    {tableau && <text x={540} y={432} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={48} fill="#2a9d8f" opacity={0.75}>{tableau}</text>}
    <Poster x={170} y={620} texte="TEAM" couleur={C.vert} rot={-3} />
    <Poster x={910} y={610} texte="GO !" couleur={C.rouge} rot={4} />
    <Horloge x={540} y={630} f={f} />
    {[30, 370, 710].map((x, i) => (
      <g key={i} transform={`translate(${x} ${-60}) scale(0.88)`}><BureauMeuble x={0} f={f + i * 7} /><Tasse x={60} y={SOL_Y - 135} f={f + i * 20} /></g>
    ))}
    <Plante x={540} y={SOL_Y + 30} />
  </g>
);

const Reunion: React.FC<P> = ({ f, nuit, tableau }) => (
  <g>
    <MurInterieur couleur="#e9e2d6" nuit={nuit} />
    <Ecran x={150} y={330} w={780} h={470} f={f} texte={tableau} graphe={!tableau} />
    <rect x={120} y={SOL_Y - 60} width={840} height={36} rx={8} fill={C.boisFonce} stroke={T} strokeWidth={4} />
    <Tasse x={300} y={SOL_Y - 60} f={f} /><Tasse x={760} y={SOL_Y - 60} f={f + 30} />
    <rect x={480} y={SOL_Y - 75} width={110} height={16} rx={3} fill="#fff" stroke={T} strokeWidth={2} transform={`rotate(-4 535 ${SOL_Y - 67})`} />
    <Horloge x={990} y={300} f={f} />
    <Plante x={70} y={SOL_Y + 10} />
  </g>
);

const Rue: React.FC<P> = (p) => (
  <g>
    <Ciel {...p} />
    {!p.nuit && <Soleil f={p.f} />}
    <VilleLointaine nuit={p.nuit} />
    {!p.nuit && <Oiseaux f={p.f} />}
    <Immeubles {...p} />
    <Boutiques nuit={p.nuit} />
    <SolRue {...p} />
    <Arbre x={140} y={SOL_Y + 20} s={0.95} f={p.f} />
    <Lampadaire x={680} nuit={p.nuit} />
    <Arbre x={980} y={SOL_Y + 20} s={0.85} f={p.f + 40} />
  </g>
);

const Agence: React.FC<P> = (p) => (
  <g>
    <Rue {...p} />
    <g>
      <rect x={640} y={SOL_Y - 470} width={360} height={300} fill="#fffaf0" stroke={T} strokeWidth={5} />
      <rect x={660} y={SOL_Y - 455} width={320} height={50} fill={C.trait} />
      <text x={820} y={SOL_Y - 418} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={34} fill="#fff">{p.tableau || "OFFRES D'EMPLOI"}</text>
      {[0, 1, 2].map((i) => <rect key={i} x={680 + i * 100} y={SOL_Y - 380} width={80} height={100} fill={['#fff3b0', '#cde7f0', '#f8d7da'][i]} stroke={T} strokeWidth={2} transform={`rotate(${(i - 1) * 4} ${720 + i * 100} ${SOL_Y - 330})`} />)}
      <rect x={810} y={SOL_Y - 170} width={20} height={180} fill={C.boisFonce} stroke={T} strokeWidth={3} />
    </g>
  </g>
);

const Appartement: React.FC<P> = ({ f, nuit }) => (
  <g>
    <MurInterieur couleur="#efe3d0" nuit={nuit} />
    <FenetreVille x={590} y={400} w={380} h={440} nuit={nuit} />
    <Cadre x={110} y={500} />
    <Horloge x={420} y={560} f={f} />
    <Tapis x={420} y={SOL_Y + 200} w={700} couleur="#7a9cc6" />
    <g>
      <rect x={60} y={SOL_Y - 200} width={440} height={140} rx={30} fill="#5b7bd5" stroke={T} strokeWidth={4} />
      <rect x={40} y={SOL_Y - 130} width={480} height={100} rx={26} fill="#6f8de0" stroke={T} strokeWidth={4} />
      <rect x={60} y={SOL_Y - 30} width={22} height={40} fill={T} /><rect x={478} y={SOL_Y - 30} width={22} height={40} fill={T} />
    </g>
    <g>
      <line x1={560} y1={SOL_Y + 10} x2={560} y2={SOL_Y - 300} stroke={T} strokeWidth={6} />
      <path d={`M 510 ${SOL_Y - 300} L 610 ${SOL_Y - 300} L 590 ${SOL_Y - 380} L 530 ${SOL_Y - 380} Z`} fill={nuit ? '#ffe28a' : '#f6efd9'} stroke={T} strokeWidth={4} />
      {nuit && <circle cx={560} cy={SOL_Y - 330} r={260} fill="url(#lueur)" />}
    </g>
    {[0, 1, 2].map((i) => <rect key={i} x={110 + i * 100} y={SOL_Y - 190} width={80} height={60} rx={16} fill={['#f4b400', '#e5383b', '#fff'][i]} stroke={T} strokeWidth={3} transform={`rotate(${(i - 1) * 8} ${150 + i * 100} ${SOL_Y - 160})`} />)}
  </g>
);

const Serveurs: React.FC<P> = ({ f }) => (
  <g>
    <rect width={W} height={H} fill="#151a2e" />
    <rect y={SOL_Y} width={W} height={H - SOL_Y} fill="#1f2640" />
    {[40, 300, 560, 820].map((x, i) => (
      <g key={i}>
        <rect x={x} y={SOL_Y - 760} width={220} height={760} rx={8} fill="#262f4d" stroke="#0b0e1a" strokeWidth={5} />
        {Array.from({ length: 12 }).map((_, j) => (
          <g key={j}>
            <rect x={x + 18} y={SOL_Y - 740 + j * 62} width={184} height={46} rx={5} fill="#323d63" />
            {[0, 1, 2].map((k) => <circle key={k} cx={x + 40 + k * 22} cy={SOL_Y - 717 + j * 62} r={6} fill={random(`s${i}${j}${k}${Math.floor(f / 6)}`) > 0.5 ? '#38e1ff' : '#1c6b7a'} />)}
            <rect x={x + 120} y={SOL_Y - 722 + j * 62} width={66} height={10} rx={3} fill="#1b2240" />
          </g>
        ))}
      </g>
    ))}
    <rect width={W} height={H} fill="url(#halo)" />
    <defs><radialGradient id="halo" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stopColor="#38e1ff" stopOpacity={0.12} /><stop offset="1" stopColor="#000" stopOpacity={0.35} /></radialGradient></defs>
  </g>
);

const Formation: React.FC<P> = ({ tableau, f }) => (
  <g>
    <MurInterieur couleur="#efe6d4" />
    <Horloge x={950} y={300} f={f} />
    <rect x={150} y={400} width={780} height={440} rx={10} fill="#2f6b4f" stroke={C.boisFonce} strokeWidth={22} />
    <text x={540} y={640} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={Math.min(90, 1400 / Math.max(6, (tableau || 'FORMATION').length))} fill="#f3f3e8">{tableau || 'FORMATION'}</text>
    <rect x={160} y={840} width={760} height={18} fill={C.boisFonce} />
    <path d="M 220 760 q 60 -30 120 0 t 120 0" stroke="#f3f3e8" strokeWidth={4} fill="none" opacity={0.6} />
    <rect x={820} y={826} width={40} height={12} rx={3} fill="#fff" />
    <Plante x={980} y={SOL_Y + 10} />
  </g>
);

const Magasin: React.FC<P> = ({ tableau }) => (
  <g>
    <MurInterieur couleur="#f2efe8" parquet={false} />
    {[0, 1, 2, 3].map((r) => (
      <g key={r}>
        <rect x={40} y={380 + r * 190} width={1000} height={16} fill="#9aa6b8" stroke={T} strokeWidth={3} />
        {Array.from({ length: 13 }).map((_, i) => <rect key={i} x={55 + i * 76} y={380 + r * 190 - 90 - (i % 3) * 12} width={56} height={90 + (i % 3) * 12} rx={6} fill={['#e5383b', '#f4b400', '#2a9d8f', '#2b47c9', '#f28482'][(i + r) % 5]} stroke={T} strokeWidth={2.5} />)}
      </g>
    ))}
    <rect x={560} y={SOL_Y - 160} width={460} height={190} rx={8} fill="#5c677d" stroke={T} strokeWidth={4} />
    <rect x={820} y={SOL_Y - 260} width={130} height={100} rx={8} fill="#2b2f45" stroke={T} strokeWidth={4} />
    <text x={885} y={SOL_Y - 197} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={30} fill="#7fe7ff">{tableau || 'CAISSE'}</text>
  </g>
);

const Hopital: React.FC<P> = ({ f }) => (
  <g>
    <MurInterieur couleur="#dcefed" parquet={false} />
    <rect x={80} y={420} width={260} height={180} rx={10} fill="#1d2433" stroke={T} strokeWidth={5} />
    <polyline points={Array.from({ length: 30 }).map((_, i) => { const xx = 95 + i * 8; const ph = (i + f / 2) % 15; return `${xx},${510 - (ph > 6 && ph < 8 ? 60 : ph > 8 && ph < 9 ? -30 : 0)}`; }).join(' ')} fill="none" stroke="#44ff9a" strokeWidth={4} />
    <g transform={`translate(${W - 220} 520)`}><rect x={-60} y={-60} width={120} height={120} rx={14} fill="#fff" stroke={T} strokeWidth={4} /><rect x={-14} y={-42} width={28} height={84} fill={C.rouge} /><rect x={-42} y={-14} width={84} height={28} fill={C.rouge} /></g>
    <rect x={560} y={SOL_Y - 170} width={460} height={70} rx={14} fill="#fff" stroke={T} strokeWidth={4} />
    <rect x={560} y={SOL_Y - 100} width={460} height={30} fill="#9aa6b8" stroke={T} strokeWidth={3} />
    <rect x={580} y={SOL_Y - 70} width={16} height={80} fill={T} /><rect x={984} y={SOL_Y - 70} width={16} height={80} fill={T} />
  </g>
);

const Usine: React.FC<P> = ({ f }) => (
  <g>
    <rect width={W} height={SOL_Y} fill="#c9ced6" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={20 + i * 215} y={160} width={180} height={300} fill="#a9d4ee" stroke={T} strokeWidth={4} />)}
    <rect y={SOL_Y} width={W} height={H - SOL_Y} fill="#8d939c" />
    <rect x={0} y={SOL_Y - 150} width={W} height={50} fill="#4a4f5a" stroke={T} strokeWidth={4} />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={((i * 200 + f * 4) % 1280) - 160} y={SOL_Y - 220} width={110} height={70} rx={6} fill="#d9a066" stroke={T} strokeWidth={3} />)}
    <g transform={`translate(860 ${SOL_Y - 100})`}>
      <rect x={-50} y={-30} width={100} height={30} fill={C.or} stroke={T} strokeWidth={4} />
      <g transform={`rotate(${-30 + 20 * Math.sin(f / 12)})`}><rect x={-14} y={-260} width={28} height={240} rx={10} fill={C.or} stroke={T} strokeWidth={4} />
        <g transform={`translate(0 -260) rotate(${50 + 25 * Math.sin(f / 9)})`}><rect x={-12} y={-170} width={24} height={170} rx={10} fill={C.or} stroke={T} strokeWidth={4} /><circle cx={0} cy={-175} r={20} fill="#4a4f5a" stroke={T} strokeWidth={4} /></g>
      </g>
    </g>
  </g>
);

const Chantier: React.FC<P> = (p) => (
  <g>
    <Ciel {...p} />
    <g stroke={T} strokeWidth={4}>
      <rect x={140} y={300} width={40} height={SOL_Y - 300} fill={C.or} />
      <rect x={60} y={280} width={720} height={36} fill={C.or} />
      <line x1={620} y1={316} x2={620} y2={560} strokeWidth={3} />
      <rect x={590} y={560} width={60} height={50} fill="#9aa6b8" />
    </g>
    <g stroke={T} strokeWidth={3}>
      <rect x={560} y={SOL_Y - 420} width={460} height={420} fill="#dcc9a6" />
      {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 6 }).map((_, c) => <rect key={`${r}${c}`} x={570 + c * 75} y={SOL_Y - 410 + r * 100} width={70} height={30} fill="#c98b5a" />))}
    </g>
    <SolRue {...p} />
  </g>
);

const Plage: React.FC<P> = (p) => (
  <g>
    <Ciel {...p} />
    <rect y={SOL_Y - 320} width={W} height={320} fill="#4f9bd1" />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${100 + i * 330} ${SOL_Y - 200 + i * 60} q 25 -14 50 0`} stroke="#fff" strokeWidth={4} fill="none" />)}
    <rect y={SOL_Y} width={W} height={H - SOL_Y} fill="#eed9a5" />
    <path d={`M 0 ${SOL_Y} Q 540 ${SOL_Y - 30} ${W} ${SOL_Y}`} fill="#eed9a5" />
  </g>
);


const Palmier: React.FC<{ x: number; f: number }> = ({ x, f }) => (
  <g>
    <path d={`M ${x} ${SOL_Y + 10} Q ${x + 30} ${SOL_Y - 250} ${x - 10} ${SOL_Y - 500}`} stroke="#8a5a3b" strokeWidth={30} fill="none" strokeLinecap="round" />
    <path d={`M ${x} ${SOL_Y + 10} Q ${x + 30} ${SOL_Y - 250} ${x - 10} ${SOL_Y - 500}`} stroke="#a8754f" strokeWidth={18} fill="none" strokeDasharray="10 16" />
    <g transform={`translate(${x - 10} ${SOL_Y - 500}) rotate(${Math.sin(f / 22) * 3})`}>
      {[-150, -110, -60, -20, 30, 70].map((a, i) => (
        <path key={i} d="M 0 0 Q 90 -50 190 20 Q 90 -15 0 0 Z" fill={i % 2 ? '#4c9a5a' : '#5aa469'} stroke={T} strokeWidth={3} transform={`rotate(${a})`} />
      ))}
    </g>
  </g>
);

const Villa: React.FC<P> = (p) => (
  <g>
    <Ciel {...p} />
    {!p.nuit && <Soleil f={p.f} />}
    <rect y={SOL_Y - 40} width={W} height={60} fill="#7fb77e" />
    <g stroke={T} strokeWidth={4}>
      <rect x={120} y={SOL_Y - 560} width={840} height={540} fill={p.nuit ? '#4a4f7a' : '#f7f4ee'} />
      <rect x={80} y={SOL_Y - 600} width={520} height={48} fill={p.nuit ? '#3a3f66' : '#3d4352'} />
      <rect x={560} y={SOL_Y - 380} width={440} height={40} fill={p.nuit ? '#3a3f66' : '#3d4352'} />
      <rect x={170} y={SOL_Y - 520} width={380} height={230} fill={p.nuit ? '#ffd76a' : '#bfe3f7'} />
      <rect x={170} y={SOL_Y - 250} width={380} height={230} fill={p.nuit ? '#ffd76a' : '#bfe3f7'} />
      <rect x={620} y={SOL_Y - 300} width={150} height={280} fill={C.boisFonce} />
      <rect x={800} y={SOL_Y - 300} width={130} height={140} fill={p.nuit ? '#ffd76a' : '#bfe3f7'} />
    </g>
    <g stroke="#fff" strokeWidth={6} opacity={0.6}><line x1={360} y1={SOL_Y - 520} x2={360} y2={SOL_Y - 290} /><line x1={360} y1={SOL_Y - 250} x2={360} y2={SOL_Y - 20} /></g>
    <Palmier x={70} f={p.f} />
    <Palmier x={1010} f={p.f + 30} />
    <rect y={SOL_Y + 10} width={W} height={H - SOL_Y} fill="#e9e2d2" />
    {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={i * 120} y1={SOL_Y + 10} x2={i * 120 - 50} y2={H} stroke="rgba(0,0,0,0.06)" strokeWidth={3} />)}
    <rect x={80} y={SOL_Y + 220} width={920} height={300} rx={20} fill="#4fb3e0" stroke={T} strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${140 + i * 170 + 20 * Math.sin(p.f / 15 + i)} ${SOL_Y + 300 + (i % 2) * 90} q 25 -14 50 0 t 50 0`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.75} />)}
    <g transform={`translate(760 ${SOL_Y + 120})`} stroke={T} strokeWidth={3}>
      <path d="M 0 0 L 160 0 L 200 -50 L 190 -56 L 152 -10 L 0 -10 Z" fill="#fff" />
      <rect x={10} y={0} width={8} height={30} fill="#9aa6b8" /><rect x={142} y={0} width={8} height={30} fill="#9aa6b8" />
    </g>
  </g>
);


// ================= Nouveaux décors =================
const Carrelage: React.FC<{ y: number; h: number; c1: string; c2: string }> = ({ y, h, c1, c2 }) => (
  <g>
    <rect x={0} y={y} width={W} height={h} fill={c1} />
    {Array.from({ length: 8 }).map((_, r) => {
      const y0 = y + r * r * 11 + r * 30, y1 = y + (r + 1) * (r + 1) * 11 + (r + 1) * 30;
      return Array.from({ length: 12 }).map((_, c) => (r + c) % 2
        ? <rect key={`${r}-${c}`} x={c * 100 - r * 8} y={y0} width={100} height={y1 - y0} fill={c2} /> : null);
    })}
    {Array.from({ length: 13 }).map((_, c) => <line key={c} x1={c * 100} y1={y} x2={c * 100 - 70} y2={y + h} stroke="rgba(0,0,0,0.06)" strokeWidth={3} />)}
    <rect x={0} y={y} width={W} height={h} fill="url(#solgrad)" />
  </g>
);

const Cuisine: React.FC<P> = ({ f, nuit }) => (
  <g>
    <MurInterieur couleur="#f3ead8" nuit={nuit} parquet={false} />
    <Carrelage y={SOL_Y} h={H - SOL_Y} c1="#e7e0d3" c2="#ddd5c6" />
    <FenetreVille x={380} y={360} w={320} h={300} nuit={nuit} />
    <g stroke={T} strokeWidth={4}>
      {[40, 230, 740, 900].map((x, i) => <g key={i}><rect x={x} y={300} width={i < 2 ? 180 : 150} height={200} rx={6} fill="#7fb7a8" /><circle cx={x + (i < 2 ? 160 : 130)} cy={400} r={7} fill="#f1efe8" /></g>)}
    </g>
    <rect x={0} y={760} width={W} height={200} fill="#ffffff" opacity={0.6} />
    {Array.from({ length: 18 }).map((_, i) => <line key={i} x1={i * 60} y1={760} x2={i * 60} y2={960} stroke="#d6dde3" strokeWidth={2} />)}
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${470 + i * 70} 560) rotate(${Math.sin(f / 30 + i) * 3})`}><line x1={0} y1={0} x2={0} y2={30} stroke={T} strokeWidth={3} /><circle cx={0} cy={60} r={30} fill={['#c0392b', '#7f8c8d', '#e67e22'][i]} stroke={T} strokeWidth={3} /></g>)}
    <rect x={0} y={960} width={W} height={50} fill="#d9c8a9" stroke={T} strokeWidth={4} />
    <rect x={0} y={1010} width={W} height={SOL_Y - 1010} fill="#7fb7a8" stroke={T} strokeWidth={4} />
    {[60, 300, 540].map((x, i) => <rect key={i} x={x} y={1040} width={200} height={170} rx={6} fill="#8cc4b5" stroke={T} strokeWidth={3} />)}
    <g stroke={T} strokeWidth={3}>
      <rect x={80} y={930} width={180} height={34} rx={6} fill="#c9ced6" />
      <path d="M 170 930 L 170 880 Q 170 860 200 860 L 210 860" fill="none" strokeWidth={8} />
      <rect x={330} y={940} width={200} height={20} fill="#3d4352" />
      {[380, 470].map((x, i) => <ellipse key={i} cx={x} cy={936} rx={34} ry={8} fill="#222" />)}
      <path d="M 560 960 L 560 900 Q 600 870 640 900 L 640 960 Z" fill="#f4f1e8" />
      {[0, 1].map((i) => <path key={i} d={`M ${590 + i * 16} 880 q 10 -14 0 -28 q -10 -14 0 -28`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5 + 0.4 * Math.sin(f / 7 + i)} />)}
      <ellipse cx={700} cy={950} rx={60} ry={14} fill="#fff" />
      {[[680, 930, C.rouge], [705, 925, C.or], [725, 935, '#4c9a5a']].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={16} fill={c as string} />)}
    </g>
    <g stroke={T} strokeWidth={4}>
      <rect x={810} y={560} width={230} height={SOL_Y - 560} rx={14} fill="#eef2f7" />
      <line x1={810} y1={800} x2={1040} y2={800} />
      <rect x={830} y={640} width={14} height={90} rx={6} fill="#9aa6b8" /><rect x={830} y={830} width={14} height={110} rx={6} fill="#9aa6b8" />
      {[[900, 620, C.rouge], [960, 680, C.bleu], [920, 720, C.or]].map(([x, y, c], i) => <rect key={i} x={x as number} y={y as number} width={34} height={26} rx={5} fill={c as string} strokeWidth={2} />)}
    </g>
  </g>
);

const Chambre: React.FC<P> = ({ f, nuit, tableau }) => (
  <g>
    <rect width={W} height={SOL_Y} fill={nuit ? '#4f4c6b' : '#e8e1f0'} />
    {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 90} y={0} width={45} height={SOL_Y} fill={nuit ? '#58557a' : '#efe9f5'} />)}
    <rect y={SOL_Y} width={W} height={H - SOL_Y} fill={nuit ? '#6b5a4a' : '#cdb38f'} />
    {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={i * 135} y1={SOL_Y} x2={i * 135 - 60} y2={H} stroke="#b39672" strokeWidth={3} />)}
    <FenetreVille x={600} y={380} w={340} h={380} nuit={nuit} />
    <path d="M 570 360 Q 600 560 580 800 L 640 800 Q 620 560 640 360 Z M 970 360 Q 940 560 960 800 L 900 800 Q 920 560 900 360 Z" fill="#c96f9a" stroke={T} strokeWidth={3} />
    <rect x={560} y={346} width={420} height={18} rx={8} fill={C.boisFonce} stroke={T} strokeWidth={3} />
    <Poster x={180} y={520} texte={tableau || 'RÊVE'} couleur="#8e5bd0" rot={-3} />
    <Horloge x={420} y={470} f={f} />
    <g stroke={T} strokeWidth={4}>
      <rect x={30} y={SOL_Y - 330} width={40} height={360} rx={8} fill={C.boisFonce} />
      <rect x={60} y={SOL_Y - 150} width={460} height={110} rx={14} fill="#fff" />
      <rect x={80} y={SOL_Y - 196} width={150} height={60} rx={24} fill="#f4f1e8" />
      <path d={`M 200 ${SOL_Y - 160} Q 360 ${SOL_Y - 200} 520 ${SOL_Y - 160} L 530 ${SOL_Y - 40} L 200 ${SOL_Y - 40} Z`} fill="#7a9cc6" />
      <rect x={60} y={SOL_Y - 40} width={470} height={30} fill={C.boisFonce} />
    </g>
    <g stroke={T} strokeWidth={3}>
      <rect x={880} y={SOL_Y - 160} width={150} height={170} rx={6} fill={C.bois} />
      <line x1={880} y1={SOL_Y - 80} x2={1030} y2={SOL_Y - 80} /><circle cx={955} cy={SOL_Y - 120} r={6} fill={T} /><circle cx={955} cy={SOL_Y - 40} r={6} fill={T} />
      <rect x={900} y={SOL_Y - 186} width={46} height={26} rx={4} fill="#1f2433" />
      {nuit && <rect x={904} y={SOL_Y - 182} width={38} height={18} rx={2} fill="#7fd0ff" opacity={0.6 + 0.4 * Math.sin(f / 5)} />}
      <line x1={990} y1={SOL_Y - 160} x2={990} y2={SOL_Y - 250} strokeWidth={5} />
      <path d={`M 960 ${SOL_Y - 250} L 1020 ${SOL_Y - 250} L 1008 ${SOL_Y - 300} L 972 ${SOL_Y - 300} Z`} fill={nuit ? '#ffe28a' : '#f6efd9'} />
    </g>
    {nuit && <circle cx={990} cy={SOL_Y - 270} r={200} fill="url(#lueur)" />}
    <Tapis x={560} y={SOL_Y + 220} w={640} couleur="#c96f9a" />
  </g>
);

const Cafe: React.FC<P> = ({ f, nuit, tableau }) => (
  <g>
    <rect width={W} height={SOL_Y} fill="#b5654a" />
    {Array.from({ length: 22 }).map((_, r) => Array.from({ length: 10 }).map((_, c) => (
      <rect key={`${r}-${c}`} x={c * 120 - (r % 2) * 60} y={r * 56} width={114} height={50} fill={(r * 7 + c * 3) % 5 ? '#c2735a' : '#a85a42'} />
    )))}
    <rect y={SOL_Y} width={W} height={H - SOL_Y} fill="#6e4b36" />
    {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={i * 135} y1={SOL_Y} x2={i * 135 - 60} y2={H} stroke="#5d3e2c" strokeWidth={3} />)}
    <g stroke={T} strokeWidth={5}>
      <rect x={90} y={330} width={420} height={300} rx={8} fill="#2f3b33" />
      <rect x={80} y={320} width={440} height={320} rx={10} fill="none" stroke={C.boisFonce} strokeWidth={16} />
    </g>
    <text x={300} y={400} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={44} fill="#f3f3e8">{tableau || 'MENU'}</text>
    {['EXPRESSO ...... 1,80', 'CRÈME ......... 3,50', 'CROISSANT .... 1,40'].map((t, i) => <text key={i} x={130} y={470 + i * 52} fontFamily="monospace" fontSize={24} fill="#f3f3e8" opacity={0.85}>{t}</text>)}
    {[640, 820, 980].map((x, i) => <g key={i}><line x1={x} y1={0} x2={x} y2={260} stroke={T} strokeWidth={3} /><path d={`M ${x - 46} 300 Q ${x} 230 ${x + 46} 300 Z`} fill={C.or} stroke={T} strokeWidth={3} /><circle cx={x} cy={310} r={60} fill="url(#lueur)" /></g>)}
    <g stroke={T} strokeWidth={4}>
      <rect x={600} y={SOL_Y - 300} width={480} height={300} fill="#3d2a1f" />
      <rect x={590} y={SOL_Y - 320} width={500} height={30} rx={6} fill={C.bois} />
      <rect x={700} y={SOL_Y - 460} width={170} height={140} rx={12} fill="#c9ced6" />
      <rect x={720} y={SOL_Y - 440} width={130} height={40} rx={6} fill="#3d4352" />
      <rect x={760} y={SOL_Y - 380} width={20} height={40} fill="#3d4352" />
      <rect x={750} y={SOL_Y - 346} width={40} height={26} fill="#fff" />
      {[0, 1].map((i) => <path key={i} d={`M ${760 + i * 18} ${SOL_Y - 470} q 8 -12 0 -24 q -8 -12 0 -24`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.4 + 0.4 * Math.sin(f / 6 + i)} />)}
      <rect x={930} y={SOL_Y - 400} width={120} height={80} rx={8} fill="#fff6e0" />
      <ellipse cx={990} cy={SOL_Y - 370} rx={44} ry={16} fill="#e8a94f" />
    </g>
    <g stroke={T} strokeWidth={4}>
      <ellipse cx={200} cy={SOL_Y + 60} rx={120} ry={22} fill="#e9e2d2" />
      <rect x={192} y={SOL_Y + 70} width={16} height={130} fill="#3d4352" />
      <rect x={150} y={SOL_Y + 196} width={100} height={14} rx={6} fill="#3d4352" />
    </g>
    <g transform={`translate(160 ${SOL_Y + 40}) scale(0.4)`}><path d="M -40 -40 L 40 -40 L 32 40 L -32 40 Z" fill="#fff" stroke={T} strokeWidth={8} /></g>
    {nuit && <rect width={W} height={H} fill="#141733" opacity={0.2} />}
  </g>
);

const Banque: React.FC<P> = ({ f, tableau }) => (
  <g>
    <rect width={W} height={SOL_Y} fill="#ece8df" />
    <Carrelage y={SOL_Y} h={H - SOL_Y} c1="#e8e3d9" c2="#ded8cc" />
    {[60, 980].map((x, i) => <g key={i} stroke={T} strokeWidth={4}><rect x={x - 30} y={260} width={60} height={SOL_Y - 260} fill="#f7f4ee" />{[0, 1, 2, 3].map((k) => <line key={k} x1={x - 18 + k * 12} y1={280} x2={x - 18 + k * 12} y2={SOL_Y - 20} strokeWidth={2} opacity={0.3} />)}<rect x={x - 44} y={240} width={88} height={28} fill="#e3ded3" /></g>)}
    <rect x={180} y={270} width={720} height={90} rx={8} fill={C.bleu} stroke={T} strokeWidth={4} />
    <text x={540} y={333} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={56} fill="#fff">{tableau || 'BANQUE'}</text>
    <g stroke={T} strokeWidth={5}>
      <circle cx={760} cy={720} r={190} fill="#9aa6b8" />
      <circle cx={760} cy={720} r={150} fill="#b8c1cf" />
      <g transform={`rotate(${f * 2} 760 720)`}><circle cx={760} cy={720} r={40} fill="#6b7689" />{[0, 60, 120].map((a) => <rect key={a} x={752} y={600} width={16} height={240} rx={8} fill="#6b7689" transform={`rotate(${a} 760 720)`} />)}</g>
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={760 + 170 * Math.cos(i * 1.047)} cy={720 + 170 * Math.sin(i * 1.047)} r={10} fill="#d2ccbf" />)}
    </g>
    <g stroke={T} strokeWidth={4}>
      <rect x={130} y={560} width={260} height={SOL_Y - 560} rx={14} fill="#3d4352" />
      <rect x={160} y={600} width={200} height={140} rx={6} fill="#7fd0ff" />
      <text x={260} y={680} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={30} fill={C.bleu}>RETRAIT</text>
      {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={180 + (i % 3) * 56} y={780 + Math.floor(i / 3) * 44} width={44} height={32} rx={5} fill="#e9e2d2" />)}
      <rect x={180} y={930} width={160} height={14} rx={5} fill="#111" />
    </g>
    <rect x={0} y={SOL_Y - 140} width={W} height={140} fill="#c9b88f" stroke={T} strokeWidth={4} opacity={0.0} />
  </g>
);

const Parc: React.FC<P> = (p) => (
  <g>
    <Ciel {...p} />
    {!p.nuit && <Soleil f={p.f} />}
    <VilleLointaine nuit={p.nuit} />
    {!p.nuit && <Oiseaux f={p.f} />}
    {[[-40, 0.9], [260, 1.1], [600, 0.95], [900, 1.15]].map(([x, s], i) => <Arbre key={i} x={(x as number) + 80} y={SOL_Y - 40} s={s as number} f={p.f + i * 20} />)}
    <rect y={SOL_Y - 60} width={W} height={H - SOL_Y + 60} fill={p.nuit ? '#3e6b4a' : '#7fc37f'} />
    {Array.from({ length: 40 }).map((_, i) => <path key={i} d={`M ${(i * 97) % W} ${SOL_Y + 40 + ((i * 53) % 600)} l 6 -16 l 6 16`} stroke="#5aa469" strokeWidth={3} fill="none" />)}
    <path d={`M 380 ${H} Q 520 ${SOL_Y + 200} 560 ${SOL_Y - 60} L 700 ${SOL_Y - 60} Q 700 ${SOL_Y + 200} 900 ${H} Z`} fill="#e8d9b5" />
    <g stroke={T} strokeWidth={4}>
      <rect x={60} y={SOL_Y + 40} width={300} height={22} rx={6} fill={C.bois} />
      <rect x={60} y={SOL_Y - 30} width={300} height={22} rx={6} fill={C.bois} />
      <rect x={80} y={SOL_Y + 60} width={16} height={60} fill="#3d4352" /><rect x={324} y={SOL_Y + 60} width={16} height={60} fill="#3d4352" />
    </g>
    {Array.from({ length: 8 }).map((_, i) => <g key={i} transform={`translate(${760 + (i % 4) * 70} ${SOL_Y + 80 + Math.floor(i / 4) * 60})`}><line x1={0} y1={0} x2={0} y2={34} stroke="#4c9a5a" strokeWidth={4} /><circle cx={0} cy={0} r={13} fill={[C.rouge, C.or, '#f28482', '#8e5bd0'][i % 4]} stroke={T} strokeWidth={2.5} /><circle r={5} fill="#fff6c4" /></g>)}
    <Lampadaire x={980} nuit={p.nuit} />
  </g>
);

const Metro: React.FC<P> = ({ f, tableau }) => (
  <g>
    <rect width={W} height={H} fill="#dfe6ee" />
    <rect y={330} width={W} height={50} fill={C.bleu} stroke={T} strokeWidth={4} />
    <text x={540} y={368} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={36} fill="#fff">{tableau || 'LIGNE 1 · PROCHAIN ARRÊT'}</text>
    {[0, 1].map((i) => (
      <g key={i}>
        <rect x={60 + i * 520} y={380} width={440} height={330} rx={40} fill="#1b2033" stroke={T} strokeWidth={6} />
        {Array.from({ length: 4 }).map((_, k) => <rect key={k} x={60 + i * 520 + ((k * 200 - f * 40) % 700 + 700) % 700 - 100} y={520} width={120} height={16} rx={6} fill="#ffe28a" opacity={0.8} />)}
        <rect x={60 + i * 520} y={380} width={440} height={330} rx={40} fill="url(#reflet)" />
      </g>
    ))}
    <defs><linearGradient id="reflet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.18} /><stop offset="0.5" stopColor="#fff" stopOpacity={0} /></linearGradient></defs>
    {[40, 540, 1040].map((x, i) => <rect key={i} x={x - 9} y={0} width={18} height={SOL_Y + 60} fill="#c9ced6" stroke={T} strokeWidth={3} />)}
    <rect x={0} y={760} width={W} height={160} fill="#f4f1e8" stroke={T} strokeWidth={3} />
    {['PUB', 'TON AVENIR ?', 'SOLDES'].map((t, i) => <g key={i}><rect x={40 + i * 350} y={780} width={300} height={120} rx={8} fill={[C.rouge, C.vert, C.or][i]} stroke={T} strokeWidth={3} /><text x={190 + i * 350} y={855} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={34} fill="#fff">{t}</text></g>)}
    <g stroke={T} strokeWidth={4}>
      {[0, 1].map((i) => <g key={i}><rect x={i * 620} y={SOL_Y - 150} width={460} height={60} rx={20} fill="#2a9d8f" /><rect x={i * 620} y={SOL_Y - 300} width={460} height={160} rx={24} fill="#35b3a3" /></g>)}
    </g>
    <rect y={SOL_Y - 90} width={W} height={H - SOL_Y + 90} fill="#8b929e" />
    {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={(i * 73) % W} cy={SOL_Y + 20 + ((i * 41) % 500)} r={4} fill="#7a818c" />)}
  </g>
);

const Restaurant: React.FC<P> = ({ f, nuit, tableau }) => (
  <g>
    <MurInterieur couleur="#e8cfa8" nuit={nuit} />
    <rect y={0} width={W} height={140} fill="#7a2e2e" />
    <text x={540} y={100} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={60} fill="#f4c430">{tableau || 'CHEZ MARCEL'}</text>
    <Cadre x={110} y={360} /><Cadre x={760} y={340} />
    <g stroke={T} strokeWidth={3}>
      <rect x={380} y={330} width={300} height={260} fill={C.boisFonce} />
      {[0, 1, 2].map((r) => Array.from({ length: 6 }).map((_, c) => <g key={`${r}${c}`}><rect x={395 + c * 47} y={350 + r * 80} width={18} height={50} rx={6} fill={['#5c1a2a', '#2f5d3a', '#7a4b2a'][(r + c) % 3]} /><rect x={400 + c * 47} y={340 + r * 80} width={8} height={14} fill="#c9ced6" /></g>))}
      {[0, 1, 2].map((r) => <rect key={r} x={380} y={400 + r * 80} width={300} height={10} fill="#5d3e2c" />)}
    </g>
    {[200, 820].map((x, i) => (
      <g key={i} stroke={T} strokeWidth={4}>
        <path d={`M ${x - 160} ${SOL_Y - 80} L ${x + 160} ${SOL_Y - 80} L ${x + 180} ${SOL_Y + 20} L ${x - 180} ${SOL_Y + 20} Z`} fill="#fff" />
        {Array.from({ length: 6 }).map((_, k) => <rect key={k} x={x - 170 + k * 58} y={SOL_Y - 70} width={29} height={88} fill={C.rouge} opacity={0.75} strokeWidth={0} />)}
        <rect x={x - 6} y={SOL_Y - 140} width={12} height={60} fill="#fff6e0" />
        <ellipse cx={x} cy={SOL_Y - 150 + Math.sin(f / 3 + i) * 2} rx={8} ry={14} fill={C.or} strokeWidth={2} />
        <circle cx={x} cy={SOL_Y - 150} r={50} fill="url(#lueur)" strokeWidth={0} />
        <rect x={x + 60} y={SOL_Y - 140} width={20} height={60} rx={6} fill="#5c1a2a" strokeWidth={3} />
      </g>
    ))}
    <rect width={W} height={H} fill="#ffb347" opacity={0.06} />
  </g>
);

const Aeroport: React.FC<P> = ({ f, nuit, tableau }) => {
  const t = (f % 150) / 150;
  return (
    <g>
      <rect width={W} height={SOL_Y} fill={nuit ? '#1b1e3d' : '#bfe3f7'} />
      {!nuit && <Soleil f={f} />}
      <rect y={SOL_Y - 330} width={W} height={40} fill="#8b929e" />
      <g transform={`translate(${-200 + t * 1500} ${SOL_Y - 360 - t * 520}) rotate(-14)`}>
        <path d="M -120 0 Q -110 -22 -60 -22 L 110 -22 Q 140 -22 150 0 Q 140 18 110 18 L -100 18 Q -120 14 -120 0 Z" fill="#fff" stroke={T} strokeWidth={4} />
        <path d="M -20 0 L 40 -70 L 70 -70 L 40 0 Z M -20 4 L 40 60 L 64 60 L 40 4 Z M -100 -10 L -120 -60 L -96 -60 L -70 -14 Z" fill={C.bleu} stroke={T} strokeWidth={4} />
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-40 + i * 30} cy={-4} r={6} fill="#7fd0ff" />)}
      </g>
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 180} y={250} width={14} height={SOL_Y - 250} fill="#e9eef3" stroke={T} strokeWidth={3} />)}
      <rect y={230} width={W} height={30} fill="#e9eef3" stroke={T} strokeWidth={3} />
      <g stroke={T} strokeWidth={4}>
        <rect x={200} y={330} width={680} height={250} rx={10} fill="#1b1e2b" />
        <text x={540} y={380} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={34} fill="#ffd23f" strokeWidth={0}>{tableau || 'DÉPARTS'}</text>
        {['PARIS      12:05  À L\'HEURE', 'LISBONNE   12:40  EMBARQUEMENT', 'NEW YORK   13:15  RETARDÉ'].map((l, i) => <text key={i} x={230} y={430 + i * 50} fontFamily="monospace" fontSize={28} fill={i === 2 ? '#ff6b6b' : '#ffd23f'} strokeWidth={0}>{l}</text>)}
      </g>
      <rect y={SOL_Y} width={W} height={H - SOL_Y} fill="#dfe3e8" />
      {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={i * 150} y1={SOL_Y} x2={i * 150 - 80} y2={H} stroke="#c9ced6" strokeWidth={3} />)}
      <g stroke={T} strokeWidth={4}>
        {[0, 1, 2, 3].map((i) => <g key={i}><rect x={560 + i * 120} y={SOL_Y - 110} width={100} height={70} rx={14} fill="#3d4352" /><rect x={560 + i * 120} y={SOL_Y - 50} width={100} height={30} rx={8} fill="#2b2f45" /></g>)}
        <rect x={560} y={SOL_Y - 20} width={480} height={14} fill="#9aa6b8" />
      </g>
    </g>
  );
};

const Tabac: React.FC<P> = (p) => (
  <g>
    <Ciel {...p} />
    <Immeubles {...p} />
    <g stroke={T} strokeWidth={4}>
      <rect x={120} y={SOL_Y - 440} width={840} height={440} fill="#7a2e2e" />
      <rect x={160} y={SOL_Y - 320} width={420} height={300} fill={p.nuit ? '#ffd76a' : '#bfe3f7'} />
      <rect x={620} y={SOL_Y - 320} width={140} height={320} fill={C.boisFonce} />
      <rect x={800} y={SOL_Y - 320} width={120} height={200} fill={p.nuit ? '#ffd76a' : '#bfe3f7'} />
      <rect x={160} y={SOL_Y - 420} width={760} height={70} fill="#f4c430" />
    </g>
    <text x={540} y={SOL_Y - 370} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={52} fill="#7a2e2e">{p.tableau || 'TABAC · PRESSE · JEUX'}</text>
    <g transform={`translate(1010 ${SOL_Y - 560}) rotate(${Math.sin(p.f / 20) * 3})`} stroke={T} strokeWidth={4}>
      <line x1={-60} y1={-40} x2={0} y2={-40} strokeWidth={6} />
      <path d="M 0 -60 L 34 0 L 0 60 L -34 0 Z" fill={C.rouge} />
      <text x={0} y={8} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={18} fill="#fff" strokeWidth={0}>TABAC</text>
    </g>
    {[0, 1, 2, 3].map((i) => <rect key={i} x={190 + i * 95} y={SOL_Y - 260} width={70} height={90} fill={['#fff', '#ffe28a', '#cde7f0', '#f8d7da'][i]} stroke={T} strokeWidth={2} />)}
    <g stroke={T} strokeWidth={3}>
      <rect x={180} y={SOL_Y - 110} width={220} height={110} fill="#3d4352" />
      {[0, 1, 2].map((i) => <rect key={i} x={192 + i * 70} y={SOL_Y - 100} width={60} height={80} fill={['#fff', '#f4f1e8', '#fff'][i]} />)}
    </g>
    <SolRue {...p} />
  </g>
);

const SalleSport: React.FC<P> = ({ f, tableau }) => (
  <g>
    <rect width={W} height={SOL_Y} fill="#3d4352" />
    <rect x={60} y={280} width={960} height={520} fill="#9fb4c7" stroke="#c9ced6" strokeWidth={14} />
    {[200, 520, 840].map((x, i) => <g key={i} opacity={0.35}><rect x={x - 60} y={600} width={120} height={200} rx={10} fill="#5f7385" /><circle cx={x} cy={560} r={40} fill="#5f7385" /></g>)}
    <rect x={60} y={280} width={960} height={520} fill="url(#reflet2)" />
    <defs><linearGradient id="reflet2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.3} /><stop offset="0.6" stopColor="#fff" stopOpacity={0} /></linearGradient></defs>
    <text x={540} y={262} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={48} fill={C.or}>{tableau || 'NO PAIN NO GAIN'}</text>
    <rect y={SOL_Y} width={W} height={H - SOL_Y} fill="#2b2f45" />
    {Array.from({ length: 4 }).map((_, i) => <rect key={i} x={i * 280} y={SOL_Y + 20} width={260} height={160} fill="#3a3f55" />)}
    <g stroke={T} strokeWidth={4}>
      <rect x={40} y={SOL_Y - 300} width={260} height={20} fill="#9aa6b8" /><rect x={40} y={SOL_Y - 170} width={260} height={20} fill="#9aa6b8" />
      <rect x={50} y={SOL_Y - 300} width={16} height={310} fill="#6b7689" /><rect x={274} y={SOL_Y - 300} width={16} height={310} fill="#6b7689" />
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x={80 + i * 52} y={SOL_Y - 326} width={36} height={24} rx={6} fill={[C.rouge, C.bleu, C.or, C.vert][i]} /><rect x={80 + i * 52} y={SOL_Y - 196} width={36} height={24} rx={6} fill={[C.vert, C.or, C.bleu, C.rouge][i]} /></g>)}
    </g>
    <g stroke={T} strokeWidth={4}>
      <path d={`M 760 ${SOL_Y} L 1040 ${SOL_Y} L 1040 ${SOL_Y - 40} L 760 ${SOL_Y - 20} Z`} fill="#3d4352" />
      {Array.from({ length: 7 }).map((_, i) => <line key={i} x1={770 + ((i * 40 + f * 6) % 270)} y1={SOL_Y - 30} x2={770 + ((i * 40 + f * 6) % 270)} y2={SOL_Y - 6} stroke="#6b7689" strokeWidth={3} />)}
      <rect x={990} y={SOL_Y - 260} width={20} height={230} fill="#6b7689" />
      <rect x={940} y={SOL_Y - 290} width={90} height={50} rx={8} fill="#1b1e2b" />
      <text x={985} y={SOL_Y - 256} textAnchor="middle" fontFamily="monospace" fontSize={22} fill="#44ff9a" strokeWidth={0}>{(8 + (f % 300) / 100).toFixed(1)}</text>
    </g>
  </g>
);


const Toits: React.FC<P> = (p) => (
  <g>
    <Ciel {...p} />
    {!p.nuit && <Soleil f={p.f} />}
    <g fill={p.nuit ? '#2f3460' : '#9fb8cc'} opacity={0.85}>
      <path d={`M 760 ${SOL_Y - 400} L 800 ${SOL_Y - 1020} L 840 ${SOL_Y - 400} Z`} />
      <path d={`M 770 ${SOL_Y - 600} L 830 ${SOL_Y - 600} L 836 ${SOL_Y - 570} L 764 ${SOL_Y - 570} Z`} />
      <path d={`M 720 ${SOL_Y - 400} Q 800 ${SOL_Y - 560} 880 ${SOL_Y - 400} Z`} />
      <rect x={0} y={SOL_Y - 500} width={W} height={120} />
    </g>
    {p.nuit && <circle cx={800} cy={SOL_Y - 1020} r={12} fill="#ffe28a" opacity={(p.f % 30) < 15 ? 1 : 0.3} />}
    {!p.nuit && <Oiseaux f={p.f} />}
    {[0, 1, 2, 3].map((i) => (
      <g key={i} stroke={T} strokeWidth={3}>
        <path d={`M ${i * 290 - 60} ${SOL_Y - 380 + (i % 2) * 40} L ${i * 290 + 120} ${SOL_Y - 470 + (i % 2) * 40} L ${i * 290 + 300} ${SOL_Y - 380 + (i % 2) * 40} L ${i * 290 + 300} ${SOL_Y} L ${i * 290 - 60} ${SOL_Y} Z`} fill={p.nuit ? '#4a4f7a' : '#8a9bb0'} />
        {[0, 1].map((k) => <rect key={k} x={i * 290 + 20 + k * 110} y={SOL_Y - 380 + (i % 2) * 40} width={60} height={70} fill={p.nuit ? '#ffd76a' : '#bfe3f7'} />)}
        <rect x={i * 290 + 180} y={SOL_Y - 520 + (i % 2) * 40} width={46} height={90} fill="#b5654a" />
        {[0, 1, 2].map((k) => <rect key={k} x={i * 290 + 184 + k * 14} y={SOL_Y - 540 + (i % 2) * 40} width={10} height={22} fill="#d98a5f" />)}
      </g>
    ))}
    <rect y={SOL_Y} width={W} height={H - SOL_Y} fill={p.nuit ? '#3a3f66' : '#7d8ea3'} />
    {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={0} y1={SOL_Y + 30 + i * 70} x2={W} y2={SOL_Y + 10 + i * 70} stroke="rgba(0,0,0,0.12)" strokeWidth={4} />)}
    <rect y={SOL_Y - 10} width={W} height={22} fill="#5f6f84" stroke={T} strokeWidth={3} />
  </g>
);

const PoleNord: React.FC<P> = ({ f, nuit, tableau }) => (
  <g>
    <rect width={W} height={SOL_Y} fill={nuit ? '#141a3a' : '#bcd9ef'} />
    {nuit && [0, 1, 2].map((i) => <path key={i} d={`M -100 ${300 + i * 60} Q 540 ${150 + i * 40 + Math.sin(f / 30 + i) * 40} 1180 ${320 + i * 50}`} stroke={['#44ff9a', '#7fe7ff', '#b48cff'][i]} strokeWidth={50} fill="none" opacity={0.25} />)}
    <path d={`M 0 ${SOL_Y - 300} L 200 ${SOL_Y - 620} L 380 ${SOL_Y - 320} L 600 ${SOL_Y - 700} L 860 ${SOL_Y - 300} L 1080 ${SOL_Y - 560} L 1080 ${SOL_Y} L 0 ${SOL_Y} Z`} fill={nuit ? '#3a4470' : '#e8f1f8'} stroke={T} strokeWidth={3} />
    <g stroke={T} strokeWidth={4}>
      <rect x={140} y={SOL_Y - 380} width={520} height={380} fill="#b5654a" />
      <path d={`M 100 ${SOL_Y - 380} L 400 ${SOL_Y - 560} L 700 ${SOL_Y - 380} Z`} fill="#fff" />
      <rect x={340} y={SOL_Y - 220} width={120} height={220} fill={C.vert} />
      <rect x={180} y={SOL_Y - 300} width={110} height={90} fill="#ffd76a" /><rect x={510} y={SOL_Y - 300} width={110} height={90} fill="#ffd76a" />
      <rect x={180} y={SOL_Y - 470} width={440} height={60} fill={C.rouge} />
    </g>
    <text x={400} y={SOL_Y - 428} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={38} fill="#fff">{tableau || 'ATELIER DES LUTINS'}</text>
    <g transform="translate(860 0)" stroke={T} strokeWidth={4}>
      <rect x={-14} y={SOL_Y - 320} width={28} height={330} fill="#fff" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-14} y={SOL_Y - 310 + i * 64} width={28} height={26} fill={C.rouge} strokeWidth={0} />)}
      <circle cx={0} cy={SOL_Y - 330} r={20} fill={C.or} />
    </g>
    <rect y={SOL_Y} width={W} height={H - SOL_Y} fill={nuit ? '#c9d4e8' : '#f7fbff'} />
    {Array.from({ length: 50 }).map((_, i) => <circle key={i} cx={(i * 211) % W} cy={((i * 97 + f * (1 + (i % 3))) % SOL_Y)} r={3 + (i % 4)} fill="#fff" opacity={0.9} />)}
  </g>
);

export const DECORS: Record<string, React.FC<P>> = {
  bureau: Bureau, open_space: OpenSpace, reunion: Reunion, rue: Rue, agence: Agence, appartement: Appartement,
  villa: Villa, serveurs: Serveurs, cuisine: Cuisine, chambre: Chambre, cafe: Cafe, banque: Banque, parc: Parc, metro: Metro,
  toits: Toits, pole_nord: PoleNord, restaurant: Restaurant, aeroport: Aeroport, tabac: Tabac, salle_sport: SalleSport, formation: Formation, magasin: Magasin, hopital: Hopital, usine: Usine, chantier: Chantier, plage: Plage,
};

export const Decor: React.FC<{ nom: string } & P> = ({ nom, ...p }) => {
  const D = DECORS[nom] ?? Bureau;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="rayon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe8" stopOpacity={0.55} />
          <stop offset="1" stopColor="#fffbe8" stopOpacity={0} />
        </linearGradient>
        <radialGradient id="lueur">
          <stop offset="0" stopColor="#ffe28a" stopOpacity={0.55} />
          <stop offset="1" stopColor="#ffe28a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="solgrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0.12} />
          <stop offset="0.25" stopColor="#000" stopOpacity={0} />
        </linearGradient>
      </defs>
      <D {...p} />
    </svg>
  );
};
