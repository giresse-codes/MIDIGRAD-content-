import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, MONO, W} from '../style';
import {Lignes, Phrase} from './Texte';

/**
 * Carte contacts de fin (si la voix lit les numéros) : phrases de zone « contact » du texte d'écran,
 * empilées dans une carte au centre, mot par mot sur la voix. La 1re phrase (« POUR TOUTE QUESTION ») est en or ;
 * les libellés (WHATSAPP :, APPEL :) en gris clair, les numéros en blanc, plus grands.
 * Tout reste affiché jusqu'à `fin` (secondes). Ne rend rien s'il n'y a pas de phrase « contact ».
 */
export const CarteContacts: React.FC<{phrases: Phrase[]; fin: number; yCentre?: number}> = ({phrases, fin, yCentre = 900}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const blocs = phrases.filter((p) => p.zone === 'contact');
  if (!blocs.length) return null;
  const debut = blocs[0].start - 0.45;
  if (t < debut || t > fin) return null;
  const o = interpolate(t, [debut, debut + 0.45, fin - 0.35, fin], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const largeur = 900;
  const hauteur = 600;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: (W - largeur) / 2,
          top: yCentre - hauteur / 2,
          width: largeur,
          height: hauteur,
          borderRadius: 22,
          border: '2px solid rgba(232,236,241,0.22)',
          background: 'linear-gradient(180deg, rgba(14,20,32,0.82), rgba(8,12,20,0.82))',
          boxShadow: '0 0 40px rgba(245,183,49,0.08), inset 0 0 30px rgba(245,183,49,0.04)',
          opacity: o,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 34,
          fontFamily: MONO,
          fontWeight: 700,
          textAlign: 'center',
        }}
      >
        {blocs.map((p, i) => {
          if (i === 0)
            return (
              <div key={i} style={{fontSize: 36, letterSpacing: '0.16em'}}>
                <Lignes p={p} taille={36} espace={0.16} interligne={60} couleurForcee={C.or} f={f} fps={fps} />
              </div>
            );
          // ligne 1 = libellé (gris clair), ligne 2 = numéro (blanc, grand)
          const [lib, ...num] = p.lines;
          return (
            <div key={i}>
              <div style={{fontSize: 30, letterSpacing: '0.2em'}}>
                <Lignes p={{...p, lines: [lib]}} taille={30} espace={0.2} interligne={52} couleurForcee={C.gris} f={f} fps={fps} />
              </div>
              <div style={{fontSize: 52, letterSpacing: '0.06em', color: C.texte}}>
                <Lignes p={{...p, lines: num}} taille={52} espace={0.06} interligne={76} f={f} fps={fps} />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
