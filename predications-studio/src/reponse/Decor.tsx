import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {H, SOL, W} from '../style';
import {K} from './theme';

/** poussière dorée en suspension (déterministe), 3 profondeurs pour la parallaxe */
const GRAINS = Array.from({length: 46}, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return {x: r(1) * W, y: r(2) * SOL * 1.05, z: 0.35 + r(3) * 0.65, v: 4 + r(4) * 10, ph: r(5) * 6.28, a: 0.12 + r(6) * 0.3};
});

/**
 * Décor chaud : fond brun presque noir, halo ambré doux, sol brillant à 78 % (reflets via <AuSol>), vignette, grain,
 * poussière dorée. Caméra : zoom lent continu (`zoom` 0→1 sur la scène) + légère dérive latérale ; le fond bouge moins
 * que les objets (parallaxe). Le masque des reflets a le même id que Scene.tsx pour réutiliser <AuSol>.
 */
export const Decor: React.FC<{children?: React.ReactNode; overlay?: React.ReactNode; zoom?: number; derive?: number; lumiere?: number}> = ({
  children,
  overlay,
  zoom = 0,
  derive = 0,
  lumiere = 1,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const s = 1 + 0.045 * zoom;
  const dx = derive * 24;
  const respire = 0.92 + 0.08 * Math.sin(t * 0.35);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${K.fondHaut} 0%, ${K.fondBas} 72%, #0B0806 100%)`, overflow: 'hidden'}}>
      {/* halo ambré (plan lointain : bouge peu) */}
      <AbsoluteFill style={{transform: `translateX(${dx * 0.3}px) scale(${1 + 0.02 * zoom})`}}>
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 66% 44% at 50% 50%, ${K.halo}${Math.round(150 * lumiere * respire).toString(16).padStart(2, '0')} 0%, ${K.halo}40 45%, transparent 76%)`,
          }}
        />
        {/* lumière douce venant d'en haut */}
        <AbsoluteFill style={{background: `radial-gradient(ellipse 40% 30% at 50% 0%, rgba(240,196,112,${0.07 * lumiere}) 0%, transparent 70%)`}} />
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: SOL,
          width: W,
          height: H - SOL,
          background: 'radial-gradient(ellipse 70% 55% at 50% 0%, rgba(90,62,36,0.30) 0%, transparent 70%)',
        }}
      />
      {/* poussière (plans intermédiaires) */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {GRAINS.map((g, i) => {
          const y = ((g.y - t * g.v * g.z) % (SOL + 40) + SOL + 40) % (SOL + 40) - 20;
          const x = g.x + Math.sin(t * 0.3 + g.ph) * 18 * g.z + dx * g.z;
          return <circle key={i} cx={x} cy={y} r={1.2 + 2.2 * g.z} fill={K.orVif} opacity={g.a * g.z * (0.6 + 0.4 * Math.sin(t * 0.8 + g.ph))} style={{filter: 'blur(1px)'}} />;
        })}
      </svg>
      {/* plan des objets : zoom lent + dérive */}
      <AbsoluteFill style={{transform: `translateX(${dx}px) scale(${s})`, transformOrigin: `50% ${(SOL / H) * 100}%`}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <linearGradient id="refletFondu" gradientUnits="userSpaceOnUse" x1="0" y1={SOL} x2="0" y2={SOL + 330}>
              <stop offset="0" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id="masqueReflet" maskUnits="userSpaceOnUse" x="-200" y={SOL} width={W + 400} height={H - SOL}>
              <rect x="-200" y={SOL} width={W + 400} height={H - SOL} fill="url(#refletFondu)" />
            </mask>
            <linearGradient id="horizon" x1="0" x2="1">
              <stop offset="0" stopColor={K.brunClair} stopOpacity="0" />
              <stop offset="0.5" stopColor={K.brunClair} stopOpacity="0.26" />
              <stop offset="1" stopColor={K.brunClair} stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="-200" y={SOL} width={W + 400} height="1.5" fill="url(#horizon)" />
          {children}
        </svg>
      </AbsoluteFill>
      {overlay}
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 48%, transparent 42%, rgba(4,2,1,0.55) 76%, rgba(2,1,0,0.9) 100%)'}} />
      {/* grain fixe */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.18, mixBlendMode: 'overlay'}}>
        <filter id="grainChaud">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={11} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#grainChaud)" />
      </svg>
    </AbsoluteFill>
  );
};

/** lueur floue (coordonnées absolues SVG) */
export const Lueur: React.FC<{x: number; y: number; rx: number; ry: number; couleur: string; o: number; flou?: number}> = ({x, y, rx, ry, couleur, o, flou = 40}) =>
  o > 0 ? <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={couleur} opacity={o} style={{filter: `blur(${flou}px)`}} /> : null;
