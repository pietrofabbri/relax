"""Analizza i risultati della prova con i ragazzi (il kit in documentazione/prova-ragazzi/).

Chi osserva ricopia i fogli in un file CSV (si può fare con qualsiasi foglio di calcolo), una riga per ragazzo:

    codice,eta,faccina_prima,faccina_dopo,p1,p2,p3,p4,p5,p6,d1,d2,d3,d4,d5,d6,rifaresti_l1,rifaresti_l2
    R01,10,3,4,1,0,0,0,1,0,1,1,1,0,1,1,si,forse

  - faccina_prima / faccina_dopo: da 1 (bruttissimo) a 5 (bellissimo)
  - p1..p6: le 6 domande PRIMA di giocare; d1..d6: le stesse DOPO. 1 = giusta, 0 = sbagliata,
    vuoto = «non lo so» (conta come non giusta)
  - rifaresti_l1 / rifaresti_l2: si, forse, no (o vuoto)

Il modello vuoto da riempire è documentazione/prova-ragazzi/risultati.csv.

Che cosa calcola, per ogni domanda e in tutto:
  - quanti rispondono giusto prima e dopo;
  - quanti passano da sbagliata a giusta e quanti il contrario;
  - se il miglioramento è troppo grande per essere solo caso (soglia 5%): per ogni domanda il test del segno
    esatto; per il punteggio totale il test di Wilcoxon per dati appaiati, che usa anche di quanto migliora
    ogni ragazzo (se scipy non c'è, il test del segno). La scelta viene da strumenti/simula_classe.py:
    a parità di falsi allarmi, Wilcoxon si accorge più spesso di un effetto vero.

Attenzione: senza una classe di confronto che non gioca, un miglioramento può venire anche dal fatto
di rivedere le stesse domande. Il risultato dice «c'è un miglioramento», non «è merito del gioco».

Uso:
    python3 strumenti/analizza_prova.py risultati.csv     # scrive risultati-analisi.md accanto al file
"""
import csv
import os
import sys
from math import comb

DOMANDE = [
    "Il battito si può comandare come il respiro? (giusta: no)",
    "Chi porta l'ossigeno ai muscoli? (il sangue)",
    "Prendendo al volo, che cosa usa più tempo? (il cervello che decide)",
    "Dopo uno spavento, perché il cuore corre ancora? (l'adrenalina resta nel sangue)",
    "Respirando piano, il cuore di solito… (va più piano)",
    "Contare il battito: secondi e moltiplicazione (30 × 2, oppure 15 × 4)",
]
COLONNE = ["codice", "eta", "faccina_prima", "faccina_dopo"] + ["p%d" % i for i in range(1, 7)] + ["d%d" % i for i in range(1, 7)] + ["rifaresti_l1", "rifaresti_l2"]
SOGLIA = 0.05


def test_segno(meglio, peggio):
    """Probabilità (a due code) di vedere uno sbilanciamento così grande se il gioco non cambiasse niente."""
    n = meglio + peggio
    if n == 0:
        return 1.0
    k = min(meglio, peggio)
    p = sum(comb(n, i) for i in range(0, k + 1)) / 2 ** n
    return min(1.0, 2 * p)


def test_totale(prima, dopo):
    """Wilcoxon per dati appaiati sul punteggio totale; se scipy manca, il test del segno."""
    diff = [b - a for a, b in zip(prima, dopo)]
    if not any(diff):
        return 1.0, "nessuna differenza"
    try:
        import warnings
        from scipy.stats import wilcoxon
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            return float(wilcoxon(dopo, prima, zero_method="wilcox").pvalue), "Wilcoxon"
    except ImportError:
        return test_segno(sum(d > 0 for d in diff), sum(d < 0 for d in diff)), "test del segno"


def numero(x):
    x = (x or "").strip()
    try:
        return int(float(x))
    except ValueError:
        return None


def leggi(percorso):
    with open(percorso, newline="", encoding="utf-8") as f:
        righe = list(csv.DictReader(f))
    mancano = [c for c in COLONNE if righe and c not in righe[0]]
    if mancano:
        raise SystemExit("Nel file mancano le colonne: " + ", ".join(mancano))
    return [r for r in righe if (r.get("codice") or "").strip()]


def analizza(righe):
    n = len(righe)
    out = {"ragazzi": n, "domande": [], "avvisi": []}
    for i in range(1, 7):
        prima = [1 if numero(r["p%d" % i]) == 1 else 0 for r in righe]
        dopo = [1 if numero(r["d%d" % i]) == 1 else 0 for r in righe]
        meglio = sum(1 for a, b in zip(prima, dopo) if a == 0 and b == 1)
        peggio = sum(1 for a, b in zip(prima, dopo) if a == 1 and b == 0)
        out["domande"].append({"domanda": DOMANDE[i - 1], "giuste_prima": sum(prima), "giuste_dopo": sum(dopo),
                               "meglio": meglio, "peggio": peggio, "p": test_segno(meglio, peggio)})
    punti_prima = [sum(1 for i in range(1, 7) if numero(r["p%d" % i]) == 1) for r in righe]
    punti_dopo = [sum(1 for i in range(1, 7) if numero(r["d%d" % i]) == 1) for r in righe]
    meglio = sum(1 for a, b in zip(punti_prima, punti_dopo) if b > a)
    peggio = sum(1 for a, b in zip(punti_prima, punti_dopo) if b < a)
    out["totale"] = {"media_prima": sum(punti_prima) / max(1, n), "media_dopo": sum(punti_dopo) / max(1, n),
                     "ragazzi_meglio": meglio, "ragazzi_peggio": peggio, "ragazzi_uguali": n - meglio - peggio,
                     "p": None, "test": None}
    out["totale"]["p"], out["totale"]["test"] = test_totale(punti_prima, punti_dopo)
    out["totale"]["chiaro"] = out["totale"]["p"] < SOGLIA and sum(punti_dopo) > sum(punti_prima)
    fp = [numero(r["faccina_prima"]) for r in righe if numero(r["faccina_prima"])]
    fd = [numero(r["faccina_dopo"]) for r in righe if numero(r["faccina_dopo"])]
    out["faccine"] = {"prima": sum(fp) / len(fp) if fp else None, "dopo": sum(fd) / len(fd) if fd else None}
    out["rifaresti"] = {}
    for L in ("l1", "l2"):
        v = [(r["rifaresti_" + L] or "").strip().lower().replace("ì", "i") for r in righe]
        out["rifaresti"][L] = {k: v.count(k) for k in ("si", "forse", "no")}
    if n < 10:
        out["avvisi"].append("Con meno di 10 ragazzi anche un miglioramento vero difficilmente risulta «chiaro»: conviene una classe intera.")
    for r in righe:
        for c in ["p%d" % i for i in range(1, 7)] + ["d%d" % i for i in range(1, 7)]:
            if (r[c] or "").strip() not in ("", "0", "1"):
                out["avvisi"].append("Valore strano per %s, colonna %s: «%s» (va 1, 0 o vuoto)." % (r["codice"], c, r[c]))
    return out


def testo(a):
    t = a["totale"]
    righe = ["# Risultati della prova con i ragazzi", "",
             "Ragazzi: %d." % a["ragazzi"], ""]
    if t["chiaro"]:
        righe.append("**C'è un miglioramento chiaro.** Dopo il gioco i ragazzi rispondono giusto in media a %.1f domande su 6, prima a %.1f. %d ragazzi migliorano, %d peggiorano: è difficile che sia solo caso (%s, p = %.3f)." %
                     (t["media_dopo"], t["media_prima"], t["ragazzi_meglio"], t["ragazzi_peggio"], t["test"], t["p"]))
    else:
        righe.append("**Non si può dire che ci sia un miglioramento.** Dopo il gioco le risposte giuste in media sono %.1f su 6, prima %.1f. %d ragazzi migliorano e %d peggiorano: una differenza così può venire anche dal caso (%s, p = %.3f)." %
                     (t["media_dopo"], t["media_prima"], t["ragazzi_meglio"], t["ragazzi_peggio"], t["test"], t["p"]))
    righe += ["", "Senza una classe di confronto che non gioca, parte del miglioramento può venire dal rivedere le stesse domande.", "",
              "## Domanda per domanda", "",
              "| Domanda | Giuste prima | Giuste dopo | Da sbagliata a giusta | Da giusta a sbagliata | Chiaro? |", "| --- | --- | --- | --- | --- | --- |"]
    for d in a["domande"]:
        righe.append("| %s | %d | %d | %d | %d | %s |" % (d["domanda"], d["giuste_prima"], d["giuste_dopo"], d["meglio"], d["peggio"],
                                                        "sì" if d["p"] < SOGLIA and d["meglio"] > d["peggio"] else "no"))
    f = a["faccine"]
    if f["prima"] is not None and f["dopo"] is not None:
        righe += ["", "## Gradimento", "", "Faccine (da 1 a 5): prima %.1f, dopo %.1f." % (f["prima"], f["dopo"])]
    for L, v in a["rifaresti"].items():
        if sum(v.values()):
            righe.append("Lo rifaresti, livello %s: sì %d, forse %d, no %d." % (L[-1], v["si"], v["forse"], v["no"]))
    if a["avvisi"]:
        righe += ["", "## Avvisi", ""] + ["- " + x for x in a["avvisi"]]
    return "\n".join(righe) + "\n"


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    a = analizza(leggi(sys.argv[1]))
    uscita = os.path.splitext(sys.argv[1])[0] + "-analisi.md"
    with open(uscita, "w", encoding="utf-8") as f:
        f.write(testo(a))
    print(testo(a))
    print("Scritto:", uscita)
    return 0


if __name__ == "__main__":
    sys.exit(main())
