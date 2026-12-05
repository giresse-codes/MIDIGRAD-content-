import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {MONO, W} from '../style';
import {Decor} from './Decor';
import {K} from './theme';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/**
 * Carte de fin (8 s, après la voix), règles « Vidéos courtes » de PREDICATIONS.md (fermeture des épisodes du Pardon divin) :
 * logo MIDIGRAD, « EUD — CONSISTOIRE MIDIGRAD », numéro MIDIGRAD, contacts des pasteurs Yannick et Emmanuel,
 * et en bas logo Genesis Studio (70 %) + « PRODUIT PAR GENESIS STUDIO ».
 */
export const FIN_DUREE = 8;
export const CarteFin: React.FC<{debut: number}> = ({debut}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps - debut;
  if (t < 0) return null;
  const o = interpolate(t, [0, 0.7, FIN_DUREE - 0.7, FIN_DUREE], [0, 1, 1, 0], cl);
  const lueur = interpolate(t, [0, 1.2, FIN_DUREE], [0, 1, 0.85], cl);
  const ech = interpolate(t, [0, FIN_DUREE], [0.96, 1.02], cl);
  const apparait = (a: number) => interpolate(t, [a, a + 0.5], [0, 1], cl);
  const D = 330;
  const yLogo = 420;
  const glisse = (op: number) => ({opacity: op, transform: `translateY(${(1 - op) * 10}px)`});
  const ligne = (lib: string, num: string, op: number) => (
    <div style={{...glisse(op), marginTop: 18}}>
      <span style={{fontSize: 28, fontWeight: 600, letterSpacing: '0.14em', color: K.brunClair}}>{lib} : </span>
      <span style={{fontSize: 42, fontWeight: 700, letterSpacing: '0.04em', color: K.creme}}>{num}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{opacity: o}}>
      <Decor zoom={t / FIN_DUREE} lumiere={1.1} />
      <div
        style={{
          position: 'absolute',
          left: W / 2 - 300,
          top: yLogo - 300,
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${K.or}38 0%, ${K.or}10 42%, transparent 70%)`,
          opacity: lueur,
        }}
      />
      <Img
        src={staticFile('logo-midigrad-detoure.png')}
        style={{
          position: 'absolute',
          left: W / 2 - D / 2,
          top: yLogo - D / 2,
          width: D,
          height: D,
          transform: `scale(${ech})`,
          filter: `drop-shadow(0 0 ${28 * lueur}px ${K.or}66) brightness(${0.84 + 0.1 * lueur}) sepia(0.12)`,
        }}
      />
      <div style={{position: 'absolute', top: 640, width: W, textAlign: 'center', fontFamily: MONO}}>
        <div style={{...glisse(apparait(0.6)), fontSize: 38, fontWeight: 700, letterSpacing: '0.14em', textIndent: '0.14em', color: K.creme}}>
          EUD — CONSISTOIRE <span style={{color: K.or, textShadow: `0 0 14px ${K.or}66`}}>MIDIGRAD</span>
        </div>
        <div style={glisse(apparait(1.0))}>{ligne('WHATSAPP MIDIGRAD', '+237 676 547 719', 1)}</div>
        <div style={{margin: '44px auto 0', width: 520, height: 1, background: `linear-gradient(90deg, transparent, ${K.or}99, transparent)`, opacity: apparait(1.4)}} />
        <div style={{...glisse(apparait(1.6)), marginTop: 40, fontSize: 27, fontWeight: 700, letterSpacing: '0.12em', textIndent: '0.12em', color: K.or}}>
          POUR PRIER AVEC NOUS OU POSER VOS QUESTIONS
        </div>
        <div style={{...glisse(apparait(2.0)), marginTop: 22, fontSize: 32, fontWeight: 700, letterSpacing: '0.12em', textIndent: '0.12em', color: K.creme}}>
          PASTEUR YANNICK · PASTEUR EMMANUEL
        </div>
        {ligne('WHATSAPP', '+237 6 71 30 80 90', apparait(2.5))}
        {ligne('APPEL', '+237 678 847 999', apparait(3.0))}
      </div>
      {/* en bas : mention de production, comme sur la fermeture des épisodes */}
      <div style={{position: 'absolute', top: 1500, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: apparait(3.8)}}>
        <Img src={staticFile('logo-genesis-studio-blanc.png')} style={{height: 110, width: Math.round((110 * 411) / 360), opacity: 0.7}} />
        <div style={{marginTop: 16, fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.22em', textIndent: '0.22em', color: K.brunClair}}>PRODUIT PAR GENESIS STUDIO</div>
      </div>
    </AbsoluteFill>
  );
};
