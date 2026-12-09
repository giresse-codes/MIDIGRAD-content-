import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {AuSol} from '../components/Scene';
import {Bonhomme, melange, Pose, POSES} from '../components/Bonhomme';
import {Bible, Cadenas, Coeur, Colombe, Croix, Eglise, Interrogation, MainsJointes, Pain, Rayon, Tablettes, Tombeau} from '../components/IconeNeon';
import {usePolice} from '../components/Texte';
import {prog, SOL} from '../style';
import {CarteFin, FIN_DUREE} from './CarteFin';
import {Cercles, Decor, Lueur} from './Decor';
import {Accroche, Bloc, CarteVerset, Chunk, Entete, GrandTexte, MotV, PROCHAIN_DUREE, Prochainement, SousTitres} from './Textes';
import {Theme, ThemeCtx, useT} from './theme';

export type Donnees = {finVoix: number; mots: MotV[]; blocs: Bloc[]; chunks: Chunk[]; ancres: Record<string, number>};

const LEVE: Pose = {penche: -4, tete: -22, brasG: [-14, 4], brasD: [14, -4], jambeG: [-6, 0], jambeD: [6, 0]};
const BAS: Pose = {penche: 10, tete: 28, brasG: [-6, 2], brasD: [6, -2], jambeG: [-5, 0], jambeD: [5, 0]};
const POSE: Record<string, Pose> = {debout: POSES.debout, leve: LEVE, bas: BAS, genoux: POSES.genoux, bras: POSES.brasLeves, voute: POSES.voute, pointe: POSES.pointe, haut: POSES.regardHaut};

type Coul = 'or' | 'creme' | 'neg' | 'pos' | 'second' | 'ombre';
/** élément d'une scène */
export type El = {
  k: 'perso' | 'foule' | 'croix' | 'bible' | 'coeur' | 'interrogation' | 'tablettes' | 'colombe' | 'tombeau' | 'eglise' | 'cadenas' | 'pain' | 'mains' | 'soin' | 'rayon' | 'cercles' | 'lueur';
  x?: number;
  s?: number;
  y?: number;
  pose?: string;
  pose2?: string; // pose vers laquelle on va à t2
  t2?: number;
  c?: Coul;
  sens?: number;
  de?: number; // apparition décalée (s après le début de la scène)
  union?: number; // cercles : instant où ils se rejoignent
};
export type SceneDef = {de: number; els: El[]};

const couleur = (T: Theme, c?: Coul) => ({or: T.or, creme: T.creme, neg: T.neg, pos: T.pos, second: T.second, ombre: T.ombre})[c ?? 'creme'];

/** croix de soin (hôpital) */
const Soin: React.FC<{c: string; trace: number}> = ({c, trace}) => (
  <g style={{filter: `drop-shadow(0 0 6px ${c}) drop-shadow(0 0 16px ${c}88)`}}>
    <rect x={-90} y={-200} width={180} height={180} rx={30} fill={c} fillOpacity={0.1 * trace} stroke={c} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trace} />
    <path d="M -22 -170 L 22 -170 L 22 -132 L 60 -132 L 60 -88 L 22 -88 L 22 -50 L -22 -50 L -22 -88 L -60 -88 L -60 -132 L -22 -132 Z" fill={c} fillOpacity={0.2 * trace} stroke={c} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - trace} />
  </g>
);

const Element: React.FC<{e: El; t: number; d0: number; i: number}> = ({e, t, d0, i}) => {
  const T = useT();
  const v = T.vitesse;
  const a = d0 + (e.de ?? 0.15 * i);
  const tr = prog(t, a, a + 2 / v);
  const o = prog(t, a - 0.1, a + 0.7 / v);
  const x = e.x ?? 540;
  const c = couleur(T, e.c ?? (['croix', 'bible', 'coeur', 'interrogation', 'mains', 'rayon', 'cercles'].includes(e.k) ? 'or' : 'creme'));
  const poseA = POSE[e.pose ?? 'debout'];
  const pose = e.pose2 && e.t2 !== undefined ? melange(poseA, POSE[e.pose2], prog(t, e.t2 - 0.3, e.t2 + 1.2 / v)) : poseA;
  switch (e.k) {
    case 'perso':
      return (
        <AuSol x={x} scale={e.s ?? 0.42} opacity={o}>
          <Bonhomme pose={pose} couleur={c} halo sens={e.sens} />
        </AuSol>
      );
    case 'foule':
      return (
        <>
          {[180, 340, 540, 740, 900].map((xx, j) => (
            <AuSol key={j} x={xx} scale={e.s ?? 0.32} opacity={prog(t, a + 0.15 * j, a + 0.8 + 0.15 * j)}>
              <Bonhomme pose={pose} couleur={couleur(T, e.c ?? 'ombre')} halo sens={xx < 540 ? 1 : -1} />
            </AuSol>
          ))}
        </>
      );
    case 'rayon':
      return <Rayon id={`r${i}_${Math.round(d0 * 10)}`} x={x} yBas={SOL} intensite={tr} largeurHaut={110} largeurBas={(e.s ?? 1) * 580} couleur={c} />;
    case 'lueur':
      return <Lueur x={x} y={SOL - 160} rx={300 * (e.s ?? 1)} ry={240 * (e.s ?? 1)} couleur={c} o={0.09 * o} />;
    case 'cercles':
      return <Cercles union={e.union !== undefined ? prog(t, e.union - 0.5, e.union + 1.5) : 0} o={o} y={e.y} />;
    default: {
      const ic = (() => {
        switch (e.k) {
          case 'croix':
            return <Croix trace={tr} h={430} couleur={c} />;
          case 'bible':
            return <Bible trace={tr} couleur={c} />;
          case 'coeur':
            return <Coeur trace={tr} couleur={c} />;
          case 'interrogation':
            return <Interrogation trace={tr} couleur={c} />;
          case 'tablettes':
            return <Tablettes trace={tr} lignes={tr} couleur={c} />;
          case 'colombe':
            return <Colombe trace={tr} couleur={c} aile={Math.sin(t * 3) * 0.5 + 0.5} />;
          case 'tombeau':
            return <Tombeau trace={tr} couleur={c} />;
          case 'eglise':
            return <Eglise trace={tr} couleur={c} />;
          case 'cadenas':
            return <Cadenas trace={tr} couleur={c} ouvert={e.t2 !== undefined ? prog(t, e.t2, e.t2 + 0.8) : 0} />;
          case 'pain':
            return <Pain trace={tr} couleur={c} />;
          case 'mains':
            return <MainsJointes trace={tr} couleur={c} />;
          case 'soin':
            return <Soin c={c} trace={tr} />;
          default:
            return null;
        }
      })();
      return (
        <AuSol x={x} scale={e.s ?? 1} opacity={o} y={e.y ?? 0} reflet={e.y ? 0 : 0.25}>
          {ic}
        </AuSol>
      );
    }
  }
};

export type VideoProps = {
  data: Donnees;
  theme: Theme;
  badge: string;
  accroche: string[];
  rappel?: string;
  finAccroche: number;
  scenes: SceneDef[];
  prochain?: {titre: string[]; badge: string};
  dessus?: (t: number) => React.ReactNode; // éléments propres à la vidéo (liste, bandeau…)
  yVerset?: (b: Bloc) => number;
};

/** début de la carte de fin (même formule que outils/loic_mixer.py) */
export const debutFin = (finVoix: number, prochain: boolean) => (prochain ? finVoix + 0.8 + PROCHAIN_DUREE - 0.2 : finVoix + 1.0);
export const dureeVideo = (finVoix: number, prochain: boolean) => debutFin(finVoix, prochain) + FIN_DUREE;

export const VideoLoic: React.FC<VideoProps> = ({data, theme, badge, accroche, rappel, finAccroche, scenes, prochain, dessus, yVerset}) => {
  usePolice();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const FINV = data.finVoix;
  const FIN = debutFin(FINV, !!prochain);
  const finScenes = prochain ? FINV + 0.8 : FIN;
  const cuts = scenes.map((s) => s.de).filter((d) => d > 0);
  let k = 0;
  for (let i = 0; i < scenes.length; i++) if (t >= scenes[i].de) k = i;
  const d0 = scenes[k].de;
  const d1 = scenes[k + 1]?.de ?? finScenes;
  const zoom = (t - d0) / Math.max(1, d1 - d0);
  const demi = 0.32 / theme.vitesse;
  let noir = 0;
  for (const c of cuts) noir = Math.max(noir, 1 - Math.abs(t - c) / demi);
  noir = Math.max(noir, interpolate(t, [finScenes - 0.6, finScenes], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const blocs = data.blocs;
  return (
    <ThemeCtx.Provider value={theme}>
      <AbsoluteFill style={{background: '#000'}}>
        {t < finScenes + 0.05 && (
          <>
            <Decor zoom={zoom} derive={Math.sin(t * 0.07 * theme.vitesse) * 0.8 + Math.sin(d0) * 0.4}>
              {scenes[k].els.map((e, i) => (
                <Element key={`${k}-${i}`} e={e} t={t} d0={d0} i={i} />
              ))}
            </Decor>
            <AbsoluteFill style={{background: '#000', opacity: Math.min(1, noir)}} />
            {blocs.filter((b) => b.type === 'verset').map((b, i) => (
              <CarteVerset key={`v${i}`} b={b} mots={data.mots} yCentre={yVerset ? yVerset(b) : 790} hauteur={b.pages.some((p) => p.length > 5) ? 660 : 600} />
            ))}
            {blocs.filter((b) => b.type === 'grand' || b.type === 'question').map((b, i) => (
              <GrandTexte key={`g${i}`} b={b} mots={data.mots} y={760} taille={b.pages[0].length === 1 && b.pages[0][0].length <= 2 ? 110 : 66} cadre={b.type === 'question'} />
            ))}
            {dessus && dessus(t)}
            <SousTitres chunks={data.chunks} mots={data.mots} />
            <Accroche lignes={accroche} fin={finAccroche} rappel={rappel} />
          </>
        )}
        {prochain && (
          <>
            <AbsoluteFill style={{opacity: t >= finScenes && t < FIN + 0.2 ? 1 : 0}}>
              {t >= finScenes && <Decor zoom={(t - finScenes) / 4} lumiere={0.8} />}
            </AbsoluteFill>
            <Prochainement debut={FINV + 0.8} titre={prochain.titre} badge={prochain.badge} />
          </>
        )}
        <Entete fin={FIN} texte="RÉPONSE DE L'APÔTRE PARIS TALLA" badge={badge} />
        <AbsoluteFill style={{background: '#000', opacity: interpolate(t, [FIN - 0.5, FIN], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (t < FIN + 0.8 ? 1 : 0)}} />
        <CarteFin debut={FIN} />
      </AbsoluteFill>
    </ThemeCtx.Provider>
  );
};
