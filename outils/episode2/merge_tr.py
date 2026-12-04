import json
tr = json.load(open("transcript.json")); ch = json.load(open("chunks.json")); ch.update(json.load(open("chunks2.json")))
W = [w for s in tr for w in s["words"] if w["s"] < 420.9]
def C(key, lo=-1, hi=1e9): return [w for w in ch[key] if lo <= w["s"] < hi]
R = [((0, 6.3), C("0-7.5", hi=6.3)),
     ((75.6, 87.5), C("75.6-84.0") + C("82.5-92.0", 84.0, 87.5)),
     ((207.5, 214.5), C("204.5-215.5", 207.5, 214.5)),
     ((288.5, 295.0), C("287.5-297.0", 288.5, 295.0)),
     ((348.5, 351.95), C("346.5-353.5", 348.5, 351.95)),
     ((397.5, 421.4), C("397.5-414.6", hi=414.0) + C("414.0-421.37"))]
for (lo, hi), new in R:
    W = [w for w in W if not (lo <= w["s"] < hi)] + new
W.sort(key=lambda w: w["s"])
m = []
for w in W:
    t = w["w"].strip()
    if m and (t.startswith("'") or t.startswith("-")) and not t.startswith("--"):
        m[-1]["w"] = m[-1]["w"].rstrip() + t; m[-1]["e"] = w["e"]
    else: m.append(dict(w))
json.dump([{"start": m[0]["s"], "end": m[-1]["e"], "text": "", "words": m}], open("transcript_edit.json", "w"), ensure_ascii=False)
print(len(m), "mots")
