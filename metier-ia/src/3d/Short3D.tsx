import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { AbsoluteFill, Easing, interpolate, random, Sequence, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StyleProvider, type Style, type V3 } from './Monde';
import { Perso3D } from './Perso3D';
import { Animal3D, Robot3D } from './Animaux3D';
import { Objet3D } from './Objets3D';
import { Decor3D, EXTERIEURS3D, fondDecor } from './Decors3D';
import { Bulle, Carte, Confettis, Etiquette, PastilleAge, PastilleVerte, SousTitres, Succes } from '../Overlays';
import { Effet, ObjetScene } from '../Effets';
import { C, H, W } from '../theme';
import type { Apparence, Plan, Scene as SceneT } from '../types';

const O = 8; // chevauchement (frames) pour les transitions

// ---------------------------------------------------------------- caméra
const Camera: React.FC<{ pos: V3; vise: V3; fov: number }> = ({ pos, vise, fov }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  (camera as any).fov = fov;
  camera.lookAt(...vise);
  camera.updateProjectionMatrix();
  return null;
};
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function cameraDe(style: Style, f: number, dur: number, index: number, s: SceneT, tete: V3, punch: number) {
  const t = interpolate(f, [0, Math.max(1, dur)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
  const sens = index % 2 ? -1 : 1;
  const ampl = s.camera === 'travelling' ? 3.2 : 1.0;
  let pos: V3, vise: V3, fov: number;
  if (style === 'diorama') {
    const a = 0.62 + sens * (t - 0.5) * (s.camera === 'travelling' ? 0.9 : 0.35);
    pos = [Math.sin(a) * 21, 14, Math.cos(a) * 21]; vise = [0, 1.6, 0]; fov = 27;
  } else if (style === 'jouet') {
    pos = [sens * (-1.4 + t * 2.4) * ampl, 4.0 - t * 0.3, 13.0 - t * 1.8]; vise = [0.1, 2.4, 0]; fov = 40;
  } else {
    pos = [sens * (2.8 - t * 3.8) * ampl * 0.8, 1.5 + t * 0.5, 11.6 - t * 0.9]; vise = [0.1, 2.7, 0]; fov = 46;
  }
  const proche: V3 = [tete[0] + 0.5, tete[1] + 0.25, tete[2] + 3.4];
  if (s.camera === 'zoom_visage') {
    const k = interpolate(f, [0, 26], [0, 0.85], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
    pos = mix(pos, proche, k); vise = mix(vise, tete, k);
  }
  if (s.camera === 'recul') {
    const k = interpolate(f, [0, 30], [0.9, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
    pos = mix(pos, proche, k); vise = mix(vise, tete, k);
  }
  const cut = interpolate(f, [0, 8], [0.06, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); // petit « punch » à la coupe
  const k = cut + punch;
  pos = mix(pos, vise, k);
  if (s.camera === 'secousse') pos = [pos[0] + Math.sin(f * 1.9) * 0.05, pos[1] + Math.cos(f * 2.3) * 0.05, pos[2]];
  return { pos, vise, fov };
}

// ---------------------------------------------------------------- figurants variés
const PEAUX = ['#8d5524', '#c68642', '#e0ac69', '#f1c27d', '#ffdbac', '#a0673c'];
const HAUTS = ['#ef6f5e', '#2a9d8f', '#8e5bd0', '#f4a261', '#4caf50', '#e76f8e', '#3a86ff'];
const figurant = (i: number): Apparence => ({
  peau: PEAUX[Math.floor(random(`p${i}`) * PEAUX.length)],
  cheveux: ['#2b1d14', '#4a2f1d', '#111111', '#7a4b2a', '#d9a066'][i % 5],
  haut: HAUTS[(i * 3 + 1) % HAUTS.length],
  bas: ['#2d3142', '#3d405b', '#264653'][i % 3],
  coiffure: (['queue', 'degrade', 'afro', 'frange', 'long', 'boucle'] as Apparence['coiffure'][])[i % 6],
  tenue: (['hoodie', 'tshirt', 'pull', 'chemise'] as Apparence['tenue'][])[i % 4],
  accessoire: (['casquette', 'aucun', 'boucles', 'bonnet', 'ecouteurs'] as Apparence['accessoire'][])[i % 5],
  chaussures: ['#e5383b', '#2b47c9', '#f1efe8', '#3b2a22'][i % 4],
});

// ---------------------------------------------------------------- objets 3D selon leur mode
const pop = (d: number) => (d < 0 ? 0 : 1 - Math.exp(-d / 4) * Math.cos(d * 0.55));
const ObjetMonde: React.FC<{ nom: string; mode: string; d: number; perso: V3; vivant?: boolean }> = ({ nom, mode, d, perso, vivant }) => {
  if (d < 0) return null;
  const e = pop(d);
  if (mode === 'pose') {
    return <group position={[perso[0] + 1.35, 2.3 + Math.sin(d / 10) * 0.12, perso[2] + 0.3]} rotation={[0, Math.sin(d / 20) * 0.5, Math.sin(d / 14) * 0.08]} scale={0.85 * e}><Objet3D nom={nom} f={d} vivant={vivant} /></group>;
  }
  if (mode === 'orbite') {
    return <group>{[0, 1, 2].map((i) => { const a = d / 14 + (i * Math.PI * 2) / 3; return <group key={i} position={[perso[0] + Math.cos(a) * 1.1, 3.0 + Math.sin(a * 2) * 0.1, perso[2] + Math.sin(a) * 1.1]} rotation={[0, -a, 0]} scale={0.45 * e}><Objet3D nom={nom} f={d + i * 9} vivant={vivant} /></group>; })}</group>;
  }
  if (mode === 'pluie') {
    return <group>{Array.from({ length: 14 }).map((_, i) => {
      const t = ((d * (0.03 + (i % 4) * 0.006) + i * 0.29) % 1);
      return <group key={i} position={[perso[0] - 1.6 + ((i * 1.37) % 5), 6.5 - t * 7, perso[2] + 0.9 + ((i * 0.53) % 1.3)]} rotation={[d / 9 + i, d / 13 + i * 2, i]} scale={0.42}><Objet3D nom={nom} f={d + i * 5} /></group>;
    })}</group>;
  }
  if (mode === 'jete') {
    const t = Math.min(1, d / 30);
    if (t >= 1) return null;
    return <group position={[perso[0] + 0.6 + t * 5, 1.6 + 3 * t - 4.5 * t * t, perso[2] - t * 3]} rotation={[d * 0.4, d * 0.3, 0]} scale={0.5}><Objet3D nom={nom} f={d} /></group>;
  }
  return null;
};

// ---------------------------------------------------------------- calculs communs d'une scène (3D et habillage)
function etatScene(s: SceneT, precedente: SceneT | undefined, index: number, f: number, style: Style) {
  const dur = s.fin - s.debut;
  const rel = (abs: number) => abs - s.debut;
  const tCarte = s.carte ? rel(s.carte.debut) : null;
  const tSucces = s.succes ? rel(s.succes.debut) : null;
  const depuis = (t: number | null) => (t === null ? 999 : f - t);
  const punch = (t: number | null) => { const d = depuis(t); return d >= 0 && d < 14 ? 0.08 * Math.exp(-d / 4) : 0; };
  const echec = !!s.succes?.echec;
  let action = s.action;
  let humeur = s.humeur;
  if (tSucces !== null && depuis(tSucces) >= 0 && depuis(tSucces) < 34) {
    if (echec) { humeur = 'surpris'; action = 'choque'; } else { humeur = 'fier'; action = 'celebre'; }
  } else if (tCarte !== null && depuis(tCarte) >= 0 && depuis(tCarte) < 22 && (humeur === 'neutre' || humeur === 'inquiet')) {
    humeur = 'surpris';
  }
  const robot = s.robot && s.robot !== 'aucun' ? s.robot : null;
  const nouveauDecor = !precedente || precedente.decor !== s.decor;
  let px = robot ? -1.1 : -0.4;
  let rotY = 0.25;
  if (s.action === 'marche' || s.action === 'court') { px = interpolate(f, [0, dur], [px - 1.8, px + 0.8], { extrapolateLeft: 'clamp' }); rotY = 1.0; }
  if (nouveauDecor && index > 0 && f < 18 && s.action !== 'marche' && s.action !== 'court') {
    px = interpolate(f, [0, 18], [px - 3.2, px], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
    action = 'marche'; rotY = 1.0;
  }
  const pz = 0.9;
  const tete: V3 = [px, 2.1, pz];
  const cam = cameraDe(style, f, dur, index, s, tete, punch(tCarte) + punch(tSucces));
  const secousse = echec && depuis(tSucces) >= 0 && depuis(tSucces) < 16 ? 14 * Math.exp(-depuis(tSucces) / 5) : 0;
  return { dur, rel, depuis, tSucces, echec, action, humeur, robot, nouveauDecor, px, pz, rotY, cam, secousse };
}

// ---------------------------------------------------------------- contenu 3D d'une scène (dans le canvas unique)
const Contenu3D: React.FC<{ s: SceneT; perso: Apparence; precedente?: SceneT; index: number; style: Style; f: number }> = ({ s, perso, precedente, index, style, f }) => {
  const e = etatScene(s, precedente, index, f, style);
  const diorama = style === 'diorama';
  const nb = Math.min(3, s.collegues ?? 0);
  const posFig: V3[] = diorama ? [[-2.6, 0, -0.9], [2.6, 0, -1.2], [-2.9, 0, 1.4]] : [[-2.5, 0, -1.0], [2.5, 0, -1.2], [-3.4, 0, 0.6]];
  const robotY = e.robot && (!precedente || precedente.robot !== s.robot) ? interpolate(f, [0, 18], [6, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.4)) }) : 0;
  const objets = s.objets ?? [];
  const enMain = objets.find((ob) => ob.mode === 'main' && f >= ob.debut - s.debut);
  const actionFig = e.action === 'celebre' ? 'saute' : ['applaudit', 'danse', 'tape'].includes(e.action) ? e.action : 'idle';
  const animalX = e.robot ? 0.6 : e.px > 0.5 ? e.px - 1.9 : 1.5;
  const exterieur = EXTERIEURS3D.has(s.decor);
  return (
    <StyleProvider value={style}>
      <Camera {...e.cam} />
      <hemisphereLight args={[s.nuit ? '#aab4ff' : '#fff8ee', '#b98d6a', s.nuit ? 0.45 : style === 'cel' ? 0.95 : 0.75]} />
      <directionalLight position={exterieur ? [6, 11, 7] : [5, 9, 6]} intensity={s.nuit ? 0.9 : style === 'cel' ? 2.3 : 2.1} color={s.nuit ? '#c8d0ff' : '#fff1dc'} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-bias={-0.0004} shadow-normalBias={0.02} />
      <directionalLight position={[-6, 6, -7]} intensity={style === 'cel' ? 0.6 : 1.3} color="#b8d4ff" />
      <directionalLight position={[-4, 3, 8]} intensity={0.35} color="#ffe0f0" />
      <Decor3D nom={s.decor} f={f} nuit={s.nuit} tableau={s.tableau} diorama={diorama} />
      {Array.from({ length: nb }).map((_, i) => (
        <Perso3D key={i} a={figurant(i)} p={[posFig[i][0] + (e.nouveauDecor && index > 0 ? interpolate(f, [0, 22 + i * 4], [i % 2 ? 4 : -4, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) }) : 0), 0, posFig[i][2]]}
          rotY={posFig[i][0] > 0 ? -0.5 : 0.5} f={f + i * 13} action={actionFig as SceneT['action']} humeur={e.humeur === 'triste' || e.humeur === 'inquiet' ? 'inquiet' : 'content'} echelle={0.88} emote={false} />
      ))}
      {perso.espece && perso.espece !== 'humain'
        ? <Animal3D nom={perso.espece} p={[e.px, 0, e.pz]} rotY={e.rotY} f={f} action={e.action} humeur={e.humeur} echelle={1.35} objetMain={enMain?.nom} />
        : <Perso3D a={perso} p={[e.px, 0, e.pz]} rotY={e.rotY} f={f} action={e.action} humeur={e.humeur} objetMain={enMain?.nom} />}
      {s.animal && s.animal.nom && <Animal3D nom={s.animal.nom} p={[animalX, 0, 1.2]} rotY={-0.4} f={f + 7} action={(s.animal.action ?? 'idle') as SceneT['action']} humeur={s.animal.humeur ?? 'content'} echelle={0.85} />}
      {e.robot && <Robot3D mode={e.robot} p={[1.7, robotY, 0.4]} f={f} />}
      {objets.filter((ob) => ob.mode !== 'main' && ob.mode !== 'geant' && ob.mode !== 'barre').map((ob, i) => (
        <ObjetMonde key={i} nom={ob.nom} mode={ob.mode} vivant={ob.vivant} d={f - (ob.debut - s.debut)} perso={[e.px, 0, e.pz]} />
      ))}
    </StyleProvider>
  );
};

// ---------------------------------------------------------------- habillage 2D d'une scène (dans une Sequence)
const Habillage: React.FC<{ s: SceneT; precedente?: SceneT; index: number; style: Style }> = ({ s, precedente, index, style }) => {
  const f = useCurrentFrame();
  const e = etatScene(s, precedente, index, f, style);
  const objets = s.objets ?? [];
  const d = e.depuis(e.tSucces);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        {objets.filter((ob) => ob.mode === 'geant' || ob.mode === 'barre').map((ob, i) => <ObjetScene key={i} nom={ob.nom} mode={ob.mode} vivant={ob.vivant} d={f - (ob.debut - s.debut)} px={540} />)}
        <Effet nom={s.effet} f={f} />
      </svg>
      {s.confettis && <Confettis debut={0} />}
      {e.echec && d >= 0 && d < 10 && <AbsoluteFill style={{ background: C.rouge, opacity: 0.25 * (1 - d / 10) }} />}
      {!e.echec && d >= 0 && d < 8 && <AbsoluteFill style={{ background: '#fff', opacity: 0.35 * (1 - d / 8) }} />}
      {s.age !== undefined && <PastilleAge age={s.age} label={s.compteur || 'ÂGE'} de={(precedente?.compteur || 'ÂGE') === (s.compteur || 'ÂGE') ? precedente?.age : undefined} debut={precedente?.age === s.age && precedente?.compteur === s.compteur ? -30 : 0} />}
      {s.badge && <PastilleVerte texte={s.badge} debut={precedente?.badge === s.badge ? -30 : 0} />}
      {s.etiquette && <Etiquette texte={s.etiquette} debut={0} />}
      {s.carte && <Carte c={{ ...s.carte, debut: e.rel(s.carte.debut) }} />}
      {s.succes && <Succes titre={s.succes.titre} echec={s.succes.echec} debut={e.rel(s.succes.debut)} />}
      {s.bulle && <Bulle texte={s.bulle.texte} debut={e.rel(s.bulle.debut)} x={e.robot ? 760 : 470} y={style === 'diorama' ? 760 : 700} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- transitions dessinées par-dessus la coupe
const TRANS = ['balayage', 'iris', 'flash', 'balayage2', 'coupe'];
const Transition: React.FC<{ coupe: number; index: number }> = ({ coupe, index }) => {
  const f = useCurrentFrame();
  const d = f - coupe;
  if (d < -6 || d > 6) return null;
  const type = TRANS[index % TRANS.length];
  if (type === 'coupe') return null;
  if (type === 'flash') return <AbsoluteFill style={{ background: '#fff', opacity: interpolate(d, [-2, 0, 6], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }} />;
  if (type === 'iris') {
    const r = d < 0 ? interpolate(d, [-6, 0], [130, 0], { extrapolateLeft: 'clamp' }) : interpolate(d, [0, 6], [0, 130], { extrapolateRight: 'clamp' });
    return <AbsoluteFill style={{ background: '#1d1b26', WebkitMaskImage: `radial-gradient(circle at 50% 55%, transparent ${r}%, #000 ${r + 0.5}%)`, maskImage: `radial-gradient(circle at 50% 55%, transparent ${r}%, #000 ${r + 0.5}%)` }} />;
  }
  // balayage : une bande colorée traverse l'écran et cache la coupe
  const x = interpolate(d, [-6, 6], [-1.6, 1.6]) * W;
  const couleur = type === 'balayage' ? C.or : C.vert;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -400, left: x - W * 0.2, width: W * 1.4, height: H + 800, transform: 'rotate(14deg)', background: couleur, borderLeft: `40px solid ${C.trait}`, borderRight: `40px solid ${C.trait}` }} />
    </AbsoluteFill>
  );
};

export const Short3D: React.FC<Plan & { style3d?: Style }> = (plan) => {
  const style: Style = (['jouet', 'diorama', 'cel'] as Style[]).includes(plan.style3d as Style) ? (plan.style3d as Style) : 'cel';
  const fAbs = useCurrentFrame();
  let i = plan.scenes.findIndex((s) => fAbs >= s.debut && fAbs < s.fin);
  if (i < 0) i = fAbs < (plan.scenes[0]?.debut ?? 0) ? 0 : plan.scenes.length - 1;
  const s = plan.scenes[i];
  if (!s) return <AbsoluteFill style={{ background: '#000' }} />;
  const f = fAbs - s.debut;
  const e = etatScene(s, plan.scenes[i - 1], i, f, style);
  return (
    <AbsoluteFill style={{ background: fondDecor(s.decor, s.nuit, style === 'diorama') }}>
      {/* un seul moteur 3D pour toute la vidéo : la scène affichée change selon l'image */}
      <AbsoluteFill style={{ transform: `translate(${e.secousse * Math.sin(f * 2.7)}px, ${e.secousse * Math.cos(f * 3.3)}px)` }}>
        <ThreeCanvas width={W} height={H} shadows flat gl={{ antialias: true, alpha: true }} camera={{ position: e.cam.pos, fov: e.cam.fov }}>
          <Contenu3D key={i} s={s} perso={plan.perso} precedente={plan.scenes[i - 1]} index={i} style={style} f={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 95% 75% at 50% 50%, rgba(0,0,0,0) 62%, rgba(30,20,50,0.26) 100%)' }} />
      {plan.scenes.map((sc, k) => (
        <Sequence key={k} from={sc.debut} durationInFrames={Math.max(1, sc.fin - sc.debut)}>
          <Habillage s={sc} precedente={plan.scenes[k - 1]} index={k} style={style} />
        </Sequence>
      ))}
      {plan.scenes.slice(1).map((sc, k) => <Transition key={k} coupe={sc.debut} index={k + 1} />)}
      <SousTitres mots={plan.mots} />
    </AbsoluteFill>
  );
};
