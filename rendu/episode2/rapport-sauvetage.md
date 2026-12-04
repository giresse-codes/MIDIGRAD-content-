# Rapport de sauvetage — épisode 2 « Le sang des sacrifices »

Règle appliquée : **rien n'a été régénéré**. On corrige d'abord dans le clip Veo (fenêtre, ralenti ≥ ×0,45, recadrage ≤ ×1,6, masque, étalonnage) ; l'image du plan, animée, ne sert qu'en secours ou pour les plans qui n'existent qu'en image.
Outils : `outils/episode2/` (qc.py = planches 1 image/s + détection des sauts ; mouth.py = activité de la bouche de l'Apôtre ; fxlib.py = correction de peau ; render.py = moteur de rendu).

## Consigne de Giresse, prioritaire sur le prompt

**« Ne floute pas le sang. »** Aucun floutage du sang, nulle part : l'effet de floutage de l'épisode 1 a été retiré du moteur de rendu. Les portes marquées (E2-34, E2-37b) gardent leur rouge, légèrement désaturé (−25 % de saturation sur les rouges vifs, aucun flou) pour rester un signe sans aspect sanglant. Aucun animal blessé n'est montré : le bélier sur l'autel (E2-30a) est intact, dans la fumée.

## Identification des fichiers reçus

Tous les fichiers reçus sous un nom générique ont été identifiés à l'image puis renommés selon la liste des plans : clips dans `clips/E2-xx.mp4`, images dans `images/E2-xx.jpg` (même numéro pour l'image et le clip d'un plan). Doublons écartés : `clips/rejetes/E2-19-doublon.mp4` et `images/rejetes/E2-08-doublon.jpg`.
Plans ajoutés à la liste : E2-22b (Abraham à l'aube devant sa tente, gros plan), E2-37b (porte marquée à l'aube, drap qui flotte), E2-37c (la croix dans la lumière), E2-A2b (pupitre bleu : lecture puis parole), E2-27b (image : l'ange et Abraham), E2-30a et E2-30b.
Plan non livré : **E2-A5** → remplacé par la fin de E2-01 (l'Apôtre devant l'église, main sur le cœur, 6–8,4 s) sur « Merci d'avoir regardé… infiniment bénis ».

## Décisions plan par plan

| Plan | Défaut vu | Solution | Fenêtre / source utilisée |
|---|---|---|---|
| E2-01 | — (salut de la main) | Apôtre en grand pour l'ouverture et la fermeture (bouche qui bouge seulement quand la voix parle) | parole 1–6 s ; silence 0–0,8 s et 8,5–10 s ; main sur le cœur 6–8,4 s |
| E2-02 | — | Flash-back : sépia + cadre « souvenir » (filet doré, mention SOUVENIR · ÉPISODE 1) | 0–10 s |
| E2-03, E2-A1, E2-A2, E2-A2b, E2-A3, E2-A4 | Lecture de la Bible bouche fermée au début de E2-A2, E2-A2b, E2-A4 | Fenêtres « bouche qui bouge » réservées aux moments où la voix parle ; fenêtres « bouche fermée » réservées aux pauses > 0,35 s ; décor constant dans un même passage (pupitre bleu, pupitre aux vitraux, nef, extérieur) | voir `build.py`, table DECOR |
| E2-04 | — | Clip tel quel, étalonnage matin doré | 0–10 s |
| E2-05 | Saut de cadrage et charrue déformée à 5,46 s | Fenêtre | 0–5,4 s |
| E2-06 | — | Plan large, puis recadré sur Caïn et sur Abel (×1,6) | 0–10 s |
| E2-07 | — | Clip tel quel, lumière dorée | 0–10 s |
| E2-08 | Le personnage porte le costume clair d'Abel ; un agneau apparaît sur l'autel de Caïn vers 4,5 s | Fenêtre courte recadrée sur l'autel et la fumée rabattue (personnage hors cadre), puis l'IMAGE E2-08 (Caïn en tunique brune) pour la carte Gn 4:3 | clip 0,5–3,8 s, cadre [420,60,860,484] ; image animée |
| E2-09, E2-10, E2-11 | — | Étalonnage crépuscule rouge ; E2-11 = le champ vide, le meurtre n'est jamais montré | 0–10 s |
| E2-12 | — | Ville violente vue de loin seulement, ciel sombre | 0–10 s |
| E2-13 | — | Clip tel quel | 0–10 s |
| E2-14 | Les moqueurs ont la peau trop claire ; Noé n'apparaît qu'ensuite | Deux fenêtres : les moqueurs avec correction de la peau (masque de peau, assombrissement brun foncé), puis Noé qui construit | 0–3,2 s (peau corrigée) ; 4,5–10 s |
| E2-15 | Un deuxième Noé apparaît après 5,2 s ; peaux claires | Fenêtre + correction de la peau | 0–5,2 s |
| E2-16 | Éclairs qui sautent à 7,58 et 8,21 s | Fenêtre ; secousse de l'image et tonnerre (à la place de « porte-lourde », absent de la banque) sur l'impact de la porte | 5,0–8,5 s |
| E2-17 | — | Pluie et éclairs ajoutés, étalonnage bleu-gris | 0–10 s |
| E2-18, E2-19, E2-20 | — | Lumière claire ; fumée qui monte sur l'autel de Noé ; arc-en-ciel | 0–10 s |
| E2-21, E2-22, E2-22b, E2-24 | — | Clips tels quels, désert chaud et doré | 0–10 s |
| E2-23 | Plan refusé par Veo (Isaac porte le bois) | IMAGE animée : zoom lent, pseudo-parallaxe 2,5D (le premier plan glisse plus que le fond), poussière dorée, respiration de la lumière | image |
| E2-25 | Image seulement | IMAGE animée (Abraham ému) | image |
| E2-26 | Plan refusé par Veo (Isaac sur l'autel) | IMAGE animée : zoom très lent vers Abraham, parallaxe légère ; alternance avec le clip E2-26b | image |
| E2-26b | Main fantôme vers 3–4 s | Deux fenêtres : main levée (le ciel s'assombrit doucement sur « Il lève la main ») ; Abraham dans la lumière de l'ange + rayon doré venu d'en haut à droite sur « l'ange de l'Éternel l'appelle » ; la fin (main sur le cœur, coucher du soleil) sert de E2-30c | 0–2,9 s ; 4,3–10 s ; 6,5–10 s |
| E2-27 | Décor rocheux avec de l'eau au début ; l'ange a la peau claire | Fenêtre après le décor parasite ; étalonnage doré très lumineux (« ange ») pour qu'il se lise comme une lumière | 2,8–10 s |
| E2-27b, E2-28 | Images seulement | IMAGES animées | image |
| E2-29 | Le clip (E2-29v) a le mauvais décor : prairie verte avec troupeau | **Clip rejeté.** Seule l'image du bon bélier (sommet aride, bélier seul, cornes dans le buisson) est utilisée, animée | image |
| E2-30a | Image seulement | IMAGE animée + fumée qui monte + poussière dorée | image |
| E2-30b | — | Clip (prière de dos) | 0–10 s |
| E2-31 | Fouet levé vers 4,2–5,5 s | Deux fenêtres qui évitent le fouet | 0–4,2 s ; 5,5–10 s |
| E2-32 | Clip : Pharaon en rendu 3D et peau claire, trop éloigné du style ; le filtre « dessin » ne suffisait pas | **Clip écarté** ; IMAGE E2-32 animée (plan large, puis plan serré avec éclairs sur « une dernière plaie ») | image |
| E2-33 | — | Clip tel quel | 0–10 s |
| E2-34 | — | Clip ; rouge de la porte légèrement désaturé (pas de flou) ; gros plan sur la porte (recadrage ×1,6) pour « C'était le sang sur la porte » | 0–10 s |
| E2-35 | Peaux un peu claires | Correction de la peau (masque de peau) | 0–10 s |
| E2-36 | Image seulement | IMAGE animée, nuit bleue, ombre douce qui traverse la rue (la mort passe, rien n'est montré) | image |
| E2-37, E2-37b, E2-37c | — | Clips tels quels, lumière dorée | 0–10 s |
| E2-38 | Explosion dorée vers 7,2 s | Triptyque : le panneau nommé reste éclairé, les autres s'assombrissent (recadrage ≤ ×1,6) ; l'explosion dorée sert de « lumière qui monte » sur « une vie est donnée » ; version floutée pour « devaient être recommencés » | 0–7 s ; 5,6–9,6 s |
| E2-39 | — | Clip tel quel | 0–10 s |

## Images animées utilisées (secours ou plans livrés seulement en image)

E2-08 (image, pour avoir Caïn en brun), E2-23, E2-25, E2-26, E2-27b, E2-28, E2-29, E2-30a, E2-32, E2-36.
Animation : zoom et panoramique lents, sens qui change d'un plan à l'autre, pseudo-parallaxe 2,5D, poussière ou lumière, respiration de la lumière. Aucune image figée.

## Son

- Son d'origine des clips Veo : coupé partout.
- Voix : une seule, `audio/voix-ep2.mp3`, non modifiée (gain linéaire seulement). Volume homogène du début à la fin (−17,7 à −17,8 dB RMS par tranche) ; timbre légèrement plus clair dans le dernier quart (lecture des numéros), sans rupture audible.
- Sons absents de la banque, remplacés par le plus proche (rien n'a été fabriqué) : moutons et bélier → `agneau` ; labour → `travail-terre` ; marteau-bois → `travail-terre` ; rires-foule et foule-joie → `foule` ; porte-lourde → `tonnerre` ; pluie-forte → `pluie` ; colombe → `ailes` ; âne → aucun son (rien d'approchant).

## Différences entre la voix et le texte (c'est la voix qui compte)

- « Voici le feu et le bois » est dit **deux fois** dans la voix : les sous-titres le montrent deux fois.
- « Le sacrifice, ce n'est pas l'acte » → la voix dit « Le sacrifice n'est pas l'acte ».
- « Ils marchent trois jours » : identique à l'oreille (Whisper écrit « Il marche »), on garde le texte.
- « Les numéros s'affichent » : identique à l'oreille, on garde le texte.
- « Amen » détecté par Whisper à la fin : absent de la voix (invention de la transcription), ignoré.
- Les autres écarts relevés par l'alignement sont des graphies (chiffres, « hôtel/autel », « Hébreu/Hébreux ») : les sous-titres gardent l'orthographe du texte.
