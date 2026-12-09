# Réponse de l'apôtre Paris Talla à Loïc — 1/3 : « Dieu se révèle-t-il encore à l'homme ? »

- Vidéo : `reponse-loic-1.mp4` (1080x1920, 30 i/s, H.264 veryfast, AAC).
- Voix : `assets/reponse-loic-1.mp3`, sans accélération (fichier reçu : charon_33.mp3) ; 2 s de silence ajoutées au début pour l'accroche → `voix.wav`.
- Transcription de l'audio final (faster-whisper medium, passages manqués retranscrits par petites fenêtres), texte corrigé dans `texte-ecran.txt`, alignement forcé mot à mot (wav2vec2) par `reponse_construire.py`.
- Musique : `sons/musique.mp3` (piano), environ −24 dB sous la voix.
- Composition : `predications-studio/src/loic/Video1.tsx` (moteur commun `src/loic/Video.tsx`, thèmes dans `src/loic/theme.tsx`).
- Reconstruire :
  ```
  cd predications-studio
  python3 outils/reponse_construire.py ../predications/06-loic-1/voix.wav ../predications/06-loic-1/texte-ecran.txt ../predications/06-loic-1/mots-voix.json src/loic/data1.json
  python3 outils/loic_mixer.py ../predications/06-loic-1/voix.wav src/loic/data1.json out/mix1.wav prochain
  npx remotion render src/index.ts reponse-loic-1 out/loic1.mp4 --muted --codec=h264 --x264-preset=veryfast --crf=18 --pixel-format=yuv420p
  ffmpeg -i out/loic1.mp4 -i out/mix1.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart ../predications/06-loic-1/reponse-loic-1.mp4
  ```
- `planche.png` : planche des captures vérifiées.
