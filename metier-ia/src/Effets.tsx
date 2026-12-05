import React from 'react';
import { Easing, interpolate, random } from 'remotion';
import { C, H, PIEDS_Y, POLICE_TITRE, W } from './theme';
import { DessinObjet, Interdit, Pluie } from './Objets';

const T = C.trait;
const pop = (d: number) => (d < 0 ? 0 : 1 - Math.exp(-d / 4) * Math.cos(d * 0.55)); // apparition avec rebond

// Objet posé dans la scène, selon son mode d'apparition
export const ObjetScene: React.FC<{ nom: string; mode: string; d: number; px: number; vivant?: boolean }> = ({ nom, mode, d, px, vivant }) => {
  if (d < 0 || mode === 'main') return null;
  const e = Math.max(0, pop(d));
  switch (mode) {
    case 'geant':
    case 'barre': {
      const s = 2.3 * e;
      const p = mode === 'barre' ? interpolate(d, [12, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }) : 0;
      const tremble = mode === 'barre' && d > 30 && d < 42 ? 6 * Math.sin(d * 2.5) : 0;
      return (
        <g transform={`translate(${540 + tremble} ${720 + 10 * Math.sin(d / 10)})`}>
          <circle r={150 * e} fill="#fff" opacity={0.85} stroke={T} strokeWidth={5} />
          <g transform={`scale(${s}) rotate(${Math.sin(d / 9) * 5})`}><DessinObjet nom={nom} f={d} vivant={vivant} /></g>
          {mode === 'barre' && <g transform="scale(1.55)"><Interdit p={p} /></g>}
        </g>
      );
    }
    case 'pluie':
      return <Pluie nom={nom} f={d} />;
    case 'orbite':
      return (
        <g>
          {[0, 1, 2].map((i) => {
            const a = d / 14 + (i * Math.PI * 2) / 3;
            return <g key={i} transform={`translate(${px + Math.cos(a) * 190} ${PIEDS_Y - 420 + Math.sin(a) * 60}) scale(${0.55 * e})`}><DessinObjet nom={nom} f={d + i * 9} /></g>;
          })}
        </g>
      );
    case 'jete': {
      const t = Math.min(1, d / 32);
      const x = px + 110 + t * 620;
      const y = PIEDS_Y - 330 - 380 * t + 520 * t * t;
      if (t >= 1) return null;
      return <g transform={`translate(${x} ${y}) rotate(${d * 22}) scale(0.8)`}><DessinObjet nom={nom} f={d} vivant={vivant} /></g>;
    }
    default: { // « pose » : flotte à côté du personnage
      const cote = px > 640 ? -1 : 1;
      return (
        <g transform={`translate(${px + cote * 230} ${PIEDS_Y - 500 + 14 * Math.sin(d / 10)}) scale(${1.15 * e}) rotate(${Math.sin(d / 12) * 6})`}>
          <ellipse cx={0} cy={320} rx={50} ry={10} fill="rgba(0,0,0,0.10)" />
          <DessinObjet nom={nom} f={d} vivant={vivant} />
        </g>
      );
    }
  }
};

// Effets d'ambiance sur toute la scène
export const Effet: React.FC<{ nom?: string; f: number }> = ({ nom, f }) => {
  if (!nom || nom === 'aucun') return null;
  switch (nom) {
    case 'pluie':
      return (
        <g>
          <rect width={W} height={H} fill="#1d2a44" opacity={0.18} />
          {Array.from({ length: 70 }).map((_, i) => {
            const x = random(`rx${i}`) * (W + 200) - 100;
            const y = ((random(`ry${i}`) * H + f * 46) % (H + 100)) - 100;
            return <line key={i} x1={x} y1={y} x2={x - 12} y2={y + 46} stroke="#bcd7f2" strokeWidth={3} opacity={0.7} />;
          })}
        </g>
      );
    case 'neige':
      return (
        <g>
          {Array.from({ length: 60 }).map((_, i) => {
            const x = random(`nx${i}`) * W + Math.sin(f / 20 + i) * 30;
            const y = ((random(`ny${i}`) * H + f * (2 + random(`nv${i}`) * 3)) % H);
            return <circle key={i} cx={x} cy={y} r={4 + random(`nr${i}`) * 6} fill="#fff" opacity={0.9} />;
          })}
        </g>
      );
    case 'coeurs':
    case 'etoiles':
      return (
        <g>
          {Array.from({ length: 14 }).map((_, i) => {
            const t = ((f + i * 13) % 90) / 90;
            const x = 80 + random(`cx${i}`) * 920 + Math.sin(f / 12 + i) * 25;
            const y = 1500 - t * 1200;
            const s = 0.4 + random(`cs${i}`) * 0.4;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.sin(t * Math.PI)}>
                {nom === 'coeurs'
                  ? <path d="M 0 30 C -46 0 -36 -36 0 -16 C 36 -36 46 0 0 30 Z" fill={C.rouge} stroke={T} strokeWidth={4} />
                  : <path d="M 0 -40 L 10 -12 L 40 -12 L 16 6 L 26 36 L 0 18 L -26 36 L -16 6 L -40 -12 L -10 -12 Z" fill={C.or} stroke={T} strokeWidth={4} />}
              </g>
            );
          })}
        </g>
      );
    case 'fumee':
      return (
        <g>
          {Array.from({ length: 10 }).map((_, i) => {
            const t = ((f + i * 17) % 120) / 120;
            return <circle key={i} cx={100 + random(`fx${i}`) * 880 + t * 120} cy={1300 - t * 900} r={60 + t * 140} fill="#c9ccd3" opacity={0.35 * Math.sin(t * Math.PI)} />;
          })}
        </g>
      );
    case 'eclairs': {
      const flash = f % 55 < 3;
      return (
        <g>
          <rect width={W} height={H} fill="#141733" opacity={0.25} />
          {flash && <rect width={W} height={H} fill="#fff" opacity={0.45} />}
          {flash && <path d="M 700 0 L 640 260 L 700 260 L 620 560" stroke="#fff6b0" strokeWidth={12} fill="none" />}
        </g>
      );
    }
    default:
      return null;
  }
};

// Bulles « Z », notes de musique, nuage de toux : selon l'action
export const EmoteAction: React.FC<{ action: string; f: number; x: number; y: number }> = ({ action, f, x, y }) => {
  if (action === 'dort') {
    return (
      <g fontFamily={POLICE_TITRE} fill={C.bleu} stroke={T} strokeWidth={3} paintOrder="stroke">
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 20) % 60) / 60;
          return <text key={i} x={x + 60 + t * 80} y={y - t * 160} fontSize={40 + i * 14} opacity={Math.sin(t * Math.PI)}>Z</text>;
        })}
      </g>
    );
  }
  if (action === 'danse') {
    return (
      <g>
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 18) % 54) / 54;
          return (
            <g key={i} transform={`translate(${x - 90 + i * 90 + Math.sin(f / 6 + i) * 20} ${y + 40 - t * 180})`} opacity={Math.sin(t * Math.PI)}>
              <ellipse cx={0} cy={0} rx={14} ry={10} fill={[C.rouge, C.bleu, C.vert][i]} stroke={T} strokeWidth={3} transform="rotate(-20)" />
              <line x1={12} y1={-4} x2={12} y2={-50} stroke={T} strokeWidth={5} />
              <path d="M 12 -50 q 18 6 16 22" stroke={T} strokeWidth={5} fill="none" />
            </g>
          );
        })}
      </g>
    );
  }
  if (action === 'tousse') {
    const t = (f % 24) / 24;
    return <g opacity={1 - t}>{[0, 1, 2].map((i) => <circle key={i} cx={x + 50 + t * 70 + i * 22} cy={y + 150 - i * 10} r={16 + t * 18 - i * 3} fill="#c9ccd3" stroke={T} strokeWidth={2} />)}</g>;
  }
  return null;
};

export { pop };
