# Réponse de l'apôtre Paris Talla à Loïc — 3/3 : « Peut-on recevoir le salut de soi-même ? »

- Vidéo : `reponse-loic-3.mp4` (1080x1920, 30 i/s, H.264 veryfast, AAC).
- Voix : `assets/reponse-loic-3.mp3`, accélérée à 1,1x par `atempo=1.1` seul, 24 kHz conservés (fichier reçu : charon_35.mp3 ; 269,47 s → 244,97 s ; hauteur 106,7 → 107,4 Hz) ; 2 s de silence ajoutées au début pour l'accroche → `voix.wav`.
- Transcription de l'audio final (faster-whisper medium, passages manqués retranscrits par petites fenêtres), texte corrigé dans `texte-ecran.txt`, alignement forcé mot à mot (wav2vec2) par `reponse_construire.py`.
- Musique : `sons/musique.mp3` (piano), environ −24 dB sous la voix.
- Composition : `predications-studio/src/loic/Video3.tsx` (moteur commun `src/loic/Video.tsx`, thèmes dans `src/loic/theme.tsx`).
- Reconstruire :
  ```
  cd predications-studio
  python3 outils/reponse_construire.py ../predications/08-loic-3/voix.wav ../predications/08-loic-3/texte-ecran.txt ../predications/08-loic-3/mots-voix.json src/loic/data3.json
  python3 outils/loic_mixer.py ../predications/08-loic-3/voix.wav src/loic/data3.json out/mix3.wav
  npx remotion render src/index.ts reponse-loic-3 out/loic3.mp4 --muted --codec=h264 --x264-preset=veryfast --crf=18 --pixel-format=yuv420p
  ffmpeg -i out/loic3.mp4 -i out/mix3.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart ../predications/08-loic-3/reponse-loic-3.mp4
  ```
- `planche.png` : planche des captures vérifiées.
