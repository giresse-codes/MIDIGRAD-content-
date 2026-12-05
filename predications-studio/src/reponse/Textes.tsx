import React from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {MONO, W} from '../style';
import {K, Ton, ton} from './theme';

export type MotV = {t: string; s: number; e: number; c?: Ton};
/** ligne = liste d'indices de mots */
export type Bloc = {
  type: 'verset' | 'grand' | 'question' | 'rappel' | 'final' | 'colonnes';
  ref?: string;
  refs?: string[] | null;
  start: number;
  end: number;
  pages: number[][][]; // pages → lignes → indices de mots
  pageStart: number[];
};
export type Chunk = {start: number; end: number; lines: number[][]};

let semi = false;
export const usePoliceSemi = () => {
  const [h] = React.useState(() => (semi ? null : delayRender('police-semi')));
  React.useEffect(() => {
    if (h === null) return;
    new FontFace(MONO, `url(${staticFile('JetBrainsMono-SemiBold.ttf')})`, {weight: '600'})
      .load()
      .then((ff) => {
        document.fonts.add(ff);
        semi = true;
        continueRender(h);
      })
      .catch(() => continueRender(h));
  }, [h]);
};

const clampO = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const maj = (s: string) => s.toLocaleUpperCase('fr-FR');

/** une ligne de mots, chaque mot apparaît à son instant ; option : mot actif mis en valeur */
const LigneMots: React.FC<{ids: number[]; mots: MotV[]; t: number; actif?: boolean; couleurBase?: string; hauteur: number}> = ({
  ids,
  mots,
  t,
  actif,
  couleurBase,
  hauteur,
}) => (
  <div style={{whiteSpace: 'nowrap', lineHeight: `${hauteur}px`, height: hauteur}}>
    {ids.map((i, j) => {
      const m = mots[i];
      const o = interpolate(t, [m.s - 0.03, m.s + 0.09], [0, 1], clampO);
      const suivant = mots[i + 1]?.s ?? m.e + 0.4;
      const estActif = actif && t >= m.s - 0.03 && t < Math.max(m.e, Math.min(suivant, m.e + 0.25));
      const base = couleurBase ?? ton(m.c);
      const col = estActif ? K.orVif : base;
      return (
        <span
          key={j}
          style={{
            opacity: o,
            color: col,
            textShadow: estActif ? `0 0 16px ${K.or}88, 0 2px 6px rgba(0,0,0,0.9)` : m.c && m.c !== 'w' ? `0 0 14px ${base}66, 0 2px 6px rgba(0,0,0,0.8)` : '0 2px 6px rgba(0,0,0,0.85)',
          }}
        >
          {maj(m.t)}
          {j < ids.length - 1 ? ' ' : ''}
        </span>
      );
    })}
  </div>
);

/** Sous-titres dynamiques en bas : 2 lignes max, mot actif en or */
export const SousTitres: React.FC<{chunks: Chunk[]; mots: MotV[]; masque?: (t: number) => boolean}> = ({chunks, mots, masque}) => {
  usePoliceSemi();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const c = chunks.find((k) => t >= k.start - 0.05 && t < k.end);
  if (!c || (masque && masque(t))) return null;
  const o = interpolate(t, [c.end - 0.15, c.end], [1, 0], clampO);
  return (
    <AbsoluteFill>
      {/* bande sombre très douce pour la lisibilité */}
      <div style={{position: 'absolute', left: 0, top: 1545, width: W, height: 230, background: 'linear-gradient(180deg, transparent, rgba(8,5,3,0.55) 35%, rgba(8,5,3,0.55) 70%, transparent)'}} />
      <div
        style={{
          position: 'absolute',
          top: 1585,
          width: W,
          textAlign: 'center',
          fontFamily: MONO,
          fontWeight: 600,
          fontSize: 40,
          letterSpacing: '0.04em',
          opacity: o,
        }}
      >
        {c.lines.map((l, i) => (
          <LigneMots key={i} ids={l} mots={mots} t={t} actif couleurBase={K.creme} hauteur={66} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** apparition / disparition d'un bloc */
const opBloc = (t: number, b: Bloc, entree = 0.45, sortie = 0.35) =>
  interpolate(t, [b.start - entree, b.start, b.end - sortie, b.end], [0, 1, 1, 0], clampO);

const pageActive = (t: number, b: Bloc) => {
  let k = 0;
  for (let i = 0; i < b.pageStart.length; i++) if (t >= b.pageStart[i] - 0.1) k = i;
  return k;
};

const Pages: React.FC<{b: Bloc; mots: MotV[]; t: number; taille: number; hauteur: number; couleurBase?: string; poids?: number; esp?: string}> = ({
  b,
  mots,
  t,
  taille,
  hauteur,
  couleurBase,
  poids = 700,
  esp = '0.05em',
}) => {
  const k = pageActive(t, b);
  return (
    <>
      {b.pages.map((p, i) => {
        if (i !== k && i !== k - 1) return null;
        // la page précédente s'efface quand la suivante commence
        const o = i === k ? 1 : interpolate(t, [b.pageStart[k] - 0.1, b.pageStart[k] + 0.1], [1, 0], clampO);
        if (o <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', textAlign: 'center', fontSize: taille, fontWeight: poids, letterSpacing: esp, opacity: o}}>
            {p.map((l, j) => (
              <LigneMots key={j} ids={l} mots={mots} t={t} couleurBase={couleurBase} hauteur={hauteur} />
            ))}
          </div>
        );
      })}
    </>
  );
};

/** Carte verset élégante : texte mot à mot + référence courte en or */
export const CarteVerset: React.FC<{b: Bloc; mots: MotV[]; yCentre?: number; hauteur?: number; largeur?: number}> = ({b, mots, yCentre = 860, hauteur = 640, largeur = 920}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (t < b.start - 0.5 || t > b.end + 0.02) return null;
  const o = opBloc(t, b);
  const glisse = interpolate(t, [b.start - 0.5, b.start + 0.2], [22, 0], clampO);
  const filet = interpolate(t, [b.start - 0.2, b.start + 0.8], [0, 1], clampO);
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div
        style={{
          position: 'absolute',
          left: (W - largeur) / 2,
          top: yCentre - hauteur / 2 + glisse,
          width: largeur,
          height: hauteur,
          borderRadius: 26,
          border: `1.5px solid ${K.or}55`,
          background: 'linear-gradient(180deg, rgba(38,26,16,0.86), rgba(20,13,8,0.88))',
          boxShadow: `0 0 60px ${K.or}1F, inset 0 0 40px ${K.or}10, 0 30px 60px rgba(0,0,0,0.5)`,
          fontFamily: MONO,
        }}
      >
        {/* guillemets décoratifs */}
        <div style={{position: 'absolute', top: 18, left: 34, fontSize: 90, color: K.or, opacity: 0.35, fontWeight: 700, lineHeight: '90px'}}>«</div>
        <div style={{position: 'absolute', top: 40, left: 0, width: largeur, height: hauteur - 150, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Pages b={b} mots={mots} t={t} taille={38} hauteur={64} couleurBase={K.creme} />
        </div>
        <div style={{position: 'absolute', bottom: 92, left: largeur / 2 - 150 * filet, width: 300 * filet, height: 1.5, background: K.or, opacity: 0.6}} />
        <div
          style={{
            position: 'absolute',
            bottom: 34,
            width: largeur,
            textAlign: 'center',
            fontSize: 32,
            fontWeight: 700,
            letterSpacing: '0.16em',
            textIndent: '0.16em',
            color: K.or,
            textShadow: `0 0 14px ${K.or}55`,
          }}
        >
          {b.refs ? b.refs[pageActive(t, b)] : b.ref}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Grand texte animé centré (phrases clés, question) : mots en relief doux */
export const GrandTexte: React.FC<{b: Bloc; mots: MotV[]; y?: number; taille?: number; cadre?: boolean}> = ({b, mots, y = 820, taille = 62, cadre}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (t < b.start - 0.4 || t > b.end + 0.02) return null;
  const o = opBloc(t, b, 0.3, 0.4);
  const echelle = interpolate(t, [b.start - 0.3, b.end], [0.97, 1.03], clampO);
  const nLignes = Math.max(...b.pages.map((p) => p.length));
  const h = nLignes * taille * 1.45;
  return (
    <AbsoluteFill style={{opacity: o}}>
      {cadre && (
        <div
          style={{
            position: 'absolute',
            left: 70,
            width: W - 140,
            top: y - h / 2 - 70,
            height: h + 140,
            borderTop: `1.5px solid ${K.or}66`,
            borderBottom: `1.5px solid ${K.or}66`,
            background: `radial-gradient(ellipse 70% 60% at 50% 50%, ${K.or}12, transparent 80%)`,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          top: y - h / 2,
          height: h,
          width: W,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: MONO,
          transform: `scale(${echelle})`,
        }}
      >
        <Pages b={b} mots={mots} t={t} taille={taille} hauteur={taille * 1.45} esp="0.06em" />
      </div>
    </AbsoluteFill>
  );
};

/** En-tête permanent */
export const Entete: React.FC<{fin: number; texte: string}> = ({fin, texte}) => {
  usePoliceSemi();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const o = interpolate(t, [0.2, 1.2, fin - 0.35, fin], [0, 1, 1, 0], clampO);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div
        style={{
          position: 'absolute',
          top: 100,
          width: W,
          textAlign: 'center',
          fontFamily: MONO,
          fontWeight: 600,
          fontSize: 27,
          letterSpacing: '0.16em',
          textIndent: '0.16em',
          color: K.or,
          opacity: 0.9,
          textShadow: `0 0 12px ${K.or}40`,
          whiteSpace: 'nowrap',
        }}
      >
        {texte}
      </div>
      <div style={{position: 'absolute', top: 152, left: W / 2 - 320, width: 640, height: 1, background: `linear-gradient(90deg, transparent, ${K.or}AA, transparent)`}} />
    </AbsoluteFill>
  );
};

/** Texte fixe (non dit par la voix), ex. le titre : apparition douce */
export const TexteFixe: React.FC<{lignes: string[]; de: number; a: number; y: number; taille: number; couleur?: string; esp?: string}> = ({
  lignes,
  de,
  a,
  y,
  taille,
  couleur = K.creme,
  esp = '0.08em',
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const o = interpolate(t, [de, de + 1.2, a - 0.5, a], [0, 1, 1, 0], clampO);
  if (o <= 0) return null;
  const monte = interpolate(t, [de, de + 1.6], [16, 0], clampO);
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div
        style={{
          position: 'absolute',
          top: y + monte,
          width: W,
          textAlign: 'center',
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: taille,
          letterSpacing: esp,
          textIndent: esp,
          lineHeight: 1.4,
          color: couleur,
          textShadow: `0 0 22px ${K.or}33`,
        }}
      >
        {lignes.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
