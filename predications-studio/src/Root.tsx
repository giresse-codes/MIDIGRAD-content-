import React from 'react';
import {Composition} from 'remotion';
import {DUREE, Predication01} from './predications/Predication01';
import {DUREE as DUREE02, Predication02} from './predications/Predication02';
import {DUREE as DUREE03, Predication03} from './predications/Predication03';
import {DUREE as DUREE04, Predication04} from './predications/Predication04';
import {DUREE as DUREE05, Predication05} from './predications/Predication05';
import {DUREE as DUREE06, Predication06} from './predications/Predication06';
import {FPS, H, W} from './style';

export const Root: React.FC = () => (
  <>
    <Composition id="predication-01" component={Predication01} durationInFrames={Math.ceil(DUREE * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="predication-02" component={Predication02} durationInFrames={Math.ceil(DUREE02 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="predication-03" component={Predication03} durationInFrames={Math.ceil(DUREE03 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="predication-04" component={Predication04} durationInFrames={Math.ceil(DUREE04 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="predication-05" component={Predication05} durationInFrames={Math.ceil(DUREE05 * FPS)} fps={FPS} width={W} height={H} />
    <Composition id="predication-06" component={Predication06} durationInFrames={Math.ceil(DUREE06 * FPS)} fps={FPS} width={W} height={H} />
  </>
);
