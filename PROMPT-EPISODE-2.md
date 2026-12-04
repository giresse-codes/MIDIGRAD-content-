# Prompt Claude Code — « Le pardon divin », épisode 2 : LE SANG DES SACRIFICES

À coller dans Claude Code : « Récupère le dépôt giresse-codes/midigrad-content-, branche `serie-pardon-divin-episode-2`. Lis STYLE.md, texte-voixoff.txt, PROMPT-EPISODE-1.md (v3, pour la méthode et les outils) et PROMPT-EPISODE-2.md en entier, puis exécute PROMPT-EPISODE-2.md. »

En cas de contradiction, PROMPT-EPISODE-2.md l'emporte sur PROMPT-EPISODE-1.md.

```
VIDÉO « Le pardon divin » — ÉPISODE 2 : LE SANG DES SACRIFICES.
Narrateur : l'Apôtre Paris Talla. Même style, même qualité et mêmes outils que l'épisode 1 v3 (outils/episode1/ : à copier dans outils/episode2/ et adapter).

== RÈGLE D'OR : ON NE PEUT PLUS RIEN RÉGÉNÉRER ==
Le temps manque. Aucun clip et aucune image ne seront refaits. Tu travailles UNIQUEMENT avec ce qui est livré, et c'est à toi de rattraper toutes les erreurs de Gemini et de Veo avec tes outils. Donne-toi à fond : chaque plan doit être propre, vivant et juste. Ne demande pas de nouveaux fichiers ; trouve une solution, applique-la, et note-la dans le rapport.
PRIORITÉ AUX CLIPS VIDÉO. Si un clip Veo a une erreur, corrige-la D'ABORD dans le clip (fenêtre, ralenti, recadrage, flou, inpainting, correction de couleur). L'image du plan, animée, n'est utilisée QUE si l'erreur est trop grande pour être corrigée, ou si le plan n'existe qu'en image (plans d'Isaac refusés par Veo). Les images sont un secours, jamais un premier choix.

== RÈGLE DE SYNCHRONISATION (problème n° 1 de l'épisode 1) ==
L'image ne doit JAMAIS être en avance ni en retard sur la voix. Tout est calé sur l'horodatage par mot de la voix réelle :
- chaque changement de plan, réaction, geste, titre, carte de verset et bruitage commence SUR son mot-clé (tolérance ±3 images, soit ±0,1 s) ; une transition commence au plus 3 images avant le mot, jamais après ;
- la bouche de l'Apôtre ne bouge que quand la voix parle, et ne reste jamais fermée pendant qu'il parle (±3 images) ;
- les sous-titres apparaissent avec le premier mot et disparaissent après le dernier mot de la phrase ;
- aucun décalage cumulé : vérifie l'audio et la vidéo du fichier final (même durée, aucun retard : contrôle avec ffprobe les start_time des deux pistes, et compare 10 points répartis sur toute la vidéo entre la feuille de montage et le rendu) ;
- livre dans rendu/episode2/controle-synchro.md un tableau de ces 10 points (mot / temps dans la voix / temps où le plan change dans le rendu / écart en images). Un écart > 3 images → corriger et refaire le rendu.

0. RÉCEPTION DES FICHIERS
- Giresse envoie les clips (.mp4), les IMAGES (.png / .jpg) et la voix off en plusieurs messages (20 fichiers max par message). Ne rien commencer avant « TOUT EST ENVOYÉ ». Après chaque message : répondre seulement par la liste des fichiers reçus.
- Clips → clips/ ; images → images/ ; voix → audio/voix-ep2.wav (ou .mp3) ; sons → sons/.
- Les fichiers arrivent sous des noms génériques : identifie chacun À L'IMAGE (planche contact), fais la correspondance avec la liste des plans (section 3), renomme (E2-01.mp4, E2-26.png…). Une image et un clip du même plan gardent le même numéro (E2-23.png + E2-23.mp4).
- Fichier > 95 Mo : recompresser (H.264 CRF 20, même résolution). Commit puis : git -c push.negotiate=true push
- Logos : logos/logo-midigrad-detoure.png (MIDIGRAD, nouveau logo rond détouré) ; logos/logo-genesis-studio-blanc.png (Genesis Studio). Banque de parole de l'Apôtre déjà présente : clips/02-parle-a.mp4, 02-parle-b.mp4, 02-silence.mp4 (de l'épisode 1).

1. INVENTAIRE ET CORRESPONDANCE (rapide)
Tableau : plan / fichier reçu (clip, image, les deux) / durée / résolution / défauts vus. Montre la planche contact avec les numéros. N'attends pas d'OK sauf si la VOIX manque (dans ce cas, arrête-toi et dis-le).

2. CONTRÔLE ET SAUVETAGE DE CHAQUE PLAN
Extraire 1 image par seconde de chaque clip + détection automatique des sauts d'image (différence entre images), et tout regarder.
Références de personnages (cohérence obligatoire, à vérifier sur chaque plan) :
- Apôtre Paris Talla : crâne rasé, fines lunettes, petite moustache et barbiche, peau brun foncé, costume noir à col châle, chemise orange.
- Caïn : jeune homme africain ~25 ans, cheveux courts crépus, barbe naissante, visage fermé, tunique de lin brune, ceinture de corde.
- Abel : jeune homme africain ~22 ans, visage doux, tunique claire en peau de mouton, bâton de berger.
- Noé : homme africain âgé, barbe blanche courte, cheveux blancs crépus, tunique beige, manteau brun.
- Abraham : homme africain âgé, barbe grise fournie, turban clair, robe bleu foncé, manteau rayé, bâton.
- Isaac : garçon africain, cheveux courts crépus, tunique claire et ceinture.
- Famille israélite : père, mère, deux enfants africains, tuniques beige et brunes, foulards.
- Adam et Ève (flash-back E2-02) : comme l'épisode 1 (peau brun foncé, habits de peau).
Tout le monde a la peau brun foncé : un personnage à la peau claire, aux cheveux longs et lisses ou au visage qui change = défaut à corriger.

BOÎTE À OUTILS DE SAUVETAGE (utilise-la à fond, dans cet ordre de préférence) :
a) Fenêtre : ne garder que la partie propre du clip (ex. 0–6,5 s), et la ralentir si besoin (minimum ×0,45), jamais figer.
b) Recadrage / zoom (jusqu'à ×1,6, avec netteté) pour sortir du cadre un défaut (main déformée, personnage raté, objet anachronique, texte, filigrane).
c) Masquage local : flou, assombrissement en vignette, ou inpainting OpenCV (cv2.inpaint) pour effacer un petit défaut ; lumière dorée ou poussière par-dessus pour le cacher.
d) Étalonnage : rapprocher la peau, la lumière et les couleurs des plans voisins (équilibrage d'histogramme dans des masques de peau si un visage est trop clair).
e) Remplacer par l'IMAGE du même plan (images/) animée : zoom lent 1,00 → 1,10, panoramique, parallaxe 2,5D (sépare premier plan et fond avec cv2.grabCut ou un masque de luminance/couleur, déplace-les à des vitesses différentes), particules de poussière et de lumière, léger vent (ondulation douce par cv2.remap sur le ciel ou l'herbe), respiration de lumière. Le spectateur ne doit pas voir la différence avec un clip Veo.
f) Réutiliser un autre plan de la même scène (autre fenêtre, plan miroir horizontal seulement s'il n'y a aucun texte ni détail asymétrique important, plan inversé dans le temps pour fumée, vent, eau).
g) En dernier recours : la carte de verset ou le texte du moment sur un plan voisin flouté, avec un mouvement lent.
Chaque décision est notée dans rendu/episode2/rapport-sauvetage.md (plan / défaut / solution / fenêtre utilisée).

Règles déjà connues pour cet épisode :
- Veo a refusé tous les plans où Isaac (enfant) est en danger ou proche de l'autel : ces plans sont livrés en IMAGES (E2-23, E2-26, parfois E2-28, E2-30b). Anime-les avec la méthode e). Sur E2-26 : zoom très lent vers le visage d'Abraham ; sur « Il lève la main », le ciel s'assombrit doucement ; sur « l'ange de l'Éternel l'appelle », un rayon doré jaillit d'en haut à droite. Alterne E2-26 (image) et E2-26b (clip d'Abraham seul, main levée).
- E2-29 (le bélier) : une première version avait un mauvais décor (prairie verte avec troupeau). Utilise UNIQUEMENT la version au sommet aride, bélier seul, cornes prises dans le buisson. Si seule la mauvaise existe : recadre serré sur le bélier et le buisson, étalonnage chaud et sec pour masquer le vert, sinon utilise l'image.
- E2-30 est coupé : E2-30a (le bélier sur l'autel, fumée) puis E2-30b (le vieil homme et le garçon en prière, de dos). E2-30c = Abraham seul, main sur le cœur, au coucher du soleil (s'il est livré).
- Plans d'Abraham supplémentaires possibles (sans Isaac) : Abraham à l'aube devant sa tente, traces de pas dans le sable, la montagne au lever du soleil, la lumière de l'ange, Abraham qui lève les yeux en gros plan. Identifie-les à l'image et utilise-les pour donner du mouvement entre les images fixes.
- Sang : jamais de sang réaliste visible sur un animal (masque automatique sur le rouge + flou fort désaturé). La porte marquée de rouge (E2-34, E2-36, E2-37b) reste visible : c'est le signe, sans aspect sanglant (rouge un peu désaturé, pas de coulures).
- Violence : le meurtre d'Abel n'est jamais montré (E2-11 = le champ vide). E2-12 (la ville violente) seulement de loin. Aucune mort en Égypte (E2-36 = l'ombre qui passe).
- Son d'origine de Veo : toujours coupé.

3. TRANSCRIPTION ET FEUILLE DE MONTAGE
- Transcrire la voix (faster-whisper large-v3, français, horodatage par mot), aligner sur texte-voixoff.txt. C'est la VOIX qui compte : signale toute différence. Sous-titres = ce qui est dit, avec l'orthographe et la ponctuation du texte. Cartes de versets = Louis Segond 1910, mot pour mot comme dans le texte.
- Chaque plan, titre, carte et bruitage tombe SUR son mot (±3 images). Feuille : rendu/episode2/feuille-de-montage.md (temps / phrase / plan / effet / son).

ORDRE DES PLANS (mot-clé déclencheur entre guillemets) :
OUV — Ouverture MIDIGRAD (5 s) : logo-midigrad-detoure.png révélé en lumière dorée (son logo-reveal), « EUD — CONSISTOIRE MIDIGRAD », « présente ».
ACC — Accroche (5 s, sans voix) : E2-34 (la porte marquée), E2-29 (le bélier), E2-17 (l'arche dans la tempête), E2-07 (fumée vers la lumière). Texte « POURQUOI FALLAIT-IL DU SANG ? » puis « LE PARDON DIVIN · ÉPISODE 2 ».
INTRO — E2-01 (l'Apôtre dans la rue) sur « Bonjour, bien-aimés ! … deuxième épisode » ; E2-A1 en alternance si besoin ; E2-02 (flash-back sépia, cadre « souvenir ») sur « La dernière fois… habits de peau. Un animal a dû mourir. » ; E2-03 (l'Apôtre au pupitre) sur « Aujourd'hui, une question : pourquoi fallait-il du sang ? … Allons-y ensemble. » Titre « LE SANG DES SACRIFICES ».
HÉBREUX 9:22 — E2-A2 (il ouvre la Bible) sur « Pourquoi a-t-il fallu du sang ? » ; carte HÉBREUX 9:22 ; « premier acte de pardon en Adam » → E2-02 sépia ; carte GENÈSE 3:21 sur E2-02 flouté ; « Seulement, ils n'ont pas compris » → l'Apôtre en grand.
CAÏN ET ABEL (titre CAÏN ET ABEL) — « deux fils » E2-04 puis E2-05 ; « Abel fut berger » E2-04 ; « Caïn fut laboureur » E2-05 ; « chacun apporte une offrande » E2-06 ; « Caïn apporte des fruits » E2-06 recadré sur Caïn ; « Abel apporte les premiers-nés » E2-06 recadré sur Abel ; « regard favorable sur Abel » E2-07 ; « il ne porta pas un regard favorable sur Caïn » E2-08 ; « Pourquoi ? » E2-A3 ; carte HÉBREUX 11:4 sur E2-07 flouté ; « avec le sang d'un agneau » E2-06 (Abel) ; « Caïn s'est irrité. La jalousie » E2-09 ; « il s'est levé contre son frère » E2-10 ; « Le premier meurtre de l'histoire » E2-11.
  Explication : « Abel offrit ce qui plaisait le plus à Dieu » E2-07 ; carte HÉBREUX 11:4 (« C'est par elle qu'il fut déclaré juste, Dieu approuvant ses offrandes ») ; « le modèle que Dieu avait manifesté à leurs parents en tuant l'animal » E2-02 sépia ; carte GENÈSE 4:4 sur E2-04 flouté ; « Caïn a offert tout ce qui était beau » E2-05 ; carte GENÈSE 3:17 ; carte GENÈSE 4:3 sur E2-08 flouté ; « il a offert à Dieu le sang, qui symbolise une vie » E2-07 ; carte LÉVITIQUE 17:11 ; « le péché… grandit maintenant jusqu'à la mort » E2-11 puis l'Apôtre en grand.
NOÉ (titre NOÉ ET L'ARCHE) — « la terre se remplit de violence » E2-12 ; carte GENÈSE 6:5 sur E2-12 flouté ; « Noé » E2-13 ; « construire une arche » E2-13 ; « les autres se moquent » E2-14 ; « les animaux entrent, deux par deux » E2-15 ; « La porte se ferme » E2-16 (secousse sur l'impact) ; « la pluie tombe, quarante jours » E2-17 ; « Quand les eaux se retirent » E2-18 ; carte GENÈSE 8:20 sur E2-19 flouté ; « Avant de bâtir sa maison, il bâtit un autel » E2-19 ; « l'arc-en-ciel dans la nuée » E2-20.
ABRAHAM (titre ABRAHAM ET ISAAC) — « Dieu appelle un homme : Abraham » E2-21 ; carte GENÈSE 22:2 sur E2-21 flouté ; « se lève de bon matin » E2-22 (+ Abraham à l'aube) ; « Ils marchent trois jours » E2-23 (image animée) + traces de pas + montagne ; « Isaac porte le bois » E2-23 ; « il pose une question » E2-24 ; « Voici le feu et le bois » (carte courte GENÈSE 22:7 possible) ; « Abraham répond » E2-25 ; « Arrivé en haut » E2-26 (image) ; « Il lève la main » E2-26b ; « l'ange de l'Éternel l'appelle » E2-27 (rayon doré) ; « N'avance pas ta main » E2-27 puis E2-28 ; « Abraham lève les yeux » gros plan d'Abraham (s'il existe) ; « un bélier retenu par les cornes » E2-29 ; « Le bélier meurt à la place d'Isaac » E2-30a ; « Retenez bien ce mot… à la place » E2-A4 / l'Apôtre en grand (titre À LA PLACE) ; « Dieu, ici, cherchait l'obéissance » E2-30c (ou E2-30b) ; carte 1 SAMUEL 15:22 ; « Isaac fut sacrifié au travers de l'agneau » E2-30a ; carte GENÈSE 22:13 ; « dans le cœur de son père » E2-28 ; carte GENÈSE 22:12 ; carte HÉBREUX 11:17 sur E2-30b flouté.
ÉGYPTE (titre LA NUIT DE LA PÂQUE) — « esclaves en Égypte » E2-31 ; « Le pharaon refuse » E2-32 ; « une dernière plaie » E2-32 fin ; « un agneau sans défaut » E2-33 ; « mettre de son sang sur les deux poteaux » E2-34 ; « Ils mangent le repas debout » E2-35 ; « la mort passe sur l'Égypte » E2-36 ; carte EXODE 12:13 sur E2-36 flouté ; « C'était le sang sur la porte » E2-34 (gros plan sur la porte) ; « le peuple sort d'Égypte, libre » E2-37 ; « Attendons un peu… Qu'est-ce que j'ai dit ? » E2-A4 / l'Apôtre en grand ; « l'obéissance, la foi et la croyance » E2-37b ; « le pardon éternel de nos péchés par Jésus-Christ » E2-37c.
CONCLUSION — « qu'avons-nous vu aujourd'hui ? » E2-A3 ; E2-38 : zoom sur chaque panneau sur son nom (« Abel et son agneau », « Noé et son autel », « Abraham et le bélier », « L'Égypte et le sang ») puis la lumière qui monte sur « une vie est donnée » ; carte HÉBREUX 9:22 (solennelle, plus longue) sur E2-39 flouté ; « devaient être recommencés » E2-38 flouté ; « Dieu se pourvoirait lui-même de l'agneau » E2-39 (titre L'AGNEAU DE DIEU).
FIN — « Dans le prochain épisode… Moïse… le désert » l'Apôtre en grand ; CARTE CONTACTS sur « Si vous avez des questions » (« POUR PRIER AVEC NOUS OU POSER VOS QUESTIONS », « Pasteur Yannick · Pasteur Emmanuel », « WhatsApp : +237 6 71 30 80 90 », « Appel : +237 678 847 999 », chaque numéro apparaît quand la voix le lit et reste jusqu'à la fin de la lecture) ; « Merci d'avoir regardé… infiniment bénis » E2-A5 ; « À SUIVRE : ÉPISODE 3 — LE DÉSERT ET LE TABERNACLE » (3 s) ; FERMETURE MIDIGRAD (5 s) : logo-midigrad-detoure.png + « EUD — CONSISTOIRE MIDIGRAD », et en bas, petit et sobre : logo-genesis-studio-blanc.png (opacité 70 %) + « PRODUIT PAR GENESIS STUDIO » ; fondu au noir.
RÈGLE LOGOS : MIDIGRAD au début ET à la fin (épisodes) ; Genesis Studio UNIQUEMENT sur la fermeture, aucun filigrane ailleurs.

4. FORMATS (clips horizontaux : jamais recadrés en vertical)
a) TikTok 1080×1920 : clip centré pleine largeur (1080×608), bandes haut/bas = même image agrandie, floue, assombrie (-35 %), fin trait doré. Haut : « ÉPISODE 2 · LE SANG DES SACRIFICES » + sous-titres (2 lignes). Bas : médaillon de l'Apôtre 460 px.
b) YouTube 1920×1080 : plein écran, sous-titres en bas, médaillon 380 px en bas à gauche.
c) H.264 CRF 18, yuv420p, 30 fps, AAC 192 kb/s, +faststart.

5. L'APÔTRE QUI PARLE
- Clips de l'épisode 2 où il parle : E2-01, E2-03, E2-A1 à E2-A5 (son coupé). Utilise-les en grand sur leurs moments, uniquement sur des passages où la voix parle (bouche qui bouge = voix qui parle).
- Partout ailleurs : médaillon avec la banque de l'épisode 1 (02-parle-a/b/c, 02-silence) pilotée par détection d'activité vocale (pause > 0,35 s → 02-silence ; fondus de 3 images ; ±3 images). Médaillon masqué pendant les cartes de versets et quand l'Apôtre est en grand.
- L'Apôtre doit être actif tout le temps : quand il est en grand, alterner les cadrages (large / moyen / serré) toutes les ~3,5 s.

6. RYTHME, ANIMATION, ÉTALONNAGE
- Plans de 2 à 4 s, jamais d'image figée (images fixes toujours animées). Mouvement de caméra sur chaque plan, sens qui change d'un plan à l'autre. Transitions variées (fondu, fondu lumineux pour les moments divins, raccord dans le mouvement), qui commencent 3 images avant le mot.
- Étalonnage par scène : Caïn et Abel = matin doré puis crépuscule rouge ; Noé = ciel sombre et bleu-gris pendant le déluge, puis lumière claire et arc-en-ciel ; Abraham = désert chaud et doré ; Égypte = jour poussiéreux, nuit bleue avec portes dorées ; conclusion = lumière dorée douce.
- Particules : poussière dorée (désert, autels), pluie et éclairs (déluge), fumée qui monte (autels).
- Cartes de versets : parchemin, référence en haut, 4 à 6 s, sur le plan flouté, avec un lent zoom.

7. SON
- Une seule voix (audio/voix-ep2), du début à la fin, non modifiée. Vérifier qu'elle est homogène (volume, timbre) et le signaler.
- Bruitages (sons/, ceux de l'épisode 1 + nouveaux s'ils sont envoyés : moutons, labour, marteau-bois, rires-foule, porte-lourde, pluie-forte, colombe, ane, belier, foule-joie). Un son manquant : NE PAS LE FABRIQUER ; utiliser le plus proche de la banque (ex. pluie au lieu de pluie-forte, foule au lieu de rires-foule, agneau pour les moutons et le bélier, tonnerre pour la porte) et le noter.
- Musique douce (sons/musique.mp3, soft piano) en boucle ; ambiances -32 à -28 LUFS, bruits ponctuels -27 à -20, musique -26, toujours sous la voix ; sidechaincompress sous la voix. Final -14 LUFS, crête -1 dBTP.

8. SORTIES
- rendu/episode2/episode2-tiktok.mp4 (1080×1920) et episode2-youtube.mp4 (1920×1080).
- episode2.srt, chapitres.txt (Introduction ; Pourquoi le sang ? ; Caïn et Abel ; Noé et l'arche ; Abraham et Isaac ; La nuit de la Pâque ; Conclusion), rapport-sauvetage.md, feuille-de-montage.md.
- 3 extraits TikTok de 45 à 60 s (Caïn et Abel ; Abraham et le bélier ; la nuit de la Pâque), avec l'ouverture MIDIGRAD courte (2 s) au début et « ÉPISODE COMPLET SUR NOTRE PAGE » à la fin.
- Légende : rendu/episode2/legende.txt (texte en bas de ce fichier).
- GitHub refuse les fichiers > 100 Mo : ne pas pousser les vidéos trop lourdes, les livrer directement.

9. DÉROULÉ (URGENT, NON-STOP)
Ordre d'envoi de Giresse : la voix d'abord, puis toutes les images, puis toutes les vidéos. Après chaque envoi, réponds seulement par la liste des fichiers reçus. Quand il écrit « OK, LANCE LE RENDU », travaille SANS T'ARRÊTER jusqu'au rendu final : inventaire → contrôle et sauvetage → feuille de montage → extrait de 30 s (envoie-le pour qu'il le regarde, mais N'ATTENDS PAS sa réponse, continue directement) → rendu complet → contrôle de synchronisation → revue finale → livraison. Ne t'arrête que si la voix manque.

10. REVUE FINALE OBLIGATOIRE (avant livraison)
Revoir tout le rendu (une image toutes les 2 s + chaque raccord) et remplir avec oui/non et la preuve (horodatage) :
[ ] Ouverture MIDIGRAD (nouveau logo) et fermeture MIDIGRAD + « PRODUIT PAR GENESIS STUDIO »
[ ] Aucun logo Genesis Studio ailleurs
[ ] L'Apôtre parle : bouche synchronisée avec la voix, actif tout le temps
[ ] Synchronisation parfaite : chaque plan tombe sur son mot (±3 images), ni image en avance ni voix en avance (controle-synchro.md rempli)
[ ] Clips vidéo utilisés en priorité ; images animées seulement en secours (liste dans rapport-sauvetage.md)
[ ] Personnages cohérents d'un plan à l'autre (peau brun foncé, mêmes visages, mêmes vêtements)
[ ] Aucune erreur de génération visible (mains, visages, objets, décor, texte, filigrane)
[ ] Bon bélier (sommet aride, seul, cornes dans le buisson)
[ ] Aucun enfant en danger montré de façon choquante ; meurtre d'Abel non montré ; aucune mort en Égypte
[ ] Sang animal flouté ; portes marquées visibles sans aspect sanglant
[ ] Images fixes toutes animées, aucune image figée plus de 4 s
[ ] Cartes de versets exactes (Louis Segond 1910) et sous-titres sans faute
[ ] Carte contacts avec les bons numéros (+237 6 71 30 80 90 et +237 678 847 999)
[ ] Voix identique du début à la fin, -14 LUFS, crête -1 dBTP
Une case « non » → corriger et refaire la revue avant de livrer. Puis commit, push, et envoie les vidéos.
```

## Légende (legende.txt)

« Je verrai le sang, et je passerai par-dessus vous. » (Exode 12:13) 🩸🚪 Pourquoi fallait-il du sang ? Abel, Noé, Abraham et la nuit de la Pâque : l'Apôtre Paris Talla nous montre comment chaque sacrifice annonçait l'Agneau de Dieu. Épisode 2 de « Le pardon divin ». 🙏

#LePardonDivin #MIDIGRAD #EUD #ApôtreParisTalla #Pâque #Exode12 #Hébreux922 #Abraham #Noé #CaïnEtAbel #Sacrifice #Bible #Foi #Douala #Cameroun
