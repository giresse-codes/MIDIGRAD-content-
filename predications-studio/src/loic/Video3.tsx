import React from 'react';
import data from './data3.json';
import {Bandeau} from './Textes';
import {TERRE} from './theme';
import {Donnees, dureeVideo, SceneDef, VideoLoic} from './Video';

const D = data as unknown as Donnees;
const A = D.ancres;
export const DUREE3 = dureeVideo(D.finVoix, false);

// motifs de lien / de communauté : cercles qui se rejoignent
const scenes: SceneDef[] = [
  {de: 0, els: [{k: 'cercles', union: 999}, {k: 'perso', x: 540, pose: 'debout', pose2: 'haut', t2: 8}]},
  {de: A.message, els: [{k: 'bible', x: 540, c: 'or'}, {k: 'lueur', c: 'or'}]},
  {de: A.question, els: [{k: 'perso', x: 540, pose: 'bas', s: 0.44}, {k: 'interrogation', x: 800, s: 0.6, c: 'second', de: 0.5}]},
  {de: A.personne, els: [{k: 'bible', x: 380, s: 0.8}, {k: 'perso', x: 700, pose: 'bas', sens: -1}]},
  {de: A.regarde, els: [{k: 'tombeau', x: 760, s: 0.8, c: 'ombre'}, {k: 'perso', x: 380, c: 'or', pose: 'bras'}]},
  {de: A.promis, els: [{k: 'rayon', s: 1.2}, {k: 'perso', x: 540, c: 'or'}]},
  {de: A.esprit, els: [{k: 'colombe', x: 540, s: 0.9, y: 360}, {k: 'foule', pose: 'bras', c: 'creme'}]},
  {de: A.recu, els: [{k: 'perso', x: 330, c: 'or', pose: 'pointe'}, {k: 'perso', x: 720, sens: -1, de: 0.5}, {k: 'bible', x: 540, s: 0.5, y: 360, de: 1}]},
  {de: A.quelle, els: [{k: 'bible', x: 540, c: 'or'}, {k: 'rayon', s: 1.2}]},
  {de: A.ecoutant, els: [{k: 'perso', x: 540, pose: 'debout', pose2: 'haut', t2: 89}, {k: 'colombe', x: 760, s: 0.6, y: 480, de: 1}]},
  {de: A.ceci, els: [{k: 'rayon', s: 1.3}, {k: 'perso', x: 540, pose: 'bras'}]},
  {de: A.decision, els: [{k: 'croix', x: 540, c: 'or'}, {k: 'lueur', c: 'or'}]},
  {de: A.produit, els: [{k: 'coeur', x: 540, s: 0.8, c: 'or'}, {k: 'lueur', c: 'or'}]},
  {de: A.clair, els: [{k: 'perso', x: 540, pose: 'debout'}, {k: 'eglise', x: 820, s: 0.6, de: 1}]},
  {de: A.assemblee - 0.3, els: [{k: 'cercles', union: A.eglise}, {k: 'eglise', x: 540, s: 0.9}]},
  {de: A.courir, els: [{k: 'eglise', x: 540, s: 0.9}, {k: 'foule', pose: 'debout', c: 'creme'}]},
  {de: A.ep411, els: [{k: 'foule', pose: 'debout', c: 'creme'}, {k: 'perso', x: 540, c: 'or', s: 0.4, pose: 'debout'}]},
  {de: A.pourquoi, els: [{k: 'perso', x: 540, pose: 'voute', pose2: 'debout', t2: 176}, {k: 'lueur', c: 'or'}]},
  {de: A.nourrit, els: [{k: 'pain', x: 380, s: 0.8}, {k: 'bible', x: 720, s: 0.8, c: 'or', de: 0.6}]},
  {de: A.mt44, els: [{k: 'bible', x: 540, c: 'or'}, {k: 'rayon', s: 1.1}]},
  {de: A.communaute - 0.3, els: [{k: 'cercles', union: A.communaute2}, {k: 'foule', pose: 'debout', c: 'creme', s: 0.26}]},
  {de: A.continuellement, els: [{k: 'pain', x: 300, s: 0.6}, {k: 'foule', pose: 'bras', c: 'creme'}, {k: 'mains', x: 780, s: 0.6, y: 420}]},
  {de: A.exhorte, els: [{k: 'cercles', union: A.he1025 + 4}, {k: 'eglise', x: 540, s: 0.8}]},
  {de: A.repondu, els: [{k: 'bible', x: 540, c: 'or'}, {k: 'lueur', c: 'or'}]},
  {de: A.contacts, els: [{k: 'mains', x: 540, s: 0.9}, {k: 'lueur', c: 'or'}]},
  {de: A.bonne, els: [{k: 'rayon', s: 1.4}, {k: 'cercles', union: A.bonne + 1}, {k: 'perso', x: 540, pose: 'bras'}]},
];

export const ReponseLoic3: React.FC = () => (
  <VideoLoic
    data={D}
    theme={TERRE}
    badge="3/3"
    accroche={['PEUT-ON ÊTRE', 'SAUVÉ TOUT SEUL ?']}
    rappel="QUESTION 3/3"
    finAccroche={A.message}
    scenes={scenes}
    dessus={() => <Bandeau titre="THÈME DU MOIS" texte="L'APPARTENANCE À UNE ÉGLISE" de={A.clair + 1} a={A.repondu} />}
  />
);
