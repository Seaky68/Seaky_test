import React from 'react';
import { C, H, W } from './theme';

const T = C.trait;

// Dégradés de volume (lumière en haut à gauche, ombre en bas à droite), réutilisés par les personnages et les animaux
export const Volumes: React.FC = () => (
  <defs>
    <radialGradient id="volTete" cx="0.32" cy="0.28" r="0.85">
      <stop offset="0" stopColor="#fff" stopOpacity={0.32} />
      <stop offset="0.45" stopColor="#fff" stopOpacity={0} />
      <stop offset="1" stopColor="#1a1030" stopOpacity={0.22} />
    </radialGradient>
    <linearGradient id="volCorps" x1="0" y1="0" x2="1" y2="0.3">
      <stop offset="0" stopColor="#fff" stopOpacity={0.18} />
      <stop offset="0.45" stopColor="#fff" stopOpacity={0} />
      <stop offset="1" stopColor="#1a1030" stopOpacity={0.2} />
    </linearGradient>
    <linearGradient id="volJambe" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#fff" stopOpacity={0.12} />
      <stop offset="1" stopColor="#000" stopOpacity={0.18} />
    </linearGradient>
  </defs>
);

const EXTERIEURS = new Set(['rue', 'parc', 'tabac', 'chantier', 'villa', 'plage', 'agence', 'toits', 'pole_nord']);

// Éléments flous au premier plan, aux bords de l'image : ils donnent l'impression de profondeur quand la caméra bouge
export const PremierPlan: React.FC<{ decor: string; f: number; nuit?: boolean }> = ({ decor, f, nuit }) => {
  const sombre = nuit ? 0.55 : 1;
  if (EXTERIEURS.has(decor)) {
    const vent = Math.sin(f / 22) * 4;
    const feuilles = decor === 'pole_nord' ? '#e8f1f8' : decor === 'plage' ? '#3f8f4f' : '#4c8f55';
    return (
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, opacity: sombre }}>
        <g transform={`rotate(${vent} -40 -40)`}>
          {[[-60, 60, 150], [60, -20, 130], [150, 40, 110], [-20, 190, 120]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? feuilles : '#3d7a47'} />)}
        </g>
        <g transform={`rotate(${-vent} 1120 1960)`}>
          {[[1040, 1880, 170], [940, 1960, 140], [1120, 1720, 120]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#3d7a47' : feuilles} />)}
        </g>
        <g>{[[-30, 1900, 150], [90, 1990, 120]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={decor === 'plage' ? '#e9d29a' : '#5a9a5f'} />)}</g>
      </svg>
    );
  }
  if (decor === 'metro' || decor === 'aeroport') {
    return (
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <rect x={-30} y={-20} width={70} height={H + 40} rx={20} fill="#c9ced6" stroke={T} strokeWidth={6} />
        <rect x={960} y={1700} width={200} height={300} rx={30} fill={decor === 'metro' ? '#2a9d8f' : '#3d4352'} />
      </svg>
    );
  }
  if (decor === 'serveurs') {
    return (
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        <rect x={-60} y={-40} width={170} height={H + 80} fill="#262f4d" />
        {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={60} cy={80 + i * 130} r={12} fill={(i + Math.floor(f / 8)) % 3 ? '#38e1ff' : '#1c6b7a'} />)}
      </svg>
    );
  }
  // intérieurs : plante en bas à gauche, abat-jour en haut à droite, coin de meuble en bas à droite
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, opacity: sombre }}>
      <g transform={`rotate(${Math.sin(f / 30) * 2} -40 1980)`}>
        {[-40, -10, 25, 60].map((a, i) => <ellipse key={i} cx={40 + i * 18} cy={1760} rx={46} ry={170} fill={i % 2 ? '#4c9a5a' : '#3d7a47'} transform={`rotate(${a} 40 1960)`} />)}
      </g>
      <path d="M 900 -20 L 1120 -20 L 1120 150 Q 1010 230 900 150 Z" fill={nuit ? '#ffe28a' : '#f2e6c9'} />
      <rect x={880} y={1800} width={260} height={160} rx={24} fill={C.boisFonce} />
    </svg>
  );
};
