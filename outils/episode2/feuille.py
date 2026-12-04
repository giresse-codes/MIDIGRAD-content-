"""Régénère feuille-de-montage.md à partir de timeline.json final (celui du rendu)."""
import json
tl = json.load(open("timeline.json")); V0 = tl["V0"]
def mmssf(x): return f"{int(x // 60):02d}:{int(x % 60):02d}.{int(round((x % 1) * 30)) % 30:02d}"
with open("feuille-de-montage.md", "w") as f:
    f.write("# Feuille de montage — épisode 2 « Le sang des sacrifices »\n\n")
    f.write(f"Temps de la vidéo en mm:ss.images (30 i/s). La voix commence à {V0:.2f} s dans la vidéo : temps vidéo = temps voix + {V0:.2f} s.\n")
    f.write("Chaque plan commence sur le premier mot de sa phrase (horodatage par mot faster-whisper large-v3) ; les transitions démarrent 3 images avant le mot. « fade » = passage par le sombre et « flash » = passage par la lumière, en 8 ou 10 images, sans jamais superposer deux images.\n")
    f.write("Ouverture MIDIGRAD 00:00–00:05 ; accroche 00:05–00:10 ; fermeture : « À SUIVRE » puis MIDIGRAD + « PRODUIT PAR GENESIS STUDIO ».\n\n")
    f.write("| Temps vidéo | Temps voix | Phrase (mot déclencheur) | Plan | Source | Effet | Son |\n|---|---|---|---|---|---|---|\n")
    for p in tl["pieces"]:
        if p.get("kind") == "clip": src = f"clips/{p['clip']}.mp4 @{p['src0']} s ×{p['speed']}"
        elif p.get("kind") == "image": src = f"images/{p['image']}.jpg (animée)"
        else: src = "Apôtre en grand : " + ", ".join(sorted({s['clip'] for s in p['segs']}))
        eff = ", ".join([p.get("trans", "")] + p.get("fx", []) + ([] if p.get("grade") in (None, "none") else [p["grade"]]))
        tv = p["t0"] - V0
        f.write(f"| {mmssf(p['t0'])} | {tv:7.2f} | {p.get('phrase','')} | {p['label']} | {src} | {eff} | {p.get('sound','')} |\n")
    f.write("\n## Titres\n\n| Début | Fin | Titre |\n|---|---|---|\n")
    for x in sorted(tl["titles"], key=lambda x: x["t0"]): f.write(f"| {mmssf(x['t0'])} | {mmssf(x['t1'])} | {' '.join(x['lines'])} |\n")
    f.write("\n## Cartes de versets (Louis Segond 1910, texte de la voix off)\n\n| Début | Fin | Référence | Texte |\n|---|---|---|---|\n")
    for c in tl["cards"]: f.write(f"| {mmssf(c['t0'])} | {mmssf(c['t1'])} | {c['ref']} | {c['text']} |\n")
    C = tl["contacts"]
    f.write(f"\n## Carte contacts\n\nApparition {mmssf(C['t0'])} (« Si vous avez des questions ») ; WhatsApp +237 6 71 30 80 90 affiché à {mmssf(C['wa0'])} "
            f"(lecture jusqu'à {mmssf(C['wa1'])}) ; Appel +237 678 847 999 affiché à {mmssf(C['call0'])} (lecture jusqu'à {mmssf(C['call1'])}) ; "
            f"les deux restent jusqu'à {mmssf(C['t1'])}.\n")
print("ok")
