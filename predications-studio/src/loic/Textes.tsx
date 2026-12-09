import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {MONO, W} from '../style';
import {usePoliceSemi} from '../reponse/Textes';
import {Theme, Ton, ton, useT} from './theme';

export type MotV = {t: string; s: number; e: number; c?: Ton};
export type Bloc = {
  type: 'verset' | 'grand' | 'question' | 'rappel' | 'final' | 'colonnes' | 'liste';
  ref?: string;
  refs?: string[] | null;
  start: number;
  end: number;
  pages: number[][][];
  pageStart: number[];
};
export type Chunk = {start: number; end: number; lines: number[][]};

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const maj = (s: string) => s.toLocaleUpperCase('fr-FR');
const useTemps = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};

const LigneMots: React.FC<{ids: number[]; mots: MotV[]; t: number; actif?: boolean; base?: string; hauteur: number; T: Theme; couleurs?: boolean}> = ({
  ids,
  mots,
  t,
  actif,
  base,
  hauteur,
  T,
  couleurs = true,
}) => (
  <div style={{whiteSpace: 'nowrap', lineHeight: `${hauteur}px`, height: hauteur}}>
    {ids.map((i, j) => {
      const m = mots[i];
      const o = interpolate(t, [m.s - 0.03, m.s + 0.09], [0, 1], cl);
      const suivant = mots[i + 1]?.s ?? m.e + 0.4;
      const estActif = actif && t >= m.s - 0.03 && t < Math.max(m.e, Math.min(suivant, m.e + 0.25));
      const b = couleurs && m.c && m.c !== 'w' ? ton(T, m.c) : base ?? ton(T, m.c);
      const col = estActif ? T.orVif : b;
      return (
        <span
          key={j}
          style={{
            opacity: o,
            color: col,
            textShadow: estActif ? `0 0 16px ${T.or}88, 0 2px 6px rgba(0,0,0,0.9)` : couleurs && m.c && m.c !== 'w' ? `0 0 14px ${b}55` : base ? 'none' : '0 2px 6px rgba(0,0,0,0.85)',
          }}
        >
          {maj(m.t)}
          {j < ids.length - 1 ? ' ' : ''}
        </span>
      );
    })}
  </div>
);

/** Sous-titres dynamiques en bas : 2 lignes max, mot actif mis en valeur */
export const SousTitres: React.FC<{chunks: Chunk[]; mots: MotV[]}> = ({chunks, mots}) => {
  usePoliceSemi();
  const T = useT();
  const t = useTemps();
  const c = chunks.find((k) => t >= k.start - 0.05 && t < k.end);
  if (!c) return null;
  const o = interpolate(t, [c.end - 0.15, c.end], [1, 0], cl);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: 1545, width: W, height: 230, background: 'linear-gradient(180deg, transparent, rgba(4,3,2,0.55) 35%, rgba(4,3,2,0.55) 70%, transparent)'}} />
      <div style={{position: 'absolute', top: 1585, width: W, textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 40, letterSpacing: '0.04em', opacity: o}}>
        {c.lines.map((l, i) => (
          <LigneMots key={i} ids={l} mots={mots} t={t} actif base={T.creme} hauteur={66} T={T} couleurs={false} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const opBloc = (t: number, b: Bloc, entree = 0.45, sortie = 0.35) => interpolate(t, [b.start - entree, b.start, b.end - sortie, b.end], [0, 1, 1, 0], cl);
const pageActive = (t: number, b: Bloc) => {
  let k = 0;
  for (let i = 0; i < b.pageStart.length; i++) if (t >= b.pageStart[i] - 0.1) k = i;
  return k;
};

const Pages: React.FC<{b: Bloc; mots: MotV[]; t: number; taille: number; hauteur: number; base?: string; esp?: string; T: Theme}> = ({b, mots, t, taille, hauteur, base, esp = '0.05em', T}) => {
  const k = pageActive(t, b);
  return (
    <>
      {b.pages.map((p, i) => {
        if (i !== k) return null;
        // fondu enchaîné sans chevauchement : la page sortante s'efface avant que la suivante n'apparaisse
        const entree = k === 0 ? 1 : interpolate(t, [b.pageStart[k] - 0.1, b.pageStart[k] + 0.08], [0, 1], cl);
        const sortie = k + 1 < b.pageStart.length ? interpolate(t, [b.pageStart[k + 1] - 0.28, b.pageStart[k + 1] - 0.1], [1, 0], cl) : 1;
        const o = entree * sortie;
        if (o <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', textAlign: 'center', fontSize: taille, fontWeight: 700, letterSpacing: esp, opacity: o}}>
            {p.map((l, j) => (
              <LigneMots key={j} ids={l} mots={mots} t={t} base={base} hauteur={hauteur} T={T} />
            ))}
          </div>
        );
      })}
    </>
  );
};

/** Carte verset : parchemin (vidéo 1), citation encadrée (vidéo 2) ou livre ouvert (vidéo 3) */
export const CarteVerset: React.FC<{b: Bloc; mots: MotV[]; yCentre?: number; hauteur?: number}> = ({b, mots, yCentre = 800, hauteur = 640}) => {
  const T = useT();
  const t = useTemps();
  if (t < b.start - 0.5 || t > b.end + 0.02) return null;
  const o = opBloc(t, b);
  const ent = interpolate(t, [b.start - 0.5, b.start + 0.25], [0, 1], cl);
  const ref = b.refs ? b.refs[pageActive(t, b)] : b.ref;
  const largeur = 920;
  const top = yCentre - hauteur / 2;
  const left = (W - largeur) / 2;
  if (T.carte === 'parchemin') {
    // page de parchemin qui se déroule : rouleaux en haut et en bas, hauteur qui s'ouvre
    const h = hauteur * (0.25 + 0.75 * ent);
    const rouleau = (y: number) => (
      <div style={{position: 'absolute', left: left - 24, top: y - 18, width: largeur + 48, height: 36, borderRadius: 18, background: 'linear-gradient(180deg, #E9D3A6, #B8955E 60%, #8A6A3C)', boxShadow: '0 6px 18px rgba(0,0,0,0.5)'}} />
    );
    return (
      <AbsoluteFill style={{opacity: o}}>
        <div
          style={{
            position: 'absolute',
            left,
            top: yCentre - h / 2,
            width: largeur,
            height: h,
            overflow: 'hidden',
            background: 'linear-gradient(180deg, #EAD8B4 0%, #F4E6C8 18%, #F1E0BE 82%, #E2CC9F 100%)',
            boxShadow: `0 0 70px ${T.or}30, inset 0 0 60px rgba(120,80,30,0.35)`,
            fontFamily: MONO,
          }}
        >
          <div style={{position: 'absolute', top: hauteur / 2 - h / 2, left: 0, width: largeur, height: hauteur}}>
            <div style={{position: 'absolute', top: 30, left: 0, width: largeur, height: hauteur - 150, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Pages b={b} mots={mots} t={t} taille={38} hauteur={64} base="#3B2A16" T={{...T, or: '#9A6418', neg: '#9A3E22', pos: '#4F7A3A'}} />
            </div>
            <div style={{position: 'absolute', bottom: 96, left: largeur / 2 - 150, width: 300, height: 1.5, background: '#9A6418', opacity: 0.5}} />
            <div style={{position: 'absolute', bottom: 40, width: largeur, textAlign: 'center', fontSize: 32, fontWeight: 700, letterSpacing: '0.16em', textIndent: '0.16em', color: '#8A5512'}}>{ref}</div>
          </div>
        </div>
        {rouleau(yCentre - h / 2)}
        {rouleau(yCentre + h / 2)}
      </AbsoluteFill>
    );
  }
  if (T.carte === 'citation') {
    // citation encadrée : barre ambre à gauche, grand guillemet, référence à droite
    const barre = interpolate(t, [b.start - 0.4, b.start + 0.3], [0, 1], cl);
    return (
      <AbsoluteFill style={{opacity: o}}>
        <div
          style={{
            position: 'absolute',
            left: left + 30 * (1 - ent),
            top,
            width: largeur,
            height: hauteur,
            background: T.fondCarte,
            border: `1px solid ${T.second}33`,
            boxShadow: `0 30px 60px rgba(0,0,0,0.6), 0 0 50px ${T.or}18`,
            fontFamily: MONO,
          }}
        >
          <div style={{position: 'absolute', left: 0, top: hauteur / 2 - (hauteur / 2) * barre, width: 10, height: hauteur * barre, background: T.or, boxShadow: `0 0 20px ${T.or}`}} />
          <div style={{position: 'absolute', top: -38, left: 40, fontSize: 150, lineHeight: '150px', fontWeight: 700, color: T.or, opacity: 0.9}}>“</div>
          <div style={{position: 'absolute', top: 50, left: 30, width: largeur - 30, height: hauteur - 160, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Pages b={b} mots={mots} t={t} taille={38} hauteur={64} base={T.creme} T={T} />
          </div>
          <div style={{position: 'absolute', bottom: 40, right: 50, fontSize: 32, fontWeight: 700, letterSpacing: '0.12em', color: T.or, textShadow: `0 0 14px ${T.or}66`}}>— {ref}</div>
        </div>
      </AbsoluteFill>
    );
  }
  // livre ouvert : deux pages claires, pli central, tranche des pages en bas
  const ouv = interpolate(ent, [0, 1], [0.6, 1]);
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', left: left - 10, top: top + 14, width: largeur + 20, height: hauteur, borderRadius: '10px 10px 40px 40px', background: '#D9BC8F', transform: `scaleX(${ouv})`, boxShadow: '0 30px 60px rgba(0,0,0,0.45)'}} />
      <div style={{position: 'absolute', left: left - 4, top: top + 7, width: largeur + 8, height: hauteur, borderRadius: '10px 10px 34px 34px', background: '#EAD3AE', transform: `scaleX(${ouv})`}} />
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: largeur,
          height: hauteur,
          borderRadius: '8px 8px 28px 28px',
          background: T.fondCarte,
          transform: `scaleX(${ouv})`,
          fontFamily: MONO,
          overflow: 'hidden',
        }}
      >
        <div style={{position: 'absolute', left: largeur / 2 - 40, top: 0, width: 80, height: hauteur, background: 'linear-gradient(90deg, transparent, rgba(120,70,20,0.18) 45%, rgba(120,70,20,0.28) 50%, rgba(120,70,20,0.18) 55%, transparent)'}} />
        <div style={{position: 'absolute', top: 36, left: 0, width: largeur, height: hauteur - 150, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Pages b={b} mots={mots} t={t} taille={38} hauteur={64} base="#3A2412" T={{...T, or: '#B06A1A', neg: '#9A3E22', pos: '#3E7A4A'}} />
        </div>
        <div style={{position: 'absolute', bottom: 40, width: largeur, textAlign: 'center', fontSize: 32, fontWeight: 700, letterSpacing: '0.16em', textIndent: '0.16em', color: '#A5601A'}}>{ref}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Grand texte animé centré (phrases clés, questions) */
export const GrandTexte: React.FC<{b: Bloc; mots: MotV[]; y?: number; taille?: number; cadre?: boolean}> = ({b, mots, y = 780, taille = 64, cadre}) => {
  const T = useT();
  const t = useTemps();
  if (t < b.start - 0.4 || t > b.end + 0.02) return null;
  const o = opBloc(t, b, 0.3, 0.4);
  const echelle = interpolate(t, [b.start - 0.3, b.end], [0.97, 1.03], cl);
  const nL = Math.max(...b.pages.map((p) => p.length));
  const h = nL * taille * 1.45;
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
            borderTop: `1.5px solid ${T.or}77`,
            borderBottom: `1.5px solid ${T.or}77`,
            background: `radial-gradient(ellipse 70% 60% at 50% 50%, ${T.or}14, transparent 80%)`,
          }}
        />
      )}
      <div style={{position: 'absolute', top: y - h / 2, height: h, width: W, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, transform: `scale(${echelle})`, textShadow: '0 4px 18px rgba(0,0,0,0.6)'}}>
        <Pages b={b} mots={mots} t={t} taille={taille} hauteur={taille * 1.45} esp="0.06em" T={T} />
      </div>
    </AbsoluteFill>
  );
};

/** Liste numérotée (les questions de Loïc) : chaque question apparaît quand elle est lue ; ensuite la n° `focus` est mise en avant à `tFocus` */
export const Liste: React.FC<{blocs: Bloc[]; mots: MotV[]; fin: number; tFocus: number; focus?: number}> = ({blocs, mots, fin, tFocus, focus = 0}) => {
  const T = useT();
  const t = useTemps();
  const b = blocs[0];
  if (t < b.start - 0.4 || t > fin) return null;
  const o = interpolate(t, [b.start - 0.4, b.start, fin - 0.4, fin], [0, 1, 1, 0], cl);
  const fo = interpolate(t, [tFocus - 0.2, tFocus + 0.6], [0, 1], cl);
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', top: 360, left: 80, width: W - 160, fontFamily: MONO}}>
        {blocs.map((bb) => bb.pages.flat()).map((p, i) => {
          const deb = mots[p[0][0]].s;
          const oi = interpolate(t, [deb - 0.3, deb + 0.15], [0, 1], cl);
          const estFocus = i === focus;
          const dim = estFocus ? 1 : 1 - 0.7 * fo;
          const ech = estFocus ? 1 + 0.03 * fo : 1 - 0.04 * fo;
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 28,
                marginBottom: 46,
                opacity: oi * dim,
                transform: `translateX(${(1 - oi) * 30}px) scale(${ech})`,
                transformOrigin: 'left center',
                padding: '22px 26px',
                borderRadius: 18,
                border: `1.5px solid ${T.or}${estFocus && fo > 0 ? 'CC' : '44'}`,
                background: estFocus ? `rgba(80,58,30,${0.35 + 0.3 * fo})` : 'rgba(40,28,16,0.45)',
                boxShadow: estFocus ? `0 0 ${40 * fo}px ${T.or}55` : 'none',
              }}
            >
              <div style={{fontSize: 64, fontWeight: 700, color: T.or, lineHeight: '64px', minWidth: 54, textShadow: `0 0 16px ${T.or}66`}}>{i + 1}</div>
              <div style={{fontSize: 36, fontWeight: 700, letterSpacing: '0.03em', textAlign: 'left'}}>
                {p.map((l, j) => (
                  <LigneMots key={j} ids={l} mots={mots} t={t} base={T.creme} hauteur={56} T={T} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** En-tête permanent + badge (1/3, 2/3, 3/3) */
export const Entete: React.FC<{fin: number; texte: string; badge: string}> = ({fin, texte, badge}) => {
  usePoliceSemi();
  const T = useT();
  const t = useTemps();
  const o = interpolate(t, [0.1, 0.8, fin - 0.35, fin], [0, 1, 1, 0], cl);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', top: 92, width: W, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, fontFamily: MONO}}>
        <div style={{fontWeight: 600, fontSize: 26, letterSpacing: '0.14em', color: T.or, textShadow: `0 0 12px ${T.or}40`, whiteSpace: 'nowrap'}}>{texte}</div>
        <div style={{fontWeight: 700, fontSize: 24, letterSpacing: '0.06em', color: T.fondHaut, background: T.or, borderRadius: 30, padding: '5px 14px', boxShadow: `0 0 14px ${T.or}66`}}>{badge}</div>
      </div>
      <div style={{position: 'absolute', top: 150, left: W / 2 - 330, width: 660, height: 1, background: `linear-gradient(90deg, transparent, ${T.or}AA, transparent)`}} />
    </AbsoluteFill>
  );
};

/**
 * Accroche : la question en très grand pendant les 2 premières secondes (zoom + flash doux), puis elle devient un titre discret
 * sous l'en-tête pendant la salutation, et disparaît à `fin`. `rappel` (ex. « QUESTION 2/3 ») au-dessus.
 */
export const Accroche: React.FC<{lignes: string[]; fin: number; rappel?: string}> = ({lignes, fin, rappel}) => {
  const T = useT();
  const t = useTemps();
  if (t > fin + 0.05) return null;
  const zoom = interpolate(t, [0, 0.55], [1.35, 1], {...cl, easing: (x) => 1 - Math.pow(1 - x, 3)});
  const flash = interpolate(t, [0, 0.12, 0.6], [0, 0.55, 0], cl);
  const red = interpolate(t, [1.85, 2.5], [0, 1], {...cl, easing: (x) => x * x * (3 - 2 * x)});
  const o = interpolate(t, [0, 0.15, fin - 0.5, fin], [0, 1, 1, 0], cl) * (1 - 0.18 * red);
  const lmax = Math.max(...lignes.map((l) => l.length));
  const grand = Math.min(92, Math.floor(940 / (lmax * 0.63)));
  const taille = grand - (grand - 34) * red;
  const yc = 860 - 610 * red;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 46%, ${T.orVif}, ${T.or}55 30%, transparent 70%)`, opacity: flash}} />
      <div style={{position: 'absolute', top: yc, width: W, transform: `translateY(-50%) scale(${zoom})`, textAlign: 'center', fontFamily: MONO, opacity: o}}>
        {rappel && (
          <div style={{display: 'inline-block', marginBottom: 26 - 14 * red, fontSize: 30 - 8 * red, fontWeight: 700, letterSpacing: '0.2em', textIndent: '0.2em', color: T.or, border: `1.5px solid ${T.or}AA`, borderRadius: 40, padding: '8px 24px'}}>{rappel}</div>
        )}
        {lignes.map((l, i) => (
          <div key={i} style={{fontSize: taille, fontWeight: 700, lineHeight: 1.25, letterSpacing: '0.03em', color: T.creme, textShadow: `0 0 ${30 * (1 - red)}px ${T.or}88, 0 4px 20px rgba(0,0,0,0.7)`}}>
            {l.replace(/-/g, '\u2011')}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Texte fixe non dit (ex. thème du mois) */
export const Bandeau: React.FC<{titre: string; texte: string; de: number; a: number; y?: number}> = ({titre, texte, de, a, y = 205}) => {
  const T = useT();
  const t = useTemps();
  const o = interpolate(t, [de, de + 0.8, a - 0.5, a], [0, 1, 1, 0], cl);
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', top: y, width: W, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: MONO, textAlign: 'center', padding: '12px 30px', borderRadius: 16, border: `1.5px solid ${T.or}AA`, background: 'rgba(60,32,12,0.55)', boxShadow: `0 0 30px ${T.or}33`}}>
          <div style={{fontSize: 20, fontWeight: 600, letterSpacing: '0.24em', textIndent: '0.24em', color: T.second}}>{titre}</div>
          <div style={{fontSize: 32, fontWeight: 700, letterSpacing: '0.08em', color: T.orVif, marginTop: 4}}>{texte}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Carte « Prochainement » (après la voix) */
export const PROCHAIN_DUREE = 3.6;
export const Prochainement: React.FC<{debut: number; titre: string[]; badge: string}> = ({debut, titre, badge}) => {
  const T = useT();
  const t = useTemps() - debut;
  if (t < 0 || t > PROCHAIN_DUREE) return null;
  const o = interpolate(t, [0, 0.5, PROCHAIN_DUREE - 0.5, PROCHAIN_DUREE], [0, 1, 1, 0], cl);
  const s = interpolate(t, [0, PROCHAIN_DUREE], [0.97, 1.02], cl);
  return (
    <AbsoluteFill style={{opacity: o, fontFamily: MONO, textAlign: 'center'}}>
      <div style={{position: 'absolute', top: 640, width: W, transform: `scale(${s})`}}>
        <div style={{fontSize: 30, fontWeight: 700, letterSpacing: '0.3em', textIndent: '0.3em', color: T.or}}>PROCHAINEMENT</div>
        <div style={{margin: '26px auto 34px', width: 300, height: 1.5, background: `linear-gradient(90deg, transparent, ${T.or}, transparent)`}} />
        {titre.map((l, i) => (
          <div key={i} style={{fontSize: 56, fontWeight: 700, lineHeight: 1.35, color: T.creme, textShadow: '0 4px 18px rgba(0,0,0,0.6)'}}>
            {l}
          </div>
        ))}
        <div style={{display: 'inline-block', marginTop: 40, fontSize: 34, fontWeight: 700, color: T.fondHaut, background: T.or, borderRadius: 40, padding: '8px 26px'}}>{badge}</div>
      </div>
    </AbsoluteFill>
  );
};
