import React, { createContext, useContext, useMemo } from 'react';
import { CanvasTexture } from 'three';
import { RoundedBox } from '@react-three/drei';
import { BackSide } from 'three';

// ---------------------------------------------------------------- style (matériaux)
export type Style = 'jouet' | 'diorama' | 'cel';
const Ctx = createContext<Style>('jouet');
export const StyleProvider = Ctx.Provider;

export const Mat: React.FC<{ c: string; e?: number; r?: number }> = ({ c, e = 0, r }) => {
  const s = useContext(Ctx);
  if (s === 'cel') return <meshToonMaterial color={c} emissive={c} emissiveIntensity={e} />;
  return <meshStandardMaterial color={c} roughness={r ?? (s === 'jouet' ? 0.55 : 0.7)} metalness={0} emissive={c} emissiveIntensity={e} />;
};
// Contour BD (technique de la « coque inversée ») : un double légèrement plus gros, noir, vu de l'intérieur
const Contour: React.FC = () => null;
export const useCel = () => useContext(Ctx) === 'cel';
export const NOIR = <meshBasicMaterial color="#1d1b26" side={BackSide} />;
export const EP = 0.035;

export type V3 = [number, number, number];
type P = { p?: V3; r?: V3; s?: number | V3 };

export const Boite: React.FC<P & { a: V3; c: string; rad?: number; e?: number; ombre?: boolean }> = ({ p, r, s, a, c, rad = 0.06, e, ombre = true }) => {
  const cel = useCel();
  const rr = Math.min(rad, Math.min(...a) / 2 - 0.001);
  return (
    <group position={p} rotation={r} scale={s}>
      <RoundedBox args={a} radius={rr} smoothness={3} castShadow={ombre} receiveShadow><Mat c={c} e={e} /></RoundedBox>
      {cel && <RoundedBox args={[a[0] + EP * 2, a[1] + EP * 2, a[2] + EP * 2]} radius={rr + EP} smoothness={2}>{NOIR}</RoundedBox>}
    </group>
  );
};
export const Boule: React.FC<P & { rayon: number; c: string; e?: number; seg?: number }> = ({ p, r, s, rayon, c, e, seg = 32 }) => {
  const cel = useCel();
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh castShadow receiveShadow><sphereGeometry args={[rayon, seg, seg]} /><Mat c={c} e={e} /></mesh>
      {cel && <mesh><sphereGeometry args={[rayon + EP, Math.min(seg, 20), Math.min(seg, 20)]} />{NOIR}</mesh>}
    </group>
  );
};
export const Cyl: React.FC<P & { r1: number; r2?: number; h: number; c: string; e?: number; seg?: number }> = ({ p, r, s, r1, r2, h, c, e, seg = 32 }) => {
  const cel = useCel();
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh castShadow receiveShadow><cylinderGeometry args={[r2 ?? r1, r1, h, seg]} /><Mat c={c} e={e} /></mesh>
      {cel && <mesh><cylinderGeometry args={[(r2 ?? r1) + EP, r1 + EP, h + EP * 2, Math.min(seg, 20)]} />{NOIR}</mesh>}
    </group>
  );
};
export const Gelule: React.FC<P & { rayon: number; l: number; c: string }> = ({ p, r, s, rayon, l, c }) => {
  const cel = useCel();
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh castShadow receiveShadow><capsuleGeometry args={[rayon, l, 8, 24]} /><Mat c={c} /></mesh>
      {cel && <mesh><capsuleGeometry args={[rayon + EP, l, 6, 16]} />{NOIR}</mesh>}
    </group>
  );
};

// ---------------------------------------------------------------- ombre de contact (douce, sous les pieds)
let texOmbre: CanvasTexture | null = null;
const getTexOmbre = () => {
  if (texOmbre) return texOmbre;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const d = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  d.addColorStop(0, 'rgba(30,20,40,0.55)');
  d.addColorStop(0.5, 'rgba(30,20,40,0.22)');
  d.addColorStop(1, 'rgba(30,20,40,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, 128, 128);
  texOmbre = new CanvasTexture(c);
  return texOmbre;
};
export const OmbreContact: React.FC<{ p?: V3; l?: number; w?: number; o?: number }> = ({ p = [0, 0.012, 0], l = 1.3, w, o = 1 }) => {
  const tex = useMemo(getTexOmbre, []);
  return (
    <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[l, w ?? l]} />
      <meshBasicMaterial map={tex} transparent opacity={o} depthWrite={false} />
    </mesh>
  );
};

// ---------------------------------------------------------------- objets
export const Billet: React.FC<{ p: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Boite a={[0.62, 0.32, 0.02]} rad={0.008} c="#8fd18a" />
    <mesh position={[0, 0, 0.012]}><circleGeometry args={[0.08, 24]} /><meshStandardMaterial color="#bfe8b8" /></mesh>
  </group>
);
export const Piece: React.FC<{ p: V3; f: number }> = ({ p, f }) => (
  <Cyl r1={0.18} h={0.05} c="#f4c430" p={p} r={[Math.PI / 2, f / 8, 0]} e={0.05} />
);
export const Plante: React.FC<{ p: V3; f: number; s?: number }> = ({ p, f, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl r1={0.26} r2={0.32} h={0.45} c="#d1684a" p={[0, 0.22, 0]} />
    {[[0, 0.75, 0, 0.32], [-0.22, 0.6, 0.1, 0.24], [0.22, 0.65, -0.05, 0.26], [0.05, 1.0, 0.05, 0.22]].map(([x, y, z, r], i) => (
      <Boule key={i} rayon={r} c={i % 2 ? '#4c9a5a' : '#5aa469'} p={[x + Math.sin(f / 30 + i) * 0.01, y, z]} seg={12} />
    ))}
  </group>
);
export const Lampe: React.FC<{ p: V3; allume?: boolean }> = ({ p, allume = true }) => (
  <group position={p}>
    <Cyl r1={0.22} h={0.05} c="#3d4352" p={[0, 0.03, 0]} />
    <Cyl r1={0.03} h={1.5} c="#3d4352" p={[0, 0.78, 0]} />
    <Cyl r1={0.34} r2={0.2} h={0.38} c="#fff1c9" p={[0, 1.6, 0]} e={allume ? 0.6 : 0} />
    {allume && <pointLight position={[0, 1.45, 0]} intensity={2.2} distance={4} color="#ffd38a" />}
  </group>
);
export const Canape: React.FC<{ p: V3; c: string }> = ({ p, c }) => (
  <group position={p}>
    <Boite a={[2.6, 0.45, 1.0]} c={c} p={[0, 0.35, 0]} rad={0.15} />
    <Boite a={[2.6, 0.8, 0.3]} c={c} p={[0, 0.8, -0.4]} rad={0.14} />
    {[-1, 1].map((k) => <Boite key={k} a={[0.3, 0.7, 1.0]} c={c} p={[k * 1.3, 0.6, 0]} rad={0.14} />)}
    {[['#f4b400', -0.7], ['#e5383b', 0], ['#ffffff', 0.7]].map(([cc, x], i) => <Boite key={i} a={[0.55, 0.5, 0.18]} c={cc as string} p={[x as number, 0.85, -0.18]} r={[-0.2, 0, (i - 1) * 0.12]} rad={0.08} />)}
  </group>
);
export const Fenetre: React.FC<{ p: V3; w?: number; h?: number; nuit?: boolean }> = ({ p, w = 1.8, h = 2.0, nuit }) => (
  <group position={p}>
    <Boite a={[w + 0.2, h + 0.2, 0.12]} c="#ffffff" rad={0.04} ombre={false} />
    <mesh position={[0, 0, 0.07]}><planeGeometry args={[w, h]} /><meshBasicMaterial color={nuit ? '#1e2a5a' : '#bfe6ff'} /></mesh>
    {[[-0.45, -0.2, 0.5, 1.0], [0.15, -0.35, 0.45, 0.7], [0.6, -0.1, 0.35, 1.2]].map(([x, y, ww, hh], i) => (
      <mesh key={i} position={[x * w / 1.8, (y - (1 - hh) / 2) * h / 2 - 0.2, 0.08]}><planeGeometry args={[ww * w / 1.8, hh * h / 2]} /><meshBasicMaterial color={nuit ? '#33407a' : '#d9cdb5'} /></mesh>
    ))}
    <Boite a={[0.06, h, 0.06]} c="#ffffff" p={[0, 0, 0.1]} rad={0.02} ombre={false} />
    <Boite a={[w, 0.06, 0.06]} c="#ffffff" p={[0, 0.1, 0.1]} rad={0.02} ombre={false} />
  </group>
);
export const Etagere: React.FC<{ p: V3 }> = ({ p }) => {
  const cols = ['#e5383b', '#2b47c9', '#2a9d8f', '#f4b400', '#8e5bd0', '#f28482'];
  return (
    <group position={p}>
      {[0, 1].map((r) => (
        <group key={r} position={[0, r * 0.62, 0]}>
          <Boite a={[1.6, 0.06, 0.36]} c="#b67d48" rad={0.02} />
          {cols.map((c, i) => <Boite key={i} a={[0.12, 0.38 + (i % 3) * 0.06, 0.28]} c={c} p={[-0.6 + i * 0.2, 0.24 + (i % 3) * 0.03, 0]} r={[0, 0, i === 4 && r === 0 ? 0.3 : 0]} rad={0.02} />)}
        </group>
      ))}
    </group>
  );
};
export const Tableau: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Boite a={[1.1, 0.8, 0.06]} c="#fffdf6" rad={0.02} ombre={false} />
    <mesh position={[0, 0, 0.04]}><planeGeometry args={[0.95, 0.65]} /><meshBasicMaterial color="#cde7f0" /></mesh>
    <mesh position={[-0.1, -0.1, 0.05]}><circleGeometry args={[0.25, 3]} /><meshBasicMaterial color="#7fb77e" /></mesh>
    <mesh position={[0.25, -0.15, 0.05]}><circleGeometry args={[0.18, 3]} /><meshBasicMaterial color="#5a9a5f" /></mesh>
  </group>
);
export const TableBasse: React.FC<{ p: V3; f: number }> = ({ p, f }) => (
  <group position={p}>
    <Boite a={[1.3, 0.1, 0.7]} c="#d9a066" p={[0, 0.45, 0]} rad={0.04} />
    {[[-0.55, -0.28], [0.55, -0.28], [-0.55, 0.28], [0.55, 0.28]].map(([x, z], i) => <Cyl key={i} r1={0.04} h={0.42} c="#b67d48" p={[x, 0.21, z]} />)}
    <Cyl r1={0.09} r2={0.1} h={0.18} c="#ffffff" p={[-0.3, 0.6, 0]} />
    <Boite a={[0.4, 0.05, 0.3]} c="#3d4352" p={[0.25, 0.53, 0]} r={[0, 0.3, 0]} rad={0.02} />
    <Boite a={[0.32, 0.03, 0.22]} c="#4fa3e0" p={[0.25, 0.565, 0]} r={[0, 0.3, 0]} rad={0.01} e={0.4 + 0.2 * Math.sin(f / 5)} />
  </group>
);
export const Tapis: React.FC<{ p: V3; c: string }> = ({ p, c }) => (
  <mesh position={p} receiveShadow><cylinderGeometry args={[1.6, 1.6, 0.03, 48]} /><Mat c={c} /></mesh>
);

// Pièce complète (sol + murs + mobilier) utilisée par les 3 directions
export const Salon: React.FC<{ f: number; murs?: [string, string]; sol?: string; nuit?: boolean; cote?: boolean }> = ({ f, murs = ['#f6e3c8', '#efd6b6'], sol = '#d9b48a', nuit, cote = true }) => (
  <group>
    <Boite a={cote ? [8, 0.3, 6] : [16, 0.3, 14]} c={sol} p={cote ? [0, -0.15, 0] : [0, -0.15, 4]} rad={0.05} />
    {Array.from({ length: cote ? 7 : 14 }).map((_, i) => <mesh key={i} position={[(cote ? -3.43 : -7.4) + i * 1.14, 0.005, cote ? 0 : 4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.02, cote ? 6 : 14]} /><meshBasicMaterial color="#b8936b" /></mesh>)}
    <Boite a={cote ? [8, 5, 0.3] : [16, 12, 0.3]} c={murs[0]} p={cote ? [0, 2.5, -3.15] : [0, 6, -3.15]} rad={0.05} />
    <Boite a={[8, 0.2, 0.36]} c="#ffffff" p={[0, 0.1, -2.98]} rad={0.03} />
    {cote && <Boite a={[0.3, 5, 6]} c={murs[1]} p={[-4.15, 2.5, 0]} rad={0.05} />}
    <Fenetre p={[1.9, 2.7, -2.95]} nuit={nuit} />
    {!nuit && [0, 1, 2].map((i) => (
      <mesh key={i} position={[1.4 + i * 0.5, 1.6, -1.5]} rotation={[-0.85, 0.25, 0]}>
        <planeGeometry args={[0.45, 4.2]} />
        <meshBasicMaterial color="#fff6d8" transparent opacity={0.10 - i * 0.02} depthWrite={false} />
      </mesh>
    ))}
    <Boite a={cote ? [8, 1.3, 0.05] : [16, 1.3, 0.05]} c={murs[1]} p={[0, 0.65, -2.99]} rad={0.01} ombre={false} />
    <OmbreContact p={[0.1, 0.014, -2.1]} l={3.4} w={1.6} />
    <OmbreContact p={[0.3, 0.035, 0.5]} l={1.8} w={1.1} o={0.8} />
    <Tableau p={[-1.4, 3.0, -2.95]} />
    <Etagere p={[-1.4, 1.5, -2.8]} />
    {cote && <Tableau p={[-3.95, 2.6, -0.5]} />}
    <Canape p={[0.1, 0, -2.2]} c="#5b7bd5" />
    <Tapis p={[0.3, 0.02, 0.3]} c="#c96f5a" />
    <TableBasse p={[0.3, 0, 0.5]} f={f} />
    <Plante p={[3.3, 0, -2.4]} f={f} s={1.3} />
    <Lampe p={[-3.4, 0, -2.3]} allume />
  </group>
);
