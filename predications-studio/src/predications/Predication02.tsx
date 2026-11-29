import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import data from '../p02.json';
import {AuSol, EnLAir, Scene} from '../components/Scene';
import {Bonhomme, calculer, marche, melange, Pose, POSES} from '../components/Bonhomme';
import {Bible, Coeur, Croix, Interrogation, NuagePensee, Porte, Rayon, Tablettes, TraitLoi} from '../components/IconeNeon';
import {CarteVerset, Phrase, TexteHaut, usePolice} from '../components/Texte';
import {CARTE_DUREE, CarteMidigrad, FonduNoir} from '../components/CarteMidigrad';
import {CarteContacts} from '../components/CarteContacts';
import {Filigrane} from '../components/Filigrane';
import {C, clamp01, H, lerp, prog, SOL} from '../style';

// « On va tous aller en enfer ? » — prédication courte n° 2
const A = data.ancres as Record<string, number>;
const PHRASES = data.phrases as Phrase[];
/** instant (s) du premier mot `mot` dit après `apres` */
const M = (mot: string, apres = 0) => {
  for (const p of PHRASES) for (const l of p.lines) for (const w of l) if (w.s >= apres && w.t.replace(/[^\p{L}\d]/gu, '') === mot) return w.s;
  throw new Error(`mot introuvable : ${mot}`);
};

// coupures de scène (fondu par le noir), en secondes
export const T = {
  s2: A.lu - 0.2, // Rodrigue lit le livre de Jacques
  s3: A.pensee - 0.2, // même la pensée
  s4: A.scene4 - 0.2, // « Et là, je me suis dit »
  s5: A.erreur - 0.2, // la porte
  s6: A.scene6 - 0.25, // la loi, Romains 3:19-20
  s7: A.scene7 - 0.25, // la solution, Romains 3:23-24
  s8: A.scene8 - 0.2, // la solution du péché
  s8b: A.ecrit - 0.2, // Romains 3:10-12 puis « aboli par un seul » (même scène, sans coupure)
  s10: A.scene10 - 0.25, // qui peut être sauvé ?
  s11: A.beni1 - 0.25, // bénédiction et contacts
};
export const FIN_VOIX = data.finVoix;
export const CARTE = FIN_VOIX + 0.25; // carte MIDIGRAD (3 s)
export const NOIR = CARTE + CARTE_DUREE; // puis 1 s de noir
export const DUREE = NOIR + 1;

const pose = (nom: keyof typeof POSES) => POSES[nom];
const P = (a: Pose, b: Pose, t: number) => melange(a, b, t);
const FACE: Pose = {penche: 6, tete: 10, brasG: [-6, 0], brasD: [22, -10], jambeG: [-6, 0], jambeD: [6, 0]};
const LECTURE: Pose = {penche: 4, tete: 26, brasG: [-34, 108], brasD: [34, -108], jambeG: [-6, 0], jambeD: [6, 0]};
const TETE_BASSE: Pose = {penche: 10, tete: 30, brasG: [-6, 2], brasD: [6, -2], jambeG: [-5, 0], jambeD: [5, 0]};
const LEVE_TETE: Pose = {penche: -5, tete: -18, brasG: [-12, 4], brasD: [12, -4], jambeG: [-6, 0], jambeD: [6, 0]};

/** lueur au sol (ellipse floue) */
const Lueur: React.FC<{x: number; y: number; rx: number; ry: number; couleur: string; o: number}> = ({x, y, rx, ry, couleur, o}) =>
  o > 0 ? <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={couleur} opacity={o} style={{filter: 'blur(40px)'}} /> : null;

// ——— Scène 1 : HOOK « On va tous aller en enfer ? » ——————————————————
const Scene1: React.FC<{t: number}> = ({t}) => {
  const rouge = 0.1 * prog(t, 0.1, 1.2);
  const tRod = M('RODRIGUE');
  return (
    <>
      {/* lueur rouge très faible en bas de l'écran */}
      <Lueur x={540} y={H + 60} rx={620} ry={260} couleur={C.rouge} o={rouge} />
      <AuSol x={lerp(540, 470, prog(t, tRod - 0.3, tRod + 1.2))} scale={0.92}>
        <Bonhomme pose={P(pose('debout'), {...TETE_BASSE, penche: 3, tete: 14}, prog(t, 0.4, 1.6))} halo />
      </AuSol>
      <AuSol x={790} scale={0.78} opacity={0.9 * prog(t, tRod - 0.3, tRod + 0.5)}>
        <Bonhomme pose={FACE} couleur={C.gris} sens={-1} />
      </AuSol>
    </>
  );
};

// ——— Scène 2 : Rodrigue lit Jacques — neuf commandements gardés, un transgressé ——————
const Scene2: React.FC<{t: number}> = ({t}) => {
  const ps = LECTURE;
  const k = calculer(ps);
  const ech = 0.78;
  const mx = (k.mainG[0] + k.mainD[0]) / 2;
  const my = (k.mainG[1] + k.mainD[1]) / 2;
  const tObei = M('OBÉI', A.lu);
  const xs = Array.from({length: 10}, (_, i) => 540 + (i - 4.5) * 50);
  const unRouge = prog(t, A.un - 0.05, A.un + 0.35);
  const tousRouges = prog(t, A.coupable, A.coupable + 0.5);
  return (
    <>
      <AuSol x={540} scale={ech} opacity={prog(t, T.s2, T.s2 + 0.6)}>
        <Bonhomme pose={ps} couleur={C.gris} />
        <g transform={`translate(${mx} ${my + 70}) scale(0.62)`} opacity={prog(t, T.s2 + 0.2, T.s2 + 0.8)}>
          <Bible trace={prog(t, T.s2 + 0.2, A.jacques + 0.4)} />
        </g>
      </AuSol>
      {xs.map((x, i) => {
        const o = prog(t, lerp(tObei - 0.4, A.neuf + 0.2, i / 9), lerp(tObei - 0.4, A.neuf + 0.2, i / 9) + 0.3);
        const rouge = i === 9 ? Math.max(unRouge, tousRouges) : tousRouges;
        return (
          <g key={i}>
            <TraitLoi x={x} y={900} couleur={C.blanc} o={o * (1 - rouge)} />
            {rouge > 0 && <TraitLoi x={x} y={900} couleur={C.rouge} o={o * rouge} />}
          </g>
        );
      })}
    </>
  );
};

// ——— Scène 3 : « même la pensée est un péché » ——————————————————
const Scene3: React.FC<{t: number}> = ({t}) => {
  const nuage = prog(t, A.nuage - 0.1, A.nuage + 0.9);
  const vout = prog(t, A.impossible - 0.3, A.impossible + 1.0);
  return (
    <>
      <AuSol x={500} scale={0.86} opacity={prog(t, T.s3, T.s3 + 0.6)}>
        <Bonhomme pose={P(pose('debout'), pose('voute'), vout)} halo />
      </AuSol>
      <EnLAir x={640} y={lerp(905, 935, vout)} scale={0.95} opacity={nuage}>
        <NuagePensee trace={nuage} />
      </EnLAir>
    </>
  );
};

// ——— Scène 4 : « avez-vous annulé l'œuvre de Christ à la croix ? » ——————————
const Scene4: React.FC<{t: number}> = ({t}) => {
  const croix = prog(t, A.jesus - 0.1, A.jesus + 1.3);
  const annule = prog(t, A.annule, A.annule + 1.2);
  const tourne = prog(t, A.annule + 0.3, A.annule + 1.1);
  const sens = Math.cos(tourne * Math.PI);
  return (
    <>
      <Lueur x={700} y={SOL - 230} rx={240} ry={290} couleur={C.or} o={0.1 * croix * (1 - annule)} />
      {croix > 0 && (
        <AuSol x={700} opacity={lerp(1, 0.22, annule)}>
          <Croix trace={croix} h={430} />
        </AuSol>
      )}
      <AuSol x={330} scale={0.8} opacity={prog(t, T.s4, T.s4 + 0.6)}>
        <Bonhomme pose={P(FACE, TETE_BASSE, tourne)} couleur={C.gris} sens={Math.abs(sens) < 0.08 ? 0.08 * Math.sign(sens || 1) : sens} />
      </AuSol>
    </>
  );
};

// ——— Scène 5 : la porte qui se ferme ———————————————————————————————
const Scene5: React.FC<{t: number}> = ({t}) => {
  const ferme = prog(t, A.porte, A.porte + 1.5);
  const guide = prog(t, M('PARCE', A.erreur) - 0.1, M('PARCE', A.erreur) + 0.7);
  const baisse = prog(t, A.entrer, A.entrer + 1.2);
  return (
    <>
      <AuSol x={790} scale={0.95} opacity={prog(t, T.s5, T.s5 + 0.6)}>
        <Porte ouvert={1 - ferme} trace={prog(t, T.s5 + 0.1, T.s5 + 1.2)} />
      </AuSol>
      {/* celui qui « demande d'obéir », devant la porte */}
      <AuSol x={630} scale={0.7} opacity={guide}>
        <Bonhomme pose={P(pose('debout'), pose('pointe'), prog(t, M('DEMANDENT', A.erreur), M('DEMANDENT', A.erreur) + 0.8))} couleur={C.gris} sens={-1} />
      </AuSol>
      {[100, 210, 320].map((x, i) => (
        <AuSol key={i} x={x} scale={0.6} opacity={(0.95 - 0.1 * i) * prog(t, T.s5, T.s5 + 0.6)}>
          <Bonhomme pose={P(FACE, TETE_BASSE, baisse)} couleur={C.gris} />
        </AuSol>
      ))}
    </>
  );
};

// ——— Scène 6 : la loi — Romains 3:19-20 ——————————————————————————
const Scene6: React.FC<{t: number}> = ({t}) => {
  const tab = prog(t, A.loi - 0.1, A.loi + 1.4);
  const lignes = prog(t, A.loi + 0.6, A.loi + 2.6);
  const coupable = prog(t, A.coupable2, A.coupable2 + 1.2);
  return (
    <>
      <AuSol x={640} scale={0.95} opacity={tab}>
        <Tablettes trace={tab} lignes={lignes} />
      </AuSol>
      <AuSol x={300} scale={0.56} opacity={prog(t, T.s6, T.s6 + 0.6)}>
        <Bonhomme pose={P(pose('debout'), pose('voute'), coupable)} halo />
      </AuSol>
    </>
  );
};

// ——— Scène 7 : la solution — Romains 3:23-24 ———————————————————————
const Scene7: React.FC<{t: number}> = ({t}) => {
  const croix = prog(t, A.solution - 0.1, A.solution + 1.4);
  const tPeche = M('PÉCHÉ', A.verset23);
  const rouge = prog(t, tPeche - 0.1, tPeche + 0.6);
  // fondu successif : le rouge s'efface, PUIS le vert apparaît
  // (le mot « GRATUITEMENT » s'affiche en vert dans la carte : le rouge doit avoir disparu avant)
  const rougeOut = prog(t, A.gratuit - 0.5, A.gratuit - 0.1);
  const vertIn = prog(t, A.gratuit + 0.05, A.gratuit + 0.7);
  const droit = prog(t, A.gratuit, A.gratuit + 1.2);
  return (
    <>
      <Lueur x={720} y={SOL - 220} rx={230} ry={270} couleur={C.or} o={0.09 * croix} />
      {croix > 0 && (
        <AuSol x={720}>
          <Croix trace={croix} h={410} />
        </AuSol>
      )}
      <AuSol x={410} scale={0.6} opacity={prog(t, T.s7, T.s7 + 0.6)}>
        <Bonhomme pose={P(pose('voute'), {...FACE, tete: 0}, droit)} halo />
      </AuSol>
      {rouge * (1 - rougeOut) > 0 && (
        <AuSol x={0} opacity={rouge * (1 - rougeOut)}>
          {Array.from({length: 10}, (_, i) => (
            <TraitLoi key={i} x={110 + i * 21} y={-6} couleur={C.rouge} h={36} />
          ))}
        </AuSol>
      )}
      {vertIn > 0 && (
        <EnLAir x={505} y={1130} scale={0.3} opacity={vertIn}>
          <Coeur couleur={C.vert} trace={vertIn} />
        </EnLAir>
      )}
    </>
  );
};

// ——— Scène 8 : « la solution du péché, c'est Jésus-Christ » ——————————————
const Scene8: React.FC<{t: number}> = ({t}) => (
  <>
    <Lueur x={720} y={SOL - 240} rx={220} ry={280} couleur={C.or} o={0.07 * prog(t, T.s8, T.s8 + 1.5)} />
    <AuSol x={720} opacity={0.7 * prog(t, T.s8, T.s8 + 1.0)}>
      <Croix h={440} />
    </AuSol>
    <AuSol x={380} scale={0.82} opacity={prog(t, T.s8, T.s8 + 0.6)}>
      <Bonhomme pose={P(FACE, LEVE_TETE, prog(t, T.s8 + 1.5, T.s8 + 3.0))} halo />
    </AuSol>
  </>
);

// ——— Scène 9 : Romains 3:10-12 (rangée tête baissée) puis « aboli par un seul » ——————
const RANGEE = [165, 320, 760, 915];
const Scene9: React.FC<{t: number}> = ({t}) => {
  const entre = prog(t, A.scene9 - 0.1, A.scene9 + 1.2); // la croix et la silhouette blanche
  const leve = prog(t, A.aboli, A.aboli + 1.6);
  const regard = prog(t, A.justes - 0.2, A.justes + 1.2);
  const lumiere = prog(t, A.aboli - 0.2, A.aboli + 2.0);
  return (
    <>
      <Rayon id="r9" x={540} yBas={SOL} intensite={lumiere} largeurHaut={160} largeurBas={1000} />
      <Lueur x={540} y={SOL - 240} rx={230} ry={290} couleur={C.or} o={0.1 * entre} />
      {entre > 0 && (
        <>
          <AuSol x={540} opacity={0.85 * entre}>
            <Croix trace={entre} h={470} />
          </AuSol>
          <AuSol x={540} scale={0.5} opacity={entre}>
            <g style={{filter: `drop-shadow(0 0 22px ${C.blanc}88)`}}>
              <Bonhomme pose={pose('debout')} halo />
            </g>
          </AuSol>
        </>
      )}
      {RANGEE.map((x, i) => (
        <AuSol key={i} x={x} scale={0.5} opacity={(0.95 - 0.06 * (i % 2)) * prog(t, T.s8b, T.s8b + 0.6)}>
          <Bonhomme pose={P(P(TETE_BASSE, pose('debout'), leve), LEVE_TETE, regard)} couleur={C.gris} sens={i < 2 ? 1 : -1} />
        </AuSol>
      ))}
    </>
  );
};

// ——— Scène 10 : « comment, et qui peut être sauvé ? » — Romains 10:9, Actes 16:31 ——————
const FAMILLE = [
  {de: -140, a: 330, s: 0.5},
  {de: -60, a: 420, s: 0.44},
  {de: 1140, a: 660, s: 0.44},
  {de: 1220, a: 750, s: 0.5},
];
const Scene10: React.FC<{t: number}> = ({t}) => {
  const q = prog(t, A.question - 0.1, A.question + 0.9) * (1 - prog(t, A.verset109 - 0.9, A.verset109 - 0.4));
  const arrive = clamp01((t - (A.famille - 0.2)) / 1.8);
  const lumiere = prog(t, A.foi - 0.1, A.foi + 1.8);
  return (
    <>
      <Rayon id="r10" x={540} yBas={SOL} intensite={lumiere} largeurHaut={120} largeurBas={760} />
      <AuSol x={540} scale={0.6} opacity={prog(t, T.s10, T.s10 + 0.6)}>
        <Bonhomme pose={P(pose('debout'), LEVE_TETE, prog(t, A.question - 0.3, A.question + 0.8))} halo />
      </AuSol>
      {q > 0 && (
        <EnLAir x={540} y={1010} scale={1.05} opacity={q}>
          <Interrogation trace={q} />
        </EnLAir>
      )}
      {arrive > 0 &&
        FAMILLE.map((m, i) => {
          const u = prog(arrive, 0, 1);
          const enMarche = arrive < 1;
          return (
            <AuSol key={i} x={lerp(m.de, m.a, u)} scale={m.s} opacity={clamp01(arrive * 3)}>
              <Bonhomme pose={enMarche ? marche(arrive * 9 + i) : FACE} couleur={C.gris} sens={m.a < 540 ? 1 : -1} />
            </AuSol>
          );
        })}
    </>
  );
};

// ——— Scène 11 : bénédiction, contacts ————————————————————————————
const Scene11: React.FC<{t: number}> = ({t}) => {
  const lumiere = lerp(0.5, 1, prog(t, A.benis - 0.1, A.benis + 1.4)) * prog(t, T.s11, T.s11 + 1.5);
  return (
    <>
      <Rayon id="r11" x={540} yBas={SOL} intensite={lumiere} largeurHaut={120} largeurBas={700} />
      <AuSol x={540} scale={0.4} opacity={prog(t, T.s11, T.s11 + 0.6)}>
        <Bonhomme pose={LEVE_TETE} halo />
      </AuSol>
      {[350, 730].map((x, i) => (
        <AuSol key={i} x={x} scale={0.36} opacity={0.9 * prog(t, T.s11 + 0.3, T.s11 + 1.0)}>
          <Bonhomme pose={LEVE_TETE} couleur={C.gris} sens={i ? -1 : 1} />
        </AuSol>
      ))}
    </>
  );
};

export const Predication02: React.FC = () => {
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
    : t < T.s8b ? <Scene8 t={t} />
    : t < T.s10 ? <Scene9 t={t} />
    : t < T.s11 ? <Scene10 t={t} />
    : t < CARTE ? <Scene11 t={t} />
    : null;
  const refs = ['ROMAINS 3:19', 'ROMAINS 3:20', 'ROMAINS 3:23', 'ROMAINS 3:24', 'ROMAINS 3:10-12', 'ROMAINS 10:9', 'ACTES 16:31'];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < CARTE && (
        <Scene
          overlay={
            <>
              {refs.map((r) => (
                <CarteVerset key={r} phrases={PHRASES} ref_={r} yCentre={720} />
              ))}
              <CarteContacts phrases={PHRASES} fin={FIN_VOIX + 0.1} yCentre={880} />
            </>
          }
        >
          {scene}
        </Scene>
      )}
      <FonduNoir coupures={Object.values(T).concat([CARTE])} debut={0} finNoir={NOIR} />
      <TexteHaut phrases={PHRASES} coupure={CARTE - 0.05} />
      <Filigrane fin={CARTE} />
      <CarteMidigrad debut={CARTE} />
    </AbsoluteFill>
  );
};
