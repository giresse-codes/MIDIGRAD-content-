import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {MONO, W} from '../style';
import {Decor} from './Decor';
import {useT} from './theme';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/**
 * Carte de fin (8 s), identique sur les 3 vidéos — règles « Vidéos courtes » de PREDICATIONS.md (fermeture du Pardon divin) :
 * logo MIDIGRAD, « EUD — CONSISTOIRE MIDIGRAD », numéro MIDIGRAD, Pasteur Yannick (WhatsApp), Pasteur Emmanuel (appel direct),
 * en bas logo Genesis Studio (70 %) + « PRODUIT PAR GENESIS STUDIO ».
 */
export const FIN_DUREE = 8;
export const CarteFin: React.FC<{debut: number}> = ({debut}) => {
  const T = useT();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps - debut;
  if (t < 0) return null;
  const o = interpolate(t, [0, 0.7, FIN_DUREE - 0.7, FIN_DUREE], [0, 1, 1, 0], cl);
  const lueur = interpolate(t, [0, 1.2, FIN_DUREE], [0, 1, 0.85], cl);
  const ech = interpolate(t, [0, FIN_DUREE], [0.96, 1.02], cl);
  const ap = (a: number) => interpolate(t, [a, a + 0.5], [0, 1], cl);
  const gl = (op: number) => ({opacity: op, transform: `translateY(${(1 - op) * 10}px)`});
  const D = 330;
  const yLogo = 420;
  const contact = (nom: string, lib: string, num: string, op: number) => (
    <div style={{...gl(op), marginTop: 30}}>
      <div style={{fontSize: 30, fontWeight: 700, letterSpacing: '0.12em', textIndent: '0.12em', color: T.creme}}>
        {nom} <span style={{color: T.second, fontWeight: 600}}>— {lib}</span>
      </div>
      <div style={{fontSize: 46, fontWeight: 700, letterSpacing: '0.04em', color: T.orVif, marginTop: 6, textShadow: `0 0 14px ${T.or}55`}}>{num}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{opacity: o}}>
      <Decor zoom={t / FIN_DUREE} lumiere={1.1} />
      <div style={{position: 'absolute', left: W / 2 - 300, top: yLogo - 300, width: 600, height: 600, borderRadius: '50%', background: `radial-gradient(circle, ${T.or}38 0%, ${T.or}10 42%, transparent 70%)`, opacity: lueur}} />
      <Img
        src={staticFile('logo-midigrad-detoure.png')}
        style={{position: 'absolute', left: W / 2 - D / 2, top: yLogo - D / 2, width: D, height: D, transform: `scale(${ech})`, filter: `drop-shadow(0 0 ${28 * lueur}px ${T.or}66) brightness(${0.86 + 0.1 * lueur})`}}
      />
      <div style={{position: 'absolute', top: 640, width: W, textAlign: 'center', fontFamily: MONO}}>
        <div style={{...gl(ap(0.6)), fontSize: 38, fontWeight: 700, letterSpacing: '0.14em', textIndent: '0.14em', color: T.creme}}>
          EUD — CONSISTOIRE <span style={{color: T.or, textShadow: `0 0 14px ${T.or}66`}}>MIDIGRAD</span>
        </div>
        <div style={{...gl(ap(1.0)), marginTop: 18}}>
          <span style={{fontSize: 27, fontWeight: 600, letterSpacing: '0.12em', color: T.second}}>WHATSAPP MIDIGRAD : </span>
          <span style={{fontSize: 40, fontWeight: 700, color: T.creme}}>+237 676 547 719</span>
        </div>
        <div style={{margin: '40px auto 0', width: 520, height: 1, background: `linear-gradient(90deg, transparent, ${T.or}99, transparent)`, opacity: ap(1.4)}} />
        <div style={{...gl(ap(1.6)), marginTop: 36, fontSize: 26, fontWeight: 700, letterSpacing: '0.12em', textIndent: '0.12em', color: T.or}}>POUR PRIER AVEC NOUS OU POSER VOS QUESTIONS</div>
        {contact('PASTEUR YANNICK', 'WHATSAPP', '+237 6 71 30 80 90', ap(2.1))}
        {contact('PASTEUR EMMANUEL', 'APPEL DIRECT', '+237 678 847 999', ap(2.7))}
      </div>
      <div style={{position: 'absolute', top: 1520, width: W, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: ap(3.6)}}>
        <Img src={staticFile('logo-genesis-studio-blanc.png')} style={{height: 110, width: Math.round((110 * 411) / 360), opacity: 0.7}} />
        <div style={{marginTop: 16, fontFamily: MONO, fontWeight: 600, fontSize: 22, letterSpacing: '0.22em', textIndent: '0.22em', color: T.second}}>PRODUIT PAR GENESIS STUDIO</div>
      </div>
    </AbsoluteFill>
  );
};
