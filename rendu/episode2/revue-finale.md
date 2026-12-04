# Revue finale — épisode 2 (section 10 de PROMPT-EPISODE-2.md)

Méthode : planches d'une image toutes les 2 s du rendu YouTube (220 images), vérification des raccords et des images témoins du rendu TikTok, ffprobe, mesure EBU R128, `controle_synchro.py` sur les deux fichiers.

| Case | Oui/Non | Preuve |
|---|---|---|
| Ouverture MIDIGRAD (nouveau logo) et fermeture MIDIGRAD + « PRODUIT PAR GENESIS STUDIO » | Oui | 00:00–00:05 logo-midigrad-detoure.png révélé en lumière dorée + « EUD — CONSISTOIRE MIDIGRAD » + « présente » ; 07:15–07:20 logo + EUD + logo Genesis blanc à 70 % + « PRODUIT PAR GENESIS STUDIO », fondu au noir |
| Aucun logo Genesis Studio ailleurs | Oui | Logo Genesis dessiné uniquement par la scène de fermeture (render.py, `logo_close`) ; aucun filigrane |
| L'Apôtre parle : bouche synchronisée avec la voix, actif tout le temps | Oui | controle-synchro.md : 12 639 images comparées, plus long désaccord 1 image, 0 image hors tolérance ; en grand (E2-01, E2-03, E2-A1 à E2-A4, banque ép. 1) ou en médaillon sur tous les autres plans, sauf pendant les cartes de versets |
| Synchronisation parfaite (±3 images), controle-synchro.md rempli | Oui | 10 points sur toute la vidéo : écart max 1 image dans les deux formats ; audio et vidéo : start_time 0,000 s, durées 440,064 / 440,067 s |
| Clips vidéo en priorité ; images animées seulement en secours | Oui | rapport-sauvetage.md : images animées seulement pour E2-08 (Caïn en brun), E2-23, 25, 26, 27b, 28, 29, 30a (livrés seulement en image), E2-32 (clip trop différent) et E2-36 |
| Personnages cohérents (peau brun foncé, mêmes visages, mêmes vêtements) | Oui | Peau corrigée sur E2-14 (moqueurs), E2-15, E2-35 ; E2-08 recadré pour sortir le Caïn au costume d'Abel ; second Noé d'E2-15 coupé ; clip du Pharaon à la peau claire écarté |
| Aucune erreur de génération visible | Oui | Fenêtres qui évitent : saut d'E2-05 (5,46 s), main fantôme d'E2-26b (3–4 s), décor parasite d'E2-27 (< 2,8 s), éclairs qui sautent d'E2-16 (> 8,5 s), agneau qui apparaît d'E2-08 (> 3,8 s), Bible dédoublée d'E2-01 (1,05–1,3 s), main sans bras d'E2-24 (0,5–1 s) ; troisième main d'E2-34 hors cadre ; plus aucun fondu qui superpose deux postures ou deux images (raccords de l'Apôtre refaits, transitions par le sombre) ; contrôle image par image de tous les plans et des 57 raccords de l'Apôtre |
| Bon bélier (sommet aride, seul, cornes dans le buisson) | Oui | 04:06 et 04:41 : image E2-29 ; le clip E2-29v (prairie verte) n'est pas utilisé |
| Aucun enfant en danger montré de façon choquante ; meurtre d'Abel non montré ; aucune mort en Égypte | Oui | E2-26 / E2-27b : Isaac allongé, sans geste violent, dans la lumière ; 01:36 E2-11 champ vide ; 05:25 E2-36 rue vide, ombre qui passe ; fouet d'E2-31 hors fenêtre |
| Sang animal flouté ; portes visibles sans aspect sanglant | **Remplacé par la consigne de Giresse : « Ne floute pas le sang »** | Aucun floutage nulle part. Aucun animal blessé n'est montré (E2-30a : bélier intact dans la fumée). Portes E2-34 / E2-37b visibles, rouge légèrement désaturé, sans flou |
| Images fixes toutes animées, aucune image figée plus de 4 s | Oui | Zoom et panoramique + parallaxe + particules + respiration de la lumière ; plans de 4 s au plus (le plus long fait 3,98 s) |
| Cartes de versets exactes (Louis Segond 1910) et sous-titres sans faute | Oui | 17 cartes, texte copié mot pour mot du texte de la voix off ; sous-titres = mots de la voix avec l'orthographe du texte (doublon « Voici le feu et le bois » réellement dit deux fois) |
| Carte contacts avec les bons numéros | Oui | 06:43 carte ; WhatsApp +237 6 71 30 80 90 affiché à 06:50 (début de la lecture) ; Appel +237 678 847 999 à 06:57 ; les deux restent jusqu'à 07:05 |
| Voix identique du début à la fin, −14 LUFS, crête −1 dBTP | Oui | Une seule voix (voix-ep2.mp3) non modifiée, son de Veo coupé ; mesure du fichier final : −14,2 LUFS intégrés, crête −1,1 dB |

Corrections faites après la revue de Giresse (mains en double au début et sur E2-34) : voir rapport-sauvetage.md, « Corrections après la revue de Giresse ». La vidéo entière a été rendue de nouveau et la synchronisation contrôlée encore une fois.

Corrections faites pendant la première revue : recadrages d'E2-06 ramenés à ×1,6 ; E2-30c répété 4 fois sur « Dieu, ici, cherchait l'obéissance » → l'Apôtre en grand sur « Le sacrifice n'est pas l'acte ». Les parties concernées ont été rendues de nouveau, puis la synchronisation a été contrôlée encore une fois (conforme).
