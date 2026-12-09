import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {H, SOL, W} from '../style';
import {useT} from './theme';

const GRAINS = Array.from({length: 46}, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return {x: r(1) * W, y: r(2) * SOL * 1.05, z: 0.35 + r(3) * 0.65, v: 4 + r(4) * 10, ph: r(5) * 6.28, a: 0.12 + r(6) * 0.3};
});

const hex = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');

/** Cercles qui se rejoignent (motif de lien et de communauté, vidéo 3). `union` 0→1 : les cercles se rapprochent et s'entrelacent. */
export const Cercles: React.FC<{union: number; o: number; y?: number}> = ({union, o, y = 520}) => {
  const T = useT();
  const f = useCurrentFrame();
  const n = 5;
  return (
    <g opacity={o}>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + f / 600;
        const r = 330 - 230 * union;
        const cx = 540 + Math.cos(a) * r;
        const cy = y + Math.sin(a) * r * 0.55;
        return <circle key={i} cx={cx} cy={cy} r={120} fill="none" stroke={T.or} strokeWidth={2.5} opacity={0.22 + 0.2 * union} style={{filter: `drop-shadow(0 0 8px ${T.or})`}} />;
      })}
    </g>
  );
};

/**
 * Décor : fond, halo, (aube), sol brillant à 78 % avec reflets (<AuSol> de ../components/Scene), vignette, grain, poussière.
 * Caméra : zoom lent continu + dérive ; le fond bouge moins que les objets (parallaxe). Cadrage plus serré si theme.zoomBase > 1.
 */
export const Decor: React.FC<{children?: React.ReactNode; zoom?: number; derive?: number; lumiere?: number; fond?: React.ReactNode}> = ({
  children,
  zoom = 0,
  derive = 0,
  lumiere = 1,
  fond,
}) => {
  const T = useT();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const s = T.zoomBase * (1 + 0.045 * T.vitesse * zoom);
  const dx = derive * 24 * T.vitesse;
  const respire = 0.92 + 0.08 * Math.sin(t * 0.35);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${T.fondHaut} 0%, ${T.fondBas} 74%, ${T.fondHaut} 100%)`, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateX(${dx * 0.3}px) scale(${1 + 0.02 * zoom})`}}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse 66% 44% at 50% 50%, ${T.halo}${hex(150 * lumiere * respire)} 0%, ${T.halo}40 45%, transparent 76%)`}} />
        {T.aube && (
          <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 26% at 50% ${(SOL / H) * 100}%, ${T.aube}${hex(70 * lumiere)} 0%, ${T.aube}18 45%, transparent 75%)`}} />
        )}
        <AbsoluteFill style={{background: `radial-gradient(ellipse 40% 30% at 50% 0%, ${T.orVif}${hex(18 * lumiere)} 0%, transparent 70%)`}} />
      </AbsoluteFill>
      {fond}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {GRAINS.map((g, i) => {
          const y = ((((g.y - t * g.v * g.z * T.vitesse) % (SOL + 40)) + SOL + 40) % (SOL + 40)) - 20;
          const x = g.x + Math.sin(t * 0.3 + g.ph) * 18 * g.z + dx * g.z;
          return <circle key={i} cx={x} cy={y} r={1.2 + 2.2 * g.z} fill={T.poussiere} opacity={g.a * g.z * (0.6 + 0.4 * Math.sin(t * 0.8 + g.ph))} style={{filter: 'blur(1px)'}} />;
        })}
      </svg>
      <AbsoluteFill style={{transform: `translateX(${dx}px) scale(${s})`, transformOrigin: `50% ${(SOL / H) * 100}%`}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <linearGradient id="refletFondu" gradientUnits="userSpaceOnUse" x1="0" y1={SOL} x2="0" y2={SOL + 330}>
              <stop offset="0" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id="masqueReflet" maskUnits="userSpaceOnUse" x="-300" y={SOL} width={W + 600} height={H - SOL}>
              <rect x="-300" y={SOL} width={W + 600} height={H - SOL} fill="url(#refletFondu)" />
            </mask>
            <linearGradient id="horizon" x1="0" x2="1">
              <stop offset="0" stopColor={T.second} stopOpacity="0" />
              <stop offset="0.5" stopColor={T.second} stopOpacity="0.3" />
              <stop offset="1" stopColor={T.second} stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="-300" y={SOL} width={W + 600} height="1.5" fill="url(#horizon)" />
          {children}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 48%, transparent 42%, rgba(3,2,1,0.5) 76%, rgba(1,1,0,0.88) 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.16, mixBlendMode: 'overlay'}}>
        <filter id="grainL">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={13} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#grainL)" />
      </svg>
    </AbsoluteFill>
  );
};

export const Lueur: React.FC<{x: number; y: number; rx: number; ry: number; couleur: string; o: number; flou?: number}> = ({x, y, rx, ry, couleur, o, flou = 40}) =>
  o > 0 ? <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={couleur} opacity={o} style={{filter: `blur(${flou}px)`}} /> : null;
