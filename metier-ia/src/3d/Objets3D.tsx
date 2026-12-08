import React from 'react';
import { Boite, Boule, Cyl, Gelule } from './Monde';

// Objets 3D, centrés à l'origine, taille ≈ 1 unité. f = frame (pour les animations internes).
type D = (f: number) => React.ReactNode;
const R = Math.PI;

export const OBJETS3D: Record<string, D> = {
  cigarette: (f) => (
    <group rotation={[0, 0, 0.3]}>
      <Cyl r1={0.06} h={0.3} c="#e3a35b" p={[-0.45, 0, 0]} r={[0, 0, R / 2]} />
      <Cyl r1={0.06} h={0.7} c="#fbfbf8" p={[0.05, 0, 0]} r={[0, 0, R / 2]} />
      <Boule rayon={0.07 + 0.01 * Math.sin(f / 3)} c="#ff6b35" p={[0.42, 0, 0]} e={1} seg={10} />
      {[0, 1, 2].map((i) => { const t = ((f + i * 10) % 30) / 30; return <mesh key={i} position={[0.45 + t * 0.2, 0.1 + t * 0.6, 0]}><sphereGeometry args={[0.05 + t * 0.08, 8, 8]} /><meshBasicMaterial color="#d6d9de" transparent opacity={0.6 * (1 - t)} /></mesh>; })}
    </group>
  ),
  paquet: () => (
    <group>
      <Boite a={[0.6, 0.85, 0.3]} c="#fbfbf8" />
      <Boite a={[0.62, 0.3, 0.32]} c="#e5383b" p={[0, 0.3, 0]} />
      {[-0.15, 0, 0.15].map((x, i) => <Cyl key={i} r1={0.05} h={0.25} c={i === 1 ? '#fbfbf8' : '#e3a35b'} p={[x, 0.52, 0]} />)}
      <Boite a={[0.5, 0.3, 0.02]} c="#1d1b26" p={[0, -0.15, 0.16]} rad={0.01} />
    </group>
  ),
  billet: (f) => (
    <group rotation={[0, 0, Math.sin(f / 9) * 0.1]}>
      <Boite a={[1.0, 0.52, 0.03]} c="#8fd18a" rad={0.01} />
      <mesh position={[0, 0, 0.02]}><circleGeometry args={[0.14, 24]} /><meshStandardMaterial color="#bfe8b8" /></mesh>
      <mesh position={[0, 0, 0.021]}><ringGeometry args={[0.38, 0.42, 4, 1]} /><meshStandardMaterial color="#4f9a4a" /></mesh>
    </group>
  ),
  liasse: () => (
    <group>
      {[0, 1, 2, 3, 4].map((i) => <Boite key={i} a={[1.0, 0.06, 0.52]} c={i % 2 ? '#8fd18a' : '#7cc076'} p={[0, i * 0.065, 0]} rad={0.01} />)}
      <Boite a={[0.2, 0.36, 0.56]} c="#f4e9c8" p={[0, 0.15, 0]} rad={0.02} />
    </group>
  ),
  piece: (f) => (
    <group rotation={[R / 2, f / 8, 0]}>
      <Cyl r1={0.38} h={0.08} c="#f4c430" e={0.08} />
      <Cyl r1={0.28} h={0.1} c="#e0b020" />
    </group>
  ),
  tirelire: () => (
    <group>
      <Boule rayon={0.5} c="#f7a8c4" s={[1.2, 1, 1]} />
      <Cyl r1={0.14} h={0.15} c="#f48fb1" p={[0.6, 0, 0]} r={[0, 0, R / 2]} />
      {[-1, 1].map((c) => <Boule key={c} rayon={0.04} c="#1d1b26" p={[0.68, 0, c * 0.05]} seg={8} />)}
      {[-1, 1].map((c) => <mesh key={c} position={[0.25, 0.42, c * 0.2]} castShadow><coneGeometry args={[0.1, 0.2, 4]} /><meshStandardMaterial color="#f48fb1" /></mesh>)}
      {[[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.25], [0.3, 0.25]].map(([x, z], i) => <Cyl key={i} r1={0.1} h={0.25} c="#f48fb1" p={[x, -0.5, z]} />)}
      <Boite a={[0.25, 0.03, 0.06]} c="#1d1b26" p={[0, 0.5, 0]} rad={0.01} />
    </group>
  ),
  telephone: (f) => (
    <group>
      <Boite a={[0.5, 0.95, 0.08]} c="#1f2433" rad={0.08} />
      <Boite a={[0.42, 0.82, 0.02]} c="#4fa3e0" p={[0, 0, 0.045]} rad={0.04} e={0.35} />
      {[0, 1, 2].map((i) => <Boite key={i} a={[0.34, 0.15, 0.01]} c="#ffffff" p={[0, 0.25 - i * 0.22, 0.06]} rad={0.03} e={(f / 10 + i) % 3 < 2 ? 0.4 : 0} />)}
      <Boule rayon={0.08} c="#e5383b" p={[0.24, 0.45, 0.06]} e={0.4} seg={12} />
    </group>
  ),
  cafe: (f) => (
    <group>
      <Cyl r1={0.26} r2={0.3} h={0.5} c="#ffffff" />
      <mesh position={[0.32, 0, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.12, 0.04, 8, 16]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <Cyl r1={0.27} h={0.02} c="#6b3e26" p={[0, 0.24, 0]} />
      {[0, 1].map((i) => { const t = ((f + i * 15) % 30) / 30; return <mesh key={i} position={[-0.08 + i * 0.16, 0.35 + t * 0.4, 0]}><sphereGeometry args={[0.04 + t * 0.05, 8, 8]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.5 * (1 - t)} /></mesh>; })}
    </group>
  ),
  verre_vin: () => (
    <group>
      <mesh position={[0, 0.25, 0]}><sphereGeometry args={[0.3, 20, 20, 0, R * 2, R / 2.6, R / 1.6]} /><meshStandardMaterial color="#dfe8f5" transparent opacity={0.5} /></mesh>
      <Boule rayon={0.26} c="#8e1b3a" p={[0, 0.17, 0]} s={[1, 0.6, 1]} />
      <Cyl r1={0.03} h={0.4} c="#dfe8f5" p={[0, -0.2, 0]} />
      <Cyl r1={0.2} h={0.03} c="#dfe8f5" p={[0, -0.4, 0]} />
    </group>
  ),
  biere: () => (
    <group>
      <Cyl r1={0.3} h={0.75} c="#f2b43c" />
      <Boule rayon={0.34} c="#ffffff" p={[0, 0.4, 0]} s={[1, 0.45, 1]} />
      <mesh position={[0.36, 0, 0]}><torusGeometry args={[0.16, 0.05, 8, 16]} /><meshStandardMaterial color="#f2b43c" /></mesh>
    </group>
  ),
  pizza: () => (
    <group rotation={[R / 2.5, 0, 0]}>
      <Cyl r1={0.55} h={0.08} c="#e8a94f" seg={6} />
      <Cyl r1={0.48} h={0.1} c="#d64f3e" seg={6} />
      {[[0.2, 0.1], [-0.2, 0.15], [0, -0.25], [0.25, -0.15]].map(([x, z], i) => <Cyl key={i} r1={0.08} h={0.12} c="#a83232" p={[x, 0.02, z]} />)}
    </group>
  ),
  livraison: () => (
    <group>
      <Boite a={[0.8, 0.8, 0.6]} c="#2ec4b6" rad={0.08} />
      <mesh position={[0, 0.45, 0]}><torusGeometry args={[0.25, 0.04, 8, 20, R]} /><meshStandardMaterial color="#1d1b26" /></mesh>
      <Boule rayon={0.17} c="#ffffff" p={[0, 0, 0.3]} s={[1, 1, 0.3]} />
    </group>
  ),
  colis: () => (
    <group>
      <Boite a={[0.85, 0.65, 0.65]} c="#d9a56c" rad={0.03} />
      <Boite a={[0.87, 0.05, 0.18]} c="#f4e9c8" p={[0, 0.33, 0]} rad={0.01} />
      <Boite a={[0.3, 0.2, 0.01]} c="#ffffff" p={[0.2, 0, 0.33]} rad={0.01} />
    </group>
  ),
  carte_bancaire: () => (
    <group rotation={[0, 0, -0.15]}>
      <Boite a={[0.86, 0.54, 0.03]} c="#2b47c9" rad={0.05} />
      <Boite a={[0.2, 0.15, 0.01]} c="#f4c430" p={[-0.22, 0.02, 0.02]} rad={0.02} />
      <Boite a={[0.86, 0.1, 0.01]} c="#1b2a7a" p={[0, 0.15, -0.02]} rad={0.005} />
    </group>
  ),
  facture: (f) => (
    <group rotation={[0, 0, -0.08 + Math.sin(f / 10) * 0.04]}>
      <Boite a={[0.7, 0.95, 0.02]} c="#ffffff" rad={0.01} />
      {[0, 1, 2, 3].map((i) => <Boite key={i} a={[i % 2 ? 0.35 : 0.5, 0.05, 0.01]} c="#c9ced6" p={[-0.05, 0.3 - i * 0.13, 0.015]} rad={0.01} />)}
      <Boite a={[0.45, 0.16, 0.01]} c="#e5383b" p={[0.05, -0.3, 0.02]} r={[0, 0, -0.25]} rad={0.02} />
    </group>
  ),
  ordinateur: (f) => (
    <group>
      <group position={[0, 0.3, -0.25]} rotation={[-0.25, 0, 0]}>
        <Boite a={[1.0, 0.65, 0.04]} c="#3d4352" rad={0.03} />
        <Boite a={[0.9, 0.55, 0.01]} c="#e9f4ff" p={[0, 0, 0.025]} rad={0.01} e={0.3} />
        {[0, 1, 2].map((i) => <Boite key={i} a={[0.2 + ((f * 0.02 + i * 0.3) % 0.6), 0.05, 0.01]} c={i === 1 ? '#2b47c9' : '#9aa6b8'} p={[-0.2, 0.15 - i * 0.12, 0.035]} rad={0.01} />)}
      </group>
      <Boite a={[1.05, 0.05, 0.65]} c="#9aa6b8" p={[0, 0, 0.05]} rad={0.02} />
    </group>
  ),
  valise: () => (
    <group>
      <Boite a={[0.75, 0.95, 0.35]} c="#f28c38" rad={0.1} />
      {[-0.2, 0, 0.2].map((x, i) => <Boite key={i} a={[0.04, 0.85, 0.37]} c="#c96a20" p={[x, 0, 0]} rad={0.01} />)}
      <mesh position={[0, 0.55, 0]}><torusGeometry args={[0.13, 0.03, 8, 16, R]} /><meshStandardMaterial color="#1d1b26" /></mesh>
      {[-0.25, 0.25].map((x, i) => <Boule key={i} rayon={0.06} c="#1d1b26" p={[x, -0.5, 0]} />)}
    </group>
  ),
  voiture: (f) => (
    <group>
      <Boite a={[1.5, 0.35, 0.7]} c="#e5383b" p={[0, 0.25, 0]} rad={0.12} />
      <Boite a={[0.8, 0.32, 0.62]} c="#e5383b" p={[-0.05, 0.55, 0]} rad={0.12} />
      <Boite a={[0.72, 0.24, 0.64]} c="#bfe3f7" p={[-0.05, 0.56, 0]} rad={0.08} />
      {[[-0.5, 0.36], [0.5, 0.36], [-0.5, -0.36], [0.5, -0.36]].map(([x, z], i) => <Cyl key={i} r1={0.18} h={0.1} c="#2b2f45" p={[x, 0.08, z]} r={[R / 2, 0, f / 4]} />)}
      <Boule rayon={0.06} c="#ffe28a" p={[0.75, 0.3, 0.2]} e={0.8} seg={8} />
    </group>
  ),
  maison: () => (
    <group>
      <Boite a={[0.9, 0.65, 0.7]} c="#f4ecdc" rad={0.03} />
      <mesh position={[0, 0.55, 0]} rotation={[0, R / 4, 0]} castShadow><coneGeometry args={[0.75, 0.5, 4]} /><meshStandardMaterial color="#e5383b" /></mesh>
      <Boite a={[0.2, 0.35, 0.02]} c="#b67d48" p={[0, -0.15, 0.36]} rad={0.01} />
      {[-1, 1].map((c) => <Boite key={c} a={[0.18, 0.18, 0.02]} c="#bfe3f7" p={[c * 0.28, 0.1, 0.36]} rad={0.01} />)}
    </group>
  ),
  cle: () => (
    <group rotation={[0, 0, -0.5]}>
      <mesh position={[-0.35, 0, 0]}><torusGeometry args={[0.18, 0.06, 10, 24]} /><meshStandardMaterial color="#f4c430" metalness={0.3} roughness={0.4} /></mesh>
      <Boite a={[0.6, 0.1, 0.06]} c="#f4c430" p={[0.12, 0, 0]} rad={0.02} />
      {[0.25, 0.37].map((x, i) => <Boite key={i} a={[0.06, 0.15, 0.06]} c="#f4c430" p={[x, -0.1, 0]} rad={0.01} />)}
    </group>
  ),
  cadeau: (f) => (
    <group rotation={[0, Math.sin(f / 10) * 0.2, 0]}>
      <Boite a={[0.8, 0.6, 0.8]} c="#2a9d8f" p={[0, -0.05, 0]} rad={0.04} />
      <Boite a={[0.88, 0.18, 0.88]} c="#3ab0a1" p={[0, 0.3, 0]} rad={0.04} />
      <Boite a={[0.14, 0.82, 0.9]} c="#f4b400" p={[0, 0.05, 0]} rad={0.02} />
      <Boite a={[0.9, 0.82, 0.14]} c="#f4b400" p={[0, 0.05, 0]} rad={0.02} />
      {[-1, 1].map((c) => <Boule key={c} rayon={0.15} c="#f4b400" p={[c * 0.14, 0.48, 0]} s={[1.2, 0.7, 0.6]} r={[0, 0, c * 0.5]} />)}
    </group>
  ),
  trophee: () => (
    <group>
      <Cyl r1={0.18} r2={0.4} h={0.5} c="#f4b400" p={[0, 0.3, 0]} />
      {[-1, 1].map((c) => <mesh key={c} position={[c * 0.42, 0.35, 0]} rotation={[0, 0, R / 2]}><torusGeometry args={[0.12, 0.035, 8, 16, R]} /><meshStandardMaterial color="#f4b400" metalness={0.3} roughness={0.35} /></mesh>)}
      <Cyl r1={0.06} h={0.25} c="#d9a400" p={[0, -0.08, 0]} />
      <Boite a={[0.5, 0.18, 0.35]} c="#b67d48" p={[0, -0.28, 0]} rad={0.03} />
    </group>
  ),
  diplome: () => (
    <group rotation={[0, 0, -0.4]}>
      <Cyl r1={0.12} h={0.95} c="#fffaf0" r={[0, 0, R / 2]} />
      <Cyl r1={0.13} h={0.15} c="#e5383b" r={[0, 0, R / 2]} />
    </group>
  ),
  calculatrice: () => (
    <group>
      <Boite a={[0.6, 0.85, 0.12]} c="#4a4f5a" rad={0.06} />
      <Boite a={[0.48, 0.18, 0.02]} c="#c8e6c9" p={[0, 0.27, 0.065]} rad={0.02} e={0.2} />
      {Array.from({ length: 12 }).map((_, i) => <Boite key={i} a={[0.12, 0.08, 0.04]} c={i === 11 ? '#e5383b' : '#e9e2d2'} p={[-0.15 + (i % 3) * 0.15, 0.08 - Math.floor(i / 3) * 0.12, 0.07]} rad={0.015} />)}
    </group>
  ),
  sac_courses: () => (
    <group>
      <Boite a={[0.75, 0.85, 0.45]} c="#d9c39a" rad={0.04} />
      <mesh position={[0, 0.48, 0]}><torusGeometry args={[0.2, 0.03, 8, 16, R]} /><meshStandardMaterial color="#b89a6a" /></mesh>
      <Cyl r1={0.07} h={0.7} c="#e8a94f" p={[0.15, 0.55, 0]} r={[0, 0, -0.3]} />
      <Boule rayon={0.13} c="#4c9a5a" p={[-0.18, 0.5, 0.05]} />
      <Boule rayon={0.12} c="#e5383b" p={[-0.02, 0.48, -0.08]} />
    </group>
  ),
  coeur: (f) => {
    const b = 1 + 0.12 * Math.max(0, Math.sin(f / 3)) ** 8;
    return (
      <group scale={b}>
        {[-1, 1].map((c) => <Boule key={c} rayon={0.3} c="#e5383b" p={[c * 0.2, 0.1, 0]} e={0.15} />)}
        <mesh position={[0, -0.2, 0]} rotation={[0, R / 4, R]} castShadow><coneGeometry args={[0.43, 0.6, 4]} /><meshStandardMaterial color="#e5383b" emissive="#e5383b" emissiveIntensity={0.15} /></mesh>
      </group>
    );
  },
  poumons: (f) => (
    <group scale={1 + 0.06 * Math.sin(f / 9)}>
      <Cyl r1={0.05} h={0.4} c="#d8a7a7" p={[0, 0.35, 0]} />
      {[-1, 1].map((c) => <Boule key={c} rayon={0.3} c="#f4a3a8" p={[c * 0.24, 0, 0]} s={[0.8, 1.2, 0.7]} />)}
    </group>
  ),
  ticket: () => (
    <group rotation={[0, 0, 0.1]}>
      <Boite a={[0.9, 0.55, 0.02]} c="#ffe28a" rad={0.03} />
      {[0, 1, 2].map((i) => <Boite key={i} a={[0.22, 0.28, 0.01]} c={i === 2 ? '#c0c4cc' : '#ffffff'} p={[-0.28 + i * 0.28, -0.05, 0.015]} rad={0.02} />)}
    </group>
  ),
  manette: () => (
    <group>
      <Boite a={[0.9, 0.35, 0.25]} c="#3d4352" rad={0.12} />
      {[-1, 1].map((c) => <Boule key={c} rayon={0.2} c="#3d4352" p={[c * 0.35, -0.12, 0]} />)}
      {[['#e5383b', 0.28, 0.06], ['#f4b400', 0.36, -0.02], ['#2a9d8f', 0.2, -0.02], ['#2b47c9', 0.28, -0.1]].map(([c, x, y], i) => <Boule key={i} rayon={0.04} c={c as string} p={[x as number, y as number, 0.13]} seg={8} />)}
    </group>
  ),
  reveil: (f) => (
    <group rotation={[0, 0, Math.sin(f * 1.8) * 0.15]}>
      <Cyl r1={0.38} h={0.2} c="#e5383b" r={[R / 2, 0, 0]} />
      <Cyl r1={0.32} h={0.21} c="#ffffff" r={[R / 2, 0, 0]} />
      {[-1, 1].map((c) => <Boule key={c} rayon={0.12} c="#f4b400" p={[c * 0.25, 0.38, 0]} />)}
      <Boite a={[0.04, 0.22, 0.02]} c="#1d1b26" p={[0, 0.08, 0.12]} rad={0.01} />
      <Boite a={[0.16, 0.04, 0.02]} c="#1d1b26" p={[0.07, 0, 0.12]} rad={0.01} />
    </group>
  ),
  livre: () => (
    <group rotation={[-0.3, 0.3, 0]}>
      <Boite a={[0.75, 0.95, 0.15]} c="#2b47c9" rad={0.03} />
      <Boite a={[0.7, 0.9, 0.12]} c="#fffaf0" p={[0.03, 0, 0]} rad={0.02} />
      <Boite a={[0.4, 0.08, 0.01]} c="#f4b400" p={[0, 0.2, 0.08]} rad={0.01} />
    </group>
  ),
  medaille: () => (
    <group>
      <Boite a={[0.12, 0.5, 0.02]} c="#2b47c9" p={[-0.1, 0.35, 0]} r={[0, 0, 0.3]} rad={0.01} />
      <Boite a={[0.12, 0.5, 0.02]} c="#2b47c9" p={[0.1, 0.35, 0]} r={[0, 0, -0.3]} rad={0.01} />
      <Cyl r1={0.28} h={0.07} c="#f4b400" r={[R / 2, 0, 0]} e={0.1} />
    </group>
  ),
  courbe: (f) => (
    <group>
      <Boite a={[1.0, 0.8, 0.05]} c="#ffffff" rad={0.04} />
      {[0.2, 0.35, 0.3, 0.55, 0.7].map((h, i) => { const hh = h * Math.min(1, ((f % 90) / 30)); return <Boite key={i} a={[0.12, Math.max(0.02, hh), 0.06]} c={i === 4 ? '#2a9d8f' : '#9fd3c7'} p={[-0.32 + i * 0.16, -0.32 + hh / 2, 0.04]} rad={0.02} />; })}
    </group>
  ),
  outil: () => (
    <group rotation={[0, 0, -0.7]}>
      <Boite a={[0.8, 0.12, 0.08]} c="#9aa6b8" rad={0.04} />
      <mesh position={[-0.45, 0, 0]}><torusGeometry args={[0.14, 0.06, 8, 16, R * 1.5]} /><meshStandardMaterial color="#9aa6b8" metalness={0.4} roughness={0.4} /></mesh>
    </group>
  ),
  croissant: () => (
    <group>
      <mesh rotation={[R / 2, 0, 0]} castShadow><torusGeometry args={[0.32, 0.15, 12, 20, R * 1.2]} /><meshStandardMaterial color="#e8a94f" /></mesh>
      {[-0.3, 0, 0.3].map((a, i) => <mesh key={i} position={[Math.cos(a + 1.9) * 0.32, 0, Math.sin(a + 1.9) * 0.32]} rotation={[R / 2, 0, a]}><torusGeometry args={[0.15, 0.03, 6, 12]} /><meshStandardMaterial color="#c98a3a" /></mesh>)}
    </group>
  ),
  lit: () => (
    <group>
      <Boite a={[1.6, 0.3, 0.9]} c="#ffffff" p={[0, 0.1, 0]} rad={0.08} />
      <Boite a={[0.15, 0.7, 0.95]} c="#b67d48" p={[-0.8, 0.25, 0]} rad={0.04} />
      <Boite a={[0.4, 0.15, 0.55]} c="#cfe3f7" p={[-0.5, 0.33, 0]} rad={0.06} />
      <Boite a={[0.95, 0.18, 0.92]} c="#7a9cc6" p={[0.3, 0.3, 0]} rad={0.06} />
    </group>
  ),
  frigo: () => (
    <group>
      <Boite a={[0.75, 1.3, 0.65]} c="#eef2f7" rad={0.1} />
      <Boite a={[0.76, 0.02, 0.66]} c="#c9ced6" p={[0, 0.25, 0]} rad={0.005} />
      {[0.45, -0.1].map((y, i) => <Boite key={i} a={[0.05, i ? 0.4 : 0.25, 0.05]} c="#9aa6b8" p={[0.28, y, 0.34]} rad={0.02} />)}
      {[['#e5383b', -0.15, 0.0], ['#f4b400', 0.05, -0.2], ['#2b47c9', -0.1, -0.4]].map(([c, x, y], i) => <Boule key={i} rayon={0.05} c={c as string} p={[x as number, y as number, 0.33]} seg={8} />)}
    </group>
  ),
  caddie: (f) => (
    <group>
      <Boite a={[1.0, 0.5, 0.65]} c="#c9ced6" p={[0, 0.45, 0]} rad={0.03} />
      <Boite a={[0.92, 0.42, 0.57]} c="#9aa6b8" p={[0, 0.48, 0]} rad={0.02} />
      <Cyl r1={0.03} h={0.7} c="#e5383b" p={[-0.6, 0.75, 0]} r={[R / 2, 0, 0]} />
      {[[-0.4, 0.28], [0.4, 0.28], [-0.4, -0.28], [0.4, -0.28]].map(([x, z], i) => <Cyl key={i} r1={0.07} h={0.05} c="#2b2f45" p={[x, 0.07, z]} r={[R / 2, 0, f / 4]} />)}
      {[0.06, 0.14, 0.22].map((y, i) => <Boite key={i} a={[0.04, 0.04, 0.6]} c="#c9ced6" p={[0.48, y + 0.1, 0]} rad={0.01} />)}
    </group>
  ),
  baguette: () => (
    <group rotation={[0, 0, 0.4]}>
      <Gelule rayon={0.12} l={1.2} c="#e8a94f" r={[0, 0, R / 2]} />
      {[-0.35, -0.1, 0.15, 0.4].map((x, i) => <Boite key={i} a={[0.12, 0.03, 0.18]} c="#c98a3a" p={[x, 0.11, 0]} r={[0, 0.5, 0]} rad={0.01} />)}
    </group>
  ),
  chaussette: (f) => (
    <group rotation={[0, 0, Math.sin(f / 8) * 0.15]}>
      <Gelule rayon={0.18} l={0.6} c="#8e5bd0" p={[0, 0.2, 0]} />
      <Gelule rayon={0.18} l={0.35} c="#8e5bd0" p={[0.25, -0.28, 0]} r={[0, 0, R / 2]} />
      <Cyl r1={0.2} h={0.12} c="#ffffff" p={[0, 0.6, 0]} />
      {[0, 1, 2].map((i) => <Boule key={i} rayon={0.05} c="#f4b400" p={[0.05, 0.35 - i * 0.18, 0.17]} seg={8} />)}
    </group>
  ),
};

export const NOMS_OBJETS3D = Object.keys(OBJETS3D);

// Visage pour les objets « vivants »
const VisageObjet: React.FC<{ f: number }> = ({ f }) => {
  const cligne = f % 77 > 73 ? 0.1 : 1;
  return (
    <group position={[0, 0.05, 0.5]}>
      {[-1, 1].map((c) => (
        <group key={c} position={[c * 0.16, 0.08, 0]} scale={[1, cligne, 1]}>
          <mesh><sphereGeometry args={[0.11, 16, 16]} /><meshStandardMaterial color="#ffffff" /></mesh>
          <mesh position={[0, -0.01, 0.07]}><sphereGeometry args={[0.06, 12, 12]} /><meshStandardMaterial color="#1d1b26" /></mesh>
          <mesh position={[0.025, 0.03, 0.12]}><sphereGeometry args={[0.02, 8, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>
        </group>
      ))}
      <mesh position={[0, -0.12, 0.02]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.08, 0.022, 8, 20, Math.PI]} /><meshStandardMaterial color="#5a1f2b" /></mesh>
    </group>
  );
};

export const Objet3D: React.FC<{ nom: string; f: number; vivant?: boolean }> = ({ nom, f, vivant }) => (
  <group>
    {(OBJETS3D[nom] ?? OBJETS3D.colis)(f)}
    {vivant && <VisageObjet f={f} />}
  </group>
);
