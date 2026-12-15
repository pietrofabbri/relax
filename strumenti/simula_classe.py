"""Simula classi che fanno la prova con il kit, per controllare il programma di analisi (analizza_prova.py).

Tre controlli:
  1. CONTI. Un file scritto a mano, con risultati noti: l'analisi deve ritrovare esattamente quei numeri.
  2. FALSI ALLARMI. Classi in cui il gioco non insegna niente (solo un piccolo effetto del rivedere le domande):
     l'analisi deve dire «miglioramento chiaro» al massimo nel 5-6% dei casi.
  3. QUANTI RAGAZZI SERVONO. Classi in cui il gioco insegna davvero: con quanti ragazzi l'analisi se ne accorge?
     Il kit dice 5-8 ragazzi: si vede se bastano o se serve una classe intera.

Ogni ragazzo simulato ha una sua bravura (alcuni sanno di più in tutte le domande) e ogni domanda una sua difficoltà.
Le probabilità di partenza sono stime: le domande aperte (4 e 6) sono più difficili prima di giocare.

Uso:
    python3 strumenti/simula_classe.py
Scrive documentazione/verifica/simula_classe.md e il modello vuoto documentazione/prova-ragazzi/risultati.csv
"""
import csv
import io
import math
import os
import random
import sys

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(QUI)
sys.path.insert(0, QUI)
import analizza_prova as A  # noqa: E402

CLASSI = 2000
# probabilità di rispondere giusto prima di giocare, per le 6 domande
PRIMA = [0.50, 0.45, 0.25, 0.10, 0.45, 0.10]
SCENARI = {
    "il gioco non insegna": [0.0] * 6,                # niente cambia: qui ogni «chiaro» è un falso allarme
    "solo l'effetto del rivedere le domande": [0.03] * 6,
    "il gioco insegna poco": [0.10] * 6,
    "il gioco insegna": [0.30, 0.30, 0.30, 0.25, 0.30, 0.30],
    "insegna solo il battito": [0.03, 0.03, 0.03, 0.03, 0.30, 0.40],
}
DIMENSIONI = [6, 12, 24]


def logit(p):
    return math.log(p / (1 - p))


def sig(x):
    return 1 / (1 + math.exp(-x))


def classe(n, aumento, rnd):
    righe = []
    for k in range(n):
        bravura = rnd.gauss(0, 0.8)
        r = {"codice": "R%02d" % (k + 1), "eta": str(rnd.randint(8, 12)),
             "faccina_prima": str(rnd.randint(2, 5)), "faccina_dopo": str(rnd.randint(3, 5)),
             "rifaresti_l1": rnd.choice(["si", "si", "forse", "no"]), "rifaresti_l2": rnd.choice(["si", "forse", ""])}
        for i, (p0, dp) in enumerate(zip(PRIMA, aumento), 1):
            p1 = min(0.95, p0 + dp)
            r["p%d" % i] = "1" if rnd.random() < sig(logit(p0) + bravura) else rnd.choice(["0", ""])
            r["d%d" % i] = "1" if rnd.random() < sig(logit(p1) + bravura) else rnd.choice(["0", ""])
        righe.append(r)
    return righe


def controllo_conti():
    """Quattro ragazzi con risultati scritti a mano."""
    csv_testo = (",".join(A.COLONNE) + "\n" +
                 "R01,9,3,4,1,0,0,0,1,0,1,1,1,0,1,1,si,forse\n"   # 2 → 5
                 "R02,11,4,5,1,1,0,,0,0,1,1,1,1,1,1,si,si\n"      # 2 → 6
                 "R03,8,2,2,0,0,0,0,0,0,0,0,0,0,0,0,no,\n"        # 0 → 0
                 "R04,10,5,4,1,1,1,1,1,1,1,1,1,1,1,0,forse,no\n")  # 6 → 5
    righe = list(csv.DictReader(io.StringIO(csv_testo)))
    a = A.analizza(righe)
    attesi = {
        "media_prima": 10 / 4, "media_dopo": 16 / 4, "ragazzi_meglio": 2, "ragazzi_peggio": 1,
        "d2": (2, 3, 1, 0), "d6": (1, 2, 2, 1), "faccine": (3.5, 3.75), "rifaresti_l1": {"si": 2, "forse": 1, "no": 1},
    }
    errori = []
    t = a["totale"]
    for k in ("media_prima", "media_dopo", "ragazzi_meglio", "ragazzi_peggio"):
        if abs(t[k] - attesi[k]) > 1e-9:
            errori.append("%s: %s invece di %s" % (k, t[k], attesi[k]))
    for i in (2, 6):
        d = a["domande"][i - 1]
        trovato = (d["giuste_prima"], d["giuste_dopo"], d["meglio"], d["peggio"])
        if trovato != attesi["d%d" % i]:
            errori.append("domanda %d: %s invece di %s" % (i, trovato, attesi["d%d" % i]))
    if (a["faccine"]["prima"], a["faccine"]["dopo"]) != attesi["faccine"]:
        errori.append("faccine: %s" % a["faccine"])
    if a["rifaresti"]["l1"] != attesi["rifaresti_l1"]:
        errori.append("rifaresti: %s" % a["rifaresti"]["l1"])
    # il test del segno: 2 meglio e 1 peggio non è chiaro; 10 a 0 sì (p = 0.002)
    if abs(A.test_segno(10, 0) - 2 / 1024) > 1e-12 or A.test_segno(2, 1) < 0.99:
        errori.append("test del segno sbagliato")
    if "Valore strano" not in " ".join(A.analizza([dict(righe[0], p1="sì")])["avvisi"]):
        errori.append("non segnala un valore scritto male")
    return errori


def main():
    rnd = random.Random(11)
    errori = controllo_conti()
    tabella = {}
    for nome, aumento in SCENARI.items():
        for n in DIMENSIONI:
            chiari = sum(1 for _ in range(CLASSI) if A.analizza(classe(n, aumento, rnd))["totale"]["chiaro"])
            tabella[(nome, n)] = chiari / CLASSI
    problemi = ["conti: " + e for e in errori]
    for n in DIMENSIONI:
        if tabella[("il gioco non insegna", n)] > 0.06:
            problemi.append("falsi allarmi con %d ragazzi: %.0f%% (massimo 6%%)" % (n, 100 * tabella[("il gioco non insegna", n)]))
    # quanti ragazzi servono perché un effetto vero si veda almeno 8 volte su 10
    basta = next((n for n in DIMENSIONI if tabella[("il gioco insegna", n)] >= 0.8), None)

    righe = ["# Simulazione della prova in classe", "",
             "Prodotto da `strumenti/simula_classe.py`. %d classi simulate per ogni caso." % CLASSI, "",
             "Controllo dei conti su un esempio scritto a mano: %s." % ("giusti" if not errori else "**sbagliati**"), "",
             "Quante volte l'analisi dice «miglioramento chiaro»:", "",
             "| Che cosa succede davvero | " + " | ".join("%d ragazzi" % n for n in DIMENSIONI) + " |",
             "| --- | " + " | ".join("---" for _ in DIMENSIONI) + " |"]
    for nome in SCENARI:
        righe.append("| %s | " % nome + " | ".join("%.0f%%" % (100 * tabella[(nome, n)]) for n in DIMENSIONI) + " |")
    righe += ["",
              "Quando il gioco non insegna, l'analisi deve dire «chiaro» raramente (falso allarme). Quando insegna, deve accorgersene spesso.",
              "",
              ("Per accorgersi di un effetto vero almeno 8 volte su 10 servono circa %d ragazzi." % basta) if basta else
              "Nemmeno con %d ragazzi un effetto vero si vede 8 volte su 10." % DIMENSIONI[-1],
              "Con 5-8 ragazzi la prova serve soprattutto a vedere come giocano e che cosa non capiscono; per dire se si impara servono almeno 12 ragazzi, meglio una classe intera (con 24 un effetto vero si vede quasi sempre).",
              "", "## Problemi", ""] + (["- " + p for p in problemi] or ["Nessuno."])
    os.makedirs(os.path.join(RADICE, "documentazione", "verifica"), exist_ok=True)
    with open(os.path.join(RADICE, "documentazione", "verifica", "simula_classe.md"), "w") as f:
        f.write("\n".join(righe) + "\n")
    # il modello vuoto da riempire
    with open(os.path.join(RADICE, "documentazione", "prova-ragazzi", "risultati.csv"), "w", newline="", encoding="utf-8") as f:
        f.write(",".join(A.COLONNE) + "\n")
    print("\n".join(righe))
    return 1 if problemi else 0


if __name__ == "__main__":
    sys.exit(main())
