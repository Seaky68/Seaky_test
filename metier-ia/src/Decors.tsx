import React from 'react';
import { random } from 'remotion';
import { C, H, SOL_Y, W, POLICE_TITRE } from './theme';

const T = C.trait;
type P = { f: number; nuit?: boolean; tableau?: string };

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
  </g>
);

const MurInterieur: React.FC<{ couleur?: string; parquet?: boolean; nuit?: boolean }> = ({ couleur = C.mur, parquet = true, nuit }) => (
  <g>
    <rect width={W} height={SOL_Y} fill={nuit ? '#5d5a72' : couleur} />
    <rect y={SOL_Y - 30} width={W} height={30} fill={nuit ? '#4a4860' : C.murOmbre} stroke={T} strokeWidth={2} />
    {parquet ? (
      <g>
        <rect y={SOL_Y} width={W} height={H - SOL_Y} fill={nuit ? '#8a6f55' : '#cdb38f'} />
        {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={i * 135} y1={SOL_Y} x2={i * 135 - 60} y2={H} stroke="#b39672" strokeWidth={3} />)}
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
    <Cadre x={120} y={470} />
    <BureauMeuble x={60} f={f} ecran={tableau} />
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
    <rect x={60} y={420} width={960} height={110} rx={8} fill="#2a9d8f" opacity={0.18} />
    <text x={540} y={495} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={56} fill="#2a9d8f" opacity={0.7}>{tableau || 'OPEN SPACE'}</text>
    {[30, 370, 710].map((x, i) => (
      <g key={i} transform={`translate(${x} ${-60}) scale(0.88)`}><BureauMeuble x={0} f={f + i * 7} /></g>
    ))}
  </g>
);

const Reunion: React.FC<P> = ({ f, nuit, tableau }) => (
  <g>
    <MurInterieur couleur="#e9e2d6" nuit={nuit} />
    <Ecran x={150} y={330} w={780} h={470} f={f} texte={tableau} graphe={!tableau} />
    <rect x={120} y={SOL_Y - 60} width={840} height={36} rx={8} fill={C.boisFonce} stroke={T} strokeWidth={4} />
    <Plante x={70} y={SOL_Y + 10} />
  </g>
);

const Rue: React.FC<P> = (p) => (<g><Ciel {...p} /><Immeubles {...p} /><SolRue {...p} /></g>);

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

const Appartement: React.FC<P> = ({ nuit }) => (
  <g>
    <MurInterieur couleur="#efe3d0" nuit={nuit} />
    <FenetreVille x={590} y={400} w={380} h={440} nuit={nuit} />
    <Cadre x={110} y={500} />
    <g>
      <rect x={60} y={SOL_Y - 200} width={440} height={140} rx={30} fill="#5b7bd5" stroke={T} strokeWidth={4} />
      <rect x={40} y={SOL_Y - 130} width={480} height={100} rx={26} fill="#6f8de0" stroke={T} strokeWidth={4} />
      <rect x={60} y={SOL_Y - 30} width={22} height={40} fill={T} /><rect x={478} y={SOL_Y - 30} width={22} height={40} fill={T} />
    </g>
    <g>
      <line x1={560} y1={SOL_Y + 10} x2={560} y2={SOL_Y - 300} stroke={T} strokeWidth={6} />
      <path d={`M 510 ${SOL_Y - 300} L 610 ${SOL_Y - 300} L 590 ${SOL_Y - 380} L 530 ${SOL_Y - 380} Z`} fill={nuit ? '#ffe28a' : '#f6efd9'} stroke={T} strokeWidth={4} />
    </g>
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

const Formation: React.FC<P> = ({ tableau }) => (
  <g>
    <MurInterieur couleur="#efe6d4" />
    <rect x={150} y={400} width={780} height={440} rx={10} fill="#2f6b4f" stroke={C.boisFonce} strokeWidth={22} />
    <text x={540} y={640} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={Math.min(90, 1400 / Math.max(6, (tableau || 'FORMATION').length))} fill="#f3f3e8">{tableau || 'FORMATION'}</text>
    <rect x={160} y={840} width={760} height={18} fill={C.boisFonce} />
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

export const DECORS: Record<string, React.FC<P>> = {
  bureau: Bureau, open_space: OpenSpace, reunion: Reunion, rue: Rue, agence: Agence, appartement: Appartement,
  serveurs: Serveurs, formation: Formation, magasin: Magasin, hopital: Hopital, usine: Usine, chantier: Chantier, plage: Plage,
};

export const Decor: React.FC<{ nom: string } & P> = ({ nom, ...p }) => {
  const D = DECORS[nom] ?? Bureau;
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}><D {...p} /></svg>;
};
