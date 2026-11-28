import React from 'react';
import { C } from './theme';

const T = C.trait;

export const Robot: React.FC<{ mode: 'aide' | 'menace' | 'remplace'; f: number; x: number; y: number; echelle?: number }> = ({ mode, f, x, y, echelle = 1 }) => {
  const flotte = Math.sin(f / 10) * 10;
  const oeil = mode === 'menace' ? '#ff4d4d' : '#38e1ff';
  const brasAng = mode === 'remplace' ? 35 + 8 * Math.sin(f * 1.4) : mode === 'aide' ? 20 + 10 * Math.sin(f / 8) : 60;
  const bras = (cote: -1 | 1) => (
    <g transform={`translate(${cote * 70} -250) rotate(${-cote * brasAng})`}>
      <line x1={0} y1={0} x2={0} y2={95} stroke={T} strokeWidth={22} strokeLinecap="round" />
      <line x1={0} y1={0} x2={0} y2={95} stroke="#cfd6e0" strokeWidth={15} strokeLinecap="round" />
      <circle cx={0} cy={102} r={15} fill="#9aa6b8" stroke={T} strokeWidth={3.5} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`}>
      <ellipse cx={0} cy={4} rx={55 - flotte} ry={11} fill="rgba(0,0,0,0.14)" />
      <g transform={`translate(0 ${-40 + flotte})`}>
        {/* propulseur */}
        <path d="M -30 -110 L 30 -110 L 18 -70 L -18 -70 Z" fill="#9aa6b8" stroke={T} strokeWidth={4} />
        <ellipse cx={0} cy={-58} rx={14} ry={10 + 4 * Math.sin(f)} fill="#7fe7ff" opacity={0.8} />
        {/* corps */}
        <rect x={-72} y={-290} width={144} height={185} rx={40} fill="#eef2f7" stroke={T} strokeWidth={4.5} />
        <rect x={-40} y={-250} width={80} height={56} rx={12} fill="#dfe6ef" stroke={T} strokeWidth={3} />
        <circle cx={-18} cy={-222} r={7} fill={mode === 'menace' ? '#ff4d4d' : '#2a9d8f'} />
        <circle cx={6} cy={-222} r={7} fill={C.or} />
        <rect x={20} y={-228} width={14} height={12} rx={2} fill="#38e1ff" opacity={0.5 + 0.5 * Math.sin(f / 4)} />
        {bras(-1)}{bras(1)}
        {/* tête */}
        <line x1={0} y1={-430} x2={0} y2={-465} stroke={T} strokeWidth={5} />
        <circle cx={0} cy={-472} r={11} fill={mode === 'menace' ? '#ff4d4d' : C.or} stroke={T} strokeWidth={3.5} />
        <rect x={-92} y={-432} width={184} height={132} rx={48} fill="#eef2f7" stroke={T} strokeWidth={4.5} />
        <rect x={-70} y={-410} width={140} height={88} rx={30} fill="#1d2433" />
        {mode === 'menace' ? (
          <g fill={oeil}><path d="M -48 -385 L -14 -375 L -18 -360 L -46 -366 Z" /><path d="M 48 -385 L 14 -375 L 18 -360 L 46 -366 Z" /></g>
        ) : (
          <g fill={oeil}>
            <rect x={-44} y={-382 + (f % 80 > 76 ? 10 : 0)} width={22} height={f % 80 > 76 ? 4 : 26} rx={8} />
            <rect x={22} y={-382 + (f % 80 > 76 ? 10 : 0)} width={22} height={f % 80 > 76 ? 4 : 26} rx={8} />
            <path d="M -16 -345 Q 0 -334 16 -345" stroke={oeil} strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        )}
        <rect x={-104} y={-388} width={14} height={40} rx={6} fill="#9aa6b8" stroke={T} strokeWidth={3} />
        <rect x={90} y={-388} width={14} height={40} rx={6} fill="#9aa6b8" stroke={T} strokeWidth={3} />
      </g>
    </g>
  );
};
