import React from 'react';
import {Composition} from 'remotion';
import {DUREE, Predication01} from './predications/Predication01';
import {DUREE as DUREE02, Predication02} from './predications/Predication02';
import {DUREE as DUREE03, Predication03} from './predications/Predication03';
import {DUREE as DUREE04, Predication04} from './predications/Predication04';
import {DUREE as DUREE_RP, ReponsePardon} from './reponse/ReponsePardon';
import {DUREE1, ReponseLoic1} from './loic/Video1';
import {DUREE2, ReponseLoic2} from './loic/Video2';
import {DUREE3, ReponseLoic3} from './loic/Video3';
import {FPS, H, W} from './style';

export const Root: React.FC = () => (
  <>
    <Composition id="predication-01" component={Predication01} durationInFrames={Math.ceil(DUREE * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="predication-02" component={Predication02} durationInFrames={Math.ceil(DUREE02 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="predication-03" component={Predication03} durationInFrames={Math.ceil(DUREE03 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="predication-04" component={Predication04} durationInFrames={Math.ceil(DUREE04 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="reponse-pardon-apres-la-croix" component={ReponsePardon} durationInFrames={Math.ceil(DUREE_RP * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="reponse-loic-1" component={ReponseLoic1} durationInFrames={Math.ceil(DUREE1 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="reponse-loic-2" component={ReponseLoic2} durationInFrames={Math.ceil(DUREE2 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="reponse-loic-3" component={ReponseLoic3} durationInFrames={Math.ceil(DUREE3 * FPS)} fps={FPS} width={W} height={H} />
  </>
);
