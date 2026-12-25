#!/usr/bin/env python3
"""
Analisi didattica dei testi di Respira (per la verifica in documentazione/verifica/).

Legge:
  - collaudo/risultati.json   (le schermate così come compaiono giocando, nell'ordine, con la tappa)
  - i testi del gioco         (con: node strumenti/estrai_testi.js)

Misura:
  1. Leggibilità Gulpease di ogni schermata e media per capitolo (indice italiano, 0-100:
     sotto 80 è difficile per chi ha la licenza elementare, sotto 60 per chi ha la licenza media).
  2. Carico di lettura per capitolo: schermate, parole, parole per schermata.
  3. Domande: quante, dove sta la risposta giusta, quante hanno un aiuto.
  4. Concetti: in quali capitoli compare ogni concetto scientifico (per vedere ripasso e progressione).

Uso:  python3 strumenti/analisi_didattica.py   →  documentazione/verifica/analisi.json e analisi.md
"""
import json, os, re, subprocess, statistics, collections

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
USCITA = os.path.join(RADICE, "documentazione", "verifica")
os.makedirs(USCITA, exist_ok=True)

ORDINE = {
    "1": ["segui", "animali", "corsa", "cocchi", "cerva", "fuoco", "calore", "misura", "alba"],
    "2": ["eolo", "otre", "porto", "respiro", "timone", "battito", "sonno", "tempesta", "rifiuto", "piano"],
}

# concetto -> radici di parola che lo segnalano
CONCETTI = {
    "cuore e battito": ["cuor", "battit", "batte"],
    "respiro e polmoni": ["respir", "polmon", "fiato"],
    "ossigeno": ["ossigen"],
    "anidride carbonica": ["anidride"],
    "sangue e circolazione": ["sangue"],
    "muscoli": ["muscol"],
    "energia dal cibo (zuccheri)": ["zuccher", "energia"],
    "cellule": ["cellul"],
    "nervi e neuroni": ["nerv", "neuron", "sinaps"],
    "tempo di reazione": ["riflessi", "reagire", " ms", "millesim"],
    "ormoni e adrenalina": ["ormon", "adrenalin"],
    "temperatura del corpo": ["gradi", "sud", "trem", "calore", "caldo"],
    "misurare e fare la media": ["media", "misur"],
    "contare il polso": ["polso", "30 s", "30 secondi", "al minuto"],
    "respiro lento che calma": ["piano", "lento", "freno", "calm"],
    "persone di fiducia": ["fiducia", "confidat", "vicino"],
    "sonno e riposo": ["dorm", "sonno", "ripos"],
}

GIUSTE_RE = re.compile(r"giusta:\s*(\d)")


def parole(testo):
    return re.findall(r"[A-Za-zÀ-ÿ']+|\d+", testo)


def gulpease(testo):
    """Indice Gulpease: 89 + (300 * frasi - 10 * lettere) / parole."""
    t = testo.replace("▸", " ").replace("▶", " ")
    p = parole(t)
    if len(p) < 3:
        return None
    lettere = sum(len(re.sub(r"[^A-Za-zÀ-ÿ0-9]", "", w)) for w in p)
    frasi = max(1, len(re.findall(r"[.!?…]+(?=\s|$)", t)))
    return 89 + (300 * frasi - 10 * lettere) / len(p)


def main():
    R = json.load(open(os.path.join(RADICE, "collaudo", "risultati.json")))["risultati"]
    testi = json.loads(subprocess.check_output(["node", os.path.join(RADICE, "strumenti", "estrai_testi.js")]))
    out = {"capitoli": {}, "schermate_difficili": [], "domande": {}, "concetti": {}, "livelli": {}}

    for liv in ("1", "2"):
        sch = [s for s in R[liv]["schermate"] if s.get("tappa") and s["tappa"] != "titolo"]
        tempi = dict((t[0], t[1]) for t in R[liv]["tappe"]) if isinstance(R[liv]["tappe"], list) else {}
        per = collections.OrderedDict((t, []) for t in ORDINE[liv])
        for s in sch:
            if s["tappa"] in per:
                per[s["tappa"]].append(s)
        tutte_g = []
        for i, (tappa, lista) in enumerate(per.items()):
            g = [gulpease(s["testo"]) for s in lista]
            g = [x for x in g if x is not None]
            tutte_g += g
            parole_tot = sum(s["parole"] for s in lista)
            # durata del capitolo per il giocatore automatico: dalla sua partenza alla partenza del successivo
            inizio = tempi.get(tappa)
            succ = [tempi.get(t) for t in ORDINE[liv][i + 1:] if tempi.get(t) is not None]
            durata = (succ[0] - inizio) if (inizio is not None and succ) else None
            out["capitoli"][liv + ":" + tappa] = {
                "livello": int(liv), "n": i + 1, "tappa": tappa, "schermate": len(lista), "parole": parole_tot,
                "parole_per_schermata": round(parole_tot / max(1, len(lista)), 1),
                "gulpease_media": round(statistics.mean(g), 1) if g else None,
                "gulpease_min": round(min(g), 1) if g else None,
                "durata_bot_s": round(durata) if durata else None,
            }
            for s in lista:
                gv = gulpease(s["testo"])
                if gv is not None and gv < 60 and s["parole"] >= 6:
                    out["schermate_difficili"].append({"livello": int(liv), "tappa": tappa, "gulpease": round(gv, 1),
                                                       "testo": s["testo"].replace("\n", " / ")[:160]})
        out["livelli"][liv] = {"gulpease_media": round(statistics.mean(tutte_g), 1), "schermate": len(sch),
                               "parole": sum(s["parole"] for s in sch), "sotto_60": sum(1 for x in tutte_g if x < 60),
                               "sotto_80": sum(1 for x in tutte_g if x < 80), "misurate": len(tutte_g)}

        # concetti: in quali capitoli compaiono (nell'ordine di gioco)
        for c, radici in CONCETTI.items():
            dove = [t for t, lista in per.items() if any(any(r in s["testo"].lower() for r in radici) for s in lista)]
            out["concetti"].setdefault(c, {})[liv] = dove

    # domande (dai file dei testi: posizione della risposta giusta)
    for f, liv in (("testi-it.js", "1"), ("testi-livello2.js", "2"), ("testi-livello3.js", "3"), ("testi-livello4.js", "4")):
        src = open(os.path.join(RADICE, "js", f)).read()
        pos = [int(x) for x in GIUSTE_RE.findall(src)]
        out["domande"][liv] = {"quante": len(pos), "posizione_giusta": dict(collections.Counter(pos))}
    dom = [t for t in testi if re.search(r"\.domanda\.testo$", t["chiave"])]
    aiuti = [t for t in testi if re.search(r"\.domanda\.aiuto$", t["chiave"])]
    out["domande"]["con_aiuto"] = len(aiuti)
    out["domande"]["totale_testi"] = len(dom)

    # leggibilità delle sole FRASI (non delle etichette degli schemi, che senza punteggiatura falsano l'indice):
    # ogni testo del gioco con almeno 5 parole, assegnato al capitolo della prima schermata che lo mostra
    def norm(x):
        return re.sub(r"[*\s/▸]+", " ", x).strip().lower()
    frasi = {}
    for liv in ("1", "2"):
        sch = [s for s in R[liv]["schermate"] if s.get("tappa") in ORDINE[liv]]
        for t in testi:
            k = t["chiave"]
            if not (k.startswith("livello" + liv + ".") or (liv == "1" and (k.startswith("paroleNuove") or k.startswith("avventura")))):
                continue
            if re.search(r"(opzioni|icona|immagine|roadmap|titolo|schema|parola|nome)", k) or len(parole(t["testo"])) < 5:
                continue
            inizio = norm(t["testo"])[:28]
            dove = next((s["tappa"] for s in sch if inizio in norm(s["testo"])), None)
            g = gulpease(t["testo"])
            if g is None:
                continue
            frasi.setdefault(liv, []).append({"chiave": k, "tappa": dove, "gulpease": round(g, 1), "testo": t["testo"].replace("\n", " / ")})
    out["frasi"] = {}
    for liv, lista in frasi.items():
        gl = [f["gulpease"] for f in lista]
        out["frasi"][liv] = {"quante": len(gl), "media": round(statistics.mean(gl), 1), "sotto_80": sum(1 for x in gl if x < 80),
                             "sotto_60": sum(1 for x in gl if x < 60), "mai_viste_dal_collaudo": sum(1 for f in lista if not f["tappa"]),
                             "piu_difficili": sorted(lista, key=lambda f: f["gulpease"])[:12]}
        for c in out["capitoli"].values():
            if str(c["livello"]) == liv:
                g = [f["gulpease"] for f in lista if f["tappa"] == c["tappa"]]
                c["gulpease_frasi"] = round(statistics.mean(g), 1) if g else None
                c["frasi"] = len(g)

    out["schermate_difficili"].sort(key=lambda x: x["gulpease"])
    json.dump(out, open(os.path.join(USCITA, "analisi.json"), "w"), ensure_ascii=False, indent=1)

    # rapporto leggibile
    r = ["# Analisi didattica automatica", "",
         "Generato da `strumenti/analisi_didattica.py` sui testi e sull'ultimo collaudo.", "",
         "## Leggibilità e carico per capitolo", "",
         "| Liv. | N | Capitolo | Schermate | Parole | Parole/schermata | Gulpease medio | Gulpease minimo | Durata (giocatore automatico, s) |",
         "|---|---|---|---|---|---|---|---|---|"]
    for k, c in out["capitoli"].items():
        r.append("| %d | %d | %s | %d | %d | %s | %s | %s | %s |" % (c["livello"], c["n"], c["tappa"], c["schermate"], c["parole"],
                 c["parole_per_schermata"], c["gulpease_media"], c["gulpease_min"], c["durata_bot_s"] or "–"))
    r += ["", "## Livelli", ""]
    for liv, v in out["livelli"].items():
        r.append("- Livello %s: Gulpease medio %s; %d schermate misurate, %d sotto 80, %d sotto 60; %d parole in tutto." %
                 (liv, v["gulpease_media"], v["misurate"], v["sotto_80"], v["sotto_60"], v["parole"]))
    r += ["", "## Schermate più difficili (Gulpease < 60, almeno 6 parole)", ""]
    for s in out["schermate_difficili"]:
        r.append("- L%d %s (%.0f): %s" % (s["livello"], s["tappa"], s["gulpease"], s["testo"]))
    r += ["", "## Leggibilità delle sole frasi (Gulpease)", ""]
    for liv, v in out["frasi"].items():
        r.append("- Livello %s: %d frasi, media %s, %d sotto 80, %d sotto 60, %d mai mostrate nel collaudo." %
                 (liv, v["quante"], v["media"], v["sotto_80"], v["sotto_60"], v["mai_viste_dal_collaudo"]))
        for f in v["piu_difficili"]:
            r.append("    - %.0f · %s · %s" % (f["gulpease"], f["tappa"] or "?", f["testo"][:140]))
    r += ["", "| Liv. | Capitolo | Frasi | Gulpease delle frasi |", "|---|---|---|---|"]
    for c in out["capitoli"].values():
        r.append("| %d | %s | %s | %s |" % (c["livello"], c["tappa"], c.get("frasi"), c.get("gulpease_frasi")))
    r += ["", "## Domande", ""]
    for liv in ("1", "2"):
        d = out["domande"][liv]
        r.append("- Livello %s: %d domande; risposta giusta, nei testi, in posizione %s (dalla versione 16 il gioco mescola le risposte a ogni domanda)" % (liv, d["quante"], d["posizione_giusta"]))
    r += ["", "## Concetti: in quali capitoli compaiono", "", "| Concetto | Livello 1 | Livello 2 |", "|---|---|---|"]
    for c, v in out["concetti"].items():
        r.append("| %s | %s | %s |" % (c, ", ".join(v.get("1", [])) or "–", ", ".join(v.get("2", [])) or "–"))
    open(os.path.join(USCITA, "analisi.md"), "w").write("\n".join(r) + "\n")
    print("\n".join(r))


if __name__ == "__main__":
    main()
