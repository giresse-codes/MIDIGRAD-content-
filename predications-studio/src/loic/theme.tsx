import React from 'react';

// Série « Réponses de l'apôtre Paris Talla » (réponses à Loïc) : même base MIDIGRAD (structure du style Finance de Studio-pov),
// un look propre à chaque vidéo.
export type Theme = {
  nom: string;
  fondHaut: string;
  fondBas: string;
  halo: string; // halo central
  aube?: string; // lueur basse à l'horizon (lumière d'aube)
  creme: string; // texte principal
  second: string; // texte secondaire, silhouettes
  ombre: string; // silhouettes des autres
  or: string; // accent principal
  orVif: string; // mot actif
  neg: string; // péché, peur
  pos: string; // vie, libération
  carte: 'parchemin' | 'citation' | 'livre';
  fondCarte: string;
  vitesse: number; // 1 = lent ; >1 = plus soutenu (zooms, fondus)
  zoomBase: number; // cadrage (1 = normal ; >1 = plus serré)
  poussiere: string;
  cercles?: boolean; // motif de communauté
};

export const AUBE: Theme = {
  nom: 'aube',
  fondHaut: '#120D08',
  fondBas: '#2A1C10',
  halo: '#5A3E1E',
  aube: '#F2B866',
  creme: '#F6EBD6',
  second: '#C9AE86',
  ombre: '#9C8262',
  or: '#E8BC6A',
  orVif: '#F7CF80',
  neg: '#C9724F',
  pos: '#B5D3A0',
  carte: 'parchemin',
  fondCarte: 'linear-gradient(180deg, rgba(74,56,32,0.92), rgba(46,33,18,0.94))',
  vitesse: 0.8,
  zoomBase: 1,
  poussiere: '#F7CF80',
};

export const NUIT: Theme = {
  nom: 'nuit',
  fondHaut: '#03060D',
  fondBas: '#0A1426',
  halo: '#17305A',
  creme: '#EEF2F8',
  second: '#9FB0C8',
  ombre: '#6F809A',
  or: '#F2A93B', // ambre
  orVif: '#FFC062',
  neg: '#E2603F',
  pos: '#7FD1B9',
  carte: 'citation',
  fondCarte: 'linear-gradient(180deg, rgba(10,20,40,0.92), rgba(5,11,24,0.94))',
  vitesse: 1.4,
  zoomBase: 1.1,
  poussiere: '#FFC062',
};

export const TERRE: Theme = {
  nom: 'terre',
  fondHaut: '#2B170B',
  fondBas: '#4A2A14',
  halo: '#B5733A',
  creme: '#FFF8EE',
  second: '#E6C9A2',
  ombre: '#C89A6A',
  or: '#F0A64A', // ocre
  orVif: '#FFD08A',
  neg: '#B4553A',
  pos: '#FFFFFF',
  carte: 'livre',
  fondCarte: 'linear-gradient(180deg, rgba(255,246,232,0.97), rgba(240,224,200,0.97))',
  vitesse: 1,
  zoomBase: 1,
  poussiere: '#FFE2B0',
  cercles: true,
};

export const ThemeCtx = React.createContext<Theme>(AUBE);
export const useT = () => React.useContext(ThemeCtx);
export type Ton = 'w' | 'o' | 't' | 's' | 'b';
export const ton = (T: Theme, c: Ton | undefined) => ({w: T.creme, o: T.or, t: T.neg, s: T.pos, b: T.second})[c ?? 'w'];
