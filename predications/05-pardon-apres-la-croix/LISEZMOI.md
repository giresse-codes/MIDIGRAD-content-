# « Faut-il encore demander pardon après la croix ? » — Réponse de l'apôtre Paris Talla

- Voix d'origine : `assets/voix-reponse-pardon.mp3` (5 min 19 s, fichier reçu sous le nom « voix-off-laverie-automatique-01-charon_27.mp3 » ; contenu vérifié : c'est bien la réponse sur le pardon).
- Voix accélérée 1,1x sans changer le timbre (ffmpeg `atempo=1.1`, étirement temporel sans changement de hauteur) : `voix.wav` (4 min 50 s).
- Transcription : faster-whisper medium (horodatage par mot), puis texte corrigé (`texte-ecran.txt`) aligné mot à mot par alignement forcé wav2vec2 → `mots-voix.json`.
- Composition Remotion : `predications-studio/src/reponse/` (structure du style Finance de Studio-pov : sol à 78 %, reflets, icônes néon, monospace en majuscules, fondus par le noir ; palette chaude crème / brun / or).
- Reconstruire :
  ```
  python3 predications-studio/outils/reponse_construire.py predications/05-pardon-apres-la-croix/voix.wav predications/05-pardon-apres-la-croix/texte-ecran.txt predications/05-pardon-apres-la-croix/mots-voix.json predications-studio/src/reponse/data.json
  python3 predications-studio/outils/reponse_mixer.py predications/05-pardon-apres-la-croix/voix.wav predications-studio/src/reponse/data.json predications-studio/out/rp-mix.wav
  cd predications-studio && npx remotion render src/index.ts reponse-pardon-apres-la-croix out/rp-video.mp4 --muted --codec=h264 --x264-preset=veryfast --crf=18 --pixel-format=yuv420p
  ffmpeg -i out/rp-video.mp4 -i out/rp-mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart ../predications/05-pardon-apres-la-croix/reponse-pardon-apres-la-croix.mp4
  ```
- Musique : `sons/musique.mp3` (piano doux déjà utilisé dans les vidéos MIDIGRAD), à environ −24 dB sous la voix.
