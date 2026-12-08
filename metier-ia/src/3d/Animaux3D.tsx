import React from 'react';
import { Boite, Boule, Cyl, Gelule, Mat, OmbreContact, type V3 } from './Monde';
import { Emote3D, Yeux } from './Perso3D';
import { Objet3D } from './Objets3D';
import type { Action, Humeur } from '../types';

function bouger(action: Action, f: number) {
  const s = Math.sin;
  let bob = Math.abs(s(f / 10)) * 0.03, saut = 0, rot = 0, dx = 0, aile = 0, pas = 0;
  if (action === 'marche' || action === 'court') { const v = action === 'court' ? 2.5 : 4; bob = Math.abs(s(f / v)) * 0.1; rot = 0.1 * s(f / v); pas = 1; }
  if (action === 'saute' || action === 'celebre') { saut = Math.abs(s(f / 6)) * 0.6; aile = 1; }
  if (action === 'danse') { rot = 0.25 * s(f / 6); dx = 0.15 * s(f / 6); bob = Math.abs(s(f / 3)) * 0.1; aile = 0.6; }
  if (action === 'choque') { dx = 0.03 * s(f * 2.4); aile = 0.8; }
  if (action === 'dort' || action === 'assis_triste' || action === 'pleure') { bob = -0.05; }
  if (action === 'applaudit' || action === 'salue') aile = 0.5;
  return { bob, saut, rot, dx, aile, pas };
}

const Pigeon: React.FC<{ f: number; m: ReturnType<typeof bouger>; humeur: Humeur; action: Action; objetMain?: string | null }> = ({ f, m, humeur, action, objetMain }) => {
  const bat = m.aile ? 1.1 * m.aile * Math.abs(Math.sin(f / 2.5)) : 0;
  const hoche = m.pas ? 0.12 * Math.sin(f / 2) : 0;
  return (
    <group>
      {[-1, 1].map((c) => (
        <group key={c} position={[c * 0.18, 0.3, 0.05]} rotation={[m.pas ? c * 0.5 * Math.sin(f / 4) : 0, 0, 0]}>
          <Cyl r1={0.035} h={0.3} c="#e3778a" p={[0, -0.13, 0]} />
          <Boite a={[0.22, 0.04, 0.2]} c="#e3778a" p={[0, -0.28, 0.06]} rad={0.015} />
        </group>
      ))}
      <Boule rayon={0.55} c="#a3abb8" p={[0, 0.78, 0]} s={[1, 0.95, 1.15]} />
      <Boule rayon={0.32} c="#7cc4a4" p={[0, 1.08, 0.2]} s={[1.2, 0.7, 1]} />
      <Boule rayon={0.3} c="#9a6fc8" p={[0, 1.0, 0.24]} s={[1.25, 0.4, 1.0]} />
      {[-1, 1].map((c) => (
        <group key={c} position={[c * 0.5, 0.95, -0.05]} rotation={[0, 0, c * (0.25 + bat)]}>
          <Boule rayon={0.3} c="#8b93a1" p={[c * 0.1, -0.25, 0]} s={[0.45, 1.1, 1.2]} />
          {c === 1 && objetMain && <group position={[0.18, -0.6, 0.2]} rotation={[0, 0, -(0.25 + bat)]} scale={0.38}><Objet3D nom={objetMain} f={f} /></group>}
        </group>
      ))}
      <Boite a={[0.4, 0.08, 0.5]} c="#6b7280" p={[0, 0.55, -0.62]} r={[-0.5, 0, 0]} rad={0.03} />
      <group position={[0, 1.55, 0.25 + hoche]}>
        <Boule rayon={0.36} c="#a3abb8" />
        <Yeux y={0.06} z={0.28} ecart={0.15} r={0.1} f={f} humeur={action === 'choque' ? 'choque' : humeur} ferme={action === 'dort'} />
        <mesh position={[0, -0.05, 0.38]} rotation={[Math.PI / 2, 0, 0]} castShadow><coneGeometry args={[0.07, 0.2, 12]} /><Mat c="#d9a066" /></mesh>
        <Boule rayon={0.05} c="#f1efe8" p={[0, 0.02, 0.33]} s={[1.2, 0.6, 0.6]} />
        <Emote3D humeur={humeur} action={action} f={f} />
      </group>
    </group>
  );
};

const Chat: React.FC<{ f: number; m: ReturnType<typeof bouger>; humeur: Humeur; action: Action; chien?: boolean; objetMain?: string | null }> = ({ f, m, humeur, action, chien, objetMain }) => {
  const c = chien ? '#b07a4f' : '#f29b4b';
  const fonce = chien ? '#7a5234' : '#d9772b';
  const queue = chien ? 0.6 * Math.sin(f / 2) : 0.4 * Math.sin(f / 9);
  const bras = m.aile ? 2.4 + 0.3 * Math.sin(f / 3) : 0.2;
  return (
    <group>
      <Boule rayon={0.42} c={c} p={[0, 0.45, 0]} s={[1, 1.1, 0.95]} />
      <Boule rayon={0.25} c="#fff6ec" p={[0, 0.42, 0.28]} s={[1, 1.3, 0.6]} />
      {!chien && [0, 1, 2].map((i) => <Boule key={i} rayon={0.1} c={fonce} p={[-0.36, 0.3 + i * 0.16, 0.05]} s={[0.4, 0.5, 1.2]} seg={10} />)}
      {[-1, 1].map((k) => <Boule key={k} rayon={0.13} c="#fff6ec" p={[k * 0.2, 0.08, 0.25]} s={[1, 0.7, 1.3]} />)}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.36, 0.62, 0.12]} rotation={[0, 0, k * bras]}>
          <Gelule rayon={0.08} l={0.2} c={c} p={[0, -0.15, 0]} />
          {k === 1 && objetMain && <group position={[0, -0.35, 0.1]} rotation={[0, 0, -bras]} scale={0.35}><Objet3D nom={objetMain} f={f} /></group>}
        </group>
      ))}
      <group position={[0, 1.05, 0.05]} rotation={[action === 'dort' ? 0.25 : 0, 0, 0]}>
        <Boule rayon={0.4} c={c} s={[1.12, 0.95, 1]} />
        {chien
          ? [-1, 1].map((k) => <Boule key={k} rayon={0.16} c={fonce} p={[k * 0.42, -0.08, -0.02]} s={[0.55, 1.4, 0.9]} r={[0, 0, k * (0.2 + 0.1 * Math.sin(f / 5))]} />)
          : [-1, 1].map((k) => (
            <mesh key={k} position={[k * 0.25, 0.36, 0]} rotation={[0, 0, -k * 0.35]} castShadow>
              <coneGeometry args={[0.14, 0.3, 4]} /><Mat c={c} />
            </mesh>
          ))}
        <Boule rayon={0.18} c="#fff6ec" p={[0, -0.12, 0.3]} s={[1.3, 0.8, 0.7]} />
        <Yeux y={0.06} z={0.3} ecart={0.17} r={0.1} f={f + 30} humeur={action === 'choque' ? 'choque' : humeur} ferme={action === 'dort'} />
        <Boule rayon={0.045} c={chien ? '#1d1b26' : '#e3778a'} p={[0, -0.06, 0.42]} />
        {chien && (humeur === 'content' || humeur === 'fier') && <Boule rayon={0.07} c="#f28482" p={[0, -0.22, 0.38]} s={[1, 1.4, 0.5]} />}
        {!chien && [-1, 1].map((k) => [0.02, -0.04].map((dy, i) => (
          <mesh key={`${k}${i}`} position={[k * 0.33, -0.1 + dy, 0.3]} rotation={[0, 0, Math.PI / 2 + k * dy * 3]}>
            <cylinderGeometry args={[0.006, 0.006, 0.3, 4]} /><meshBasicMaterial color="#1d1b26" />
          </mesh>
        )))}
        <Emote3D humeur={humeur} action={action} f={f} />
      </group>
      <group position={[0, 0.25, -0.4]} rotation={[0.3, 0, queue]}>
        <Gelule rayon={0.07} l={chien ? 0.35 : 0.6} c={c} p={[0, 0.35, -0.1]} r={[-0.4, 0, 0]} />
      </group>
    </group>
  );
};

export const Animal3D: React.FC<{ nom: string; p: V3; rotY?: number; f: number; action?: Action; humeur?: Humeur; echelle?: number; objetMain?: string | null }> = ({ nom, p, rotY = 0, f, action = 'idle', humeur = 'content', echelle = 1, objetMain }) => {
  const m = bouger(action, f);
  return (
    <group>
      <OmbreContact p={[p[0] + m.dx, 0.015, p[2]]} l={1.3 * echelle * (1 - m.saut * 0.5)} />
      <group position={[p[0] + m.dx, p[1] + m.bob + m.saut, p[2]]} rotation={[0, rotY, m.rot]} scale={echelle}>
        {nom === 'pigeon' ? <Pigeon f={f} m={m} humeur={humeur} action={action} objetMain={objetMain} /> : <Chat f={f} m={m} humeur={humeur} action={action} chien={nom === 'chien'} objetMain={objetMain} />}
      </group>
    </group>
  );
};

// Robot IA (format « métier ») : aide (yeux bleus), menace (yeux rouges), remplace (tape au clavier)
export const Robot3D: React.FC<{ mode: string; p: V3; f: number; rotY?: number }> = ({ mode, p, f, rotY = -0.4 }) => {
  const oeil = mode === 'menace' ? '#ff4d4d' : '#38e1ff';
  const flotte = 0.35 + Math.sin(f / 10) * 0.12;
  const bras = mode === 'remplace' ? -1.3 + 0.1 * Math.sin(f * 1.3) : mode === 'aide' ? -0.2 + 0.3 * Math.sin(f / 8) : 0.6;
  return (
    <group>
      <OmbreContact p={[p[0], 0.015, p[2]]} l={1.2 - flotte * 0.4} />
      <group position={[p[0], p[1] + flotte, p[2]]} rotation={[0, rotY, 0]}>
        <Cyl r1={0.18} r2={0.3} h={0.3} c="#9aa6b8" p={[0, 0.15, 0]} />
        <mesh position={[0, -0.02, 0]}><sphereGeometry args={[0.15 + 0.03 * Math.sin(f), 12, 12]} /><meshBasicMaterial color="#7fe7ff" transparent opacity={0.7} /></mesh>
        <Boite a={[0.95, 1.0, 0.7]} c="#eef2f7" p={[0, 0.85, 0]} rad={0.25} />
        <Boite a={[0.45, 0.3, 0.05]} c="#dfe6ef" p={[0, 0.9, 0.36]} rad={0.05} />
        {[-0.12, 0.05].map((x, i) => <Boule key={i} rayon={0.04} c={i ? '#f4b400' : mode === 'menace' ? '#ff4d4d' : '#2a9d8f'} p={[x, 0.9, 0.39]} e={0.5} seg={10} />)}
        {[-1, 1].map((c) => (
          <group key={c} position={[c * 0.55, 1.1, 0]} rotation={[bras, 0, c * 0.25]}>
            <Gelule rayon={0.08} l={0.4} c="#cfd6e0" p={[0, -0.28, 0]} />
            <Boule rayon={0.11} c="#9aa6b8" p={[0, -0.55, 0]} />
          </group>
        ))}
        <group position={[0, 1.75, 0]}>
          <Boite a={[1.05, 0.75, 0.75]} c="#eef2f7" rad={0.25} />
          <Boite a={[0.8, 0.48, 0.05]} c="#1d2433" p={[0, 0, 0.38]} rad={0.12} />
          {[-1, 1].map((c) => <mesh key={c} position={[c * 0.18, 0.03, 0.42]}><boxGeometry args={[0.12, f % 80 > 76 ? 0.02 : 0.16, 0.02]} /><meshBasicMaterial color={oeil} /></mesh>)}
          <Cyl r1={0.02} h={0.3} c="#3d4352" p={[0, 0.5, 0]} />
          <Boule rayon={0.07} c={mode === 'menace' ? '#ff4d4d' : '#f4b400'} p={[0, 0.68, 0]} e={0.6} />
          {[-1, 1].map((c) => <Boite key={c} a={[0.1, 0.3, 0.3]} c="#9aa6b8" p={[c * 0.56, 0, 0]} rad={0.04} />)}
        </group>
        {mode === 'remplace' && [0, 1, 2, 3, 4].map((i) => {
          const t = ((f + i * 12) % 60) / 60;
          return <mesh key={i} position={[-0.5 + i * 0.25, 2.3 + t * 1.2, 0.2]}><boxGeometry args={[0.06, 0.12 + (i % 2) * 0.06, 0.02]} /><meshBasicMaterial color="#38e1ff" transparent opacity={1 - t} /></mesh>;
        })}
      </group>
    </group>
  );
};
