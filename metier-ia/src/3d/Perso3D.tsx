import React from 'react';
import { Boite, Boule, Gelule, Mat, OmbreContact, type V3 } from './Monde';
import { Objet3D } from './Objets3D';
import type { Action, Apparence, Humeur } from '../types';

const NOIR = '#1d1b26';

// ---------------------------------------------------------------- yeux (partagés avec les animaux)
export const Yeux: React.FC<{ y: number; z: number; ecart: number; r: number; f: number; humeur?: string; ferme?: boolean }> = ({ y, z, ecart, r, f, humeur, ferme }) => {
  const cligne = ferme ? 0.08 : f % 90 > 86 ? 0.12 : humeur === 'fier' ? 0.45 : 1;
  const petit = humeur === 'surpris' || humeur === 'choque';
  return (
    <group>
      {[-1, 1].map((c) => (
        <group key={c} position={[c * ecart, y, z]} scale={[1, cligne, 1]}>
          <mesh><sphereGeometry args={[r, 20, 20]} /><meshStandardMaterial color="#ffffff" roughness={0.3} /></mesh>
          <mesh position={[0, -r * 0.05, r * 0.62]}><sphereGeometry args={[r * (petit ? 0.32 : 0.5), 16, 16]} /><meshStandardMaterial color={NOIR} roughness={0.2} /></mesh>
          <mesh position={[r * 0.2, r * 0.22, r * 0.97]}><sphereGeometry args={[r * 0.15, 10, 10]} /><meshBasicMaterial color="#ffffff" /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- bouche et sourcils selon l'humeur
const Bouche: React.FC<{ humeur: Humeur; action: Action; f: number }> = ({ humeur, action, f }) => {
  if (action === 'dort') return <mesh position={[0, -0.2, 0.47]}><sphereGeometry args={[0.04, 12, 12]} /><meshStandardMaterial color="#5a1f2b" /></mesh>;
  if (humeur === 'surpris' || action === 'choque') return <mesh position={[0, -0.22, 0.46]} scale={[1, 1.3, 0.5]}><sphereGeometry args={[0.075, 16, 16]} /><meshStandardMaterial color="#5a1f2b" /></mesh>;
  if (humeur === 'fier' || action === 'celebre') {
    return (
      <group position={[0, -0.18, 0.45]}>
        <mesh rotation={[0, 0, Math.PI]} scale={[1, 1, 0.5]}><sphereGeometry args={[0.13, 20, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#5a1f2b" /></mesh>
        <mesh position={[0, -0.07, 0.02]} scale={[1, 0.5, 0.5]}><sphereGeometry args={[0.07, 12, 12]} /><meshStandardMaterial color="#f28482" /></mesh>
      </group>
    );
  }
  if (humeur === 'triste' || action === 'pleure' || action === 'assis_triste') return <mesh position={[0, -0.27, 0.45]}><torusGeometry args={[0.08, 0.022, 8, 20, Math.PI]} /><meshStandardMaterial color="#5a1f2b" /></mesh>;
  if (humeur === 'inquiet') return <mesh position={[0, -0.22, 0.47]} rotation={[0, 0, 0.15 * Math.sin(f / 4)]}><capsuleGeometry args={[0.018, 0.12, 4, 8]} /><meshStandardMaterial color="#5a1f2b" /></mesh>;
  if (humeur === 'neutre') return <mesh position={[0, -0.21, 0.47]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.018, 0.1, 4, 8]} /><meshStandardMaterial color="#5a1f2b" /></mesh>;
  return <mesh position={[0, -0.19, 0.47]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.09, 0.025, 8, 24, Math.PI]} /><meshStandardMaterial color="#5a1f2b" /></mesh>;
};

const Sourcils: React.FC<{ humeur: Humeur; action: Action; couleur: string }> = ({ humeur, action, couleur }) => {
  const triste = humeur === 'triste' || humeur === 'inquiet' || action === 'pleure';
  const haut = humeur === 'surpris' || action === 'choque';
  return (
    <group>
      {[-1, 1].map((c) => (
        <mesh key={c} position={[c * 0.19, 0.25 + (haut ? 0.06 : 0), 0.46]} rotation={[0, 0, Math.PI / 2 + c * (triste ? -0.4 : haut ? 0.1 : -0.08)]}>
          <capsuleGeometry args={[0.026, 0.1, 4, 8]} /><meshStandardMaterial color={couleur} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- émotions 3D au-dessus de la tête
export const Emote3D: React.FC<{ humeur: Humeur; action: Action; f: number }> = ({ humeur, action, f }) => {
  const b = Math.sin(f / 6) * 0.05;
  if (action === 'dort') {
    return (
      <group>
        {[0, 1, 2].map((i) => {
          const t = ((f + i * 20) % 60) / 60;
          return (
            <group key={i} position={[0.4 + t * 0.5, 0.6 + t * 0.9, 0]} scale={0.6 + i * 0.25} rotation={[0, 0, 0.2]}>
              {[[0, 0.12, 0.26, 0], [0, -0.12, 0.26, 0], [0, 0, 0.3, 0.75]].map(([x, y, l, r], k) => (
                <mesh key={k} position={[x, y, 0]} rotation={[0, 0, r]}><boxGeometry args={[l, 0.05, 0.05]} /><meshBasicMaterial color="#2b47c9" transparent opacity={Math.sin(t * Math.PI)} /></mesh>
              ))}
            </group>
          );
        })}
      </group>
    );
  }
  if (action === 'reflechit') {
    return (
      <group position={[0.35, 0.75 + b, 0]}>
        <mesh rotation={[0, 0, -0.6]}><torusGeometry args={[0.12, 0.04, 8, 20, Math.PI * 1.3]} /><meshStandardMaterial color="#2b47c9" emissive="#2b47c9" emissiveIntensity={0.3} /></mesh>
        <mesh position={[0, -0.2, 0]}><boxGeometry args={[0.07, 0.12, 0.07]} /><meshStandardMaterial color="#2b47c9" /></mesh>
        <mesh position={[0, -0.34, 0]}><sphereGeometry args={[0.045, 10, 10]} /><meshStandardMaterial color="#2b47c9" /></mesh>
      </group>
    );
  }
  if (action === 'choque' || humeur === 'surpris') {
    return (
      <group position={[0.42, 0.7 + b, 0]} rotation={[0, 0, -0.15]}>
        <mesh position={[0, 0.08, 0]}><capsuleGeometry args={[0.06, 0.22, 6, 12]} /><meshStandardMaterial color="#e5383b" emissive="#e5383b" emissiveIntensity={0.3} /></mesh>
        <mesh position={[0, -0.2, 0]}><sphereGeometry args={[0.065, 12, 12]} /><meshStandardMaterial color="#e5383b" /></mesh>
      </group>
    );
  }
  if (humeur === 'inquiet') {
    const t = (f % 40) / 40;
    return <mesh position={[-0.5, 0.25 - t * 0.35, 0.3]} scale={[0.8, 1.2, 0.8]}><sphereGeometry args={[0.07, 12, 12]} /><meshStandardMaterial color="#7fd0ff" transparent opacity={1 - t * 0.5} /></mesh>;
  }
  if (humeur === 'triste' || action === 'assis_triste') {
    return (
      <group position={[0, 1.0 + b * 0.5, 0]}>
        {[[-0.18, 0, 0.18], [0.12, 0.05, 0.22], [0.32, -0.02, 0.15], [-0.36, -0.03, 0.14]].map(([x, y, r], i) => <Boule key={i} rayon={r} c="#8a94a6" p={[x, y, 0]} seg={12} />)}
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-0.25 + i * 0.17, -0.25 - ((f * 0.04 + i * 0.13) % 0.4), 0]}><boxGeometry args={[0.02, 0.1, 0.02]} /><meshBasicMaterial color="#5aa9e6" /></mesh>)}
      </group>
    );
  }
  if (humeur === 'fier' || action === 'celebre' || action === 'danse') {
    return (
      <group>
        {[[-0.6, 0.4], [0.6, 0.55], [0, 0.85]].map(([x, y], i) => (
          <mesh key={i} position={[x, y + Math.sin(f / 7 + i) * 0.06, 0]} rotation={[0, f / 10 + i, f / 13]} scale={0.6 + 0.3 * Math.abs(Math.sin(f / 7 + i))}>
            <octahedronGeometry args={[0.12]} /><meshStandardMaterial color="#f4b400" emissive="#f4b400" emissiveIntensity={0.5} />
          </mesh>
        ))}
      </group>
    );
  }
  return null;
};

// ---------------------------------------------------------------- poses
type Pose = { bras: [number, number][]; jambe: number; tete: number; penche: number; bob: number; saut: number; dx: number; avance: number };

function poser(action: Action, f: number): Pose {
  const s = Math.sin;
  const p: Pose = { bras: [[0, 0.3], [0, -0.3]], jambe: 0, tete: 0, penche: 0, bob: Math.abs(s(f / 8)) * 0.03, saut: 0, dx: 0, avance: 0 };
  switch (action) {
    case 'marche': p.jambe = 0.5 * s(f / 4); p.bras = [[0.5 * s(f / 4), 0.3], [-0.5 * s(f / 4), -0.3]]; p.bob = Math.abs(s(f / 4)) * 0.08; break;
    case 'court': p.jambe = 0.9 * s(f / 2.5); p.bras = [[1.0 * s(f / 2.5), 0.35], [-1.0 * s(f / 2.5), -0.35]]; p.bob = Math.abs(s(f / 2.5)) * 0.18; p.avance = 0.18; break;
    case 'saute': p.saut = Math.abs(s(f / 6)) * 0.7; p.bras = [[0, 2.4], [0, -2.4]]; break;
    case 'celebre': p.saut = Math.abs(s(f / 5)) * 0.5; p.bras = [[0, 2.5 + 0.3 * s(f / 3)], [0, -2.5 + 0.3 * s(f / 3)]]; break;
    case 'danse': p.penche = 0.2 * s(f / 6); p.bras = [[0, 1.2 + s(f / 6)], [0, -1.2 + s(f / 6)]]; p.bob = Math.abs(s(f / 3)) * 0.12; p.dx = 0.15 * s(f / 6); break;
    case 'choque': p.bras = [[-0.4, 2.6], [-0.4, -2.6]]; p.tete = 0.05 * s(f * 2); p.dx = 0.02 * s(f * 2.5); break;
    case 'reflechit': p.bras = [[0, 0.25], [-2.3, -0.5]]; p.tete = -0.1 + 0.04 * s(f / 12); break;
    case 'telephone': p.bras = [[0, 0.25], [-2.7, -0.95]]; p.tete = 0.1; break;
    case 'boit': { const k = (s(f / 14) + 1) / 2; p.bras = [[0, 0.25], [-0.3 - k * 2.2, -0.45]]; p.tete = -0.15 * k; break; }
    case 'tape': p.bras = [[-1.3 + 0.08 * s(f * 1.3), 0.25], [-1.3 + 0.08 * s(f * 1.3 + 2), -0.25]]; p.tete = 0.15; break;
    case 'applaudit': { const k = Math.abs(s(f / 2.2)); p.bras = [[-1.2, -0.15 + 0.5 * k], [-1.2, 0.15 - 0.5 * k]]; p.bob = k * 0.04; break; }
    case 'salue': p.bras = [[0, 0.25], [0, -2.5 + 0.35 * s(f / 3)]]; p.tete = 0.08 * s(f / 10); break;
    case 'pointe': p.bras = [[0, 0.25], [-1.55, -0.5]]; p.tete = -0.05; break;
    case 'tousse': p.bras = [[-2.4, 0.5], [0, -0.3]]; p.penche = 0; p.tete = 0.2 + 0.08 * Math.abs(s(f / 3)); p.dx = 0.025 * s(f * 1.9); break;
    case 'dort': p.tete = 0.3; p.bras = [[0, 0.15], [0, -0.15]]; p.bob = 0.02 * s(f / 20); break;
    case 'pleure': p.tete = 0.25; p.bras = [[0, 0.2], [0, -0.2]]; p.dx = 0.012 * s(f * 1.4); break;
    case 'assis_triste': p.tete = 0.3; p.bras = [[0, 0.18], [0, -0.18]]; p.bob = -0.05; break;
    default: break;
  }
  return p;
}

const assombrir = (hex: string, k = 0.78) => {
  const n = parseInt((hex || '#888888').replace('#', '').padEnd(6, '0').slice(0, 6), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

// ---------------------------------------------------------------- personnage
export const Perso3D: React.FC<{ a: Apparence; p: V3; rotY?: number; f: number; action?: Action; humeur?: Humeur; echelle?: number; objetMain?: string | null; emote?: boolean }> = ({ a, p, rotY = 0, f, action = 'idle', humeur = 'content', echelle = 1, objetMain, emote = true }) => {
  const po = poser(action, f);
  const tenue = a.tenue ?? 'tshirt';
  const haut = tenue === 'blouse' ? '#fbfbfb' : a.haut;
  const courtes = tenue === 'tshirt' || tenue === 'tablier' || tenue === 'gilet';
  const coiffure = a.coiffure ?? 'court';
  const sansCheveux = coiffure === 'chauve';
  const couvert = a.accessoire === 'casquette' || a.accessoire === 'bonnet';
  return (
    <group>
      <OmbreContact p={[p[0] + po.dx, 0.015, p[2] + 0.05]} l={1.5 * echelle * (1 - po.saut * 0.5)} o={1 - po.saut * 0.6} />
      <group position={[p[0] + po.dx, p[1] + po.bob + po.saut, p[2]]} rotation={[po.avance, rotY, po.penche]} scale={echelle}>
        {/* jambes et chaussures */}
        {[-1, 1].map((c) => (
          <group key={c} position={[c * 0.17, 0.62, 0]} rotation={[c * po.jambe, 0, 0]}>
            <Gelule rayon={0.13} l={0.34} c={a.bas} p={[0, -0.25, 0]} />
            <Boite a={[0.28, 0.16, 0.42]} rad={0.07} c={a.chaussures ?? '#f1efe8'} p={[0, -0.55, 0.06]} />
            <Boite a={[0.3, 0.05, 0.44]} rad={0.02} c="#f7f5ef" p={[0, -0.62, 0.06]} />
          </group>
        ))}
        {/* corps et tenue */}
        <Gelule rayon={0.42} l={0.42} c={haut} p={[0, 1.12, 0]} />
        <mesh position={[0, 1.62, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.24, 0.06, 10, 28]} /><Mat c={tenue === 'chemise' || tenue === 'costume' ? '#ffffff' : assombrir(haut, 0.85)} /></mesh>
        {tenue === 'costume' && <group><Boite a={[0.1, 0.42, 0.06]} c="#e5383b" p={[0, 1.32, 0.42]} rad={0.02} /><Boite a={[0.36, 0.6, 0.06]} c={assombrir(haut, 0.7)} p={[-0.22, 1.25, 0.38]} r={[0, 0.2, 0.15]} rad={0.03} /><Boite a={[0.36, 0.6, 0.06]} c={assombrir(haut, 0.7)} p={[0.22, 1.25, 0.38]} r={[0, -0.2, -0.15]} rad={0.03} /></group>}
        {tenue === 'chemise' && [0, 1, 2].map((i) => <Boule key={i} rayon={0.025} c="#ffffff" p={[0, 1.45 - i * 0.18, 0.42]} seg={8} />)}
        {tenue === 'hoodie' && <group><Boule rayon={0.34} c={assombrir(haut)} p={[0, 1.7, -0.25]} s={[1.2, 0.6, 0.8]} /><Boite a={[0.5, 0.2, 0.06]} c={assombrir(haut, 0.88)} p={[0, 1.0, 0.41]} rad={0.04} />{[-1, 1].map((c) => <mesh key={c} position={[c * 0.09, 1.45, 0.44]}><capsuleGeometry args={[0.012, 0.16, 4, 6]} /><meshStandardMaterial color="#f1efe8" /></mesh>)}</group>}
        {tenue === 'tablier' && <Boite a={[0.55, 0.75, 0.06]} c="#f2efe6" p={[0, 1.0, 0.41]} rad={0.03} />}
        {tenue === 'gilet' && <Boite a={[0.75, 0.6, 0.06]} c="#ff8c1a" p={[0, 1.15, 0.41]} rad={0.04} />}
        {tenue === 'blouse' && <Boite a={[0.8, 0.9, 0.06]} c="#fbfbfb" p={[0, 0.95, 0.4]} rad={0.04} />}
        {(tenue === 'tshirt' || tenue === 'chemise') && <Boite a={[0.8, 0.06, 0.8]} c={assombrir(a.bas, 0.9)} p={[0, 0.78, 0]} rad={0.03} />}
        {/* bras */}
        {po.bras.map(([rx, rz], i) => {
          const c = i === 0 ? -1 : 1;
          return (
            <group key={i} position={[c * 0.5, 1.4, 0]} rotation={[rx, 0, rz]}>
              <Gelule rayon={0.11} l={0.42} c={courtes ? a.peau : haut} p={[0, -0.3, 0]} />
              {courtes && <Gelule rayon={0.125} l={0.12} c={haut} p={[0, -0.1, 0]} />}
              <Boule rayon={0.13} c={a.peau} p={[0, -0.62, 0]} />
              {c === 1 && objetMain && <group position={[0, -0.78, 0.08]} rotation={[-rx, 0, -rz]} scale={0.42}><Objet3D nom={objetMain} f={f} /></group>}
            </group>
          );
        })}
        {/* tête */}
        <group position={[0, 2.05, 0]} rotation={[po.tete, 0, 0]}>
          <Boule rayon={0.52} c={a.peau} />
          {[-1, 1].map((c) => <Boule key={c} rayon={0.11} c={a.peau} p={[c * 0.52, -0.02, 0]} s={[0.6, 1, 1]} />)}
          <Yeux y={0.05} z={0.42} ecart={0.19} r={0.12} f={f} humeur={action === 'choque' ? 'choque' : humeur} ferme={action === 'dort'} />
          <Sourcils humeur={humeur} action={action} couleur={a.cheveux} />
          <Boule rayon={0.06} c={a.peau} p={[0, -0.06, 0.5]} s={[1, 0.8, 1]} />
          {[-1, 1].map((c) => <mesh key={c} position={[c * 0.3, -0.14, 0.42]} scale={[1, 0.6, 0.4]}><sphereGeometry args={[0.08, 12, 12]} /><meshStandardMaterial color="#f28c9a" transparent opacity={0.7} /></mesh>)}
          <Bouche humeur={humeur} action={action} f={f} />
          {action === 'pleure' && [-1, 1].map((c) => { const t = ((f + c * 7 + 20) % 24) / 24; return <mesh key={c} position={[c * 0.19, -0.08 - t * 0.5, 0.48]} scale={[0.8, 1.3, 0.8]}><sphereGeometry args={[0.05, 10, 10]} /><meshStandardMaterial color="#7fd0ff" transparent opacity={1 - t * 0.6} /></mesh>; })}
          {a.barbe && <Boule rayon={0.45} c={a.cheveux} p={[0, -0.22, 0.12]} s={[1.05, 0.55, 0.85]} />}
          {a.barbe && <Bouche humeur={humeur} action={action} f={f} />}
          {a.lunettes && <group position={[0, 0.05, 0.53]}>{[-1, 1].map((c) => <mesh key={c} position={[c * 0.19, 0, 0]}><torusGeometry args={[0.13, 0.022, 8, 24]} /><meshStandardMaterial color={NOIR} /></mesh>)}<mesh><boxGeometry args={[0.12, 0.02, 0.02]} /><meshStandardMaterial color={NOIR} /></mesh></group>}
          {/* cheveux */}
          {!sansCheveux && coiffure !== 'afro' && <Boule rayon={0.55} c={a.cheveux} p={[0, 0.2, -0.1]} s={[1.02, 0.72, 0.98]} />}
          {!sansCheveux && coiffure !== 'afro' && <Boule rayon={0.5} c={a.cheveux} p={[0, 0.02, -0.16]} s={[1.04, 0.9, 0.85]} />}
          {!sansCheveux && coiffure !== 'afro' && [-1, 1].map((c) => <Boule key={c} rayon={0.12} c={a.cheveux} p={[c * 0.47, 0.12, 0.05]} s={[0.5, 1.2, 0.9]} />)}
          {!sansCheveux && !couvert && (coiffure === 'court' || coiffure === 'meche' || coiffure === 'queue') && <Boule rayon={0.22} c={a.cheveux} p={[-0.16, 0.36, 0.36]} s={[1.6, 0.6, 0.8]} r={[0, 0, 0.35]} />}
          {!sansCheveux && !couvert && coiffure === 'frange' && <Boite a={[0.8, 0.16, 0.2]} c={a.cheveux} p={[0, 0.34, 0.38]} rad={0.07} />}
          {coiffure === 'afro' && <Boule rayon={0.62} c={a.cheveux} p={[0, 0.34, -0.22]} s={[1.14, 0.95, 0.92]} seg={20} />}
          {coiffure === 'boucle' && [-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => <Boule key={i} rayon={0.16} c={a.cheveux} p={[x, 0.42 - Math.abs(x) * 0.3, 0.15]} seg={12} />)}
          {coiffure === 'long' && <Boite a={[1.0, 0.9, 0.3]} c={a.cheveux} p={[0, -0.25, -0.32]} rad={0.14} />}
          {coiffure === 'queue' && <Gelule rayon={0.13} l={0.35} c={a.cheveux} p={[0, 0.05, -0.62]} r={[0.6 + 0.1 * Math.sin(f / 7), 0, 0]} />}
          {coiffure === 'chignon' && <Boule rayon={0.22} c={a.cheveux} p={[0, 0.62, -0.1]} />}
          {coiffure === 'degrade' && <Boule rayon={0.54} c={a.cheveux} p={[0, 0.12, -0.04]} s={[1.0, 0.6, 1.0]} />}
          {/* accessoires */}
          {a.accessoire === 'casquette' && <group><Boule rayon={0.57} c={a.haut} p={[0, 0.3, -0.02]} s={[1, 0.62, 1]} /><Boite a={[0.62, 0.05, 0.42]} c={assombrir(a.haut)} p={[0, 0.33, 0.6]} r={[-0.12, 0, 0]} rad={0.02} /><Boule rayon={0.06} c={assombrir(a.haut)} p={[0, 0.66, 0]} /></group>}
          {a.accessoire === 'bonnet' && <group><Boule rayon={0.58} c="#e5383b" p={[0, 0.28, -0.02]} s={[1, 0.75, 1]} /><mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.52, 0.08, 10, 30]} /><Mat c="#b8292c" /></mesh><Boule rayon={0.13} c="#ffffff" p={[0, 0.78, 0]} /></group>}
          {a.accessoire === 'ecouteurs' && <group><mesh position={[0, 0.2, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.6, 0.05, 8, 30, Math.PI]} /><meshStandardMaterial color="#3d4352" /></mesh>{[-1, 1].map((c) => <Boite key={c} a={[0.14, 0.3, 0.26]} c="#3d4352" p={[c * 0.58, 0.02, 0]} rad={0.06} />)}</group>}
          {a.accessoire === 'boucles' && [-1, 1].map((c) => <Boule key={c} rayon={0.05} c="#f4b400" p={[c * 0.55, -0.18, 0.02]} />)}
          {emote && <Emote3D humeur={humeur} action={action} f={f} />}
        </group>
      </group>
    </group>
  );
};
