"""Alignement forcé (wav2vec2 français, CTC) du texte d'écran sur la voix → horodatage mot à mot précis (~20 ms).
Usage : python3 aligner.py voix.(wav|mp3) texte-ecran.txt sortie-mots.json"""
import sys, re, json, subprocess, unicodedata
import numpy as np, torch, torchaudio.functional as F
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
voix, texte, sortie = sys.argv[1:4]
MOD = "jonatasgrosman/wav2vec2-large-xlsr-53-french"
CH = {"3": "trois", "13": "treize", "50": "cinquante", "20": "vingt", "19": "dix-neuf", "23": "vingt-trois", "10": "dix",
      "12": "douze", "9": "neuf", "5": "cinq", "36": "trente-six", "16": "seize", "31": "trente et un", "237": "deux cent trente-sept", "6": "six",
      "71": "soixante et onze", "30": "trente", "80": "quatre-vingts", "90": "quatre-vingt-dix",
      "678": "six cent soixante-dix-huit", "847": "huit cent quarante-sept", "999": "neuf cent quatre-vingt-dix-neuf",
      "2": "deux", "42": "quarante-deux", "24": "vingt-quatre", "25": "vingt-cinq", "4": "quatre", "11": "onze"}
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", voix, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(raw, dtype=np.float32)
proc = Wav2Vec2Processor.from_pretrained(MOD); model = Wav2Vec2ForCTC.from_pretrained(MOD).eval()
vocab = proc.tokenizer.get_vocab()
mots = []
for l in open(texte, encoding="utf-8"):
    if not l.strip() or l.startswith("#"): continue
    for tok in l.split("::", 1)[1].replace("/", " ").split():
        tok = re.sub(r"^[rovbg]:", "", tok.lstrip("~")).split("@")[0]
        parle = ("plus " if tok.startswith("+") else "") + CH[re.sub(r"\D", "", tok)] if re.search(r"\d", tok) else tok
        s = parle.lower().replace("œ", "oe").replace("’", "'")
        ids = [vocab[c] for c in s if c in vocab and c not in "|"]
        if not ids:  # essai sans accents
            s2 = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
            ids = [vocab[c] for c in s2 if c in vocab]
        if ids: mots.append((tok, ids))
# émissions par tranches de 30 s (+1 s de contexte de chaque côté) : une voix de plusieurs minutes
# d'un seul bloc sature la mémoire (attention quadratique). Pas du modèle : 320 échantillons = 20 ms.
PAS, TR, CTX = 320, 30 * 16000, 16000
nb = len(audio) // PAS
morceaux = []
with torch.inference_mode():
    for d in range(0, len(audio), TR):
        a0, a1 = max(0, d - CTX), min(len(audio), d + TR + CTX)
        lg = torch.log_softmax(model(torch.from_numpy(audio[a0:a1].copy())[None]).logits, -1)[0]
        k0 = (d - a0) // PAS
        morceaux.append(lg[k0:k0 + (min(d + TR, len(audio)) - d) // PAS])
em = torch.cat(morceaux)[None]
cible = [i for _, ids in mots for i in ids]
ali, _ = F.forced_align(em, torch.tensor([cible], dtype=torch.int32), blank=proc.tokenizer.pad_token_id)
ali = ali[0].tolist()
dt = len(audio) / 16000 / em.shape[1]
# méthode robuste : segments de répétitions
segs, t = [], 0
while t < len(ali):
    a = ali[t]; t0 = t
    while t < len(ali) and ali[t] == a: t += 1
    if a != proc.tokenizer.pad_token_id: segs.append((t0, t))
# segs correspond 1:1 aux jetons cibles (sauf lettres doublées fusionnées, gérées par CTC via blanc obligatoire)
assert len(segs) == len(cible), (len(segs), len(cible))
out, i = [], 0
for tok, ids in mots:
    s0, s1 = segs[i][0], segs[i + len(ids) - 1][1]; i += len(ids)
    out.append({"w": tok, "s": round(s0 * dt, 3), "e": round(s1 * dt, 3)})
json.dump(out, open(sortie, "w"), ensure_ascii=False, indent=0)
print(len(out), "mots alignés ; dernier :", out[-1])
