# « Faut-il encore demander pardon après la croix ? » — Réponse de l'apôtre Paris Talla

## Version 2 (actuelle) : `reponse-pardon-v2.mp4`
- Nouvelle voix : `assets/voix-reponse-pardon-v2.mp3` (6 min 05 s ; reçue sous le nom « voix-off-laverie-automatique-01-charon_28.mp3 »). Elle remplace complètement l'ancienne (supprimée).
- Accélération 1,1x : `ffmpeg -i assets/voix-reponse-pardon-v2.mp3 -af atempo=1.1 voix-v2.wav` (même fréquence d'échantillonnage 24 kHz, pas d'asetrate). Contrôle : 365,33 s → 332,07 s (×1,100) ; hauteur médiane 108,1 Hz → 108,8 Hz (identique à la précision de mesure près : aucun effet « voix aiguë »).
- Transcription de l'audio ACCÉLÉRÉ (faster-whisper medium, mots horodatés), texte corrigé dans `texte-ecran.txt`, alignement forcé mot à mot (wav2vec2) → `mots-voix.json`.
- Nouveautés : les trois questions, « La croix : la réponse à la désobéissance d'Adam et Ève », les deux colonnes Adam / Christ après Romains 5:19, « Nous n'avons rien fait pour pécher », « Nés de nouveau en Jésus-Christ, nous sommes justifiés » ; carte de fin de 8 s selon les règles « Vidéos courtes » de `PREDICATIONS.md`.
- Reconstruire :
  ```
  python3 predications-studio/outils/reponse_construire.py predications/05-pardon-apres-la-croix/voix-v2.wav predications/05-pardon-apres-la-croix/texte-ecran.txt predications/05-pardon-apres-la-croix/mots-voix.json predications-studio/src/reponse/data.json
  cd predications-studio
  python3 outils/reponse_mixer.py ../predications/05-pardon-apres-la-croix/voix-v2.wav src/reponse/data.json out/rp2-mix.wav
  npx remotion render src/index.ts reponse-pardon-apres-la-croix out/rp2-video.mp4 --muted --codec=h264 --x264-preset=veryfast --crf=18 --pixel-format=yuv420p
  ffmpeg -i out/rp2-video.mp4 -i out/rp2-mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart ../predications/05-pardon-apres-la-croix/reponse-pardon-v2.mp4
  ```
- Musique : `sons/musique.mp3` (piano), environ −24 dB sous la voix.

## Version 1 (ancienne voix) : `reponse-pardon-apres-la-croix.mp4` (conservée pour mémoire)
