import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import data from '../p06.json';
import {AuSol, EnLAir, Scene} from '../components/Scene';
import {Bonhomme, marche, melange, Pose, POSES} from '../components/Bonhomme';
import {
  Baton,
  Blouse,
  Boussole,
  Brebis,
  Couronne,
  Ecole,
  Eglise,
  Etoile,
  FENETRES_ECOLE,
  FlecheVent,
  HautParleur,
  Hopital,
  Interrogation,
  Bible,
  MainsOuvertes,
  Rayon,
  Telephone,
  Trait,
  Trompette,
} from '../components/IconeNeon';
import {CarteVerset, Phrase, RefOr, TexteHaut, usePolice} from '../components/Texte';
import {CARTE_DUREE, CarteMidigrad, FonduNoir} from '../components/CarteMidigrad';
import {BandeauMeditation} from '../components/BandeauMeditation';
import {C, lerp, MONO, prog, SOL} from '../style';

// « Ne néglige pas ton Église locale » — méditation n° 6 (Apôtre Paris Talla). Voix accélérée 1,1x (atempo).
const A = data.ancres as Record<string, number>;
const PHRASES = data.phrases as Phrase[];
/** instant (s) du premier mot `mot` affiché après `apres` */
const M = (mot: string, apres = 0) => {
  for (const p of PHRASES) for (const l of p.lines) for (const w of l) if (w.s >= apres && w.t.replace(/[^\p{L}\d-]/gu, '') === mot) return w.s;
  throw new Error(`mot introuvable : ${mot}`);
};
/** fin (s) de la phrase qui contient l'instant `s` */
const finPhrase = (s: number) => PHRASES.find((p) => p.start <= s + 0.01 && p.end >= s)!.end;

// coupures de scène (fondu par le noir), en secondes
export const T = {
  s2: A.scene2 - 0.2, // l'hôpital
  s3: A.scene3 - 0.2, // qui fait qui ?
  s4: A.scene4 - 0.2, // Tetelestai
  s5: A.scene5 - 0.2, // Éphésiens 4:11-12
  s6: A.scene6 - 0.2, // l'Église ou le pasteur ?
  s7: A.scene7 - 0.2, // bâtiment contre enseignement
  s8: A.scene8 - 0.2, // un instrument entre les mains de Dieu
  s9: A.scene9 - 0.2, // tout vent de doctrine
  s10: A.scene10 - 0.2, // assis pour être bâti
  s10b: A.scene10b - 0.2, // l'unité de la foi
  s11: A.scene11 - 0.2, // les quatre piliers
  s11b: A.scene11b - 0.2, // l'autorité spirituelle
  s12: A.scene12 - 0.2, // dix haut-parleurs, un seul pasteur
  s13: A.scene13 - 0.2, // brebis et berger
  s14: A.q3 - 0.2, // la trompette
  s15: A.scene15 - 0.2, // vagabond spirituel
  s16: A.connait - 0.25, // qui te connaît ?
  s17: A.scene17 - 0.2, // les réseaux sociaux
  s18: A.scene18 - 0.2, // l'orgueil
  s18b: A.scene18b - 0.2, // il a donné des pasteurs
  s19: A.scene19 - 0.2, // saint, juste, parfait
};
export const FIN_VOIX = data.finVoix;
export const CARTE = FIN_VOIX + 0.9; // voix.wav (accélérée) : dernier mot à 245,79 s ; puis carte MIDIGRAD (3 s) — même valeur que mixer.py
export const NOIR = CARTE + CARTE_DUREE; // puis 1 s de noir
export const DUREE = NOIR + 1;

const pose = (nom: keyof typeof POSES) => POSES[nom];
const P = (a: Pose, b: Pose, t: number) => melange(a, b, t);
const LEVE_TETE: Pose = {penche: -5, tete: -20, brasG: [-12, 4], brasD: [12, -4], jambeG: [-6, 0], jambeD: [6, 0]};
const REGARDE_HAUT: Pose = {penche: -6, tete: -30, brasG: [-10, 2], brasD: [10, -2], jambeG: [-6, 0], jambeD: [6, 0]};
const ASSIS: Pose = {penche: -4, tete: 6, brasG: [40, 40], brasD: [50, 30], jambeG: [86, -86], jambeD: [94, -94]};
const BERGER: Pose = {penche: 0, tete: 0, brasG: [-8, 0], brasD: [34, -34], jambeG: [-6, 0], jambeD: [6, 0]};
const PENCHE: Pose = {penche: -16, tete: -10, brasG: [-40, 20], brasD: [30, 30], jambeG: [-14, 6], jambeD: [10, 0]};
const DOS: Pose = {penche: 4, tete: -10, brasG: [-6, 0], brasD: [6, 0], jambeG: [-6, 0], jambeD: [6, 0]};
const HB = 706; // hauteur d'un bonhomme à l'échelle 1

const Lueur: React.FC<{x: number; y: number; rx: number; ry: number; couleur: string; o: number; flou?: number}> = ({x, y, rx, ry, couleur, o, flou = 40}) =>
  o > 0 ? <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={couleur} opacity={o} style={{filter: `blur(${flou}px)`}} /> : null;

/** texte SVG monospace centré sur (x, y) ; `ecrit` 0→1 : s'écrit lettre par lettre */
const Mot: React.FC<{x: number; y: number; t: string; couleur: string; taille: number; o: number; esp?: number; ecrit?: number}> = ({
  x,
  y,
  t,
  couleur,
  taille,
  o,
  esp = 0.14,
  ecrit = 1,
}) => {
  if (o <= 0) return null;
  const n = Math.ceil(t.length * Math.min(1, Math.max(0, ecrit)));
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={taille} letterSpacing={`${esp}em`} fill={couleur} opacity={o} style={{filter: `drop-shadow(0 0 10px ${couleur}66)`}}>
      {t.split('').map((c, i) => (
        <tspan key={i} opacity={i < n ? 1 : 0}>
          {c}
        </tspan>
      ))}
    </text>
  );
};

/** flèche horizontale qui « hésite » (pointe tantôt à droite, tantôt à gauche), centrée sur (x, y) */
const FlecheHesite: React.FC<{x: number; y: number; l: number; t: number; o: number; couleur?: string; fige?: number}> = ({x, y, l, t, o, couleur = C.blanc, fige}) => {
  if (o <= 0) return null;
  const sx = fige !== undefined ? fige : Math.cos(t * 2.6);
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} 1)`} opacity={o} style={{filter: `drop-shadow(0 0 6px ${couleur}88)`}}>
      <path d={`M ${-l / 2} 0 L ${l / 2} 0 M ${l / 2 - 26} -18 L ${l / 2} 0 L ${l / 2 - 26} 18`} stroke={couleur} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** silhouette d'enseignant (petit bonhomme or) dans la fenêtre n° 1 de l'école à l'échelle s, centrée en x */
const Enseignant: React.FC<{x: number; s: number; o: number; couleur?: string}> = ({x, s, o, couleur = C.or}) => {
  const [fx, fy] = FENETRES_ECOLE[1];
  return (
    <g opacity={o}>
      <rect x={x + (fx - 26) * s} y={SOL + (fy - 24) * s} width={52 * s} height={48 * s} fill={couleur} opacity={0.12} />
      <g transform={`translate(${x + fx * s} ${SOL + (fy + 24) * s}) scale(${0.06 * s})`}>
        <Bonhomme pose={pose('pointe')} couleur={couleur} />
      </g>
    </g>
  );
};

// ——— Scène 1 (accroche) : l'école ; l'enfant regarde le bâtiment, l'adulte l'enseignant ——————
const Scene1: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, 0.0, 0.7);
  const ens = prog(t, A.enseignants - 0.03, A.enseignants + 0.5);
  const sc = prog(t, A.enfant - 0.03, A.enfant + 0.8) * (0.6 + 0.4 * Math.sin(t * 9));
  const sE = 1.05;
  return (
    <>
      <Lueur x={540} y={SOL - 150} rx={260} ry={170} couleur={C.blanc} o={0.04 * e + 0.05 * sc} />
      <AuSol x={540} scale={sE} opacity={e}>
        <Ecole trace={prog(t, 0, 1.1)} scintille={sc} />
      </AuSol>
      <Enseignant x={540} s={sE} o={0.35 + 0.65 * ens} couleur={ens > 0 ? C.or : C.gris} />
      <AuSol x={225} scale={0.3} opacity={prog(t, 0.1, 0.6)}>
        <Bonhomme pose={P(pose('debout'), REGARDE_HAUT, prog(t, A.enfant - 0.03, A.enfant + 0.6))} couleur={C.gris} />
      </AuSol>
      <AuSol x={865} scale={0.5} opacity={prog(t, 0.1, 0.6)}>
        <Bonhomme pose={P(pose('debout'), LEVE_TETE, prog(t, A.enseignants - 0.03, A.enseignants + 0.5))} halo sens={-1} />
      </AuSol>
      <Mot x={540} y={790} t="ADULTE → ENSEIGNANT" couleur={C.blanc} taille={40} o={1} ecrit={prog(t, A.enseignants - 0.03, A.enseignants + 1.0)} />
      <Mot x={540} y={870} t="ENFANT → BÂTIMENT" couleur={C.gris} taille={40} o={1} ecrit={prog(t, A.infra - 0.03, A.infra + 1.0)} />
    </>
  );
};

// ——— Scène 2 : l'hôpital ; l'enfant regarde la façade, l'adulte la blouse ——————————————
const Scene2: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s2 + 0.1, T.s2 + 1.2);
  const med = prog(t, A.medecins - 0.03, A.medecins + 0.7);
  const br = prog(t, A.enfant2 - 0.03, A.enfant2 + 0.8);
  return (
    <>
      <Lueur x={480} y={SOL - 140} rx={240} ry={160} couleur={C.blanc} o={0.04 * e + 0.05 * br} />
      <AuSol x={470} scale={1.0} opacity={e}>
        <Hopital trace={e} brille={br * (0.7 + 0.3 * Math.sin(t * 8))} />
      </AuSol>
      <AuSol x={155} scale={0.3} opacity={e}>
        <Bonhomme pose={P(pose('debout'), REGARDE_HAUT, br)} couleur={C.gris} />
      </AuSol>
      <AuSol x={790} scale={0.62} opacity={med}>
        <Blouse trace={med} steto={C.blanc} />
      </AuSol>
      <AuSol x={945} scale={0.46} opacity={e}>
        <Bonhomme pose={P(pose('debout'), {...LEVE_TETE, tete: 4}, med)} halo sens={-1} />
      </AuSol>
      <Mot x={540} y={790} t="CE QUI FRAPPE AUX YEUX" couleur={C.gris} taille={38} o={prog(t, A.frappe - 0.03, A.frappe + 0.2)} ecrit={prog(t, A.frappe - 0.03, A.frappe + 0.9)} />
      <Mot x={540} y={870} t="LE FRUIT" couleur={C.vert} taille={46} o={prog(t, A.fruit - 0.03, A.fruit + 0.3)} ecrit={prog(t, A.fruit - 0.03, A.fruit + 0.4)} />
    </>
  );
};

// ——— Scène 3 : qui fait qui ? les deux icônes échangent leur place, la flèche hésite ——————
const Scene3: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s3 + 0.1, T.s3 + 1.0);
  const sw1 = prog(t, A.q1 + 0.2, A.q1 + 1.2);
  const deux = prog(t, A.q2 - 0.03, A.q2);
  const sw2 = prog(t, A.q2 + 0.7, A.q2 + 1.7);
  const q = prog(t, A.q1 - 0.03, A.q1 + 0.6);
  const xa = (u: number) => lerp(240, 840, u);
  const xb = (u: number) => lerp(840, 240, u);
  const arc = (u: number) => Math.sin(Math.PI * u) * 260; // élévation pendant l'échange
  return (
    <>
      <EnLAir x={540} y={1010} scale={0.62} opacity={q}>
        <Interrogation trace={q} />
      </EnLAir>
      <g opacity={e * (1 - deux)}>
        <AuSol x={xa(sw1)} scale={0.62} y={arc(sw1)} reflet={0.2}>
          <Hopital trace={e} />
        </AuSol>
        <AuSol x={xb(sw1)} scale={0.62} y={arc(sw1)} reflet={0.2}>
          <Blouse trace={e} steto={C.blanc} />
        </AuSol>
      </g>
      <g opacity={deux}>
        <AuSol x={xa(sw2)} scale={0.6} y={arc(sw2)} reflet={0.2}>
          <Ecole trace={deux} />
        </AuSol>
        <AuSol x={xb(sw2)} scale={0.34} y={arc(sw2)} reflet={0.2}>
          <Bonhomme pose={pose('pointe')} couleur={C.blanc} sens={-1} />
        </AuSol>
      </g>
      <FlecheHesite x={540} y={SOL - 90} l={150} t={t} o={e * (1 - Math.sin(Math.PI * sw1)) * (1 - Math.sin(Math.PI * sw2))} />
    </>
  );
};

// ——— Scène 4 : TETELESTAI en or, puis « TOUT EST ACCOMPLI » en petit ——————————————
const Scene4: React.FC<{t: number}> = ({t}) => {
  const w = prog(t, A.tetelestai - 0.03, A.tetelestai + 0.5);
  const s = prog(t, A.tetelestai + 0.9, A.tetelestai + 1.6);
  return (
    <>
      <Rayon id="r4" x={540} yBas={SOL} intensite={0.6 * w} largeurHaut={120} largeurBas={700} />
      <Mot x={540} y={1010} t="TETELESTAI" couleur={C.or} taille={92} o={w} esp={0.16} />
      <Mot x={540} y={1090} t="TOUT EST ACCOMPLI" couleur={C.or} taille={30} o={0.85 * s} esp={0.26} />
    </>
  );
};

// ——— Scène 5 : Éphésiens 4:11 — cinq silhouettes or qui s'allument une à une ——————————
const DONS = ['apotres', 'prophetes', 'evangelistes', 'pasteurs', 'docteurs'];
const RANG5 = [180, 360, 540, 720, 900];
const Cinq: React.FC<{t: number; d0: number; allume: (i: number) => number; s?: number}> = ({t, d0, allume, s = 0.3}) => (
  <>
    {RANG5.map((x, i) => {
      const l = allume(i);
      return (
        <React.Fragment key={i}>
          <Lueur x={x} y={SOL - 110} rx={70} ry={130} couleur={C.or} o={0.14 * l} flou={28} />
          <AuSol x={x} scale={s} opacity={prog(t, d0 + 0.1 * i, d0 + 0.7 + 0.1 * i) * (0.35 + 0.65 * l)}>
            <Bonhomme pose={pose('debout')} couleur={l > 0.02 ? C.or : C.gris} halo={l > 0.5} />
          </AuSol>
        </React.Fragment>
      );
    })}
  </>
);
const Scene5: React.FC<{t: number}> = ({t}) => <Cinq t={t} d0={T.s5} allume={(i) => prog(t, A[DONS[i]] - 0.15, A[DONS[i]] + 0.35)} />;

// ——— Scène 6 : l'Église ou le pasteur ? petite église et berger face à face ——————————
const Scene6: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s6 + 0.1, T.s6 + 1.2);
  const fige = prog(t, A.donne, A.donne + 0.8);
  const toi = prog(t, M('EST-CE', A.pps1) - 0.03, M('EST-CE', A.pps1) + 1.0);
  const lum = prog(t, A.dons - 0.03, A.dons + 0.8);
  const sx = Math.cos(t * 2.6);
  return (
    <>
      <Lueur x={760} y={SOL - 180} rx={150} ry={220} couleur={C.or} o={0.05 * e + 0.08 * lum} />
      <AuSol x={300} scale={0.95} opacity={e}>
        <Eglise trace={e} />
      </AuSol>
      <AuSol x={760} scale={0.5} opacity={e}>
        <Bonhomme pose={BERGER} couleur={C.or} halo sens={-1} />
      </AuSol>
      <AuSol x={760 - 92} scale={0.5} opacity={e}>
        <g transform="translate(0 -40)">
          <Baton trace={e} h={560} />
        </g>
      </AuSol>
      <FlecheHesite x={520} y={SOL - 330} l={140} t={t} o={e * (1 - toi)} fige={lerp(sx, -1, fige)} couleur={fige > 0.5 ? C.or : C.blanc} />
      <AuSol x={520} scale={0.36} opacity={toi}>
        <Bonhomme pose={P(pose('debout'), LEVE_TETE, toi)} halo />
      </AuSol>
    </>
  );
};

// ——— Scène 7 : bâtiment contre enseignement — la grande église s'éteint, la Bible reste allumée ——————
const Scene7: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s7 + 0.1, T.s7 + 1.2);
  const eteint = prog(t, A.mature - 0.03, A.mature + 2.2);
  const bib = prog(t, A.enseignements - 0.03, A.enseignements + 0.6);
  const brille = 1 - eteint;
  return (
    <>
      <Lueur x={540} y={SOL - 260} rx={360} ry={300} couleur={C.blanc} o={0.08 * e * brille} />
      <AuSol x={540} scale={2.0} opacity={e * lerp(1, 0.12, eteint)}>
        <g style={{filter: `drop-shadow(0 0 ${18 * brille}px ${C.blanc})`}}>
          <Eglise trace={e} couleur={eteint > 0.5 ? C.gris : C.blanc} />
        </g>
      </AuSol>
      <Lueur x={540} y={SOL - 90} rx={220} ry={110} couleur={C.or} o={0.12 * bib} />
      <AuSol x={540} scale={1.1} opacity={Math.max(0.0, bib)}>
        <Bible trace={bib} />
      </AuSol>
      <Mot x={540} y={790} t="BIBLIQUE ?" couleur={C.blanc} taille={46} o={prog(t, A.bibliques - 0.03, A.bibliques + 0.25)} />
      <Mot x={540} y={870} t="DISPENSATIONNEL ?" couleur={C.blanc} taille={46} o={prog(t, A.dispensationnels - 0.03, A.dispensationnels + 0.25)} />
    </>
  );
};

// ——— Scène 8 : un instrument entre les mains de Dieu ——————————————————————
const Scene8: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s8 + 0.1, T.s8 + 1.2);
  const ins = prog(t, A.instrument - 0.03, A.instrument + 0.6);
  return (
    <>
      <g opacity={e * (1 - ins)}>
        <Lueur x={540} y={SOL - 140} rx={230} ry={150} couleur={C.or} o={0.06} />
        <AuSol x={540} scale={1.1}>
          <Eglise trace={e} />
        </AuSol>
        {[250, 830].map((x, i) => (
          <AuSol key={i} x={x} scale={0.42}>
            <Bonhomme pose={pose('debout')} couleur={C.gris} sens={i ? -1 : 1} />
          </AuSol>
        ))}
        <AuSol x={380} scale={0.42}>
          <Bonhomme pose={LEVE_TETE} halo />
        </AuSol>
      </g>
      {ins > 0 && (
        <>
          <Rayon id="r8" x={540} yBas={SOL} intensite={0.5 * ins} largeurHaut={110} largeurBas={600} />
          <Lueur x={540} y={1170} rx={240} ry={120} couleur={C.or} o={0.14 * ins} />
          <EnLAir x={540} y={1150} scale={0.2} opacity={ins}>
            <Bonhomme pose={LEVE_TETE} halo />
          </EnLAir>
          <EnLAir x={540} y={1170} scale={1.25} opacity={ins}>
            <MainsOuvertes trace={ins} />
          </EnLAir>
        </>
      )}
    </>
  );
};

// ——— Scène 9 : sans Église, emporté à tout vent de doctrine ; dans l'Église, stable ——————————
const VENTS: [number, number, number][] = [
  [-1, -0.4, 0],
  [1, -0.2, 180],
  [-1, 0.3, 10],
  [1, 0.45, 170],
  [0.2, -1, 75],
  [-0.6, -0.9, 40],
];
const Scene9: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s9 + 0.1, T.s9 + 1.2);
  const loc = prog(t, M('ÉGLISE', A.scene9 + 2) - 0.03, M('ÉGLISE', A.scene9 + 2) + 0.9); // « ton Église locale »
  const vent = prog(t, A.emporte - 0.03, A.emporte + 0.7);
  const stable = prog(t, A.stable - 0.03, A.stable + 0.8);
  const rafale = vent * (1 - stable);
  const bal = Math.sin(t * 2.2) * 16 * rafale + Math.sin(t * 3.7) * 6 * rafale;
  const dx = Math.sin(t * 1.3) * 70 * rafale;
  return (
    <>
      <g opacity={e * (1 - vent)}>
        <AuSol x={220} scale={0.55}>
          <Hopital trace={e} />
        </AuSol>
        <AuSol x={540} scale={0.55}>
          <Ecole trace={e} />
        </AuSol>
        <Lueur x={860} y={SOL - 100} rx={130} ry={120} couleur={C.or} o={0.1 * loc} />
        <AuSol x={860} scale={0.8}>
          <Eglise trace={e} couleur={loc > 0.5 ? C.or : C.blanc} />
        </AuSol>
      </g>
      {vent > 0 && (
        <>
          <Lueur x={540} y={SOL - 160} rx={220} ry={200} couleur={C.or} o={0.08 * stable} />
          <AuSol x={540} scale={1.45} opacity={stable}>
            <Eglise trace={stable} couleur={C.or} />
          </AuSol>
          {VENTS.map(([vx, vy, ang], i) => {
            const ph = (t * 0.9 + i * 0.37) % 1;
            const d = lerp(460, 150, ph);
            return (
              <g key={i} transform={`translate(${540 - vx * d} ${SOL - 230 - vy * d}) rotate(${ang})`} opacity={rafale * Math.sin(Math.PI * ph) * 0.9}>
                <FlecheVent trace={1} />
              </g>
            );
          })}
          <AuSol x={540 + dx} scale={lerp(0.42, 0.3, stable)} opacity={vent}>
            <Bonhomme pose={P({...PENCHE, penche: bal}, pose('debout'), stable)} couleur={stable > 0.5 ? C.blanc : C.gris} halo={stable > 0.5} />
          </AuSol>
        </>
      )}
    </>
  );
};

// ——— Scène 10 : assis pour être enseigné, bâti — des briques or s'empilent autour ——————————
const BRIQUES: [number, number][] = [];
for (let r = 0; r < 6; r++) for (const c of [-1, 1]) for (let k = 0; k < 2; k++) BRIQUES.push([c * (200 + k * 64 + (r % 2) * 32), r]);
const Scene10: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s10 + 0.1, T.s10 + 1.2);
  const a = A.assis - 0.2;
  const b = A.maturefin;
  const toit = prog(t, b - 0.03, b + 0.8);
  const s = 0.48;
  return (
    <>
      <Lueur x={540} y={SOL - 170} rx={250} ry={190} couleur={C.or} o={0.03 * e + 0.07 * prog(t, a, b)} />
      <AuSol x={540} scale={s} opacity={e}>
        <Trait d="M -40 -150 L 120 -150 M -30 -150 L -30 0 M 110 -150 L 110 0" couleur={C.gris} ep={10} />
        <g transform="translate(0 -150)">
          <Bonhomme pose={ASSIS} halo />
        </g>
      </AuSol>
      {BRIQUES.map(([x, r], i) => {
        const ti = lerp(a, b, i / BRIQUES.length);
        const o = prog(t, ti, ti + 0.35);
        return o > 0 ? (
          <rect key={i} x={540 + x - 29} y={SOL - 40 - r * 42 - (1 - o) * 30} width={58} height={34} rx={4} fill={C.or} fillOpacity={0.12} stroke={C.or} strokeWidth={3} opacity={o} style={{filter: `drop-shadow(0 0 6px ${C.or})`}} />
        ) : null;
      })}
      {toit > 0 && (
        <g style={{filter: `drop-shadow(0 0 8px ${C.or})`}}>
          <path d={`M ${540 - 330} ${SOL - 262} L 540 ${SOL - 470} L ${540 + 330} ${SOL - 262}`} stroke={C.or} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - toit} />
        </g>
      )}
    </>
  );
};

// ——— Scène 10 b : des hommes donnés comme des dons ; l'unité de la foi ——————————
const Scene10b: React.FC<{t: number}> = ({t}) => {
  const u = prog(t, A.unite - 0.03, A.unite + 1.0);
  return (
    <>
      <Cinq t={t} d0={T.s10b} allume={(i) => prog(t, A.humains2 - 0.03 + 0.2 * i, A.humains2 + 0.4 + 0.2 * i)} s={0.3} />
      {u > 0 && (
        <g style={{filter: `drop-shadow(0 0 8px ${C.or})`}}>
          <path d={`M ${RANG5[0]} ${SOL - 250} L ${RANG5[4]} ${SOL - 250}`} stroke={C.or} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - u} opacity={0.85} />
        </g>
      )}
    </>
  );
};

// ——— Scène 11 : les quatre piliers qui soutiennent un toit ——————————————————
const PILIERS: [string, string[]][] = [
  ['priere', ['PRIÈRE']],
  ['communion', ['COMMUNION']],
  ['fraction', ['FRACTION', 'DU PAIN']],
  ['enseign', ['ENSEIGNEMENT']],
];
const XP = [210, 420, 660, 870];
const Scene11: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s11 + 0.2, T.s11 + 1.2);
  const toit = prog(t, A.piliers - 0.03, A.piliers + 0.9);
  const hP = 330;
  return (
    <>
      <Lueur x={540} y={SOL - 200} rx={420} ry={200} couleur={C.or} o={0.07 * toit} />
      <g opacity={e} style={{filter: `drop-shadow(0 0 6px ${C.or}88)`}}>
        <rect x={130} y={SOL - 18} width={820} height={18} rx={3} fill={C.or} fillOpacity={0.08} stroke={C.or} strokeWidth={3} opacity={0.7} />
      </g>
      {PILIERS.map(([an, lab], i) => {
        const p = prog(t, A[an] - 0.03, A[an] + 0.6);
        return (
          <g key={i} opacity={p}>
            <g style={{filter: `drop-shadow(0 0 7px ${C.or})`}}>
              <rect x={XP[i] - 30} y={SOL - 18 - hP * p} width={60} height={hP * p} fill={C.or} fillOpacity={0.1} stroke={C.or} strokeWidth={4} />
              <rect x={XP[i] - 42} y={SOL - 18 - hP * p - 16} width={84} height={16} rx={3} fill="none" stroke={C.or} strokeWidth={4} />
            </g>
            {lab.map((l, j) => (
              <Mot key={j} x={XP[i]} y={SOL + 56 + j * 30} t={l} couleur={C.or} taille={22} o={0.9} esp={0.1} />
            ))}
          </g>
        );
      })}
      {toit > 0 && (
        <g style={{filter: `drop-shadow(0 0 9px ${C.or})`}}>
          <path
            d={`M 120 ${SOL - 18 - hP - 16} L 960 ${SOL - 18 - hP - 16} L 540 ${SOL - 18 - hP - 170} Z`}
            fill={C.or}
            fillOpacity={0.08 * toit}
            stroke={C.or}
            strokeWidth={5}
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - toit}
          />
        </g>
      )}
    </>
  );
};

// ——— Scène 11 b : l'autorité spirituelle établie sur toi ——————————————————
const Scene11b: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s11b + 0.1, T.s11b + 1.0);
  const au = prog(t, A.autorites - 0.03, A.autorites + 0.8);
  return (
    <>
      <Lueur x={600} y={SOL - 250} rx={200} ry={260} couleur={C.or} o={0.1 * au} />
      <AuSol x={680} scale={0.56} opacity={au}>
        <Bonhomme pose={BERGER} couleur={C.or} halo sens={-1} />
      </AuSol>
      <AuSol x={460} scale={0.44} opacity={e}>
        <Bonhomme pose={P(pose('debout'), LEVE_TETE, au)} halo />
      </AuSol>
    </>
  );
};

// ——— Scène 12 : dix haut-parleurs gris ; un seul s'allume en or, les autres se taisent ——————
const HP: [number, number][] = [0, 1].flatMap((r) => [0, 1, 2, 3, 4].map((c) => [170 + c * 185, 880 + r * 260] as [number, number]));
const Scene12: React.FC<{t: number}> = ({t}) => {
  const choisi = 7;
  const un = prog(t, A.un - 0.03, A.un + 0.6);
  return (
    <>
      <Lueur x={HP[choisi][0]} y={HP[choisi][1]} rx={150} ry={120} couleur={C.or} o={0.12 * un} />
      {HP.map(([x, y], i) => {
        const o = prog(t, T.s12 + 0.1 + 0.06 * i, T.s12 + 0.6 + 0.06 * i);
        const moi = i === choisi;
        const parle = moi ? 0.5 + 0.5 * Math.sin(t * 7) : (1 - un) * (0.5 + 0.5 * Math.sin(t * 6 + i * 1.7));
        return (
          <EnLAir key={i} x={x} y={y} scale={1.5} opacity={o * (moi ? 1 : lerp(1, 0.4, un))}>
            <HautParleur couleur={moi && un > 0.3 ? C.or : C.gris} ondes={parle} />
          </EnLAir>
        );
      })}
    </>
  );
};

// ——— Scène 13 : brebis et berger, une ligne de lumière les relie ——————————————
const TROUPEAU: [number, number][] = [
  [110, 0.85],
  [250, 0.9],
  [390, 0.85],
  [530, 0.95],
];
const Scene13: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s13 + 0.1, T.s13 + 1.2);
  const ber = prog(t, A.berger - 0.03, A.berger + 0.7);
  const lien = prog(t, A.voixberger - 0.03, A.voixberger + 0.9);
  const xb = 820;
  return (
    <>
      {TROUPEAU.map(([x, s], i) => (
        <AuSol key={i} x={x} scale={s} opacity={prog(t, T.s13 + 0.15 * i, T.s13 + 0.8 + 0.15 * i)}>
          <Brebis trace={e} />
        </AuSol>
      ))}
      <Lueur x={xb} y={SOL - 200} rx={140} ry={220} couleur={C.or} o={0.08 * ber} />
      <AuSol x={xb} scale={0.5} opacity={ber}>
        <Bonhomme pose={BERGER} couleur={C.or} halo sens={-1} />
      </AuSol>
      <AuSol x={xb - 92} scale={0.5} opacity={ber}>
        <g transform="translate(0 -40)">
          <Baton trace={ber} h={560} />
        </g>
      </AuSol>
      {lien > 0 && (
        <g style={{filter: `drop-shadow(0 0 8px ${C.or})`}}>
          <path d={`M ${530 + 70} ${SOL - 80} Q 620 ${SOL - 260} ${xb - 40} ${SOL - 250}`} stroke={C.or} strokeWidth={4} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lien} />
        </g>
      )}
    </>
  );
};

// ——— Scène 14 : la trompette ——————————————————————————————————————
const Scene14: React.FC<{t: number}> = ({t}) => {
  const tr = prog(t, T.s14 + 0.2, T.s14 + 1.4);
  const son = prog(t, A.trompette - 0.03, A.trompette + 0.6);
  return (
    <>
      <Lueur x={540} y={1060} rx={260} ry={120} couleur={C.or} o={0.06 * tr + 0.06 * son} />
      <EnLAir x={520} y={1060} scale={1.5} opacity={tr}>
        <Trompette trace={tr} />
      </EnLAir>
      {[0, 1, 2].map((k) => {
        const ph = (t * 0.8 + k / 3) % 1;
        return (
          <path
            key={k}
            d={`M ${790 + ph * 90} ${1060 - 90 - ph * 40} C ${830 + ph * 110} ${1060 - 30} ${830 + ph * 110} ${1060 + 30} ${790 + ph * 90} ${1060 + 90 + ph * 40}`}
            stroke={C.or}
            strokeWidth={4}
            fill="none"
            strokeLinecap="round"
            opacity={son * Math.sin(Math.PI * ph) * 0.7}
          />
        );
      })}
    </>
  );
};

// ——— Scène 15 : vagabond spirituel — il erre, la boussole tourne dans le vide ——————————
const Scene15: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s15 + 0.1, T.s15 + 1.2);
  const x = 540 + Math.sin((t - T.s15) * 0.5) * 260;
  const sens = Math.cos((t - T.s15) * 0.5) >= 0 ? 1 : -1;
  return (
    <>
      {/* « carte sans chemin » : quelques tronçons au sol qui ne mènent nulle part */}
      {[
        [120, 40, 230, 70],
        [380, 110, 500, 80],
        [640, 50, 760, 100],
        [860, 120, 980, 60],
      ].map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={SOL + y1} x2={x2} y2={SOL + y2} stroke={C.gris} strokeWidth={2} strokeDasharray="10 12" opacity={0.3 * e} />
      ))}
      <EnLAir x={540} y={1000} scale={1.1} opacity={e}>
        <Boussole trace={e} angle={(t - T.s15) * 160 + Math.sin(t * 2) * 50} />
      </EnLAir>
      <AuSol x={x} scale={0.42} opacity={e}>
        <Bonhomme pose={marche(t * 5)} couleur={C.gris} sens={sens} />
      </AuSol>
      <Mot x={540} y={790} t="SANS REPÈRE" couleur={C.gris} taille={40} o={prog(t, A.repere - 0.03, A.repere + 0.2)} ecrit={prog(t, A.repere - 0.03, A.repere + 0.6)} />
      <Mot x={540} y={860} t="SANS COUVERTURE" couleur={C.gris} taille={40} o={prog(t, A.couverture - 0.03, A.couverture + 0.2)} ecrit={prog(t, A.couverture - 0.03, A.couverture + 0.7)} />
    </>
  );
};

// ——— Scène 16 : « QUI TE CONNAÎT ? » seul, en or, au centre ——————————————
const Scene16: React.FC<{t: number}> = ({t}) => <Mot x={540} y={980} t="QUI TE CONNAÎT ?" couleur={C.or} taille={70} o={prog(t, A.connait - 0.03, A.connait + 0.3)} esp={0.12} />;

// ——— Scène 17 : les réseaux sociaux — dizaines de pasteurs en direct, puis la fiche de profil ——————
const GRILLE: [number, number][] = [0, 1, 2, 3, 4].flatMap((r) => [0, 1, 2, 3].map((c) => [-120 + c * 80, -240 + r * 100] as [number, number]));
const Scene17: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s17 + 0.1, T.s17 + 1.0);
  const fiche = prog(t, A.enligne2 - 0.03, A.enligne2 + 0.5);
  const cy = 1000;
  const ligne = (y: number, txt: string, a: number) => (
    <text x={540} y={cy + y} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={22} letterSpacing="0.06em" fill={C.texte} opacity={prog(t, a - 0.03, a + 0.25)}>
      {txt}
    </text>
  );
  return (
    <>
      <EnLAir x={540} y={cy} scale={1} opacity={e}>
        <Telephone trace={e} />
      </EnLAir>
      <g opacity={e * (1 - fiche)}>
        {GRILLE.map(([x, y], i) => {
          const o = prog(t, T.s17 + 0.3 + i * 0.07, T.s17 + 0.6 + i * 0.07);
          const live = 0.6 + 0.4 * Math.sin(t * 5 + i);
          return (
            <g key={i} transform={`translate(${540 + x} ${cy + y})`} opacity={o}>
              <circle cx={0} cy={-14} r={11} fill={C.gris} opacity={0.85} />
              <path d="M -20 20 C -20 0 20 0 20 20 Z" fill={C.gris} opacity={0.85} />
              <rect x={-20} y={26} width={40} height={14} rx={3} fill={C.rouge} opacity={0.85 * live} />
              <text x={0} y={37} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={10} fill="#05070B">
                LIVE
              </text>
            </g>
          );
        })}
      </g>
      {fiche > 0 && (
        <g opacity={fiche}>
          <circle cx={540} cy={cy - 170} r={46} fill="none" stroke={C.gris} strokeWidth={4} />
          <circle cx={540} cy={cy - 182} r={16} fill={C.gris} />
          <path d={`M ${540 - 28} ${cy - 140} C ${540 - 28} ${cy - 166} ${540 + 28} ${cy - 166} ${540 + 28} ${cy - 140}`} fill={C.gris} />
          {ligne(-60, 'PÈRE SPIRITUEL : EN LIGNE', A.enligne2 + 0.1)}
          <line x1={400} y1={cy - 20} x2={680} y2={cy - 20} stroke={C.gris} strokeWidth={1} opacity={0.4 * fiche} />
          {ligne(30, 'TÊTE-À-TÊTE : 0', A.tete)}
          <line x1={400} y1={cy + 70} x2={680} y2={cy + 70} stroke={C.gris} strokeWidth={1} opacity={0.4 * prog(t, A.tete, A.tete + 0.3)} />
          {ligne(120, 'IL TE CONNAÎT : NON', A.connaitpas)}
        </g>
      )}
    </>
  );
};

// ——— Scène 18 : l'orgueil — une couronne grise, il tourne le dos au berger ——————————————
const Scene18: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s18 + 0.1, T.s18 + 1.2);
  const c = prog(t, A.orgueil - 0.03, A.orgueil + 0.7);
  const s = 0.46;
  return (
    <>
      <AuSol x={840} scale={0.5} opacity={e * 0.85}>
        <Bonhomme pose={BERGER} couleur={C.or} sens={-1} />
      </AuSol>
      <AuSol x={840 - 92} scale={0.5} opacity={e * 0.85}>
        <g transform="translate(0 -40)">
          <Baton trace={e} h={560} />
        </g>
      </AuSol>
      <AuSol x={380} scale={s} opacity={e}>
        <Bonhomme pose={DOS} couleur={C.gris} sens={-1} />
      </AuSol>
      <EnLAir x={380 - 4} y={SOL - HB * s - 30} scale={0.9} opacity={c}>
        <Couronne trace={c} />
      </EnLAir>
      <Mot x={540} y={800} t="ORGUEIL" couleur={C.rouge} taille={52} o={c} esp={0.2} />
    </>
  );
};

// ——— Scène 18 b : il a donné les uns comme pasteurs pour notre perfectionnement ——————————
const Scene18b: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s18b + 0.1, T.s18b + 1.2);
  const p = prog(t, A.pasteurs2 - 0.03, A.pasteurs2 + 0.8);
  return (
    <>
      <Lueur x={540} y={SOL - 200} rx={300} ry={200} couleur={C.or} o={0.04 * e + 0.08 * p} />
      <AuSol x={680} scale={0.52} opacity={e}>
        <Bonhomme pose={BERGER} couleur={C.or} halo sens={-1} />
      </AuSol>
      <AuSol x={680 - 96} scale={0.52} opacity={e}>
        <g transform="translate(0 -40)">
          <Baton trace={e} h={560} />
        </g>
      </AuSol>
      <AuSol x={400} scale={0.44} opacity={e}>
        <Bonhomme pose={P(pose('debout'), LEVE_TETE, p)} halo />
      </AuSol>
    </>
  );
};

// ——— Scène 19 : tu es saint, juste et parfait en Christ ——————————————————
const Scene19: React.FC<{t: number}> = ({t}) => {
  const lum = lerp(0.35, 1, Math.max(prog(t, A.saint - 0.03, A.saint + 0.6) * 0.45, prog(t, A.juste - 0.03, A.juste + 0.6) * 0.72, prog(t, A.parfait - 0.03, A.parfait + 0.8)));
  const o = prog(t, T.s19, T.s19 + 0.8);
  return (
    <>
      <Rayon id="r19" x={540} yBas={SOL} intensite={lum * o} largeurHaut={160} largeurBas={900} />
      <AuSol x={540} scale={0.62} opacity={o}>
        <Bonhomme pose={P(pose('debout'), LEVE_TETE, prog(t, A.saint - 0.03, A.saint + 0.8))} halo />
      </AuSol>
    </>
  );
};

export const Predication06: React.FC = () => {
  usePolice();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const scene =
    t < T.s2 ? <Scene1 t={t} />
    : t < T.s3 ? <Scene2 t={t} />
    : t < T.s4 ? <Scene3 t={t} />
    : t < T.s5 ? <Scene4 t={t} />
    : t < T.s6 ? <Scene5 t={t} />
    : t < T.s7 ? <Scene6 t={t} />
    : t < T.s8 ? <Scene7 t={t} />
    : t < T.s9 ? <Scene8 t={t} />
    : t < T.s10 ? <Scene9 t={t} />
    : t < T.s10b ? <Scene10 t={t} />
    : t < T.s11 ? <Scene10b t={t} />
    : t < T.s11b ? <Scene11 t={t} />
    : t < T.s12 ? <Scene11b t={t} />
    : t < T.s13 ? <Scene12 t={t} />
    : t < T.s14 ? <Scene13 t={t} />
    : t < T.s15 ? <Scene14 t={t} />
    : t < T.s16 ? <Scene15 t={t} />
    : t < T.s17 ? <Scene16 t={t} />
    : t < T.s18 ? <Scene17 t={t} />
    : t < T.s18b ? <Scene18 t={t} />
    : t < T.s19 ? <Scene18b t={t} />
    : t < CARTE ? <Scene19 t={t} />
    : null;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < CARTE && (
        <Scene
          overlay={
            <>
              <CarteVerset phrases={PHRASES} ref_="ÉPHÉSIENS 4:11-12" yCentre={760} hauteur={470} />
              <CarteVerset phrases={PHRASES} ref_="ÉPHÉSIENS 4:12#1" yCentre={780} hauteur={340} />
              <CarteVerset phrases={PHRASES} ref_="ÉPHÉSIENS 4:12#2" yCentre={760} hauteur={340} />
              <CarteVerset phrases={PHRASES} ref_="ÉPHÉSIENS 4:13" yCentre={740} hauteur={420} />
            </>
          }
        >
          {scene}
        </Scene>
      )}
      <FonduNoir coupures={Object.values(T).concat([CARTE])} debut={0} finNoir={NOIR} />
      <TexteHaut phrases={PHRASES} coupure={CARTE - 0.05} />
      <RefOr texte="ÉPHÉSIENS 4:14" de={A.emporte + 0.07} a={finPhrase(A.emporte)} top={530} />
      <BandeauMeditation fin={CARTE} />
      <CarteMidigrad debut={CARTE} />
    </AbsoluteFill>
  );
};
