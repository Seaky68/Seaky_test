import React from 'react';
import { C } from './theme';
import type { Action, Apparence, Humeur } from './types';

type Props = {
  a: Apparence;
  humeur: Humeur;
  action: Action;
  f: number; // frame locale
  x: number;
  y: number;
  echelle?: number;
  decalage?: number; // désynchronise les animations des figurants
};

const T = C.trait;

function poses(action: Action, f: number) {
  // angles en degrés (0 = bras le long du corps), dy = saut, tete = inclinaison
  let bg = 10, bd = 10, jg = 0, jd = 0, dy = 0, tete = 0, dx = 0, bgCourt = false, bdCourt = false;
  const s = Math.sin;
  switch (action) {
    case 'marche':
      jg = 22 * s(f / 4.5); jd = -jg; bg = 12 - 18 * s(f / 4.5); bd = 12 + 18 * s(f / 4.5);
      dy = -Math.abs(s(f / 4.5)) * 7; break;
    case 'saute': {
      const p = Math.abs(s(f / 7));
      dy = -p * 70; bg = 40 + p * 90; bd = 40 + p * 90; jg = -10 * p; jd = 10 * p; break;
    }
    case 'celebre': {
      const p = Math.abs(s(f / 6));
      dy = -p * 45; bg = 150 + 15 * s(f / 3); bd = 150 - 15 * s(f / 3); jg = -8; jd = 8; break;
    }
    case 'tape':
      bg = 35 + 6 * s(f * 1.3); bd = 35 + 6 * s(f * 1.3 + 2); bgCourt = true; bdCourt = true; tete = -3; break;
    case 'choque':
      bg = 155; bd = 155; bgCourt = true; bdCourt = true; dx = 3 * s(f * 2.2); break;
    case 'reflechit':
      bg = 12; bd = 150; bdCourt = true; tete = 6 + 2 * s(f / 12); break;
    case 'assis_triste':
      bg = 4; bd = 4; tete = 0; dy = 8; break;
    default:
      bg = 9 + 2 * s(f / 14); bd = 9 + 2 * s(f / 14 + 1); dy = -Math.abs(s(f / 16)) * 3;
  }
  return { bg, bd, jg, jd, dy, tete, dx, bgCourt, bdCourt };
}

const Visage: React.FC<{ humeur: Humeur; f: number; a: Apparence }> = ({ humeur, f, a }) => {
  const cligne = f % 97 > 93;
  const yy = -378;
  const oeil = (x: number) => {
    if (humeur === 'fier') return <path key={x} d={`M ${x - 9} ${yy + 2} Q ${x} ${yy - 9} ${x + 9} ${yy + 2}`} stroke={T} strokeWidth={5} fill="none" strokeLinecap="round" />;
    if (cligne) return <line key={x} x1={x - 7} y1={yy} x2={x + 7} y2={yy} stroke={T} strokeWidth={4} strokeLinecap="round" />;
    const r = humeur === 'surpris' ? 9 : 6.5;
    return <ellipse key={x} cx={x} cy={yy} rx={r} ry={r * 1.25} fill={T} />;
  };
  let bouche: React.ReactNode;
  const by = -340;
  switch (humeur) {
    case 'content': bouche = <path d={`M -18 ${by} Q 0 ${by + 20} 18 ${by}`} stroke={T} strokeWidth={5} fill="#fff" strokeLinecap="round" />; break;
    case 'fier': bouche = <path d={`M -24 ${by - 3} Q 0 ${by + 26} 24 ${by - 3} Z`} stroke={T} strokeWidth={4} fill="#fff" strokeLinejoin="round" />; break;
    case 'triste': bouche = <path d={`M -15 ${by + 8} Q 0 ${by - 6} 15 ${by + 8}`} stroke={T} strokeWidth={5} fill="none" strokeLinecap="round" />; break;
    case 'surpris': bouche = <ellipse cx={0} cy={by + 4} rx={10} ry={14} fill={T} />; break;
    case 'inquiet': bouche = <path d={`M -16 ${by + 4} q 8 -7 16 0 t 16 0`} stroke={T} strokeWidth={5} fill="none" strokeLinecap="round" />; break;
    default: bouche = <line x1={-13} y1={by + 3} x2={13} y2={by + 3} stroke={T} strokeWidth={5} strokeLinecap="round" />;
  }
  const sourcils = humeur === 'triste' || humeur === 'inquiet'
    ? <g stroke={T} strokeWidth={4.5} strokeLinecap="round"><line x1={-34} y1={-398} x2={-14} y2={-404} /><line x1={34} y1={-398} x2={14} y2={-404} /></g>
    : humeur === 'surpris' ? <g stroke={T} strokeWidth={4.5} strokeLinecap="round"><line x1={-32} y1={-408} x2={-14} y2={-410} /><line x1={32} y1={-408} x2={14} y2={-410} /></g> : null;
  return (
    <g>
      <circle cx={-42} cy={-352} r={11} fill={C.rose} opacity={0.75} />
      <circle cx={42} cy={-352} r={11} fill={C.rose} opacity={0.75} />
      {oeil(-23)}{oeil(23)}
      {sourcils}
      {a.barbe && <path d="M -58 -360 Q -55 -300 0 -297 Q 55 -300 58 -360 Q 40 -322 0 -322 Q -40 -322 -58 -360 Z" fill={a.cheveux} stroke={T} strokeWidth={3} />}
      {bouche}
      {a.lunettes && (
        <g stroke={T} strokeWidth={4} fill="rgba(255,255,255,0.25)">
          <circle cx={-23} cy={yy} r={17} /><circle cx={23} cy={yy} r={17} /><line x1={-6} y1={yy} x2={6} y2={yy} />
        </g>
      )}
    </g>
  );
};

const Cheveux: React.FC<{ a: Apparence; arriere?: boolean }> = ({ a, arriere }) => {
  const c = a.cheveux;
  if (arriere) {
    if (a.coiffure === 'long') return <path d="M -74 -390 Q -82 -290 -64 -250 L 64 -250 Q 82 -290 74 -390 Z" fill={c} stroke={T} strokeWidth={3.5} />;
    return null;
  }
  switch (a.coiffure) {
    case 'chauve':
      return <g fill={c} stroke={T} strokeWidth={3}><path d="M -70 -385 Q -74 -360 -66 -350 L -60 -380 Z" /><path d="M 70 -385 Q 74 -360 66 -350 L 60 -380 Z" /></g>;
    case 'boucle':
      return <g fill={c} stroke={T} strokeWidth={3}>{[-60, -38, -14, 12, 36, 58].map((x, i) => <circle key={i} cx={x} cy={-418 + Math.abs(x) * 0.45} r={24} />)}</g>;
    default: {
      const base = <path d="M -71 -372 Q -78 -450 0 -446 Q 78 -450 71 -372 Q 60 -404 22 -404 Q 0 -394 -20 -404 Q -58 -404 -71 -372 Z" fill={c} stroke={T} strokeWidth={3.5} strokeLinejoin="round" />;
      if (a.coiffure === 'chignon') return <g><circle cx={0} cy={-452} r={26} fill={c} stroke={T} strokeWidth={3.5} />{base}</g>;
      return base;
    }
  }
};

const Corps: React.FC<{ a: Apparence }> = ({ a }) => {
  const tenue = a.tenue ?? 'chemise';
  const torse = 'M -54 -292 Q -60 -292 -60 -280 L -50 -150 L 50 -150 L 60 -280 Q 60 -292 54 -292 Z';
  return (
    <g>
      {tenue === 'blouse' ? (
        <g>
          <path d="M -56 -292 L -66 -100 L 66 -100 L 56 -292 Z" fill="#fbfbfb" stroke={T} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -20 -292 L 0 -250 L 20 -292" fill={a.haut} stroke={T} strokeWidth={3} />
          <line x1={0} y1={-250} x2={0} y2={-100} stroke={T} strokeWidth={3} />
          <rect x={18} y={-235} width={24} height={20} rx={3} fill="none" stroke={T} strokeWidth={3} />
        </g>
      ) : (
        <g>
          <path d={torse} fill={a.haut} stroke={T} strokeWidth={4} strokeLinejoin="round" />
          {tenue === 'chemise' && <path d="M -22 -292 L 0 -262 L 22 -292" fill="#fff" stroke={T} strokeWidth={3} strokeLinejoin="round" />}
          {tenue === 'chemise' && <line x1={0} y1={-262} x2={0} y2={-152} stroke={T} strokeWidth={2.5} opacity={0.5} />}
          {tenue === 'tshirt' && <path d="M -20 -292 Q 0 -272 20 -292" fill="none" stroke={T} strokeWidth={3} />}
          {tenue === 'gilet' && <g><path d="M -52 -280 L -44 -152 L -14 -152 L -18 -288 Z M 52 -280 L 44 -152 L 14 -152 L 18 -288 Z" fill="#ff8c1a" stroke={T} strokeWidth={3} /><rect x={-50} y={-205} width={34} height={9} fill="#e8e8e8" /><rect x={16} y={-205} width={34} height={9} fill="#e8e8e8" /></g>}
          {tenue === 'tablier' && <path d="M -36 -260 L 36 -260 L 40 -130 L -40 -130 Z" fill="#f2efe6" stroke={T} strokeWidth={3} />}
        </g>
      )}
    </g>
  );
};

export const Perso: React.FC<Props> = ({ a, humeur, action, f, x, y, echelle = 1, decalage = 0 }) => {
  const ff = f + decalage;
  const p = poses(action, ff);
  const L = 128; // longueur des bras
  const bras = (cote: -1 | 1, ang: number, court: boolean) => {
    const sx = cote * 52;
    const longueur = court ? L * 0.72 : L;
    return (
      <g transform={`translate(${sx} -276) rotate(${-cote * ang})`}>
        <line x1={0} y1={0} x2={0} y2={longueur} stroke={T} strokeWidth={28} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={longueur} stroke={a.tenue === 'blouse' ? '#fbfbfb' : a.haut} strokeWidth={21} strokeLinecap="round" />
        <circle cx={0} cy={longueur + 6} r={13} fill={a.peau} stroke={T} strokeWidth={3.5} />
      </g>
    );
  };
  const jambe = (cote: -1 | 1, ang: number) => (
    <g transform={`translate(${cote * 22} -156) rotate(${ang})`}>
      <line x1={0} y1={0} x2={0} y2={140} stroke={T} strokeWidth={28} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={140} stroke={a.bas} strokeWidth={21} strokeLinecap="round" />
      <ellipse cx={cote * 8} cy={150} rx={22} ry={11} fill={T} />
    </g>
  );
  const ombre = 1 + p.dy / 140;
  return (
    <g transform={`translate(${x + p.dx} ${y}) scale(${echelle})`}>
      <ellipse cx={0} cy={4} rx={62 * ombre} ry={13 * ombre} fill="rgba(0,0,0,0.16)" />
      <g transform={`translate(0 ${p.dy})`}>
        {jambe(-1, p.jg)}{jambe(1, p.jd)}
        <Corps a={a} />
        <g transform={`rotate(${p.tete} 0 -300) translate(0 ${action === 'assis_triste' ? 14 : 0})`}>
          <Cheveux a={a} arriere />
          <rect x={-16} y={-318} width={32} height={30} fill={a.peau} stroke={T} strokeWidth={3} />
          <circle cx={0} cy={-372} r={72} fill={a.peau} stroke={T} strokeWidth={4} />
          <Visage humeur={humeur} f={ff} a={a} />
          <Cheveux a={a} />
        </g>
        {bras(-1, p.bg, p.bgCourt)}{bras(1, p.bd, p.bdCourt)}
      </g>
    </g>
  );
};
