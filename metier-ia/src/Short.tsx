import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Decor } from './Decors';
import { Perso } from './Perso';
import { Robot } from './Robot';
import { Bulle, Carte, Confettis, Etiquette, PastilleAge, PastilleVerte, SousTitres, Succes } from './Overlays';
import { C, H, PIEDS_Y, W } from './theme';
import { Binaire, Emote } from './Emotes';
import { Effet, EmoteAction, ObjetScene } from './Effets';
import { Animal } from './Animaux';
import { PremierPlan, Volumes } from './Profondeur';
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
const COIFFURES: Apparence['coiffure'][] = ['queue', 'degrade', 'afro', 'frange', 'meche', 'long', 'boucle'];
const TENUES: Apparence['tenue'][] = ['hoodie', 'tshirt', 'pull', 'chemise', 'tshirt'];
const ACCESS: Apparence['accessoire'][] = ['aucun', 'casquette', 'boucles', 'aucun', 'ecouteurs', 'bonnet'];

const figurant = (i: number): Apparence => ({
  peau: PEAUX[Math.floor(random(`p${i}`) * PEAUX.length)],
  cheveux: ['#2b1d14', '#4a2f1d', '#111', '#7a4b2a'][i % 4],
  haut: HAUTS[(i * 3 + 1) % HAUTS.length],
  bas: ['#2d3142', '#3d405b', '#4a4e69'][i % 3],
  coiffure: COIFFURES[i % COIFFURES.length],
  tenue: TENUES[i % TENUES.length],
  accessoire: ACCESS[(i * 2 + 1) % ACCESS.length],
  chaussures: ['#e5383b', '#2b47c9', '#f1efe8', '#3b2a22'][i % 4],
  lunettes: i % 3 === 2,
});

const P3D = 1600; // perspective de la caméra (px)
const Z_FOND = 380; // profondeur du décor
const Z_AVANT = 240; // profondeur du premier plan
const O = 8; // chevauchement (frames) pour les transitions entre scènes

const Scene: React.FC<{ s: SceneT; perso: Apparence; precedente?: SceneT; index: number }> = ({ s, perso, precedente, index }) => {
  const brut = useCurrentFrame();
  const o = index > 0 ? O : 0;
  const f = brut - o; // frame locale : 0 = début réel de la scène (négatif pendant la transition)
  const dur = s.fin - s.debut;
  const rel = (abs: number) => abs - s.debut; // frame absolue -> locale

  // --- Réactions aux moments clés (carte, succès, échec)
  const tCarte = s.carte ? rel(s.carte.debut) : null;
  const tSucces = s.succes ? rel(s.succes.debut) : null;
  const depuis = (t: number | null) => (t === null ? 999 : f - t);
  const punch = (t: number | null) => { const d = depuis(t); return d >= 0 && d < 14 ? 0.06 * Math.exp(-d / 4) : 0; };
  const echec = s.succes?.echec;
  const secousse = echec && depuis(tSucces) >= 0 && depuis(tSucces) < 16 ? 14 * Math.exp(-depuis(tSucces) / 5) : 0;
  let action = s.action;
  let humeur = s.humeur;
  if (tSucces !== null && depuis(tSucces) >= 0 && depuis(tSucces) < 34) {
    if (echec) { humeur = 'surpris'; action = 'choque'; } else { humeur = 'fier'; action = 'celebre'; }
  } else if (tCarte !== null && depuis(tCarte) >= 0 && depuis(tCarte) < 22 && (humeur === 'neutre' || humeur === 'inquiet')) {
    humeur = 'surpris';
  }

  // --- Caméra : punch à la coupe, lente dérive alternée, punch aux événements
  const zoom = interpolate(f, [0, 8], [1.08, 1.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })
    + interpolate(f, [8, dur], [0, 0.05], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    + punch(tCarte) + punch(tSucces);
  const cam = s.camera ?? 'normal';
  const amp = cam === 'travelling' ? 75 : 18;
  const derive = interpolate(f, [0, dur], index % 2 ? [-amp, amp] : [amp, -amp], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const trem = cam === 'secousse' ? 4 : 0;
  const sx = secousse * Math.sin(f * 2.7) + trem * Math.sin(f * 1.9), sy = secousse * Math.cos(f * 3.3) + trem * Math.cos(f * 2.3);
  const zoomCam = cam === 'zoom_visage' ? interpolate(f, [0, 24], [0, 0.5], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) })
    : cam === 'recul' ? interpolate(f, [0, 26], [0.55, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }) : 0;

  // --- Transition d'entrée (alterne : glissé rapide, zoom traversant, coupe sèche)
  const type = index === 0 ? 'coupe' : ['glisse', 'cercle', 'zoom', 'rideau', 'flash', 'coupe'][index % 6];
  const p = o ? interpolate(brut, [0, o], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }) : 1;
  let entree: React.CSSProperties = {};
  if (type === 'glisse' && o) entree = { transform: `translateX(${(1 - p) * W}px)`, filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined };
  else if (type === 'zoom' && o) entree = { transform: `scale(${1 + (1 - p) * 0.6})`, opacity: p, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined };
  else if (type === 'cercle' && o) entree = { clipPath: `circle(${p * 120}% at 50% 58%)` };
  else if (type === 'rideau' && o) entree = { clipPath: `inset(0 ${(1 - p) * 100}% 0 0)` };
  else if (o) entree = { opacity: brut >= o ? 1 : 0 };
  const flashBlanc = type === 'flash' && o ? interpolate(brut, [o - 2, o + 10], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;

  // --- Placement et entrée des personnages
  const robot = s.robot && s.robot !== 'aucun' ? s.robot : null;
  const nb = Math.min(3, s.collegues ?? 0);
  const nouveauDecor = !precedente || precedente.decor !== s.decor;
  let px = robot ? 360 : 540;
  if (s.action === 'marche') px = interpolate(f, [0, dur], [px - 200, px + 80], { extrapolateLeft: 'clamp' });
  const entreeEnMarchant = nouveauDecor && index > 0 && f < 16 && s.action !== 'marche';
  if (entreeEnMarchant) { px = interpolate(f, [-O, 16], [px - 330, px], { extrapolateLeft: 'clamp', easing: Easing.out(Easing.quad) }); action = 'marche'; }
  const robotY = robot && (!precedente || precedente.robot !== s.robot)
    ? interpolate(f, [0, 18], [-700, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.4)) }) : 0;
  const posFig = robot ? [170, 40, 120] : [180, 900, 80];
  const objets = s.objets ?? [];
  const enMain = objets.find((ob) => ob.mode === 'main' && f >= ob.debut - s.debut);
  const actionFig = action === 'celebre' ? 'saute' : ['applaudit', 'danse', 'tape'].includes(action) ? action : 'idle';
  const origine = `${(px / W) * 100}% ${((PIEDS_Y - 420) / H) * 100}%`;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', ...entree }}>
      <AbsoluteFill style={{ transform: `scale(${1 + zoomCam})`, transformOrigin: origine }}>
      {/* Monde en 3D : décor au fond (flou), personnages au milieu, premier plan devant (flou). La caméra tourne et avance. */}
      <AbsoluteFill style={{ perspective: `${P3D}px`, perspectiveOrigin: '50% 60%' }}>
      <AbsoluteFill style={{ transformStyle: 'preserve-3d', transformOrigin: '50% 62%',
        transform: `translate3d(${derive * 1.0 + sx}px, ${sy}px, ${(zoom - 1) * P3D * 0.85}px) rotateY(${derive * 0.1}deg) rotateX(${0.8 + Math.sin(f / 70) * 0.4}deg)` }}>
        <AbsoluteFill style={{ transform: `translateZ(${-Z_FOND}px) scale(${((P3D + Z_FOND) / P3D) * 1.13})` }}>
          <Decor nom={s.decor} f={f} nuit={s.nuit} tableau={s.tableau} />
          {/* brume légère : le fond paraît plus loin (moins coûteux qu'un flou) */}
          <AbsoluteFill style={{ background: s.nuit ? 'rgba(20,22,50,0.16)' : 'linear-gradient(rgba(235,242,250,0.10), rgba(235,242,250,0.22) 60%, rgba(0,0,0,0) 72%)' }} />
        </AbsoluteFill>
        <AbsoluteFill>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
          <Volumes />
          {Array.from({ length: nb }).map((_, i) => (
            <Perso key={i} a={figurant(i)} humeur={humeur === 'triste' || humeur === 'inquiet' ? 'inquiet' : humeur === 'fier' ? 'content' : 'content'}
              action={actionFig as SceneT['action']} f={f} decalage={i * 13} retourne={posFig[i] > 540}
              x={posFig[i] + (nouveauDecor && index > 0 ? interpolate(f, [-O, 18 + i * 4], [i % 2 ? 400 : -400, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) }) : 0)}
              y={PIEDS_Y - 40} echelle={0.82} />
          ))}
          {s.animal && s.animal.nom && <Animal nom={s.animal.nom} humeur={s.animal.humeur ?? 'content'} action={(s.animal.action ?? 'idle') as SceneT['action']} f={f + 7} x={px > 540 ? px - 300 : px + 300} y={PIEDS_Y + 10} echelle={0.75} retourne={px > 540} />}
          {perso.espece && perso.espece !== 'humain'
            ? <Animal nom={perso.espece} humeur={humeur} action={action} f={f} x={px} y={PIEDS_Y} echelle={1.15} objetMain={enMain?.nom} a={perso} />
            : <Perso a={perso} humeur={humeur} action={action} f={f} x={px} y={PIEDS_Y} echelle={1.08} objetMain={enMain?.nom} />}
          <Emote humeur={humeur} action={action} f={Math.max(0, f)} x={px + 20} y={PIEDS_Y - 610} />
          <EmoteAction action={action} f={Math.max(0, f)} x={px} y={PIEDS_Y - 560} />
          {robot && <Robot mode={robot} f={f} x={790} y={PIEDS_Y + robotY} />}
          {robot === 'remplace' && <Binaire f={f} x={790} y={PIEDS_Y + robotY} />}
          {objets.filter((ob) => ob.mode !== 'main').map((ob, i) => <ObjetScene key={i} nom={ob.nom} mode={ob.mode} vivant={ob.vivant} d={f - (ob.debut - s.debut)} px={px} />)}
          <Effet nom={s.effet} f={f} />
        </svg>
        </AbsoluteFill>
        <AbsoluteFill style={{ transform: `translateZ(${Z_AVANT}px) scale(${(P3D - Z_AVANT) / P3D})` }}>
          {/* premier plan dessiné en petit, flouté, puis agrandi : même rendu qu'un gros flou, 16 fois moins de calcul */}
          <div style={{ position: 'absolute', left: 0, top: 0, width: W / 4, height: H / 4, transform: 'scale(4)', transformOrigin: '0 0', filter: 'blur(1.8px)' }}>
            <div style={{ width: W, height: H, transform: 'scale(0.25)', transformOrigin: '0 0' }}>
              <PremierPlan decor={s.decor} f={f} nuit={s.nuit} />
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      </AbsoluteFill>
      </AbsoluteFill>
      {flashBlanc > 0 && <AbsoluteFill style={{ background: '#fff', opacity: flashBlanc }} />}
      {/* lumière douce et vignettage pour un rendu plus « fini » */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(255,248,225,0.10) 0%, rgba(0,0,0,0) 60%), radial-gradient(ellipse 95% 75% at 50% 48%, rgba(0,0,0,0) 62%, rgba(20,18,40,0.32) 100%)' }} />
      {s.confettis && <Confettis debut={o} />}
      {echec && depuis(tSucces) >= 0 && depuis(tSucces) < 10 && <AbsoluteFill style={{ background: C.rouge, opacity: 0.25 * (1 - depuis(tSucces) / 10) }} />}
      {!echec && depuis(tSucces) >= 0 && depuis(tSucces) < 8 && <AbsoluteFill style={{ background: '#fff', opacity: 0.35 * (1 - depuis(tSucces) / 8) }} />}
      {s.age !== undefined && <PastilleAge age={s.age} label={s.compteur || 'ÂGE'} de={(precedente?.compteur || 'ÂGE') === (s.compteur || 'ÂGE') ? precedente?.age : undefined} debut={precedente?.age === s.age && precedente?.compteur === s.compteur ? -30 : o} />}
      {s.badge && <PastilleVerte texte={s.badge} debut={precedente?.badge === s.badge ? -30 : o} />}
      {s.etiquette && <Etiquette texte={s.etiquette} debut={o} />}
      {s.carte && <Carte c={{ ...s.carte, debut: rel(s.carte.debut) + o }} />}
      {s.succes && <Succes titre={s.succes.titre} echec={s.succes.echec} debut={rel(s.succes.debut) + o} />}
      {s.bulle && <Bulle texte={s.bulle.texte} debut={rel(s.bulle.debut) + o} x={robot ? 790 : px + 60} y={robot ? 830 : 880} />}
    </AbsoluteFill>
  );
};

export const Short: React.FC<Plan> = (plan) => (
  <AbsoluteFill style={{ background: '#000' }}>
    {plan.scenes.map((s, i) => {
      const o = i > 0 ? O : 0;
      const suite = i < plan.scenes.length - 1 ? O : 0;
      return (
        <Sequence key={i} from={s.debut - o} durationInFrames={Math.max(1, s.fin - s.debut + o + suite)}>
          <Scene s={s} perso={plan.perso} precedente={plan.scenes[i - 1]} index={i} />
        </Sequence>
      );
    })}
    <SousTitres mots={plan.mots} />
    {plan.audio && <Audio src={staticFile(plan.audio)} />}
  </AbsoluteFill>
);
