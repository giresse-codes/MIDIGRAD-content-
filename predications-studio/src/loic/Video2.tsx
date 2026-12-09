import React from 'react';
import data from './data2.json';
import {NUIT} from './theme';
import {Donnees, dureeVideo, SceneDef, VideoLoic} from './Video';

const D = data as unknown as Donnees;
const A = D.ancres;
export const DUREE2 = dureeVideo(D.finVoix, true);

// cadrage plus serré (zoomBase du thème NUIT), rythme plus rapide : plus de plans
const scenes: SceneDef[] = [
  {de: 0, els: [{k: 'rayon', s: 1}, {k: 'perso', x: 540, pose: 'bas', pose2: 'debout', t2: 9}]},
  {de: A.message, els: [{k: 'bible', x: 540, c: 'or'}, {k: 'lueur', c: 'or'}]},
  {de: A.question, els: [{k: 'foule', pose: 'pointe', c: 'neg'}, {k: 'perso', x: 540, pose: 'bas', s: 0.44}]},
  {de: A.rassurer, els: [{k: 'rayon', s: 1.2}, {k: 'perso', x: 540, pose: 'debout', pose2: 'haut', t2: 33}]},
  {de: A.lazare, els: [{k: 'tombeau', x: 680, s: 0.9}, {k: 'perso', x: 300, pose: 'debout', c: 'or', sens: 1}]},
  {de: A.gloire, els: [{k: 'tombeau', x: 540, s: 0.9}, {k: 'rayon', s: 1.3, de: 0.6}]},
  {de: A.clair, els: [{k: 'foule', pose: 'pointe', c: 'neg'}, {k: 'cadenas', x: 540, s: 0.6, y: 380, c: 'neg'}]},
  {de: A.pharisiens, els: [{k: 'foule', pose: 'debout', c: 'ombre'}, {k: 'perso', x: 540, c: 'or', pose: 'pointe', s: 0.46}]},
  {de: A.mt159, els: [{k: 'tablettes', x: 540, c: 'ombre'}, {k: 'lueur', c: 'neg'}]},
  {de: A.probleme, els: [{k: 'perso', x: 540, pose: 'voute', pose2: 'debout', t2: 118}, {k: 'interrogation', x: 820, s: 0.6, c: 'neg', de: 0.6}]},
  {de: A.esprit, els: [{k: 'colombe', x: 540, s: 0.9, y: 300}, {k: 'lueur', c: 'or'}]},
  {de: A.accuse, els: [{k: 'foule', pose: 'pointe', c: 'ombre'}, {k: 'perso', x: 540, c: 'or', s: 0.46}]},
  {de: A.ceci, els: [{k: 'rayon', s: 1.3}, {k: 'perso', x: 540, pose: 'debout', pose2: 'bras', t2: 143}]},
  {de: A.jn1716, els: [{k: 'perso', x: 400, pose: 'debout', c: 'or'}, {k: 'perso', x: 680, pose: 'debout', de: 0.4}, {k: 'lueur', c: 'or'}]},
  {de: A.prince, els: [{k: 'lueur', c: 'neg', s: 1.2}, {k: 'perso', x: 540, pose: 'debout', c: 'or'}]},
  {de: A.appartient, els: [{k: 'rayon', s: 1.2}, {k: 'perso', x: 540, pose: 'haut', s: 0.4}]},
  {de: A.job, els: [{k: 'perso', x: 540, pose: 'genoux', s: 0.42}, {k: 'rayon', s: 1}]},
  {de: A.service, els: [{k: 'colombe', x: 330, s: 0.7, y: 380}, {k: 'colombe', x: 750, s: 0.7, y: 440, de: 0.5}, {k: 'perso', x: 540, s: 0.4}]},
  {de: A['1co322'], els: [{k: 'rayon', s: 1.4}, {k: 'croix', x: 540, s: 0.85}]},
  {de: A.frere, els: [{k: 'perso', x: 420, c: 'or', s: 0.46}, {k: 'perso', x: 660, s: 0.4, de: 0.5}, {k: 'perso', x: 820, s: 0.36, de: 0.9}]},
  {de: A.propheties, els: [{k: 'bible', x: 540, c: 'or'}, {k: 'lueur', c: 'or'}]},
  {de: A.malade, els: [{k: 'perso', x: 540, pose: 'voute', pose2: 'debout', t2: 250}, {k: 'croix', x: 820, s: 0.6, de: 1}]},
  {de: A.sagesse, els: [{k: 'soin', x: 540, s: 1.1, c: 'pos'}, {k: 'perso', x: 250, s: 0.38}]},
  {de: A.mt912, els: [{k: 'soin', x: 700, s: 0.8, c: 'pos'}, {k: 'perso', x: 380, s: 0.42, c: 'or', pose: 'pointe'}]},
  {de: A.timothee, els: [{k: 'perso', x: 380, c: 'or', s: 0.44, pose: 'pointe'}, {k: 'perso', x: 680, s: 0.4, sens: -1}]},
  {de: A.promesses, els: [{k: 'perso', x: 540, pose: 'debout'}, {k: 'lueur', c: 'or'}]},
  {de: A.esperance, els: [{k: 'rayon', s: 1.3}, {k: 'perso', x: 540, pose: 'haut', pose2: 'bras', t2: 316}]},
  {de: A.pere, els: [{k: 'mains', x: 540, s: 0.9}, {k: 'rayon', s: 1, de: 0.5}]},
  {de: A.voilapour, els: [{k: 'bible', x: 540, c: 'or'}, {k: 'lueur', c: 'or'}]},
  {de: A.contacts, els: [{k: 'mains', x: 540, s: 0.9}, {k: 'lueur', c: 'or'}]},
  {de: A.bonne, els: [{k: 'rayon', s: 1.4}, {k: 'perso', x: 540, pose: 'bras'}]},
];

export const ReponseLoic2: React.FC = () => (
  <VideoLoic
    data={D}
    theme={NUIT}
    badge="2/3"
    accroche={["ON T'A DIT QUE", 'TU ES POSSÉDÉ ?']}
    rappel="QUESTION 2/3"
    finAccroche={A.message}
    scenes={scenes}
    prochain={{titre: ['PEUT-ON RECEVOIR', 'LE SALUT DE SOI-MÊME ?'], badge: '3/3'}}
  />
);
