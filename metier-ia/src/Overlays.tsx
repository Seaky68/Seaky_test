import React from 'react';
import { interpolate, random, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { C, POLICE_SOUSTITRE, POLICE_TEXTE, POLICE_TITRE, W } from './theme';
import type { Carte as CarteT, Mot } from './types';

const bordure = `5px solid ${C.trait}`;
const ombre = '0 10px 0 rgba(0,0,0,0.13), 0 18px 40px rgba(0,0,0,0.12)';

const usePop = (debut: number, raideur = 190) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - debut, fps, config: { damping: 11, stiffness: raideur, mass: 0.7 } });
};

export const PastilleAge: React.FC<{ age: number; de?: number; debut: number; label?: string }> = ({ age, de, debut, label = 'ÂGE' }) => {
  const f = useCurrentFrame();
  const s = usePop(debut, 260);
  const affiche = de !== undefined && de < age ? Math.round(interpolate(f - debut, [0, 14], [de, age], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })) : age;
  return (
    <div style={{ position: 'absolute', left: 56, top: 150, transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: 'left center',
      background: '#fff', border: bordure, borderRadius: 60, padding: '10px 34px', fontFamily: POLICE_TITRE, fontSize: 58, color: C.trait, boxShadow: '0 6px 0 rgba(0,0,0,0.12)' }}>
      {label} : <span style={{ color: C.bleu }}>{affiche}</span>
    </div>
  );
};

export const PastilleVerte: React.FC<{ texte: string; debut: number }> = ({ texte, debut }) => {
  const s = usePop(debut + 4, 230);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 262, display: 'flex', justifyContent: 'center' }}>
      <div style={{ transform: `scale(${s})`, background: C.vert, color: '#fff', border: `4px solid ${C.trait}`, borderRadius: 50,
        padding: '8px 36px', fontFamily: POLICE_TITRE, fontSize: 46, letterSpacing: 1, boxShadow: '0 6px 0 rgba(0,0,0,0.15)' }}>{texte}</div>
    </div>
  );
};

export const Etiquette: React.FC<{ texte: string; debut: number }> = ({ texte, debut }) => {
  const f = useCurrentFrame();
  const s = usePop(debut + 8, 200);
  const x = interpolate(s, [0, 1], [-700, 0]);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 720, display: 'flex', justifyContent: 'center', transform: `translateX(${x}px)` }}>
      <div style={{ background: C.rouge, color: '#fff', border: `4px solid #fff`, outline: `4px solid ${C.rouge}`, borderRadius: 60, padding: '14px 46px 14px 26px',
        fontFamily: POLICE_TITRE, fontSize: 56, display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 10px 24px rgba(0,0,0,0.2)' }}>
        <div style={{ width: 40, height: 40, borderRadius: 40, background: '#fff', transform: `scale(${0.85 + 0.15 * Math.sin(f / 5)})` }} />
        {texte}
      </div>
    </div>
  );
};

// Compte les chiffres de 0 jusqu'à la valeur pendant l'apparition (ex. « 74 % », « 3 SUR 4 », « +70 000 »)
const compte = (valeur: string, p: number) => {
  const m = valeur.match(/\d[\d\s.,]*/);
  if (!m) return valeur;
  const brut = m[0].trim();
  const n = parseFloat(brut.replace(/\s/g, '').replace(',', '.'));
  if (!isFinite(n) || p >= 1) return valeur;
  const dec = (brut.split(/[.,]/)[1] || '').length;
  const v = n * p;
  const txt = dec ? v.toFixed(dec).replace('.', ',') : Math.round(v).toLocaleString('fr-FR').replace(/ | /g, ' ');
  return valeur.replace(m[0].trim(), txt);
};

export const Carte: React.FC<{ c: CarteT }> = ({ c }) => {
  const f = useCurrentFrame();
  const s = usePop(c.debut, 170);
  if (f < c.debut) return null;
  const p = interpolate(f - c.debut, [0, 22], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const tailleValeur = c.valeur.length > 9 ? 104 : 136;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 370, display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: 840, transform: `scale(${s}) rotate(${interpolate(s, [0, 1], [-4, -0.6])}deg)`, background: '#fff', border: bordure, borderRadius: 30,
        padding: '30px 40px 28px', boxShadow: ombre, textAlign: 'center' }}>
        <div style={{ fontFamily: POLICE_TITRE, fontSize: 44, color: C.bleu, lineHeight: 1.05 }}>{c.titre}</div>
        {c.style === 'duel' && c.gauche && c.droite ? (
          <div style={{ display: 'flex', justifyContent: 'space-around', gap: 30, marginTop: 8 }}>
            {[{ ...c.gauche, col: C.bleu }, { ...c.droite, col: C.rouge }].map((d, i) => (
              <div key={i} style={{ fontFamily: POLICE_TITRE, color: d.col }}>
                <div style={{ fontSize: 40 }}>{d.label}</div>
                <div style={{ fontSize: d.valeur.length > 6 ? 80 : 108, lineHeight: 1.05 }}>{compte(d.valeur, p)}</div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontFamily: POLICE_TITRE, fontSize: tailleValeur, color: C.rouge, lineHeight: 1.05, marginTop: 6 }}>{compte(c.valeur, p)}</div>
        )}
        {c.note && <div style={{ fontFamily: POLICE_TEXTE, fontWeight: 700, fontSize: 28, color: C.trait, marginTop: 10, lineHeight: 1.25 }}>{c.note}</div>}
      </div>
    </div>
  );
};

export const Succes: React.FC<{ titre: string; debut: number; echec?: boolean }> = ({ titre, debut, echec }) => {
  const f = useCurrentFrame();
  const s = usePop(debut, 160);
  if (f < debut) return null;
  const x = interpolate(s, [0, 1], [-W, 0]);
  const col = echec ? C.rouge : C.or;
  return (
    <div style={{ position: 'absolute', left: 70, top: 380, transform: `translateX(${x}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, background: C.nuit, border: `6px solid ${col}`, borderRadius: 22, padding: '18px 40px 18px 20px',
        boxShadow: `0 0 ${20 + 10 * Math.sin(f / 4)}px ${col}88, 0 12px 0 rgba(0,0,0,0.2)` }}>
        <div style={{ width: 96, height: 96, borderRadius: 16, background: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60 }}>
          <svg width={60} height={60} viewBox="0 0 60 60">{echec
            ? <g stroke="#fff" strokeWidth={10} strokeLinecap="round"><line x1={14} y1={14} x2={46} y2={46} /><line x1={46} y1={14} x2={14} y2={46} /></g>
            : <g fill="#fff"><path d="M 14 6 L 46 6 L 44 26 Q 40 38 30 38 Q 20 38 16 26 Z" /><rect x={26} y={38} width={8} height={10} /><rect x={18} y={48} width={24} height={7} rx={2} /></g>}</svg>
        </div>
        <div>
          <div style={{ fontFamily: POLICE_TEXTE, fontWeight: 800, fontSize: 28, color: '#fff', letterSpacing: 2 }}>{echec ? 'ÉCHEC' : 'SUCCÈS DÉBLOQUÉ'}</div>
          <div style={{ fontFamily: POLICE_TITRE, fontSize: 56, color: col, lineHeight: 1 }}>{titre}</div>
        </div>
      </div>
    </div>
  );
};

export const Bulle: React.FC<{ texte: string; debut: number; x: number; y: number }> = ({ texte, debut, x, y }) => {
  const f = useCurrentFrame();
  const s = usePop(debut, 230);
  if (f < debut) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) scale(${s})`, transformOrigin: 'bottom center' }}>
      <div style={{ background: '#fff', border: bordure, borderRadius: 34, padding: '16px 30px', fontFamily: POLICE_TITRE, fontSize: 46, color: C.trait, whiteSpace: 'nowrap', boxShadow: ombre }}>{texte}</div>
      <svg width={60} height={40} style={{ position: 'absolute', left: '50%', marginLeft: -30, bottom: -34 }}><path d="M 8 0 L 30 34 L 44 0" fill="#fff" stroke={C.trait} strokeWidth={5} /><rect x={10} y={0} width={32} height={6} fill="#fff" /></svg>
    </div>
  );
};

export const Confettis: React.FC<{ debut: number }> = ({ debut }) => {
  const f = useCurrentFrame() - debut;
  if (f < 0) return null;
  const cols = [C.rouge, C.or, C.vert, C.bleu, '#f28482', '#ffffff'];
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 90 }).map((_, i) => {
        const x0 = random(`cx${i}`) * 1080;
        const v = 7 + random(`cv${i}`) * 9;
        const y = -60 - random(`cy${i}`) * 900 + f * v;
        const x = x0 + Math.sin(f / 9 + i) * 30;
        return <rect key={i} x={x} y={y} width={14} height={22} fill={cols[i % cols.length]} stroke="rgba(0,0,0,0.25)" strokeWidth={1} transform={`rotate(${f * (4 + (i % 7)) + i * 40} ${x + 7} ${y + 11})`} />;
      })}
    </svg>
  );
};

// Sous-titres : groupes de 1 à 3 mots, le mot prononcé est surligné en rouge (comme la référence)
export const SousTitres: React.FC<{ mots: Mot[] }> = ({ mots }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const groupes: Mot[][] = [];
  let g: Mot[] = [];
  mots.forEach((m, i) => {
    g.push(m);
    const ponct = /[.,!?;:…]$/.test(m.t);
    const suivant = mots[i + 1];
    const pause = suivant ? suivant.debut - m.fin > 6 : true;
    if (g.length >= 3 || ponct || pause) { groupes.push(g); g = []; }
  });
  if (g.length) groupes.push(g);
  const gi = groupes.findIndex((gr, i) => f >= gr[0].debut && f < (groupes[i + 1]?.[0].debut ?? gr[gr.length - 1].fin + 12));
  if (gi < 0) return null;
  const gr = groupes[gi];
  const s = spring({ frame: f - gr[0].debut, fps, config: { damping: 12, stiffness: 320, mass: 0.5 } });
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1500, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px 14px',
      transform: `scale(${0.8 + 0.2 * s})` }}>
      {gr.map((m, i) => {
        const actif = f >= m.debut && (f < m.fin + 2 || i === gr.length - 1);
        return (
          <span key={i} style={{ fontFamily: POLICE_SOUSTITRE, fontSize: 74, textTransform: 'uppercase', color: '#fff', padding: '0 12px', borderRadius: 12,
            background: actif ? C.rouge : 'transparent', WebkitTextStroke: `3px ${C.trait}`, paintOrder: 'stroke fill', textShadow: '0 5px 0 rgba(0,0,0,0.35)', lineHeight: 1.25 }}>{m.t}</span>
        );
      })}
    </div>
  );
};
