import React from 'react';
import { C, POLICE_TITRE } from './theme';
import type { Action, Humeur } from './types';

const T = C.trait;

// Petites émotions au-dessus de la tête (goutte de sueur, « ! », nuage, étoiles, « ? »…)
export const Emote: React.FC<{ humeur: Humeur; action: Action; f: number; x: number; y: number }> = ({ humeur, action, f, x, y }) => {
  if (f < 6) return null;
  const pop = Math.min(1, (f - 6) / 6);
  const s = pop < 1 ? 0.4 + pop * 0.75 : 1 + 0.04 * Math.sin(f / 5);
  let contenu: React.ReactNode = null;
  if (action === 'reflechit') {
    contenu = (
      <g fontFamily={POLICE_TITRE} fill={C.bleu} stroke={T} strokeWidth={3} paintOrder="stroke">
        <text x={10} y={-10 + 6 * Math.sin(f / 6)} fontSize={70}>?</text>
        <text x={-40} y={10 + 6 * Math.sin(f / 6 + 2)} fontSize={46} opacity={f % 40 < 30 ? 1 : 0}>?</text>
      </g>
    );
  } else if (action === 'choque' || humeur === 'surpris') {
    const t = (f % 20) / 20;
    contenu = (
      <g>
        {[-50, -20, 10].map((a, i) => <line key={i} x1={Math.sin((a * Math.PI) / 180) * 40} y1={-Math.cos((a * Math.PI) / 180) * 40} x2={Math.sin((a * Math.PI) / 180) * (70 + 10 * t)} y2={-Math.cos((a * Math.PI) / 180) * (70 + 10 * t)} stroke={C.rouge} strokeWidth={8} strokeLinecap="round" />)}
        <text x={-12} y={20} fontFamily={POLICE_TITRE} fontSize={78} fill={C.rouge} stroke={T} strokeWidth={4} paintOrder="stroke">!</text>
      </g>
    );
  } else if (humeur === 'inquiet') {
    const t = (f % 45) / 45;
    contenu = <path d="M 0 -26 Q 18 4 0 16 Q -18 4 0 -26 Z" fill="#7fd0ff" stroke={T} strokeWidth={3.5} transform={`translate(-60 ${40 + t * 50}) scale(${1 - t * 0.3})`} opacity={1 - t * 0.6} />;
  } else if (humeur === 'triste' || action === 'assis_triste') {
    contenu = (
      <g transform="translate(-20 -20)">
        {[0, 1, 2, 3].map((i) => <line key={i} x1={-40 + i * 26} y1={30 + ((f * 4 + i * 17) % 50)} x2={-46 + i * 26} y2={44 + ((f * 4 + i * 17) % 50)} stroke="#5aa9e6" strokeWidth={5} strokeLinecap="round" />)}
        <g fill="#8a94a6" stroke={T} strokeWidth={3.5}><ellipse cx={0} cy={10} rx={70} ry={26} /><circle cx={-28} cy={-4} r={28} /><circle cx={18} cy={-12} r={34} /></g>
      </g>
    );
  } else if (humeur === 'fier' || action === 'celebre') {
    contenu = (
      <g>
        {[[-70, 10], [60, -10], [0, -40]].map(([dx, dy], i) => (
          <path key={i} d="M 0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z" fill={C.or} stroke={T} strokeWidth={2.5}
            transform={`translate(${dx} ${dy}) rotate(${f * 4 + i * 30}) scale(${0.7 + 0.35 * Math.abs(Math.sin(f / 7 + i))})`} />
        ))}
      </g>
    );
  } else if (humeur === 'content' && f % 90 < 45) {
    contenu = <path d="M 0 14 C -30 -8 -18 -34 0 -18 C 18 -34 30 -8 0 14 Z" fill={C.rouge} stroke={T} strokeWidth={3} transform={`translate(70 ${-10 - (f % 90)}) scale(${0.9 + 0.1 * Math.sin(f / 3)})`} opacity={1 - (f % 90) / 50} />;
  }
  if (!contenu) return null;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{contenu}</g>;
};

// Chiffres binaires qui s'échappent du robot quand il fait ton travail
export const Binaire: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <g fontFamily="monospace" fontWeight={700} fontSize={34} fill="#38e1ff">
    {Array.from({ length: 10 }).map((_, i) => {
      const t = ((f + i * 9) % 60) / 60;
      return <text key={i} x={x - 120 + ((i * 53) % 240)} y={y - 300 - t * 260} opacity={1 - t}>{(i * 7 + Math.floor(f / 10)) % 2}</text>;
    })}
  </g>
);
