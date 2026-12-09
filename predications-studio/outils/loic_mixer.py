"""Mixage « Réponse de l'apôtre » : voix -14 LUFS (crête -1 dBTP) ; piano (sons/musique.mp3, en boucle)
~24 dB sous la voix, fondu d'entrée / de sortie ; un peu plus présent sur la carte de fin.
Variante « Réponses à Loïc » : carte « Prochainement » (3,6 s) facultative avant la carte de fin.
Usage : python3 loic_mixer.py <voix.wav> <data.json> <sortie.wav> [prochain]"""
import json, re, subprocess, sys, os
voix, dj, sortie = sys.argv[1:4]
prochain = len(sys.argv) > 4 and sys.argv[4] == "prochain"
SONS = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../sons"))
fin_voix = json.load(open(dj))["finVoix"]
FIN = fin_voix + 0.8 + 3.6 - 0.2 if prochain else fin_voix + 1.0  # = debutFin() de src/loic/Video.tsx
DUREE = FIN + 8.0  # FIN_DUREE de src/loic/CarteFin.tsx
def mesure(src, extra=""):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", src, "-af", (extra + "," if extra else "") + "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    return json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S).group(0))
m = mesure(voix)
ln = (f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
      f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
mu = float(mesure(f"{SONS}/musique.mp3")["input_i"])
gain = -38 - mu  # musique à -38 LUFS ≈ 24 dB sous la voix (-14 LUFS)
f = (f"[0:a]aresample=48000,{ln},apad=whole_dur={DUREE}[v];"
     f"[1:a]aresample=48000,atrim=0:{DUREE},asetpts=PTS-STARTPTS,volume={gain:.2f}dB,"
     f"volume='if(gte(t,{FIN - 0.5}),2.2,1)':eval=frame,afade=t=in:d=2.5,afade=t=out:st={DUREE - 2.5}:d=2.5[m];"
     f"[v][m]amix=inputs=2:normalize=0:duration=first,atrim=0:{DUREE},alimiter=limit=0.89:level=false[out]")
subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", voix, "-stream_loop", "-1", "-i", f"{SONS}/musique.mp3",
                "-filter_complex", f, "-map", "[out]", "-ac", "2", "-ar", "48000", sortie], check=True)
print(f"musique : {mu:.1f} LUFS → gain {gain:.1f} dB ; durée {DUREE:.2f} s")
