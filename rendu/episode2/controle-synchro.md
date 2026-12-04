# Contrôle de synchronisation — épisode 2

Fichier contrôlé : `episode2-youtube.mp4`

## ffprobe

| Piste | start_time | durée |
|---|---|---|
| vidéo | 0.000 s | 440.067 s |
| audio | 0.000 s | 440.064 s |

Écart de durée audio/vidéo : 3 ms ; écart de départ : 0 ms.

## 10 points répartis sur toute la vidéo

Temps vidéo = temps voix + 10.40 s (ouverture 5 s + accroche 5 s + 0,4 s). Le changement de plan est mesuré dans le rendu (image où la différence avec l'image précédente est maximale).

| # | Mot déclencheur | Temps dans la voix | Temps attendu (vidéo) | Changement de plan mesuré dans le rendu | Écart (images) |
|---|---|---|---|---|---|
| 1 | Un animal a dû mourir | 14.180 s | 24.580 s | 24.600 s | +1 |
| 2 | Abel apporte les premiers-nés | 58.520 s | 68.920 s | 68.933 s | +0 |
| 3 | Le même verset | 90.200 s | 100.600 s | 100.600 s | +0 |
| 4 | L'Éternel vit que la méchanceté | 148.020 s | 158.420 s | 158.433 s | +0 |
| 5 | Abraham | 190.260 s | 200.660 s | 200.667 s | +0 |
| 6 | N'avance pas ta main | 232.400 s | 242.800 s | 242.800 s | +0 |
| 7 | Genèse, chapitre vingt-deux, verset treize | 270.400 s | 280.800 s | 280.800 s | +0 |
| 8 | Mais Dieu avait dit | 317.500 s | 327.900 s | 327.900 s | +0 |
| 9 | Abraham et le bélier | 355.340 s | 365.740 s | 365.767 s | +1 |
| 10 | L'Égypte et le sang | 358.440 s | 368.840 s | 368.867 s | +1 |

Écart maximal : 1 image(s) (tolérance ±3). CONFORME.

## Bouche de l'Apôtre

Images contrôlées : 12639. La piste de l'Apôtre (clips en grand + médaillon) est comparée image par image à la détection de voix (médaillon : pause > 0,35 s → bouche fermée ; Apôtre en grand : respiration < 0,6 s → même geste ralenti ×0,45, pause ≥ 0,6 s → bouche fermée). Plus long désaccord continu : 1 image(s) ; images en désaccord au-delà de 3 images : 0.

---

Fichier contrôlé : `episode2-tiktok.mp4`

## ffprobe

| Piste | start_time | durée |
|---|---|---|
| vidéo | 0.000 s | 440.067 s |
| audio | 0.000 s | 440.064 s |

Écart de durée audio/vidéo : 3 ms ; écart de départ : 0 ms.

## 10 points répartis sur toute la vidéo

Temps vidéo = temps voix + 10.40 s (ouverture 5 s + accroche 5 s + 0,4 s). Le changement de plan est mesuré dans le rendu (image où la différence avec l'image précédente est maximale).

| # | Mot déclencheur | Temps dans la voix | Temps attendu (vidéo) | Changement de plan mesuré dans le rendu | Écart (images) |
|---|---|---|---|---|---|
| 1 | Un animal a dû mourir | 14.180 s | 24.580 s | 24.600 s | +1 |
| 2 | Abel apporte les premiers-nés | 58.520 s | 68.920 s | 68.933 s | +0 |
| 3 | Le même verset | 90.200 s | 100.600 s | 100.600 s | +0 |
| 4 | L'Éternel vit que la méchanceté | 148.020 s | 158.420 s | 158.433 s | +0 |
| 5 | Abraham | 190.260 s | 200.660 s | 200.667 s | +0 |
| 6 | N'avance pas ta main | 232.400 s | 242.800 s | 242.800 s | +0 |
| 7 | Genèse, chapitre vingt-deux, verset treize | 270.400 s | 280.800 s | 280.800 s | +0 |
| 8 | Mais Dieu avait dit | 317.500 s | 327.900 s | 327.900 s | +0 |
| 9 | Abraham et le bélier | 355.340 s | 365.740 s | 365.767 s | +1 |
| 10 | L'Égypte et le sang | 358.440 s | 368.840 s | 368.867 s | +1 |

Écart maximal : 1 image(s) (tolérance ±3). CONFORME.

## Bouche de l'Apôtre

Images contrôlées : 12639. La piste de l'Apôtre (clips en grand + médaillon) est comparée image par image à la détection de voix (médaillon : pause > 0,35 s → bouche fermée ; Apôtre en grand : respiration < 0,6 s → même geste ralenti ×0,45, pause ≥ 0,6 s → bouche fermée). Plus long désaccord continu : 1 image(s) ; images en désaccord au-delà de 3 images : 0.

## Sous-titres, titres, cartes, bruitages

Tous calés sur l'horodatage par mot de la voix (feuille-de-montage.md) : chaque sous-titre apparaît au début de son premier mot et disparaît après la fin de son dernier mot (+0,25 s, sans chevaucher le suivant) ; titres, cartes de versets et bruitages commencent sur le premier mot de leur phrase ; les transitions démarrent 3 images avant le mot.
