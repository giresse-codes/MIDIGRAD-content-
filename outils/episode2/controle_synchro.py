"""Contrôle de synchronisation du rendu final : 10 changements de plan répartis sur toute la vidéo,
mesurés dans le fichier rendu (différence entre images consécutives), + ffprobe + bouche de l'Apôtre."""
import json, subprocess, sys, numpy as np, cv2
VID = sys.argv[1]
tl = json.load(open("timeline.json")); V0 = tl["V0"]; FPS = 30
words = json.load(open("words.json")); vad = json.load(open("vad_edit.json"))

def probe(sel):
    o = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", sel, "-show_entries", "stream=start_time,duration",
                                 "-of", "json", VID])
    s = json.loads(o)["streams"][0]; return float(s["start_time"]), float(s["duration"])
vs, vd = probe("v:0"); as_, ad = probe("a:0")

# 10 raccords secs (trans = cut) répartis régulièrement entre la première et la dernière minute
cuts = [p for p in tl["pieces"] if p.get("trans") == "cut" and p.get("phrase") and p["t0"] > V0 + 2 and p["t0"] < tl["duration"] - 20]
D = tl["duration"]
targets = np.linspace(V0 + 15, D - 25, 10)
chosen = []
for x in targets:
    c = min((c for c in cuts if c not in chosen), key=lambda c: abs(c["t0"] - x)); chosen.append(c)
chosen.sort(key=lambda c: c["t0"])

cap = cv2.VideoCapture(VID)
def frames(t0, t1):
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(round(t0 * FPS)))
    out = []
    for _ in range(int(round((t1 - t0) * FPS))):
        ok, f = cap.read()
        if not ok: break
        out.append(cv2.resize(f, (320, 180), interpolation=cv2.INTER_AREA).astype(np.float32))
    return out
rows = []
for c in chosen:
    t = c["t0"]; a = t - 0.5
    fr = frames(a, t + 0.5)
    d = [np.abs(fr[i] - fr[i - 1]).mean() for i in range(1, len(fr))]
    k = int(np.argmax(d)) + 1
    tr = round(a * FPS) / FPS + k / FPS
    rows.append((c["phrase"], round(t - V0, 3), round(t, 3), round(tr, 3), round((tr - t) * FPS)))

# bouche de l'Apôtre : pour chaque image, parle (piste) == parle (voix) ?
def merged(gap):
    out = []
    for s_, e_ in vad["speech"]:
        if out and s_ - out[-1][1] < gap: out[-1][1] = e_
        else: out.append([s_, e_])
    return out
SP_MED = merged(0.351)   # médaillon : pause <= 0,35 s, la bouche continue
SP_BIG = merged(0.6)     # Apôtre en grand : respiration < 0,6 s = même geste ralenti x0,45
def voice_talk(tv, big=False):
    return any(s - 0.02 <= tv <= e + 0.02 for s, e in (SP_BIG if big else SP_MED))
bad = 0; tot = 0; worst = 0
segs = [s for p in tl["pieces"] if p.get("kind") == "apostle" for s in p["segs"]] + tl["apostle"]
def track_talk(t, lst):
    for s in lst:
        if s["t0"] <= t < s["t1"]: return bool(s.get("talk"))
    return None
big = [s for p in tl["pieces"] if p.get("kind") == "apostle" for s in p["segs"]]
runs = []
for n in range(int(V0 * FPS), int((V0 + 421.3) * FPS)):
    t = n / FPS
    isbig = any(p["t0"] <= t < p["t1"] for p in tl["pieces"] if p.get("kind") == "apostle")
    tt = track_talk(t, big) if isbig else track_talk(t, tl["apostle"])
    if tt is None: continue
    tot += 1
    ok = tt == voice_talk(t - V0, isbig)
    runs.append(ok)
# un écart n'est un défaut que s'il dure plus de 3 images d'affilée
cur = 0; longest = 0
for ok in runs:
    cur = 0 if ok else cur + 1; longest = max(longest, cur)
    if cur > 3: bad += 1

with open(sys.argv[2], "w") as f:
    f.write("# Contrôle de synchronisation — épisode 2\n\n")
    f.write(f"Fichier contrôlé : `{VID.split('/')[-1]}`\n\n")
    f.write("## ffprobe\n\n| Piste | start_time | durée |\n|---|---|---|\n")
    f.write(f"| vidéo | {vs:.3f} s | {vd:.3f} s |\n| audio | {as_:.3f} s | {ad:.3f} s |\n\n")
    f.write(f"Écart de durée audio/vidéo : {abs(vd - ad) * 1000:.0f} ms ; écart de départ : {abs(vs - as_) * 1000:.0f} ms.\n\n")
    f.write(f"## 10 points répartis sur toute la vidéo\n\nTemps vidéo = temps voix + {V0:.2f} s (ouverture 5 s + accroche 5 s + 0,4 s). "
            "Le changement de plan est mesuré dans le rendu (image où la différence avec l'image précédente est maximale).\n\n")
    f.write("| # | Mot déclencheur | Temps dans la voix | Temps attendu (vidéo) | Changement de plan mesuré dans le rendu | Écart (images) |\n|---|---|---|---|---|---|\n")
    for i, r in enumerate(rows, 1):
        f.write(f"| {i} | {r[0]} | {r[1]:.3f} s | {r[2]:.3f} s | {r[3]:.3f} s | {r[4]:+d} |\n")
    mx = max(abs(r[4]) for r in rows)
    f.write(f"\nÉcart maximal : {mx} image(s) (tolérance ±3). {'CONFORME' if mx <= 3 else 'NON CONFORME → corriger et refaire le rendu'}.\n\n")
    f.write("## Bouche de l'Apôtre\n\n")
    f.write(f"Images contrôlées : {tot}. La piste de l'Apôtre (clips en grand + médaillon) est comparée image par image à la détection de voix "
            f"(médaillon : pause > 0,35 s → bouche fermée ; Apôtre en grand : respiration < 0,6 s → même geste ralenti ×0,45, pause ≥ 0,6 s → bouche fermée). Plus long désaccord continu : {longest} image(s) ; images en désaccord au-delà de 3 images : {bad}.\n")
print(open(sys.argv[2]).read())
