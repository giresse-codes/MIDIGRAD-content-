"""Refait les passages « Apôtre en grand » sans raccord visible.
- À chaque changement de source, on choisit dans les fenêtres du décor l'image dont la posture est la plus proche
  (raccord dans la posture, fondu de 3 images invisible).
- Si aucune posture n'est assez proche : coupe franche (sans fondu, donc jamais de main en double) avec changement de cadrage.
- E2-01 : la Bible qui se dédouble (1,05–1,30 s) est exclue.
Les autres plans de timeline.json ne bougent pas."""
import json, math, cv2, numpy as np
R = "/home/user/MIDIGRAD-content-/clips/"
tl = json.load(open("timeline.json")); vad = json.load(open("vad_edit.json")); V0 = tl["V0"]
DECOR = {
    "BLEU": dict(talk=[("02-parle-a", 0.0, 9.9), ("02-parle-b", 0.0, 7.6), ("E2-A2b", 4.0, 8.0)],
                 sil=[("02-silence", 0.0, 10.0), ("E2-A2b", 0.3, 3.8)]),
    "VITRAUX": dict(talk=[("E2-A2", 4.0, 8.0), ("E2-A3", 3.0, 5.0), ("E2-A4", 4.0, 7.0)],
                    sil=[("E2-A2", 0.3, 3.8), ("E2-A4", 2.2, 3.8), ("E2-A3", 0.0, 2.5)]),
    "NEF": dict(talk=[("E2-A1", 0.5, 8.0)], sil=[("E2-A1", 8.5, 10.0)]),
    "EXT": dict(talk=[("E2-01", 1.35, 6.0)], sil=[("E2-01", 0.0, 0.95), ("E2-01", 8.5, 10.0)]),
}
FEAT = {}
def feats(c):
    if c not in FEAT:
        cap = cv2.VideoCapture(R + c + ".mp4"); L = []
        while True:
            ok, f = cap.read()
            if not ok: break
            L.append(cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (64, 36), interpolation=cv2.INTER_AREA).astype(np.float32))
        FEAT[c] = np.array(L)
    return FEAT[c]
def fidx(t): return int(round(t * 24))
# seuil : différence au-dessous de laquelle un fondu de 3 images est invisible
cons = np.concatenate([np.abs(np.diff(feats(c), axis=0)).mean(axis=(1, 2)) for c in ["E2-01", "E2-A2", "E2-A3", "02-parle-a"]])
THR = float(np.percentile(cons, 95)) * 2.2
print("seuil de raccord", round(THR, 2))

LONG = 0.6   # pause >= 0,6 s : bouche fermée (fenêtre silence) ; pause plus courte : respiration, même geste ralenti ×0,45
sp_ = []
for s_, e_ in vad["speech"]:
    if sp_ and s_ - sp_[-1][-1][1] < LONG: sp_[-1].append([s_, e_])
    else: sp_.append([[s_, e_]])
def intervals(v0, v1):
    """[(début, fin, parle?, [(durée, vitesse_relative)...])] ; dans une prise parlée, les respirations sont ralenties."""
    out = []; t = v0
    for grp in sp_:
        s, e = grp[0][0], grp[-1][1]
        if e <= t: continue
        if s >= v1: break
        if s > t: out.append([t, min(s, v1), False, [(min(s, v1) - t, 1.0)]])
        a = max(s, t); b = min(e, v1); parts = []; cur = a
        for (s1, e1), (s2, e2) in zip(grp, grp[1:] + [[e, e]]):
            x0, x1 = max(cur, s1), min(b, e1)
            if x1 > x0: parts.append((x1 - x0, 1.0)); cur = x1
            y0, y1 = max(cur, e1), min(b, s2)
            if y1 > y0: parts.append((y1 - y0, 0.45)); cur = y1
        if cur < b: parts.append((b - cur, 1.0))
        out.append([a, b, True, parts]); t = b
    if t < v1: out.append([t, v1, False, [(v1 - t, 1.0)]])
    out = [x for x in out if x[1] - x[0] > 1e-3]
    # un silence de 3 images au plus collé à une prise parlée : même geste ralenti ×0,45 (plus long : bouche fermée)
    res = []
    for k, x in enumerate(out):
        if not x[2] and x[1] - x[0] <= 0.1 and len(out) > 1:   # au plus 3 images : invisible ; au-delà, prise bouche fermée
            if k + 1 < len(out) and out[k + 1][2] and (not res or not res[-1][2]):
                out[k + 1] = [x[0], out[k + 1][1], True, [(x[1] - x[0], 0.45)] + out[k + 1][3]]; continue
            if res and res[-1][2]:
                res[-1] = [res[-1][0], x[1], True, res[-1][3] + [(x[1] - x[0], 0.45)]]; continue
        res.append(x)
    return res

def best_start(pool, span_of, prev, first=None):
    """span_of(sp) = durée de source nécessaire. Renvoie (coût, clip, début, vitesse, diff)."""
    best = None
    for c, wa, wb in pool:
        if first and c != first: continue
        F = feats(c)
        for sp in (1.0, 0.9, 0.8, 0.7):
            span = span_of(sp)
            if span > wb - wa - 0.04: continue
            for i in range(fidx(wa), fidx(wb - span - 0.04) + 1):
                d = 0.0 if prev is None else float(np.abs(F[i] - prev).mean())
                cost = d + (1.0 - sp) * 3
                if best is None or cost < best[0]: best = (cost, c, i / 24, sp, d)
    return best

def build_block(decor, v0, v1, first=None, final=False):
    D = DECOR[decor]; segs = []; prev = None
    for a, b, talk, parts in intervals(v0, v1):
        pool = D["talk"] if talk else D["sil"]
        if talk and final and b > v1 - 4.5: pool = [("E2-01", 6.0, 8.4)]
        maxwin = max(w - v for _, v, w in pool) - 0.08
        # découpe en prises qui tiennent dans une fenêtre (de préférence sur une respiration)
        takes = []; cur = []
        for d, r in parts:
            while d > 1e-6:
                span = sum(x * y for x, y in cur) * 0.7
                room = (maxwin - span) / (0.7 * r)
                if room <= 0.05: takes.append(cur); cur = []; continue
                dd = min(d, room); cur.append((dd, r)); d -= dd
                if r < 1.0 and sum(x for x, _ in cur) > 1.6 and d <= 1e-6: takes.append(cur); cur = []   # coupe possible après une respiration
        if cur: takes.append(cur)
        t = a
        for tk in takes:
            span_of = lambda sp, tk=tk: sum(x * y for x, y in tk) * sp
            bs = best_start(pool, span_of, prev, first if not segs else None)
            if bs is None: bs = best_start(pool, span_of, prev)
            _, c, s0, sp, d = bs
            hard = prev is not None and d > THR
            src = s0
            for k, (x, r) in enumerate(tk):
                segs.append(dict(t0=round(t + V0, 4), t1=round(t + x + V0, 4), clip=c, src0=round(src, 4), speed=round(sp * r, 4),
                                 talk=int(talk), xf=0 if k or hard or prev is None else 1, cut=int(k == 0 and (hard or prev is None)),
                                 cost=round(d, 2) if k == 0 else 0.0))
                src += x * sp * r; t += x
            prev = feats(c)[min(len(feats(c)) - 1, fidx(src))]
    # silence court (< 0,5 s) en tête ou en queue de bloc : image figée de la prise parlée voisine (bouche immobile, aucun saut)
    takes_ = []
    for sg in segs:
        if sg["cut"] or sg["xf"] or not takes_: takes_.append([sg])
        else: takes_[-1].append(sg)
    def dur(tk): return tk[-1]["t1"] - tk[0]["t0"]
    if len(takes_) > 1 and not takes_[0][0]["talk"] and dur(takes_[0]) < 0.5 and takes_[1][0]["talk"]:
        nx = takes_[1][0]; f = takes_[0]
        frz = dict(f[0]); frz.update(t1=f[-1]["t1"], clip=nx["clip"], src0=nx["src0"], speed=0.0, talk=0)
        nx.update(cut=0, xf=0, cost=0.0); takes_[0] = [frz]
    if len(takes_) > 1 and not takes_[-1][0]["talk"] and dur(takes_[-1]) < 0.5 and takes_[-2][-1]["talk"]:
        pv = takes_[-2][-1]; f = takes_[-1]
        end = pv["src0"] + (pv["t1"] - pv["t0"]) * pv["speed"] - 1 / 24
        frz = dict(f[0]); frz.update(t1=f[-1]["t1"], clip=pv["clip"], src0=round(end, 4), speed=0.0, talk=0, cut=0, xf=0, cost=0.0)
        takes_[-1] = [frz]
    return [sg for tk in takes_ for sg in tk]

RECTS = [[0, 0, 1280, 720], [140, 0, 1000, 563], [240, 0, 800, 450]]
pieces = tl["pieces"]
# blocs = suites de pièces « apostle » contiguës de même étiquette
blocks = []
for i, p in enumerate(pieces):
    if p.get("kind") != "apostle": continue
    if blocks and blocks[-1]["idx"][-1] == i - 1 and pieces[i - 1]["label"] == p["label"]: blocks[-1]["idx"].append(i)
    else: blocks.append(dict(idx=[i]))
new_pieces = []; done = set(); rect_i = 0; stats = []
for b in blocks:
    ps = [pieces[i] for i in b["idx"]]
    t0, t1 = ps[0]["t0"], ps[-1]["t1"]
    decor = ps[0]["decor"]
    first = None
    lab = ps[0]["label"]
    for k in ("E2-03", "E2-A3", "E2-A4"):
        if lab.startswith(k): first = k
    final = decor == "EXT" and t0 > 400
    segs = build_block(decor, t0 - V0, t1 - V0, first, final)
    # pièces : coupure à chaque raccord franc, et au plus 4 s par pièce
    cuts = [t0] + [s["t0"] for s in segs[1:] if s["cut"] and s["t0"] - t0 > 0.05] + [t1]
    bounds = []
    for a, c in zip(cuts, cuts[1:]):
        n = max(1, math.ceil((c - a) / 4.0 - 1e-9))
        for j in range(n): bounds.append((a + (c - a) * j / n, a + (c - a) * (j + 1) / n))
    # fusion des pièces trop courtes (< 0,5 s) avec la précédente quand c'est possible
    merged = []
    for a, c in bounds:
        if merged and c - a < 0.5 and (c - merged[-1][0]) <= 4.0 and not any(abs(s["t0"] - a) < 1e-3 and s["cut"] for s in segs):
            merged[-1] = (merged[-1][0], c)
        else: merged.append((a, c))
    for j, (a, c) in enumerate(merged):
        q = dict(ps[0]); q.update(t0=a, t1=c, rect=RECTS[rect_i % 3], segs=[s for s in segs if s["t1"] > a - 0.2 and s["t0"] < c + 0.2],
                                 trans=ps[0]["trans"] if j == 0 else "cut", phrase=ps[0]["phrase"] if j == 0 else "",
                                 sound=ps[0]["sound"] if j == 0 else "")
        rect_i += 1
        new_pieces.append(q)
    done.update(b["idx"])
    stats += [s["cost"] for s in segs[1:] if s["cut"] or s["xf"]]
    hard_in = [s for s in segs[1:] if s["cut"] and not any(abs(s["t0"] - a) < 0.06 for a, _ in merged)]
    if hard_in: print("coupe franche à l'intérieur d'une pièce (fusion) :", [(s["t0"], s["cost"]) for s in hard_in])
out = sorted([p for i, p in enumerate(pieces) if i not in done] + new_pieces, key=lambda p: p["t0"])
for x, y in zip(out, out[1:]): assert abs(x["t1"] - y["t0"]) < 1e-4, (x["label"], y["label"])
tl["pieces"] = out
json.dump(tl, open("timeline.json", "w"), ensure_ascii=False, indent=0)
st = np.array(stats)
print("raccords :", len(st), "fondus invisibles :", int((st <= THR).sum()), "coupes franches :", int((st > THR).sum()))
