import React from 'react';
import {C} from '../style';

/**
 * Bibliothèque d'icônes néon (line art, contour fin, coins arrondis, remplissage très léger, halo de la couleur du trait).
 * Convention : dessinées avec le bas à y=0 et centrées sur x=0 (pour <AuSol>), en unités « px 1080 ».
 * `trace` 0→1 : le tracé se dessine.
 */
export type IconeProps = {couleur?: string; trace?: number; epaisseur?: number; remplissage?: number};

export const halo = (c: string, fort = 1) => ({
  filter: `drop-shadow(0 0 ${5 * fort}px ${c}) drop-shadow(0 0 ${16 * fort}px ${c}88)`,
});

/** Trait néon générique (path) qui se dessine */
export const Trait: React.FC<{
  d: string;
  couleur: string;
  trace?: number;
  ep?: number;
  fill?: number;
  opacity?: number;
}> = ({d, couleur, trace = 1, ep = 5, fill = 0, opacity = 1}) => (
  <g opacity={opacity}>
    {fill > 0 && <path d={d} fill={couleur} fillOpacity={fill * trace} stroke="none" />}
    <path
      d={d}
      fill="none"
      stroke={couleur}
      strokeWidth={ep}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - trace}
    />
  </g>
);

const N: React.FC<{couleur: string; children: React.ReactNode; fort?: number}> = ({couleur, children, fort}) => (
  <g style={halo(couleur, fort)}>{children}</g>
);

// ——— Chaîne et cadenas ———————————————————————————————————————————
/** Un maillon centré sur (0,0), orienté selon `angle` (deg). `plat` = vu de profil (trait). */
export const Maillon: React.FC<{x: number; y: number; angle: number; plat?: boolean; couleur: string; opacity?: number; l?: number}> = ({
  x,
  y,
  angle,
  plat,
  couleur,
  opacity = 1,
  l = 40,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`} opacity={opacity}>
    {plat ? (
      <rect x={-l / 2} y={-4} width={l} height={8} rx={4} fill="none" stroke={couleur} strokeWidth={5} />
    ) : (
      <rect x={-l / 2} y={-l * 0.3} width={l} height={l * 0.6} rx={l * 0.3} fill={couleur} fillOpacity={0.1} stroke={couleur} strokeWidth={5} />
    )}
  </g>
);

/** Chaîne le long d'une liste de points (polyligne). `trace` = proportion de maillons visibles. */
export const Chaine: React.FC<{
  points: [number, number][];
  couleur?: string;
  trace?: number;
  pas?: number;
  l?: number;
  decal?: (i: number, n: number) => {dx: number; dy: number; da: number; o?: number};
}> = ({points, couleur = C.rouge, trace = 1, pas = 30, l = 40, decal}) => {
  // échantillonne la polyligne à pas constant
  const maillons: {x: number; y: number; a: number}[] = [];
  let reste = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    let d = reste;
    while (d <= len) {
      const t = d / len;
      maillons.push({x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t, a});
      d += pas;
    }
    reste = d - len;
  }
  const n = maillons.length;
  const vis = trace * n;
  return (
    <N couleur={couleur}>
      {maillons.map((m, i) => {
        if (i >= vis) return null;
        const o = Math.min(1, vis - i);
        const dd = decal ? decal(i, n) : {dx: 0, dy: 0, da: 0, o: 1};
        return (
          <Maillon
            key={i}
            x={m.x + dd.dx}
            y={m.y + dd.dy}
            angle={m.a + dd.da}
            plat={i % 2 === 1}
            couleur={couleur}
            opacity={o * (dd.o ?? 1)}
            l={l}
          />
        );
      })}
    </N>
  );
};

export const Cadenas: React.FC<IconeProps & {ouvert?: number}> = ({couleur = C.rouge, trace = 1, ouvert = 0}) => (
  <N couleur={couleur}>
    <Trait d={`M -26 ${-62 - ouvert * 18} L -26 ${-92 - ouvert * 18} A 26 26 0 0 1 26 ${-92 - ouvert * 18} L 26 ${-74 - ouvert * 18}`} couleur={couleur} trace={trace} />
    <Trait d="M -40 -62 L 40 -62 Q 46 -62 46 -56 L 46 -6 Q 46 0 40 0 L -40 0 Q -46 0 -46 -6 L -46 -56 Q -46 -62 -40 -62 Z" couleur={couleur} trace={trace} fill={0.12} />
    <Trait d="M 0 -40 L 0 -24" couleur={couleur} trace={trace} ep={6} />
  </N>
);

// ——— Croix ———————————————————————————————————————————————————————
export const Croix: React.FC<IconeProps & {h?: number}> = ({couleur = C.or, trace = 1, h = 380}) => {
  const w = h * 0.075; // demi-largeur du montant
  const bras = h * 0.33;
  const yb = -h * 0.7; // hauteur de la traverse
  const d = `M ${-w} 0 L ${-w} ${yb + w} L ${-bras} ${yb + w} L ${-bras} ${yb - w} L ${-w} ${yb - w} L ${-w} ${-h} L ${w} ${-h} L ${w} ${yb - w} L ${bras} ${yb - w} L ${bras} ${yb + w} L ${w} ${yb + w} L ${w} 0 Z`;
  return (
    <N couleur={couleur} fort={1.3}>
      <Trait d={d} couleur={couleur} trace={trace} fill={0.12} ep={6} />
    </N>
  );
};

// ——— Cœur (et cœur brisé) ————————————————————————————————————————
const COEUR_G = 'M 0 -150 C 0 -185 -45 -200 -72 -195 C -112 -188 -124 -150 -112 -118 C -97 -78 -42 -38 0 0';
const COEUR_D = 'M 0 -150 C 0 -185 45 -200 72 -195 C 112 -188 124 -150 112 -118 C 97 -78 42 -38 0 0';
const FISSURE = 'M 0 -150 L -14 -120 L 12 -92 L -10 -62 L 10 -34 L 0 0';
const FISSURE_INV = 'L 10 -34 L -10 -62 L 12 -92 L -14 -120 L 0 -150';

export const Coeur: React.FC<IconeProps & {fissure?: number; ecart?: number; serre?: number}> = ({
  couleur = C.rouge,
  trace = 1,
  fissure = 0,
  ecart = 0,
  serre = 0,
}) => {
  const s = 1 - 0.1 * serre;
  if (ecart > 0) {
    return (
      <N couleur={couleur}>
        <g transform={`scale(${s}) translate(${-ecart} ${ecart * 0.3}) rotate(${-ecart * 0.25} 0 0)`}>
          <Trait d={`${COEUR_G} ${FISSURE_INV}`} couleur={couleur} trace={trace} fill={0.12} />
        </g>
        <g transform={`scale(${s}) translate(${ecart} ${ecart * 0.3}) rotate(${ecart * 0.25} 0 0)`}>
          <Trait d={`${COEUR_D} ${FISSURE_INV}`} couleur={couleur} trace={trace} fill={0.12} />
        </g>
      </N>
    );
  }
  return (
    <N couleur={couleur}>
      <g transform={`translate(0 -100) scale(${s}) translate(0 100)`}>
        <Trait d={`${COEUR_G} ${COEUR_D}`} couleur={couleur} trace={trace} fill={0.12} />
        {fissure > 0 && <Trait d={FISSURE} couleur={couleur} trace={fissure} ep={5} />}
      </g>
    </N>
  );
};

// ——— Colombe ————————————————————————————————————————————————————
export const Colombe: React.FC<IconeProps & {aile?: number}> = ({couleur = C.blanc, trace = 1, aile = 0}) => (
  <N couleur={couleur}>
    <Trait
      d="M -90 -40 C -60 -60 -20 -60 10 -50 C 30 -44 46 -50 58 -62 C 66 -70 80 -70 86 -62 L 100 -58 L 86 -52 C 84 -36 70 -22 50 -16 C 20 -8 -20 -14 -50 -26 L -110 -20 L -90 -40 Z"
      couleur={couleur}
      trace={trace}
      fill={0.1}
    />
    <g transform={`rotate(${-aile * 25} 0 -50)`}>
      <Trait d="M -10 -52 C -20 -110 -60 -150 -110 -160 C -90 -120 -60 -80 -40 -56" couleur={couleur} trace={trace} fill={0.08} />
    </g>
  </N>
);

// ——— Bible ouverte ———————————————————————————————————————————————
export const Bible: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur}>
    <Trait d="M 0 -20 C -40 -44 -90 -46 -130 -30 L -130 -130 C -90 -146 -40 -144 0 -120 Z" couleur={couleur} trace={trace} fill={0.1} />
    <Trait d="M 0 -20 C 40 -44 90 -46 130 -30 L 130 -130 C 90 -146 40 -144 0 -120 Z" couleur={couleur} trace={trace} fill={0.1} />
    <Trait d="M -140 -18 L -140 -6 C -90 -22 -40 -20 0 -2 C 40 -20 90 -22 140 -6 L 140 -18" couleur={couleur} trace={trace} ep={4} />
    {[-104, -84, -64].map((y, i) => (
      <React.Fragment key={i}>
        <Trait d={`M -108 ${y + 8} C -80 ${y - 2} -40 ${y - 2} -22 ${y + 6}`} couleur={couleur} trace={trace} ep={3} opacity={0.7} />
        <Trait d={`M 22 ${y + 6} C 40 ${y - 2} 80 ${y - 2} 108 ${y + 8}`} couleur={couleur} trace={trace} ep={3} opacity={0.7} />
      </React.Fragment>
    ))}
  </N>
);

// ——— Mains jointes ———————————————————————————————————————————————
export const MainsJointes: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur}>
    <Trait d="M -4 -190 C -18 -186 -30 -160 -38 -120 C -46 -86 -58 -60 -70 -40 L -46 0 L -4 -30 Z" couleur={couleur} trace={trace} fill={0.1} />
    <Trait d="M 4 -190 C 18 -186 30 -160 38 -120 C 46 -86 58 -60 70 -40 L 46 0 L 4 -30 Z" couleur={couleur} trace={trace} fill={0.1} />
  </N>
);

// ——— Couronne d'épines ———————————————————————————————————————————
export const CouronneEpines: React.FC<IconeProps> = ({couleur = C.rouge, trace = 1}) => {
  const epines = Array.from({length: 14}, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const x = Math.cos(a) * 92;
    const y = -40 + Math.sin(a) * 30;
    const dx = Math.cos(a + 0.6) * 26;
    const dy = Math.sin(a + 0.6) * 18 - 8;
    return `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
  }).join(' ');
  return (
    <N couleur={couleur}>
      <Trait d="M -92 -40 A 92 30 0 1 0 92 -40 A 92 30 0 1 0 -92 -40" couleur={couleur} trace={trace} />
      <Trait d="M -84 -34 C -40 -6 40 -60 84 -46 M -84 -48 C -40 -76 40 -16 84 -32" couleur={couleur} trace={trace} ep={3} />
      <Trait d={epines} couleur={couleur} trace={trace} ep={3} />
    </N>
  );
};

// ——— Rayon de lumière (coordonnées absolues) ————————————————————
export const Rayon: React.FC<{x: number; yHaut?: number; yBas: number; largeurHaut?: number; largeurBas?: number; intensite: number; couleur?: string; id: string}> = ({
  x,
  yHaut = -50,
  yBas,
  largeurHaut = 70,
  largeurBas = 380,
  intensite,
  couleur = C.or,
  id,
}) => {
  if (intensite <= 0) return null;
  // le rayon descend : la partie basse apparaît avec l'intensité
  const bas = yHaut + (yBas - yHaut) * Math.min(1, intensite * 1.4);
  const lb = largeurHaut + (largeurBas - largeurHaut) * ((bas - yHaut) / (yBas - yHaut));
  return (
    <g opacity={Math.min(1, intensite)}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={yHaut} x2="0" y2={bas}>
          <stop offset="0" stopColor={couleur} stopOpacity="0.38" />
          <stop offset="0.7" stopColor={couleur} stopOpacity="0.14" />
          <stop offset="1" stopColor={couleur} stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <polygon
        points={`${x - largeurHaut / 2},${yHaut} ${x + largeurHaut / 2},${yHaut} ${x + lb / 2},${bas} ${x - lb / 2},${bas}`}
        fill={`url(#${id})`}
        style={{filter: 'blur(14px)'}}
      />
      {/* tache de lumière au sol */}
      {bas >= yBas - 1 && <ellipse cx={x} cy={yBas} rx={largeurBas * 0.55} ry={26} fill={couleur} opacity={0.16} style={{filter: 'blur(12px)'}} />}
    </g>
  );
};

// ——— Sac de grain (Joseph) ———————————————————————————————————————
export const SacGrain: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur}>
    <Trait d="M -40 -150 C -30 -138 30 -138 40 -150 L 30 -128 C 80 -100 96 -40 80 -10 Q 74 0 60 0 L -60 0 Q -74 0 -80 -10 C -96 -40 -80 -100 -30 -128 Z" couleur={couleur} trace={trace} fill={0.12} />
    <Trait d="M -34 -126 C -12 -118 12 -118 34 -126" couleur={couleur} trace={trace} ep={4} />
    {/* épi de blé */}
    <Trait d="M 0 -30 L 0 -96" couleur={couleur} trace={trace} ep={3} />
    {[-86, -72, -58].map((y, i) => (
      <Trait key={i} d={`M 0 ${y} C -12 ${y - 4} -16 ${y - 12} -14 ${y - 18} M 0 ${y} C 12 ${y - 4} 16 ${y - 12} 14 ${y - 18}`} couleur={couleur} trace={trace} ep={3} />
    ))}
  </N>
);

// ——— Puits ——————————————————————————————————————————————————————
export const Puits: React.FC<IconeProps> = ({couleur = C.blanc, trace = 1}) => (
  <N couleur={couleur} fort={0.7}>
    <Trait d="M -90 -110 A 90 22 0 1 0 90 -110 A 90 22 0 1 0 -90 -110" couleur={couleur} trace={trace} fill={0.06} />
    <Trait d="M -90 -110 L -90 -10 A 90 22 0 0 0 90 -10 L 90 -110" couleur={couleur} trace={trace} />
    <Trait d="M -90 -70 A 90 22 0 0 0 90 -70 M -40 -88 L -40 -50 M 30 -90 L 30 -52 M -60 -46 L -60 -14 M 10 -42 L 10 -10 M 64 -50 L 64 -16" couleur={couleur} trace={trace} ep={3} opacity={0.6} />
    <Trait d="M -78 -116 L -78 -250 M 78 -116 L 78 -250 M -110 -240 L 0 -300 L 110 -240" couleur={couleur} trace={trace} />
    <Trait d="M -78 -220 L 78 -220 M 0 -220 L 0 -170" couleur={couleur} trace={trace} ep={3} />
    <Trait d="M -16 -170 L 16 -170 L 12 -140 L -12 -140 Z" couleur={couleur} trace={trace} ep={4} />
  </N>
);

// ——— Poids (fardeau sur le dos) —————————————————————————————————
export const Poids: React.FC<IconeProps> = ({couleur = C.rouge, trace = 1}) => (
  <N couleur={couleur}>
    <Trait d="M -50 0 L 50 0 Q 60 0 58 -10 L 44 -88 Q 42 -96 34 -96 L -34 -96 Q -42 -96 -44 -88 L -58 -10 Q -60 0 -50 0 Z" couleur={couleur} trace={trace} fill={0.14} />
    <Trait d="M -22 -96 L -22 -112 A 22 22 0 0 1 22 -112 L 22 -96" couleur={couleur} trace={trace} />
  </N>
);

// ——— Partage (deux flèches qui se répondent) —————————————————
export const Partage: React.FC<IconeProps> = ({couleur = C.blanc, trace = 1}) => (
  <N couleur={couleur}>
    <Trait d="M -60 -40 C -30 -100 30 -100 60 -40 M 60 -40 L 40 -50 M 60 -40 L 66 -62" couleur={couleur} trace={trace} />
  </N>
);

// ——— Porte (cadre néon, battant qui se ferme ; lumière or derrière quand elle est ouverte) ————
export const Porte: React.FC<IconeProps & {ouvert?: number; lumiere?: string}> = ({couleur = C.blanc, trace = 1, ouvert = 0, lumiere = C.or}) => {
  const L = 190;
  const H = 360;
  const w = L * (1 - 0.8 * ouvert); // largeur apparente du battant (charnière à gauche)
  const k = 26 * ouvert; // perspective : le bord libre se rapproche
  return (
    <>
      {ouvert > 0.02 && (
        <>
          <rect x={-L / 2 + 6} y={-H + 6} width={L - 12} height={H - 6} fill={lumiere} opacity={0.22 * ouvert} />
          <rect x={-L / 2} y={-H} width={L} height={H} fill={lumiere} opacity={0.18 * ouvert} style={{filter: 'blur(28px)'}} />
        </>
      )}
      <N couleur={couleur}>
        <Trait d={`M ${-L / 2 - 16} 0 L ${-L / 2 - 16} ${-H - 16} L ${L / 2 + 16} ${-H - 16} L ${L / 2 + 16} 0`} couleur={couleur} trace={trace} ep={6} />
        <Trait
          d={`M ${-L / 2} 0 L ${-L / 2} ${-H} L ${-L / 2 + w} ${-H + k} L ${-L / 2 + w} ${-k * 0.4} Z`}
          couleur={couleur}
          trace={trace}
          fill={0.1}
          ep={5}
        />
        <circle cx={-L / 2 + w - 22 * (1 - 0.7 * ouvert)} cy={-H / 2} r={6} fill={couleur} opacity={trace} />
      </N>
    </>
  );
};

// ——— Tables de la loi (deux tablettes, dix lignes) ——————————————————
export const Tablettes: React.FC<IconeProps & {lignes?: number}> = ({couleur = C.blanc, trace = 1, lignes = 1}) => {
  const tab = (x: number) =>
    `M ${x - 70} 0 L ${x - 70} -190 C ${x - 70} -250 ${x + 70} -250 ${x + 70} -190 L ${x + 70} 0 Z`;
  return (
    <N couleur={couleur} fort={0.8}>
      <Trait d={tab(-76)} couleur={couleur} trace={trace} fill={0.1} />
      <Trait d={tab(76)} couleur={couleur} trace={trace} fill={0.1} />
      {Array.from({length: 10}, (_, i) => {
        const x = i < 5 ? -76 : 76;
        const y = -176 + (i % 5) * 34;
        return <Trait key={i} d={`M ${x - 42} ${y} L ${x + 42} ${y}`} couleur={couleur} trace={Math.max(0, Math.min(1, lignes * 10 - i))} ep={4} opacity={0.75} />;
      })}
    </N>
  );
};

// ——— Nuage de pensée ——————————————————————————————————————————————
export const NuagePensee: React.FC<IconeProps> = ({couleur = C.rouge, trace = 1}) => (
  <N couleur={couleur}>
    <Trait
      d="M -70 -60 C -100 -60 -104 -100 -80 -112 C -86 -146 -44 -160 -24 -140 C -12 -172 40 -170 46 -138 C 76 -150 104 -120 86 -96 C 110 -84 100 -50 70 -54 C 56 -34 20 -36 6 -50 C -14 -32 -56 -36 -70 -60 Z"
      couleur={couleur}
      trace={trace}
      fill={0.12}
    />
    <circle cx={-34} cy={-16} r={11} fill={couleur} fillOpacity={0.12} stroke={couleur} strokeWidth={4} opacity={trace} />
    <circle cx={-52} cy={14} r={6} fill={couleur} fillOpacity={0.12} stroke={couleur} strokeWidth={3.5} opacity={trace} />
  </N>
);

// ——— Point d'interrogation ————————————————————————————————————————
export const Interrogation: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur} fort={1.2}>
    <Trait d="M -62 -250 C -62 -310 62 -318 62 -248 C 62 -196 0 -192 0 -130 L 0 -96" couleur={couleur} trace={trace} ep={14} />
    <circle cx={0} cy={-38} r={13} fill={couleur} opacity={Math.max(0, trace * 2 - 1)} />
  </N>
);

// ——— Trait de commandement (petit trait vertical, pour compter) ———————
export const TraitLoi: React.FC<{x: number; y: number; couleur: string; o?: number; h?: number}> = ({x, y, couleur, o = 1, h = 64}) => (
  <g opacity={o} style={halo(couleur, 0.8)}>
    <line x1={x} y1={y} x2={x} y2={y - h} stroke={couleur} strokeWidth={9} strokeLinecap="round" />
  </g>
);

// ——— Facture (ticket à bord dentelé) ———————————————————————————————
export const Facture: React.FC<IconeProps> = ({couleur = C.rouge, trace = 1}) => (
  <N couleur={couleur} fort={0.9}>
    <Trait
      d="M -45 -120 L 45 -120 L 45 -8 L 36 0 L 27 -8 L 18 0 L 9 -8 L 0 0 L -9 -8 L -18 0 L -27 -8 L -36 0 L -45 -8 Z"
      couleur={couleur}
      trace={trace}
      fill={0.13}
      ep={5}
    />
    <Trait d="M -28 -98 L 28 -98 M -28 -80 L 18 -80 M -28 -62 L 28 -62" couleur={couleur} trace={trace} ep={3.5} opacity={0.75} />
    <Trait d="M 4 -34 L 28 -34" couleur={couleur} trace={trace} ep={6} />
  </N>
);

// ——— Coche (validation) ————————————————————————————————————————————
export const Coche: React.FC<IconeProps> = ({couleur = C.vert, trace = 1}) => (
  <N couleur={couleur} fort={1.1}>
    <Trait d="M -70 -80 L -22 -32 L 76 -140" couleur={couleur} trace={trace} ep={14} />
  </N>
);

// ——— Panier (anse + corbeille) ————————————————————————————————————
export const Panier: React.FC<IconeProps> = ({couleur = C.blanc, trace = 1}) => (
  <N couleur={couleur} fort={0.7}>
    <Trait d="M -30 -46 A 30 30 0 0 1 30 -46" couleur={couleur} trace={trace} ep={5} />
    <Trait d="M -46 -46 L 46 -46 L 34 0 L -34 0 Z" couleur={couleur} trace={trace} fill={0.1} ep={5} />
    <Trait d="M -16 -38 L -12 -8 M 0 -38 L 0 -8 M 16 -38 L 12 -8" couleur={couleur} trace={trace} ep={3} opacity={0.7} />
  </N>
);

// ——— Petite boutique (auvent, vitrine, comptoir, panier en enseigne) ——————
export const Boutique: React.FC<IconeProps> = ({couleur = C.blanc, trace = 1}) => (
  <>
    <N couleur={couleur} fort={0.7}>
      <Trait d="M -150 -205 L -150 0 M 150 -205 L 150 0" couleur={couleur} trace={trace} ep={5} />
      <Trait d="M -172 -300 L 172 -300 L 182 -232 L -182 -232 Z" couleur={couleur} trace={trace} fill={0.08} ep={5} />
      <Trait
        d="M -182 -232 Q -159 -200 -136 -232 Q -113 -200 -91 -232 Q -68 -200 -45 -232 Q -22 -200 0 -232 Q 22 -200 45 -232 Q 68 -200 91 -232 Q 113 -200 136 -232 Q 159 -200 182 -232"
        couleur={couleur}
        trace={trace}
        ep={4}
      />
      <Trait d="M -150 -96 L 150 -96 M -150 -96 L -150 -70 L 150 -70 L 150 -96" couleur={couleur} trace={trace} ep={4} opacity={0.85} />
      <Trait d="M -120 -150 L 120 -150" couleur={couleur} trace={trace} ep={3} opacity={0.5} />
    </N>
    <g transform="translate(0 -250) scale(0.55)" opacity={0.9}>
      <Panier couleur={couleur} trace={trace} />
    </g>
  </>
);

// ——— Pain et bouteille d'eau ————————————————————————————————————————
export const Pain: React.FC<IconeProps> = ({couleur = C.blanc, trace = 1}) => (
  <N couleur={couleur} fort={0.7}>
    <Trait d="M -46 0 C -58 -30 -30 -46 0 -46 C 30 -46 58 -30 46 0 Z" couleur={couleur} trace={trace} fill={0.12} ep={4.5} />
    <Trait d="M -22 -34 L -12 -14 M 0 -38 L 10 -18 M 22 -34 L 30 -16" couleur={couleur} trace={trace} ep={3.5} opacity={0.75} />
  </N>
);

export const Bouteille: React.FC<IconeProps> = ({couleur = C.blanc, trace = 1}) => (
  <N couleur={couleur} fort={0.7}>
    <Trait d="M -16 0 L -16 -72 C -16 -86 -7 -90 -7 -102 L -7 -114 L 7 -114 L 7 -102 C 7 -90 16 -86 16 -72 L 16 0 Z" couleur={couleur} trace={trace} fill={0.1} ep={4.5} />
    <Trait d="M -16 -44 C -8 -50 8 -38 16 -44" couleur={couleur} trace={trace} ep={3} opacity={0.7} />
  </N>
);

// ——— Agneau (l'Agneau de Dieu) ——————————————————————————————————————
export const Agneau: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur} fort={1.1}>
    <Trait d="M -40 -46 L -40 0 M -18 -44 L -18 0 M 16 -44 L 16 0 M 38 -46 L 38 0" couleur={couleur} trace={trace} ep={5} />
    <Trait
      d="M -60 -50 C -82 -55 -82 -86 -62 -90 C -62 -114 -34 -120 -22 -104 C -12 -122 14 -122 22 -104 C 36 -118 62 -106 56 -86 C 74 -78 68 -50 50 -50 C 40 -36 -50 -36 -60 -50 Z"
      couleur={couleur}
      trace={trace}
      fill={0.13}
      ep={5}
    />
    <Trait d="M 52 -92 C 62 -110 90 -108 96 -90 C 101 -76 89 -64 75 -66 C 62 -68 54 -78 52 -92 Z" couleur={couleur} trace={trace} fill={0.13} ep={5} />
    <Trait d="M 62 -100 C 52 -104 46 -112 44 -120" couleur={couleur} trace={trace} ep={4} />
  </N>
);

// ——— Jauge verticale (niveau en px) ——————————————————————————————————
export const Jauge: React.FC<{couleur: string; niveau: number; hMax: number; trace?: number; l?: number}> = ({couleur, niveau, hMax, trace = 1, l = 72}) => (
  <N couleur={couleur} fort={0.9}>
    <Trait d={`M ${-l / 2} 0 L ${-l / 2} ${-hMax + 16} Q ${-l / 2} ${-hMax} ${-l / 2 + 16} ${-hMax} L ${l / 2 - 16} ${-hMax} Q ${l / 2} ${-hMax} ${l / 2} ${-hMax + 16} L ${l / 2} 0 Z`} couleur={couleur} trace={trace} ep={4} opacity={0.55} />
    {niveau > 1 && (
      <>
        <rect x={-l / 2 + 9} y={-niveau} width={l - 18} height={Math.max(0, niveau - 8)} rx={8} fill={couleur} opacity={0.32} />
        <line x1={-l / 2 + 9} x2={l / 2 - 9} y1={-niveau} y2={-niveau} stroke={couleur} strokeWidth={6} strokeLinecap="round" />
      </>
    )}
  </N>
);

// ——— Cocarde (insigne du président), centrée sur (0,0) ——————————————————
export const Cocarde: React.FC<IconeProps> = ({couleur = C.bleu, trace = 1}) => (
  <N couleur={couleur} fort={0.9}>
    <Trait d="M -8 10 L -16 44 L -6 38 L 0 48 M 8 10 L 16 44 L 6 38 L 0 48" couleur={couleur} trace={trace} ep={4} />
    <circle r={20} fill={couleur} fillOpacity={0.25 * trace} stroke={couleur} strokeWidth={5} opacity={trace} />
    <circle r={8} fill={couleur} opacity={0.8 * trace} />
  </N>
);

// ——— Tombeau (sépulcre blanchi) : propre dehors, fissures rouges qui apparaissent dedans ————
export const Tombeau: React.FC<IconeProps & {fissures?: number; rouge?: string}> = ({couleur = C.blanc, trace = 1, fissures = 0, rouge = C.rouge}) => (
  <>
    <N couleur={couleur} fort={0.8}>
      <Trait d="M -170 0 L -170 -170 C -170 -280 170 -280 170 -170 L 170 0 Z" couleur={couleur} trace={trace} fill={0.08} ep={5} />
      <Trait d="M -96 0 L -96 -120 C -96 -176 96 -176 96 -120 L 96 0" couleur={couleur} trace={trace} ep={4} opacity={0.8} />
      <Trait d="M -200 0 L 200 0" couleur={couleur} trace={trace} ep={4} opacity={0.6} />
    </N>
    {fissures > 0 && (
      <N couleur={rouge}>
        <Trait d="M -40 -150 L -22 -118 L -48 -86 L -26 -54 L -40 -16" couleur={rouge} trace={fissures} ep={4} />
        <Trait d="M 34 -136 L 18 -104 L 44 -76 L 22 -40 L 36 -10" couleur={rouge} trace={fissures} ep={4} />
        <Trait d="M -22 -118 L 4 -100 M 18 -104 L -2 -88 M -26 -54 L -2 -60" couleur={rouge} trace={fissures} ep={3} opacity={0.8} />
      </N>
    )}
  </>
);

// ——— Armoire (porte qui s'entrouvre sur une lueur) ————————————————————
export const Armoire: React.FC<IconeProps & {ouvert?: number; lueur?: string}> = ({couleur = C.blanc, trace = 1, ouvert = 0, lueur = C.rouge}) => {
  const L = 200;
  const H = 330;
  const w = (L / 2) * (1 - 0.75 * ouvert); // battant droit qui pivote
  return (
    <>
      {ouvert > 0.02 && (
        <>
          <rect x={4} y={-H + 12} width={L / 2 - 12} height={H - 24} fill={lueur} opacity={0.3 * ouvert} />
          <rect x={0} y={-H} width={L / 2} height={H} fill={lueur} opacity={0.25 * ouvert} style={{filter: 'blur(26px)'}} />
        </>
      )}
      <N couleur={couleur} fort={0.8}>
        <Trait d={`M ${-L / 2} 0 L ${-L / 2} ${-H} L ${L / 2} ${-H} L ${L / 2} 0 Z`} couleur={couleur} trace={trace} fill={0.06} ep={5} />
        <Trait d={`M ${-L / 2 - 10} ${-H - 8} L ${L / 2 + 10} ${-H - 8}`} couleur={couleur} trace={trace} ep={5} />
        <Trait d={`M 0 ${-H + 6} L 0 -6`} couleur={couleur} trace={trace} ep={4} />
        <circle cx={-14} cy={-H / 2} r={5} fill={couleur} opacity={trace} />
        {/* battant droit */}
        <Trait d={`M 0 ${-H + 6} L ${w} ${-H + 6 + 18 * ouvert} L ${w} ${-6 - 10 * ouvert} L 0 -6`} couleur={couleur} trace={trace} fill={0.08} ep={4} />
        <circle cx={w - 14 * (1 - 0.6 * ouvert)} cy={-H / 2} r={5} fill={couleur} opacity={trace} />
      </N>
    </>
  );
};

// ——— Serpent au sol (petit, ondulé), tête à droite ——————————————————————
export const SerpentSol: React.FC<IconeProps & {phase?: number}> = ({couleur = C.rouge, trace = 1, phase = 0}) => {
  const pts = Array.from({length: 13}, (_, i) => {
    const x = -90 + i * 13;
    const y = -10 - Math.sin(i * 0.9 + phase) * 9 * (0.4 + i / 13);
    return `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  return (
    <N couleur={couleur} fort={0.9}>
      <Trait d={pts} couleur={couleur} trace={trace} ep={7} />
      <ellipse cx={82} cy={-14} rx={13} ry={9} fill={couleur} fillOpacity={0.2} stroke={couleur} strokeWidth={4} opacity={trace} />
    </N>
  );
};

// ——— Serpent d'airain : mât (perche + traverse) avec un serpent enroulé ————————
export const MatSerpent: React.FC<IconeProps & {h?: number}> = ({couleur = C.or, trace = 1, h = 470}) => {
  const spire = Array.from({length: 60}, (_, i) => {
    const u = i / 59;
    const y = -h * 0.2 - u * h * 0.58;
    const x = Math.sin(u * Math.PI * 7) * (26 + 6 * Math.sin(u * 3));
    return `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  const yT = -h * 0.82;
  return (
    <N couleur={couleur} fort={1.2}>
      <Trait d={`M 0 0 L 0 ${-h}`} couleur={couleur} trace={trace} ep={7} />
      <Trait d={`M -70 ${-h + 40} L 70 ${-h + 40}`} couleur={couleur} trace={trace} ep={7} />
      <Trait d={spire} couleur={couleur} trace={trace} ep={6} />
      {/* tête posée sur la traverse */}
      <Trait d={`M 0 ${yT} C 30 ${yT - 30} 54 ${-h + 70} 46 ${-h + 52}`} couleur={couleur} trace={trace} ep={6} />
      <ellipse cx={50} cy={-h + 50} rx={14} ry={9} fill={couleur} fillOpacity={0.2} stroke={couleur} strokeWidth={4} opacity={trace} />
    </N>
  );
};

// ——— Goutte (très stylisée), bas à y=0 ——————————————————————————————
export const Goutte: React.FC<IconeProps> = ({couleur = C.rouge, trace = 1}) => (
  <N couleur={couleur}>
    <Trait d="M 0 -70 C 10 -50 26 -34 26 -18 C 26 -6 14 2 0 2 C -14 2 -26 -6 -26 -18 C -26 -34 -10 -50 0 -70 Z" couleur={couleur} trace={trace} fill={0.14} ep={5} />
  </N>
);

// ——— Pièce or marquée d'une croix, centrée sur (0,0) ———————————————————
export const Piece: React.FC<IconeProps & {r?: number}> = ({couleur = C.or, trace = 1, r = 70}) => (
  <N couleur={couleur} fort={1.1}>
    <Trait d={`M ${-r} 0 A ${r} ${r} 0 1 0 ${r} 0 A ${r} ${r} 0 1 0 ${-r} 0`} couleur={couleur} trace={trace} fill={0.13} ep={6} />
    <Trait d={`M ${-r * 0.82} 0 A ${r * 0.82} ${r * 0.82} 0 1 0 ${r * 0.82} 0 A ${r * 0.82} ${r * 0.82} 0 1 0 ${-r * 0.82} 0`} couleur={couleur} trace={trace} ep={3} opacity={0.6} />
    <Trait d={`M 0 ${-r * 0.52} L 0 ${r * 0.52} M ${-r * 0.32} ${-r * 0.16} L ${r * 0.32} ${-r * 0.16}`} couleur={couleur} trace={trace} ep={8} />
  </N>
);

// ——— Petite église (toit, clocher, croix, porte) ——————————————————————
export const Eglise: React.FC<IconeProps> = ({couleur = C.blanc, trace = 1}) => (
  <N couleur={couleur} fort={0.8}>
    <Trait d="M -80 0 L -80 -110 L 0 -170 L 80 -110 L 80 0 Z" couleur={couleur} trace={trace} fill={0.08} ep={5} />
    <Trait d="M -22 0 L -22 -50 A 22 22 0 0 1 22 -50 L 22 0" couleur={couleur} trace={trace} ep={4} />
    <Trait d="M 0 -170 L 0 -222 M -16 -204 L 16 -204" couleur={couleur} trace={trace} ep={5} />
    <Trait d="M -50 -96 L -50 -74 M 50 -96 L 50 -74" couleur={couleur} trace={trace} ep={4} opacity={0.7} />
  </N>
);

// ——— Croix de rature (X) centrée sur (0,0) ————————————————————————————
export const Rature: React.FC<IconeProps & {l?: number; h?: number}> = ({couleur = C.rouge, trace = 1, l = 200, h = 120}) => (
  <N couleur={couleur} fort={1}>
    <Trait d={`M ${-l / 2} ${-h / 2} L ${l / 2} ${h / 2}`} couleur={couleur} trace={Math.min(1, trace * 2)} ep={8} />
    <Trait d={`M ${l / 2} ${-h / 2} L ${-l / 2} ${h / 2}`} couleur={couleur} trace={Math.max(0, trace * 2 - 1)} ep={8} />
  </N>
);

// ═══════════ Ajouts méditation n° 5 « N'abandonnons pas nos assemblées » ═══════════

// ——— Masque (visage lisse, deux yeux en amande, sourire figé), centré sur (0,0) ——————
export const Masque: React.FC<IconeProps & {r?: number}> = ({couleur = C.blanc, trace = 1, r = 46}) => (
  <N couleur={couleur} fort={0.9}>
    <Trait
      d={`M 0 ${-r} C ${r * 0.9} ${-r} ${r} ${-r * 0.35} ${r * 0.92} ${r * 0.15} C ${r * 0.8} ${r * 0.75} ${r * 0.35} ${r * 1.1} 0 ${r * 1.1} C ${-r * 0.35} ${r * 1.1} ${-r * 0.8} ${r * 0.75} ${-r * 0.92} ${r * 0.15} C ${-r} ${-r * 0.35} ${-r * 0.9} ${-r} 0 ${-r} Z`}
      couleur={couleur}
      trace={trace}
      fill={0.12}
      ep={4}
    />
    <Trait d={`M ${-r * 0.62} ${-r * 0.12} Q ${-r * 0.38} ${-r * 0.42} ${-r * 0.14} ${-r * 0.12} Q ${-r * 0.38} ${r * 0.04} ${-r * 0.62} ${-r * 0.12} Z`} couleur={couleur} trace={trace} ep={3.5} />
    <Trait d={`M ${r * 0.62} ${-r * 0.12} Q ${r * 0.38} ${-r * 0.42} ${r * 0.14} ${-r * 0.12} Q ${r * 0.38} ${r * 0.04} ${r * 0.62} ${-r * 0.12} Z`} couleur={couleur} trace={trace} ep={3.5} />
    <Trait d={`M ${-r * 0.42} ${r * 0.48} Q 0 ${r * 0.82} ${r * 0.42} ${r * 0.48}`} couleur={couleur} trace={trace} ep={3.5} />
  </N>
);

// ——— Petit immeuble de bureaux (4 étages × 3 fenêtres), bas à y=0 ——————————————
export const FENETRES_IMMEUBLE: [number, number][] = [-1, 0, 1].flatMap((c) => [0, 1, 2, 3].map((e) => [c * 70, -96 - e * 92] as [number, number]));
export const Immeuble: React.FC<IconeProps> = ({couleur = C.blanc, trace = 1}) => (
  <N couleur={couleur} fort={0.8}>
    <Trait d="M -130 0 L -130 -420 L 130 -420 L 130 0 Z" couleur={couleur} trace={trace} fill={0.07} ep={5} />
    <Trait d="M -150 -420 L 150 -420 M -40 -420 L -40 -452 L 40 -452 L 40 -420" couleur={couleur} trace={trace} ep={4} />
    <Trait d="M -24 0 L -24 -52 L 24 -52 L 24 0" couleur={couleur} trace={trace} ep={4} />
    {FENETRES_IMMEUBLE.map(([x, y], i) => (
      <Trait key={i} d={`M ${x - 24} ${y - 30} L ${x + 24} ${y - 30} L ${x + 24} ${y + 30} L ${x - 24} ${y + 30} Z`} couleur={couleur} trace={trace} ep={3} opacity={0.55} />
    ))}
  </N>
);

// ——— Mallette (travail), bas à y=0 ———————————————————————————————
export const Mallette: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur}>
    <Trait d="M -80 0 L -80 -110 L 80 -110 L 80 0 Z" couleur={couleur} trace={trace} fill={0.12} ep={5} />
    <Trait d="M -28 -110 L -28 -136 L 28 -136 L 28 -110" couleur={couleur} trace={trace} ep={5} />
    <Trait d="M -80 -66 L 80 -66 M -12 -74 L 12 -74 L 12 -56 L -12 -56 Z" couleur={couleur} trace={trace} ep={4} opacity={0.8} />
  </N>
);

// ——— Plan (rouleau déplié, maison esquissée dessus), bas à y=0 ——————————————
export const Plan: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur}>
    <Trait d="M -80 -6 L -80 -136 L 80 -136 L 80 -6 Z" couleur={couleur} trace={trace} fill={0.1} ep={5} />
    <Trait d="M -90 -136 L 90 -136 M -90 -6 L 90 -6" couleur={couleur} trace={trace} ep={7} />
    <Trait d="M -44 -30 L -44 -76 L 0 -108 L 44 -76 L 44 -30 Z M -12 -30 L -12 -56 L 12 -56 L 12 -30" couleur={couleur} trace={trace} ep={3} opacity={0.75} />
  </N>
);

// ——— Notes de musique (chorale), centrées ————————————————————————————
export const Notes: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur}>
    <Trait d="M -30 30 L -30 -50 L 40 -66 L 40 14" couleur={couleur} trace={trace} ep={6} />
    <Trait d="M -30 -32 L 40 -48" couleur={couleur} trace={trace} ep={6} />
    <ellipse cx={-44} cy={32} rx={17} ry={12} transform="rotate(-20 -44 32)" fill={couleur} fillOpacity={0.3 * trace} stroke={couleur} strokeWidth={5} opacity={trace} />
    <ellipse cx={26} cy={16} rx={17} ry={12} transform="rotate(-20 26 16)" fill={couleur} fillOpacity={0.3 * trace} stroke={couleur} strokeWidth={5} opacity={trace} />
  </N>
);

// ——— Porte-voix (évangélisation), centré ——————————————————————————
export const PorteVoix: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur}>
    <Trait d="M -56 -18 L -20 -18 L 44 -54 L 44 54 L -20 18 L -56 18 Z" couleur={couleur} trace={trace} fill={0.12} ep={5} />
    <Trait d="M -36 18 L -28 50 L -10 50 L -16 24" couleur={couleur} trace={trace} ep={4} />
    <Trait d="M 64 -30 Q 80 0 64 30 M 80 -48 Q 104 0 80 48" couleur={couleur} trace={trace} ep={4} opacity={0.75} />
  </N>
);

// ——— Badge du protocole (insigne à rubans), centré ———————————————————
export const Badge: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur}>
    <Trait d="M -16 22 L -32 84 L -12 72 L 0 92 M 16 22 L 32 84 L 12 72 L 0 92" couleur={couleur} trace={trace} ep={4} />
    <Trait d="M 0 -44 A 44 44 0 1 0 0.1 -44" couleur={couleur} trace={trace} fill={0.12} ep={5} />
    <Trait d="M 0 -26 L 7 -9 L 25 -8 L 11 4 L 16 22 L 0 12 L -16 22 L -11 4 L -25 -8 L -7 -9 Z" couleur={couleur} trace={trace} ep={3} fill={0.2} />
  </N>
);

// ——— Feu (flammes qui ondulent), bas à y=0 ——————————————————————————
export const Feu: React.FC<IconeProps & {phase?: number; h?: number}> = ({couleur = C.or, trace = 1, phase = 0, h = 1}) => {
  const f = (k: number) => Math.sin(phase * 2.1 + k) * 8;
  const g = (k: number) => Math.cos(phase * 1.7 + k) * 6;
  const flamme = (x: number, hh: number, l: number, k: number) =>
    `M ${x - l} 0 C ${x - l * 1.2} ${-hh * 0.4} ${x - l * 0.4 + g(k)} ${-hh * 0.6} ${x + f(k)} ${-hh} C ${x + l * 0.5 + g(k + 1)} ${-hh * 0.6} ${x + l * 1.2} ${-hh * 0.4} ${x + l} 0 Z`;
  return (
    <N couleur={couleur} fort={1.3}>
      <Trait d={flamme(0, 230 * h, 70, 0)} couleur={couleur} trace={trace} fill={0.16} ep={5} />
      <Trait d={flamme(-44, 140 * h, 40, 2)} couleur={couleur} trace={trace} fill={0.12} ep={4} />
      <Trait d={flamme(46, 160 * h, 42, 4)} couleur={couleur} trace={trace} fill={0.12} ep={4} />
      <Trait d={flamme(2, 110 * h, 30, 6)} couleur={couleur} trace={trace} fill={0.2} ep={3} opacity={0.8} />
      <Trait d="M -100 4 L 100 -14 M -100 -14 L 100 4" couleur={couleur} trace={trace} ep={7} opacity={0.7} />
    </N>
  );
};

// ——— Poteau avec panneaux de direction (pointes dans tous les sens), bas à y=0 ———————
export const PANNEAUX: [number, number, number][] = [
  // [hauteur, angle (deg), sens 1=droite -1=gauche]
  [-330, -8, 1],
  [-280, 14, -1],
  [-228, -22, 1],
  [-178, 26, -1],
  [-130, 8, 1],
];
export const Panneau: React.FC<IconeProps & {sens?: number; angle?: number}> = ({couleur = C.gris, trace = 1, sens = 1, angle = 0}) => (
  <g transform={`rotate(${angle}) scale(${sens} 1)`}>
    <Trait d="M 6 -18 L 120 -18 L 146 0 L 120 18 L 6 18 Z" couleur={couleur} trace={trace} fill={0.1} ep={4} />
  </g>
);
export const Poteau: React.FC<IconeProps & {montres?: number[]}> = ({couleur = C.gris, trace = 1, montres = [1, 1, 1, 1, 1]}) => (
  <g style={{filter: `drop-shadow(0 0 6px ${couleur}66)`}}>
    <Trait d="M 0 0 L 0 -370" couleur={couleur} trace={trace} ep={6} />
    {PANNEAUX.map(([y, a, s], i) =>
      montres[i] > 0 ? (
        <g key={i} transform={`translate(0 ${y})`} opacity={montres[i]}>
          <Panneau couleur={couleur} trace={montres[i]} sens={s} angle={a} />
        </g>
      ) : null,
    )}
  </g>
);

// ——— Bouclier (chevalier solitaire), centré ————————————————————————————
export const Bouclier: React.FC<IconeProps> = ({couleur = C.blanc, trace = 1}) => (
  <N couleur={couleur} fort={0.9}>
    <Trait d="M 0 -70 L 54 -52 C 54 0 40 40 0 70 C -40 40 -54 0 -54 -52 Z" couleur={couleur} trace={trace} fill={0.14} ep={5} />
    <Trait d="M 0 -48 L 0 46 M -30 -12 L 30 -12" couleur={couleur} trace={trace} ep={4} opacity={0.7} />
  </N>
);

// ——— Main tendue, paume vers le haut (vue de côté), bas à y=0 ——————————————
export const MainTendue: React.FC<IconeProps> = ({couleur = C.vert, trace = 1}) => (
  <N couleur={couleur}>
    <Trait
      d="M -170 -30 L -70 -40 C -40 -42 -20 -60 10 -64 L 120 -70 C 136 -70 138 -50 122 -48 L 40 -42 L 140 -40 C 158 -40 158 -18 140 -18 L 30 -14 C 10 -2 -30 4 -70 0 L -170 6"
      couleur={couleur}
      trace={trace}
      fill={0.1}
      ep={5}
    />
    <Trait d="M 6 -64 C 20 -84 52 -92 66 -80" couleur={couleur} trace={trace} ep={4} opacity={0.8} />
  </N>
);

// ——— Petite étoile à 4 branches, centrée ————————————————————————————————
export const Etoile: React.FC<IconeProps & {r?: number}> = ({couleur = C.or, trace = 1, r = 18}) => (
  <N couleur={couleur} fort={1.2}>
    <path
      d={`M 0 ${-r} Q ${r * 0.18} ${-r * 0.18} ${r} 0 Q ${r * 0.18} ${r * 0.18} 0 ${r} Q ${-r * 0.18} ${r * 0.18} ${-r} 0 Q ${-r * 0.18} ${-r * 0.18} 0 ${-r} Z`}
      fill={couleur}
      fillOpacity={0.85 * trace}
    />
  </N>
);

// ═══════════ Ajouts méditation n° 6 « Ne néglige pas ton Église locale » ═══════════

// ——— École : bâtiment à toit plat, drapeau, fenêtres (n° `allumee` en or) ——————————
export const FENETRES_ECOLE: [number, number][] = [-1, 0, 1].flatMap((c) => [0, 1].map((r) => [c * 92, -150 - r * 86] as [number, number]));
export const Ecole: React.FC<IconeProps & {scintille?: number}> = ({couleur = C.blanc, trace = 1, scintille = 0}) => (
  <N couleur={couleur} fort={0.8 + 0.6 * scintille}>
    <Trait d="M -180 0 L -180 -260 L 180 -260 L 180 0 Z" couleur={couleur} trace={trace} fill={0.06 + 0.08 * scintille} ep={5} />
    <Trait d="M -200 -260 L 200 -260" couleur={couleur} trace={trace} ep={5} />
    <Trait d="M 0 -260 L 0 -330 L 52 -316 L 0 -302" couleur={couleur} trace={trace} ep={4} />
    <Trait d="M -30 0 L -30 -70 L 30 -70 L 30 0" couleur={couleur} trace={trace} ep={4} />
    {FENETRES_ECOLE.map(([x, y], i) => (
      <Trait key={i} d={`M ${x - 28} ${y + 26} L ${x - 28} ${y - 26} L ${x + 28} ${y - 26} L ${x + 28} ${y + 26} Z`} couleur={couleur} trace={trace} ep={3} opacity={0.75} />
    ))}
  </N>
);

// ——— Hôpital : bâtiment + croix médicale sur la façade ——————————————————————
export const Hopital: React.FC<IconeProps & {brille?: number; croix?: string}> = ({couleur = C.blanc, trace = 1, brille = 0, croix}) => (
  <N couleur={couleur} fort={0.8 + 0.6 * brille}>
    <Trait d="M -170 0 L -170 -240 L 170 -240 L 170 0 Z" couleur={couleur} trace={trace} fill={0.06 + 0.1 * brille} ep={5} />
    <Trait d="M -40 0 L -40 -60 L 40 -60 L 40 0" couleur={couleur} trace={trace} ep={4} />
    {[-110, 110].map((x) => [-110, -180].map((y) => <Trait key={`${x}${y}`} d={`M ${x - 24} ${y + 22} L ${x - 24} ${y - 22} L ${x + 24} ${y - 22} L ${x + 24} ${y + 22} Z`} couleur={couleur} trace={trace} ep={3} opacity={0.7} />))}
    <g style={halo(croix ?? couleur, 1)}>
      <Trait d="M -16 -200 L 16 -200 L 16 -168 L 48 -168 L 48 -136 L 16 -136 L 16 -104 L -16 -104 L -16 -136 L -48 -136 L -48 -168 L -16 -168 Z" couleur={croix ?? couleur} trace={trace} fill={0.15} ep={4} />
    </g>
  </N>
);

// ——— Blouse blanche + stéthoscope (centrée, bas à 0) ——————————————————————————
export const Blouse: React.FC<IconeProps & {steto?: string}> = ({couleur = C.blanc, trace = 1, steto = C.or}) => (
  <N couleur={couleur}>
    <Trait d="M -60 -230 L -110 -200 L -130 -60 L -96 -56 L -84 -150 L -84 0 L 84 0 L 84 -150 L 96 -56 L 130 -60 L 110 -200 L 60 -230 L 0 -150 Z" couleur={couleur} trace={trace} fill={0.08} ep={4} />
    <Trait d="M 0 -150 L 0 0" couleur={couleur} trace={trace} ep={3} opacity={0.6} />
    <g style={halo(steto, 0.8)}>
      <Trait d="M -40 -222 C -52 -170 -30 -120 0 -110 C 30 -120 52 -170 40 -222 M 0 -110 L 0 -80 C 0 -50 40 -50 46 -78" couleur={steto} trace={trace} ep={3.5} />
      <circle cx={46} cy={-84} r={9 * trace} fill="none" stroke={steto} strokeWidth={3.5} />
    </g>
  </N>
);

// ——— Bâton de berger (crosse), bas à 0 ————————————————————————————————
export const Baton: React.FC<IconeProps & {h?: number}> = ({couleur = C.or, trace = 1, h = 420}) => (
  <N couleur={couleur}>
    <Trait d={`M 0 0 L 0 ${-h} C 0 ${-h - 50} 64 ${-h - 50} 64 ${-h} C 64 ${-h + 24} 44 ${-h + 30} 36 ${-h + 18}`} couleur={couleur} trace={trace} ep={6} />
  </N>
);

// ——— Brebis (corps nuage, tête, pattes), bas à 0, regarde à droite ——————————————
export const Brebis: React.FC<IconeProps> = ({couleur = C.blanc, trace = 1}) => (
  <N couleur={couleur} fort={0.7}>
    <Trait d="M -60 -40 C -84 -40 -88 -74 -66 -82 C -66 -108 -34 -112 -24 -96 C -14 -116 18 -114 22 -94 C 42 -106 64 -88 56 -66 C 70 -56 62 -36 44 -40 Z" couleur={couleur} trace={trace} fill={0.1} ep={4} />
    <Trait d="M 50 -76 C 66 -92 92 -86 92 -66 C 92 -54 80 -50 70 -54" couleur={couleur} trace={trace} fill={0.1} ep={4} />
    <Trait d="M -44 -40 L -44 0 M -20 -40 L -20 0 M 14 -40 L 14 0 M 36 -40 L 36 0" couleur={couleur} trace={trace} ep={4} />
  </N>
);

// ——— Trompette (pavillon à droite), centrée ————————————————————————————
export const Trompette: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur} fort={1.1}>
    <Trait d="M -170 -6 L -150 -6 L -150 6 L -170 6 Z" couleur={couleur} trace={trace} ep={4} />
    <Trait d="M -150 -6 L 60 -14 C 110 -20 140 -60 160 -80 L 160 80 C 140 60 110 20 60 14 L -150 6" couleur={couleur} trace={trace} fill={0.12} ep={5} />
    <Trait d="M -60 -10 C -60 -44 20 -44 20 -12 M -30 -10 L -30 -34 M -6 -10 L -6 -36 M 16 -12 L 16 -34" couleur={couleur} trace={trace} ep={4} />
  </N>
);

// ——— Haut-parleur (cône + ondes `ondes` 0→1), centré ————————————————————————
export const HautParleur: React.FC<IconeProps & {ondes?: number}> = ({couleur = C.gris, trace = 1, ondes = 0}) => (
  <N couleur={couleur} fort={0.8}>
    <Trait d="M -34 -16 L -14 -16 L 14 -40 L 14 40 L -14 16 L -34 16 Z" couleur={couleur} trace={trace} fill={0.12} ep={4} />
    {[0, 1].map((k) => (
      <path
        key={k}
        d={`M ${30 + k * 16} ${-18 - k * 12} C ${40 + k * 22} ${-6 - k * 6} ${40 + k * 22} ${6 + k * 6} ${30 + k * 16} ${18 + k * 12}`}
        fill="none"
        stroke={couleur}
        strokeWidth={4}
        strokeLinecap="round"
        opacity={ondes * (0.9 - k * 0.3)}
      />
    ))}
  </N>
);

// ——— Couronne, centrée (bas à 0) ——————————————————————————————————————
export const Couronne: React.FC<IconeProps> = ({couleur = C.gris, trace = 1}) => (
  <N couleur={couleur} fort={0.7}>
    <Trait d="M -60 0 L -70 -70 L -32 -36 L 0 -86 L 32 -36 L 70 -70 L 60 0 Z" couleur={couleur} trace={trace} fill={0.1} ep={4} />
  </N>
);

// ——— Boussole (aiguille à l'angle `angle` en degrés), centrée ——————————————————
export const Boussole: React.FC<IconeProps & {angle?: number; r?: number}> = ({couleur = C.gris, trace = 1, angle = 0, r = 70}) => (
  <N couleur={couleur} fort={0.7}>
    <circle r={r} fill={couleur} fillOpacity={0.06 * trace} stroke={couleur} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trace} />
    <g transform={`rotate(${angle})`} opacity={trace}>
      <path d={`M 0 ${-r * 0.78} L ${r * 0.16} 0 L 0 ${r * 0.78} L ${-r * 0.16} 0 Z`} fill={couleur} fillOpacity={0.25} stroke={couleur} strokeWidth={3} strokeLinejoin="round" />
    </g>
    <circle r={5} fill={couleur} opacity={trace} />
  </N>
);

// ——— Flèche de vent (ondulée), pointe à droite, centrée ——————————————————————
export const FlecheVent: React.FC<IconeProps & {l?: number}> = ({couleur = C.gris, trace = 1, l = 160}) => (
  <N couleur={couleur} fort={0.6}>
    <Trait d={`M ${-l / 2} 0 C ${-l / 4} -18 ${-l / 8} 18 ${l / 8} 0 C ${l / 4} -12 ${l / 3} -6 ${l / 2} 0 M ${l / 2 - 22} -14 L ${l / 2} 0 L ${l / 2 - 22} 14`} couleur={couleur} trace={trace} ep={4} />
  </N>
);

// ——— Deux mains ouvertes en coupe (paumes vers le haut), bas à 0 ——————————————————
export const MainsOuvertes: React.FC<IconeProps> = ({couleur = C.or, trace = 1}) => (
  <N couleur={couleur} fort={1.1}>
    <Trait d="M -10 -10 C -60 -6 -120 -20 -160 -70 L -176 -96 C -180 -108 -166 -116 -158 -106 L -132 -76 L -150 -120 C -154 -132 -138 -138 -132 -126 L -110 -84 M -10 -10 L -10 -40 C -50 -40 -90 -56 -110 -84" couleur={couleur} trace={trace} fill={0.1} ep={5} />
    <Trait d="M 10 -10 C 60 -6 120 -20 160 -70 L 176 -96 C 180 -108 166 -116 158 -106 L 132 -76 L 150 -120 C 154 -132 138 -138 132 -126 L 110 -84 M 10 -10 L 10 -40 C 50 -40 90 -56 110 -84" couleur={couleur} trace={trace} fill={0.1} ep={5} />
  </N>
);

// ——— Téléphone (cadre), centré sur (0,0) — l'écran est dessiné par la scène ——————————
export const Telephone: React.FC<IconeProps & {l?: number; h?: number}> = ({couleur = C.blanc, trace = 1, l = 380, h = 700}) => (
  <N couleur={couleur} fort={0.8}>
    <Trait d={`M ${-l / 2 + 40} ${-h / 2} L ${l / 2 - 40} ${-h / 2} Q ${l / 2} ${-h / 2} ${l / 2} ${-h / 2 + 40} L ${l / 2} ${h / 2 - 40} Q ${l / 2} ${h / 2} ${l / 2 - 40} ${h / 2} L ${-l / 2 + 40} ${h / 2} Q ${-l / 2} ${h / 2} ${-l / 2} ${h / 2 - 40} L ${-l / 2} ${-h / 2 + 40} Q ${-l / 2} ${-h / 2} ${-l / 2 + 40} ${-h / 2} Z`} couleur={couleur} trace={trace} fill={0.04} ep={5} />
    <Trait d={`M -30 ${-h / 2 + 22} L 30 ${-h / 2 + 22}`} couleur={couleur} trace={trace} ep={4} opacity={0.7} />
  </N>
);
