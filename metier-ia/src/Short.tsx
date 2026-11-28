import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Decor } from './Decors';
import { Perso } from './Perso';
import { Robot } from './Robot';
import { Bulle, Carte, Confettis, Etiquette, PastilleAge, PastilleVerte, SousTitres, Succes } from './Overlays';
import { H, PIEDS_Y, W } from './theme';
import type { Apparence, Plan, Scene as SceneT } from './types';

// Polices intégrées en base64 : aucun chargement réseau, donc aucun blocage pendant le rendu
import { AntonV, Lilita, NunitoV } from './polices';
const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
if (typeof document !== 'undefined') {
  // Police binaire : utilisable dès qu'elle est ajoutée au document, sans attendre de réseau.
  [
    new FontFace('Lilita', b64(Lilita)),
    new FontFace('NunitoV', b64(NunitoV), { weight: '200 1000' }),
    new FontFace('AntonV', b64(AntonV)),
  ].forEach((f) => { (document as any).fonts.add(f); f.load().catch(() => undefined); });
}

const PEAUX = ['#8d5524', '#c68642', '#e0ac69', '#f1c27d', '#ffdbac', '#a0673c'];
const HAUTS = ['#3a86ff', '#ef6f5e', '#2a9d8f', '#8e5bd0', '#f4a261', '#4caf50', '#e76f8e'];
const COIFFURES: Apparence['coiffure'][] = ['court', 'long', 'chignon', 'boucle', 'court'];

const figurant = (i: number): Apparence => ({
  peau: PEAUX[Math.floor(random(`p${i}`) * PEAUX.length)],
  cheveux: ['#2b1d14', '#4a2f1d', '#111', '#7a4b2a'][i % 4],
  haut: HAUTS[(i * 3 + 1) % HAUTS.length],
  bas: ['#2d3142', '#3d405b', '#4a4e69'][i % 3],
  coiffure: COIFFURES[i % COIFFURES.length],
  tenue: i % 2 ? 'tshirt' : 'chemise',
  lunettes: i % 3 === 2,
});

const Scene: React.FC<{ s: SceneT; perso: Apparence; precedente?: SceneT }> = ({ s, perso, precedente }) => {
  const f = useCurrentFrame();
  const dur = s.fin - s.debut;
  // « punch » à chaque coupe puis léger zoom continu
  const zoom = interpolate(f, [0, 8], [1.09, 1.0], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }) + interpolate(f, [8, dur], [0, 0.035], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const robot = s.robot && s.robot !== 'aucun' ? s.robot : null;
  const nb = Math.min(4, s.collegues ?? 0);
  let px = robot ? 360 : 540;
  if (s.action === 'marche') px = interpolate(f, [0, dur], [px - 200, px + 80]);
  const posFig = robot ? [170, 40, 120, 60] : [180, 900, 80, 1000];
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 60%' }}>
        <Decor nom={s.decor} f={f} nuit={s.nuit} tableau={s.tableau} />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
          {Array.from({ length: nb }).map((_, i) => (
            <Perso key={i} a={figurant(i)} humeur={s.humeur === 'triste' || s.humeur === 'inquiet' ? 'inquiet' : 'content'}
              action={s.action === 'celebre' ? 'saute' : s.action === 'tape' ? 'tape' : 'idle'} f={f} decalage={i * 13} x={posFig[i]} y={PIEDS_Y - 40} echelle={0.82} />
          ))}
          <Perso a={perso} humeur={s.humeur} action={s.action} f={f} x={px} y={PIEDS_Y} echelle={1.08} />
          {robot && <Robot mode={robot} f={f} x={790} y={PIEDS_Y} />}
        </svg>
      </AbsoluteFill>
      {s.confettis && <Confettis debut={0} />}
      {s.age !== undefined && <PastilleAge age={s.age} debut={precedente?.age === s.age ? -30 : 0} />}
      {s.badge && <PastilleVerte texte={s.badge} debut={precedente?.badge === s.badge ? -30 : 0} />}
      {s.etiquette && <Etiquette texte={s.etiquette} debut={0} />}
      {s.carte && <Carte c={{ ...s.carte, debut: s.carte.debut - s.debut }} />}
      {s.succes && <Succes titre={s.succes.titre} echec={s.succes.echec} debut={s.succes.debut - s.debut} />}
      {s.bulle && <Bulle texte={s.bulle.texte} debut={s.bulle.debut - s.debut} x={robot ? 790 : px + 60} y={robot ? 830 : 880} />}
    </AbsoluteFill>
  );
};

export const Short: React.FC<Plan> = (plan) => (
  <AbsoluteFill style={{ background: '#000' }}>
    {plan.scenes.map((s, i) => (
      <Sequence key={i} from={s.debut} durationInFrames={Math.max(1, s.fin - s.debut)}>
        <Scene s={s} perso={plan.perso} precedente={plan.scenes[i - 1]} />
      </Sequence>
    ))}
    <SousTitres mots={plan.mots} />
    {plan.audio && <Audio src={staticFile(plan.audio)} />}
  </AbsoluteFill>
);
