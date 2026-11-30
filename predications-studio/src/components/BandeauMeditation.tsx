import React from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, H, MONO, W} from '../style';

// Police JetBrains Mono SemiBold (fichier local dans public/)
let chargee = false;
const usePoliceSemi = () => {
  const [h] = React.useState(() => (chargee ? null : delayRender('police-semibold')));
  React.useEffect(() => {
    if (h === null) return;
    const f = new FontFace(MONO, `url(${staticFile('JetBrainsMono-SemiBold.ttf')})`, {weight: '600'});
    f.load()
      .then((ff) => {
        document.fonts.add(ff);
        chargee = true;
        continueRender(h);
      })
      .catch(() => continueRender(h));
  }, [h]);
};

/**
 * Méditations de l'apôtre : bandeau permanent tout en haut « MÉDITATION PAR L'APÔTRE PARIS TALLA ».
 * JetBrains Mono SemiBold, 22 px, espacement 0,18 em, or à 75 %, centré à 6 % de la hauteur, filet de 1 px dessous.
 * Fondu doux à la première seconde ; masqué à partir de `fin` (carte MIDIGRAD), en secondes.
 */
export const Y_BANDEAU = Math.round(H * 0.06);
export const BandeauMeditation: React.FC<{fin: number; texte?: string}> = ({fin, texte = "MÉDITATION PAR L'APÔTRE PARIS TALLA"}) => {
  usePoliceSemi();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const o = interpolate(t, [0.5, 1.4, fin - 0.35, fin], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.75 * o}}>
      <div
        style={{
          position: 'absolute',
          top: Y_BANDEAU - 15,
          width: W,
          height: 30,
          lineHeight: '30px',
          textAlign: 'center',
          fontFamily: MONO,
          fontWeight: 600,
          fontSize: 22,
          letterSpacing: '0.18em',
          // l'espacement s'ajoute aussi après la dernière lettre : on recentre
          textIndent: '0.18em',
          color: C.or,
          textShadow: `0 0 10px ${C.or}40`,
          whiteSpace: 'nowrap',
        }}
      >
        {texte}
      </div>
      <div style={{position: 'absolute', top: Y_BANDEAU + 24, left: W / 2 - 300, width: 600, height: 1, background: C.or, opacity: 0.7}} />
    </AbsoluteFill>
  );
};
