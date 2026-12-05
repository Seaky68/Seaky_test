import React from 'react';
import { C } from './theme';
import { DessinObjet } from './Objets';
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
  objetMain?: string | null; // objet tenu dans la main droite
  retourne?: boolean; // regarde vers la gauche
};

const T = C.trait;

const assombrir = (hex: string, k = 0.82) => {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0').slice(0, 6), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

function poses(action: Action, f: number) {
  // angles en degrés : 0 = bras le long du corps, 90 = à l'horizontale vers l'extérieur, 180 = en l'air, > 180 = vers le visage
  let bg = 10, bd = 10, jg = 0, jd = 0, dy = 0, tete = 0, dx = 0, bgCourt = false, bdCourt = false, penche = 0;
  const s = Math.sin;
  switch (action) {
    case 'marche':
      jg = 22 * s(f / 4.5); jd = -jg; bg = 12 - 18 * s(f / 4.5); bd = 12 + 18 * s(f / 4.5);
      dy = -Math.abs(s(f / 4.5)) * 7; break;
    case 'court':
      jg = 38 * s(f / 2.6); jd = -jg; bg = 25 - 45 * s(f / 2.6); bd = 25 + 45 * s(f / 2.6); bgCourt = true; bdCourt = true;
      dy = -Math.abs(s(f / 2.6)) * 16; penche = 6; break;
    case 'saute': {
      const p = Math.abs(s(f / 7));
      dy = -p * 70; bg = 40 + p * 90; bd = 40 + p * 90; jg = -10 * p; jd = 10 * p; break;
    }
    case 'celebre': {
      const p = Math.abs(s(f / 6));
      dy = -p * 45; bg = 150 + 15 * s(f / 3); bd = 150 - 15 * s(f / 3); jg = -8; jd = 8; break;
    }
    case 'danse':
      dx = 22 * s(f / 6); dy = -Math.abs(s(f / 3)) * 18; tete = 8 * s(f / 6);
      bg = 90 + 60 * s(f / 6); bd = 90 - 60 * s(f / 6); jg = 14 * s(f / 3); jd = -14 * s(f / 3); penche = 5 * s(f / 6); break;
    case 'tape':
      bg = 35 + 6 * s(f * 1.3); bd = 35 + 6 * s(f * 1.3 + 2); bgCourt = true; bdCourt = true; tete = -3; break;
    case 'choque':
      bg = 135; bd = 135; bgCourt = true; bdCourt = true; dx = 3 * s(f * 2.2); break;
    case 'reflechit':
      bg = 12; bd = 200; bdCourt = true; tete = 6 + 2 * s(f / 12); break;
    case 'telephone':
      bg = 8; bd = 200; bdCourt = true; tete = -6; dy = -Math.abs(s(f / 18)) * 2; break;
    case 'boit': {
      const p = (s(f / 14) + 1) / 2;
      bg = 9; bd = 30 + p * 170; bdCourt = true; tete = -8 * p; break;
    }
    case 'applaudit':
      bg = -42 + 10 * s(f * 1.6); bd = -42 + 10 * s(f * 1.6); bgCourt = true; bdCourt = true; dy = -Math.abs(s(f / 5)) * 6; break;
    case 'salue':
      bg = 10; bd = 160 + 18 * s(f / 3); tete = 4; break;
    case 'pointe':
      bg = 10; bd = 118 + 4 * s(f / 8); tete = -5; break;
    case 'tousse':
      bg = 200; bd = 12; bgCourt = true; dx = 4 * s(f * 1.9); penche = 8 + 4 * Math.abs(s(f / 3)); tete = 8; break;
    case 'dort':
      bg = 4; bd = 4; tete = 14; dy = 2 * s(f / 20); break;
    case 'pleure':
      bg = 6; bd = 6; tete = 0; dy = 6; dx = 1.5 * s(f * 1.4); break;
    case 'assis_triste':
      bg = 4; bd = 4; tete = 0; dy = 8; break;
    default:
      bg = 9 + 2 * s(f / 14); bd = 9 + 2 * s(f / 14 + 1); dy = -Math.abs(s(f / 16)) * 3;
  }
  return { bg, bd, jg, jd, dy, tete, dx, bgCourt, bdCourt, penche };
}

const Visage: React.FC<{ humeur: Humeur; f: number; a: Apparence; action: Action }> = ({ humeur, f, a, action }) => {
  const cligne = f % 97 > 93;
  const ferme = action === 'dort';
  const yy = -378;
  const oeil = (x: number) => {
    if (ferme) return <path key={x} d={`M ${x - 10} ${yy} Q ${x} ${yy + 8} ${x + 10} ${yy}`} stroke={T} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    if (humeur === 'fier') return <path key={x} d={`M ${x - 10} ${yy + 2} Q ${x} ${yy - 10} ${x + 10} ${yy + 2}`} stroke={T} strokeWidth={5} fill="none" strokeLinecap="round" />;
    if (cligne) return <line key={x} x1={x - 8} y1={yy} x2={x + 8} y2={yy} stroke={T} strokeWidth={4} strokeLinecap="round" />;
    const r = humeur === 'surpris' ? 10 : 7.5;
    return (
      <g key={x}>
        <ellipse cx={x} cy={yy} rx={r} ry={r * 1.25} fill={T} />
        <circle cx={x + r * 0.35} cy={yy - r * 0.45} r={r * 0.38} fill="#fff" />
      </g>
    );
  };
  let bouche: React.ReactNode;
  const by = -340;
  if (action === 'dort') bouche = <ellipse cx={0} cy={by + 4} rx={6} ry={5} fill={T} />;
  else switch (humeur) {
    case 'content': bouche = <path d={`M -18 ${by} Q 0 ${by + 20} 18 ${by}`} stroke={T} strokeWidth={5} fill="#fff" strokeLinecap="round" />; break;
    case 'fier': bouche = (
      <g>
        <path d={`M -24 ${by - 3} Q 0 ${by + 28} 24 ${by - 3} Z`} fill="#8c2f39" stroke={T} strokeWidth={4} strokeLinejoin="round" />
        <path d={`M -20 ${by - 1} L 20 ${by - 1} L 18 ${by + 5} L -18 ${by + 5} Z`} fill="#fff" />
        <ellipse cx={0} cy={by + 15} rx={10} ry={5} fill="#f28482" />
      </g>
    ); break;
    case 'triste': bouche = <path d={`M -15 ${by + 8} Q 0 ${by - 6} 15 ${by + 8}`} stroke={T} strokeWidth={5} fill="none" strokeLinecap="round" />; break;
    case 'surpris': bouche = <ellipse cx={0} cy={by + 4} rx={10} ry={14} fill="#8c2f39" stroke={T} strokeWidth={3} />; break;
    case 'inquiet': bouche = <path d={`M -16 ${by + 4} q 8 -7 16 0 t 16 0`} stroke={T} strokeWidth={5} fill="none" strokeLinecap="round" />; break;
    default: bouche = <line x1={-13} y1={by + 3} x2={13} y2={by + 3} stroke={T} strokeWidth={5} strokeLinecap="round" />;
  }
  const sourcils = humeur === 'triste' || humeur === 'inquiet' || action === 'pleure'
    ? <g stroke={a.cheveux} strokeWidth={5.5} strokeLinecap="round"><line x1={-36} y1={-398} x2={-14} y2={-405} /><line x1={36} y1={-398} x2={14} y2={-405} /></g>
    : humeur === 'surpris' ? <g stroke={a.cheveux} strokeWidth={5.5} strokeLinecap="round"><path d="M -34 -408 Q -24 -416 -13 -410" fill="none" /><path d="M 34 -408 Q 24 -416 13 -410" fill="none" /></g>
    : <g stroke={a.cheveux} strokeWidth={5.5} strokeLinecap="round" fill="none"><path d="M -34 -399 Q -24 -405 -13 -400" /><path d="M 34 -399 Q 24 -405 13 -400" /></g>;
  const larmes = action === 'pleure' ? [-23, 23].map((x, i) => {
    const t = ((f + i * 11) % 24) / 24;
    return <path key={x} d="M 0 -8 Q 7 4 0 9 Q -7 4 0 -8 Z" fill="#7fd0ff" stroke={T} strokeWidth={2} transform={`translate(${x} ${yy + 14 + t * 46})`} opacity={1 - t * 0.5} />;
  }) : null;
  return (
    <g>
      <ellipse cx={-44} cy={-350} rx={13} ry={9} fill={C.rose} opacity={0.7} />
      <ellipse cx={44} cy={-350} rx={13} ry={9} fill={C.rose} opacity={0.7} />
      {oeil(-23)}{oeil(23)}
      {sourcils}
      {a.barbe && <path d="M -60 -362 Q -58 -296 0 -292 Q 58 -296 60 -362 Q 42 -322 0 -322 Q -42 -322 -60 -362 Z" fill={a.cheveux} stroke={T} strokeWidth={3} />}
      {bouche}
      {larmes}
      {a.lunettes && (
        <g stroke={T} strokeWidth={4} fill="rgba(255,255,255,0.22)">
          <rect x={-42} y={yy - 16} width={38} height={30} rx={10} /><rect x={4} y={yy - 16} width={38} height={30} rx={10} /><line x1={-4} y1={yy - 4} x2={4} y2={yy - 4} />
        </g>
      )}
    </g>
  );
};

const Cheveux: React.FC<{ a: Apparence; f: number; arriere?: boolean }> = ({ a, f, arriere }) => {
  const c = a.cheveux;
  const reflet = <path d="M -40 -428 Q -10 -442 22 -434" stroke="rgba(255,255,255,0.35)" strokeWidth={7} fill="none" strokeLinecap="round" />;
  if (arriere) {
    if (a.coiffure === 'long') return <path d="M -76 -392 Q -86 -290 -66 -246 Q 0 -232 66 -246 Q 86 -290 76 -392 Z" fill={c} stroke={T} strokeWidth={3.5} />;
    if (a.coiffure === 'afro') return <g fill={c} stroke={T} strokeWidth={3.5}><circle cx={0} cy={-398} r={104} /></g>;
    if (a.coiffure === 'queue') return <path d={`M 50 -420 Q 120 ${-420 + 6 * Math.sin(f / 8)} 104 -330 Q 96 -290 74 -300 Q 92 -350 50 -390 Z`} fill={c} stroke={T} strokeWidth={3.5} />;
    return null;
  }
  const calotte = 'M -71 -372 Q -78 -450 0 -446 Q 78 -450 71 -372 Q 60 -404 22 -404 Q 0 -394 -20 -404 Q -58 -404 -71 -372 Z';
  switch (a.coiffure) {
    case 'chauve':
      return <g fill={c} stroke={T} strokeWidth={3}><path d="M -70 -385 Q -74 -360 -66 -350 L -60 -380 Z" /><path d="M 70 -385 Q 74 -360 66 -350 L 60 -380 Z" /></g>;
    case 'boucle':
      return <g fill={c} stroke={T} strokeWidth={3}>{[-60, -38, -14, 12, 36, 58].map((x, i) => <circle key={i} cx={x} cy={-418 + Math.abs(x) * 0.45} r={24} />)}</g>;
    case 'afro':
      return <g fill={c} stroke={T} strokeWidth={3}>{[-56, -28, 0, 28, 56].map((x, i) => <circle key={i} cx={x} cy={-430 + Math.abs(x) * 0.3} r={26} />)}</g>;
    case 'frange':
      return <g><path d="M -74 -362 Q -80 -452 0 -448 Q 80 -452 74 -362 L 66 -392 L 50 -398 L 34 -392 L 18 -400 L 0 -394 L -18 -400 L -34 -392 L -50 -398 L -66 -392 Z" fill={c} stroke={T} strokeWidth={3.5} strokeLinejoin="round" />{reflet}</g>;
    case 'meche':
      return <g><path d="M -71 -372 Q -80 -452 0 -448 Q 84 -448 74 -380 Q 40 -420 -10 -396 Q -40 -386 -71 -372 Z" fill={c} stroke={T} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M 74 -380 Q 90 -410 60 -440" fill="none" stroke={T} strokeWidth={3} />{reflet}</g>;
    case 'degrade':
      return <g><path d="M -70 -380 Q -74 -446 0 -446 Q 74 -446 70 -380 Q 62 -414 0 -416 Q -62 -414 -70 -380 Z" fill={c} stroke={T} strokeWidth={3.5} />
        <path d="M -70 -380 Q -72 -360 -66 -350 M 70 -380 Q 72 -360 66 -350" stroke={c} strokeWidth={6} opacity={0.5} /></g>;
    case 'queue':
      return <g><path d={calotte} fill={c} stroke={T} strokeWidth={3.5} strokeLinejoin="round" /><circle cx={56} cy={-412} r={9} fill={C.rouge} stroke={T} strokeWidth={2} />{reflet}</g>;
    default: {
      const base = <g><path d={calotte} fill={c} stroke={T} strokeWidth={3.5} strokeLinejoin="round" />{reflet}</g>;
      if (a.coiffure === 'chignon') return <g><circle cx={0} cy={-452} r={26} fill={c} stroke={T} strokeWidth={3.5} />{base}</g>;
      return base;
    }
  }
};

const Accessoire: React.FC<{ a: Apparence }> = ({ a }) => {
  switch (a.accessoire) {
    case 'casquette':
      return <g stroke={T} strokeWidth={3.5}>
        <path d="M -74 -390 Q -74 -458 0 -458 Q 74 -458 74 -390 Z" fill={a.haut} />
        <path d="M 30 -396 Q 110 -400 118 -384 Q 80 -378 30 -384 Z" fill={assombrir(a.haut)} />
        <circle cx={0} cy={-458} r={7} fill={assombrir(a.haut)} />
      </g>;
    case 'bonnet':
      return <g stroke={T} strokeWidth={3.5}>
        <path d="M -76 -392 Q -76 -470 0 -470 Q 76 -470 76 -392 Z" fill={C.rouge} />
        <rect x={-80} y={-404} width={160} height={26} rx={10} fill={assombrir(C.rouge)} />
        <circle cx={0} cy={-476} r={16} fill="#fff" />
      </g>;
    case 'ecouteurs':
      return <g stroke={T} strokeWidth={3.5}>
        <path d="M -78 -372 Q -80 -470 0 -470 Q 80 -470 78 -372" fill="none" strokeWidth={10} />
        <rect x={-92} y={-392} width={26} height={44} rx={10} fill="#3d4352" /><rect x={66} y={-392} width={26} height={44} rx={10} fill="#3d4352" />
      </g>;
    case 'boucles':
      return <g fill={C.or} stroke={T} strokeWidth={2}><circle cx={-74} cy={-340} r={7} /><circle cx={74} cy={-340} r={7} /></g>;
    default:
      return null;
  }
};

const Corps: React.FC<{ a: Apparence }> = ({ a }) => {
  const tenue = a.tenue ?? 'chemise';
  const torse = 'M -54 -292 Q -60 -292 -60 -280 L -50 -150 L 50 -150 L 60 -280 Q 60 -292 54 -292 Z';
  const ombre = <path d="M 18 -292 L 54 -292 Q 60 -292 60 -280 L 50 -150 L 26 -150 Z" fill="rgba(0,0,0,0.13)" />;
  const ceinture = <g><rect x={-50} y={-166} width={100} height={16} fill={a.bas} stroke={T} strokeWidth={3} /><rect x={-9} y={-165} width={18} height={14} rx={2} fill="#d9b44a" stroke={T} strokeWidth={2} /></g>;
  if (tenue === 'blouse') {
    return (
      <g>
        <path d="M -56 -292 L -66 -100 L 66 -100 L 56 -292 Z" fill="#fbfbfb" stroke={T} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -20 -292 L 0 -250 L 20 -292" fill={a.haut} stroke={T} strokeWidth={3} />
        <line x1={0} y1={-250} x2={0} y2={-100} stroke={T} strokeWidth={3} />
        <rect x={18} y={-235} width={24} height={20} rx={3} fill="none" stroke={T} strokeWidth={3} />
        <path d="M 24 -238 L 24 -256" stroke={C.bleu} strokeWidth={4} />
      </g>
    );
  }
  if (tenue === 'costume') {
    return (
      <g>
        <path d={torse} fill="#fff" stroke={T} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -8 -288 L 8 -288 L 12 -200 L 0 -186 L -12 -200 Z" fill={C.rouge} stroke={T} strokeWidth={2.5} />
        <path d="M -54 -292 Q -60 -292 -60 -280 L -50 -150 L -6 -150 L -6 -200 L -26 -292 Z" fill={a.haut} stroke={T} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 54 -292 Q 60 -292 60 -280 L 50 -150 L 6 -150 L 6 -200 L 26 -292 Z" fill={a.haut} stroke={T} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -26 -292 L -12 -236 L -30 -250 Z M 26 -292 L 12 -236 L 30 -250 Z" fill={assombrir(a.haut)} stroke={T} strokeWidth={2.5} />
        <rect x={30} y={-232} width={16} height={6} fill="#fff" />
        {ombre}
      </g>
    );
  }
  if (tenue === 'hoodie') {
    return (
      <g>
        <path d={torse} fill={a.haut} stroke={T} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -40 -294 Q 0 -262 40 -294 Q 30 -270 0 -268 Q -30 -270 -40 -294 Z" fill={assombrir(a.haut)} stroke={T} strokeWidth={3} />
        <path d="M -12 -272 L -14 -232 M 12 -272 L 14 -232" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        <path d="M -36 -200 L 36 -200 L 42 -160 L -42 -160 Z" fill={assombrir(a.haut, 0.9)} stroke={T} strokeWidth={3} />
        <rect x={-52} y={-162} width={104} height={12} rx={4} fill={assombrir(a.haut)} stroke={T} strokeWidth={3} />
        {ombre}
      </g>
    );
  }
  if (tenue === 'pull') {
    return (
      <g>
        <path d={torse} fill={a.haut} stroke={T} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -24 -292 Q 0 -276 24 -292" fill="none" stroke={assombrir(a.haut)} strokeWidth={8} />
        {[0, 1, 2].map((i) => <path key={i} d={`M -40 ${-250 + i * 30} l 10 -8 l 10 8 l 10 -8 l 10 8 l 10 -8 l 10 8 l 10 -8 l 10 8`} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={3} />)}
        <rect x={-52} y={-164} width={104} height={14} rx={4} fill={assombrir(a.haut)} stroke={T} strokeWidth={3} />
        {ombre}
      </g>
    );
  }
  return (
    <g>
      <path d={torse} fill={a.haut} stroke={T} strokeWidth={4} strokeLinejoin="round" />
      {ombre}
      {ceinture}
      {tenue === 'chemise' && <path d="M -22 -292 L 0 -262 L 22 -292" fill="#fff" stroke={T} strokeWidth={3} strokeLinejoin="round" />}
      {tenue === 'chemise' && <g fill={T} opacity={0.55}><circle cx={0} cy={-238} r={3} /><circle cx={0} cy={-212} r={3} /><circle cx={0} cy={-186} r={3} /></g>}
      {tenue === 'chemise' && <path d="M -44 -250 L -22 -250 L -22 -230 Q -33 -224 -44 -230 Z" fill="none" stroke={T} strokeWidth={2.5} opacity={0.5} />}
      {tenue === 'tshirt' && <path d="M -20 -292 Q 0 -272 20 -292" fill="none" stroke={T} strokeWidth={3} />}
      {tenue === 'tshirt' && <circle cx={-24} cy={-236} r={14} fill="rgba(255,255,255,0.35)" />}
      {tenue === 'gilet' && <g><path d="M -52 -280 L -44 -152 L -14 -152 L -18 -288 Z M 52 -280 L 44 -152 L 14 -152 L 18 -288 Z" fill="#ff8c1a" stroke={T} strokeWidth={3} /><rect x={-50} y={-205} width={34} height={9} fill="#e8e8e8" /><rect x={16} y={-205} width={34} height={9} fill="#e8e8e8" /></g>}
      {tenue === 'tablier' && <path d="M -36 -260 L 36 -260 L 40 -130 L -40 -130 Z" fill="#f2efe6" stroke={T} strokeWidth={3} />}
    </g>
  );
};

export const Perso: React.FC<Props> = ({ a, humeur, action, f, x, y, echelle = 1, decalage = 0, objetMain, retourne }) => {
  const ff = f + decalage;
  const p = poses(action, ff);
  const L = 128;
  const manche = a.tenue === 'blouse' ? '#fbfbfb' : a.tenue === 'costume' ? a.haut : a.haut;
  const courtes = a.tenue === 'tshirt' || a.tenue === 'tablier' || a.tenue === 'gilet';
  const bras = (cote: -1 | 1, ang: number, court: boolean) => {
    const sx = cote * 52;
    const longueur = court ? L * 0.72 : L;
    const tient = cote === 1 && objetMain;
    return (
      <g transform={`translate(${sx} -276) rotate(${-cote * ang})`}>
        <line x1={0} y1={0} x2={0} y2={longueur} stroke={T} strokeWidth={28} strokeLinecap="round" />
        <line x1={0} y1={0} x2={0} y2={longueur} stroke={courtes ? a.peau : manche} strokeWidth={21} strokeLinecap="round" />
        {courtes && <line x1={0} y1={0} x2={0} y2={longueur * 0.42} stroke={manche} strokeWidth={22} strokeLinecap="round" />}
        {!courtes && <line x1={-10} y1={longueur - 6} x2={10} y2={longueur - 6} stroke={assombrir(manche)} strokeWidth={5} />}
        <circle cx={0} cy={longueur + 6} r={14} fill={a.peau} stroke={T} strokeWidth={3.5} />
        <path d={`M -6 ${longueur + 14} q 6 6 12 0`} stroke={T} strokeWidth={2.5} fill="none" opacity={0.5} />
        {tient && (
          <g transform={`translate(0 ${longueur + 8}) rotate(${cote * ang}) scale(0.55)`}>
            <DessinObjet nom={objetMain!} f={ff} />
          </g>
        )}
      </g>
    );
  };
  const jambe = (cote: -1 | 1, ang: number) => (
    <g transform={`translate(${cote * 22} -156) rotate(${ang})`}>
      <line x1={0} y1={0} x2={0} y2={140} stroke={T} strokeWidth={28} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={140} stroke={a.bas} strokeWidth={21} strokeLinecap="round" />
      <line x1={cote * 5} y1={10} x2={cote * 5} y2={120} stroke="rgba(0,0,0,0.12)" strokeWidth={6} />
      <path d={`M ${cote * 8 - 24} 154 Q ${cote * 8 - 24} 134 ${cote * 8} 134 Q ${cote * 8 + 28} 134 ${cote * 8 + 28} 154 Z`} fill={a.chaussures ?? '#3b2a22'} stroke={T} strokeWidth={3} />
      <rect x={cote * 8 - 25} y={151} width={54} height={8} rx={3} fill="#f1efe8" stroke={T} strokeWidth={2} />
    </g>
  );
  const ombre = 1 + p.dy / 140;
  return (
    <g transform={`translate(${x + p.dx} ${y}) scale(${(retourne ? -1 : 1) * echelle} ${echelle})`}>
      <ellipse cx={0} cy={4} rx={62 * ombre} ry={13 * ombre} fill="rgba(0,0,0,0.16)" />
      <g transform={`translate(0 ${p.dy}) rotate(${p.penche} 0 -150)`}>
        {a.tenue === 'hoodie' && <path d="M -62 -300 Q -70 -360 0 -364 Q 70 -360 62 -300 Z" fill={assombrir(a.haut)} stroke={T} strokeWidth={3.5} />}
        {jambe(-1, p.jg)}{jambe(1, p.jd)}
        <Corps a={a} />
        <path d="M -54 -292 Q -60 -292 -60 -280 L -50 -150 L 50 -150 L 60 -280 Q 60 -292 54 -292 Z" fill="url(#volCorps)" />
        <g transform={`rotate(${p.tete} 0 -300) translate(0 ${action === 'assis_triste' || action === 'pleure' ? 14 : 0})`}>
          <Cheveux a={a} f={ff} arriere />
          <rect x={-16} y={-318} width={32} height={30} fill={a.peau} stroke={T} strokeWidth={3} />
          <rect x={-14} y={-312} width={28} height={10} fill="rgba(0,0,0,0.18)" />
          <ellipse cx={-72} cy={-366} rx={13} ry={18} fill={a.peau} stroke={T} strokeWidth={3.5} />
          <ellipse cx={72} cy={-366} rx={13} ry={18} fill={a.peau} stroke={T} strokeWidth={3.5} />
          <circle cx={0} cy={-372} r={72} fill={a.peau} stroke={T} strokeWidth={4} />
          <circle cx={0} cy={-372} r={70} fill="url(#volTete)" />
          <path d="M -4 -366 Q 4 -356 -2 -350" stroke={T} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.7} />
          <Visage humeur={humeur} f={ff} a={a} action={action} />
          <Cheveux a={a} f={ff} />
          <Accessoire a={a} />
        </g>
        {bras(-1, p.bg, p.bgCourt)}{bras(1, p.bd, p.bdCourt)}
      </g>
    </g>
  );
};
