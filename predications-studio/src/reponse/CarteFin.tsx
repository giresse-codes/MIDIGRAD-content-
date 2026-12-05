import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {MONO, W} from '../style';
import {Decor} from './Decor';
import {K} from './theme';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/**
 * Carte de fin (≈ 6 s, après la voix) : logo MIDIGRAD, « EUD — CONSISTOIRE MIDIGRAD », contacts,
 * puis en dernier, petit : « PRODUIT PAR GENESIS STUDIO ».
 */
export const FIN_DUREE = 6;
export const CarteFin: React.FC<{debut: number}> = ({debut}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps - debut;
  if (t < 0) return null;
  const o = interpolate(t, [0, 0.7, FIN_DUREE - 0.6, FIN_DUREE], [0, 1, 1, 0], cl);
  const lueur = interpolate(t, [0, 1.2, FIN_DUREE], [0, 1, 0.85], cl);
  const ech = interpolate(t, [0, FIN_DUREE], [0.96, 1.02], cl);
  const oNom = interpolate(t, [0.6, 1.2], [0, 1], cl);
  const oC1 = interpolate(t, [1.4, 1.9], [0, 1], cl);
  const oC2 = interpolate(t, [1.9, 2.4], [0, 1], cl);
  const oProd = interpolate(t, [3.2, 3.8], [0, 1], cl);
  const D = 380;
  const yLogo = 640;
  const contact = (lib: string, num: string, op: number) => (
    <div style={{opacity: op, transform: `translateY(${(1 - op) * 10}px)`, marginBottom: 26}}>
      <div style={{fontSize: 26, fontWeight: 600, letterSpacing: '0.2em', textIndent: '0.2em', color: K.brunClair}}>{lib}</div>
      <div style={{fontSize: 46, fontWeight: 700, letterSpacing: '0.05em', color: K.creme, marginTop: 6}}>{num}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{opacity: o}}>
      <Decor zoom={t / FIN_DUREE} lumiere={1.1} />
      <div
        style={{
          position: 'absolute',
          left: W / 2 - 340,
          top: yLogo - 340,
          width: 680,
          height: 680,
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
      <div style={{position: 'absolute', top: 900, width: W, textAlign: 'center', fontFamily: MONO, opacity: oNom}}>
        <div style={{fontSize: 38, fontWeight: 700, letterSpacing: '0.14em', textIndent: '0.14em', color: K.creme}}>
          EUD — CONSISTOIRE <span style={{color: K.or, textShadow: `0 0 14px ${K.or}66`}}>MIDIGRAD</span>
        </div>
        <div style={{margin: '34px auto 0', width: 420, height: 1, background: `linear-gradient(90deg, transparent, ${K.or}99, transparent)`}} />
      </div>
      <div style={{position: 'absolute', top: 1010, width: W, textAlign: 'center', fontFamily: MONO}}>
        {contact('WHATSAPP', '+237 6 71 30 80 90', oC1)}
        {contact('APPEL DIRECT', '+237 678 847 999', oC2)}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1640,
          width: W,
          textAlign: 'center',
          fontFamily: MONO,
          fontWeight: 600,
          fontSize: 22,
          letterSpacing: '0.22em',
          textIndent: '0.22em',
          color: K.brunClair,
          opacity: 0.85 * oProd,
        }}
      >
        PRODUIT PAR GENESIS STUDIO
      </div>
    </AbsoluteFill>
  );
};
