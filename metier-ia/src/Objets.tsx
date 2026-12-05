import React from 'react';
import { random } from 'remotion';
import { C, POLICE_TITRE } from './theme';

const T = C.trait;
type Dessin = (f: number) => React.ReactNode;

// Chaque objet est dessiné centré en (0,0), dans une boîte d'environ 120 × 120.
export const OBJETS: Record<string, Dessin> = {
  cigarette: (f) => (
    <g transform="rotate(-20)">
      {[0, 1].map((i) => (
        <path key={i} d={`M 62 ${-8 - i * 6} q 10 -14 0 -28 q -10 -14 0 -28`} stroke="#c9ccd3" strokeWidth={5} fill="none" strokeLinecap="round"
          opacity={0.5 + 0.3 * Math.sin(f / 7 + i)} transform={`translate(${i * 8} ${-((f * 1.2 + i * 14) % 22)})`} />
      ))}
      <rect x={-62} y={-9} width={34} height={18} rx={3} fill="#e3a35b" stroke={T} strokeWidth={3} />
      {[0, 1, 2].map((i) => <circle key={i} cx={-54 + i * 10} cy={(i % 2) * 6 - 3} r={2} fill="#b87a3a" />)}
      <rect x={-28} y={-9} width={86} height={18} fill="#fbfbf8" stroke={T} strokeWidth={3} />
      <rect x={56} y={-9} width={8} height={18} fill="#ff6b35" />
      <circle cx={62} cy={0} r={5 + Math.sin(f / 3)} fill="#ffd23f" opacity={0.9} />
    </g>
  ),
  paquet: () => (
    <g>
      {[-22, 0, 22].map((x, i) => <rect key={i} x={x - 8} y={-78 + (i % 2) * 8} width={16} height={40} fill={i === 1 ? '#fbfbf8' : '#e3a35b'} stroke={T} strokeWidth={2.5} />)}
      <rect x={-44} y={-48} width={88} height={108} rx={6} fill="#fbfbf8" stroke={T} strokeWidth={4} />
      <rect x={-44} y={-48} width={88} height={34} fill={C.rouge} stroke={T} strokeWidth={4} />
      <rect x={-36} y={2} width={72} height={46} fill="#222" />
      <text x={0} y={22} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={14} fill="#fff">FUMER</text>
      <text x={0} y={40} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={14} fill="#fff">TUE</text>
    </g>
  ),
  billet: (f) => (
    <g transform={`rotate(${Math.sin(f / 9) * 4})`}>
      <rect x={-66} y={-36} width={132} height={72} rx={8} fill="#8fd18a" stroke={T} strokeWidth={4} />
      <rect x={-56} y={-26} width={112} height={52} rx={5} fill="none" stroke="#4f9a4a" strokeWidth={3} />
      <circle cx={0} cy={0} r={20} fill="#bfe8b8" stroke="#4f9a4a" strokeWidth={3} />
      <text x={0} y={9} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={26} fill="#2f6b2b">€</text>
      <text x={-44} y={-8} fontFamily={POLICE_TITRE} fontSize={18} fill="#2f6b2b">50</text>
      <text x={30} y={22} fontFamily={POLICE_TITRE} fontSize={18} fill="#2f6b2b">50</text>
    </g>
  ),
  liasse: () => (
    <g>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-66 + i * 2} y={-30 + i * -8} width={132} height={70} rx={8} fill={i === 3 ? '#8fd18a' : '#7cc076'} stroke={T} strokeWidth={3.5} />)}
      <rect x={-12} y={-56} width={26} height={74} fill="#f4e9c8" stroke={T} strokeWidth={3} />
      <text x={30} y={20} fontFamily={POLICE_TITRE} fontSize={26} fill="#2f6b2b">€</text>
    </g>
  ),
  piece: (f) => {
    const sx = Math.abs(Math.cos(f / 6));
    return (
      <g transform={`scale(${0.25 + 0.75 * sx} 1)`}>
        <circle r={46} fill="#f4c430" stroke={T} strokeWidth={4} />
        <circle r={34} fill="none" stroke="#d9a400" strokeWidth={4} />
        <text x={0} y={16} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={46} fill="#b8860b">€</text>
        <path d="M -30 -20 Q -20 -36 0 -40" stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
      </g>
    );
  },
  tirelire: () => (
    <g>
      <ellipse cx={0} cy={8} rx={66} ry={50} fill="#f7a8c4" stroke={T} strokeWidth={4} />
      <rect x={-12} y={-44} width={24} height={7} rx={3} fill={T} />
      <ellipse cx={62} cy={6} rx={16} ry={14} fill="#f48fb1" stroke={T} strokeWidth={3.5} />
      <circle cx={58} cy={4} r={3} fill={T} /><circle cx={66} cy={4} r={3} fill={T} />
      <circle cx={34} cy={-12} r={5} fill={T} />
      <path d="M 18 -40 L 30 -60 L 38 -36 Z" fill="#f48fb1" stroke={T} strokeWidth={3} />
      {[-40, -14, 14, 40].map((x, i) => <rect key={i} x={x - 9} y={48} width={18} height={20} rx={4} fill="#f48fb1" stroke={T} strokeWidth={3} />)}
      <path d="M -66 0 q -16 -6 -10 -18" stroke={T} strokeWidth={3.5} fill="none" />
    </g>
  ),
  telephone: (f) => (
    <g>
      <rect x={-36} y={-66} width={72} height={132} rx={14} fill="#1f2433" stroke={T} strokeWidth={4} />
      <rect x={-29} y={-54} width={58} height={104} rx={6} fill="#4fa3e0" />
      {[0, 1, 2].map((i) => <rect key={i} x={-23} y={-44 + i * 30} width={46} height={22} rx={5} fill="#fff" opacity={(f / 10 + i) % 3 < 2 ? 0.95 : 0.5} />)}
      <circle cx={30} cy={-60} r={12} fill={C.rouge} stroke={T} strokeWidth={2.5} />
      <text x={30} y={-55} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={14} fill="#fff">{3 + (Math.floor(f / 20) % 7)}</text>
    </g>
  ),
  cafe: (f) => (
    <g>
      {[0, 1].map((i) => <path key={i} d={`M ${-10 + i * 18} -50 q 10 -14 0 -26 q -10 -14 0 -26`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.4 + 0.4 * Math.sin(f / 8 + i * 2)} />)}
      <path d="M -40 -40 L 40 -40 L 32 40 L -32 40 Z" fill="#fff" stroke={T} strokeWidth={4} />
      <path d="M 38 -24 q 26 2 20 26 q -4 14 -24 12" fill="none" stroke={T} strokeWidth={4} />
      <rect x={-36} y={-20} width={72} height={18} fill="#c97b49" />
      <ellipse cx={0} cy={46} rx={56} ry={10} fill="#e9e2d2" stroke={T} strokeWidth={3} />
    </g>
  ),
  verre_vin: () => (
    <g>
      <path d="M -36 -62 L 36 -62 Q 40 6 0 12 Q -40 6 -36 -62 Z" fill="rgba(220,235,255,0.6)" stroke={T} strokeWidth={4} />
      <path d="M -37 -30 L 37 -30 Q 36 6 0 10 Q -36 6 -37 -30 Z" fill="#8e1b3a" />
      <rect x={-4} y={12} width={8} height={44} fill="#dfe8f5" stroke={T} strokeWidth={3} />
      <ellipse cx={0} cy={58} rx={30} ry={8} fill="#dfe8f5" stroke={T} strokeWidth={3} />
      <path d="M -26 -54 Q -28 -30 -20 -16" stroke="#fff" strokeWidth={4} fill="none" opacity={0.7} />
    </g>
  ),
  biere: (f) => (
    <g>
      <rect x={-40} y={-44} width={80} height={104} rx={8} fill="#f2b43c" stroke={T} strokeWidth={4} />
      <path d="M 40 -24 q 30 0 30 30 q 0 28 -30 28" fill="none" stroke={T} strokeWidth={8} />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={-20 + i * 13} cy={40 - ((f * 2 + i * 13) % 70)} r={3} fill="#fff4c0" />)}
      <path d="M -46 -44 q 0 -26 22 -22 q 8 -16 26 -8 q 20 -10 26 8 q 18 2 16 22 Z" fill="#fff" stroke={T} strokeWidth={4} />
    </g>
  ),
  pizza: () => (
    <g>
      <path d="M -60 -50 Q 0 -74 60 -50 L 0 66 Z" fill="#f6c453" stroke={T} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -60 -50 Q 0 -74 60 -50 L 54 -38 Q 0 -60 -54 -38 Z" fill="#d9944a" stroke={T} strokeWidth={3} />
      {[[-18, -26], [16, -20], [0, 8], [-6, 34]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} fill={C.rouge} stroke={T} strokeWidth={2} />)}
    </g>
  ),
  livraison: () => (
    <g>
      <rect x={-56} y={-50} width={112} height={100} rx={10} fill="#2ec4b6" stroke={T} strokeWidth={4} />
      <path d="M -34 -50 Q -34 -86 0 -86 Q 34 -86 34 -50" fill="none" stroke={T} strokeWidth={8} />
      <circle cx={0} cy={0} r={24} fill="#fff" stroke={T} strokeWidth={3} />
      <path d="M -12 2 L -2 12 L 14 -10" stroke="#2ec4b6" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  ),
  colis: () => (
    <g>
      <path d="M -60 -30 L 0 -56 L 60 -30 L 0 -4 Z" fill="#e0b07a" stroke={T} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -60 -30 L 0 -4 L 0 64 L -60 36 Z" fill="#c9965f" stroke={T} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 60 -30 L 0 -4 L 0 64 L 60 36 Z" fill="#d9a56c" stroke={T} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -30 -43 L 30 -17 L 30 10" stroke="#f4e9c8" strokeWidth={10} fill="none" />
    </g>
  ),
  carte_bancaire: () => (
    <g transform="rotate(-8)">
      <rect x={-70} y={-44} width={140} height={88} rx={10} fill="#2b47c9" stroke={T} strokeWidth={4} />
      <rect x={-70} y={-24} width={140} height={16} fill="#1b2a7a" />
      <rect x={-54} y={2} width={30} height={22} rx={4} fill="#f4c430" stroke={T} strokeWidth={2} />
      <circle cx={40} cy={24} r={12} fill={C.rouge} opacity={0.9} /><circle cx={54} cy={24} r={12} fill={C.or} opacity={0.9} />
    </g>
  ),
  facture: (f) => (
    <g transform={`rotate(${-4 + Math.sin(f / 10) * 2})`}>
      <path d="M -48 -66 L 48 -66 L 48 66 L 36 58 L 24 66 L 12 58 L 0 66 L -12 58 L -24 66 L -36 58 L -48 66 Z" fill="#fff" stroke={T} strokeWidth={4} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-36} y={-50 + i * 18} width={i % 2 ? 50 : 72} height={7} rx={3} fill="#c9ced6" />)}
      <g transform="translate(6 30) rotate(-14)"><rect x={-40} y={-14} width={80} height={28} rx={5} fill="none" stroke={C.rouge} strokeWidth={4} />
        <text x={0} y={7} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={18} fill={C.rouge}>À PAYER</text></g>
    </g>
  ),
  ordinateur: (f) => (
    <g>
      <rect x={-66} y={-56} width={132} height={86} rx={8} fill="#2b2f45" stroke={T} strokeWidth={4} />
      <rect x={-58} y={-48} width={116} height={70} rx={4} fill="#e9f4ff" />
      {[0, 1, 2].map((i) => <rect key={i} x={-48} y={-38 + i * 18} width={(f * 3 + i * 40) % 96} height={8} rx={3} fill={i === 1 ? C.bleu : '#9aa6b8'} />)}
      <path d="M -82 30 L 82 30 L 70 46 L -70 46 Z" fill="#9aa6b8" stroke={T} strokeWidth={4} strokeLinejoin="round" />
    </g>
  ),
  valise: () => (
    <g>
      <path d="M -20 -60 L -20 -76 L 20 -76 L 20 -60" fill="none" stroke={T} strokeWidth={7} />
      <rect x={-56} y={-60} width={112} height={120} rx={14} fill="#f28c38" stroke={T} strokeWidth={4} />
      {[-28, 0, 28].map((x, i) => <line key={i} x1={x} y1={-52} x2={x} y2={52} stroke="#c96a20" strokeWidth={5} />)}
      <circle cx={-40} cy={64} r={8} fill={T} /><circle cx={40} cy={64} r={8} fill={T} />
      <rect x={14} y={-40} width={34} height={22} rx={3} fill="#fff" transform="rotate(10 30 -30)" />
    </g>
  ),
  voiture: (f) => (
    <g>
      <path d="M -80 20 L -80 -4 Q -76 -16 -60 -18 L -36 -46 Q -30 -52 -20 -52 L 30 -52 Q 40 -52 46 -44 L 64 -18 Q 82 -14 84 0 L 84 20 Z" fill={C.rouge} stroke={T} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -28 -42 L -10 -42 L -10 -20 L -46 -20 Z M 0 -42 L 28 -42 Q 34 -42 38 -36 L 50 -20 L 0 -20 Z" fill="#bfe3f7" stroke={T} strokeWidth={3} />
      {[-48, 50].map((x, i) => <g key={i} transform={`translate(${x} 22) rotate(${f * 8})`}><circle r={20} fill="#2b2f45" stroke={T} strokeWidth={3} /><circle r={8} fill="#c9ced6" /><line x1={-8} y1={0} x2={8} y2={0} stroke={T} strokeWidth={3} /></g>)}
      <rect x={72} y={-10} width={12} height={8} rx={2} fill="#ffe28a" />
    </g>
  ),
  maison: () => (
    <g>
      <path d="M -70 -6 L 0 -66 L 70 -6 Z" fill={C.rouge} stroke={T} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-56} y={-8} width={112} height={74} fill="#f4ecdc" stroke={T} strokeWidth={4} />
      <rect x={-14} y={20} width={28} height={46} fill={C.boisFonce} stroke={T} strokeWidth={3} />
      <rect x={-46} y={8} width={24} height={22} fill="#bfe3f7" stroke={T} strokeWidth={3} /><rect x={22} y={8} width={24} height={22} fill="#bfe3f7" stroke={T} strokeWidth={3} />
      <rect x={30} y={-58} width={16} height={30} fill="#8a5a3b" stroke={T} strokeWidth={3} />
    </g>
  ),
  cle: () => (
    <g transform="rotate(-30)">
      <circle cx={-40} cy={0} r={28} fill="#f4c430" stroke={T} strokeWidth={4} />
      <circle cx={-40} cy={0} r={10} fill="#fffaf0" stroke={T} strokeWidth={3} />
      <rect x={-14} y={-8} width={84} height={16} fill="#f4c430" stroke={T} strokeWidth={4} />
      <rect x={44} y={8} width={10} height={16} fill="#f4c430" stroke={T} strokeWidth={3} /><rect x={58} y={8} width={10} height={22} fill="#f4c430" stroke={T} strokeWidth={3} />
    </g>
  ),
  cadeau: (f) => (
    <g transform={`rotate(${Math.sin(f / 4) * 3})`}>
      <rect x={-56} y={-20} width={112} height={80} fill={C.vert} stroke={T} strokeWidth={4} />
      <rect x={-62} y={-40} width={124} height={26} fill="#3ab0a1" stroke={T} strokeWidth={4} />
      <rect x={-10} y={-40} width={20} height={100} fill={C.or} stroke={T} strokeWidth={3} />
      <path d="M 0 -40 Q -40 -80 -40 -50 Q -40 -36 0 -40 Q 40 -80 40 -50 Q 40 -36 0 -40" fill={C.or} stroke={T} strokeWidth={3} />
    </g>
  ),
  trophee: () => (
    <g>
      <path d="M -40 -60 L 40 -60 L 36 -10 Q 30 20 0 22 Q -30 20 -36 -10 Z" fill={C.or} stroke={T} strokeWidth={4} />
      <path d="M -40 -50 q -34 0 -28 26 q 6 20 32 18 M 40 -50 q 34 0 28 26 q -6 20 -32 18" fill="none" stroke={T} strokeWidth={6} />
      <rect x={-8} y={22} width={16} height={24} fill="#d9a400" stroke={T} strokeWidth={3} />
      <rect x={-34} y={46} width={68} height={18} rx={4} fill={C.boisFonce} stroke={T} strokeWidth={3} />
      <path d="M -20 -48 Q -24 -20 -14 -4" stroke="#fff" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
    </g>
  ),
  diplome: () => (
    <g transform="rotate(-18)">
      <rect x={-70} y={-20} width={140} height={40} rx={20} fill="#fffaf0" stroke={T} strokeWidth={4} />
      <ellipse cx={70} cy={0} rx={12} ry={20} fill="#f1e8d0" stroke={T} strokeWidth={3} />
      <rect x={-10} y={-21} width={20} height={42} fill={C.rouge} />
      <path d="M 0 20 L -12 50 L 0 42 L 12 50 Z" fill={C.rouge} stroke={T} strokeWidth={2} />
    </g>
  ),
  calculatrice: () => (
    <g>
      <rect x={-46} y={-62} width={92} height={124} rx={12} fill="#4a4f5a" stroke={T} strokeWidth={4} />
      <rect x={-36} y={-52} width={72} height={30} rx={4} fill="#c8e6c9" />
      <text x={30} y={-30} textAnchor="end" fontFamily="monospace" fontWeight={700} fontSize={20} fill="#2f4f2f">1426</text>
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-34 + (i % 3) * 24} y={-12 + Math.floor(i / 3) * 18} width={18} height={13} rx={3} fill={i === 11 ? C.rouge : '#e9e2d2'} />)}
    </g>
  ),
  sac_courses: () => (
    <g>
      <rect x={-6} y={-90} width={18} height={70} rx={8} fill="#e3a35b" stroke={T} strokeWidth={3} transform="rotate(14 3 -55)" />
      {[[-34, -56, '#4c9a5a'], [24, -50, C.rouge]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={16} fill={c as string} stroke={T} strokeWidth={3} />)}
      <path d="M -52 -36 L 52 -36 L 44 62 L -44 62 Z" fill="#d9c39a" stroke={T} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -28 -36 Q -28 -66 0 -66 Q 28 -66 28 -36" fill="none" stroke={T} strokeWidth={5} />
    </g>
  ),
  coeur: (f) => {
    const b = 1 + 0.12 * Math.max(0, Math.sin(f / 3)) ** 8;
    return (
      <g transform={`scale(${b})`}>
        <path d="M 0 52 C -70 6 -56 -54 0 -24 C 56 -54 70 6 0 52 Z" fill={C.rouge} stroke={T} strokeWidth={4} />
        <path d="M -30 -26 Q -44 -14 -38 4" stroke="#fff" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
      </g>
    );
  },
  poumons: (f) => {
    const r = 1 + 0.06 * Math.sin(f / 9);
    return (
      <g transform={`scale(${r})`}>
        <path d="M -6 -60 L -6 -10 M 6 -60 L 6 -10" stroke="#d8a7a7" strokeWidth={10} />
        <path d="M -10 -30 Q -60 -50 -62 10 Q -64 56 -20 56 Q -10 56 -10 30 Z" fill="#f4a3a8" stroke={T} strokeWidth={4} />
        <path d="M 10 -30 Q 60 -50 62 10 Q 64 56 20 56 Q 10 56 10 30 Z" fill="#f4a3a8" stroke={T} strokeWidth={4} />
      </g>
    );
  },
  ticket: () => (
    <g transform="rotate(6)">
      <rect x={-70} y={-44} width={140} height={88} rx={8} fill="#ffe28a" stroke={T} strokeWidth={4} />
      {[0, 1, 2].map((i) => <rect key={i} x={-56 + i * 40} y={-20} width={32} height={40} rx={4} fill={i === 2 ? '#c0c4cc' : '#fff'} stroke={T} strokeWidth={2.5} />)}
      <text x={-40} y={8} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={20} fill={C.rouge}>€</text>
      <text x={0} y={8} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={20} fill={C.vert}>★</text>
      <text x={0} y={-28} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={14} fill={T}>GRATTE !</text>
    </g>
  ),
  manette: () => (
    <g>
      <path d="M -70 -16 Q -70 -40 -44 -40 L 44 -40 Q 70 -40 70 -16 L 76 30 Q 78 50 58 50 Q 46 50 38 30 L -38 30 Q -46 50 -58 50 Q -78 50 -76 30 Z" fill="#3d4352" stroke={T} strokeWidth={4} />
      <path d="M -50 -14 h 8 v -8 h 8 v 8 h 8 v 8 h -8 v 8 h -8 v -8 h -8 Z" fill="#c9ced6" />
      {[[42, -18, C.rouge], [56, -4, C.or], [28, -4, C.vert], [42, 10, C.bleu]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={7} fill={c as string} />)}
    </g>
  ),
  reveil: (f) => (
    <g transform={`rotate(${Math.sin(f * 1.8) * 8})`}>
      <circle cx={-34} cy={-46} r={16} fill={C.or} stroke={T} strokeWidth={3} /><circle cx={34} cy={-46} r={16} fill={C.or} stroke={T} strokeWidth={3} />
      <circle r={52} fill="#fff" stroke={C.rouge} strokeWidth={10} />
      <line x1={0} y1={0} x2={0} y2={-34} stroke={T} strokeWidth={5} strokeLinecap="round" />
      <line x1={0} y1={0} x2={24} y2={8} stroke={T} strokeWidth={5} strokeLinecap="round" />
      <line x1={-30} y1={54} x2={-40} y2={68} stroke={T} strokeWidth={6} /><line x1={30} y1={54} x2={40} y2={68} stroke={T} strokeWidth={6} />
    </g>
  ),
  livre: () => (
    <g>
      <path d="M 0 -40 Q -40 -60 -76 -44 L -76 50 Q -40 34 0 54 Z" fill="#fff" stroke={T} strokeWidth={4} />
      <path d="M 0 -40 Q 40 -60 76 -44 L 76 50 Q 40 34 0 54 Z" fill="#fffaf0" stroke={T} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={-62} y1={-28 + i * 16} x2={-14} y2={-22 + i * 16} stroke="#c9ced6" strokeWidth={4} />)}
      {[0, 1, 2, 3].map((i) => <line key={i} x1={14} y1={-22 + i * 16} x2={62} y2={-28 + i * 16} stroke="#c9ced6" strokeWidth={4} />)}
    </g>
  ),
  medaille: () => (
    <g>
      <path d="M -30 -70 L -6 -10 M 30 -70 L 6 -10" stroke={C.bleu} strokeWidth={18} />
      <circle cx={0} cy={22} r={40} fill={C.or} stroke={T} strokeWidth={4} />
      <text x={0} y={36} textAnchor="middle" fontFamily={POLICE_TITRE} fontSize={40} fill="#b8860b">1</text>
    </g>
  ),
  courbe: (f) => {
    const p = Math.min(1, (f % 90) / 40);
    return (
      <g>
        <rect x={-70} y={-60} width={140} height={120} rx={10} fill="#fff" stroke={T} strokeWidth={4} />
        <polyline points="-56,40 -26,20 0,26 26,-6 52,-36" fill="none" stroke={C.vert} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={200} strokeDashoffset={200 * (1 - p)} />
        <path d="M 40 -44 L 58 -42 L 54 -24" fill="none" stroke={C.vert} strokeWidth={7} strokeLinecap="round" opacity={p} />
      </g>
    );
  },
  outil: () => (
    <g transform="rotate(-40)">
      <rect x={-10} y={-10} width={110} height={22} rx={8} fill="#9aa6b8" stroke={T} strokeWidth={4} />
      <path d="M -10 -32 Q -60 -40 -60 0 Q -60 40 -10 32 L -10 14 L -34 14 L -34 -12 L -10 -12 Z" fill="#9aa6b8" stroke={T} strokeWidth={4} />
    </g>
  ),
  croissant: () => (
    <g>
      <path d="M -70 20 Q -60 -50 0 -50 Q 60 -50 70 20 Q 50 0 36 10 Q 20 -20 0 -20 Q -20 -20 -36 10 Q -50 0 -70 20 Z" fill="#e8a94f" stroke={T} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -36 10 Q -30 -16 -16 -24 M 36 10 Q 30 -16 16 -24 M 0 -20 L 0 -48" stroke="#b87a3a" strokeWidth={4} fill="none" />
    </g>
  ),
  lit: () => (
    <g>
      <rect x={-80} y={-10} width={160} height={40} rx={8} fill="#fff" stroke={T} strokeWidth={4} />
      <rect x={-80} y={-40} width={20} height={90} fill={C.boisFonce} stroke={T} strokeWidth={3} />
      <rect x={-56} y={-26} width={44} height={20} rx={8} fill="#cfe3f7" stroke={T} strokeWidth={3} />
      <rect x={-10} y={-20} width={90} height={30} rx={6} fill="#7a9cc6" stroke={T} strokeWidth={3} />
    </g>
  ),
};

OBJETS.frigo = (f) => (
  <g>
    <rect x={-56} y={-90} width={112} height={180} rx={14} fill="#eef2f7" stroke={T} strokeWidth={4} />
    <line x1={-56} y1={-30} x2={56} y2={-30} stroke={T} strokeWidth={4} />
    <rect x={38} y={-80} width={8} height={36} rx={4} fill="#9aa6b8" /><rect x={38} y={-18} width={8} height={50} rx={4} fill="#9aa6b8" />
    {[[-30, 10, C.rouge], [0, 40, C.or], [-20, 60, C.bleu]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={(y as number) + Math.sin(f / 10 + i) * 1} r={8} fill={c as string} />)}
  </g>
);
OBJETS.caddie = (f) => (
  <g>
    <path d="M -80 -50 L -60 -50 L -40 30 L 60 30 L 76 -30 L -52 -30" fill="none" stroke={T} strokeWidth={7} strokeLinejoin="round" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-46 + i * 30} y1={-30} x2={-38 + i * 28} y2={30} stroke="#9aa6b8" strokeWidth={4} />)}
    <line x1={-48} y1={0} x2={68} y2={0} stroke="#9aa6b8" strokeWidth={4} />
    {[-30, 50].map((x, i) => <g key={i} transform={`translate(${x} 52) rotate(${f * 10})`}><circle r={12} fill="#3d4352" stroke={T} strokeWidth={3} /><line x1={-6} y1={0} x2={6} y2={0} stroke="#fff" strokeWidth={3} /></g>)}
  </g>
);
OBJETS.baguette = () => (
  <g transform="rotate(-30)">
    <rect x={-90} y={-18} width={180} height={36} rx={18} fill="#e8a94f" stroke={T} strokeWidth={4} />
    {[-50, -10, 30, 70].map((x, i) => <path key={i} d={`M ${x - 14} -8 q 14 -12 26 4`} stroke="#b87a3a" strokeWidth={5} fill="none" strokeLinecap="round" />)}
  </g>
);
OBJETS.chaussette = (f) => (
  <g transform={`rotate(${Math.sin(f / 8) * 6})`}>
    <path d="M -30 -70 L 20 -70 L 20 20 Q 20 40 50 44 Q 70 50 60 70 Q 50 80 10 74 Q -30 70 -30 30 Z" fill="#8e5bd0" stroke={T} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-34} y={-82} width={58} height={22} rx={6} fill="#fff" stroke={T} strokeWidth={4} />
    {[0, 1, 2].map((i) => <circle key={i} cx={-8 + (i % 2) * 14} cy={-30 + i * 26} r={7} fill={C.or} />)}
    <circle cx={44} cy={62} r={9} fill="#f1c27d" stroke={T} strokeWidth={2} />
  </g>
);

// Visage posé sur un objet (« objet vivant ») : yeux qui clignent, sourcils et bouche
export const VisageObjet: React.FC<{ f: number; humeur?: 'content' | 'inquiet' | 'colere' }> = ({ f, humeur = 'content' }) => {
  const cligne = f % 77 > 73;
  return (
    <g transform="translate(0 -6)">
      {[-20, 20].map((x) => cligne
        ? <line key={x} x1={x - 9} y1={0} x2={x + 9} y2={0} stroke={T} strokeWidth={4} strokeLinecap="round" />
        : <g key={x}><ellipse cx={x} cy={0} rx={11} ry={13} fill="#fff" stroke={T} strokeWidth={3} /><circle cx={x + 2} cy={2} r={6} fill={T} /><circle cx={x + 4} cy={-2} r={2.5} fill="#fff" /></g>)}
      {humeur === 'colere'
        ? <g stroke={T} strokeWidth={4} strokeLinecap="round"><line x1={-32} y1={-22} x2={-10} y2={-14} /><line x1={32} y1={-22} x2={10} y2={-14} /></g>
        : humeur === 'inquiet' ? <g stroke={T} strokeWidth={4} strokeLinecap="round"><line x1={-30} y1={-14} x2={-10} y2={-22} /><line x1={30} y1={-14} x2={10} y2={-22} /></g> : null}
      {humeur === 'content'
        ? <path d="M -14 22 Q 0 36 14 22" stroke={T} strokeWidth={4} fill="#8c2f39" strokeLinecap="round" />
        : <path d={`M -12 ${28 + Math.sin(f / 3) * 2} q 12 -10 24 0`} stroke={T} strokeWidth={4} fill="none" strokeLinecap="round" />}
    </g>
  );
};

export const NOMS_OBJETS = Object.keys(OBJETS);

export const DessinObjet: React.FC<{ nom: string; f: number; vivant?: boolean }> = ({ nom, f, vivant }) => (
  <>{(OBJETS[nom] ?? OBJETS.colis)(f)}{vivant && <VisageObjet f={f} humeur={f % 160 < 110 ? 'content' : 'inquiet'} />}</>
);

// Interdit (cercle rouge barré) : pour « tu arrêtes… »
export const Interdit: React.FC<{ p: number }> = ({ p }) => (
  <g opacity={Math.min(1, p * 2)}>
    <circle r={92} fill="none" stroke={C.rouge} strokeWidth={18} strokeDasharray={580} strokeDashoffset={580 * (1 - p)} />
    <line x1={-64} y1={-64} x2={64} y2={64} stroke={C.rouge} strokeWidth={18} strokeLinecap="round" strokeDasharray={182} strokeDashoffset={182 * (1 - Math.max(0, p * 2 - 1))} />
  </g>
);

// Plusieurs exemplaires qui tombent du ciel (billets, pièces, cœurs…)
export const Pluie: React.FC<{ nom: string; f: number }> = ({ nom, f }) => (
  <g>
    {Array.from({ length: 16 }).map((_, i) => {
      const x = 60 + random(`px${i}`) * 960;
      const v = 9 + random(`pv${i}`) * 8;
      const y = -150 - random(`py${i}`) * 700 + f * v;
      if (y > 2050) return null;
      return <g key={i} transform={`translate(${x + Math.sin(f / 8 + i) * 40} ${y}) rotate(${f * (3 + (i % 5)) + i * 50}) scale(0.7)`}><DessinObjet nom={nom} f={f + i * 5} /></g>;
    })}
  </g>
);
