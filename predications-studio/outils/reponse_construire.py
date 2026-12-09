"""« Réponse de l'apôtre » : texte d'écran → alignement forcé (wav2vec2 FR) sur la voix → données de la composition.
Usage : python3 reponse_construire.py <voix> <texte-ecran.txt> <mots-voix.json> <sortie.json>
Format du texte d'écran (une ligne = un bloc, « # » = commentaire) :
  st :: …                 sous-titres (découpés automatiquement : 2 lignes max)
  verset=REF :: …         carte verset (REF = « ROMAINS 5:12 » ; « REF1|REF2 » = une référence par page, pages séparées par « // »)
  grand :: …              phrase clé en grand texte animé
  question :: …           question en grand, encadrée
  rappel=REF :: …         carte de la question du frère (versets cités)
  final=REF :: …          verset final en grand
Jetons : ~mot = dit (aligné) mais jamais affiché ; o: / t: / s: = couleur (or, terre, sauge) ; « / » = retour à la ligne forcé ;
« // » = nouvelle page ; mot@nom = ancre pour les animations. Mots en chiffres : écrire comme prononcés (en lettres) si caché."""
import sys, re, json, subprocess, unicodedata
import numpy as np, torch, torchaudio.functional as F
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

voix, texte, sortie_mots, sortie = sys.argv[1:5]
MAX = {"st": 32, "verset": 30, "rappel": 30, "grand": 21, "question": 21, "final": 22, "colonnes": 18, "liste": 28}
LIGNES_PAGE = {"verset": 6, "rappel": 6, "grand": 5, "question": 6, "final": 6, "colonnes": 6, "liste": 6}

blocs, jetons = [], []
for l in open(texte, encoding="utf-8"):
    l = l.rstrip("\n")
    if not l.strip() or l.lstrip().startswith("#"): continue
    tete, corps = [x.strip() for x in l.split("::", 1)]
    typ, ref = (tete.split("=", 1) + [None])[:2]
    b = {"type": typ.strip(), "ref": ref.strip() if ref else None, "toks": []}
    brut = corps.split()
    fus = []
    for k, tok in enumerate(brut):
        if fus and fus[-1] == "«":
            m = re.match(r"^([~+]?(?:[ots]:)?)(.+)$", tok)
            fus[-1] = (m.group(1) + "«\u00a0" + m.group(2)) if m else "«\u00a0" + tok; continue
        if tok not in ("/", "//", "«") and not tok.startswith("+") and not re.search(r"\w", tok) and fus and fus[-1] not in ("/", "//"):
            fus[-1] = fus[-1] + "\u00a0" + tok; continue
        fus.append(tok)
    for tok in fus:
        if tok == "//": b["toks"].append({"page": True}); continue
        if tok == "/": b["toks"].append({"br": True}); continue
        j = {"cache": tok.startswith("~"), "affiche": tok.startswith("+")}  # +mot : affiché seulement (non dit), prend l'instant du mot dit suivant
        tok = tok[1:] if tok[:1] in "~+" else tok
        c = None
        m = re.match(r"^([ots]):(.+)$", tok)
        if m: c, tok = m.group(1), m.group(2)
        ancre = None
        if "@" in tok: tok, ancre = tok.split("@", 1)
        j.update({"t": tok, "c": c, "ancre": ancre, "bloc": len(blocs)})
        b["toks"].append(j); jetons.append(j)
    blocs.append(b)

# ——— alignement forcé ———
MOD = "jonatasgrosman/wav2vec2-large-xlsr-53-french"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", voix, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(raw, dtype=np.float32)
proc = Wav2Vec2Processor.from_pretrained(MOD); model = Wav2Vec2ForCTC.from_pretrained(MOD).eval()
vocab = proc.tokenizer.get_vocab()
def ids_de(tok):
    s = tok.lower().replace("œ", "oe").replace("’", "'")
    ids = [vocab[c] for c in s if c in vocab and c != "|"]
    if not ids:
        s2 = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
        ids = [vocab[c] for c in s2 if c in vocab and c != "|"]
    return ids
PAS, TR, CTX = 320, 30 * 16000, 16000
morceaux = []
with torch.inference_mode():
    for d in range(0, len(audio), TR):
        a0, a1 = max(0, d - CTX), min(len(audio), d + TR + CTX)
        lg = torch.log_softmax(model(torch.from_numpy(audio[a0:a1].copy())[None]).logits, -1)[0]
        k0 = (d - a0) // PAS
        morceaux.append(lg[k0:k0 + (min(d + TR, len(audio)) - d) // PAS])
em = torch.cat(morceaux)[None]
avec = [(j, [] if j["affiche"] else ids_de(j["t"])) for j in jetons]
cible = [i for _, ids in avec for i in ids]
ali, scores = F.forced_align(em, torch.tensor([cible], dtype=torch.int32), blank=proc.tokenizer.pad_token_id)
ali = ali[0].tolist(); scores = scores[0].exp().tolist()
dt = len(audio) / 16000 / em.shape[1]
segs, t = [], 0
while t < len(ali):
    a = ali[t]; t0 = t
    while t < len(ali) and ali[t] == a: t += 1
    if a != proc.tokenizer.pad_token_id: segs.append((t0, t, sum(scores[t0:t]) / (t - t0)))
assert len(segs) == len(cible), (len(segs), len(cible))
i = 0
for j, ids in avec:
    if ids:
        s0, s1 = segs[i][0], segs[i + len(ids) - 1][1]
        j["s"], j["e"] = round(s0 * dt, 3), round(s1 * dt, 3)
        j["conf"] = round(sum(x[2] for x in segs[i:i + len(ids)]) / len(ids), 3)
        i += len(ids)
    else:
        j["s"] = j["e"] = None; j["conf"] = 1
for k, j in enumerate(jetons):  # mot affiché seulement : instant du prochain mot dit
    if j["affiche"]:
        n = next(x for x in jetons[k + 1:] if x["s"] is not None)
        j["s"], j["e"] = n["s"], n["s"]
for k, j in enumerate(jetons):  # ponctuation seule : collée au mot précédent
    if j["s"] is None:
        p = jetons[k - 1] if k else jetons[k + 1]
        j["s"], j["e"] = p["e"], p["e"]
json.dump([{"w": j["t"], "s": j["s"], "e": j["e"], "conf": j["conf"]} for j in jetons if not j["affiche"]], open(sortie_mots, "w"), ensure_ascii=False, indent=0)
fin_voix = max(j["e"] for j in jetons)

# ——— mise en lignes / pages ———
mots, ancres = [], {}
for j in jetons:
    j["id"] = len(mots)
    mots.append({"t": j["t"], "s": j["s"], "e": j["e"], **({"c": j["c"]} if j["c"] else {})})
    if j["ancre"]: ancres[j["ancre"]] = j["s"]

def couper(toks, maxc, nl):
    """→ pages de lignes d'indices (mots visibles)"""
    pages, lignes, cur, n = [], [], [], 0
    def fl():
        nonlocal cur, n
        if cur: lignes.append(cur)
        cur, n = [], 0
    for tk in toks:
        if tk.get("page"):
            fl(); pages.append(lignes); lignes = []; continue
        if tk.get("br"): fl(); continue
        if tk["cache"]: continue
        L = len(tk["t"])
        ponct = not re.search(r"\w", tk["t"])  # ponctuation seule : jamais en début de ligne
        if cur and n + 1 + L > maxc and not ponct: fl()
        if len(lignes) >= nl: pages.append(lignes); lignes = []
        cur.append(tk["id"]); n += (1 if n else 0) + L
    fl()
    if lignes: pages.append(lignes)
    return [p for p in pages if p]

sortie_blocs, chunks = [], []
for bi, b in enumerate(blocs):
    toks = [tk for tk in b["toks"] if "t" in tk]
    if not toks: continue
    if b["type"] == "st":
        # sous-titres : morceaux de 2 lignes max, coupés aux fins de phrase / pauses
        vis = [tk for tk in toks if not tk["cache"]]
        phrases, cur = [], []
        for tk in vis:
            cur.append(tk)
            if re.search(r"[.?!…][\u00a0»]*$", tk["t"]) or re.search(r":$", tk["t"]): phrases.append(cur); cur = []
        if cur: phrases.append(cur)
        # fusion des phrases très courtes avec la suivante si le tout tient sur 2 lignes et sans pause
        fus = []
        for ph in phrases:
            if fus and len(couper(fus[-1] + ph, MAX["st"], 9)[0]) <= 2 and len(couper(fus[-1] + ph, MAX["st"], 9)) == 1 \
               and sum(len(x["t"]) for x in fus[-1]) < 14 and ph[0]["s"] - fus[-1][-1]["e"] < 0.35:
                fus[-1] = fus[-1] + ph
            else:
                fus.append(ph)
        def tient(m): return len(couper(m, MAX["st"], 9)) == 1 and len(couper(m, MAX["st"], 9)[0]) <= 2
        def cout(m):
            if not tient(m): return 1e9
            n = sum(len(x["t"]) + 1 for x in m)
            c = 10 + ((n - 46) / 20) ** 2
            fin = m[-1]["t"]
            if not re.search(r"[,;:.?!…»]$", fin): c += 3
            if len(fin) <= 3 and not re.search(r"\W$", fin): c += 4
            if len(m) == 1: c += 4
            return c
        def decoupe(ph):
            n = len(ph); best = [0.0] + [1e18] * n; arr = [0] * (n + 1)
            for k in range(1, n + 1):
                for j in range(max(0, k - 14), k):
                    v = best[j] + cout(ph[j:k])
                    if v < best[k]: best[k], arr[k] = v, j
            out, k = [], n
            while k > 0: out.append(ph[arr[k]:k]); k = arr[k]
            return out[::-1]
        for ph in fus: chunks.extend(decoupe(ph))
        continue
    vis = [tk for tk in toks if not tk["cache"]]
    pages = couper(b["toks"], MAX[b["type"]], LIGNES_PAGE[b["type"]])
    refs = (b["ref"] or "").split("|")
    sortie_blocs.append({
        "type": b["type"],
        "ref": refs[0] if b["ref"] else None,
        "refs": refs if len(refs) > 1 else None,
        "start": round(min(tk["s"] for tk in toks), 3),
        "finParole": round(max(tk["e"] for tk in toks), 3),
        "pages": pages,
        "pageStart": [mots[p[0][0]]["s"] for p in pages],
    })
# chunks → lignes et temps
out_chunks = []
for c in chunks:
    lignes = couper(c, MAX["st"], 9)[0]
    out_chunks.append({"start": c[0]["s"], "dernier": c[-1]["e"], "lines": lignes})
# fins : bloc → jusqu'au début de l'élément suivant (au moins 0,6 s après la parole) ; chunk → idem
evts = sorted([(b["start"], "b", b) for b in sortie_blocs] + [(c["start"], "c", c) for c in out_chunks], key=lambda x: x[0])
for k, (s, typ, o) in enumerate(evts):
    suiv = evts[k + 1][0] if k + 1 < len(evts) else fin_voix + 1.2
    if typ == "b":
        o["end"] = round(max(suiv - 0.05, o["finParole"] + 0.5), 3)
        if k + 1 < len(evts) and evts[k + 1][1] == "b": o["end"] = round(suiv - 0.25, 3)
    else:
        o["end"] = round(min(suiv - 0.03, o["dernier"] + 1.2), 3)
        del o["dernier"]
json.dump({"finVoix": fin_voix, "mots": mots, "blocs": sortie_blocs, "chunks": out_chunks, "ancres": ancres}, open(sortie, "w"), ensure_ascii=False, indent=0)
faibles = [(j["t"], j["s"], j["conf"]) for j in jetons if j["conf"] < 0.15]
print(len(mots), "mots ; fin de voix", fin_voix, "; blocs", len(sortie_blocs), "; sous-titres", len(out_chunks))
print("mots peu sûrs :", faibles[:60])
for b in sortie_blocs:
    print(f'{b["start"]:7.2f}-{b["end"]:7.2f} {b["type"]:8s} {b["ref"] or ""} | ' + " / ".join(" ".join(mots[i]["t"] for i in l) for p in b["pages"] for l in p))
