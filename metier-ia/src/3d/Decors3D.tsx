import React, { useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { Boite, Boule, Canape, Cyl, Etagere, Fenetre, Gelule, Lampe, OmbreContact, Plante, TableBasse, Tableau, Tapis, type V3 } from './Monde';
import { Objet3D } from './Objets3D';

type P = { f: number; nuit?: boolean; tableau?: string; diorama?: boolean };
const R = Math.PI;

// ---------------------------------------------------------------- texte peint sur une surface (écran, tableau, enseigne)
const cacheTex = new Map<string, CanvasTexture>();
export const Texte: React.FC<{ texte: string; p: V3; w: number; h: number; couleur?: string; fond?: string; r?: V3; emis?: boolean }> = ({ texte, p, w, h, couleur = '#ffffff', fond = 'transparent', r, emis }) => {
  const tex = useMemo(() => {
    const cle = `${texte}|${couleur}|${fond}|${w}|${h}`;
    if (cacheTex.has(cle)) return cacheTex.get(cle)!;
    const c = document.createElement('canvas');
    c.width = 1024; c.height = Math.round((1024 * h) / w);
    const g = c.getContext('2d')!;
    if (fond !== 'transparent') { g.fillStyle = fond; g.fillRect(0, 0, c.width, c.height); }
    let taille = c.height * 0.62;
    g.font = `${taille}px Lilita, sans-serif`;
    while (g.measureText(texte).width > c.width * 0.9 && taille > 10) { taille *= 0.92; g.font = `${taille}px Lilita, sans-serif`; }
    g.fillStyle = couleur; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texte, c.width / 2, c.height / 2 + taille * 0.05);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    cacheTex.set(cle, t);
    return t;
  }, [texte, couleur, fond, w, h]);
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={[w, h]} />
      {emis ? <meshBasicMaterial map={tex} transparent toneMapped={false} /> : <meshStandardMaterial map={tex} transparent />}
    </mesh>
  );
};

// ---------------------------------------------------------------- coques (intérieur / extérieur)
const Piece: React.FC<P & { murs: [string, string]; sol: string; carrelage?: boolean; fenetre?: boolean; children?: React.ReactNode }> = ({ murs, sol, carrelage, fenetre = true, nuit, diorama, children }) => (
  <group>
    <Boite a={diorama ? [8, 0.3, 6] : [18, 0.3, 14]} c={sol} p={diorama ? [0, -0.15, 0] : [0, -0.15, 4]} rad={0.05} />
    {Array.from({ length: diorama ? 7 : 16 }).map((_, i) => (
      <mesh key={i} position={[(diorama ? -3.43 : -8.5) + i * 1.14, 0.004, diorama ? 0 : 4]} rotation={[-R / 2, 0, carrelage ? R / 2 : 0]}>
        <planeGeometry args={[0.025, diorama ? 6 : 14]} /><meshBasicMaterial color="#000000" transparent opacity={0.08} />
      </mesh>
    ))}
    <Boite a={diorama ? [8, 5, 0.3] : [18, 12, 0.3]} c={murs[0]} p={diorama ? [0, 2.5, -3.15] : [0, 6, -3.15]} rad={0.05} />
    <Boite a={diorama ? [8, 1.3, 0.05] : [18, 1.3, 0.05]} c={murs[1]} p={[0, 0.65, -2.99]} rad={0.01} ombre={false} />
    <Boite a={diorama ? [8, 0.2, 0.36] : [18, 0.2, 0.36]} c="#ffffff" p={[0, 0.1, -2.98]} rad={0.03} />
    {diorama && <Boite a={[0.3, 5, 6]} c={murs[1]} p={[-4.15, 2.5, 0]} rad={0.05} />}
    {diorama && <Boite a={[8.3, 1.2, 6.3]} c="#7a5c8a" p={[0, -0.9, 0]} rad={0.15} />}
    {fenetre && <Fenetre p={[2.2, 2.8, -2.95]} nuit={nuit} />}
    {fenetre && !nuit && [0, 1, 2].map((i) => (
      <mesh key={i} position={[1.7 + i * 0.5, 1.6, -1.5]} rotation={[-0.85, 0.25, 0]}>
        <planeGeometry args={[0.45, 4.2]} /><meshBasicMaterial color="#fff6d8" transparent opacity={0.1 - i * 0.02} depthWrite={false} />
      </mesh>
    ))}
    {children}
  </group>
);

const Exterieur: React.FC<P & { sol: string; children?: React.ReactNode }> = ({ sol, diorama, children }) => (
  <group>
    {diorama
      ? <><Boite a={[9, 0.3, 7]} c={sol} p={[0, -0.15, 0]} rad={0.08} /><Boite a={[9.2, 1.2, 7.2]} c="#7a5c8a" p={[0, -0.9, 0]} rad={0.15} /></>
      : <mesh rotation={[-R / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color={sol} /></mesh>}
    {children}
  </group>
);

// ---------------------------------------------------------------- éléments réutilisables
const Arbre: React.FC<{ p: V3; f: number; s?: number; sapin?: boolean; neige?: boolean }> = ({ p, f, s = 1, sapin, neige }) => (
  <group position={p} scale={s}>
    <OmbreContact l={2.2} o={0.7} />
    <Cyl r1={0.18} r2={0.13} h={1.4} c="#8a5a3b" p={[0, 0.7, 0]} />
    {sapin
      ? [0, 1, 2].map((i) => <mesh key={i} position={[0, 1.4 + i * 0.6, 0]} castShadow><coneGeometry args={[1.0 - i * 0.25, 1.0, 8]} /><meshStandardMaterial color={neige && i === 2 ? '#f4f8fb' : '#2f7d4f'} /></mesh>)
      : <group rotation={[0, 0, Math.sin(f / 25) * 0.03]}>
        {[[0, 2.1, 0, 0.85], [-0.55, 1.75, 0.2, 0.6], [0.55, 1.8, -0.1, 0.62], [0.1, 2.6, -0.1, 0.6]].map(([x, y, z, r], i) => <Boule key={i} rayon={r} c={i % 2 ? '#4c9a5a' : '#5aa469'} p={[x, y, z]} seg={14} />)}
      </group>}
  </group>
);
const Lampadaire: React.FC<{ p: V3; nuit?: boolean }> = ({ p, nuit }) => (
  <group position={p}>
    <Cyl r1={0.07} h={3.4} c="#3d4352" p={[0, 1.7, 0]} />
    <Boite a={[0.5, 0.12, 0.25]} c="#3d4352" p={[0.2, 3.4, 0]} rad={0.04} />
    <Boite a={[0.3, 0.1, 0.2]} c={nuit ? '#ffe28a' : '#f1efe8'} p={[0.3, 3.32, 0]} rad={0.03} e={nuit ? 1 : 0} />
    {nuit && <pointLight position={[0.3, 3.1, 0]} intensity={3} distance={6} color="#ffd38a" />}
  </group>
);
const Immeuble: React.FC<{ p: V3; l: number; h: number; c: string; nuit?: boolean; graine?: number }> = ({ p, l, h, c, nuit, graine = 1 }) => {
  const cols = Math.max(2, Math.floor(l / 0.9));
  const rangs = Math.max(2, Math.floor((h - 1) / 1.1));
  return (
    <group position={p}>
      <Boite a={[l, h, 2]} c={c} p={[0, h / 2, 0]} rad={0.05} />
      <Boite a={[l + 0.2, 0.2, 2.2]} c="#cfc2a4" p={[0, h, 0]} rad={0.04} />
      {Array.from({ length: cols * rangs }).map((_, i) => {
        const x = -l / 2 + (l / cols) * ((i % cols) + 0.5);
        const y = 1.6 + Math.floor(i / cols) * 1.1;
        const allume = nuit && ((i * 7 + graine * 13) % 5) > 1;
        return <Boite key={i} a={[0.45, 0.6, 0.06]} c={nuit ? (allume ? '#ffd76a' : '#2c3157') : '#9fd3f0'} p={[x, y, 1.02]} rad={0.02} e={allume ? 0.8 : 0} ombre={false} />;
      })}
    </group>
  );
};
const Table: React.FC<{ p: V3; l?: number; w?: number; c?: string; nappe?: string }> = ({ p, l = 1.4, w = 0.9, c = '#d9a066', nappe }) => (
  <group position={p}>
    <OmbreContact l={l + 0.6} w={w + 0.6} o={0.6} />
    <Boite a={[l, 0.1, w]} c={nappe ?? c} p={[0, 0.85, 0]} rad={0.03} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cyl key={i} r1={0.04} h={0.82} c="#8a5a3b" p={[a * (l / 2 - 0.1), 0.41, b * (w / 2 - 0.1)]} />)}
  </group>
);
const Chaise: React.FC<{ p: V3; rotY?: number; c?: string }> = ({ p, rotY = 0, c = '#e5383b' }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <Boite a={[0.5, 0.08, 0.5]} c={c} p={[0, 0.5, 0]} rad={0.03} />
    <Boite a={[0.5, 0.55, 0.08]} c={c} p={[0, 0.8, -0.22]} rad={0.03} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cyl key={i} r1={0.03} h={0.5} c="#3d4352" p={[a * 0.2, 0.25, b * 0.2]} />)}
  </group>
);
const Ecran: React.FC<{ p: V3; w: number; h: number; texte?: string; f: number }> = ({ p, w, h, texte, f }) => (
  <group position={p}>
    <Boite a={[w + 0.1, h + 0.1, 0.08]} c="#2b2f45" rad={0.04} />
    <mesh position={[0, 0, 0.045]}><planeGeometry args={[w, h]} /><meshBasicMaterial color="#e9f4ff" toneMapped={false} /></mesh>
    {texte
      ? <Texte texte={texte} p={[0, 0, 0.05]} w={w * 0.92} h={h * 0.5} couleur="#2b47c9" />
      : [0.25, 0.4, 0.55, 0.75, 0.95].map((v, i) => { const hh = (h - 0.2) * v * Math.min(1, (f % 120) / 30); return <mesh key={i} position={[-w / 2 + 0.15 + i * (w - 0.3) / 4.5, -h / 2 + 0.1 + hh / 2, 0.05]}><planeGeometry args={[(w - 0.3) / 6, Math.max(0.01, hh)]} /><meshBasicMaterial color={i === 4 ? '#e5383b' : '#2b47c9'} /></mesh>; })}
  </group>
);
const Rayonnage: React.FC<{ p: V3; l?: number }> = ({ p, l = 3 }) => {
  const cols = ['#e5383b', '#f4b400', '#2a9d8f', '#2b47c9', '#f28482', '#8e5bd0'];
  return (
    <group position={p}>
      <Boite a={[l, 2.4, 0.5]} c="#c9ced6" p={[0, 1.2, 0]} rad={0.03} />
      {[0, 1, 2, 3].map((r) => (
        <group key={r} position={[0, 0.35 + r * 0.55, 0.12]}>
          <Boite a={[l - 0.1, 0.05, 0.45]} c="#9aa6b8" rad={0.01} />
          {Array.from({ length: Math.floor(l / 0.3) }).map((_, i) => <Boite key={i} a={[0.22, 0.32 + ((i + r) % 3) * 0.05, 0.3]} c={cols[(i + r * 2) % cols.length]} p={[-l / 2 + 0.2 + i * 0.3, 0.2, 0]} rad={0.03} />)}
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- les décors
const Appartement: React.FC<P> = (p) => (
  <Piece {...p} murs={p.nuit ? ['#5d5a72', '#4a4860'] : ['#f6e3c8', '#efd6b6']} sol="#d9b48a">
    <Tableau p={[-1.4, 3.1, -2.95]} />
    <Etagere p={[-1.4, 1.5, -2.8]} />
    <Canape p={[0.1, 0, -2.2]} c="#5b7bd5" />
    <OmbreContact p={[0.1, 0.014, -2.1]} l={3.4} w={1.6} />
    <Tapis p={[0.3, 0.02, 0.3]} c="#c96f5a" />
    <TableBasse p={[0.3, 0, 0.3]} f={p.f} />
    <Plante p={[3.4, 0, -2.4]} f={p.f} s={1.3} />
    <Lampe p={[-3.4, 0, -2.3]} allume />
  </Piece>
);
const Chambre: React.FC<P> = (p) => (
  <Piece {...p} murs={p.nuit ? ['#4f4c6b', '#433f5d'] : ['#e8e1f0', '#d9cfe6']} sol="#cdb38f">
    <group position={[-1.6, 0, -1.9]}>
      <OmbreContact l={3.2} w={2.2} />
      <Boite a={[2.4, 0.5, 1.8]} c="#ffffff" p={[0, 0.45, 0]} rad={0.15} />
      <Boite a={[2.5, 1.3, 0.2]} c="#b67d48" p={[0, 0.7, -0.95]} rad={0.08} />
      <Boite a={[0.9, 0.25, 0.5]} c="#cfe3f7" p={[-0.5, 0.82, -0.5]} rad={0.1} />
      <Boite a={[2.42, 0.35, 1.2]} c="#7a9cc6" p={[0, 0.78, 0.32]} rad={0.12} />
    </group>
    <group position={[0.6, 0, -2.5]}>
      <Boite a={[0.6, 0.7, 0.5]} c="#d9a066" p={[0, 0.35, 0]} rad={0.04} />
      <Lampe p={[0, 0.7, 0]} allume={!!p.nuit} />
      <group position={[0.15, 0.75, 0.1]} scale={0.25}><Objet3D nom="reveil" f={p.f} /></group>
    </group>
    <Boite a={[1.4, 2.8, 0.7]} c="#b8937a" p={[3.4, 1.4, -2.5]} rad={0.05} />
    <Tapis p={[0.5, 0.02, 0.6]} c="#c96f9a" />
    {[1.25, 3.15].map((x, i) => <Boite key={i} a={[0.35, 2.4, 0.08]} c="#c96f9a" p={[x, 2.6, -2.85]} rad={0.04} />)}
    {p.tableau && <Texte texte={p.tableau} p={[-1.6, 3.3, -2.97]} w={2.4} h={0.6} couleur="#ffffff" fond="#8e5bd0" />}
  </Piece>
);
const Cuisine: React.FC<P> = (p) => (
  <Piece {...p} murs={['#f3ead8', '#e6dcc6']} sol="#e3dccf" carrelage>
    <Boite a={[6.5, 1.0, 0.8]} c="#7fb7a8" p={[-0.6, 0.5, -2.55]} rad={0.04} />
    <Boite a={[6.6, 0.08, 0.85]} c="#e9e2d2" p={[-0.6, 1.04, -2.55]} rad={0.02} />
    {[-3.3, -2.1, -0.9, 0.3, 1.5].map((x, i) => <Boite key={i} a={[1.1, 0.9, 0.05]} c="#8cc4b5" p={[x + 0.05, 0.5, -2.12]} rad={0.02} />)}
    {[-3.0, -1.6].map((x, i) => <Boite key={i} a={[1.3, 0.9, 0.5]} c="#7fb7a8" p={[x, 3.2, -2.75]} rad={0.04} />)}
    <Boite a={[0.8, 0.05, 0.5]} c="#c9ced6" p={[-1.0, 1.09, -2.5]} rad={0.02} />
    <Cyl r1={0.03} h={0.5} c="#9aa6b8" p={[-1.0, 1.3, -2.75]} />
    {[0.0, 0.5].map((x, i) => <Cyl key={i} r1={0.18} h={0.03} c="#1d1b26" p={[x, 1.1, -2.5]} />)}
    <group position={[0.5, 1.25, -2.5]} scale={0.35}><Objet3D nom="cafe" f={p.f} /></group>
    <group position={[-2.2, 1.35, -2.5]} scale={0.35}><Objet3D nom="baguette" f={p.f} /></group>
    <group position={[3.3, 0.95, -2.3]} scale={1.45}><Objet3D nom="frigo" f={p.f} /></group>
    <Table p={[1.2, 0, 1.4]} l={1.2} w={0.8} c="#d9a066" />
    <Chaise p={[2.1, 0, 1.4]} rotY={-R / 2} />
  </Piece>
);
const Bureau: React.FC<P> = (p) => (
  <Piece {...p} murs={p.nuit ? ['#5d5a72', '#4a4860'] : ['#eee4cf', '#e0d3b8']} sol="#cdb38f">
    <Table p={[-1.9, 0, -2.1]} l={2.4} w={1.0} c="#d9a066" />
    <Ecran p={[-1.9, 1.55, -2.35]} w={1.2} h={0.75} texte={p.tableau} f={p.f} />
    <group position={[-1.0, 1.0, -2.0]} scale={0.25}><Objet3D nom="cafe" f={p.f} /></group>
    <Chaise p={[-1.9, 0, -1.2]} rotY={R} c="#3d4352" />
    <Tableau p={[-1.9, 3.2, -2.95]} />
    <Etagere p={[0.4, 1.6, -2.8]} />
    <Plante p={[3.5, 0, -2.3]} f={p.f} s={1.2} />
    <Lampe p={[-3.6, 0, -2.4]} allume={!!p.nuit} />
  </Piece>
);
const OpenSpace: React.FC<P> = (p) => (
  <Piece {...p} murs={['#e6eaee', '#d5dbe2']} sol="#c9ced6" fenetre={false}>
    {[-3, 0, 3].map((x, i) => (
      <group key={i}>
        <Table p={[x, 0, -2.2]} l={2.2} w={0.9} c="#f1efe8" />
        <Ecran p={[x, 1.5, -2.4]} w={0.9} h={0.55} f={p.f + i * 20} />
        <Chaise p={[x, 0, -1.4]} rotY={R} c={['#2a9d8f', '#e5383b', '#f4b400'][i]} />
      </group>
    ))}
    {[-3, 0, 3].map((x, i) => <group key={i}><Cyl r1={0.02} h={1.5} c="#3d4352" p={[x, 4.9, -1.5]} /><Cyl r1={0.4} r2={0.15} h={0.3} c="#fff6d5" p={[x, 4.1, -1.5]} e={0.5} /></group>)}
    <Texte texte={p.tableau || 'OBJECTIFS 2026'} p={[0, 3.2, -2.97]} w={3.6} h={0.7} couleur="#ffffff" fond="#2a9d8f" />
  </Piece>
);
const Reunion: React.FC<P> = (p) => (
  <Piece {...p} murs={['#e9e2d6', '#d9cfbe']} sol="#b8936b" fenetre={false}>
    <Ecran p={[0, 2.6, -2.95]} w={4.4} h={2.4} texte={p.tableau} f={p.f} />
    <Table p={[0, 0, -1.6]} l={4.2} w={1.3} c="#8a5a3b" />
    {[-1.5, -0.5, 0.5, 1.5].map((x, i) => <Chaise key={i} p={[x, 0, -2.5]} c="#3d4352" />)}
    {[0, 1].map((i) => <group key={i} position={[-1 + i * 2, 1.05, -1.5]} scale={0.25}><Objet3D nom={i ? 'cafe' : 'calculatrice'} f={p.f} /></group>)}
    <Plante p={[-3.6, 0, -2.4]} f={p.f} s={1.3} />
  </Piece>
);
const Formation: React.FC<P> = (p) => (
  <Piece {...p} murs={['#efe6d4', '#e0d4bc']} sol="#cdb38f">
    <Boite a={[4.6, 2.4, 0.1]} c="#2f6b4f" p={[-1.0, 2.6, -2.95]} rad={0.04} />
    <Boite a={[4.8, 2.6, 0.06]} c="#b67d48" p={[-1.0, 2.6, -3.0]} rad={0.04} />
    <Texte texte={p.tableau || 'LEÇON N°1'} p={[-1.0, 2.7, -2.88]} w={4.0} h={0.9} couleur="#f3f3e8" />
    <Table p={[2.6, 0, -1.8]} l={1.6} w={0.8} c="#d9a066" />
    <group position={[2.6, 1.0, -1.8]} scale={0.3}><Objet3D nom="livre" f={p.f} /></group>
  </Piece>
);
const Magasin: React.FC<P> = (p) => (
  <Piece {...p} murs={['#f2efe8', '#e3dfd6']} sol="#e3e6ea" carrelage fenetre={false}>
    <Rayonnage p={[-2.2, 0, -2.6]} l={3.4} />
    <Rayonnage p={[1.8, 0, -2.6]} l={3.0} />
    <group position={[3.2, 0, 0.6]}>
      <Boite a={[1.4, 1.0, 2.2]} c="#5c677d" p={[0, 0.5, 0]} rad={0.05} />
      <Boite a={[0.6, 0.45, 0.08]} c="#2b2f45" p={[0, 1.4, -0.4]} rad={0.03} />
      <Texte texte={p.tableau || 'CAISSE'} p={[0, 1.4, -0.35]} w={0.5} h={0.25} couleur="#7fe7ff" emis />
    </group>
    <group position={[-2.8, 0, 1.6]} scale={1.2}><Objet3D nom="caddie" f={p.f} /></group>
  </Piece>
);
const Restaurant: React.FC<P & { cafe?: boolean }> = (p) => (
  <Piece {...p} murs={p.cafe ? ['#b5654a', '#a85a42'] : ['#e8cfa8', '#7a2e2e']} sol="#6e4b36">
    <Texte texte={p.tableau || (p.cafe ? 'MENU DU JOUR' : 'CHEZ MARCEL')} p={[-1.6, 3.3, -2.97]} w={3.0} h={0.8} couleur="#f4c430" fond={p.cafe ? '#2f3b33' : '#7a2e2e'} />
    {[[-2.6, -1.4], [1.0, -1.8]].map(([x, z], i) => (
      <group key={i}>
        <Table p={[x, 0, z]} l={1.3} w={1.0} nappe={i ? '#ffffff' : '#e5383b'} />
        <Cyl r1={0.04} h={0.25} c="#fff6e0" p={[x, 1.03, z]} />
        <Boule rayon={0.05} c="#f4b400" p={[x, 1.2 + Math.sin(p.f / 3 + i) * 0.01, z]} e={1} seg={8} />
        <pointLight position={[x, 1.4, z]} intensity={0.8} distance={2.5} color="#ffb347" />
        <Chaise p={[x - 0.9, 0, z]} rotY={R / 2} c="#8a5a3b" /><Chaise p={[x + 0.9, 0, z]} rotY={-R / 2} c="#8a5a3b" />
      </group>
    ))}
    {[-2.6, 1.0, 3.2].map((x, i) => <group key={i}><Cyl r1={0.02} h={1.6} c="#1d1b26" p={[x, 4.8, -1.2]} /><Cyl r1={0.35} r2={0.12} h={0.28} c="#f4b400" p={[x, 4.0, -1.2]} e={0.6} /></group>)}
    <Boite a={[1.6, 1.1, 0.7]} c="#3d2a1f" p={[3.3, 0.55, -2.4]} rad={0.04} />
    {p.cafe && <group position={[3.3, 1.35, -2.4]} scale={0.4}><Objet3D nom="cafe" f={p.f} /></group>}
  </Piece>
);
const Banque: React.FC<P & { agence?: boolean }> = (p) => (
  <Piece {...p} murs={['#ece8df', '#ddd7c9']} sol="#e3ded3" carrelage fenetre={false}>
    <Texte texte={p.tableau || (p.agence ? "OFFRES D'EMPLOI" : 'BANQUE')} p={[0, 3.6, -2.97]} w={3.6} h={0.75} couleur="#ffffff" fond="#2b47c9" />
    <group position={[2.4, 2.1, -2.95]} rotation={[R / 2, 0, 0]}>
      <Cyl r1={1.3} h={0.2} c="#9aa6b8" />
      <group rotation={[0, (p.f / 40) % (R * 2), 0]}>{[0, 1, 2].map((i) => <Boite key={i} a={[1.6, 0.25, 0.12]} c="#6b7689" p={[0, 0.15, 0]} r={[0, (i * R) / 3, 0]} rad={0.04} />)}</group>
    </group>
    <group position={[-2.8, 0, -2.4]}>
      <Boite a={[1.2, 2.2, 0.7]} c="#3d4352" p={[0, 1.1, 0]} rad={0.08} />
      <Boite a={[0.8, 0.5, 0.05]} c="#7fd0ff" p={[0, 1.6, 0.36]} rad={0.03} e={0.5} />
      <Texte texte="RETRAIT" p={[0, 1.6, 0.39]} w={0.7} h={0.2} couleur="#2b47c9" />
    </group>
    {p.agence && [-0.6, 0.2, 1.0].map((x, i) => <Boite key={i} a={[0.55, 0.7, 0.03]} c={['#fff3b0', '#cde7f0', '#f8d7da'][i]} p={[x - 1.2, 2.2, -2.96]} r={[0, 0, (i - 1) * 0.08]} rad={0.01} />)}
    <Plante p={[0.2, 0, -2.4]} f={p.f} s={1.2} />
  </Piece>
);
const Hopital: React.FC<P> = (p) => (
  <Piece {...p} murs={['#dcefed', '#c6e3e0']} sol="#e8eef0" carrelage>
    <group position={[-1.6, 0, -1.9]}>
      <Boite a={[2.4, 0.45, 1.2]} c="#ffffff" p={[0, 0.75, 0]} rad={0.1} />
      <Boite a={[1.4, 0.2, 1.22]} c="#7fd0ff" p={[0.4, 1.0, 0]} rad={0.08} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Cyl key={i} r1={0.04} h={0.55} c="#9aa6b8" p={[a, 0.28, b * 0.5]} />)}
    </group>
    <Boite a={[1.2, 0.8, 0.12]} c="#1d2433" p={[0.6, 2.4, -2.9]} rad={0.05} />
    {Array.from({ length: 10 }).map((_, i) => { const ph = (i + p.f / 3) % 10; return <Boite key={i} a={[0.08, ph > 4 && ph < 6 ? 0.4 : 0.05, 0.02]} c="#44ff9a" p={[0.15 + i * 0.1, 2.4, -2.83]} rad={0.005} e={1} ombre={false} />; })}
    <group position={[2.8, 3.0, -2.9]}><Boite a={[0.8, 0.8, 0.1]} c="#ffffff" rad={0.1} /><Boite a={[0.18, 0.6, 0.05]} c="#e5383b" p={[0, 0, 0.06]} rad={0.02} /><Boite a={[0.6, 0.18, 0.05]} c="#e5383b" p={[0, 0, 0.06]} rad={0.02} /></group>
  </Piece>
);
const SalleSport: React.FC<P> = (p) => (
  <Piece {...p} murs={['#3d4352', '#2b2f45']} sol="#2b2f45" fenetre={false}>
    <Boite a={[6, 2.6, 0.06]} c="#b9cde0" p={[0, 2.3, -2.93]} rad={0.02} />
    <Texte texte={p.tableau || 'NO PAIN NO GAIN'} p={[0, 4.1, -2.95]} w={3.6} h={0.6} couleur="#f4b400" />
    <group position={[-2.8, 0, -2.3]}>
      <Boite a={[1.6, 0.08, 0.5]} c="#9aa6b8" p={[0, 0.6, 0]} rad={0.02} /><Boite a={[1.6, 0.08, 0.5]} c="#9aa6b8" p={[0, 1.2, 0]} rad={0.02} />
      {[0, 1, 2, 3].map((i) => <group key={i}>{[0.75, 1.35].map((y, k) => <Gelule key={k} rayon={0.08} l={0.25} c={['#e5383b', '#2b47c9', '#f4b400', '#2a9d8f'][(i + k) % 4]} p={[-0.55 + i * 0.37, y, 0]} r={[0, 0, R / 2]} />)}</group>)}
    </group>
    <group position={[2.6, 0, -1.8]}>
      <Boite a={[1.0, 0.25, 2.0]} c="#1d1b26" p={[0, 0.2, 0]} rad={0.08} />
      <Boite a={[0.9, 0.04, 1.8]} c="#3d4352" p={[0, 0.34, ((p.f * 0.05) % 0.2) - 0.1]} rad={0.01} />
      <Cyl r1={0.05} h={1.3} c="#6b7689" p={[0, 0.9, -0.9]} />
      <Boite a={[0.8, 0.35, 0.15]} c="#1b1e2b" p={[0, 1.55, -0.9]} rad={0.04} />
    </group>
  </Piece>
);
const Serveurs: React.FC<P> = (p) => (
  <Piece {...p} murs={['#151a2e', '#10142a']} sol="#1f2640" fenetre={false}>
    {[-3.2, -1.1, 1.0, 3.1].map((x, i) => (
      <group key={i} position={[x, 0, -2.4]}>
        <Boite a={[1.6, 3.6, 1.0]} c="#262f4d" p={[0, 1.8, 0]} rad={0.05} />
        {Array.from({ length: 10 }).map((_, j) => <Boite key={j} a={[0.08, 0.08, 0.02]} c={((i * 3 + j + Math.floor(p.f / 6)) % 3) ? '#38e1ff' : '#1c6b7a'} p={[-0.5 + (j % 3) * 0.15, 0.5 + j * 0.3, 0.51]} rad={0.01} e={1} ombre={false} />)}
      </group>
    ))}
    <pointLight position={[0, 2.5, 0]} intensity={2} distance={8} color="#38e1ff" />
  </Piece>
);
const Usine: React.FC<P> = (p) => (
  <Piece {...p} murs={['#c9ced6', '#b3b9c3']} sol="#8d939c">
    <Boite a={[9, 0.5, 1.0]} c="#4a4f5a" p={[0, 0.9, -1.8]} rad={0.05} />
    {Array.from({ length: 5 }).map((_, i) => <Boite key={i} a={[0.6, 0.45, 0.6]} c="#d9a066" p={[((i * 2 + p.f * 0.04) % 10) - 5, 1.38, -1.8]} rad={0.03} />)}
    <group position={[2.8, 1.15, -1.3]}>
      <Cyl r1={0.35} h={0.3} c="#f4b400" />
      <group rotation={[0, 0, -0.5 + 0.3 * Math.sin(p.f / 12)]}><Gelule rayon={0.12} l={1.4} c="#f4b400" p={[0, 0.8, 0]} />
        <group position={[0, 1.6, 0]} rotation={[0, 0, 1.0 + 0.4 * Math.sin(p.f / 9)]}><Gelule rayon={0.1} l={1.0} c="#f4b400" p={[0, 0.6, 0]} /><Boule rayon={0.18} c="#4a4f5a" p={[0, 1.2, 0]} /></group>
      </group>
    </group>
  </Piece>
);
const Metro: React.FC<P> = (p) => (
  <Piece {...p} murs={['#dfe6ee', '#2a9d8f']} sol="#8b929e" fenetre={false}>
    {[-2.4, 1.6].map((x, i) => (
      <group key={i}>
        <Boite a={[3.0, 1.8, 0.1]} c="#1b2033" p={[x, 2.4, -2.92]} rad={0.25} />
        {[0, 1, 2].map((k) => <Boite key={k} a={[0.6, 0.08, 0.02]} c="#ffe28a" p={[x - 1.2 + (((p.f * 0.12 + k * 1.1) % 3.0)), 2.4, -2.85]} rad={0.02} e={1} ombre={false} />)}
      </group>
    ))}
    {[-2.4, 1.6].map((x, i) => <group key={i}><Boite a={[2.8, 0.25, 0.7]} c="#2a9d8f" p={[x, 0.55, -2.5]} rad={0.08} /><Boite a={[2.8, 0.8, 0.2]} c="#35b3a3" p={[x, 1.05, -2.8]} rad={0.08} /></group>)}
    {[-3.8, -0.4, 3.6].map((x, i) => <Cyl key={i} r1={0.05} h={5} c="#c9ced6" p={[x, 2.5, -1.2]} />)}
    <Texte texte={p.tableau || 'PROCHAIN ARRÊT'} p={[0, 4.0, -2.95]} w={4} h={0.5} couleur="#ffffff" fond="#2b47c9" />
  </Piece>
);
const Aeroport: React.FC<P> = (p) => {
  const t = (p.f % 150) / 150;
  return (
    <Piece {...p} murs={['#e9eef3', '#d5dde5']} sol="#dfe3e8" carrelage fenetre={false}>
      <Boite a={[8.5, 3.6, 0.05]} c={p.nuit ? '#1b1e3d' : '#bfe3f7'} p={[0, 2.6, -2.95]} rad={0.02} />
      {[-3, -1, 1, 3].map((x, i) => <Boite key={i} a={[0.12, 3.6, 0.1]} c="#e9eef3" p={[x, 2.6, -2.9]} rad={0.03} />)}
      <group position={[-6 + t * 12, 2.0 + t * 2.5, -3.6]} rotation={[0, 0, 0.2]} scale={0.8}>
        <Gelule rayon={0.25} l={2.2} c="#ffffff" r={[0, 0, R / 2]} />
        <Boite a={[0.6, 0.05, 2.4]} c="#2b47c9" rad={0.02} /><Boite a={[0.4, 0.6, 0.05]} c="#2b47c9" p={[-1.2, 0.35, 0]} rad={0.02} />
      </group>
      <group position={[-2.2, 0, 1.2]}>{[0, 1, 2].map((i) => <group key={i}><Boite a={[0.6, 0.15, 0.6]} c="#3d4352" p={[i * 0.7, 0.5, 0]} rad={0.05} /><Boite a={[0.6, 0.6, 0.12]} c="#3d4352" p={[i * 0.7, 0.85, -0.28]} rad={0.05} /></group>)}</group>
      <Ecran p={[2.6, 4.3, -2.85]} w={2.6} h={0.7} texte={p.tableau || 'DÉPARTS 12:40'} f={p.f} />
      <group position={[3.2, 0.5, 1.4]}><Objet3D nom="valise" f={p.f} /></group>
    </Piece>
  );
};
const Rue: React.FC<P & { tabac?: boolean }> = (p) => (
  <Exterieur {...p} sol="#8f8b86">
    <Boite a={p.diorama ? [9, 0.12, 2.4] : [80, 0.12, 3.2]} c="#d6cab6" p={[0, 0.06, p.diorama ? -2.2 : -2.6]} rad={0.02} />
    {[[-6.5, 6, '#e9dfc8'], [-3.0, 8, '#ddd0b4'], [0.6, 7, '#efe0d0'], [4.0, 9, '#d8c6b0'], [7.5, 6.5, '#e9dfc8']].map(([x, h, c], i) => (
      <Immeuble key={i} p={[x as number, 0, p.diorama ? -3.3 : -5]} l={3.3} h={(h as number) * (p.diorama ? 0.6 : 1)} c={c as string} nuit={p.nuit} graine={i} />
    ))}
    {!p.diorama && [-3.0, 0.6, 4.0].map((x, i) => (
      <group key={i} position={[x, 0, -3.95]}>
        {Array.from({ length: 6 }).map((_, k) => <Boite key={k} a={[0.55, 0.06, 0.8]} c={k % 2 ? '#ffffff' : ['#e5383b', '#2a9d8f', '#2b47c9'][i]} p={[-1.4 + k * 0.55, 2.2, 0.3]} r={[0.4, 0, 0]} rad={0.01} />)}
      </group>
    ))}
    {p.tabac && <group position={[2.4, 3.4, p.diorama ? -2.2 : -3.9]}>
      <group rotation={[0, 0, R / 4]}><Boite a={[0.7, 0.7, 0.15]} c="#e5383b" rad={0.05} /></group>
      <Texte texte="TABAC" p={[0, 0, 0.1]} w={0.9} h={0.3} couleur="#ffffff" />
    </group>}
    {p.tableau && <Texte texte={p.tableau} p={[-3.0, 2.8, p.diorama ? -2.2 : -3.95]} w={2.6} h={0.55} couleur="#ffffff" fond="#2b2f45" />}
    <Arbre p={[-3.4, 0, p.diorama ? -1.8 : -1.9]} f={p.f} s={0.9} />
    <Arbre p={[3.6, 0, p.diorama ? -1.8 : -1.9]} f={p.f + 30} s={0.85} />
    <Lampadaire p={[0.8, 0, -1.6]} nuit={p.nuit} />
    {!p.diorama && <mesh rotation={[-R / 2, 0, 0]} position={[0, 0.01, 4]}><planeGeometry args={[80, 0.15]} /><meshBasicMaterial color="#f4f1e8" /></mesh>}
  </Exterieur>
);
const Parc: React.FC<P> = (p) => (
  <Exterieur {...p} sol={p.nuit ? '#3e6b4a' : '#7fc37f'}>
    <mesh rotation={[-R / 2, 0, 0.3]} position={[0.5, 0.01, 0]}><planeGeometry args={[2.2, p.diorama ? 6.4 : 30]} /><meshStandardMaterial color="#e8d9b5" /></mesh>
    {[[-3.5, -2.4, 1.1], [3.2, -2.8, 1.2], [-1.0, -4.5, 1.3], [4.8, -5.5, 1.1], [-5.5, -4.0, 1.2]].map(([x, z, s], i) => <Arbre key={i} p={[x, 0, z]} f={p.f + i * 20} s={s} />)}
    <group position={[-2.6, 0, -0.4]} rotation={[0, 0.3, 0]}>
      <Boite a={[2.0, 0.1, 0.5]} c="#d9a066" p={[0, 0.55, 0]} rad={0.03} /><Boite a={[2.0, 0.5, 0.08]} c="#d9a066" p={[0, 0.9, -0.25]} rad={0.03} />
      {[-0.8, 0.8].map((x, i) => <Boite key={i} a={[0.08, 0.55, 0.45]} c="#3d4352" p={[x, 0.27, 0]} rad={0.02} />)}
    </group>
    {Array.from({ length: 10 }).map((_, i) => <group key={i} position={[2.5 + (i % 5) * 0.35, 0, 0.8 + Math.floor(i / 5) * 0.4]}><Cyl r1={0.02} h={0.35} c="#4c9a5a" p={[0, 0.17, 0]} /><Boule rayon={0.1} c={['#e5383b', '#f4b400', '#f28482', '#8e5bd0'][i % 4]} p={[0, 0.38, 0]} seg={10} /></group>)}
    <Lampadaire p={[1.6, 0, -1.8]} nuit={p.nuit} />
  </Exterieur>
);
const Plage: React.FC<P> = (p) => (
  <Exterieur {...p} sol="#eed9a5">
    <mesh rotation={[-R / 2, 0, 0]} position={[0, 0.02, p.diorama ? -2.5 : -9]}><planeGeometry args={[p.diorama ? 9 : 80, p.diorama ? 2 : 12]} /><meshStandardMaterial color="#4f9bd1" /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[-R / 2, 0, 0]} position={[-3 + i * 2 + Math.sin(p.f / 15 + i) * 0.3, 0.03, p.diorama ? -1.6 : -3.2 - i * 0.6]}><planeGeometry args={[1.2, 0.06]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
    <group position={[-2.8, 0, -0.6]}>
      <Cyl r1={0.04} h={2.4} c="#f1efe8" p={[0, 1.2, 0]} r={[0, 0, 0.1]} />
      <mesh position={[0.12, 2.4, 0]} castShadow><coneGeometry args={[1.3, 0.5, 12]} /><meshStandardMaterial color="#e5383b" /></mesh>
      <Boite a={[1.0, 0.03, 1.8]} c="#2a9d8f" p={[0.6, 0.02, 0.5]} rad={0.01} />
    </group>
    <group position={[3.6, 0, -1.4]}>
      <Cyl r1={0.12} r2={0.09} h={3.2} c="#8a5a3b" p={[0.2, 1.6, 0]} r={[0, 0, -0.12]} />
      {[0, 1, 2, 3, 4, 5].map((i) => <Boite key={i} a={[1.4, 0.04, 0.4]} c="#4c9a5a" p={[0.4 + Math.cos(i) * 0.6, 3.2, Math.sin(i) * 0.6]} r={[0, i, -0.4]} rad={0.02} />)}
    </group>
  </Exterieur>
);
const Toits: React.FC<P> = (p) => (
  <Exterieur {...p} sol="#7d8ea3">
    {!p.diorama && <group position={[5, 0, -22]}>
      {[[0, 2, 3.0], [0, 6, 1.6], [0, 10, 0.7]].map(([x, y, r], i) => <mesh key={i} position={[x, y, 0]}><coneGeometry args={[r, 4.5, 4]} /><meshBasicMaterial color={p.nuit ? '#2f3460' : '#9fb8cc'} /></mesh>)}
    </group>}
    {[[-5.5, -4.5], [-1.5, -5.0], [2.5, -4.2], [6.5, -4.8]].map(([x, z], i) => (
      <group key={i} position={[x, 0, p.diorama ? -2.8 : z]}>
        <Boite a={[3.6, 2.2, 2.4]} c={p.nuit ? '#4a4f7a' : '#8a9bb0'} p={[0, 1.1, 0]} rad={0.04} />
        <mesh position={[0, 2.7, 0]} rotation={[0, R / 4, 0]} castShadow><coneGeometry args={[2.6, 1.2, 4]} /><meshStandardMaterial color="#5f6f84" /></mesh>
        <Boite a={[0.45, 1.0, 0.45]} c="#b5654a" p={[0.8, 3.2, 0]} rad={0.03} />
        {[-0.8, 0.8].map((xx, k) => <Boite key={k} a={[0.5, 0.6, 0.05]} c={p.nuit ? '#ffd76a' : '#bfe3f7'} p={[xx, 1.3, 1.22]} rad={0.02} e={p.nuit ? 0.8 : 0} ombre={false} />)}
      </group>
    ))}
    <Boite a={p.diorama ? [9, 0.15, 0.4] : [80, 0.15, 0.4]} c="#5f6f84" p={[0, 0.08, -1.2]} rad={0.03} />
  </Exterieur>
);
const PoleNord: React.FC<P> = (p) => (
  <Exterieur {...p} sol="#f7fbff">
    <group position={[-1.6, 0, -3.2]}>
      <Boite a={[4.2, 2.6, 2.4]} c="#b5654a" p={[0, 1.3, 0]} rad={0.06} />
      <mesh position={[0, 3.2, 0]} rotation={[0, R / 4, 0]} castShadow><coneGeometry args={[3.2, 1.4, 4]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <Boite a={[0.9, 1.6, 0.06]} c="#2a9d8f" p={[0, 0.8, 1.22]} rad={0.03} />
      {[-1.4, 1.4].map((x, i) => <Boite key={i} a={[0.7, 0.6, 0.06]} c="#ffd76a" p={[x, 1.5, 1.22]} rad={0.02} e={0.6} ombre={false} />)}
      <Texte texte={p.tableau || 'ATELIER DES LUTINS'} p={[0, 2.25, 1.23]} w={2.8} h={0.4} couleur="#ffffff" fond="#e5383b" />
    </group>
    <group position={[2.6, 0, -2.0]}>{[0, 1, 2, 3, 4].map((i) => <Cyl key={i} r1={0.1} h={0.45} c={i % 2 ? '#e5383b' : '#ffffff'} p={[0, 0.22 + i * 0.45, 0]} />)}<Boule rayon={0.16} c="#f4b400" p={[0, 2.4, 0]} e={0.5} /></group>
    {[[-4.2, -1.8], [4.2, -3.6], [3.8, -0.6]].map(([x, z], i) => <Arbre key={i} p={[x, 0, z]} f={p.f} s={1.0} sapin neige />)}
    {Array.from({ length: 30 }).map((_, i) => <mesh key={i} position={[-5 + ((i * 1.37) % 10), 6 - (((p.f * (0.02 + (i % 3) * 0.008)) + i * 0.37) % 1) * 6.5, -3 + ((i * 0.83) % 6)]}><sphereGeometry args={[0.05, 6, 6]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
  </Exterieur>
);
const Villa: React.FC<P> = (p) => (
  <Exterieur {...p} sol="#e9e2d2">
    <group position={[0, 0, -4]}>
      <Boite a={[7, 3.0, 2.6]} c="#f7f4ee" p={[0, 1.5, 0]} rad={0.06} />
      <Boite a={[4, 1.6, 2.4]} c="#f7f4ee" p={[-1.2, 3.8, 0]} rad={0.06} />
      <Boite a={[7.4, 0.15, 3.0]} c="#3d4352" p={[0, 3.05, 0]} rad={0.03} />
      {[-2.4, -0.8, 0.8].map((x, i) => <Boite key={i} a={[1.2, 1.8, 0.05]} c={p.nuit ? '#ffd76a' : '#bfe3f7'} p={[x, 1.4, 1.32]} rad={0.02} e={p.nuit ? 0.7 : 0} ombre={false} />)}
      <Boite a={[1.1, 2.2, 0.05]} c="#b67d48" p={[2.5, 1.1, 1.32]} rad={0.02} />
    </group>
    <Boite a={[5.0, 0.06, 1.8]} c="#4fb3e0" p={[-0.3, 0.04, -1.3]} rad={0.05} e={0.15} />
    {[0, 1, 2].map((i) => <mesh key={i} rotation={[-R / 2, 0, 0]} position={[-2 + i * 1.6 + Math.sin(p.f / 12 + i) * 0.2, 0.08, -1.3]}><planeGeometry args={[0.7, 0.05]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
    {[-4.2, 4.0].map((x, i) => <group key={i} position={[x, 0, -1.8]}><Cyl r1={0.12} r2={0.09} h={3.0} c="#8a5a3b" p={[0, 1.5, 0]} />{[0, 1, 2, 3, 4].map((k) => <Boite key={k} a={[1.3, 0.04, 0.35]} c="#4c9a5a" p={[Math.cos(k * 1.3) * 0.55, 3.0, Math.sin(k * 1.3) * 0.55]} r={[0, k * 1.3, -0.4]} rad={0.02} />)}</group>)}
  </Exterieur>
);
const Chantier: React.FC<P> = (p) => (
  <Exterieur {...p} sol="#b8a98f">
    <group position={[-3.6, 0, -4]}>
      <Boite a={[0.4, 8, 0.4]} c="#f4b400" p={[0, 4, 0]} rad={0.04} />
      <Boite a={[7, 0.35, 0.35]} c="#f4b400" p={[2.5, 8, 0]} rad={0.04} />
      <Cyl r1={0.02} h={3} c="#1d1b26" p={[4.5, 6.4, 0]} />
      <Boite a={[0.8, 0.6, 0.6]} c="#9aa6b8" p={[4.5, 4.7 + Math.sin(p.f / 20) * 0.3, 0]} rad={0.04} />
    </group>
    <group position={[2.6, 0, -3.4]}>
      <Boite a={[4, 3, 2]} c="#dcc9a6" p={[0, 1.5, 0]} rad={0.04} />
      {Array.from({ length: 12 }).map((_, i) => <Boite key={i} a={[0.9, 0.35, 0.05]} c="#c98b5a" p={[-1.5 + (i % 4) * 1.0, 0.4 + Math.floor(i / 4) * 0.9, 1.02]} rad={0.01} ombre={false} />)}
    </group>
    {[[1.6, 0.6], [2.4, 1.0], [-2.6, 1.2]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><mesh position={[0, 0.3, 0]} castShadow><coneGeometry args={[0.22, 0.6, 16]} /><meshStandardMaterial color="#ff8c1a" /></mesh><Boite a={[0.45, 0.05, 0.45]} c="#ff8c1a" p={[0, 0.02, 0]} rad={0.01} /></group>)}
  </Exterieur>
);

export const DECORS3D: Record<string, React.FC<P>> = {
  appartement: Appartement, chambre: Chambre, cuisine: Cuisine, bureau: Bureau, open_space: OpenSpace, reunion: Reunion,
  formation: Formation, magasin: Magasin, restaurant: Restaurant, cafe: (p) => <Restaurant {...p} cafe />,
  banque: Banque, agence: (p) => <Banque {...p} agence />, hopital: Hopital, salle_sport: SalleSport, serveurs: Serveurs,
  usine: Usine, metro: Metro, aeroport: Aeroport, rue: Rue, tabac: (p) => <Rue {...p} tabac />, parc: Parc, plage: Plage,
  toits: Toits, pole_nord: PoleNord, villa: Villa, chantier: Chantier,
};

export const EXTERIEURS3D = new Set(['rue', 'tabac', 'parc', 'plage', 'toits', 'pole_nord', 'villa', 'chantier']);

// couleur du ciel / du fond derrière la scène
export const fondDecor = (nom: string, nuit: boolean | undefined, diorama: boolean) => {
  if (diorama) return nuit ? 'linear-gradient(160deg, #2b2f5c 0%, #4b3f72 55%, #1b1e3d 100%)' : 'linear-gradient(160deg, #ff9a9e 0%, #fad0c4 45%, #a18cd1 100%)';
  if (!EXTERIEURS3D.has(nom)) return nuit ? '#2b2f45' : '#f6e3c8';
  if (nom === 'pole_nord') return nuit ? 'linear-gradient(#0e1330, #2a3870)' : 'linear-gradient(#a9d2f0, #e4f2fb)';
  if (nom === 'plage') return 'linear-gradient(#5fb3e8, #cdeefa)';
  return nuit ? 'linear-gradient(#141733, #2b2f5c)' : 'linear-gradient(#7fc1ef, #d4ecf9)';
};

export const Decor3D: React.FC<P & { nom: string }> = ({ nom, ...p }) => {
  const D = DECORS3D[nom] ?? Appartement;
  return <D {...p} />;
};
