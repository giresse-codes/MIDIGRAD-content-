"""Épisode 2 — construit timeline.json, episode2.srt, chapitres.txt et feuille-de-montage.md
à partir de words.json (horodatage par mot de la voix) et vad_edit.json."""
import json, re, unicodedata, math, random
random.seed(7)
FPS = 30
words = json.load(open("words.json"))
vad = json.load(open("vad_edit.json"))
VDUR = 421.37

OUV, ACC, LEAD = 5.0, 5.0, 0.4
V0 = OUV + ACC + LEAD             # la voix commence ici dans la vidéo
def T(v): return round(v + V0, 4)  # temps voix -> temps vidéo

def norm(w):
    w = unicodedata.normalize("NFD", w.lower()); w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)
NW = [norm(x["w"]) for x in words]
_cursor = [0]
def find(phrase, after=None):
    toks = [norm(t) for t in re.findall(r"\S+", phrase) if norm(t)]
    start = _cursor[0] if after is None else after
    for i in range(start, len(NW) - len(toks) + 1):
        if NW[i:i + len(toks)] == toks:
            _cursor[0] = i
            return i
    raise SystemExit(f"introuvable: {phrase!r} après mot {start} ({words[start]['w']} @{words[start]['s']})")
def ws(i): return words[i]["s"]
def we(i): return words[i]["e"]
def at(phrase, **k): return ws(find(phrase, **k))
def end_at(phrase, **k):
    i = find(phrase, **k); n = len([t for t in re.findall(r"\S+", phrase) if norm(t)])
    return we(i + n - 1)

# ------------------------------------------------------------------ plans (clips et images)
FULL = [0, 0, 1280, 720]
S = {}
def shot(name, src, win=(0, 10), kind="clip", rect=FULL, grade="none", fx=(), **kw):
    S[name] = dict(kind=kind, src=src, win=win, rect=rect, grade=grade, fx=list(fx), **kw)
# introduction / souvenir
shot("02", "E2-02", (0, 10), grade="sepia", fx=["souvenir"])
# Caïn et Abel : matin doré puis crépuscule
shot("04", "E2-04", grade="matin", fx=["or"])
shot("05", "E2-05", (0, 5.4), grade="matin", fx=["poussiere"])
shot("06", "E2-06", grade="matin")
shot("06c", "E2-06", rect=[0, 50, 800, 450], grade="matin")          # recadré sur Caïn
shot("06a", "E2-06", rect=[480, 60, 800, 450], grade="matin")        # recadré sur Abel
shot("07", "E2-07", grade="matin", fx=["or"])
shot("08", "E2-08", (0.5, 3.8), rect=[420, 60, 860, 484], grade="chute")  # autel de Caïn, sans le personnage (costume d'Abel)
shot("08i", "E2-08", kind="image", grade="chute", fx=["poussiere"])
shot("09", "E2-09", grade="crepuscule")
shot("10", "E2-10", grade="crepuscule")
shot("11", "E2-11", grade="crepuscule")
# Noé : ciel sombre bleu-gris, puis lumière claire
shot("12", "E2-12", rect=[0, 0, 1280, 720], grade="deluge")
shot("13", "E2-13", grade="desert")
shot("14m", "E2-14", (0, 3.2), grade="desert", fx=["peau"])
shot("14n", "E2-14", (4.5, 10), grade="desert")
shot("15", "E2-15", (0, 5.2), grade="desert", fx=["peau"])
shot("16", "E2-16", (0, 8.5), grade="deluge", fx=["tremble"])
shot("17", "E2-17", grade="deluge", fx=["pluie", "eclairs"])
shot("18", "E2-18", grade="clair")
shot("19", "E2-19", grade="clair", fx=["fumee"])
shot("20", "E2-20", grade="clair")
# Abraham : désert chaud et doré
shot("21", "E2-21", grade="nuit")
shot("22", "E2-22", grade="desert2")
shot("22b", "E2-22b", grade="desert2")
shot("23", "E2-23", kind="image", grade="desert2", fx=["poussiere"])
shot("24", "E2-24", grade="desert2")
shot("25", "E2-25", kind="image", grade="desert2", fx=["poussiere"])
shot("26", "E2-26", kind="image", grade="desert2", fx=["poussiere", "assombrit"], plx=0.018)
shot("26b", "E2-26b", (0, 2.9), grade="desert2", fx=["assombrit"])
shot("26L", "E2-26b", (4.3, 10), grade="desert2", fx=["rayon"])     # Abraham dans la lumière de l'ange
shot("26c", "E2-26b", (6.5, 10), grade="crepuscule")                 # E2-30c : main sur le cœur
shot("27", "E2-27", (2.8, 10), grade="ange", fx=["or"])
shot("27b", "E2-27b", kind="image", grade="ange", fx=["or"])
shot("28", "E2-28", kind="image", grade="desert2", fx=["poussiere"])
shot("29", "E2-29", kind="image", grade="desert2", fx=["poussiere"])
shot("30a", "E2-30a", kind="image", grade="desert2", fx=["or", "fumee"])
shot("30b", "E2-30b", grade="desert2", fx=["or"])
# Égypte : jour poussiéreux, nuit bleue
shot("31", "E2-31", (0, 4.2), grade="egypte", fx=["poussiere"])
shot("31b", "E2-31", (5.5, 10), grade="egypte", fx=["poussiere"])
shot("32", "E2-32", kind="image", grade="egypte")
shot("32z", "E2-32", kind="image", rect=[240, 20, 800, 450], grade="egypte", fx=["eclairs"])
shot("33", "E2-33", grade="egypte")
shot("34", "E2-34", (4.5, 7.4), rect=[200, 0, 800, 450], grade="nuitbleue", fx=["rougedoux"])  # haut de l image : la 3e main (bol) hors cadre
shot("34z", "E2-34", rect=[480, 40, 800, 450], grade="nuitbleue", fx=["rougedoux"])
shot("35", "E2-35", grade="egypte", fx=["peau"], skin_amt=0.25)
shot("36", "E2-36", kind="image", grade="nuitbleue", fx=["ombre"], plx=0.03)
shot("37", "E2-37", grade="egypte", fx=["poussiere"])
shot("37b", "E2-37b", grade="dore", fx=["rougedoux", "or"])
shot("37c", "E2-37c", grade="dore", fx=["or"])
# conclusion : lumière dorée douce
for i in range(4):
    shot(f"38p{i}", "E2-38", (0, 7.0), rect=[max(0, min(480, 160 + 320 * i - 400)), 135, 800, 450], grade="dore", panel=i)
shot("38", "E2-38", (4.5, 9.6), grade="dore")
shot("38f", "E2-38", (0, 7.0), grade="dore", fx=["flou"])
shot("39", "E2-39", grade="dore", fx=["or"])
shot("34acc", "E2-34", (4.5, 7.4), rect=[200, 0, 800, 450], grade="nuitbleue", fx=["rougedoux"])
shot("29acc", "E2-29", kind="image", grade="desert2", fx=["poussiere"])
shot("17acc", "E2-17", grade="deluge", fx=["pluie", "eclairs"])
shot("07acc", "E2-07", grade="matin", fx=["or"])

# décors de l'Apôtre en grand : fenêtres où sa bouche bouge (parole) / reste fermée (silence)
DECOR = {
    "BLEU": dict(talk=[("02-parle-a", 0.0, 9.9), ("02-parle-b", 0.0, 7.6), ("E2-A2b", 4.0, 8.0)],
                 sil=[("02-silence", 0.0, 10.0), ("E2-A2b", 0.3, 3.8)]),
    "VITRAUX": dict(talk=[("E2-A2", 4.0, 8.0), ("E2-A3", 3.0, 5.0), ("E2-A4", 4.0, 7.0)],
                    sil=[("E2-A2", 0.3, 3.8), ("E2-A4", 2.2, 3.8), ("E2-A3", 0.0, 2.5)]),
    "NEF": dict(talk=[("E2-A1", 0.5, 8.0)], sil=[("E2-A1", 8.5, 10.0)]),
    "EXT": dict(talk=[("E2-01", 1.0, 6.0)], sil=[("E2-01", 0.0, 0.8), ("E2-01", 8.5, 10.0)]),
}

MOVES = [(1.00, 1.10, 0, 0, 0, 0), (1.12, 1.02, 0, 0, 0, 0), (1.10, 1.10, -1, 1, 0, 0), (1.10, 1.10, 1, -1, 0, 0),
         (1.04, 1.13, -0.6, 0.6, 0.5, -0.5), (1.12, 1.12, 0, 0, 1, -1), (1.13, 1.03, 0.6, -0.6, -0.4, 0.4), (1.02, 1.12, 0.8, -0.2, 0, 0)]
mv_i = [0]
def next_move():
    m = MOVES[mv_i[0] % len(MOVES)]; mv_i[0] += 1; return list(m)

pieces = []
def add(t0v, sh, label, trans="fade", src=None, speed=1.0, phrase="", sound="", absolute=False, **kw):
    pieces.append(dict(t0=t0v if absolute else T(t0v), shot=sh, label=label, trans=trans, src=src, speed=speed,
                       phrase=phrase, sound=sound, **kw))
def P(phrase, sh, label, **kw):
    t = at(phrase); add(t, sh, label, phrase=kw.pop("ph", phrase), **kw); return t

# ------------------------------------------------------------------ ordre des plans (PROMPT-EPISODE-2, section 3)
# ACC — accroche sans voix
add(OUV + 0.00, "34acc", "ACC porte marquée", trans="flash", src=6.0, absolute=True, phrase="(accroche)", sound="whoosh")
add(OUV + 1.25, "29acc", "ACC le bélier", trans="cut", absolute=True, phrase="(accroche)", sound="agneau")
add(OUV + 2.50, "17acc", "ACC l'arche dans la tempête", trans="cut", src=2.0, absolute=True, phrase="(accroche)", sound="tonnerre")
add(OUV + 3.75, "07acc", "ACC fumée vers la lumière", trans="cut", src=4.0, absolute=True, phrase="(accroche)", sound="magie-lumiere")
# INTRO
add(-LEAD, "BIG:EXT", "E2-01 l'Apôtre devant l'église (salut)", trans="fade", phrase="Bonjour, bien-aimés !", sound="ambiance-ville")
P("La dernière fois", "02", "E2-02 souvenir sépia (habits de peau)", sound="souffle")
P("Un animal a dû mourir", "02", "E2-02 souvenir : un animal a dû mourir", src=6.0, trans="cut", sound="coeur")
P("Aujourd'hui, une question", "BIG:BLEU", "E2-03 l'Apôtre au pupitre", trans="fade", first="E2-03")
# HÉBREUX 9:22
P("Pourquoi a-t-il fallu du sang", "BIG:VITRAUX", "E2-A2 l'Apôtre ouvre la Bible / parle", trans="fade")
P("premier acte de pardon", "02", "E2-02 sépia : premier acte de pardon", src=2.0, trans="flash", sound="magie-lumiere")
P("Genèse, chapitre trois, verset vingt et un", "02", "E2-02 sépia (carte Gn 3:21)", src=4.0, trans="cut")
P("Seulement, ils n'ont pas compris", "BIG:NEF", "E2-A1 l'Apôtre en grand (nef)", trans="fade")
# CAÏN ET ABEL
P("Adam et Ève ont eu deux fils", "04", "E2-04 Abel berger", sound="agneau", ph="deux fils")
P("Caïn et Abel", "05", "E2-05 Caïn laboureur", trans="cut", src=0.5)
P("Abel fut berger", "04", "E2-04 Abel et l'agneau", src=5.0, sound="agneau")
P("Caïn fut laboureur", "05", "E2-05 Caïn laboure", trans="cut", src=1.5, sound="travail-terre")
P("Un jour, chacun apporte", "06", "E2-06 les deux offrandes", src=0.0)
P("Caïn apporte des fruits", "06c", "E2-06 recadré sur Caïn", trans="cut", src=1.0)
P("Abel apporte les premiers-nés", "06a", "E2-06 recadré sur Abel", trans="cut", src=2.5, sound="agneau")
P("L'Éternel porta un regard favorable", "07", "E2-07 la fumée d'Abel monte vers la lumière", trans="flash", src=1.0, sound="magie-lumiere")
P("mais il ne porta pas", "08", "E2-08 l'offrande de Caïn (fumée rabattue)", src=0.5, sound="vent-fort")
P("Pourquoi ? La Bible nous répond", "BIG:VITRAUX", "E2-A3 l'Apôtre : « Pourquoi ? »", trans="cut", first="E2-A3", ph="Pourquoi ?")
P("C'est par la foi qu'Abel", "07", "E2-07 (carte Hé 11:4)", src=3.0)
P("Abel est venu avec foi", "07", "E2-07 Abel prie", src=5.5, trans="cut")
P("avec le sang d'un agneau", "06a", "E2-06 Abel et son agneau", src=5.0, sound="agneau")
P("Mais Caïn s'est irrité", "09", "E2-09 Caïn irrité", src=2.5, sound="vent-fort")
P("La jalousie", "09", "E2-09 la jalousie (gros plan)", src=6.0, trans="cut")
P("il s'est levé contre son frère", "10", "E2-10 les deux frères au crépuscule", src=1.0)
P("Le premier meurtre", "11", "E2-11 le champ vide (rien n'est montré)", sound="vent-doux")
P("Abel offrit ce qui plaisait", "07", "E2-07 la lumière sur l'offrande d'Abel", trans="flash", src=6.0)
P("Le même verset", "07", "E2-07 (carte Hé 11:4)", src=7.0, trans="cut")
P("le modèle que Dieu avait manifesté", "02", "E2-02 sépia : le modèle", src=5.0, trans="flash")
P("Genèse, chapitre quatre, verset quatre", "04", "E2-04 (carte Gn 4:4)", src=6.0)
P("Mais Caïn a offert tout ce qui était beau", "05", "E2-05 Caïn et la terre", src=0.0)
P("Car Dieu avait dit à Adam", "02", "E2-02 sépia (carte Gn 3:17)", src=7.0)
P("Et Genèse, chapitre quatre, verset trois", "08i", "E2-08 image : Caïn et ses fruits (carte Gn 4:3)")
P("Or Abel n'a rien fait", "04", "E2-04 Abel", src=0.0)
P("il a offert à Dieu le sang", "07", "E2-07 l'offrande d'Abel", src=2.0, trans="flash")
P("Lévitique, chapitre dix-sept", "07", "E2-07 (carte Lv 17:11)", src=7.5, trans="cut")
P("Vous voyez, bien-aimés", "11", "E2-11 le champ vide au crépuscule", src=4.0)
P("grandit maintenant", "BIG:BLEU", "Apôtre en grand (pupitre)", trans="fade")
# NOÉ
P("Les années passent", "12", "E2-12 la ville violente, de loin", sound="foule")
P("L'Éternel vit que la méchanceté", "12", "E2-12 (carte Gn 6:5)", src=5.0, trans="cut")
P("Mais un homme trouve grâce", "13", "E2-13 Noé", trans="flash", src=0.0, sound="magie-lumiere")
P("Dieu lui demande de construire", "13", "E2-13 l'arche en construction", src=5.5, trans="cut", sound="travail-terre")
P("Pendant des années, Noé construit", "14n", "E2-14 Noé construit", sound="travail-terre")
P("pendant que les autres se moquent", "14m", "E2-14 les moqueurs (peau corrigée)", trans="cut", sound="foule")
P("Puis les animaux entrent", "15", "E2-15 les animaux entrent deux par deux", sound="agneau+elephant")
P("La porte se ferme", "16", "E2-16 la porte se ferme (secousse)", src=5.0, sound="tonnerre", shake=0.5)
P("Et la pluie tombe", "17", "E2-17 l'arche dans la tempête", src=0.0, sound="tonnerre")
P("Quand les eaux se retirent", "18", "E2-18 la colombe, la lumière revient", trans="flash", src=0.0, sound="ailes")
P("Noé bâtit un autel", "19", "E2-19 l'autel de Noé (carte Gn 8:20)", src=0.0, sound="feu")
P("Avant de bâtir sa maison", "19", "E2-19 Noé prie devant l'autel", src=5.0, trans="cut")
P("Et Dieu fait une alliance", "20", "E2-20 l'arc-en-ciel apparaît", src=1.5, trans="flash", sound="magie-lumiere")
# ABRAHAM
P("Bien plus tard", "21", "E2-21 Abraham sous les étoiles", src=0.0, sound="vent-doux")
P("Abraham. Et un jour", "21", "E2-21 Abraham (gros plan)", src=4.5, trans="cut", ph="Abraham")
P("Prends ton fils", "21", "E2-21 (carte Gn 22:2)", src=7.0, trans="cut")
P("Abraham se lève de bon matin", "22b", "E2-22b Abraham à l'aube", trans="flash", src=0.0)
P("Ils marchent trois jours", "22", "E2-22 le départ avec l'âne", src=2.0, sound="pas-herbe")
P("Isaac porte le bois", "23", "E2-23 image : la marche, Isaac porte le bois", sound="pas-herbe")
P("il pose une question", "24", "E2-24 Isaac interroge son père", src=0.0)
P("Abraham répond", "25", "E2-25 image : Abraham ému")
P("Dieu se pourvoira lui-même", "22b", "E2-22b Abraham, regard vers le ciel", src=5.5, trans="flash")
t_haut = P("Arrivé en haut", "26", "E2-26 image : en haut de la montagne (zoom lent vers Abraham)", sound="vent-doux")
t_main = P("Il lève la main", "26b", "E2-26b Abraham main levée (le ciel s'assombrit)", src=0.0, trans="cut")
t_ange = P("Et l'ange de l'Éternel", "26L", "E2-26b la lumière de l'ange (rayon doré)", trans="flash", src=4.3, sound="magie-lumiere")
P("Abraham ! Abraham !", "27", "E2-27 l'ange", src=3.0, trans="flash", sound="ailes")
P("N'avance pas ta main", "27b", "E2-27b image : l'ange arrête Abraham", trans="cut")
P("sur l'enfant", "28", "E2-28 image : Isaac sain et sauf", trans="fade")
P("Abraham lève les yeux", "26L", "E2-26b gros plan : Abraham lève les yeux", src=7.0, trans="cut")
P("un bélier retenu", "29", "E2-29 image : le bélier, cornes dans le buisson", sound="agneau")
P("Le bélier meurt à la place", "30a", "E2-30a image : le bélier sur l'autel, fumée", sound="feu")
P("Retenez bien ce mot", "BIG:VITRAUX", "E2-A4 l'Apôtre : « à la place »", trans="fade", first="E2-A4")
P("Dieu, ici, cherchait", "26c", "E2-30c Abraham main sur le cœur", trans="fade")
P("Le sacrifice n'est pas l'acte", "BIG:BLEU", "Apôtre en grand : « le sacrifice n'est pas l'acte »", trans="fade")
P("Le premier livre de Samuel", "30b", "E2-30b prière de dos (carte 1 S 15:22)", src=0.0)
P("Isaac fut sacrifié au travers", "30a", "E2-30a image : le bélier sur l'autel")
P("Genèse, chapitre vingt-deux, verset treize", "29", "E2-29 image (carte Gn 22:13)", trans="cut")
P("Isaac fut sacrifié dans le cœur", "28", "E2-28 image : le père et le fils")
P("Genèse, chapitre vingt-deux, verset douze", "22b", "E2-22b Abraham (carte Gn 22:12)", src=3.0)
P("Et Hébreux, chapitre onze, verset dix-sept", "30b", "E2-30b prière (carte Hé 11:17)", src=4.0)
# ÉGYPTE
P("Des siècles plus tard", "31", "E2-31 les esclaves en Égypte", src=0.0, sound="foule")
P("esclaves en Égypte", "31b", "E2-31 esclaves (fouet hors champ)", src=5.5, trans="cut")
P("Le pharaon refuse", "32", "E2-32 image : Pharaon refuse", sound="feu")
P("une dernière plaie", "32z", "E2-32 image serrée : la dernière plaie", trans="cut", sound="tonnerre")
P("Chaque famille d'Israël", "33", "E2-33 la famille et l'agneau", src=0.0, sound="agneau")
P("un agneau sans défaut", "33", "E2-33 l'agneau sans défaut", src=5.0, trans="cut")
P("et mettre de son sang", "34", "E2-34 le sang sur les poteaux", src=2.0)
P("et le linteau", "34", "E2-34 le linteau", src=6.0, trans="cut")
P("Ils mangent le repas debout", "35", "E2-35 le repas, prêts à partir", src=0.0)
P("Cette nuit-là", "36", "E2-36 image : la rue la nuit, l'ombre passe", trans="fade", sound="vent-fort")
P("Mais Dieu avait dit", "36", "E2-36 image (carte Ex 12:13)", trans="cut")
P("Ce n'était pas la qualité", "35", "E2-35 la famille", src=5.0)
P("C'était le sang sur la porte", "34z", "E2-34 gros plan sur la porte", src=7.0, trans="flash")
P("Et au matin", "37", "E2-37 le peuple sort d'Égypte", src=0.0, sound="foule")
P("libre", "37", "E2-37 libre", src=6.0, trans="cut")
P("Attendons un peu", "BIG:VITRAUX", "E2-A4 l'Apôtre : « Qu'est-ce que j'ai dit ? »", trans="fade", first="E2-A4")
P("l'obéissance, la foi et la croyance", "37b", "E2-37b la porte à l'aube", trans="fade")
P("le pardon éternel", "37c", "E2-37c la croix dans la lumière", trans="flash", sound="magie-lumiere")
# CONCLUSION
P("Alors, bien-aimés, qu'avons-nous vu", "BIG:VITRAUX", "E2-A3 l'Apôtre : « qu'avons-nous vu ? »", trans="fade", first="E2-A3")
P("Abel et son agneau", "38p0", "E2-38 panneau 1 : Abel et son agneau", src=0.0, sound="whoosh")
P("Noé et son autel", "38p1", "E2-38 panneau 2 : Noé et son autel", src=1.5, trans="cut")
P("Abraham et le bélier", "38p2", "E2-38 panneau 3 : Abraham et le bélier", src=3.0, trans="cut")
P("L'Égypte et le sang", "38p3", "E2-38 panneau 4 : l'Égypte et le sang", src=4.5, trans="cut")
P("une vie est donnée", "38", "E2-38 la lumière monte", src=5.6, trans="fade", sound="magie-lumiere")
P("La Bible le résume ainsi", "39", "E2-39 l'agneau (carte Hé 9:22)", src=0.0, trans="fade")
P("Mais tous ces sacrifices", "38f", "E2-38 flouté : recommencés", src=0.0)
P("Ils montraient du doigt", "37c", "E2-37c la croix", src=5.0, trans="flash")
P("Un jour, Dieu se pourvoirait", "39", "E2-39 l'agneau de Dieu", src=5.0, trans="flash", sound="agneau")
# FIN
P("Dans le prochain épisode", "BIG:NEF", "E2-A1 l'Apôtre en grand (prochain épisode)", trans="fade")
P("Si vous avez des questions", "BIG:BLEU", "Apôtre au pupitre + carte contacts", trans="fade")
P("Merci d'avoir regardé", "BIG:EXT", "E2-A5 (E2-01) l'Apôtre devant l'église, main sur le cœur", trans="fade", final=True)

# ------------------------------------------------------------------ fins de pièces + découpe en plans de 2 à 4 s
VEND = T(VDUR) + 0.3
FIN0 = VEND
pieces.sort(key=lambda p: p["t0"])
for i, p in enumerate(pieces):
    p["t1"] = pieces[i + 1]["t0"] if i + 1 < len(pieces) else FIN0

# piste de l'Apôtre en grand (segments parole / silence pilotés par la VAD)
speech = vad["speech"]
segs_v = []
cur = list(speech[0])
for s, e in speech[1:]:
    if s - cur[1] <= 0.35: cur[1] = e
    else: segs_v.append(cur); cur = [s, e]
segs_v.append(cur)

def talk_intervals(v0, v1):
    """Découpe [v0, v1] (temps voix) en intervalles (début, fin, parle?)."""
    out = []; t = v0
    for s, e in segs_v:
        if e <= t: continue
        if s >= v1: break
        if s > t: out.append([t, min(s, v1), False])
        out.append([max(s, t), min(e, v1), True]); t = min(e, v1)
    if t < v1: out.append([t, v1, False])
    return [x for x in out if x[1] - x[0] > 1e-3]

big_ctr = {}
def big_segs(decor, v0, v1, first=None, final=False):
    D = DECOR[decor]; segs = []
    k = big_ctr.setdefault(decor, [0, 0])
    used_first = False
    for a, b, talk in talk_intervals(v0, v1):
        t = a
        while t < b - 1e-6:
            if talk:
                pool = D["talk"]
                if final and b > v1 - 4.0:
                    pool = [("E2-01", 6.0, 8.4)]  # main sur le cœur pour la dernière phrase
                if first and not used_first:
                    cand = [x for x in pool if x[0] == first]
                    c = cand[0] if cand else pool[k[0] % len(pool)]
                    used_first = True
                else:
                    c = pool[k[0] % len(pool)]; k[0] += 1
            else:
                pool = D["sil"]
                if first and not used_first:
                    cand = [x for x in pool if x[0] == first]
                    c = cand[0] if cand else pool[k[1] % len(pool)]
                else:
                    c = pool[k[1] % len(pool)]; k[1] += 1
            n, wa, wb = c
            L = min(b - t, wb - wa - 0.05)
            sp = 1.0
            if b - t > L and (b - t) - L < 0.6 and (b - t) * 0.85 <= wb - wa:  # évite un micro-segment : léger ralenti
                L = b - t; sp = (wb - wa - 0.05) / L
            s0 = round(random.uniform(wa, max(wa, wb - L * sp - 0.05)), 3)
            segs.append(dict(t0=T(t), t1=T(t + L), clip=n, src0=s0, speed=round(sp, 3), talk=int(talk)))
            t += L
    return segs

out = []
APO_RECTS = [[0, 0, 1280, 720], [140, 0, 1000, 563], [240, 0, 800, 450]]
for p in pieces:
    L = p["t1"] - p["t0"]
    sh = p["shot"]
    if sh.startswith("BIG:"):
        decor = sh[4:]
        segs = big_segs(decor, p["t0"] - V0, p["t1"] - V0, p.get("first"), p.get("final", False))
        n = max(1, math.ceil(L / 3.6))
        for j in range(n):
            a, b = p["t0"] + L * j / n, p["t0"] + L * (j + 1) / n
            out.append(dict(kind="apostle", t0=a, t1=b, rect=APO_RECTS[(len(out) + j) % 3], move=next_move(),
                            segs=[s for s in segs if s["t1"] > a - 0.2 and s["t0"] < b + 0.2],
                            trans=p["trans"] if j == 0 else "cut", label=p["label"], phrase=p["phrase"] if j == 0 else "",
                            sound=p["sound"] if j == 0 else "", grade="none", decor=decor))
        continue
    d = S[sh]
    n = 1 if L <= 4.0 else math.ceil(L / 3.5)
    a_, b_ = d["win"]
    pos = None
    for j in range(n):
        t0, t1 = p["t0"] + L * j / n, p["t0"] + L * (j + 1) / n
        l = t1 - t0
        q = dict(kind=d["kind"], t0=t0, t1=t1, grade=d["grade"], fx=list(d["fx"]), rect=list(d["rect"]), move=next_move(),
                 trans=p["trans"] if j == 0 else ("fade" if j % 2 else "cut"), label=p["label"] + (f" (suite {j})" if j else ""),
                 phrase=p["phrase"] if j == 0 else "", sound=p["sound"] if j == 0 else "", shot=sh)
        for kx in ("plx", "skin_amt", "panel"):
            if kx in d: q[kx] = d[kx]
        if d["kind"] == "image":
            q["image"] = d["src"]
            if j % 2 == 1:  # variation de cadrage sur la suite d'une image
                q["rect"] = [160, 60, 960, 540]
        else:
            q["clip"] = d["src"]
            sp = p.get("speed", 1.0)
            need = l * sp + 0.15
            if j == 0 and p["src"] is not None: s0 = max(a_, min(p["src"], b_ - 0.1))
            elif pos is not None: s0 = pos
            else: s0 = a_
            if s0 + need > b_:
                if b_ - a_ >= need: s0 = max(a_, min(s0, b_ - need))
                else:
                    s0 = a_; sp = max(0.45, (b_ - a_ - 0.1) / l)
                    if l * sp > b_ - a_: print("ATTENTION fenêtre trop courte", sh, round(l, 2))
            pos = s0 + l * sp
            if pos > b_ - 0.5: pos = None
            q["src0"] = round(s0, 3); q["speed"] = round(sp, 3)
        if "assombrit" in q["fx"]: q["dark_t"] = T(t_main)
        if "rayon" in q["fx"]: q["ray_t"] = max(t0, T(t_ange) - 0.1)
        if "tremble" in q["fx"]: q["shake_t"] = t0 + p.get("shake", 0.0) if j == 0 else -1
        out.append(q)

# ------------------------------------------------------------------ piste du médaillon (banque de l'épisode 1)
apostle = []
TALK = {"02-parle-a": (0.0, 9.9), "02-parle-b": (0.0, 7.6)}
names = list(TALK); ti = 0
def talk_piece(t0, t1):
    global ti
    t = t0
    while t < t1 - 1e-6:
        n = names[ti % 2]; ti += 1
        a, b = TALK[n]
        L = min(t1 - t, b - a - 0.2)
        s0 = round(random.uniform(a, max(a, b - L - 0.05)), 3)
        apostle.append(dict(t0=T(t), t1=T(t + L), clip=n, src0=s0, talk=1)); t += L
apostle.append(dict(t0=0.0, t1=T(segs_v[0][0]), clip="02-silence", src0=0.0, talk=0))
for i, (s, e) in enumerate(segs_v):
    talk_piece(s, e)
    nxt = segs_v[i + 1][0] if i + 1 < len(segs_v) else VDUR + 12
    apostle.append(dict(t0=T(e), t1=T(nxt), clip="02-silence", src0=round(random.uniform(0, 4), 3), talk=0))
fixed = []
for a in apostle:
    if a["clip"] == "02-silence" and a["t1"] - a["t0"] > 9.5:
        t = a["t0"]
        while t < a["t1"]:
            L = min(9.0, a["t1"] - t); fixed.append(dict(a, t0=t, t1=t + L, src0=0.3)); t += L
    else: fixed.append(a)
apostle = fixed

# ------------------------------------------------------------------ titres
_cursor[0] = 0
TITLES = []
def title(ph, lines, dur=2.8, center=False):
    t = at(ph); TITLES.append(dict(t0=T(t), t1=T(t) + dur, lines=lines, center=center))
title("pourquoi fallait-il du sang", ["LE SANG DES SACRIFICES"], 3.0)
title("Adam et Ève ont eu deux fils", ["CAÏN ET ABEL"], 2.8)
title("Les années passent", ["NOÉ ET L'ARCHE"], 2.8)
title("Bien plus tard", ["ABRAHAM ET ISAAC"], 2.8)
title("à la place. Quelqu'un", ["À LA PLACE"], 2.6)
title("Des siècles plus tard", ["LA NUIT DE LA PÂQUE"], 2.8)
title("Un jour, Dieu se pourvoirait", ["L'AGNEAU DE DIEU"], 3.2)
TITLES.append(dict(t0=OUV + 0.15, t1=OUV + 2.95, lines=["POURQUOI FALLAIT-IL", "DU SANG ?"], center=True))
TITLES.append(dict(t0=OUV + 3.0, t1=OUV + ACC - 0.1, lines=["LE PARDON DIVIN", "ÉPISODE 2"], center=True))

# ------------------------------------------------------------------ cartes de versets (texte = texte de la voix off, Louis Segond 1910)
REF = open("ref.txt").read()
def quote_after(marker, nth=1):
    i = -1
    for _ in range(nth): i = REF.index(marker, i + 1)
    j = REF.index("«", i); k = REF.index("»", j)
    return REF[j:k + 1]
CARDS = []
_cursor[0] = 0
def card(ref, ph_start, text, minimum=4.0, maximum=6.0):
    s = at(ph_start)
    last = [t for t in re.findall(r"\S+", text) if norm(t)][-3:]
    j = find(" ".join(last), after=_cursor[0]); e = we(j + len(last) - 1)
    t0, t1 = T(s), T(e) + 0.5
    if t1 - t0 < minimum: t1 = t0 + minimum
    t1 = min(t1, max(t0 + maximum, T(e) + 0.3))
    CARDS.append(dict(t0=t0, t1=t1, ref=ref, text=text, end_word=T(e)))
card("HÉBREUX 9:22", "Sans effusion de sang", quote_after("Hébreux, chapitre neuf, verset vingt-deux"))
card("GENÈSE 3:21", "L'Éternel Dieu fit à Adam", quote_after("Genèse, chapitre trois, verset vingt et un"))
card("HÉBREUX 11:4", "C'est par la foi qu'Abel", quote_after("Hébreux, chapitre onze, verset quatre"))
card("HÉBREUX 11:4", "C'est par elle", quote_after("Le même verset"))
card("GENÈSE 4:4", "Et Abel, de son côté", quote_after("Genèse, chapitre quatre, verset quatre"))
card("GENÈSE 3:17", "Le sol sera maudit", quote_after("Genèse, chapitre trois, verset dix-sept"))
card("GENÈSE 4:3", "Caïn fit à l'Éternel", quote_after("Genèse, chapitre quatre, verset trois"))
card("LÉVITIQUE 17:11", "Car l'âme de la chair", quote_after("Lévitique"))
card("GENÈSE 6:5", "L'Éternel vit que la méchanceté", quote_after("Les années passent"))
card("GENÈSE 8:20", "Noé bâtit un autel", quote_after("la première chose que fait Noé"))
card("GENÈSE 22:2", "Prends ton fils", quote_after("la chose la plus difficile"))
card("1 SAMUEL 15:22", "Voici, l'obéissance", quote_after("Samuel"))
card("GENÈSE 22:13", "Abraham alla prendre", quote_after("verset treize"))
card("GENÈSE 22:12", "Je sais maintenant", quote_after("verset douze"))
card("HÉBREUX 11:17", "C'est par la foi qu'Abraham", quote_after("Hébreux, chapitre onze, verset dix-sept"))
card("EXODE 12:13", "Le sang vous servira", quote_after("Mais Dieu avait dit"))
card("HÉBREUX 9:22", "Sans effusion de sang", quote_after("La Bible le résume ainsi"), minimum=5.5, maximum=7.0)

# ------------------------------------------------------------------ sous-titres
KW = {"SANG", "PARDON", "DIEU", "SACRIFICE", "SACRIFICES", "AGNEAU", "ABEL", "CAÏN", "NOÉ", "ABRAHAM", "ISAAC", "BÉLIER", "FOI",
      "OBÉISSANCE", "AUTEL", "ARCHE", "ÉGYPTE", "PORTE", "PLACE", "VIE", "MORT", "PÉCHÉ", "JÉSUS-CHRIST", "BIEN-AIMÉS",
      "OFFRANDE", "ALLIANCE", "PÂQUE", "SIGNE", "LIBRE", "HOLOCAUSTE", "TALLA", "BÉNIS", "WHATSAPP"}
subs = []; cur = []
def flush():
    global cur
    if not cur: return
    subs.append(dict(s=cur[0]["s"], e=cur[-1]["e"], text=" ".join(w["w"] for w in cur))); cur = []
for i, w in enumerate(words):
    if cur and (w["s"] - cur[-1]["e"] > 0.45 or len(" ".join(x["w"] for x in cur + [w])) > 52): flush()
    cur.append(w)
    if re.search(r"[.!?…»:;]$", w["w"]) and len(" ".join(x["w"] for x in cur)) > 18: flush()
flush()
def split2(txt):
    up = txt.upper()
    if len(up) <= 26: return [up]
    ws_ = up.split(" "); best = None
    for k in range(1, len(ws_)):
        a, b = " ".join(ws_[:k]), " ".join(ws_[k:])
        sc = abs(len(a) - len(b))
        if best is None or sc < best[0]: best = (sc, [a, b])
    return best[1]
SUBS = []
for i, s in enumerate(subs):
    t1 = s["e"] + 0.25
    if i + 1 < len(subs): t1 = min(t1, subs[i + 1]["s"])
    lines = split2(s["text"])
    kw = [k for k in KW if any(k == re.sub(r"[.,;:!?«»\"… ]", "", x) for ln in lines for x in ln.split(" "))]
    SUBS.append(dict(t0=T(s["s"]), t1=T(t1), lines=lines, kw=kw, text=s["text"]))

# ------------------------------------------------------------------ carte contacts (synchronisée sur la lecture des numéros)
_cursor[0] = 0
c0 = at("Si vous avez des questions")
wa0 = at("plus deux cent trente-sept, six,")
wa1 = end_at("quatre-vingts, quatre-vingt-dix.")
call0 = at("plus deux cent trente-sept, six cent")
call1 = end_at("neuf cent quatre-vingt-dix-neuf.")
c1 = end_at("aussi à l'écran.")
CONTACTS = dict(t0=T(c0), t1=T(c1) + 0.6, wa0=T(wa0), wa1=T(wa1), call0=T(call0), call1=T(call1))

# médaillon : visible sur tous les plans du récit (pas sur l'Apôtre en grand, ni pendant les cartes)
MED = []; cur_t = None
for p in out:
    if p["t0"] < V0 - 0.5: continue
    if p.get("kind") == "apostle":
        if cur_t is not None: MED.append(dict(t0=cur_t, t1=p["t0"])); cur_t = None
    elif cur_t is None: cur_t = p["t0"]
if cur_t is not None: MED.append(dict(t0=cur_t, t1=FIN0))

SPECIALS = [dict(t0=0, t1=OUV, kind="logo"),
            dict(t0=FIN0, t1=FIN0 + 3.0, kind="endcard", lines=["À SUIVRE :", "ÉPISODE 3", "LE DÉSERT ET LE TABERNACLE"]),
            dict(t0=FIN0 + 3.0, t1=FIN0 + 8.0, kind="logo_close", fadeout=True)]
DUR = round(round((FIN0 + 8.0) * FPS) / FPS, 4)

tl = dict(pieces=out, apostle=apostle, medallion=MED, titles=TITLES, cards=CARDS, subs=SUBS, specials=SPECIALS,
          contacts=CONTACTS, duration=DUR, V0=V0, story0=V0)
json.dump(tl, open("timeline.json", "w"), ensure_ascii=False, indent=0)

# ------------------------------------------------------------------ SRT, chapitres, feuille de montage
def ts(x):
    ms = int(round(x * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
with open("episode2.srt", "w") as f:
    n = 1
    f.write(f"{n}\n{ts(OUV + 0.15)} --> {ts(OUV + 2.95)}\nPOURQUOI FALLAIT-IL\nDU SANG ?\n\n"); n += 1
    for s in SUBS:
        f.write(f"{n}\n{ts(s['t0'])} --> {ts(s['t1'])}\n" + "\n".join(split2(s['text'])) + "\n\n"); n += 1
    f.write(f"{n}\n{ts(FIN0)} --> {ts(FIN0 + 3)}\nÀ SUIVRE : ÉPISODE 3\nLE DÉSERT ET LE TABERNACLE\n\n")
_cursor[0] = 0
CH = [("Introduction", 0.0), ("Pourquoi le sang ?", T(at("Pourquoi a-t-il fallu du sang"))),
      ("Caïn et Abel", T(at("Adam et Ève ont eu deux fils"))), ("Noé et l'arche", T(at("Les années passent"))),
      ("Abraham et Isaac", T(at("Bien plus tard"))), ("La nuit de la Pâque", T(at("Des siècles plus tard"))),
      ("Conclusion", T(at("Alors, bien-aimés, qu'avons-nous vu")))]
def mmss(x): return f"{int(x // 60):02d}:{int(x % 60):02d}"
def mmssf(x): return f"{int(x // 60):02d}:{int(x % 60):02d}.{int(round((x % 1) * 30)) % 30:02d}"
with open("chapitres.txt", "w") as f:
    for n_, t_ in CH: f.write(f"{mmss(t_)} {n_}\n")
with open("feuille-de-montage.md", "w") as f:
    f.write("# Feuille de montage — épisode 2 « Le sang des sacrifices »\n\n")
    f.write(f"Temps de la vidéo (mm:ss.images à 30 i/s). La voix commence à {V0:.2f} s dans la vidéo : temps vidéo = temps voix + {V0:.2f} s.\n")
    f.write("Chaque plan commence sur le premier mot de sa phrase (horodatage faster-whisper large-v3, par mot) ; les transitions démarrent 3 images avant.\n\n")
    f.write("| Temps vidéo | Temps voix | Phrase (mot déclencheur) | Plan | Source | Effet | Son |\n|---|---|---|---|---|---|---|\n")
    for p in out:
        if not p.get("phrase"): continue
        if p.get("kind") == "clip": src = f"{p['clip']} @{p['src0']}s ×{p['speed']}"
        elif p.get("kind") == "image": src = f"images/{p['image']}.jpg (animée)"
        else: src = "Apôtre en grand (" + ", ".join(sorted({s['clip'] for s in p['segs']})) + ")"
        eff = ", ".join([p.get("trans", "")] + p.get("fx", []) + ([] if p.get("grade") in (None, "none") else [p["grade"]]))
        tv = p['t0'] - V0
        f.write(f"| {mmssf(p['t0'])} | {tv:7.2f} | {p.get('phrase','')} | {p['label']} | {src} | {eff} | {p.get('sound','')} |\n")
    f.write("\n## Titres\n\n| Temps | Titre |\n|---|---|\n")
    for x in sorted(TITLES, key=lambda x: x["t0"]): f.write(f"| {mmssf(x['t0'])} | {' '.join(x['lines'])} |\n")
    f.write("\n## Cartes de versets\n\n| Début | Fin | Référence | Texte |\n|---|---|---|---|\n")
    for c in CARDS: f.write(f"| {mmssf(c['t0'])} | {mmssf(c['t1'])} | {c['ref']} | {c['text']} |\n")
    f.write(f"\n## Carte contacts\n\nApparition {mmssf(CONTACTS['t0'])} ; WhatsApp affiché à {mmssf(CONTACTS['wa0'])} (lu jusqu'à {mmssf(CONTACTS['wa1'])}) ; "
            f"appel affiché à {mmssf(CONTACTS['call0'])} (lu jusqu'à {mmssf(CONTACTS['call1'])}) ; disparition {mmssf(CONTACTS['t1'])}.\n")
json.dump(dict(CH=CH, FIN0=FIN0, DUR=DUR, V0=V0), open("meta.json", "w"))
print("pièces", len(out), "apôtre", len(apostle), "sous-titres", len(SUBS), "durée", round(DUR, 2))
lens = [p["t1"] - p["t0"] for p in out]
print("plan min/max", round(min(lens), 2), round(max(lens), 2))
for p in out:
    if p["t1"] - p["t0"] < 1.5: print("court:", round(p["t1"] - p["t0"], 2), p["label"])
