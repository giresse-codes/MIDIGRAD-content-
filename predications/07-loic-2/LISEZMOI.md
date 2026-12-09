# Réponse de l'apôtre Paris Talla à Loïc — 2/3 : « Que penser de ceux qui te prophétisent ? »

- Vidéo : `reponse-loic-2.mp4` (1080x1920, 30 i/s, H.264 veryfast, AAC).
- Voix : `assets/reponse-loic-2.mp3`, accélérée à 1,1x par `atempo=1.1` seul, 24 kHz conservés (fichier reçu : charon_34.mp3 ; 401,83 s → 365,30 s ; hauteur 105,3 → 104,6 Hz) ; 2 s de silence ajoutées au début pour l'accroche → `voix.wav`.
- Transcription de l'audio final (faster-whisper medium, passages manqués retranscrits par petites fenêtres), texte corrigé dans `texte-ecran.txt`, alignement forcé mot à mot (wav2vec2) par `reponse_construire.py`.
- Musique : `sons/musique.mp3` (piano), environ −24 dB sous la voix.
- Composition : `predications-studio/src/loic/Video2.tsx` (moteur commun `src/loic/Video.tsx`, thèmes dans `src/loic/theme.tsx`).
- Reconstruire :
  ```
  cd predications-studio
  python3 outils/reponse_construire.py ../predications/07-loic-2/voix.wav ../predications/07-loic-2/texte-ecran.txt ../predications/07-loic-2/mots-voix.json src/loic/data2.json
  python3 outils/loic_mixer.py ../predications/07-loic-2/voix.wav src/loic/data2.json out/mix2.wav prochain
  npx remotion render src/index.ts reponse-loic-2 out/loic2.mp4 --muted --codec=h264 --x264-preset=veryfast --crf=18 --pixel-format=yuv420p
  ffmpeg -i out/loic2.mp4 -i out/mix2.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart ../predications/07-loic-2/reponse-loic-2.mp4
  ```
- `planche.png` : planche des captures vérifiées.
