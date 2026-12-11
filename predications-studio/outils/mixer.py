"""Mixage d'une prédication courte.
Usage : python3 mixer.py <dossier prédication> <pNN.json> <sortie.wav>
Voix normalisée à -14 LUFS / crête -1 dBTP ; musique douce (piano) à ~9 % avec baisse automatique sous la voix ;
petits sons doux à 20-30 %. Les bruitages sont listés dans BRUITAGES (temps = ancre + décalage)."""
import json, subprocess, sys, re, os
dossier, pjson, sortie = sys.argv[1:4]
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(pjson))) + "/.."
SONS = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../sons"))
d = json.load(open(pjson)); A = d["ancres"]; fin_voix = d["finVoix"]
NOM = os.path.splitext(os.path.basename(pjson))[0]
# pause entre la fin de la voix et la carte MIDIGRAD (doit rester identique à CARTE dans PredicationNN.tsx)
# silences insérés dans la voix (instant dans la voix d'origine, durée) : même liste que --pause de preparer.py
PAUSES = {"p04": [(287.55, 1.0)]}.get(NOM, [])  # p04 : « Personne. » seul à l'écran ~2 s
# (finVoix du json est déjà décalé par les pauses)
CARTE = fin_voix + {"p03": 1.4, "p04": 1.4, "p05": 0.95, "p06": 0.9}.get(NOM, 0.25); DUREE = CARTE + 3 + 1  # carte MIDIGRAD 3 s + 1 s de noir
voix = next(os.path.join(dossier, f) for f in ("voix.wav", "voix.mp3") if os.path.exists(os.path.join(dossier, f)))

# (fichier, instant, durée max, volume linéaire, fondu de sortie) — une liste par prédication (nom du json : p01, p02…)
def bruitages(n):
    if n == "p01":
        return [
            ("coeur", A["serrecoeur"] - 0.1, 2.4, 0.25, 0.8),        # le cœur se serre
            ("magie-lumiere", A["verset1"] + 0.3, 3.0, 0.22, 1.0),   # rayon de lumière (Colossiens)
            ("magie-lumiere", A["regarde"], 3.0, 0.22, 1.0),         # la croix apparaît
            ("magie-lumiere", A["regarder"] + 0.2, 3.0, 0.2, 1.0),   # regarder à Dieu : lumière
            ("magie-lumiere", A["benis"], 2.5, 0.18, 1.0),           # bénédiction finale
            ("logo-reveal", CARTE, 3.0, 0.22, 1.2),                  # carte MIDIGRAD
            # MANQUANTS (voir sons/LISTE.md) : chaine.mp3 (≈ A["serre"]), chaine-brisee.mp3 (≈ A["liberer"])
        ]
    if n == "p02":
        return [
            ("magie-lumiere", A["jesus"], 3.0, 0.2, 1.0),            # la croix se dessine
            ("porte-fermeture", A["porte"] + 0.7, 1.6, 0.22, 0.4),   # la porte se ferme (claquement ≈ fin de l'animation)
            ("magie-lumiere", A["solution"], 3.0, 0.2, 1.0),         # la solution : la croix
            ("magie-lumiere", A["gratuit"] + 0.5, 2.5, 0.18, 1.0),   # gratuitement justifiés : cœur vert
            ("magie-lumiere", A["aboli"], 3.0, 0.2, 1.0),            # aboli par un seul : rayon or
            ("magie-lumiere", A["foi"], 2.5, 0.2, 1.0),              # par la foi : rayon or
            ("logo-reveal", CARTE, 3.0, 0.22, 1.2),                  # carte MIDIGRAD
        ]
    if n == "p03":
        return [
            ("magie-lumiere", 0.3, 3.0, 0.18, 1.0),                   # la Bible ouverte se dessine
            ("souffle", A["tete1"] - 0.4, 1.8, 0.2, 0.8),            # la facture vole vers le président
            ("magie-lumiere", A["scene6"] + 0.4, 3.0, 0.2, 1.0),     # la croix derrière 2 Corinthiens 5:19
            ("souffle", A["tombe1"] - 0.1, 1.6, 0.2, 0.8),           # la facture vole vers la croix
            ("magie-lumiere", A["tombe1"] + 1.2, 2.5, 0.18, 1.0),    # elle s'efface sur la croix
            ("magie-lumiere", A["scene8b"] + 0.3, 3.0, 0.2, 1.0),    # la bonne nouvelle : croix et rayon
            ("magie-lumiere", A["tous"], 2.5, 0.18, 1.0),            # les silhouettes s'illuminent
            ("magie-lumiere", A["agneau"], 2.5, 0.2, 1.0),           # l'Agneau de Dieu
            ("souffle", A["tete2"] - 0.4, 1.8, 0.2, 0.8),            # la facture tombe chez le président
            ("souffle", A["tombe2"] - 0.1, 1.6, 0.2, 0.8),           # ça tombe sur Jésus-Christ
            ("magie-lumiere", A["surabonde"] - 0.2, 3.0, 0.2, 1.0),  # la jauge or monte plus haut
            ("souffle", A["paye"] - 0.1, 1.8, 0.2, 0.8),             # la facture s'envole vers la lumière
            ("magie-lumiere", A["coche"], 2.5, 0.18, 1.0),           # la coche verte revient
            ("magie-lumiere", A["saint"], 3.0, 0.2, 1.2),            # SAINT, JUSTE, PARFAIT
            ("logo-reveal", CARTE, 3.0, 0.22, 1.2),                  # carte MIDIGRAD
            # MANQUANTS (voir sons/LISTE.md) : papier.mp3 (factures qui s'empilent ≈ A["endette"]), coche.mp3 (≈ A["payer"] + 0.8)
        ]
    if n == "p04":
        return [
            ("magie-lumiere", 0.3, 3.0, 0.18, 1.0),                   # la croix derrière Jean 3:36
            ("magie-lumiere", A["scene2"] + 0.3, 3.0, 0.18, 1.0),    # la Bible ouverte (Tetelestai)
            ("magie-lumiere", A["expier"] + 0.3, 2.5, 0.18, 1.0),    # la goutte devient lumière
            ("coeur", A["coeur"] - 0.1, 2.4, 0.2, 0.8),              # il regarde le cœur
            ("magie-lumiere", A["serpent"], 3.0, 0.2, 1.0),          # le serpent d'airain
            ("magie-lumiere", A["releve"], 2.5, 0.18, 1.0),          # il relève les yeux
            ("magie-lumiere", A["grace"] - 0.2, 3.0, 0.2, 1.2),      # GRÂCE
            ("magie-lumiere", A["ciel"] - 0.3, 2.5, 0.18, 1.0),      # le groupe monte vers la lumière
            ("magie-lumiere", A["ote"], 2.5, 0.2, 1.0),              # le péché a été ôté
            ("magie-lumiere", A["verset2"] - 0.3, 2.5, 0.18, 1.0),   # Jean 3:36 (reprise)
            ("magie-lumiere", A["foi2"] - 0.2, 2.5, 0.18, 1.0),      # la foi : rayon sur les églises
            ("magie-lumiere", A["saints"] - 0.2, 3.0, 0.2, 1.2),     # SAINTS, JUSTES, PARFAITS
            ("logo-reveal", CARTE, 3.0, 0.22, 1.2),                  # carte MIDIGRAD
            # MANQUANTS (voir sons/LISTE.md) : armoire.mp3 (≈ A["cachee"], A["placard"]), serpent.mp3 (≈ A["brulant"]),
            # chaine-brisee.mp3 (≈ A["ote"])
        ]
    if n == "p06":
        return [
            ("magie-lumiere", A["enseignants"] - 0.2, 2.5, 0.16, 1.0),  # l'enseignant s'allume dans la fenêtre
            ("magie-lumiere", A["tetelestai"] - 0.2, 3.0, 0.18, 1.0),   # TETELESTAI en or
            ("magie-lumiere", A["verset1"] - 0.4, 3.0, 0.18, 1.0),      # carte Éphésiens 4:11-12
            ("magie-lumiere", A["enseignements"] - 0.4, 2.5, 0.16, 1.0),# la Bible reste allumée
            ("magie-lumiere", A["instrument"] - 0.5, 3.0, 0.18, 1.0),   # les mains de lumière
            ("vent-doux", A["emporte"] - 0.9, 3.0, 0.22, 1.2),          # tout vent de doctrine
            ("magie-lumiere", A["stable"] - 0.3, 2.5, 0.16, 1.0),       # dans l'Église, stable
            ("magie-lumiere", A["piliers"] - 0.2, 2.5, 0.18, 1.0),      # le toit sur les quatre piliers
            ("magie-lumiere", A["un"] - 0.2, 2.5, 0.16, 1.0),           # un seul haut-parleur s'allume
            ("magie-lumiere", A["voixberger"] - 0.3, 2.5, 0.16, 1.0),   # la ligne de lumière brebis-berger
            ("magie-lumiere", A["saint"] - 0.2, 3.0, 0.2, 1.2),         # SAINT, JUSTE, PARFAIT
            ("logo-reveal", CARTE, 3.0, 0.22, 1.2),                     # carte MIDIGRAD
            # MANQUANTS (voir sons/LISTE.md) : trompette.mp3 (≈ A["trompette"])
        ]
    if n == "p05":
        return [
            ("coeur", A["coeur"] - 0.2, 2.4, 0.2, 0.8),              # le cœur seul au-dessus d'elle
            ("magie-lumiere", A["tetelestai"] - 0.2, 3.0, 0.18, 1.0),# TETELESTAI en or
            ("magie-lumiere", A["verset1"] - 0.4, 3.0, 0.18, 1.0),   # carte Hébreux 10:24-25
            ("magie-lumiere", A["famille"] - 0.2, 2.5, 0.18, 1.0),   # le fil de lumière
            ("magie-lumiere", A["dons"] - 0.1, 3.0, 0.18, 1.0),      # les étoiles or vers l'église
            ("magie-lumiere", A["veillons"] - 0.2, 2.5, 0.16, 1.0),  # le halo or
            ("souffle", A["eteindre"] - 0.1, 1.8, 0.18, 1.0),        # la braise s'éteint
            ("magie-lumiere", A["aussi"] - 0.1, 2.5, 0.2, 1.0),      # l'église s'allume
            ("magie-lumiere", A["exhortons"] - 0.2, 2.5, 0.18, 1.0), # exhortons-nous
            ("magie-lumiere", A["saint"] - 0.2, 3.0, 0.2, 1.2),      # SAINT, JUSTE, PARFAIT
            ("logo-reveal", CARTE, 3.0, 0.22, 1.2),                  # carte MIDIGRAD
            # MANQUANT (voir sons/LISTE.md) : feu.mp3 (crépitement doux du feu, scène de la braise ≈ A["scene11"])
        ]
    raise SystemExit(f"BRUITAGES à définir pour {n}")
BRUITAGES = bruitages(NOM)

def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True, check=True)

# 1) voix : loudnorm en deux passes → -14 LUFS, -1 dBTP
r = run(["ffmpeg", "-hide_banner", "-i", voix, "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"])
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
ln = (f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
      f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")

entrees = ["-i", voix, "-stream_loop", "-1", "-i", f"{SONS}/musique.mp3"]
for b in BRUITAGES: entrees += ["-i", f"{SONS}/{b[0]}.mp3"]
if PAUSES:  # découpe la voix et insère les silences
    bornes = [0.0] + [t for t, _ in PAUSES]
    seg = [f"[0:a]asplit={len(bornes)}" + "".join(f"[va{i}]" for i in range(len(bornes)))]
    for i, b0 in enumerate(bornes):
        b1 = f":end={bornes[i + 1]}" if i + 1 < len(bornes) else ""
        seg.append(f"[va{i}]aresample=48000,atrim=start={b0}{b1},asetpts=PTS-STARTPTS[vs{i}]")
        if i + 1 < len(bornes):
            seg.append(f"anullsrc=r=48000:cl=mono,atrim=0:{PAUSES[i][1]}[vp{i}]")
    ordre = "".join(f"[vs{i}]" + (f"[vp{i}]" if i + 1 < len(bornes) else "") for i in range(len(bornes)))
    seg.append(f"{ordre}concat=n={2 * len(bornes) - 1}:v=0:a=1[v0]")
    entree_voix = "[v0]"
else:
    seg, entree_voix = [], "[0:a]"
f = seg + [f"{entree_voix}aresample=48000,{ln},apad=whole_dur={DUREE},asplit=2[v][sc]",
     # musique : ~9 %, fondu d'entrée, ducking sous la voix, fondu de sortie avec la carte
     f"[1:a]aresample=48000,atrim=0:{DUREE},volume=0.09,afade=t=in:d=1.5,afade=t=out:st={CARTE + 1.4}:d=1.6[mu]",
     "[mu][sc]sidechaincompress=threshold=0.03:ratio=4:attack=60:release=600:makeup=1[mud]"]
noms = ["[v]", "[mud]"]
for i, (n, t0, dur, vol, fo) in enumerate(BRUITAGES):
    k = i + 2
    f.append(f"[{k}:a]aresample=48000,atrim=0:{dur},afade=t=in:d=0.05,afade=t=out:st={max(0, dur - fo)}:d={fo},"
             f"volume={vol},adelay={int(t0 * 1000)}:all=1[s{i}]")
    noms.append(f"[s{i}]")
f.append(f"{''.join(noms)}amix=inputs={len(noms)}:normalize=0:duration=first,atrim=0:{DUREE},"
         "volume=-0.3dB,alimiter=limit=0.83:attack=5:release=50:level=false[out]")
run(["ffmpeg", "-y", "-hide_banner"] + entrees + ["-filter_complex", ";".join(f), "-map", "[out]", "-ac", "2", "-ar", "48000", sortie])
r = run(["ffmpeg", "-hide_banner", "-i", sortie, "-af", "loudnorm=print_format=json", "-f", "null", "-"])
m2 = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
print(f"mix : {m2['input_i']} LUFS, crête {m2['input_tp']} dBTP, durée {DUREE:.2f} s")
