import React from 'react';
import { C } from './theme';
import { DessinObjet } from './Objets';
import type { Action, Apparence, Humeur } from './types';

const T = C.trait;

type Props = {
  nom: string; humeur: Humeur; action: Action; f: number; x: number; y: number;
  echelle?: number; retourne?: boolean; objetMain?: string | null; a?: Apparence;
};

// Yeux et sourcils expressifs communs à tous les animaux
const Yeux: React.FC<{ humeur: Humeur; action: Action; f: number; ecart: number; y: number; r?: number }> = ({ humeur, action, f, ecart, y, r = 15 }) => {
  const ferme = action === 'dort' || (f % 101 > 97);
  const oeil = (x: number) => {
    if (ferme) return <path key={x} d={`M ${x - r} ${y} Q ${x} ${y + r * 0.7} ${x + r} ${y}`} stroke={T} strokeWidth={5} fill="none" strokeLinecap="round" />;
    if (humeur === 'fier') return <path key={x} d={`M ${x - r} ${y + 4} Q ${x} ${y - r} ${x + r} ${y + 4}`} stroke={T} strokeWidth={6} fill="none" strokeLinecap="round" />;
    const k = humeur === 'surpris' || action === 'choque' ? 1.25 : 1;
    return (
      <g key={x}>
        <ellipse cx={x} cy={y} rx={r * k} ry={r * 1.15 * k} fill="#fff" stroke={T} strokeWidth={3.5} />
        <circle cx={x + 2} cy={y + 2} r={r * 0.6 * k} fill={T} />
        <circle cx={x + r * 0.3} cy={y - r * 0.25} r={r * 0.25} fill="#fff" />
      </g>
    );
  };
  const triste = humeur === 'triste' || humeur === 'inquiet' || action === 'pleure';
  return (
    <g>
      {oeil(-ecart)}{oeil(ecart)}
      {triste && <g stroke={T} strokeWidth={5} strokeLinecap="round"><line x1={-ecart - r} y1={y - r * 1.5} x2={-ecart + r * 0.6} y2={y - r * 2} /><line x1={ecart + r} y1={y - r * 1.5} x2={ecart - r * 0.6} y2={y - r * 2} /></g>}
      {humeur === 'surpris' && <g stroke={T} strokeWidth={5} strokeLinecap="round" fill="none"><path d={`M ${-ecart - r} ${y - r * 2} q ${r} -10 ${r * 2} 0`} /><path d={`M ${ecart - r} ${y - r * 2} q ${r} -10 ${r * 2} 0`} /></g>}
      {action === 'pleure' && [-ecart, ecart].map((x, i) => {
        const t = ((f + i * 9) % 22) / 22;
        return <path key={x} d="M 0 -7 Q 6 3 0 8 Q -6 3 0 -7 Z" fill="#7fd0ff" stroke={T} strokeWidth={2} transform={`translate(${x} ${y + r + t * 40})`} />;
      })}
    </g>
  );
};

function mouvement(action: Action, f: number) {
  const s = Math.sin;
  let dy = -Math.abs(s(f / 14)) * 4, rot = 0, dx = 0, aile = 0, pattes = 0, tete = 0;
  switch (action) {
    case 'marche': case 'court': {
      const v = action === 'court' ? 2.4 : 4;
      dy = -Math.abs(s(f / v)) * 12; rot = 5 * s(f / v); pattes = 1; tete = 10 * s(f / (v / 2)); break;
    }
    case 'saute': case 'celebre': dy = -Math.abs(s(f / 6)) * 80; aile = 1; break;
    case 'danse': dx = 20 * s(f / 6); rot = 8 * s(f / 6); dy = -Math.abs(s(f / 3)) * 16; aile = 0.6; break;
    case 'choque': dx = 4 * s(f * 2.4); aile = 0.8; break;
    case 'dort': dy = 16 + 2 * s(f / 20); rot = 4; break;
    case 'assis_triste': case 'pleure': dy = 10; tete = -4; break;
    case 'applaudit': case 'salue': aile = 0.5; break;
  }
  return { dy, rot, dx, aile, pattes, tete };
}

const Pigeon: React.FC<Props & { m: ReturnType<typeof mouvement> }> = ({ humeur, action, f, m, objetMain }) => {
  const battement = m.aile ? -40 * m.aile * Math.abs(Math.sin(f / 2.5)) : 0;
  return (
    <g>
      {[-1, 1].map((c) => (
        <g key={c} transform={`translate(${c * 30} -40) rotate(${m.pattes ? c * 18 * Math.sin(f / 4) : 0})`}>
          <line x1={0} y1={0} x2={0} y2={40} stroke="#e3778a" strokeWidth={8} strokeLinecap="round" />
          <path d="M -16 42 L 16 42 M 0 42 L 0 34" stroke="#e3778a" strokeWidth={7} strokeLinecap="round" />
        </g>
      ))}
      <path d="M -70 -120 Q -130 -60 -150 -10 Q -100 -40 -60 -60 Z" fill="#6b7280" stroke={T} strokeWidth={4} />
      <ellipse cx={0} cy={-120} rx={92} ry={90} fill="#a3abb8" stroke={T} strokeWidth={4.5} />
      <ellipse cx={-10} cy={-120} rx={90} ry={88} fill="url(#volTete)" />
      <path d="M -40 -150 Q 0 -110 40 -150 Q 30 -100 0 -96 Q -30 -100 -40 -150 Z" fill="#7cc4a4" opacity={0.75} />
      <path d="M -40 -150 Q 0 -126 40 -150" stroke="#9a6fc8" strokeWidth={10} fill="none" opacity={0.6} />
      <g transform={`translate(-78 -120) rotate(${battement - 10})`}><ellipse cx={-10} cy={20} rx={30} ry={62} fill="#8b93a1" stroke={T} strokeWidth={4} />
        <path d="M -24 50 L -16 76 M -8 54 L -2 80 M 6 52 L 10 76" stroke="#5c6370" strokeWidth={4} />
        {objetMain && <g transform={`translate(-10 80) rotate(${-battement + 10}) scale(0.5)`}><DessinObjet nom={objetMain} f={f} /></g>}</g>
      <g transform={`translate(78 -120) rotate(${-battement + 10})`}><ellipse cx={10} cy={20} rx={30} ry={62} fill="#8b93a1" stroke={T} strokeWidth={4} />
        <path d="M 24 50 L 16 76 M 8 54 L 2 80 M -6 52 L -10 76" stroke="#5c6370" strokeWidth={4} /></g>
      <g transform={`translate(${m.tete} 0)`}>
        <circle cx={0} cy={-250} r={66} fill="#a3abb8" stroke={T} strokeWidth={4.5} />
        <circle cx={0} cy={-250} r={64} fill="url(#volTete)" />
        <Yeux humeur={humeur} action={action} f={f} ecart={24} y={-262} r={16} />
        <path d="M -12 -226 Q 0 -236 12 -226 L 0 -200 Z" fill="#d9a066" stroke={T} strokeWidth={3.5} strokeLinejoin="round" />
        <ellipse cx={0} cy={-234} rx={9} ry={5} fill="#f1efe8" />
        {humeur === 'surpris' && <ellipse cx={0} cy={-196} rx={8} ry={10} fill="#8c2f39" stroke={T} strokeWidth={2.5} />}
      </g>
    </g>
  );
};

const Chat: React.FC<Props & { m: ReturnType<typeof mouvement>; chien?: boolean }> = ({ humeur, action, f, m, objetMain, chien }) => {
  const pelage = chien ? '#b07a4f' : '#f29b4b';
  const fonce = chien ? '#7a5234' : '#d9772b';
  const queue = chien ? 30 * Math.sin(f / 2) : 14 * Math.sin(f / 9);
  const brasAng = m.aile ? 150 + 20 * Math.sin(f / 3) : 14;
  const content = humeur === 'content' || humeur === 'fier';
  return (
    <g>
      <g transform={`translate(56 -60) rotate(${queue})`}>
        <path d={chien ? 'M 0 0 Q 50 -30 60 -90' : 'M 0 0 Q 90 0 80 -120 Q 76 -150 90 -170'} stroke={T} strokeWidth={chien ? 30 : 32} fill="none" strokeLinecap="round" />
        <path d={chien ? 'M 0 0 Q 50 -30 60 -90' : 'M 0 0 Q 90 0 80 -120 Q 76 -150 90 -170'} stroke={pelage} strokeWidth={chien ? 22 : 24} fill="none" strokeLinecap="round" />
      </g>
      {[-1, 1].map((c) => (
        <g key={c} transform={`translate(${c * 34} -40) rotate(${m.pattes ? c * 20 * Math.sin(f / 4) : 0})`}>
          <rect x={-18} y={-10} width={36} height={52} rx={16} fill={pelage} stroke={T} strokeWidth={4} />
          <ellipse cx={0} cy={42} rx={24} ry={12} fill="#fff6ec" stroke={T} strokeWidth={3.5} />
        </g>
      ))}
      <path d="M -70 -40 Q -86 -170 0 -180 Q 86 -170 70 -40 Z" fill={pelage} stroke={T} strokeWidth={4.5} />
      <path d="M -36 -50 Q -40 -140 0 -146 Q 40 -140 36 -50 Z" fill="#fff6ec" />
      <path d="M -70 -40 Q -86 -170 0 -180 Q 86 -170 70 -40 Z" fill="url(#volCorps)" />
      {!chien && [0, 1, 2].map((i) => <path key={i} d={`M -68 ${-80 - i * 30} q 16 -6 24 4`} stroke={fonce} strokeWidth={7} fill="none" strokeLinecap="round" />)}
      {[-1, 1].map((c) => (
        <g key={c} transform={`translate(${c * 58} -150) rotate(${-c * (c === 1 ? brasAng : m.aile ? brasAng : 14)})`}>
          <line x1={0} y1={0} x2={0} y2={80} stroke={T} strokeWidth={30} strokeLinecap="round" />
          <line x1={0} y1={0} x2={0} y2={80} stroke={pelage} strokeWidth={22} strokeLinecap="round" />
          <circle cx={0} cy={86} r={14} fill="#fff6ec" stroke={T} strokeWidth={3} />
          {c === 1 && objetMain && <g transform={`translate(0 92) rotate(${brasAng}) scale(0.5)`}><DessinObjet nom={objetMain} f={f} /></g>}
        </g>
      ))}
      <g transform={`translate(0 ${m.tete}) rotate(${action === 'dort' ? 10 : 0} 0 -250)`}>
        {chien ? (
          <g>
            <path d={`M -86 -300 Q -120 -230 -96 -170 Q -70 -190 -60 -250 Z`} fill={fonce} stroke={T} strokeWidth={4} transform={`rotate(${Math.sin(f / 5) * 5} -80 -290)`} />
            <path d={`M 86 -300 Q 120 -230 96 -170 Q 70 -190 60 -250 Z`} fill={fonce} stroke={T} strokeWidth={4} transform={`rotate(${-Math.sin(f / 5) * 5} 80 -290)`} />
          </g>
        ) : (
          <g>
            <path d="M -84 -270 L -70 -360 L -20 -320 Z" fill={pelage} stroke={T} strokeWidth={4} strokeLinejoin="round" />
            <path d="M 84 -270 L 70 -360 L 20 -320 Z" fill={pelage} stroke={T} strokeWidth={4} strokeLinejoin="round" />
            <path d="M -70 -290 L -66 -338 L -38 -314 Z M 70 -290 L 66 -338 L 38 -314 Z" fill="#f4a3a8" />
          </g>
        )}
        <ellipse cx={0} cy={-250} rx={92} ry={80} fill={pelage} stroke={T} strokeWidth={4.5} />
        <ellipse cx={0} cy={-250} rx={90} ry={78} fill="url(#volTete)" />
        {!chien && <path d="M -20 -326 L -14 -300 M 0 -330 L 0 -302 M 20 -326 L 14 -300" stroke={fonce} strokeWidth={7} strokeLinecap="round" />}
        <ellipse cx={0} cy={-218} rx={44} ry={30} fill="#fff6ec" />
        <Yeux humeur={humeur} action={action} f={f} ecart={36} y={-262} r={17} />
        <path d="M -10 -232 L 10 -232 L 0 -220 Z" fill={chien ? T : '#e3778a'} stroke={T} strokeWidth={3} strokeLinejoin="round" />
        {humeur === 'surpris'
          ? <ellipse cx={0} cy={-200} rx={10} ry={12} fill="#8c2f39" stroke={T} strokeWidth={3} />
          : <path d={content ? 'M -22 -212 Q -11 -198 0 -212 Q 11 -198 22 -212' : 'M -16 -206 L 16 -206'} stroke={T} strokeWidth={4} fill="none" strokeLinecap="round" />}
        {chien && content && <path d="M -8 -206 Q 0 -180 8 -206 Z" fill="#f28482" stroke={T} strokeWidth={3} />}
        {!chien && <g stroke={T} strokeWidth={2.5} opacity={0.7}><line x1={-40} y1={-222} x2={-96} y2={-232} /><line x1={-40} y1={-214} x2={-96} y2={-210} /><line x1={40} y1={-222} x2={96} y2={-232} /><line x1={40} y1={-214} x2={96} y2={-210} /></g>}
      </g>
    </g>
  );
};

export const Animal: React.FC<Props> = (p) => {
  const m = mouvement(p.action, p.f);
  const echelle = p.echelle ?? 1;
  return (
    <g transform={`translate(${p.x + m.dx} ${p.y}) scale(${(p.retourne ? -1 : 1) * echelle} ${echelle})`}>
      <ellipse cx={0} cy={4} rx={80 * (1 + m.dy / 200)} ry={14} fill="rgba(0,0,0,0.16)" />
      <g transform={`translate(0 ${m.dy}) rotate(${m.rot} 0 -100)`}>
        {p.nom === 'pigeon' ? <Pigeon {...p} m={m} /> : <Chat {...p} m={m} chien={p.nom === 'chien'} />}
      </g>
    </g>
  );
};
