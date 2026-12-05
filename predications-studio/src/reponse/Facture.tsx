import React from 'react';
import {interpolate} from 'remotion';
import {MONO} from '../style';
import {K} from './theme';

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/**
 * Facture (ticket au bord dentelé) posée au sol, lignes qui s'écrivent, total ; puis tampon « PAYÉ » qui s'imprime.
 * Coordonnées locales : bas à y=0, centrée sur x=0. `ecrit` 0→1 : la facture se dessine ; `tampon` 0→1 : le tampon s'imprime.
 */
export const FacturePayee: React.FC<{ecrit: number; tampon: number; dette?: number}> = ({ecrit, tampon, dette = 1}) => {
  const w = 300;
  const h = 420;
  const d = `M ${-w / 2} 0 L ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w / 2} 0 ` + Array.from({length: 10}, (_, i) => `L ${(w / 2 - ((i + 1) * w) / 10).toFixed(1)} ${i % 2 ? 0 : -14}`).join(' ') + ' Z';
  const lignes = [0, 1, 2, 3];
  const sTampon = interpolate(tampon, [0, 0.6, 1], [1.8, 0.94, 1], cl);
  const oTampon = interpolate(tampon, [0, 0.35], [0, 1], cl);
  const coulTotal = dette > 0.5 ? K.terre : K.sauge;
  return (
    <g>
      <g opacity={ecrit > 0 ? 1 : 0} style={{filter: `drop-shadow(0 0 6px ${K.creme}88) drop-shadow(0 0 18px ${K.or}44)`}}>
        <path d={d} fill={K.creme} fillOpacity={0.08 * ecrit} stroke={K.creme} strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ecrit} />
      </g>
      <text x={0} y={-h + 62} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={30} letterSpacing="0.2em" fill={K.creme} opacity={interpolate(ecrit, [0.3, 0.6], [0, 1], cl)}>
        FACTURE
      </text>
      {lignes.map((i) => {
        const p = interpolate(ecrit, [0.45 + i * 0.1, 0.6 + i * 0.1], [0, 1], cl);
        const y = -h + 120 + i * 50;
        if (p <= 0) return null;
        return (
          <g key={i} opacity={0.75}>
            <line x1={-110} y1={y} x2={-110 + 130 * p} y2={y} stroke={K.brunClair} strokeWidth={5} strokeLinecap="round" />
            <line x1={70} y1={y} x2={70 + 40 * p} y2={y} stroke={K.brunClair} strokeWidth={5} strokeLinecap="round" />
          </g>
        );
      })}
      <line x1={-115} y1={-128} x2={115} y2={-128} stroke={K.creme} strokeWidth={2} opacity={0.4 * ecrit} />
      <text x={-110} y={-80} fontFamily={MONO} fontWeight={700} fontSize={28} letterSpacing="0.1em" fill={K.creme} opacity={interpolate(ecrit, [0.85, 1], [0, 1], cl)}>
        TOTAL
      </text>
      <text x={110} y={-80} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={28} fill={coulTotal} opacity={interpolate(ecrit, [0.85, 1], [0, 1], cl)}>
        {dette > 0.5 ? 'DÛ' : '0'}
      </text>
      {/* tampon PAYÉ */}
      {oTampon > 0 && (
        <g transform={`translate(0 ${-h / 2 - 10}) rotate(-14) scale(${sTampon})`} opacity={oTampon} style={{filter: `drop-shadow(0 0 10px ${K.sauge}88)`}}>
          <rect x={-150} y={-52} width={300} height={104} rx={14} fill={K.sauge} fillOpacity={0.1} stroke={K.sauge} strokeWidth={7} />
          <rect x={-136} y={-38} width={272} height={76} rx={8} fill="none" stroke={K.sauge} strokeWidth={2.5} opacity={0.7} />
          <text x={0} y={22} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={64} letterSpacing="0.16em" fill={K.sauge}>
            PAYÉ
          </text>
        </g>
      )}
    </g>
  );
};
