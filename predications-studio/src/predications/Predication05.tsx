import React from 'react';
import {AbsoluteFill, interpolate, Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import data from '../p05.json';
import {AuSol, EnLAir, Scene} from '../components/Scene';
import {Bonhomme, calculer, marche, melange, Pose, POSES} from '../components/Bonhomme';
import {
  Badge,
  Bouclier,
  Coeur,
  Eglise,
  Etoile,
  FENETRES_IMMEUBLE,
  Feu,
  Immeuble,
  Interrogation,
  MainsJointes,
  MainTendue,
  Mallette,
  Masque,
  Notes,
  Plan,
  PorteVoix,
  Poteau,
  Rayon,
  Boutique,
} from '../components/IconeNeon';
import {CarteVerset, Phrase, RefOr, TexteHaut, usePolice} from '../components/Texte';
import {CARTE_DUREE, CarteMidigrad, FonduNoir} from '../components/CarteMidigrad';
import {BandeauMeditation} from '../components/BandeauMeditation';
import {C, clamp01, H, lerp, MONO, prog, SOL} from '../style';

// « N'abandonnons pas nos assemblées » — méditation n° 5 (Apôtre Paris Talla). Voix accélérée 1,1x (atempo).
const A = data.ancres as Record<string, number>;
const PHRASES = data.phrases as Phrase[];
/** instant (s) du premier mot `mot` affiché après `apres` */
const M = (mot: string, apres = 0) => {
  for (const p of PHRASES) for (const l of p.lines) for (const w of l) if (w.s >= apres && w.t.replace(/[^\p{L}\d]/gu, '') === mot) return w.s;
  throw new Error(`mot introuvable : ${mot}`);
};
/** fin (s) de la phrase qui contient l'instant `s` */
const finPhrase = (s: number) => PHRASES.find((p) => p.start <= s + 0.01 && p.end >= s)!.end;
/** début de la prochaine phrase affichée en haut après l'instant `s` */
const hautSuivant = (s: number) => PHRASES.find((p) => p.zone === 'haut' && p.start > s && p.lines.length > 0)!.start;

// coupures de scène (fondu par le noir), en secondes
export const T = {
  s2: A.scene2 - 0.2, // « je n'ai pas besoin d'aller à l'église »
  s3: A.scene3 - 0.2, // Tetelestai
  s4: A.scene4 - 0.2, // Hébreux 10:24-25
  s5: A.scene5 - 0.2, // « vous êtes des hypocrites »
  s6: A.scene6 - 0.2, // l'entreprise
  s7: A.scene7 - 0.2, // la famille
  s8: A.scene8 - 0.2, // les dons et les talents
  s9: A.scene9 - 0.2, // veillons les uns sur les autres
  s10: A.scene10 - 0.2, // mauvaises / bonnes œuvres
  s10b: A.scene10b - 0.2, // un pasteur qui veille sur toi
  s11: A.scene11 - 0.2, // la braise
  s12: A.scene12 - 0.2, // les mauvais conseillers
  s13: A.scene13 - 0.2, // qui est ton pasteur ?
  s14: A.scene14 - 0.2, // le chevalier solitaire
  s15: A.scene15 - 0.2, // travail, business, projets
  s16: A.scene16 - 0.2, // les services
  s17: A.scene17 - 0.2, // exhortons-nous
  s18: A.scene18 - 0.2, // fier de ton Église locale
  s19: A.scene19 - 0.2, // saint, juste, parfait
};
export const FIN_VOIX = data.finVoix;
export const CARTE = FIN_VOIX + 0.95; // la voix accélérée (voix.wav) se termine à 270,54 s ; puis carte MIDIGRAD (3 s) — même valeur que mixer.py
export const NOIR = CARTE + CARTE_DUREE; // puis 1 s de noir
export const DUREE = NOIR + 1;

const pose = (nom: keyof typeof POSES) => POSES[nom];
const P = (a: Pose, b: Pose, t: number) => melange(a, b, t);
const FACE: Pose = {penche: 6, tete: 10, brasG: [-6, 0], brasD: [22, -10], jambeG: [-6, 0], jambeD: [6, 0]};
const TETE_BASSE: Pose = {penche: 10, tete: 30, brasG: [-6, 2], brasD: [6, -2], jambeG: [-5, 0], jambeD: [5, 0]};
const LEVE_TETE: Pose = {penche: -5, tete: -18, brasG: [-12, 4], brasD: [12, -4], jambeG: [-6, 0], jambeD: [6, 0]};
const FIER: Pose = {penche: -4, tete: -8, brasG: [-16, 6], brasD: [16, -6], jambeG: [-8, 0], jambeD: [8, 0]};
const MAINS: Pose = {penche: 0, tete: 0, brasG: [-38, 12], brasD: [38, -12], jambeG: [-6, 0], jambeD: [6, 0]};
const BOUCLIER: Pose = {penche: 0, tete: 0, brasG: [-8, 0], brasD: [40, 70], jambeG: [-7, 0], jambeD: [7, 0]};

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

/** apparition puis disparition (secondes) */
const fenetre = (t: number, a: number, b: number, fa = 0.3, fb = 0.3) => prog(t, a - fa / 2, a + fa / 2) * (1 - prog(t, b - fb, b));

// ——— Scène 1 : la rencontre sur une route néon ————————————————————
const Scene1: React.FC<{t: number}> = ({t}) => {
  const arret = A.rencontre + 0.5;
  const u = prog(t, 0.2, arret);
  const marcheOn = t < arret;
  const pa = marcheOn ? marche(t * 7) : P(pose('debout'), FACE, prog(t, arret, arret + 0.6));
  const pb = marcheOn ? marche(t * 7 + 1.4) : P(pose('debout'), FACE, prog(t, arret, arret + 0.6));
  const o = prog(t, 0.1, 0.9);
  return (
    <>
      {/* route : bande au sol, tirets qui défilent jusqu'à l'arrêt */}
      <rect x={0} y={SOL + 46} width={1080} height={1.5} fill="#8FA3BF" opacity={0.18 * o} />
      {Array.from({length: 12}, (_, i) => (
        <rect key={i} x={i * 100 - 20} y={SOL + 22} width={46} height={3} rx={1.5} fill={C.blanc} opacity={0.16 * o} />
      ))}
      <AuSol x={lerp(150, 410, u)} scale={0.5} opacity={o}>
        <Bonhomme pose={pa} halo />
      </AuSol>
      <AuSol x={lerp(930, 670, u)} scale={0.5} opacity={o}>
        <Bonhomme pose={pb} couleur={C.gris} sens={-1} />
      </AuSol>
    </>
  );
};

// ——— Scène 2 : elle s'éloigne de l'église ; un cœur seul au-dessus d'elle ——————
const Scene2: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s2 + 0.1, T.s2 + 1.6);
  const part = prog(t, A.eglise - 0.6, A.eglise + 3.4);
  const marcheOn = t > A.eglise - 0.6 && t < A.eglise + 3.4;
  const x = lerp(470, 800, part);
  const s = 0.5;
  const c = prog(t, A.coeur - 0.35, A.coeur + 0.9);
  return (
    <>
      <Lueur x={280} y={SOL - 120} rx={180} ry={140} couleur={C.blanc} o={0.05 * e * (1 - 0.5 * part)} />
      <AuSol x={280} scale={1.1} opacity={e * lerp(1, 0.75, part)}>
        <Eglise trace={e} />
      </AuSol>
      <AuSol x={x} scale={s} opacity={prog(t, T.s2, T.s2 + 0.6)}>
        <Bonhomme pose={marcheOn ? marche(t * 6.5) : pose('debout')} couleur={C.gris} />
      </AuSol>
      {c > 0 && (
        <EnLAir x={x} y={SOL - 706 * s - 40} scale={0.5} opacity={c}>
          <Coeur couleur={C.blanc} trace={c} />
        </EnLAir>
      )}
    </>
  );
};

// ——— Scène 3 : TETELESTAI en or, puis « TOUT EST ACCOMPLI » ——————————————
const Scene3: React.FC<{t: number}> = ({t}) => {
  const w = prog(t, A.tetelestai - 0.2, A.tetelestai + 0.5);
  const s = prog(t, A.tetelestai + 0.9, A.tetelestai + 1.6);
  return (
    <>
      <Rayon id="r3" x={540} yBas={SOL} intensite={0.6 * w} largeurHaut={120} largeurBas={700} />
      <Mot x={540} y={1010} t="TETELESTAI" couleur={C.or} taille={92} o={w} esp={0.16} />
      <Mot x={540} y={1090} t="TOUT EST ACCOMPLI" couleur={C.or} taille={30} o={0.85 * s} esp={0.26} />
    </>
  );
};

// ——— Scène 4 : Hébreux 10:24-25, l'église néon derrière en douceur ——————————————
const Scene4: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s4 + 0.2, T.s4 + 2.0);
  const apres = prog(t, A.finverset, A.finverset + 1.0);
  return (
    <>
      <Lueur x={540} y={SOL - 150} rx={260} ry={180} couleur={C.or} o={0.05 * e + 0.04 * apres} />
      <AuSol x={540} scale={1.35} opacity={lerp(0.45, 1, apres) * e}>
        <Eglise trace={e} />
      </AuSol>
      <AuSol x={820} scale={0.5} opacity={apres}>
        <Bonhomme pose={P(pose('debout'), {...FACE, penche: -3, tete: -8}, apres)} halo sens={-1} />
      </AuSol>
    </>
  );
};

// ——— Scène 5 : des masques qui apparaissent un par un au-dessus des silhouettes grises ——————
const RANG5 = [180, 360, 540, 720, 900];
const Scene5: React.FC<{t: number}> = ({t}) => (
  <>
    {RANG5.map((x, i) => {
      const a = A[`hyp${i + 1}`];
      const m = prog(t, a - 0.2, a + 0.6);
      return (
        <React.Fragment key={i}>
          <AuSol x={x} scale={0.46} opacity={0.92 * prog(t, T.s5 + 0.1 * i, T.s5 + 0.7 + 0.1 * i)}>
            <Bonhomme pose={pose('debout')} couleur={C.gris} sens={i < 2 ? 1 : -1} />
          </AuSol>
          {m > 0 && (
            <EnLAir x={x} y={SOL - 706 * 0.46 - 78} scale={0.95} opacity={m}>
              <Masque trace={m} />
            </EnLAir>
          )}
        </React.Fragment>
      );
    })}
  </>
);

// ——— Scène 6 : l'entreprise, les mêmes masques ; « as-tu déjà fui ? » ——————————————
const MASQUES6 = [0, 5, 7, 10, 2, 9];
const Scene6: React.FC<{t: number}> = ({t}) => {
  const b = prog(t, T.s6 + 0.2, T.s6 + 1.8);
  const q = prog(t, A.fui - 0.1, A.fui + 0.8);
  return (
    <>
      <AuSol x={470} scale={1.2} opacity={b}>
        <Immeuble trace={b} />
        {MASQUES6.map((k, i) => {
          const m = prog(t, A.hypent - 0.3 + i * 0.14, A.hypent + 0.4 + i * 0.14);
          const [x, y] = FENETRES_IMMEUBLE[k];
          return m > 0 ? (
            <g key={i} transform={`translate(${x} ${y - 4})`} opacity={m}>
              <Masque r={17} trace={m} />
            </g>
          ) : null;
        })}
      </AuSol>
      {q > 0 && (
        <EnLAir x={840} y={1260} scale={0.62} opacity={q}>
          <Interrogation trace={q} />
        </EnLAir>
      )}
    </>
  );
};

// ——— Scène 7 : la famille, reliée par un fil de lumière ——————————————————
const RANG7 = [190, 365, 540, 715, 890];
const S7 = 0.48;
const Scene7: React.FC<{t: number}> = ({t}) => {
  const fil = prog(t, A.famille - 0.3, A.famille + 1.6);
  const k = calculer(MAINS);
  const y = (yy: number) => SOL + S7 * yy;
  const segs = RANG7.slice(0, -1)
    .map((x, i) => {
      const x0 = x + S7 * k.mainD[0];
      const x1 = RANG7[i + 1] + S7 * k.mainG[0];
      return `M ${x0} ${y(k.mainD[1])} Q ${(x0 + x1) / 2} ${y(k.mainD[1]) + 26} ${x1} ${y(k.mainG[1])}`;
    })
    .join(' ');
  return (
    <>
      <Lueur x={540} y={SOL - 160} rx={420} ry={110} couleur={C.or} o={0.06 * fil} />
      {RANG7.map((x, i) => (
        <AuSol key={i} x={x} scale={i === 2 ? 0.5 : S7} opacity={prog(t, T.s7 + 0.1 * i, T.s7 + 0.7 + 0.1 * i)}>
          <Bonhomme pose={P(pose('debout'), MAINS, prog(t, A.famille - 0.8, A.famille))} couleur={i === 2 ? C.blanc : C.gris} halo={i === 2} />
        </AuSol>
      ))}
      {fil > 0 && (
        <g style={{filter: `drop-shadow(0 0 6px ${C.or}) drop-shadow(0 0 16px ${C.or}88)`}}>
          <path d={segs} fill="none" stroke={C.or} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - fil} />
        </g>
      )}
    </>
  );
};

// ——— Scène 8 : les dons et les talents (étoiles or vers l'église) ——————————————
const XB8 = 290;
const XE8 = 790;
const ETOILES = Array.from({length: 10}, (_, i) => ({
  depart: i < 5 ? 'dons' : 'talents',
  d: (i % 5) * 0.22,
  fx: XE8 + [-70, 60, -20, 90, -100, 30, -60, 110, 0, -120][i],
  fy: SOL - 300 - [20, 60, 120, 0, 90, 150, 40, 100, 190, 140][i],
}));
const Scene8: React.FC<{t: number}> = ({t}) => {
  const o = prog(t, T.s8, T.s8 + 0.6);
  const e = prog(t, T.s8 + 0.3, T.s8 + 1.8);
  const lum = prog(t, A.dons, A.talents + 2.0);
  const r = prog(t, A.rassemblement - 0.4, A.rassemblement + 0.6);
  const sx = XB8 + 20;
  const sy = SOL - 0.58 * 500;
  return (
    <>
      <Lueur x={XE8} y={SOL - 160} rx={230} ry={170} couleur={C.or} o={0.08 * lum} />
      <AuSol x={XE8} scale={1.25} opacity={e}>
        <Eglise trace={e} />
      </AuSol>
      <AuSol x={XB8} scale={0.58} opacity={o}>
        <Bonhomme pose={P(pose('debout'), LEVE_TETE, prog(t, A.dons - 0.4, A.dons + 0.6))} halo />
      </AuSol>
      {ETOILES.map((s, i) => {
        const a = A[s.depart] + s.d;
        const u = prog(t, a - 0.2, a + 1.5);
        if (u <= 0) return null;
        const x = lerp(sx, s.fx, u);
        const y = lerp(sy, s.fy, u) - Math.sin(u * Math.PI) * 160;
        const sc = 0.8 + 0.25 * Math.sin(t * 3 + i);
        return (
          <EnLAir key={i} x={x} y={y} scale={sc} opacity={prog(t, a - 0.2, a + 0.1)}>
            <Etoile />
          </EnLAir>
        );
      })}
      {[600, 980].map((x, i) => (
        <AuSol key={i} x={x} scale={0.4} opacity={0.9 * r}>
          <Bonhomme pose={{...FACE, penche: -3, tete: -8}} couleur={C.gris} sens={i ? -1 : 1} />
        </AuSol>
      ))}
    </>
  );
};

// ——— Scène 9 : veillons les uns sur les autres (halo or qui passe de l'un à l'autre) ——————
const Scene9: React.FC<{t: number}> = ({t}) => {
  const xa = 400;
  const xb = 680;
  const k: [number, number][] = [
    [T.s9, 0],
    [A.veillons + 0.2, 0],
    [A.veillons + 1.7, 1],
    [A.toi - 1.0, 1],
    [A.toi - 0.05, 0],
    [A.moi - 0.4, 0],
    [A.moi + 0.15, 1],
    [A.moi + 2.0, 1],
    [A.moi + 3.6, 0],
    [A.moi + 5.2, 1],
    [T.s10 + 1, 1],
  ];
  const u = interpolate(t, k.map((q) => q[0]), k.map((q) => q[1]), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  const x = lerp(xa, xb, u);
  const h = prog(t, A.veillons - 0.3, A.veillons + 0.6);
  const o = prog(t, T.s9, T.s9 + 0.6);
  return (
    <>
      <Lueur x={x} y={SOL - 210} rx={120} ry={250} couleur={C.or} o={0.13 * h} flou={36} />
      {h > 0 && <ellipse cx={x} cy={SOL - 0.62 * 650} rx={62} ry={16} fill="none" stroke={C.or} strokeWidth={4} opacity={0.85 * h} style={{filter: `drop-shadow(0 0 8px ${C.or})`}} />}
      <AuSol x={xa} scale={0.62} opacity={o}>
        <Bonhomme pose={FACE} halo />
      </AuSol>
      <AuSol x={xb} scale={0.62} opacity={o}>
        <Bonhomme pose={FACE} couleur={C.gris} sens={-1} />
      </AuSol>
    </>
  );
};

// ——— Scène 10 : mauvaises œuvres (rouge, seules et vite), puis bonnes œuvres (vert, main tendue) ——————
const MAUVAISES: [string, string][] = [
  ['HAÏR', 'm1'],
  ['DÉTESTER', 'm2'],
  ['MENTIR', 'm3'],
  ['VOLER', 'm4'],
];
const BONNES: [string, string][] = [
  ['DONNER', 'b1'],
  ['ASSISTER', 'b2'],
  ["L'OFFRANDE", 'b3'],
  ['LA DÎME', 'b4'],
  ['LES VEUVES', 'b5'],
  ['LES ORPHELINS', 'b6'],
];
const Scene10: React.FC<{t: number}> = ({t}) => {
  const main = prog(t, A.parcontre - 0.1, A.parcontre + 1.0);
  return (
    <>
      {MAUVAISES.map(([m, a], i) => {
        const fin = i < MAUVAISES.length - 1 ? A[MAUVAISES[i + 1][1]] - 0.05 : A.finm;
        return <Mot key={m} x={540} y={1010} t={m} couleur={C.rouge} taille={70} o={fenetre(t, A[a] - 0.05, fin, 0.16, 0.14)} esp={0.18} />;
      })}
      {BONNES.map(([m, a], i) => {
        const u = prog(t, A[a] - 0.15, A[a] + 0.35);
        return <Mot key={m} x={540} y={790 + i * 92 + 30 * (1 - u)} t={m} couleur={C.vert} taille={46} o={u * (1 - prog(t, T.s10b - 0.4, T.s10b))} />;
      })}
      <AuSol x={560} scale={1.35} opacity={main}>
        <MainTendue trace={main} />
      </AuSol>
    </>
  );
};

// ——— Scène 10 b : un pasteur et des leaders qui veillent sur toi ——————————————
const Scene10b: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s10b + 0.2, T.s10b + 1.6);
  const p = prog(t, A.pasteur - 0.3, A.pasteur + 0.5);
  const v = prog(t, A.veillent - 0.2, A.veillent + 1.0);
  return (
    <>
      <AuSol x={330} scale={1.15} opacity={e}>
        <Eglise trace={e} />
      </AuSol>
      <Lueur x={740} y={SOL - 200} rx={120} ry={240} couleur={C.or} o={0.12 * v} flou={36} />
      <AuSol x={540} scale={0.46} opacity={0.9 * p}>
        <Bonhomme pose={FACE} couleur={C.gris} />
      </AuSol>
      <AuSol x={740} scale={0.56} opacity={prog(t, T.s10b, T.s10b + 0.6)}>
        <Bonhomme pose={P(pose('debout'), LEVE_TETE, v)} halo sens={-1} />
      </AuSol>
    </>
  );
};

// ——— Scène 11 : la braise qui sort du feu et s'éteint lentement ——————————————
const Scene11: React.FC<{t: number}> = ({t}) => {
  const f = prog(t, T.s11 + 0.1, T.s11 + 1.4);
  const sort = prog(t, A.separe - 0.4, A.separe + 1.6);
  const eteint = prog(t, A.eteindre - 0.3, A.eteindre + 4.0);
  const bx = lerp(590, 860, sort);
  const by = lerp(SOL - 70, SOL - 18, sort) - Math.sin(sort * Math.PI) * 120;
  const col = eteint < 0.5 ? C.or : C.gris;
  const vif = 1 - eteint;
  return (
    <>
      <Lueur x={480} y={SOL - 110} rx={240} ry={190} couleur={C.or} o={0.12 * f} />
      <AuSol x={480} scale={1.15} opacity={f}>
        <Feu phase={t} trace={f} />
      </AuSol>
      <g opacity={f * lerp(1, 0.55, eteint)}>
        {vif > 0.05 && <circle cx={bx} cy={by} r={26 * vif} fill={C.or} opacity={0.35 * vif} style={{filter: 'blur(10px)'}} />}
        <circle cx={bx} cy={by} r={10} fill={col} opacity={lerp(1, 0.6, eteint)} style={{filter: `drop-shadow(0 0 ${2 + 10 * vif}px ${col})`}} />
      </g>
    </>
  );
};

// ——— Scène 12 : panneaux gris qui pointent dans tous les sens au bout du chemin ——————
const Scene12: React.FC<{t: number}> = ({t}) => {
  const ch = prog(t, T.s12 + 0.1, T.s12 + 1.6);
  const montres = [0, 1, 2, 3, 4].map((i) => prog(t, A.scene12 + 0.8 + i * 0.45, A.scene12 + 1.3 + i * 0.45));
  return (
    <>
      {/* chemin : deux bords qui se rejoignent au poteau */}
      <path d={`M 300 ${H} L 520 ${SOL + 2} M 780 ${H} L 560 ${SOL + 2}`} stroke={C.gris} strokeWidth={3} fill="none" opacity={0.35 * ch} />
      <AuSol x={540} scale={1.55} opacity={prog(t, T.s12 + 0.3, T.s12 + 1.0)} reflet={0.18}>
        <Poteau trace={prog(t, T.s12 + 0.3, T.s12 + 1.2)} montres={montres} />
      </AuSol>
    </>
  );
};

// ——— Scène 13 : « nous devons avoir un pasteur » puis les deux questions, dans le vide ——————
const Scene13: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s13 + 0.2, T.s13 + 1.6);
  const vide = prog(t, A.q1 - 0.6, A.q1 - 0.1);
  const p = prog(t, A.leader - 1.4, A.leader - 0.6);
  return (
    <g opacity={1 - vide}>
      <Lueur x={540} y={SOL - 150} rx={240} ry={170} couleur={C.or} o={0.06 * e} />
      <AuSol x={540} scale={1.2} opacity={e}>
        <Eglise trace={e} />
      </AuSol>
      <AuSol x={300} scale={0.48} opacity={0.9 * p}>
        <Bonhomme pose={FACE} couleur={C.gris} />
      </AuSol>
      <AuSol x={790} scale={0.54} opacity={prog(t, T.s13, T.s13 + 0.6)}>
        <Bonhomme pose={{...FACE, penche: -3, tete: -8}} halo sens={-1} />
      </AuSol>
    </g>
  );
};

// ——— Scène 14 : le chevalier solitaire qui saute d'une église à l'autre ——————————————
const EGL14 = [190, 480, 770];
const Scene14: React.FC<{t: number}> = ({t}) => {
  const sauts: [number, number][] = [
    [M('CHANGE', A.scene14), 1],
    [A.saut2, 2],
    [A.saut3, 0],
    [A.saut4, 1],
  ];
  let pos = 0;
  let x = EGL14[0];
  let y = 0;
  for (const [a, cible] of sauts) {
    const u = clamp01((t - (a - 0.15)) / 0.65);
    if (u <= 0) break;
    x = lerp(EGL14[pos], EGL14[cible], prog(u, 0, 1));
    y = Math.sin(u * Math.PI) * 170;
    if (u >= 1) {
      pos = cible;
      x = EGL14[pos];
      y = 0;
    }
  }
  const ch = prog(t, A.chevalier - 0.3, A.chevalier + 0.6);
  return (
    <>
      {EGL14.map((ex, i) => (
        <AuSol key={i} x={ex} scale={0.72} opacity={prog(t, T.s14 + 0.2 * i, T.s14 + 0.9 + 0.2 * i)}>
          <Eglise trace={prog(t, T.s14 + 0.2 * i, T.s14 + 1.5 + 0.2 * i)} />
        </AuSol>
      ))}
      <AuSol x={x + 100} y={y} scale={0.4} opacity={ch} reflet={y > 4 ? 0.12 : 0.25}>
        <Bonhomme pose={BOUCLIER} couleur={C.gris} />
        <g transform="translate(150 -390) scale(1.9)">
          <Bouclier trace={ch} />
        </g>
      </AuSol>
    </>
  );
};

// ——— Scène 15 : travail, business, projets restent allumés ; puis l'église s'allume ——————
const Scene15: React.FC<{t: number}> = ({t}) => {
  const i1 = prog(t, A.travail - 0.4, A.travail + 0.6);
  const i2 = prog(t, A.business - 0.4, A.business + 0.6);
  const i3 = prog(t, A.projets - 0.4, A.projets + 0.6);
  const eg = prog(t, A.aussi - 0.2, A.aussi + 1.2);
  const fond = prog(t, T.s15 + 0.2, T.s15 + 1.4);
  return (
    <>
      <AuSol x={180} scale={0.95} opacity={i1}>
        <Mallette trace={i1} />
      </AuSol>
      <AuSol x={410} scale={0.48} opacity={i2}>
        <Boutique couleur={C.or} trace={i2} />
      </AuSol>
      <AuSol x={640} scale={0.95} opacity={i3}>
        <Plan trace={i3} />
      </AuSol>
      <Lueur x={880} y={SOL - 150} rx={170} ry={170} couleur={C.or} o={0.1 * eg} />
      <AuSol x={880} scale={1.05} opacity={lerp(0.22 * fond, 1, eg)}>
        <g style={{filter: `drop-shadow(0 0 ${14 * eg}px rgba(244,246,249,${0.5 * eg}))`}}>
          <Eglise trace={fond} />
        </g>
      </AuSol>
    </>
  );
};

// ——— Scène 16 : les services autour de l'église (chorale, protocole, évangélisation, prière) ——————
const Scene16: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s16 + 0.2, T.s16 + 1.6);
  const fid = prog(t, M('FIDÈLE', A.scene16) - 0.2, M('FIDÈLE', A.scene16) + 1.0);
  const icone = (a: number) => prog(t, a - 0.3, a + 0.6);
  const c1 = icone(A.chorale);
  const c2 = icone(A.protocole);
  const c3 = icone(A.evangelisation);
  const c4 = icone(A.priere);
  return (
    <>
      <Lueur x={540} y={SOL - 170} rx={260} ry={200} couleur={C.or} o={0.05 * e + 0.05 * fid} />
      <AuSol x={540} scale={1.3} opacity={e}>
        <Eglise trace={e} />
      </AuSol>
      {c1 > 0 && (
        <EnLAir x={250} y={1250} scale={1.1} opacity={c1}>
          <Notes trace={c1} />
        </EnLAir>
      )}
      {c2 > 0 && (
        <EnLAir x={390} y={1030} scale={1.0} opacity={c2}>
          <Badge trace={c2} />
        </EnLAir>
      )}
      {c3 > 0 && (
        <EnLAir x={700} y={1050} scale={1.0} opacity={c3}>
          <PorteVoix trace={c3} />
        </EnLAir>
      )}
      {c4 > 0 && (
        <EnLAir x={840} y={1340} scale={0.8} opacity={c4}>
          <MainsJointes trace={c4} />
        </EnLAir>
      )}
    </>
  );
};

// ——— Scène 17 : « exhortons-nous réciproquement » — l'assemblée qui s'encourage ——————————
const RANG17 = [190, 320, 760, 890];
const Scene17: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s17 + 0.2, T.s17 + 1.6);
  const ex = prog(t, A.exhortons - 0.2, A.exhortons + 1.6);
  return (
    <>
      <Lueur x={540} y={SOL - 140} rx={460} ry={150} couleur={C.or} o={0.04 * e + 0.08 * ex} />
      <AuSol x={540} scale={1.15} opacity={e}>
        <Eglise trace={e} />
      </AuSol>
      {RANG17.map((x, i) => {
        const l = prog(t, A.exhortons - 0.2 + i * 0.25, A.exhortons + 0.8 + i * 0.25);
        return (
          <AuSol key={i} x={x} scale={0.42} opacity={prog(t, T.s17 + 0.1 * i, T.s17 + 0.7 + 0.1 * i)}>
            <g style={{filter: `drop-shadow(0 0 ${12 * l}px ${C.or}aa)`}}>
              <Bonhomme pose={P(pose('debout'), LEVE_TETE, l)} couleur={i === 1 ? C.blanc : C.gris} sens={x < 540 ? 1 : -1} halo={i === 1} />
            </g>
          </AuSol>
        );
      })}
    </>
  );
};

// ——— Scène 18 : fier de ton Église locale ; nourri, formé, bâti, envoyé ; puis les questions dans le vide ——————
const Scene18: React.FC<{t: number}> = ({t}) => {
  const e = prog(t, T.s18 + 0.2, T.s18 + 1.6);
  const fier = prog(t, A.fier - 0.4, A.fier + 0.6);
  const lum = Math.max(0.35 * fier, prog(t, A.nourriture - 0.2, A.bati + 0.8));
  const va = prog(t, A.monde - 0.2, A.monde + 2.4);
  const marcheOn = t > A.monde - 0.2 && t < A.monde + 2.4;
  const vide = prog(t, A.q3 - 0.6, A.q3 - 0.1);
  return (
    <g opacity={1 - vide}>
      <Lueur x={330} y={SOL - 150} rx={210} ry={170} couleur={C.or} o={0.04 * e + 0.08 * lum} />
      <AuSol x={330} scale={1.2} opacity={e}>
        <Eglise trace={e} />
      </AuSol>
      <Lueur x={lerp(640, 880, va)} y={SOL - 210} rx={110} ry={240} couleur={C.or} o={0.12 * lum} flou={34} />
      <AuSol x={lerp(640, 880, va)} scale={0.6} opacity={prog(t, T.s18, T.s18 + 0.6)}>
        <Bonhomme pose={marcheOn ? marche(t * 6.5, FIER) : P(pose('debout'), FIER, fier)} halo />
      </AuSol>
    </g>
  );
};

// ——— Scène 19 : tu es saint, juste et parfait en Christ ——————————————————
const Scene19: React.FC<{t: number}> = ({t}) => {
  const lum = lerp(0.35, 1, Math.max(prog(t, A.saint - 0.2, A.saint + 0.6) * 0.45, prog(t, A.juste - 0.2, A.juste + 0.6) * 0.72, prog(t, A.parfait - 0.2, A.parfait + 0.8)));
  const o = prog(t, T.s19, T.s19 + 0.8);
  return (
    <>
      <Rayon id="r19" x={540} yBas={SOL} intensite={lum * o} largeurHaut={160} largeurBas={900} />
      <AuSol x={540} scale={0.62} opacity={o}>
        <Bonhomme pose={P(pose('debout'), LEVE_TETE, prog(t, A.saint - 0.3, A.saint + 0.8))} halo />
      </AuSol>
    </>
  );
};

/** reprise courte « N'ABANDONNONS PAS NOTRE ASSEMBLÉE » (HÉBREUX 10:25), mot par mot sur « n'abandonnons pas nos assemblées » */
const reprise = (k: number): Phrase => {
  const [a, b, c, d] = ['ra', 'rb', 'rc', 'rd'].map((x) => A[`${x}${k}`]);
  return {
    zone: 'verset',
    ref: `HÉBREUX 10:25#${k}`,
    start: a,
    end: hautSuivant(d) - 0.1,
    lines: [
      [
        {t: "« N'ABANDONNONS", c: 'w', s: a},
        {t: 'PAS', c: 'w', s: b},
      ],
      [
        {t: 'NOTRE', c: 'w', s: c},
        {t: 'ASSEMBLÉE »', c: 'w', s: d},
      ],
    ],
  };
};
const REPRISES = [1, 2, 3].map(reprise);
const PHRASES_CARTES = [...PHRASES, ...REPRISES];

export const Predication05: React.FC = () => {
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
    : t < T.s12 ? <Scene11 t={t} />
    : t < T.s13 ? <Scene12 t={t} />
    : t < T.s14 ? <Scene13 t={t} />
    : t < T.s15 ? <Scene14 t={t} />
    : t < T.s16 ? <Scene15 t={t} />
    : t < T.s17 ? <Scene16 t={t} />
    : t < T.s18 ? <Scene17 t={t} />
    : t < T.s19 ? <Scene18 t={t} />
    : t < CARTE ? <Scene19 t={t} />
    : null;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < CARTE && (
        <Scene
          overlay={
            <>
              <CarteVerset phrases={PHRASES_CARTES} ref_="HÉBREUX 10:24-25" yCentre={760} hauteur={470} />
              {REPRISES.map((p) => (
                <CarteVerset key={p.ref} phrases={PHRASES_CARTES} ref_={p.ref!} yCentre={780} hauteur={320} />
              ))}
            </>
          }
        >
          {scene}
        </Scene>
      )}
      <FonduNoir coupures={Object.values(T).concat([CARTE])} debut={0} finNoir={NOIR} />
      <TexteHaut phrases={PHRASES} coupure={CARTE - 0.05} />
      <RefOr texte="ACTES 2:42" de={M('ACTES')} a={finPhrase(A.finactes)} />
      <RefOr texte="HÉBREUX 10:25" de={A.exhortons} a={finPhrase(A.exhortons)} top={470} />
      <BandeauMeditation fin={CARTE} />
      <CarteMidigrad debut={CARTE} />
    </AbsoluteFill>
  );
};
