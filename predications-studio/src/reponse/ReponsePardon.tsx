import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import data from './data.json';
import {AuSol} from '../components/Scene';
import {Bonhomme, melange, marche, Pose, POSES} from '../components/Bonhomme';
import {Bible, Boutique, Coeur, Croix, Interrogation, Rature, Rayon, Tablettes} from '../components/IconeNeon';
import {usePolice} from '../components/Texte';
import {MONO, prog, SOL, W} from '../style';
import {Decor, Lueur} from './Decor';
import {FacturePayee} from './Facture';
import {CarteFin, FIN_DUREE} from './CarteFin';
import {Bloc, CarteVerset, Chunk, Entete, GrandTexte, MotV, SousTitres, TexteFixe} from './Textes';
import {K} from './theme';

// « Faut-il encore demander pardon après la croix ? » — Réponse de l'apôtre Paris Talla (voix à 1,1x)
const A = data.ancres as Record<string, number>;
const MOTS = data.mots as MotV[];
const BLOCS = data.blocs as Bloc[];
const CHUNKS = data.chunks as Chunk[];
export const FIN_VOIX = data.finVoix;
export const FIN = FIN_VOIX + 1.0; // on laisse « Amen » respirer, puis la carte de fin (≈ 6 s)
export const DUREE = FIN - 0.15 + FIN_DUREE; // même valeur que reponse_mixer.py

const bloc = (type: Bloc['type'], ref?: string, apres = 0) => {
  const b = BLOCS.find((x) => x.type === type && (ref === undefined || x.ref === ref) && x.start >= apres);
  if (!b) throw new Error(`bloc introuvable : ${type} ${ref ?? ''}`);
  return b;
};

// coupures de scène (fondu doux par le noir sur le décor ; textes et en-tête restent posés)
const T = {
  rappel: A.luc - 0.35,
  question: A.question - 0.45,
  reponse: A.reponse - 0.4,
  adam: A.adam - 0.4,
  loi: A.loi - 0.3,
  jacques: A.jacques - 0.3,
  paul: A.paul - 0.3,
  renferme: A.renferme - 0.3,
  bonne: A.bonne - 0.3,
  colonnes: A.colonnes - 0.35,
  rien: A.rien - 0.35,
  nes: A.nes - 0.3,
  cor: A.cor - 0.35,
  justice: A.justice - 0.3,
  hebreux: A.hebreux - 0.3,
  boutique: A.boutique - 0.3,
  heureux: A.heureux - 0.35,
  regarde: A.regarde - 0.3,
  reste: A.reste - 0.3,
  rom109: A.rom109 - 0.35,
  raison: A.raison - 0.3,
  col: A.col - 0.35,
  coeur: A.coeur - 0.3,
  final: A.final - 0.35,
};
const COUPURES = Object.values(T);
const debutScene = (t: number) => Math.max(0, ...COUPURES.filter((c) => c <= t));
const finScene = (t: number) => Math.min(FIN, ...COUPURES.filter((c) => c > t));

const P = (a: Pose, b: Pose, t: number) => melange(a, b, t);
const pose = (n: keyof typeof POSES) => POSES[n];
const LEVE: Pose = {penche: -4, tete: -22, brasG: [-14, 4], brasD: [14, -4], jambeG: [-6, 0], jambeD: [6, 0]};
const TETE_BASSE: Pose = {penche: 10, tete: 28, brasG: [-6, 2], brasD: [6, -2], jambeG: [-5, 0], jambeD: [5, 0]};

/** petit personnage crème posé au sol */
const Perso: React.FC<{x: number; pose: Pose; o: number; s?: number; couleur?: string; sens?: number}> = ({x, pose: p, o, s = 0.44, couleur = K.creme, sens}) => (
  <AuSol x={x} scale={s} opacity={o}>
    <Bonhomme pose={p} couleur={couleur} halo sens={sens} />
  </AuSol>
);

// ——— 1. Ouverture : titre, croix au loin ————————————————————————————
const S_Ouverture: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, 0.6, 4.5);
  return (
    <>
      <Lueur x={540} y={SOL - 300} rx={300} ry={380} couleur={K.or} o={0.08 * c} />
      <AuSol x={540} opacity={0.5 * c} scale={0.85}>
        <Croix trace={c} h={430} couleur={K.or} />
      </AuSol>
      <Perso x={300} pose={P(pose('debout'), LEVE, prog(t, 8, 12))} o={prog(t, 2.5, 4)} s={0.36} />
    </>
  );
};

// ——— 2. Rappel de la question : la Bible, le frère à genoux ——————————————
const S_Rappel: React.FC<{t: number}> = ({t}) => {
  const b = prog(t, T.rappel + 0.2, T.rappel + 2);
  const g = prog(t, A.trois + 22, A.trois + 24);
  return (
    <>
      <Lueur x={540} y={SOL - 80} rx={320} ry={120} couleur={K.or} o={0.06 * b} />
      <AuSol x={720} scale={1.0} opacity={0.9 * b}>
        <Bible trace={b} couleur={K.or} />
      </AuSol>
      <Perso x={330} pose={P(pose('debout'), pose('genoux'), g)} o={b} s={0.4} />
    </>
  );
};

/** puces de référence (versets cités par le frère) en haut, pendant le rappel */
const Puces: React.FC<{t: number}> = ({t}) => {
  const refs = ['LUC 1:77', '1 JEAN 1:9', 'MATTHIEU 6:12'];
  const fin = T.question;
  if (t < T.rappel || t > fin) return null;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 228, width: W, display: 'flex', justifyContent: 'center', gap: 22}}>
        {refs.map((r, i) => {
          const b = bloc('rappel', r);
          const o = interpolate(t, [b.start - 0.3, b.start + 0.2, fin - 0.4, fin], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          const actif = t >= b.start - 0.3 && t < b.end;
          return (
            <div
              key={i}
              style={{
                opacity: o,
                padding: '12px 22px',
                borderRadius: 40,
                border: `1.5px solid ${K.or}${actif ? 'CC' : '55'}`,
                background: actif ? `${K.or}22` : 'rgba(30,20,12,0.6)',
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 25,
                letterSpacing: '0.1em',
                color: actif ? K.orVif : K.brunClair,
                boxShadow: actif ? `0 0 24px ${K.or}44` : 'none',
              }}
            >
              {r}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ——— 3. La question ——————————————————————————————————————————————
const S_Question: React.FC<{t: number}> = ({t}) => {
  const q = prog(t, A.racine - 0.2, A.racine + 1.4);
  return (
    <>
      <Lueur x={540} y={SOL - 200} rx={260} ry={260} couleur={K.or} o={0.06 + 0.04 * q} />
      <AuSol x={540} scale={0.9} opacity={0.85 * q}>
        <Interrogation trace={q} couleur={K.or} />
      </AuSol>
    </>
  );
};

// ——— 3b. La croix : la réponse à la désobéissance d'Adam et Ève ——————————————
const S_Reponse: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, T.reponse + 0.2, T.reponse + 2.6);
  const ae = prog(t, A.reponse + 3.2, A.reponse + 4.4);
  return (
    <>
      <Rayon id="rRep" x={540} yBas={SOL} intensite={c} largeurHaut={110} largeurBas={560} couleur={K.or} />
      <AuSol x={540} opacity={0.8 * c} scale={0.72}>
        <Croix trace={c} h={430} couleur={K.or} />
      </AuSol>
      <Perso x={250} pose={TETE_BASSE} o={ae} s={0.36} couleur={K.brunClair} />
      <Perso x={330} pose={TETE_BASSE} o={ae} s={0.32} couleur={K.brunClair} sens={-1} />
    </>
  );
};

// ——— 4. D'où vient la condamnation : les fils d'Adam ———————————————————
const RANG = [180, 340, 540, 740, 900];
const S_Adam: React.FC<{t: number}> = ({t}) => {
  const tFils = A.adam + 9;
  const terre = prog(t, tFils, tFils + 2.5);
  return (
    <>
      <Lueur x={540} y={SOL + 40} rx={560} ry={200} couleur={K.terre} o={0.1 * terre} />
      {RANG.map((x, i) => (
        <Perso
          key={i}
          x={x}
          pose={P(pose('debout'), TETE_BASSE, terre)}
          o={(i === 2 ? 1 : 0.85) * prog(t, T.adam + 0.3 + 0.35 * Math.abs(i - 2), T.adam + 1.4 + 0.35 * Math.abs(i - 2))}
          s={i === 2 ? 0.42 : 0.34}
          couleur={i === 2 ? K.creme : K.brun}
          sens={x < 540 ? 1 : -1}
        />
      ))}
    </>
  );
};

// ——— 5. La loi : les tables qui révèlent ————————————————————————————
const S_Loi: React.FC<{t: number}> = ({t}) => {
  const d = prog(t, T.loi + 0.2, T.loi + 2.4);
  const l = prog(t, T.loi + 1, T.jacques - 1);
  return (
    <>
      <Lueur x={540} y={SOL - 140} rx={280} ry={170} couleur={K.or} o={0.06 * d} />
      <AuSol x={540} scale={1.15} opacity={d}>
        <Tablettes trace={d} lignes={l} couleur={K.creme} />
      </AuSol>
    </>
  );
};

// ——— 6. Jacques 2:10 : un seul point → coupable de tous ——————————————————
const S_Jacques: React.FC<{t: number}> = ({t}) => {
  const b = bloc('verset', 'JACQUES 2:10');
  const r = prog(t, b.start + 1.5, b.start + 3);
  return (
    <>
      <AuSol x={540} scale={1.15}>
        <Tablettes trace={1} lignes={1} couleur={K.creme} />
      </AuSol>
      <AuSol x={540} y={140} scale={1.15} reflet={0}>
        <Rature trace={r} couleur={K.terre} l={360} h={240} />
      </AuSol>
    </>
  );
};

// ——— 7. Paul : misérable que je suis… grâces soient rendues ——————————————
const S_Paul: React.FC<{t: number}> = ({t}) => {
  const v = prog(t, T.paul + 0.3, T.paul + 2.5);
  const g = prog(t, A.graces - 0.3, A.graces + 1.6);
  return (
    <>
      <Rayon id="rPaul" x={540} yBas={SOL} intensite={g} largeurHaut={90} largeurBas={480} couleur={K.or} />
      <Perso x={540} pose={P(P(pose('debout'), pose('voute'), v), LEVE, g)} o={prog(t, T.paul, T.paul + 0.8)} s={0.46} />
    </>
  );
};

// ——— 8. Tous renfermés… pour faire miséricorde à tous —————————————————
const S_Tous: React.FC<{t: number}> = ({t}) => {
  const b = bloc('verset', 'ROMAINS 11:32');
  const m = prog(t, b.start + 3.2, b.start + 5);
  return (
    <>
      <Rayon id="rTous" x={540} yBas={SOL} intensite={m * 0.8} largeurHaut={180} largeurBas={1000} couleur={K.or} />
      {RANG.map((x, i) => (
        <Perso key={i} x={x} pose={P(TETE_BASSE, LEVE, m)} o={prog(t, T.renferme + 0.2 * i, T.renferme + 1 + 0.2 * i)} s={0.34} couleur={m > 0.5 ? K.creme : K.brunClair} sens={x < 540 ? 1 : -1} />
      ))}
    </>
  );
};

// ——— 9. La bonne nouvelle : la croix, l'échange ———————————————————————
const S_Bonne: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, T.bonne + 0.2, T.bonne + 2.6);
  return (
    <>
      <Rayon id="rBonne" x={540} yBas={SOL} intensite={c} largeurHaut={110} largeurBas={600} couleur={K.or} />
      <AuSol x={540} opacity={0.75 * c} scale={0.75}>
        <Croix trace={c} h={430} couleur={K.or} />
      </AuSol>
    </>
  );
};

// ——— 9b. Adam a péché / Christ a obéi (deux colonnes) ——————————————————————
const S_Colonnes: React.FC<{t: number}> = ({t}) => {
  const g = prog(t, T.colonnes + 0.2, T.colonnes + 1.2);
  const d = prog(t, A.christ - 0.2, A.christ + 1.6);
  return (
    <>
      <Lueur x={290} y={SOL + 40} rx={260} ry={120} couleur={K.terre} o={0.09 * g} />
      <Perso x={290} pose={TETE_BASSE} o={g} s={0.34} couleur={K.brun} />
      <Rayon id="rCol2" x={790} yBas={SOL} intensite={d * 0.8} largeurHaut={70} largeurBas={360} couleur={K.or} />
      <AuSol x={790} opacity={0.85 * d} scale={0.6}>
        <Croix trace={d} h={430} couleur={K.or} />
      </AuSol>
    </>
  );
};

/** deux colonnes : « Adam a péché → nous avons été condamnés » / « Christ a obéi → plusieurs ont été justifiés » */
const Colonnes: React.FC<{b: Bloc; fin: number; t: number}> = ({b, fin, t}) => {
  if (t < b.start - 0.4 || t > fin) return null;
  const o = interpolate(t, [b.start - 0.4, b.start + 0.1, fin - 0.4, fin], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const sep = interpolate(t, [b.start, b.start + 1.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const col = (p: number[][], x: number, cadre: string) => {
    const deb = MOTS[p[0][0]].s;
    const oc = interpolate(t, [deb - 0.35, deb + 0.1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return (
      <div
        style={{
          position: 'absolute',
          left: x,
          top: 520,
          width: 440,
          height: 560,
          borderRadius: 24,
          border: `1.5px solid ${cadre}66`,
          background: 'linear-gradient(180deg, rgba(38,26,16,0.82), rgba(20,13,8,0.85))',
          boxShadow: `0 0 50px ${cadre}1C`,
          opacity: oc,
          transform: `translateY(${(1 - oc) * 16}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 36,
          letterSpacing: '0.04em',
          textAlign: 'center',
        }}
      >
        {p.map((l, j) => {
          const fleche = l.length === 1 && MOTS[l[0]].t === '→';
          return (
            <div key={j} style={{lineHeight: fleche ? '96px' : '58px'}}>
              {l.map((i, k) => {
                const m = MOTS[i];
                const om = interpolate(t, [m.s - 0.03, m.s + 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
                const c = m.c === 't' ? K.terre : m.c === 's' ? K.sauge : m.c === 'o' ? K.or : K.creme;
                return (
                  <span key={k} style={{opacity: om, color: fleche ? K.or : c, fontSize: fleche ? 64 : 36, textShadow: m.c ? `0 0 14px ${c}66` : 'none'}}>
                    {m.t.toLocaleUpperCase('fr-FR')}
                    {k < l.length - 1 ? ' ' : ''}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };
  return (
    <AbsoluteFill style={{opacity: o}}>
      {col(b.pages[0], 60, K.terre)}
      {b.pages[1] && col(b.pages[1], 580, K.or)}
      <div style={{position: 'absolute', left: 539, top: 560 + 240 * (1 - sep), width: 2, height: 480 * sep, background: `linear-gradient(180deg, transparent, ${K.or}88, transparent)`}} />
    </AbsoluteFill>
  );
};

// ——— 9c. Nous n'avons rien fait pour pécher : nés d'Adam ——————————————————
const S_Rien: React.FC<{t: number}> = ({t}) => {
  const o = A.obei - 0.2;
  const l = prog(t, o, o + 2);
  return (
    <>
      <Rayon id="rRien" x={540} yBas={SOL} intensite={l} largeurHaut={110} largeurBas={560} couleur={K.or} />
      {RANG.map((x, i) => (
        <Perso key={i} x={x} pose={P(TETE_BASSE, pose('debout'), l)} o={prog(t, T.rien + 0.15 * i, T.rien + 0.9 + 0.15 * i)} s={0.32} couleur={K.brunClair} sens={x < 540 ? 1 : -1} />
      ))}
    </>
  );
};

// ——— 9d. Nés de nouveau en Jésus-Christ, nous sommes justifiés ——————————————
const S_Nes: React.FC<{t: number}> = ({t}) => {
  const l = prog(t, T.nes + 0.2, T.nes + 2.2);
  return (
    <>
      <Rayon id="rNes" x={540} yBas={SOL} intensite={l} largeurHaut={120} largeurBas={620} couleur={K.or} />
      <Perso x={540} pose={P(pose('genoux'), LEVE, l)} o={prog(t, T.nes, T.nes + 0.7)} s={0.44} />
    </>
  );
};

// ——— 10. Ta justice… la dette est payée (la facture tamponnée) ——————————————
const S_Justice: React.FC<{t: number}> = ({t}) => {
  const l = prog(t, T.justice, T.justice + 1.2);
  const f = prog(t, A.dette - 0.4, A.dette + 0.6);
  return (
    <>
      <Rayon id="rJust" x={540} yBas={SOL} intensite={l} largeurHaut={110} largeurBas={560} couleur={K.or} />
      <Perso x={540} pose={P(pose('debout'), LEVE, l)} o={l * (1 - f)} s={0.42} />
      <AuSol x={540} scale={0.72} opacity={f}>
        <FacturePayee ecrit={f} tampon={prog(t, A.payee, A.payee + 0.5)} dette={t < A.payee + 0.2 ? 1 : 0} />
      </AuSol>
    </>
  );
};

// ——— 11. Hébreux 10 : une seule offrande ————————————————————————————
const S_Hebreux: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, T.hebreux + 0.2, T.hebreux + 2.4);
  return (
    <>
      <Rayon id="rHeb" x={540} yBas={SOL} intensite={c * 0.8} largeurHaut={110} largeurBas={540} couleur={K.or} />
      <AuSol x={540} opacity={0.7 * c} scale={0.72}>
        <Croix trace={c} h={430} couleur={K.or} />
      </AuSol>
    </>
  );
};

// ——— 12. La boutique : réclamer un délai pour une dette déjà réglée ——————————
const S_Boutique: React.FC<{t: number}> = ({t}) => {
  const bt = prog(t, T.boutique + 0.1, A.laboutique + 0.4);
  const marcheP = prog(t, T.boutique + 0.4, A.laboutique + 1.2);
  const facture = prog(t, A.laboutique + 0.4, A.reglee - 0.4);
  const tampon = prog(t, A.reglee - 0.2, A.reglee + 0.3);
  const croix = prog(t, A.incredulite + 0.4, A.incredulite + 2.2);
  const xP = interpolate(marcheP, [0, 1], [920, 640]);
  const enMarche = marcheP > 0 && marcheP < 1;
  return (
    <>
      <AuSol x={300} scale={0.9} opacity={bt}>
        <Boutique trace={bt} couleur={K.brunClair} />
      </AuSol>
      <Perso x={xP} pose={enMarche ? marche(t * 5.2) : P(pose('debout'), TETE_BASSE, croix)} o={prog(t, T.boutique, T.boutique + 0.6)} s={0.38} sens={-1} />
      <AuSol x={840} scale={0.62} opacity={facture > 0 ? 1 : 0}>
        <FacturePayee ecrit={facture} tampon={tampon} dette={tampon > 0.1 ? 0 : 1} />
      </AuSol>
      <Lueur x={540} y={SOL - 380} rx={200} ry={240} couleur={K.or} o={0.06 * croix} />
      <AuSol x={540} y={300} scale={0.42} opacity={0.6 * croix} reflet={0}>
        <Croix trace={croix} h={430} couleur={K.or} />
      </AuSol>
    </>
  );
};

// ——— 13. Heureux l'homme… ——————————————————————————————————————————
const S_Heureux: React.FC<{t: number}> = ({t}) => {
  const l = prog(t, T.heureux + 0.3, T.heureux + 2.3);
  return (
    <>
      <Rayon id="rHeur" x={540} yBas={SOL} intensite={l} largeurHaut={110} largeurBas={560} couleur={K.or} />
      <Perso x={540} pose={P(pose('debout'), pose('brasLeves'), l)} o={prog(t, T.heureux, T.heureux + 0.7)} s={0.42} />
    </>
  );
};

// ——— 14. Les versets que tu as cités : se recevoir, reconnaître ——————————————
const S_Regarde: React.FC<{t: number}> = ({t}) => {
  const b = prog(t, T.regarde + 0.2, T.regarde + 2);
  const g = prog(t, A.supplier, A.supplier + 1.2);
  return (
    <>
      <Lueur x={540} y={SOL - 80} rx={320} ry={120} couleur={K.or} o={0.06 * b} />
      <AuSol x={700} scale={1.0} opacity={0.9 * b}>
        <Bible trace={b} couleur={K.or} />
      </AuSol>
      <Perso x={340} pose={P(pose('debout'), LEVE, g)} o={b} s={0.4} />
    </>
  );
};

// ——— 15. La repentance et la foi ——————————————————————————————————
const S_Reste: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, T.reste + 0.2, T.reste + 2.4);
  const g = prog(t, T.reste + 3, T.reste + 4.5);
  return (
    <>
      <Lueur x={640} y={SOL - 260} rx={220} ry={280} couleur={K.or} o={0.07 * c} />
      <AuSol x={660} opacity={0.75 * c} scale={0.7}>
        <Croix trace={c} h={430} couleur={K.or} />
      </AuSol>
      <Perso x={380} pose={P(pose('debout'), pose('genoux'), g)} o={prog(t, T.reste, T.reste + 0.7)} s={0.4} />
    </>
  );
};

// ——— 16. Romains 10:9 : le cœur qui croit ——————————————————————————————
const S_Rom109: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, T.rom109 + 0.3, T.rom109 + 2.6);
  return (
    <>
      <Lueur x={540} y={SOL - 110} rx={220} ry={140} couleur={K.or} o={0.08 * c} />
      <AuSol x={540} opacity={c} scale={1.25}>
        <Coeur trace={c} couleur={K.or} />
      </AuSol>
    </>
  );
};

// ——— 17. Tu as raison sur un point : la chair restera faible ————————————————
const S_Raison: React.FC<{t: number}> = ({t}) => {
  const v = prog(t, A.raison + 4.5, A.raison + 6.5);
  return <Perso x={540} pose={P(pose('debout'), TETE_BASSE, v)} o={prog(t, T.raison, T.raison + 0.7)} s={0.44} />;
};

// ——— 18. Votre vie est cachée avec Christ en Dieu ————————————————————————
const S_Col: React.FC<{t: number}> = ({t}) => {
  const l = prog(t, T.col + 0.4, T.col + 3);
  return (
    <>
      <Rayon id="rCol" x={540} yBas={SOL} intensite={l} largeurHaut={130} largeurBas={640} couleur={K.or} />
      <Perso x={540} pose={P(TETE_BASSE, LEVE, l)} o={prog(t, T.col, T.col + 0.7)} s={0.42} />
    </>
  );
};

// ——— 19. Un cœur découvert est un cœur protégé ————————————————————————
const S_Coeur: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, T.coeur + 0.2, T.coeur + 2);
  const p = prog(t, A.coeur + 4.6, A.coeur + 6);
  return (
    <>
      <Lueur x={540} y={SOL - 110} rx={260 + 60 * p} ry={160 + 40 * p} couleur={K.or} o={0.07 + 0.06 * p} />
      <AuSol x={540} opacity={c} scale={1.2 + 0.08 * p}>
        <Coeur trace={c} couleur={p > 0.5 ? K.orVif : K.creme} />
      </AuSol>
    </>
  );
};

// ——— 20. Final : Romains 8:1, Amen ————————————————————————————————
const S_Final: React.FC<{t: number}> = ({t}) => {
  const c = prog(t, T.final + 0.2, T.final + 3);
  const a = prog(t, A.amen - 0.3, A.amen + 0.8);
  return (
    <>
      <Rayon id="rFin" x={540} yBas={SOL} intensite={c} largeurHaut={160} largeurBas={1000} couleur={K.or} />
      <AuSol x={540} opacity={0.55 * c + 0.3 * a} scale={0.62}>
        <Croix trace={c} h={430} couleur={K.or} />
      </AuSol>
    </>
  );
};

const SCENES: [number, React.FC<{t: number}>][] = [
  [0, S_Ouverture],
  [T.rappel, S_Rappel],
  [T.question, S_Question],
  [T.reponse, S_Reponse],
  [T.adam, S_Adam],
  [T.loi, S_Loi],
  [T.jacques, S_Jacques],
  [T.paul, S_Paul],
  [T.renferme, S_Tous],
  [T.bonne, S_Bonne],
  [T.colonnes, S_Colonnes],
  [T.rien, S_Rien],
  [T.nes, S_Nes],
  [T.cor, S_Hebreux],
  [T.justice, S_Justice],
  [T.hebreux, S_Hebreux],
  [T.boutique, S_Boutique],
  [T.heureux, S_Heureux],
  [T.regarde, S_Regarde],
  [T.reste, S_Reste],
  [T.rom109, S_Rom109],
  [T.raison, S_Raison],
  [T.col, S_Col],
  [T.coeur, S_Coeur],
  [T.final, S_Final],
];

/** fondu par le noir du décor autour des coupures */
const noirDecor = (t: number) => {
  let o = 1 - t / 0.6;
  for (const c of COUPURES) o = Math.max(o, 1 - Math.abs(t - c) / 0.28);
  return Math.max(0, Math.min(1, o));
};

const VERSETS = BLOCS.filter((b) => b.type === 'verset');
const RAPPELS = BLOCS.filter((b) => b.type === 'rappel');
const GRANDS = BLOCS.filter((b) => b.type === 'grand');
const QUESTIONS = BLOCS.filter((b) => b.type === 'question');
const COLONNES = bloc('colonnes');
const FINAL = bloc('final');

/** Verset final en grand, avec sa référence */
const VersetFinal: React.FC<{t: number}> = ({t}) => {
  if (t < FINAL.start - 0.4 || t > FINAL.end + 0.05) return null;
  const o = interpolate(t, [FINAL.start - 0.3, FINAL.start + 0.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const oRef = interpolate(t, [FINAL.start + 0.6, FINAL.start + 1.4, FINAL.end - 0.4, FINAL.end], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <>
      <GrandTexte b={FINAL} mots={MOTS} y={720} taille={60} />
      <AbsoluteFill style={{opacity: o * oRef}}>
        <div style={{position: 'absolute', top: 1065, left: W / 2 - 180, width: 360, height: 1.5, background: `linear-gradient(90deg, transparent, ${K.or}, transparent)`}} />
        <div
          style={{
            position: 'absolute',
            top: 1095,
            width: W,
            textAlign: 'center',
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 38,
            letterSpacing: '0.18em',
            textIndent: '0.18em',
            color: K.or,
            textShadow: `0 0 16px ${K.or}66`,
          }}
        >
          {FINAL.ref}
        </div>
      </AbsoluteFill>
    </>
  );
};

export const ReponsePardon: React.FC = () => {
  usePolice();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let Sc: React.FC<{t: number}> = S_Ouverture;
  for (const [d, S] of SCENES) if (t >= d) Sc = S;
  const d0 = debutScene(t);
  const zoom = (t - d0) / Math.max(1, finScene(t) - d0);
  const derive = Math.sin(t * 0.07) * 0.8 + Math.sin(d0) * 0.4;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < FIN && (
        <>
          <Decor zoom={zoom} derive={derive}>
            <Sc t={t} />
          </Decor>
          <AbsoluteFill style={{background: '#000', opacity: noirDecor(t)}} />
          {/* titre (non dit) : apparition douce à l'ouverture */}
          <TexteFixe lignes={['FAUT-IL ENCORE', 'DEMANDER PARDON', 'APRÈS LA CROIX ?']} de={0.8} a={T.rappel} y={560} taille={60} />
          <Puces t={t} />
          {RAPPELS.map((b, i) => (
            <CarteVerset key={`r${i}`} b={b} mots={MOTS} yCentre={760} hauteur={560} />
          ))}
          {QUESTIONS.map((b, i) => (
            <GrandTexte key={`q${i}`} b={b} mots={MOTS} y={i === 0 ? 800 : 760} taille={i === 0 ? 60 : 58} cadre />
          ))}
          <Colonnes b={COLONNES} fin={A.rien - 0.35} t={t} />
          {VERSETS.map((b, i) => (
            <CarteVerset key={`v${i}`} b={b} mots={MOTS} yCentre={790} hauteur={b.pages.some((p) => p.length > 5) ? 660 : 600} />
          ))}
          {GRANDS.map((b, i) => (
            <GrandTexte key={`g${i}`} b={b} mots={MOTS} y={b.pages[0].length === 1 ? 760 : 740} taille={b.pages[0].length === 1 ? 110 : 66} />
          ))}
          <VersetFinal t={t} />
          <SousTitres chunks={CHUNKS} mots={MOTS} />
          <Entete fin={FIN} texte="RÉPONSE DE L'APÔTRE PARIS TALLA" />
        </>
      )}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(t, [FIN - 0.9, FIN - 0.15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
      <CarteFin debut={FIN - 0.15} />
    </AbsoluteFill>
  );
};
