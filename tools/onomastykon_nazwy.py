# -*- coding: utf-8 -*-
"""Wspólne funkcje onomastykonu: dopasowanie nazw TIPNR do Hitchcocka oraz transliteracja angielskich nazw na polski."""
import re, collections

def norm(n):
    s = n.lower().replace("-", "").replace(" ", "").replace("ph", "f").replace("ch", "k").replace("c", "k")
    s = s[:1] + s[1:].replace("h", "")
    s = s.replace("y", "i").replace("j", "i")
    s = re.sub(r"(.)\1+", r"\1", s)
    return s.replace("ae", "e").replace("oe", "e")

MIEJSCE_RE = re.compile(r"^(a |an |the )?(city|town|village|place|river|mountain|mount|valley|brook|well|fountain|country|land|region|sea|lake|plain|desert|wilderness|field|fortress|island|hill|stream|wall|gate|tower|spring|pool|garden|forest|wood)\b", re.I)

def wybierz(nazwa_hitch, lista, jest_miejscem):
    """Gdy w Hitchcocku jest kilka haseł o tej samej nazwie: osoba -> pierwsze nie opisujące miejsca; miejsce -> pierwsze opisujące miejsce."""
    idx = list(range(len(lista)))
    prefer = [i for i in idx if bool(MIEJSCE_RE.match(lista[i])) == jest_miejscem]
    return (prefer or idx)[0]

class Hitchcock:
    def __init__(self, wiersze):
        self.h = collections.defaultdict(list)
        for name, meaning in wiersze:
            self.h[name].append(meaning)
        self.lc = {n.lower(): n for n in self.h}
        self.nh = collections.defaultdict(set)
        for n in self.h:
            self.nh[norm(n)].add(n)

    def znajdz(self, nazwa, jest_miejscem):
        """-> (klucz 'Nazwa#i', angielskie znaczenie, rodzaj dopasowania) albo None"""
        n = self.lc.get(nazwa.lower())
        rodzaj = "dokładne"
        if n is None:
            c = self.nh.get(norm(nazwa))
            if c and len(c) == 1:
                n = next(iter(c))
                if n[:1].lower() != nazwa[:1].lower():
                    return None
                rodzaj = "podobna pisownia"
            else:
                return None
        i = wybierz(n, self.h[n], jest_miejscem)
        return f"{n}#{i}", self.h[n][i], rodzaj

# --- transliteracja angielskiej pisowni na polską (do ręcznej korekty)
def _tw(w):
    s = w.replace("’", "").replace("'", "").lower()
    s = re.sub(r"^beth(?=[a-z])", "bet", s)
    for a, b in [("kiriath", "kiriat"), ("ramoth", "ramot"), ("hazar", "chasar"), ("ch", "\u00a7"), ("sh", "sz"), ("kh", "ch"), ("ph", "f"),
                 ("th", "t"), ("tz", "c"), ("ts", "c"), ("qu", "ku"), ("y", "j"), ("q", "k"), ("x", "ks"), ("v", "w")]:
        s = s.replace(a, b)
    s = s.replace("c", "k")
    s = re.sub(r"^rh", "r", s)
    s = re.sub(r"^h", "\u00a7", s)
    s = re.sub(r"h(?=[aeiouj])", "\u00a7", s)
    s = s.replace("h", "").replace("\u00a7", "ch")
    return s.capitalize()

def translit(n):
    n = re.sub(r"\s+\d+$", "", n)
    return " ".join("-".join(_tw(p) for p in w.split("-")) for w in n.split())
