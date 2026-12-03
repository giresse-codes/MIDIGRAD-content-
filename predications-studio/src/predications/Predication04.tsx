import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import data from '../p04.json';
import {AuSol, EnLAir, Scene} from '../components/Scene';
import {Bonhomme, calculer, melange, Pose, POSES} from '../components/Bonhomme';
import {
  Armoire,
  Bible,
  Chaine,
  Coeur,
  Croix,
  Eglise,
  Goutte,
  Interrogation,
  MatSerpent,
  Piece,
  Rature,
  Rayon,
  SerpentSol,
  Tombeau,
} from '../components/IconeNeon';
import {CarteVerset, Phrase, RefOr, TexteHaut, usePolice} from '../components/Texte';
import {CARTE_DUREE, CarteMidigrad, FonduNoir} from '../components/CarteMidigrad';
import {BandeauMeditation} from '../components/BandeauMeditation';
import {C, clamp01, H, lerp, MONO, prog, SOL} from '../style';

// « Tetelestai » — méditation n° 4 (Apôtre Paris Talla)
const A = data.ancres as Record<string, number>;
const PHRASES = data.phrases as Phrase[];
/** instant (s) du premier mot `mot` dit après `apres` */
const M = (mot: string, apres = 0) => {
  for (const p of PHRASES) for (const l of p.lines) for (const w of l) if (w.s >= apres && w.t.replace(/[^\p{L}\d]/gu, '') === mot) return w.s;
  throw new Error(`mot introuvable : ${mot}`);
};
/** fin (s) de la phrase qui contient l'instant `s` */
const finPhrase = (s: number) => PHRASES.find((p) => p.start <= s + 0.01 && p.end >= s)!.end;

// coupures de scène (fondu par le noir), en secondes
export const T = {
  s2: A.scene2 - 0.25, // Bienvenue à Tetelestai
  s3: A.scene3 - 0.2, // pourquoi l'enfer ?
  s4: A.scene4 - 0.2, // la liste des péchés
  s5: A.scene5 - 0.2, // qui ne ment pas ?
  s6: A.scene6 - 0.2, // maturité dans l'hypocrisie
  s7: A.scene7 - 0.2, // celui qui croit / celui qui ne pèche pas
  s8: A.scene8 - 0.2, // l'échange de places
  s9: A.scene9 - 0.2, // le sang, la monnaie
  s10: A.scene10 - 0.2, // t'encourager à pécher ?
  s11: A.scene11 - 0.2, // il regarde le cœur
  s12: A.scene12 - 0.2, // sépulcres blanchis
  s13: A.scene13 - 0.2, // le placard
  s14: A.scene14 - 0.2, // le serpent d'airain
  s16: A.scene16 - 0.2, // la grâce, puis les deux groupes (sans coupure)
  s18: A.scene18 - 0.2, // ce n'était pas un spectacle
  s19: A.scene19 - 0.2, // Jean 3:36 (reprise)
  s20: A.scene20 - 0.2, // les trois églises
  s21: A.personne - 0.2, // « Personne. »
  s22: A.scene22 - 0.2, // est-ce que tu crois ?
  s23: A.scene23 - 0.2, // saints, justes, parfaits
};
export const FIN_VOIX = data.finVoix;
export const CARTE = FIN_VOIX + 1.4; // on laisse lire « AMEN. », puis carte MIDIGRAD (3 s) — même valeur que mixer.py
export const NOIR = CARTE + CARTE_DUREE; // puis 1 s de noir
export const DUREE = NOIR + 1;

const pose = (nom: keyof typeof POSES) => POSES[nom];
const P = (a: Pose, b: Pose, t: number) => melange(a, b, t);
const FACE: Pose = {penche: 6, tete: 10, brasG: [-6, 0], brasD: [22, -10], jambeG: [-6, 0], jambeD: [6, 0]};
const TETE_BASSE: Pose = {penche: 10, tete: 30, brasG: [-6, 2], brasD: [6, -2], jambeG: [-5, 0], jambeD: [5, 0]};
const LEVE_TETE: Pose = {penche: -5, tete: -18, brasG: [-12, 4], brasD: [12, -4], jambeG: [-6, 0], jambeD: [6, 0]};
const PRECHE: Pose = {penche: -2, tete: -6, brasG: [-8, 0], brasD: [130, 10], jambeG: [-7, 0], jambeD: [7, 0]};

const Lueur: React.FC<{x: number; y: number; rx: number; ry: number; couleur: string; o: number; flou?: number}> = ({x, y, rx, ry, couleur, o, flou = 40}) =>
  o > 0 ? <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={couleur} opacity={o} style={{filter: `blur(${flou}px)`}} /> : null;

/** texte SVG monospace centré sur (x, y) */
const Mot: React.FC<{x: number; y: number; t: string; couleur: string; taille: number; o: number; esp?: number}> = ({x, y, t, couleur, taille, o, esp = 0.14}) =>
  o > 0 ? (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontFamily={MONO}
      fontWeight={700}
      fontSize={taille}
      letterSpacing={`${esp}em`}
      fill={couleur}
      opacity={o}
      style={{filter: `drop-shadow(0 0 10px ${couleur}66)`}}
    >
      {t}
    </text>
  ) : null;

// ——— Scène 1 : Jean 3:36, croix or derrière la carte ——————————————————
const Scene1: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, 0.2, 2.6);
  return (
    <>
      <Lueur x={540} y={SOL - 260} rx={260} ry={320} couleur={C.or} o={0.07 * c} />
      <AuSol x={540} opacity={0.6 * c}>
        <Croix trace={c} h={560} />
      </AuSol>
    </>
  );
};

// ——— Scène 2 : Bienvenue à Tetelestai — Bible ouverte, « TOUT EST ACCOMPLI » ——————
const Scene2: React.FC<{t: number}> = ({t}) => {
  const b = prog(t, T.s2 + 0.3, T.s2 + 2.0);
  return (
    <>
      <Lueur x={540} y={SOL - 120} rx={300} ry={160} couleur={C.or} o={0.06 * b} />
      <AuSol x={540} scale={1.5} opacity={b}>
        <Bible trace={b} />
      </AuSol>
    </>
  );
};
/** « TOUT EST ACCOMPLI » en petit, en or, sous TETELESTAI (non dit par la voix : sous-titre de l'émission) */
const ToutEstAccompli: React.FC<{t: number}> = ({t}) => {
  const fin = finPhrase(A.tetelestai);
  const o = prog(t, A.tetelestai + 0.7, A.tetelestai + 1.3) * (1 - prog(t, fin - 0.3, fin));
  if (o <= 0) return null;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 440, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 27, letterSpacing: '0.24em', textIndent: '0.24em', color: C.or, opacity: 0.85 * o, textShadow: `0 0 12px ${C.or}55`}}>
        TOUT EST ACCOMPLI
      </div>
    </AbsoluteFill>
  );
};

// ——— Scène 3 : pourquoi l'enfer ? ———————————————————————————————
const Scene3: React.FC<{t: number}> = ({t}) => (
  <>
    <Lueur x={540} y={H + 60} rx={620} ry={260} couleur={C.rouge} o={0.1 * prog(t, T.s3, T.s3 + 1.2)} />
    <AuSol x={540} scale={0.9} opacity={prog(t, T.s3, T.s3 + 0.6)}>
      <Bonhomme pose={P(pose('debout'), {...TETE_BASSE, penche: 3, tete: 14}, prog(t, A.enfer - 0.6, A.enfer + 0.6))} halo />
    </AuSol>
  </>
);

// ——— Scène 4 : la liste des péchés (mots rouges un par un, puis effacés) ——————
const PECHES: [string, string][] = [
  ['VOLER', 'vole'],
  ['MENTIR', 'ment'],
  ['TUER', 'tue'],
  ['FORNICATION', 'fornication'],
  ['ADULTÈRE', 'adultere'],
];
const Scene4: React.FC<{t: number}> = ({t}) => {
  const efface = prog(t, A.liste - 1.6, A.liste - 0.2);
  return (
    <>
      {PECHES.map(([m, a], i) => (
        <Mot key={m} x={540} y={800 + i * 96} t={m} couleur={C.rouge} taille={48} o={prog(t, A[a] - 0.25, A[a] + 0.15) * (1 - efface)} />
      ))}
      <AuSol x={540} scale={0.42} opacity={0.85 * prog(t, T.s4, T.s4 + 0.6)}>
        <Bonhomme pose={TETE_BASSE} halo />
      </AuSol>
    </>
  );
};

// ——— Scène 5 : qui ne ment pas… ? — un point rouge au cœur de chacun ——————
const RANG5 = [180, 360, 540, 720, 900];
const Scene5: React.FC<{t: number}> = ({t}) => {
  const tPers = M('PERSONNE', A.d5);
  const baisse = prog(t, tPers - 0.2, tPers + 1.0);
  const ps = P(pose('debout'), TETE_BASSE, baisse);
  const k = calculer(ps);
  const cx = lerp(k.hanche[0], k.epaule[0], 0.82) + 10;
  const cy = lerp(k.hanche[1], k.epaule[1], 0.82);
  return (
    <>
      {RANG5.map((x, i) => {
        const d = prog(t, A[`d${i + 1}`] - 0.1, A[`d${i + 1}`] + 0.4);
        return (
          <AuSol key={i} x={x} scale={0.5} opacity={(0.95 - 0.05 * (i % 2)) * prog(t, T.s5, T.s5 + 0.6)}>
            <Bonhomme pose={ps} couleur={C.gris} sens={i < 2 ? 1 : i > 2 ? -1 : 1} />
            {d > 0 && (
              <g opacity={d} style={{filter: `drop-shadow(0 0 8px ${C.rouge}) drop-shadow(0 0 20px ${C.rouge}88)`}}>
                <circle cx={(i > 2 ? -1 : 1) * cx} cy={cy} r={17} fill={C.rouge} />
              </g>
            )}
          </AuSol>
        );
      })}
    </>
  );
};

// ——— Scène 6 : « un peu plus de maturité dans l'hypocrisie » ——————————
const Scene6: React.FC<{t: number}> = ({t}) => {
  const eteint = prog(t, A.obscurite - 0.1, A.obscurite + 0.8);
  const ombre = prog(t, A.obscurite + 0.4, A.obscurite + 1.4);
  const preche = prog(t, A.preche - 0.4, A.preche + 0.6);
  return (
    <>
      <AuSol x={330} scale={0.72} opacity={prog(t, T.s6, T.s6 + 0.6)}>
        <Bonhomme pose={FACE} halo />
      </AuSol>
      {/* son ombre au sol devient rouge */}
      <ellipse cx={730} cy={SOL + 6} rx={150} ry={16} fill={C.rouge} opacity={0.42 * ombre} style={{filter: 'blur(6px)'}} />
      <Lueur x={730} y={SOL - 260} rx={170} ry={290} couleur={C.blanc} o={0.07 * (1 - eteint) * prog(t, T.s6, T.s6 + 0.8)} />
      <AuSol x={730} scale={0.72} opacity={prog(t, T.s6, T.s6 + 0.6)}>
        <g style={{filter: `drop-shadow(0 0 ${2 + 22 * (1 - eteint)}px rgba(244,246,249,${0.75 * (1 - eteint)}))`}}>
          <Bonhomme pose={P({...FACE, penche: -2, tete: -6}, PRECHE, preche)} couleur={C.gris} sens={-1} />
        </g>
      </AuSol>
    </>
  );
};

// ——— Scène 7 : « celui qui croit au Fils », pas « celui qui ne pèche pas » ——————
const Scene7: React.FC<{t: number}> = ({t}) => {
  const bible = prog(t, T.s7 + 0.2, T.s7 + 1.6) * (1 - prog(t, A.croit - 0.6, A.croit));
  const g = prog(t, A.croit - 0.1, A.croit + 0.4);
  const d = prog(t, A.peche - 0.1, A.peche + 0.4);
  const x = prog(t, A.pechepas, A.pechepas + 0.9);
  return (
    <>
      <AuSol x={540} scale={1.1} opacity={bible}>
        <Bible trace={bible} />
      </AuSol>
      <Mot x={280} y={960} t="CELUI QUI" couleur={C.or} taille={36} o={g} />
      <Mot x={280} y={1020} t="CROIT AU FILS" couleur={C.or} taille={36} o={g} />
      <Mot x={800} y={960} t="CELUI QUI NE" couleur={C.texte} taille={36} o={d * (1 - 0.35 * x)} />
      <Mot x={800} y={1020} t="PÈCHE PAS" couleur={C.texte} taille={36} o={d * (1 - 0.35 * x)} />
      {x > 0 && (
        <g transform="translate(800 978)">
          <Rature trace={x} l={300} h={140} />
        </g>
      )}
      <line x1={540} y1={900} x2={540} y2={1060} stroke={C.gris} strokeWidth={2} opacity={0.35 * Math.min(g, d)} />
    </>
  );
};

// ——— Scène 8 : il a pris ma place de pécheur, m'a donné sa place de saint ——————
const Scene8: React.FC<{t: number}> = ({t}) => {
  const u = prog(t, A.place1 - 0.2, A.saint1 + 1.0); // échange lent
  const o = prog(t, T.s8, T.s8 + 0.6);
  const og = prog(t, T.s8 + 0.4, T.s8 + 1.4);
  const xa = 330;
  const xb = 750;
  return (
    <>
      <Lueur x={lerp(xb, xa, u)} y={SOL - 230} rx={170} ry={260} couleur={C.or} o={0.08 * og} />
      <AuSol x={lerp(xa, xb, u)} y={Math.sin(u * Math.PI) * 24} scale={0.68} opacity={o}>
        <Bonhomme pose={P(TETE_BASSE, LEVE_TETE, u)} halo />
      </AuSol>
      <AuSol x={lerp(xb, xa, u)} scale={0.68} opacity={og}>
        <g style={{filter: `drop-shadow(0 0 16px ${C.or}aa)`}}>
          <Bonhomme pose={pose('debout')} couleur={C.or} />
        </g>
      </AuSol>
    </>
  );
};

// ——— Scène 9 : son sang a été versé ; la foi, la monnaie ——————————————
const Scene9: React.FC<{t: number}> = ({t}) => {
  const croix = prog(t, T.s9 + 0.1, T.s9 + 1.4);
  const chute = clamp01((t - A.sang) / 1.3);
  const goutte = prog(t, A.sang - 0.1, A.sang + 0.3) * (1 - prog(t, A.expier, A.expier + 0.5));
  const lumiere = prog(t, A.expier + 0.3, A.expier + 1.4);
  const piece = prog(t, A.monnaie - 0.1, A.monnaie + 1.0);
  const yG = lerp(SOL - 330, SOL - 4, chute * chute);
  return (
    <>
      <Lueur x={540} y={SOL - 240} rx={230} ry={290} couleur={C.or} o={0.08 * croix + 0.06 * lumiere} />
      <AuSol x={540} opacity={croix}>
        <Croix trace={croix} h={480} />
      </AuSol>
      {goutte > 0 && (
        <EnLAir x={540} y={yG} scale={0.6} opacity={goutte}>
          <Goutte />
        </EnLAir>
      )}
      <Lueur x={540} y={SOL} rx={160 + 60 * lumiere} ry={30} couleur={C.or} o={0.35 * lumiere} flou={14} />
      {piece > 0 && (
        <AuSol x={250} y={110} scale={1} opacity={piece}>
          <Piece trace={piece} />
        </AuSol>
      )}
    </>
  );
};

// ——— Scène 10 : est-ce que je t'encourage à pécher ? Non. ——————————————
const Scene10: React.FC<{t: number}> = ({t}) => {
  const q = prog(t, A.encourager - 0.5, A.encourager + 0.4) * (1 - prog(t, A.non - 0.05, A.non + 0.35));
  return (
    <>
      <AuSol x={540} scale={0.62} opacity={prog(t, T.s10, T.s10 + 0.6)}>
        <Bonhomme pose={P(pose('debout'), LEVE_TETE, prog(t, A.non, A.non + 1.2))} halo />
      </AuSol>
      {q > 0 && (
        <EnLAir x={540} y={1020} scale={0.95} opacity={q}>
          <Interrogation trace={q} />
        </EnLAir>
      )}
    </>
  );
};

// ——— Scène 11 : il regarde le cœur ———————————————————————————————
const Scene11: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, T.s11 + 0.2, T.s11 + 1.8);
  return (
    <>
      <Rayon id="r11" x={540} yBas={SOL} intensite={prog(t, A.coeur - 0.2, A.coeur + 1.6)} largeurHaut={70} largeurBas={460} />
      <AuSol x={540} y={30} scale={1.45} opacity={c} reflet={0.2}>
        <Coeur couleur={C.blanc} trace={c} />
      </AuSol>
    </>
  );
};

// ——— Scène 12 : sépulcres blanchis ——————————————————————————————
const Scene12: React.FC<{t: number}> = ({t}) => {
  const tb = prog(t, T.s12 + 0.2, T.s12 + 1.8);
  return (
    <>
      <AuSol x={540} scale={1.15} opacity={tb}>
        <Tombeau trace={tb} fissures={prog(t, A.pourri - 0.4, A.pourri + 1.0)} />
      </AuSol>
      {[200, 880].map((x, i) => (
        <AuSol key={i} x={x} scale={0.48} opacity={0.8 * prog(t, A.sepulcres - 0.6, A.sepulcres + 0.4)}>
          <Bonhomme pose={{...FACE, penche: -3, tete: -8}} couleur={C.gris} sens={i ? -1 : 1} />
        </AuSol>
      ))}
    </>
  );
};

// ——— Scène 13 : la vie cachée, le placard ——————————————————————————
const ouverture = (t: number, a: number) => prog(t, a - 0.1, a + 0.7) * (1 - prog(t, a + 2.0, a + 2.8));
const Scene13: React.FC<{t: number}> = ({t}) => {
  const o = Math.max(ouverture(t, A.cachee), ouverture(t, A.placard - 0.4));
  return (
    <>
      <AuSol x={330} scale={0.72} opacity={prog(t, T.s13, T.s13 + 0.6)}>
        <Bonhomme pose={PRECHE} couleur={C.gris} />
      </AuSol>
      <AuSol x={760} scale={1.05} opacity={prog(t, T.s13 + 0.2, T.s13 + 1.0)}>
        <Armoire trace={prog(t, T.s13 + 0.2, T.s13 + 1.6)} ouvert={0.75 * o} />
      </AuSol>
    </>
  );
};

// ——— Scène 14 : le serpent d'airain ——————————————————————————————
const Scene14: React.FC<{t: number}> = ({t}) => {
  const bas = prog(t, A.nousmemes - 0.6, A.nousmemes + 0.4) * (1 - prog(t, A.jc - 0.4, A.jc + 0.6));
  const baisse2 = prog(t, A.otes, A.otes + 1.0) * (1 - prog(t, A.releve - 0.1, A.releve + 0.9));
  const leve = Math.max(prog(t, A.jc - 0.4, A.jc + 0.6) * (1 - prog(t, A.otes, A.otes + 1.0)), prog(t, A.releve - 0.1, A.releve + 0.9));
  const mat = prog(t, A.serpent - 0.1, A.serpent + 1.6);
  const rouges = prog(t, A.brulant - 0.3, A.brulant + 0.6) * (1 - prog(t, A.releve + 0.2, A.releve + 1.2));
  const approche = prog(t, A.otes + 0.3, A.mordu + 0.2);
  const ps = P(P(pose('debout'), TETE_BASSE, Math.max(bas, baisse2)), LEVE_TETE, leve);
  return (
    <>
      <Lueur x={730} y={SOL - 250} rx={190} ry={290} couleur={C.or} o={0.08 * mat} />
      <AuSol x={330} scale={0.7} opacity={prog(t, T.s14, T.s14 + 0.6)}>
        <Bonhomme pose={ps} halo />
      </AuSol>
      {mat > 0 && (
        <AuSol x={730} opacity={mat}>
          <MatSerpent trace={mat} h={470} />
        </AuSol>
      )}
      {rouges > 0 && (
        <>
          <AuSol x={lerp(110, 215, approche)} scale={0.75} opacity={rouges}>
            <SerpentSol phase={t * 3} trace={rouges} />
          </AuSol>
          <AuSol x={930} scale={0.65} opacity={rouges * 0.85}>
            <g transform="scale(-1 1)">
              <SerpentSol phase={t * 2.4 + 1} trace={rouges} />
            </g>
          </AuSol>
        </>
      )}
    </>
  );
};

// ——— Scènes 16-17 : la grâce, puis les deux groupes ——————————————————
const GROUPE_A = [170, 280, 390];
const GROUPE_B = [690, 800, 910];
const Scene16: React.FC<{t: number}> = ({t}) => {
  const grace = prog(t, A.grace - 0.2, A.grace + 0.5) * (1 - prog(t, A.scene17 + 0.6, A.scene17 + 1.6));
  const lumGrace = prog(t, T.s16, T.s16 + 1.2) * (1 - prog(t, A.scene17 + 0.6, A.scene17 + 2.0));
  const groupes = prog(t, A.scene17 + 0.8, A.scene17 + 1.8);
  const monte = prog(t, A.ciel - 0.3, A.ciel + 2.0);
  const ombre = prog(t, A.enfer2 - 0.3, A.enfer2 + 1.0);
  return (
    <>
      <Rayon id="r16" x={540} yBas={SOL} intensite={lumGrace} largeurHaut={180} largeurBas={1000} />
      <Mot x={540} y={1060} t="GRÂCE" couleur={C.or} taille={110} o={grace} esp={0.22} />
      <AuSol x={540} scale={0.4} opacity={lumGrace}>
        <Bonhomme pose={LEVE_TETE} halo />
      </AuSol>
      {/* groupe qui monte vers la lumière */}
      <Rayon id="r17" x={280} yBas={SOL} intensite={monte} largeurHaut={80} largeurBas={420} />
      {GROUPE_A.map((x, i) => (
        <AuSol key={i} x={x} y={36 * monte} scale={0.48} opacity={groupes}>
          <Bonhomme pose={P(TETE_BASSE, LEVE_TETE, monte)} couleur={C.gris} />
        </AuSol>
      ))}
      {/* groupe qui reste dans l'ombre */}
      {GROUPE_B.map((x, i) => (
        <AuSol key={i} x={x} scale={0.48} opacity={groupes * lerp(0.95, 0.42, ombre)}>
          <Bonhomme pose={P({...FACE, penche: -3, tete: -8}, TETE_BASSE, ombre)} couleur={C.gris} sens={-1} />
        </AuSol>
      ))}
    </>
  );
};

// ——— Scène 18 : ce n'était pas un spectacle — la chaîne du péché ôtée ——————
const Scene18: React.FC<{t: number}> = ({t}) => {
  const croix = prog(t, T.s18 + 0.1, T.s18 + 1.5);
  const lum = lerp(0.25, 1, prog(t, A.spectacle - 0.5, A.ote + 1.0));
  const ch = prog(t, A.nonc + 0.2, A.nonc + 1.6);
  // fondu successif : le rouge s'efface AVANT le mot vert « ÔTÉ », puis le vert apparaît
  const rougeOut = prog(t, A.ote - 0.5, A.ote - 0.08);
  const vertIn = prog(t, A.ote, A.ote + 0.5);
  const casse = clamp01((t - A.ote) / 1.4);
  const pts: [number, number][] = [
    [-250, -14],
    [250, -14],
  ];
  const decal = (i: number, n: number) => ({dx: (i - n / 2) * 7 * casse, dy: -Math.sin((i / n) * Math.PI) * 30 * casse * (1 - casse), da: casse * (i % 2 ? 40 : -30), o: 1});
  return (
    <>
      <Rayon id="r18" x={540} yBas={SOL} intensite={lum * croix} largeurHaut={110} largeurBas={640} />
      <Lueur x={540} y={SOL - 240} rx={220} ry={290} couleur={C.or} o={0.1 * lum * croix} />
      <AuSol x={540} opacity={croix}>
        <Croix trace={croix} h={470} />
        {ch > 0 && rougeOut < 1 && (
          <g opacity={1 - rougeOut}>
            <Chaine points={pts} trace={ch} couleur={C.rouge} pas={32} l={38} />
          </g>
        )}
        {vertIn > 0 && (
          <g opacity={vertIn * (1 - prog(t, A.ote + 2.0, A.ote + 3.0))}>
            <Chaine points={pts} couleur={C.vert} pas={32} l={38} decal={decal} />
          </g>
        )}
      </AuSol>
    </>
  );
};

// ——— Scène 19 : Jean 3:36 (reprise) puis « il veut croire en lui-même » ——————
const Scene19: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, T.s19 + 0.1, T.s19 + 1.6);
  const tourne = prog(t, A.luimeme - 1.6, A.luimeme - 0.4);
  const sens = Math.cos(tourne * Math.PI);
  const g = prog(t, finPhrase(A.verset2) - 0.2, finPhrase(A.verset2) + 0.6);
  return (
    <>
      <Lueur x={540} y={SOL - 260} rx={250} ry={310} couleur={C.or} o={0.07 * c} />
      <AuSol x={540} opacity={0.6 * c}>
        <Croix trace={c} h={560} />
      </AuSol>
      <AuSol x={260} scale={0.55} opacity={0.9 * g}>
        <Bonhomme pose={P(FACE, TETE_BASSE, tourne)} couleur={C.gris} sens={Math.abs(sens) < 0.08 ? 0.08 * Math.sign(sens || 1) : sens} />
      </AuSol>
    </>
  );
};

// ——— Scène 20 : les trois églises ——————————————————————————————
const EGLISES: [number, string][] = [
  [270, 'eglise'],
  [540, 'pasteur'],
  [810, 'ceci'],
];
const Scene20: React.FC<{t: number}> = ({t}) => {
  const egal = prog(t, A.egales - 0.1, A.egales + 1.0);
  const lum = prog(t, A.foi2 - 0.2, A.foi2 + 1.8);
  return (
    <>
      <Rayon id="r20" x={540} yBas={SOL} intensite={lum} largeurHaut={160} largeurBas={980} />
      {EGLISES.map(([x, a], i) => {
        const g = prog(t, A[a] - 0.2, A[a] + 0.8);
        const s = lerp(0.85, 1.25, g * (1 - egal));
        return (
          <AuSol key={i} x={x} scale={s} opacity={prog(t, T.s20 + 0.2 * i, T.s20 + 0.8 + 0.2 * i)}>
            <Eglise trace={prog(t, T.s20 + 0.2 * i, T.s20 + 1.6 + 0.2 * i)} />
          </AuSol>
        );
      })}
    </>
  );
};

// ——— Scène 21 : « Personne. » seul au centre ——————————————————————
const Scene21: React.FC<{t: number}> = ({t}) => <Mot x={540} y={980} t="PERSONNE." couleur={C.texte} taille={64} o={prog(t, A.personne - 0.1, A.personne + 0.3)} esp={0.2} />;

// ——— Scène 22 : est-ce que tu crois en cet Évangile ? ——————————————————
const Scene22: React.FC<{t: number}> = ({t}) => {
  const lum = prog(t, A.vie - 0.3, A.vie + 1.4) * (1 - prog(t, A.maissi, A.maissi + 1.4));
  const tLie = M('LIÉ', A.maissi);
  const vout = prog(t, tLie - 0.4, tLie + 1.0);
  return (
    <>
      <Rayon id="r22" x={540} yBas={SOL} intensite={lum} largeurHaut={110} largeurBas={560} />
      <Lueur x={540} y={H + 60} rx={600} ry={240} couleur={C.rouge} o={0.09 * vout} />
      <AuSol x={540} scale={0.62} opacity={prog(t, T.s22, T.s22 + 0.6)}>
        <Bonhomme pose={P(P(pose('debout'), LEVE_TETE, lum), pose('voute'), vout)} halo />
      </AuSol>
    </>
  );
};

// ——— Scène 23 : saints, justes, parfaits. Amen. ———————————————————————
const RANG23 = [220, 380, 700, 860];
const Scene23: React.FC<{t: number}> = ({t}) => {
  const lum = lerp(0.4, 1, Math.max(prog(t, A.saints - 0.2, A.saints + 0.6) * 0.4, prog(t, A.justes - 0.2, A.justes + 0.6) * 0.7, prog(t, A.parfaits - 0.2, A.parfaits + 0.8)));
  const o = prog(t, T.s23, T.s23 + 0.8);
  return (
    <>
      <Rayon id="r23" x={540} yBas={SOL} intensite={lum * o} largeurHaut={160} largeurBas={1000} />
      <AuSol x={540} scale={0.6} opacity={o}>
        <Bonhomme pose={LEVE_TETE} halo />
      </AuSol>
      {RANG23.map((x, i) => (
        <AuSol key={i} x={x} scale={0.48} opacity={0.9 * prog(t, T.s23 + 0.3, T.s23 + 1.1)}>
          <Bonhomme pose={LEVE_TETE} couleur={C.gris} sens={x < 540 ? 1 : -1} />
        </AuSol>
      ))}
    </>
  );
};

export const Predication04: React.FC = () => {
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
    : t < T.s11 ? <Scene10 t={t} />
    : t < T.s12 ? <Scene11 t={t} />
    : t < T.s13 ? <Scene12 t={t} />
    : t < T.s14 ? <Scene13 t={t} />
    : t < T.s16 ? <Scene14 t={t} />
    : t < T.s18 ? <Scene16 t={t} />
    : t < T.s19 ? <Scene18 t={t} />
    : t < T.s20 ? <Scene19 t={t} />
    : t < T.s21 ? <Scene20 t={t} />
    : t < T.s22 ? <Scene21 t={t} />
    : t < T.s23 ? <Scene22 t={t} />
    : t < CARTE ? <Scene23 t={t} />
    : null;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < CARTE && (
        <Scene
          overlay={
            <>
              <CarteVerset phrases={PHRASES} ref_="JEAN 3:36" yCentre={680} hauteur={470} />
              <CarteVerset phrases={PHRASES} ref_="JEAN 3:36#2" yCentre={680} hauteur={420} />
            </>
          }
        >
          {scene}
        </Scene>
      )}
      <FonduNoir coupures={Object.values(T).concat([CARTE])} debut={0} finNoir={NOIR} />
      <TexteHaut phrases={PHRASES} coupure={CARTE - 0.05} />
      <ToutEstAccompli t={t} />
      <RefOr texte="MATTHIEU 23:27" de={A.sepulcres} a={finPhrase(A.pourri)} />
      <RefOr texte="NOMBRES 21:8-9" de={A.serpent} a={finPhrase(A.mordu)} />
      <RefOr texte="ÉPHÉSIENS 2:8-9" de={A.eph} a={finPhrase(A.vanter)} />
      <BandeauMeditation fin={CARTE} />
      <CarteMidigrad debut={CARTE} />
    </AbsoluteFill>
  );
};
