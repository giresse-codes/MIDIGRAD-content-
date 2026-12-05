// « Réponse de l'apôtre » : même structure que le style Finance « scène sombre néon » (Studio-pov / studio-finance),
// palette adaptée à MIDIGRAD : tons chauds doux, crème, brun, touches dorées. Lumière douce.
export const K = {
  fondHaut: '#0D0907',
  fondBas: '#1A120C',
  halo: '#4A3018',
  creme: '#F3E7D2',
  texte: '#EFE2CA',
  brun: '#8C6B4F',
  brunClair: '#BFA283',
  or: '#E3B562',
  orVif: '#F0C470',
  terre: '#C9724F', // le péché, la condamnation (terre cuite douce, jamais rouge vif)
  sauge: '#A9C99A', // payé, libéré (vert sauge doux)
} as const;
export type Ton = 'w' | 'o' | 't' | 's' | 'b';
export const ton = (c: Ton | undefined) => ({w: K.texte, o: K.or, t: K.terre, s: K.sauge, b: K.brunClair})[c ?? 'w'];
