import React from 'react';
import data from './data1.json';
import {Liste} from './Textes';
import {AUBE} from './theme';
import {Donnees, dureeVideo, SceneDef, VideoLoic} from './Video';

const D = data as unknown as Donnees;
const A = D.ancres;
export const DUREE1 = dureeVideo(D.finVoix, true);

const scenes: SceneDef[] = [
  {de: 0, els: [{k: 'rayon', s: 1.2}, {k: 'perso', x: 540, pose: 'debout', pose2: 'leve', t2: 6}]},
  {de: A.message, els: [{k: 'bible', x: 340, c: 'or'}, {k: 'perso', x: 720, pose: 'bas', pose2: 'debout', t2: 22, sens: -1}]},
  {de: A.premiere - 0.4, els: [{k: 'interrogation', x: 540, s: 0.8, c: 'second'}, {k: 'lueur', s: 1.4, c: 'or'}]},
  {de: A.deuxieme - 0.4, els: [{k: 'foule', s: 0.26, pose: 'pointe'}, {k: 'lueur', s: 1.2, c: 'or'}]},
  {de: A.troisieme - 0.4, els: [{k: 'bible', x: 540, s: 0.85}, {k: 'lueur', s: 1.2, c: 'or'}]},
  {de: A.bonnes, els: [{k: 'rayon', s: 1}, {k: 'perso', x: 540, pose: 'debout', pose2: 'leve', t2: 80}]},
  {de: A.pharisiens, els: [{k: 'foule', pose: 'pointe'}, {k: 'perso', x: 540, s: 0.46, c: 'or', pose: 'debout'}]},
  {de: A.spectacle, els: [{k: 'interrogation', x: 300, s: 0.7, c: 'second'}, {k: 'rayon', x: 760, s: 0.8}, {k: 'perso', x: 760, pose: 'haut'}]},
  {de: A.esaie - 2.9, els: [{k: 'tablettes', x: 540, s: 0.9}, {k: 'lueur', c: 'or'}]},
  {de: A.voila, els: [{k: 'rayon', s: 1.3}, {k: 'croix', x: 540, s: 0.9, c: 'or'}]},
  {de: A.amour, els: [{k: 'croix', x: 540, c: 'or'}, {k: 'coeur', x: 540, s: 0.55, y: 330, de: 0.8}, {k: 'perso', x: 260, pose: 'genoux', s: 0.36}]},
  {de: A.hebreux, els: [{k: 'tablettes', x: 330, s: 0.8, c: 'ombre'}, {k: 'bible', x: 760, s: 0.9, c: 'or', de: 0.8}]},
  {de: A.signes, els: [{k: 'perso', x: 540, pose: 'debout', pose2: 'leve', t2: 152}, {k: 'rayon', s: 1.3, de: 3.4}]},
  {de: A.voilapour, els: [{k: 'bible', x: 540, c: 'or'}, {k: 'rayon', s: 1}]},
  {de: A.contacts, els: [{k: 'mains', x: 540, s: 0.9}, {k: 'lueur', c: 'or'}]},
  {de: A.bonne, els: [{k: 'rayon', s: 1.4}, {k: 'perso', x: 540, pose: 'bras'}]},
];

export const ReponseLoic1: React.FC = () => (
  <VideoLoic
    data={D}
    theme={AUBE}
    badge="1/3"
    accroche={['DIEU SE RÉVÈLE-T-IL', "ENCORE À L'HOMME ?"]}
    finAccroche={A.message}
    scenes={scenes}
    prochain={{titre: ['QUE PENSER DE CEUX', 'QUI TE PROPHÉTISENT ?'], badge: '2/3'}}
    dessus={() => <Liste blocs={D.blocs.filter((b) => b.type === 'liste')} mots={D.mots} fin={A.revele - 0.2} tFocus={A.focus - 1.2} focus={0} />}
  />
);
