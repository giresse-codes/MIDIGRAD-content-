import json, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=4)
a = np.fromfile("voice16k.f32", dtype=np.float32); sr = 16000
CH = [(75.6, 84.0)]
out = {}
for t0, t1 in CH:
    segs, _ = m.transcribe(a[int(t0*sr):int(t1*sr)], language="fr", word_timestamps=True, beam_size=5, vad_filter=False, condition_on_previous_text=False)
    ws = []
    for s in segs:
        for w in s.words: ws.append({"w": w.word, "s": w.start + t0, "e": w.end + t0, "p": w.probability})
    out[f"{t0}-{t1}"] = ws
    print(t0, t1, " ".join(f"{w['w'].strip()}@{w['s']:.2f}" for w in ws), flush=True)
json.dump(out, open("chunks2.json", "w"), ensure_ascii=False)
