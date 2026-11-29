import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SOL, W} from '../style';

/**
 * Filigrane Genesis Studio (label de production) : monogramme blanc, ~70 px de haut, opacité 20 %, sans animation,
 * en bas à droite juste au-dessus de la ligne du sol (il ne recouvre pas les reflets).
 * Affiché pendant toute la vidéo, masqué à partir de `fin` (carte MIDIGRAD), en secondes.
 */
export const Filigrane: React.FC<{fin: number; hauteur?: number; opacite?: number}> = ({fin, hauteur = 70, opacite = 0.2}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f / fps >= fin) return null;
  const largeur = Math.round((hauteur * 226) / 240);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Img
        src={staticFile('logo-genesis-studio-monogramme-blanc.png')}
        style={{position: 'absolute', left: W - 64 - largeur, top: SOL - 26 - hauteur, height: hauteur, width: largeur, opacity: opacite}}
      />
    </AbsoluteFill>
  );
};
