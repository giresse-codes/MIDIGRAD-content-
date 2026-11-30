import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import data from '../p03.json';
import {AuSol, EnLAir, Scene} from '../components/Scene';
import {Bonhomme, calculer, marche, melange, Pose, POSES} from '../components/Bonhomme';
import {Agneau, Bible, Boutique, Bouteille, Cocarde, Coche, Croix, Facture, Interrogation, Jauge, Pain, Panier, Rayon} from '../components/IconeNeon';
import {CarteVerset, Phrase, TexteHaut, usePolice} from '../components/Texte';
import {CARTE_DUREE, CarteMidigrad, FonduNoir} from '../components/CarteMidigrad';
import {Filigrane} from '../components/Filigrane';
import {BandeauMeditation} from '../components/BandeauMeditation';
import {C, MONO, W, clamp01, lerp, prog, SOL} from '../style';

// « La facture » — méditation n° 3 (Apôtre Paris Talla)
const A = data.ancres as Record<string, number>;
const PHRASES = data.phrases as Phrase[];
/** instant (s) du premier mot `mot` dit après `apres` */
const M = (mot: string, apres = 0) => {
  for (const p of PHRASES) for (const l of p.lines) for (const w of l) if (w.s >= apres && w.t.replace(/[^\p{L}\d]/gu, '') === mot) return w.s;
  throw new Error(`mot introuvable : ${mot}`);
};
/** fin d'affichage de la phrase qui contient l'instant `s` */
const finPhrase = (s: number) => PHRASES.find((p) => p.start <= s + 0.01 && p.end >= s)!.end;

// coupures de scène (fondu par le noir), en secondes
export const T = {
  s2: A.scene2 - 0.2, // le président visite son peuple
  s3: A.scene3 - 0.2, // « aidez-moi ! » (puis « payer toute la dette », sans coupure)
  s5: A.magasin - 0.2, // le magasin
  s6: A.scene6 - 0.2, // 2 Corinthiens 5:19
  s7: A.scene7 - 0.25, // quand tu pèches, ça tombe sur Jésus-Christ
  s8: A.scene8 - 0.2, // hypocrite : la haine, le mensonge…
  s8b: A.scene8b - 0.2, // la bonne nouvelle : réconciliés
  s9: A.scene9 - 0.2, // saints, justes, parfaits
  s10: A.scene10 - 0.2, // l'Agneau de Dieu
  s10b: A.scene10b - 0.2, // retour au magasin
  s11: A.scene11 - 0.2, // « que je peux faire n'importe quoi ? »
  s11b: A.scene11b - 0.2, // Paul, Romains 5 et 6
  s11d: A.scene11d - 0.2, // ça tombe sur Jésus-Christ
  s12: A.scene12 - 0.2, // Romains 5:20 : les jauges
  s12b: A.scene12b - 0.2, // ta propre justice
  s13: A.scene13 - 0.2, // la facture, ce n'est pas toi qui vas la payer
  s14: A.scene14 - 0.2, // saint, juste, parfait
};
export const FIN_VOIX = data.finVoix;
export const CARTE = FIN_VOIX + 1.4; // on laisse lire SAINT / JUSTE / PARFAIT, puis carte MIDIGRAD (3 s)
export const NOIR = CARTE + CARTE_DUREE; // puis 1 s de noir
export const DUREE = NOIR + 1;

const pose = (nom: keyof typeof POSES) => POSES[nom];
const P = (a: Pose, b: Pose, t: number) => melange(a, b, t);
const FACE: Pose = {penche: 6, tete: 10, brasG: [-6, 0], brasD: [22, -10], jambeG: [-6, 0], jambeD: [6, 0]};
const TETE_BASSE: Pose = {penche: 10, tete: 30, brasG: [-6, 2], brasD: [6, -2], jambeG: [-5, 0], jambeD: [5, 0]};
const LEVE_TETE: Pose = {penche: -5, tete: -18, brasG: [-12, 4], brasD: [12, -4], jambeG: [-6, 0], jambeD: [6, 0]};
const TRANQUILLE: Pose = {penche: -2, tete: -8, brasG: [-48, 100], brasD: [48, -100], jambeG: [-9, 0], jambeD: [9, 0]};
const PANIER_MAIN: Pose = {penche: 0, tete: 6, brasG: [-8, 0], brasD: [26, -40], jambeG: [-6, 0], jambeD: [6, 0]};
const HEUREUX: Pose = {penche: -3, tete: -12, brasG: [-40, -20], brasD: [26, -40], jambeG: [-7, 0], jambeD: [7, 0]};
const PRECHE: Pose = {penche: -2, tete: -6, brasG: [-8, 0], brasD: [130, 10], jambeG: [-7, 0], jambeD: [7, 0]};

/** lueur (ellipse floue) */
const Lueur: React.FC<{x: number; y: number; rx: number; ry: number; couleur: string; o: number}> = ({x, y, rx, ry, couleur, o}) =>
  o > 0 ? <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={couleur} opacity={o} style={{filter: 'blur(40px)'}} /> : null;

// ——— Le président : silhouette grise plus grande, petite cocarde bleue sur la poitrine ———
const ECH_PRES = 0.72;
const President: React.FC<{pose: Pose; sens?: number}> = ({pose: ps, sens = 1}) => {
  const k = calculer(ps);
  const cx = lerp(k.hanche[0], k.cou[0], 0.74) * sens + 14 * sens;
  const cy = lerp(k.hanche[1], k.cou[1], 0.74);
  return (
    <>
      <Bonhomme pose={ps} couleur={C.gris} sens={sens} />
      <g transform={`translate(${cx} ${cy}) scale(1.25)`}>
        <Cocarde />
      </g>
    </>
  );
};
/** position absolue du haut de la tête du président posé en x */
const hautTete = (x: number, ps: Pose, sens = 1, s = ECH_PRES): [number, number] => {
  const k = calculer(ps);
  return [x + k.tete[0] * sens * s, SOL + (k.tete[1] - 56) * s];
};

/** facture qui vole de (x0,y0) à (x1,y1) entre t0 et t1 (arc), puis s'efface ; `apparait` = instant où elle se dessine */
const Vol: React.FC<{
  t: number;
  apparait: number;
  t0: number;
  t1: number;
  de: [number, number];
  a: [number, number];
  arc?: number;
  s0?: number;
  s1?: number;
  efface?: [number, number];
}> = ({t, apparait, t0, t1, de, a, arc = 220, s0 = 0.7, s1 = 0.6, efface}) => {
  const o = prog(t, apparait, apparait + 0.5) * (efface ? 1 - prog(t, efface[0], efface[1]) : 1);
  if (o <= 0) return null;
  const u = prog(t, t0, t1);
  const x = lerp(de[0], a[0], u);
  const y = lerp(de[1], a[1], u) - arc * Math.sin(Math.PI * u);
  const rot = Math.sin(Math.PI * u) * -14 + 4 * Math.sin(t * 2.2) * (1 - u);
  return (
    <EnLAir x={x} y={y} scale={lerp(s0, s1, u)} opacity={o}>
      <g transform={`rotate(${rot} 0 -60)`}>
        <Facture trace={prog(t, apparait, apparait + 0.8)} />
      </g>
    </EnLAir>
  );
};

// ——— Scène 1 : « Bienvenue à notre temps de méditation » — Bible ouverte or ————————
const Scene1: React.FC<{t: number}> = ({t}) => {
  const b = prog(t, 0.2, 2.2);
  return (
    <>
      <Lueur x={540} y={SOL - 150} rx={300} ry={190} couleur={C.or} o={0.12 * b + 0.03 * Math.sin(t * 1.6) * b} />
      <AuSol x={540} scale={1.55} opacity={prog(t, 0.1, 0.9)}>
        <Bible trace={b} />
      </AuSol>
    </>
  );
};

// ——— Scène 2 : le président visite son peuple ———————————————————————
const PEUPLE = [
  {x: 120, s: 0.5, sens: 1},
  {x: 720, s: 0.5, sens: -1},
  {x: 850, s: 0.46, sens: -1},
  {x: 965, s: 0.5, sens: -1},
];
const Scene2: React.FC<{t: number}> = ({t}) => {
  const u = clamp01((t - T.s2 - 0.2) / 5.4);
  const x = lerp(250, 540, prog(u, 0, 1));
  const ps = u < 1 ? marche(u * 11) : FACE;
  return (
    <>
      {PEUPLE.map((p, i) => (
        <AuSol key={i} x={p.x} scale={p.s} opacity={0.9 * prog(t, T.s2 + 0.1 * i, T.s2 + 0.6 + 0.1 * i)}>
          <Bonhomme pose={i === 0 ? FACE : P(pose('debout'), FACE, prog(t, T.s2 + 3, T.s2 + 4.5))} couleur={C.gris} sens={p.sens} />
        </AuSol>
      ))}
      <AuSol x={x} scale={ECH_PRES} opacity={prog(t, T.s2, T.s2 + 0.6)}>
        <President pose={ps} />
      </AuSol>
    </>
  );
};

// ——— Scènes 3-4 : « Aidez-moi ! » — endetté : les factures s'empilent ; puis la dette payée ——————
const PILE = [
  {dx: 0, y: 0, r: -4},
  {dx: 18, y: 112, r: 5},
  {dx: -10, y: 222, r: -7},
  {dx: 14, y: 330, r: 4},
  {dx: -4, y: 438, r: -3},
];
const XP = 200; // la pile, derrière le bonhomme
const Scene3: React.FC<{t: number}> = ({t}) => {
  const leve = prog(t, A.aidez - 0.7, A.aidez - 0.1) * (1 - prog(t, M('LE', A.aidez) - 0.2, M('LE', A.aidez) + 0.7));
  const voute = prog(t, A.endette - 0.2, A.endette + 0.9) * (1 - prog(t, A.payer, A.payer + 1.2));
  const efface = prog(t, A.payer - 0.1, A.payer + 0.6);
  const coche = prog(t, A.payer + 0.8, A.payer + 1.6);
  const tournePres = prog(t, M('ACCORDÉ', A.scene3) - 0.3, M('ACCORDÉ', A.scene3) + 0.7);
  return (
    <>
      <AuSol x={770} scale={ECH_PRES} opacity={prog(t, T.s3, T.s3 + 0.6)}>
        <President pose={P(pose('debout'), FACE, tournePres)} sens={-1} />
      </AuSol>
      {PILE.map((f, i) => {
        const o = prog(t, A.endette - 0.1 + i * 0.28, A.endette + 0.35 + i * 0.28) * (1 - efface);
        return o > 0 ? (
          <AuSol key={i} x={XP + f.dx} y={f.y * 0.62} scale={0.62} opacity={o} reflet={i === 0 ? 0.25 : 0}>
            <g transform={`rotate(${f.r} 0 -60)`}>
              <Facture trace={prog(t, A.endette - 0.1 + i * 0.28, A.endette + 0.6 + i * 0.28)} />
            </g>
          </AuSol>
        ) : null;
      })}
      {coche > 0 && (
        <EnLAir x={XP + 10} y={1300} scale={0.95} opacity={coche}>
          <Coche trace={coche} />
        </EnLAir>
      )}
      <AuSol x={410} scale={0.6} opacity={prog(t, T.s3, T.s3 + 0.6)}>
        <Bonhomme pose={P(P(FACE, pose('brasLeves'), leve), pose('voute'), voute)} halo />
      </AuSol>
    </>
  );
};

// ——— Scène 5 (et 10b) : le magasin — il prend, la facture tombe sur la tête du président ——————
const XB = 700; // boutique
const XH = 430; // bonhomme
const XPRES = 140; // président
const Magasin: React.FC<{t: number; debut: number; objets: {quoi: 'pain' | 'eau'; s: number}[]; vols: number[]; heureux?: number; tranquille?: number}> = ({
  t,
  debut,
  objets,
  vols,
  heureux,
  tranquille,
}) => {
  const entree = prog(t, debut, debut + 0.7);
  const hx = heureux !== undefined ? prog(t, heureux - 0.4, heureux + 0.6) * (1 - prog(t, heureux + 2.2, heureux + 3.2)) : 0;
  const tq = tranquille !== undefined ? prog(t, tranquille - 0.4, tranquille + 0.8) : 0;
  const psH = P(P(PANIER_MAIN, HEUREUX, hx), TRANQUILLE, tq);
  const k = calculer(psH);
  const ech = 0.56;
  // le panier suit la main droite (sauf « tranquille » : il est posé au sol à côté de lui)
  const pm: [number, number] = [k.mainD[0] + 6, k.mainD[1] + 52];
  const pSol: [number, number] = [150, -2];
  const pp: [number, number] = [lerp(pm[0], pSol[0], tq), lerp(pm[1], pSol[1], tq)];
  const presPose = FACE;
  const tete = hautTete(XPRES, presPose);
  const dansPanier = (i: number) => [-16 + 20 * i, -50] as [number, number];
  return (
    <>
      <AuSol x={XB} scale={1} opacity={entree}>
        <Boutique trace={prog(t, debut, debut + 1.6)} />
      </AuSol>
      <AuSol x={XPRES} scale={ECH_PRES} opacity={0.9 * entree}>
        <President pose={presPose} />
      </AuSol>
      <AuSol x={XH} scale={ech} opacity={entree}>
        <Bonhomme pose={psH} halo />
        <g transform={`translate(${pp[0]} ${pp[1]})`}>
          {objets.map((ob, i) => {
            const o = prog(t, ob.s - 0.15, ob.s + 0.3);
            if (o <= 0) return null;
            const chute = prog(t, ob.s + 0.2, ob.s + 1.0);
            const [dx, dy] = dansPanier(i % 3);
            const y = lerp(-170, dy, chute);
            return (
              <g key={i} transform={`translate(${dx} ${y}) scale(${ob.quoi === 'pain' ? 0.75 : 0.62})`} opacity={o}>
                {ob.quoi === 'pain' ? <Pain trace={o} /> : <Bouteille trace={o} />}
              </g>
            );
          })}
          <Panier />
        </g>
      </AuSol>
      {vols.map((v, i) => (
        <Vol key={i} t={t} apparait={v - 0.9} t0={v - 0.4} t1={v + 1.3} de={[XB - 40, SOL - 120]} a={tete} arc={260} s0={0.55} s1={0.5} efface={[v + 1.9, v + 2.6]} />
      ))}
    </>
  );
};

// ——— Scène 6 : 2 Corinthiens 5:19 — croix or derrière la carte ———————————————
const Scene6: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, T.s6 + 0.4, T.s6 + 3.0);
  return (
    <>
      <Lueur x={540} y={SOL - 420} rx={260} ry={420} couleur={C.or} o={0.08 * c} />
      <AuSol x={540} opacity={0.6 * c}>
        <Croix trace={c} h={820} />
      </AuSol>
    </>
  );
};

// ——— Scènes 7 et 11d : « quand tu pèches, ça tombe sur Jésus-Christ » ——————————
const XC = 720;
const HC = 440;
const TombeSurJesus: React.FC<{t: number; debut: number; peche: number; tombe: number; grace?: number}> = ({t, debut, peche, tombe, grace}) => {
  const croix = prog(t, debut + 0.2, debut + 1.8);
  const cible: [number, number] = [XC, SOL - HC * 0.7 + 60];
  const lum = grace !== undefined ? prog(t, grace - 0.2, grace + 1.6) : 0;
  const ech = 0.58;
  return (
    <>
      <Rayon id={`r7-${debut}`} x={360} yBas={SOL} intensite={lum} largeurHaut={110} largeurBas={520} />
      <Lueur x={XC} y={SOL - 230} rx={220} ry={270} couleur={C.or} o={0.09 * croix + 0.06 * prog(t, tombe + 1.0, tombe + 1.8) * (1 - prog(t, tombe + 2.6, tombe + 3.6))} />
      <AuSol x={XC} opacity={0.85 * croix}>
        <Croix trace={croix} h={HC} />
      </AuSol>
      <AuSol x={360} scale={ech} opacity={prog(t, debut, debut + 0.6)}>
        <Bonhomme pose={P(P(pose('debout'), TETE_BASSE, prog(t, peche - 0.2, peche + 0.8)), LEVE_TETE, prog(t, tombe + 0.9, tombe + 2.0))} halo />
      </AuSol>
      <Vol t={t} apparait={peche} t0={tombe - 0.1} t1={tombe + 1.4} de={[360, SOL - 690 * ech - 40]} a={cible} arc={170} s0={0.6} s1={0.55} efface={[tombe + 1.3, tombe + 2.1]} />
    </>
  );
};

// ——— Scène 8 : hypocrite — la haine, le mensonge, la calomnie… (mots rouges, un par un) ——————
const MOTS_ROUGES = [
  {mot: 'HAINE', a: 'haine', x: 300, y: 800},
  {mot: 'MENSONGE', a: 'mensonge', x: 740, y: 870},
  {mot: 'CALOMNIE', a: 'calomnie', x: 320, y: 960},
  {mot: 'JALOUSIE', a: 'jalousie', x: 760, y: 1040},
  {mot: 'VOL', a: 'vol', x: 540, y: 1120},
];
const Scene8: React.FC<{t: number}> = ({t}) => {
  const fin = prog(t, M('TOUTES', A.vol) + 0.4, M('TOUTES', A.vol) + 1.4);
  const tAcc = M('ACCUSER', A.vol);
  const autre = prog(t, tAcc - 0.5, tAcc + 0.4);
  const pointe = prog(t, tAcc - 0.2, tAcc + 0.6);
  return (
    <>
      <AuSol x={lerp(540, 420, autre)} scale={0.55} opacity={prog(t, T.s8, T.s8 + 0.6)}>
        <Bonhomme pose={P(P(pose('debout'), TETE_BASSE, prog(t, A.hypocrite - 0.2, A.hypocrite + 0.8)), pose('pointe'), pointe)} halo />
      </AuSol>
      <AuSol x={800} scale={0.5} opacity={0.9 * autre}>
        <Bonhomme pose={P(FACE, TETE_BASSE, prog(t, tAcc + 0.3, tAcc + 1.3))} couleur={C.gris} sens={-1} />
      </AuSol>
      {MOTS_ROUGES.map((m) => {
        const o = prog(t, A[m.a] - 0.05, A[m.a] + 0.35) * (1 - fin);
        return o > 0 ? (
          <text
            key={m.mot}
            x={m.x}
            y={m.y}
            textAnchor="middle"
            fontFamily={MONO}
            fontWeight={700}
            fontSize={44}
            letterSpacing="0.14em"
            fill={C.rouge}
            opacity={o}
            style={{filter: `drop-shadow(0 0 8px ${C.rouge}AA) drop-shadow(0 0 20px ${C.rouge}55)`}}
          >
            {m.mot}
          </text>
        ) : null;
      })}
    </>
  );
};

// ——— Scène 8b : la bonne nouvelle — Dieu était en Christ, il a réconcilié le monde ——————
const Scene8b: React.FC<{t: number}> = ({t}) => {
  const croix = prog(t, T.s8b + 0.3, T.s8b + 2.0);
  const tRec = M('RÉCONCILIÉ', A.scene8b);
  const lum = prog(t, M('CHRIST', A.scene8b) - 0.3, M('CHRIST', A.scene8b) + 1.6);
  return (
    <>
      <Rayon id="r8b" x={540} yBas={SOL} intensite={lum} largeurHaut={120} largeurBas={900} />
      <Lueur x={540} y={SOL - 240} rx={230} ry={290} couleur={C.or} o={0.09 * croix} />
      <AuSol x={540} opacity={0.85 * croix}>
        <Croix trace={croix} h={470} />
      </AuSol>
      <AuSol x={300} scale={0.5} opacity={prog(t, T.s8b, T.s8b + 0.6)}>
        <Bonhomme pose={P(pose('debout'), LEVE_TETE, lum)} halo />
      </AuSol>
      {[790, 920].map((x, i) => (
        <AuSol key={i} x={x} scale={0.46} opacity={0.9 * prog(t, tRec - 0.2 + 0.25 * i, tRec + 0.6 + 0.25 * i)}>
          <Bonhomme pose={P(TETE_BASSE, LEVE_TETE, prog(t, tRec + 0.6, tRec + 1.8))} couleur={C.gris} sens={-1} />
        </AuSol>
      ))}
    </>
  );
};

// ——— Scène 9 : « nous sommes des saints, des justes, des parfaits » ——————————
const RANG = [
  {x: 150, a: 'tous'},
  {x: 345, a: 'saint2'},
  {x: 540, a: 'saint1'},
  {x: 735, a: 'saint3'},
  {x: 930, a: 'tous'},
];
const Scene9: React.FC<{t: number}> = ({t}) => {
  const lueur = prog(t, A.tous - 0.1, A.parfaits + 0.4);
  return (
    <>
      <Lueur x={540} y={SOL - 160} rx={520} ry={200} couleur={C.or} o={0.11 * lueur} />
      {RANG.map((r, i) => {
        const w = prog(t, A[r.a] - 0.15, A[r.a] + 0.45);
        const ps = P(TETE_BASSE, pose('debout'), prog(t, A.saints - 0.4, A.saints + 0.8));
        const psL = P(ps, LEVE_TETE, w);
        return (
          <AuSol key={i} x={r.x} scale={0.44} opacity={prog(t, T.s9 + 0.08 * i, T.s9 + 0.6 + 0.08 * i)}>
            <g opacity={1 - w}>
              <Bonhomme pose={psL} couleur={C.gris} sens={i < 2 ? 1 : -1} />
            </g>
            {w > 0 && (
              <g opacity={w} style={{filter: `drop-shadow(0 0 ${14 * lueur}px ${C.or}88)`}}>
                <Bonhomme pose={psL} sens={i < 2 ? 1 : -1} halo />
              </g>
            )}
          </AuSol>
        );
      })}
    </>
  );
};

// ——— Scène 10 : « ça tombe sur l'Agneau de Dieu » ——————————————————————
const Scene10: React.FC<{t: number}> = ({t}) => {
  const croix = prog(t, T.s10 + 0.2, T.s10 + 1.8);
  const agneau = prog(t, A.agneau - 0.1, A.agneau + 1.2);
  const tMauv = M('QUELQUE', A.scene10);
  const tTombe = M('TOMBE', A.scene10);
  return (
    <>
      <Lueur x={640} y={SOL - 200} rx={240} ry={260} couleur={C.or} o={0.08 * croix + 0.05 * agneau} />
      <AuSol x={640} opacity={0.85 * croix}>
        <Croix trace={croix} h={460} />
      </AuSol>
      {agneau > 0 && (
        <AuSol x={790} scale={0.9} opacity={agneau}>
          <g transform="scale(-1 1)">
            <Agneau trace={agneau} />
          </g>
        </AuSol>
      )}
      <AuSol x={300} scale={0.5} opacity={prog(t, T.s10, T.s10 + 0.6)}>
        <Bonhomme pose={P(TETE_BASSE, LEVE_TETE, prog(t, A.agneau, A.agneau + 1.2))} halo />
      </AuSol>
      <Vol t={t} apparait={tMauv - 0.2} t0={tTombe - 0.1} t1={tTombe + 1.0} de={[300, SOL - 380]} a={[790, SOL - 150]} arc={150} s0={0.5} s1={0.42} efface={[A.agneau - 0.2, A.agneau + 0.5]} />
    </>
  );
};

// ——— Scène 11 : « que je peux faire n'importe quoi ? » ——————————————————
const Scene11: React.FC<{t: number}> = ({t}) => {
  const q = prog(t, A.quoi - 0.2, A.quoi + 0.9) * (1 - prog(t, M('EST', A.quoi) - 0.2, M('EST', A.quoi) + 0.6));
  return (
    <>
      <AuSol x={540} scale={0.6} opacity={prog(t, T.s11, T.s11 + 0.6)}>
        <Bonhomme pose={P(pose('debout'), {...FACE, tete: -6}, prog(t, A.quoi - 1.2, A.quoi))} halo />
      </AuSol>
      {q > 0 && (
        <EnLAir x={540} y={1040} scale={0.72} opacity={q}>
          <Interrogation couleur={C.blanc} trace={q} />
        </EnLAir>
      )}
    </>
  );
};

// ——— Scène 11b : l'apôtre Paul prêche (Romains 5 et 6) ——————————————————
const Scene11b: React.FC<{t: number}> = ({t}) => {
  const tPaul = M('PAUL', A.scene11b);
  const paul = prog(t, tPaul - 0.4, tPaul + 0.4);
  const bible = prog(t, T.s11b + 0.2, T.s11b + 1.8);
  const reac = prog(t, A.rom61 - 0.6, A.rom61 + 0.6);
  return (
    <>
      <Lueur x={540} y={SOL - 100} rx={220} ry={120} couleur={C.or} o={0.08 * bible} />
      <AuSol x={540} scale={0.85} opacity={bible}>
        <Bible trace={bible} />
      </AuSol>
      <AuSol x={250} scale={0.56} opacity={paul}>
        <Bonhomme pose={P(pose('debout'), PRECHE, prog(t, tPaul, tPaul + 1.0))} couleur={C.gris} />
      </AuSol>
      {[790, 930].map((x, i) => (
        <AuSol key={i} x={x} scale={0.48} opacity={0.9 * prog(t, tPaul + 0.2 * i, tPaul + 0.8 + 0.2 * i)}>
          <Bonhomme pose={P(FACE, {...FACE, brasD: [70, -60], tete: -6}, reac)} couleur={C.gris} sens={-1} />
        </AuSol>
      ))}
    </>
  );
};

/** référence en or sous le texte du haut (paraphrases : pas de carte de verset) */
const RefOr: React.FC<{texte: string; de: number; a: number}> = ({texte, de, a}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const o = interpolate(t, [de - 0.1, de + 0.3, a - 0.25, a], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          top: 612,
          width: W,
          textAlign: 'center',
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 27,
          letterSpacing: '0.18em',
          textIndent: '0.18em',
          color: C.or,
          textShadow: `0 0 12px ${C.or}55`,
          opacity: o,
        }}
      >
        {texte}
      </div>
    </AbsoluteFill>
  );
};

// ——— Scène 12 : Romains 5:20 — la jauge rouge monte, la jauge or monte plus haut ——————
const Scene12: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s12, T.s12 + 0.8);
  const r = prog(t, A.peche - 0.1, A.peche + 1.6);
  const o = prog(t, A.surabonde - 0.3, A.surabonde + 1.9);
  return (
    <>
      <Lueur x={640} y={SOL - 200} rx={160} ry={260} couleur={C.or} o={0.08 * o} />
      <AuSol x={440} opacity={e}>
        <Jauge couleur={C.rouge} niveau={260 * r} hMax={470} trace={e} />
      </AuSol>
      <AuSol x={640} opacity={e}>
        <Jauge couleur={C.or} niveau={455 * o} hMax={470} trace={e} />
      </AuSol>
    </>
  );
};

// ——— Scène 12b : « ta propre justice » — plus saint que les autres ? ——————————
const Scene12b: React.FC<{t: number}> = ({t}) => {
  const tSent = M('SENTIR', A.scene12b);
  const fier = prog(t, tSent - 0.3, tSent + 0.9);
  return (
    <>
      <AuSol x={540} scale={0.56} opacity={prog(t, T.s12b, T.s12b + 0.6)}>
        <Bonhomme pose={P(pose('debout'), {...LEVE_TETE, tete: -26, brasG: [-48, 100], brasD: [48, -100]}, fier)} halo />
      </AuSol>
      {[230, 850].map((x, i) => (
        <AuSol key={i} x={x} scale={0.46} opacity={0.85 * prog(t, tSent - 0.2, tSent + 0.6)}>
          <Bonhomme pose={TETE_BASSE} couleur={C.gris} sens={i ? -1 : 1} />
        </AuSol>
      ))}
    </>
  );
};

// ——— Scène 13 : « la facture, ce n'est pas toi qui vas la payer » ——————————————
const Scene13: React.FC<{t: number}> = ({t}) => {
  const lum = prog(t, T.s13 + 0.3, T.s13 + 2.2);
  const coche = prog(t, A.coche - 0.1, A.coche + 0.8);
  const tq = prog(t, A.paye + 0.6, A.paye + 1.8);
  return (
    <>
      <Rayon id="r13" x={790} yBas={SOL} intensite={lum} largeurHaut={110} largeurBas={420} />
      <AuSol x={400} scale={0.58} opacity={prog(t, T.s13, T.s13 + 0.6)}>
        <Bonhomme pose={P(pose('debout'), TRANQUILLE, tq)} halo />
      </AuSol>
      <Vol t={t} apparait={T.s13 + 0.5} t0={A.paye - 0.1} t1={A.paye + 1.7} de={[560, SOL - 330]} a={[790, 640]} arc={60} s0={0.6} s1={0.22} efface={[A.paye + 1.0, A.paye + 1.8]} />
      {coche > 0 && (
        <EnLAir x={400} y={1015} scale={0.8} opacity={coche}>
          <Coche trace={coche} />
        </EnLAir>
      )}
    </>
  );
};

// ——— Scène 14 : SAINT, JUSTE, PARFAIT (or, mot par mot) ————————————————————
const Scene14: React.FC<{t: number}> = ({t}) => {
  const mots = [
    {m: 'SAINT', a: A.saint, y: 860},
    {m: 'JUSTE', a: A.juste, y: 1000},
    {m: 'PARFAIT', a: A.parfait, y: 1140},
  ];
  return (
    <>
      <Lueur x={540} y={990} rx={360} ry={260} couleur={C.or} o={0.09 * prog(t, A.saint - 0.2, A.parfait + 0.6)} />
      {mots.map((w) => {
        const o = prog(t, w.a - 0.05, w.a + 0.35);
        return o > 0 ? (
          <text
            key={w.m}
            x={540}
            y={w.y}
            textAnchor="middle"
            fontFamily={MONO}
            fontWeight={700}
            fontSize={74}
            letterSpacing="0.22em"
            fill={C.or}
            opacity={o}
            style={{filter: `drop-shadow(0 0 10px ${C.or}99) drop-shadow(0 0 26px ${C.or}44)`}}
          >
            {w.m}
          </text>
        ) : null;
      })}
      <AuSol x={540} scale={0.36} opacity={prog(t, T.s14, T.s14 + 0.6)}>
        <Bonhomme pose={LEVE_TETE} halo />
      </AuSol>
    </>
  );
};

export const Predication03: React.FC = () => {
  usePolice();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const scene =
    t < T.s2 ? <Scene1 t={t} />
    : t < T.s3 ? <Scene2 t={t} />
    : t < T.s5 ? <Scene3 t={t} />
    : t < T.s6 ? <Magasin t={t} debut={T.s5} objets={[{quoi: 'pain', s: A.manger}, {quoi: 'eau', s: A.boire}, {quoi: 'pain', s: A.manger2}]} vols={[A.tete1]} heureux={A.heureux} />
    : t < T.s7 ? <Scene6 t={t} />
    : t < T.s8 ? <TombeSurJesus t={t} debut={T.s7} peche={M('PÈCHES', A.scene7)} tombe={A.tombe1} />
    : t < T.s8b ? <Scene8 t={t} />
    : t < T.s9 ? <Scene8b t={t} />
    : t < T.s10 ? <Scene9 t={t} />
    : t < T.s10b ? <Scene10 t={t} />
    : t < T.s11 ? <Magasin t={t} debut={T.s10b} objets={[{quoi: 'pain', s: A.manger3}, {quoi: 'eau', s: M('PREND', A.manger3)}]} vols={[A.tete2]} tranquille={A.tranquille} />
    : t < T.s11b ? <Scene11 t={t} />
    : t < T.s11d ? <Scene11b t={t} />
    : t < T.s12 ? <TombeSurJesus t={t} debut={T.s11d} peche={M('FAIS', A.scene11d)} tombe={A.tombe2} grace={M('GRÂCE', A.tombe2)} />
    : t < T.s12b ? <Scene12 t={t} />
    : t < T.s13 ? <Scene12b t={t} />
    : t < T.s14 ? <Scene13 t={t} />
    : t < CARTE ? <Scene14 t={t} />
    : null;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < CARTE && (
        <Scene
          overlay={
            <>
              <CarteVerset phrases={PHRASES} ref_="2 CORINTHIENS 5:19" yCentre={720} />
              <CarteVerset phrases={PHRASES} ref_="ROMAINS 5:20" yCentre={660} hauteur={440} />
            </>
          }
        >
          {scene}
        </Scene>
      )}
      <FonduNoir coupures={Object.values(T).concat([CARTE])} debut={0} finNoir={NOIR} />
      <TexteHaut phrases={PHRASES} coupure={CARTE - 0.05} />
      <RefOr texte="ROMAINS 5:19" de={A.rom519} a={finPhrase(A.rom519fin)} />
      <RefOr texte="ROMAINS 6:1" de={A.rom61} a={finPhrase(A.rom61fin)} />
      <BandeauMeditation fin={CARTE} />
      <Filigrane fin={CARTE} />
      <CarteMidigrad debut={CARTE} />
    </AbsoluteFill>
  );
};
