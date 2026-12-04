"""Mixage : voix (une seule), bruitages, musique en sidechain, -14 LUFS / -1 dBTP.
Usage: audio.py out.wav [t_start t_end]"""
import json, subprocess, re, sys, unicodedata
REPO = "/home/user/MIDIGRAD-content-"
tl = json.load(open("timeline.json")); meta = json.load(open("meta.json"))
words = json.load(open("words.json")); vad = json.load(open("vad_edit.json"))
V0 = tl["V0"]; DUR = tl["duration"]; FIN0 = meta["FIN0"]
LUFS = {}
for l in open("sons_lufs.txt"):
    n, v = l.split(); LUFS[n] = float(v)
DUR_S = {}
for n in LUFS:
    DUR_S[n] = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{REPO}/sons/{n}.mp3"]))

def norm(w):
    w = unicodedata.normalize("NFD", w.lower()); w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)
NW = [norm(x["w"]) for x in words]
def at(ph, after=0, end=False):
    toks = [norm(t) for t in ph.split() if norm(t)]
    for i in range(after, len(NW)):
        if NW[i:i + len(toks)] == toks:
            return (words[i + len(toks) - 1]["e"] if end else words[i]["s"]) + V0
    raise SystemExit("introuvable " + ph)

EV = []  # (son, t, durée, cible LUFS, fondu entrée, fondu sortie, offset source)
AMB, PONCT = -28.0, -23.0
def ev(name, t, dur=None, lvl=PONCT, fi=0.02, fo=0.3, off=0.0):
    d = DUR_S[name] - off if dur is None else dur
    EV.append((name, t, d, lvl, fi, fo, off))

# --- ouverture / fermeture MIDIGRAD
ev("logo-reveal", 0.0, 5.0, -17.0, 0.01, 0.8)
ev("logo-reveal", FIN0 + 3.0, 5.0, -17.0, 0.01, 1.0)
ev("magie-lumiere", FIN0, 3.0, -24, 0.1, 0.8)
AMBS = ("ambiance-ville", "oiseaux-foret", "cascade", "vagues", "vent-doux", "vent-fort", "pluie", "feu", "foule")
# --- sons attachés aux plans (sur le mot déclencheur du plan)
for p in tl["pieces"]:
    s_ = p.get("sound", "")
    if not s_: continue
    for n in re.split(r"\+", re.sub(r"\(.*?\)", "", s_).strip()):
        n = n.strip()
        if not n or n in AMBS: continue
        t = p["t0"]
        if n == "tonnerre" and p.get("shake_t", -1) > 0: t = p["shake_t"] - 0.05   # impact de la porte de l'arche
        lvl = {"elephant": -30, "coeur": -26, "agneau": -24, "magie-lumiere": -25, "tonnerre": -21, "ailes": -24,
               "pas-herbe": -26, "travail-terre": -25, "souffle": -24, "whoosh": -24}.get(n, PONCT)
        dur = {"elephant": 1.8, "agneau": 2.2, "coeur": 4.0, "pas-herbe": 2.5, "travail-terre": 3.0, "magie-lumiere": 3.0,
               "tonnerre": 4.5, "souffle": 3.0, "ailes": 3.0, "whoosh": 1.2}.get(n)
        ev(n, t, dur, lvl, 0.02, 0.4)
# whoosh sur les transitions lumineuses
for p in tl["pieces"]:
    if p.get("trans") == "flash" and p["t0"] > 10.5: ev("whoosh", p["t0"] - 0.35, 1.2, -27, 0.02, 0.4)
# parchemin sur chaque carte de verset
for c in tl["cards"]: ev("parchemin", c["t0"], 1.6, -26, 0.02, 0.4)

# --- ambiances (-32 à -28 LUFS, fondus 0,8 s)
def amb(name, t0, t1, lvl=AMB):
    t = t0
    while t < t1 - 0.05:
        d = min(t1 - t, DUR_S[name] - 0.5)
        if d < 1.0: break
        ev(name, t, d, lvl, 0.8, 0.8); t += d - 0.8
amb("ambiance-ville", V0 - 0.6, at("La dernière fois"), -30)
amb("oiseaux-foret", at("Adam et Ève ont eu deux fils"), at("Mais Caïn s'est irrité"), -30)
amb("vent-doux", at("Adam et Ève ont eu deux fils"), at("Mais Caïn s'est irrité"), -31)
amb("vent-fort", at("Mais Caïn s'est irrité"), at("Abel offrit ce qui plaisait"), -31)
amb("foule", at("Les années passent"), at("Mais un homme trouve grâce"), -31)
amb("pluie", at("Et la pluie tombe"), at("Quand les eaux se retirent"), -28)
amb("vent-fort", at("Et la pluie tombe"), at("Quand les eaux se retirent"), -30)
amb("vagues", at("Et la pluie tombe"), at("Quand les eaux se retirent") + 2.0, -30)
amb("feu", at("Noé bâtit un autel"), at("Et Dieu fait une alliance"), -32)
amb("vent-doux", at("Bien plus tard"), at("Retenez bien ce mot"), -31)
amb("feu", at("Le bélier meurt à la place"), at("Retenez bien ce mot"), -32)
amb("foule", at("Des siècles plus tard"), at("Le pharaon refuse"), -31)
amb("feu", at("Le pharaon refuse"), at("Chaque famille d'Israël"), -32)
amb("vent-fort", at("Cette nuit-là"), at("Ce n'était pas la qualité"), -31)
amb("foule", at("Et au matin"), at("Attendons un peu"), -30)
amb("ambiance-ville", at("Merci d'avoir regardé"), FIN0, -32)

import numpy as np
SR = 48000
def load(name):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f"{REPO}/sons/{name}.mp3", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(raw, np.float32).reshape(-1, 2)
cache = {}
N = int(DUR * SR) + SR
bed = np.zeros((N, 2), np.float32)
for (n, t, d, lvl, fi, fo, off) in EV:
    if n not in cache: cache[n] = load(n)
    x = cache[n][int(off * SR):int((off + d) * SR)].copy()
    if len(x) == 0: continue
    L = len(x); fi_n = max(1, int(min(fi, d / 3) * SR)); fo_n = max(1, int(min(fo, d) * SR))
    x[:fi_n] *= np.linspace(0, 1, fi_n)[:, None]; x[-fo_n:] *= np.linspace(1, 0, fo_n)[:, None]
    g = 10 ** ((lvl - LUFS[n] + 2.0) / 20)
    a = int(t * SR); b = min(N, a + L)
    bed[a:b] += x[:b - a] * g
# musique en boucle (fondu enchaîné 2 s entre les boucles)
mus = load("musique"); musg = 10 ** ((-26 - LUFS["musique"] + 2.0) / 20)
pos = int(4.5 * SR); xf = 2 * SR
while pos < N:
    seg = mus.copy(); L = min(len(seg), N - pos)
    seg[:xf] *= np.linspace(0, 1, xf)[:, None]; seg[-xf:] *= np.linspace(1, 0, xf)[:, None]
    bed[pos:pos + L] += seg[:L] * musg; pos += len(seg) - xf
fo = int(3 * SR); bed[int((DUR - 3) * SR):int(DUR * SR)] *= np.linspace(1, 0, int(DUR * SR) - int((DUR - 3) * SR))[:, None]
bed[int(DUR * SR):] = 0
bed[:int(DUR * SR)].astype(np.float32).tofile("bed.f32")
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", "voice_edit.wav", "-af",
    f"aresample=48000,anull", "-f", "f32le", "-ac", "1", "-ar", "48000", "voice_eq.f32"])
vm = np.fromfile("voice_eq.f32", np.float32)
print("voix (s):", len(vm) / SR)
# niveau : -16 LUFS intégrés (mesuré)
vm.astype(np.float32).tofile("voice_tmp.f32")
mm = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", "48000", "-ac", "1", "-i", "voice_tmp.f32", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
vi = float(re.findall(r"I:\s+(-?[0-9.]+) LUFS", mm)[-1])
vm *= 10 ** ((-16 - vi - 3.0) / 20)  # 2 canaux identiques = +3 LU : -19 par canal = -16 LUFS stéréo
v = np.zeros((int(DUR * SR), 2), np.float32)
a = int(V0 * SR); L = min(len(vm), len(v) - a); v[a:a + L] = vm[:L, None]
M = min(len(v), int(DUR * SR)); v = v[:M]; b = bed[:M]
# atténuation automatique sous la voix (sidechain) : enveloppe RMS 20 ms, attaque 15 ms, relâchement 450 ms
hop = 480
e = np.sqrt((v[:M // hop * hop, 0].reshape(-1, hop) ** 2).mean(1) + 1e-10)
edb = 20 * np.log10(e)
red = np.clip((edb + 42) * 0.6, 0, 9.0)  # jusqu'à -9 dB quand la voix parle
sm = np.zeros_like(red); a_att = 1 - np.exp(-hop / SR / 0.015); a_rel = 1 - np.exp(-hop / SR / 0.45)
for k in range(len(red)):
    prev = sm[k - 1] if k else 0
    sm[k] = prev + (red[k] - prev) * (a_att if red[k] > prev else a_rel)
g = 10 ** (-np.repeat(sm, hop) / 20); g = np.concatenate([g, np.full(M - len(g), g[-1])])
mix = v + b * g[:, None]
mix.astype(np.float32).tofile("mix_pre.f32")
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "48000", "-ac", "2", "-i", "mix_pre.f32", "-c:a", "pcm_s24le", "pre_" + sys.argv[1]])
out = sys.argv[1]
print("atténuation moyenne pendant la parole (dB):", round(float(sm[red > 0].mean()), 1))
# norme finale deux passes : -14 LUFS, crête -1 dBTP
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", "pre_" + out, "-af", "loudnorm=I=-13.6:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
af = (f"loudnorm=I=-13.6:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
      f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,alimiter=limit=0.89:level=false,aresample=48000")
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", "pre_" + out, "-af", af, "-c:a", "pcm_s24le", "-ar", "48000", out])
print("événements", len(EV))
