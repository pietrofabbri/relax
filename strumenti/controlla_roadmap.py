"""Controllo automatico dei prerequisiti della roadmap disciplinare v2.

Uso:
    python3 strumenti/controlla_roadmap.py                    # controlla il file predefinito
    python3 strumenti/controlla_roadmap.py percorso/roadmap.md

Che cosa controlla:
  1. che ci siano tutti i 144 codici attesi (6 filoni x 4 mondi x 6 passi) e nessun doppione;
  2. che ogni prerequisito sia un codice esistente;
  3. che nessun prerequisito venga da un mondo successivo (un passo del mondo 1 non può
     richiedere un passo del mondo 2);
  4. che nello stesso filone e nello stesso mondo un prerequisito abbia numero più basso;
  5. che non ci siano cicli (A richiede B che richiede A, anche passando per altri passi);
  6. che i passi [ponte] (primo passo dei mondi 2-4) richiedano almeno un passo del mondo prima;
  7. che le catene della sezione 10 rispettino i prerequisiti: ogni anello deve essere
     raggiungibile dal precedente seguendo i prerequisiti (anche indirettamente);
  8. avvisi: prerequisiti che rimandano a un passo dello stesso mondo di un altro filone con
     numero più alto (ordine da controllare a mano) e passi che nessuno richiede.

Esce con codice 1 se trova errori (punti 1-7), 0 altrimenti. Non modifica nulla.
"""
import os, re, sys

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE = os.path.join(RADICE, "documentazione", "didattica", "roadmap", "roadmap-disciplinare-v2.md")
FILONI = "BRAESM"
CODICE = re.compile(r"\b([BRAESM])([1-4])\.([1-6])\b")


def leggi(percorso):
    passi, catene = {}, []
    sezione = ""
    for riga in open(percorso, encoding="utf-8"):
        if riga.startswith("## "):
            sezione = riga
        celle = [c.strip() for c in riga.strip().strip("|").split("|")]
        if riga.startswith("|") and len(celle) == 6 and CODICE.fullmatch(celle[0]):
            cod = celle[0]
            if cod in passi:
                passi[cod]["doppio"] = True
            prereq = [m.group(0) for m in CODICE.finditer(celle[2])]
            passi[cod] = {"testo": celle[1], "pre": prereq, "ponte": "[ponte]" in celle[1], "doppio": False}
        if sezione.startswith("## 10.") and re.match(r"^(\d+\.|\s+- )", riga):
            # una riga numerata è una catena, una riga rientrata è un suo ramo
            numero = re.match(r"^(\d+)\.", riga)
            nome = numero.group(1) if numero else catene[-1][0].split(",")[0] + ", " + re.sub(r"[*:]", "", riga.split(":**")[0].strip(" -")).lower()
            catene.append((nome, [m.group(0) for m in CODICE.finditer(re.sub(r"\([^)]*\)", "", riga))]))
    return passi, catene


def mondo(c):
    return int(c[1])


def num(c):
    return int(c[3])


def antenati(passi, cod, visti=None):
    visti = set() if visti is None else visti
    for p in passi.get(cod, {}).get("pre", []):
        if p not in visti:
            visti.add(p)
            antenati(passi, p, visti)
    return visti


def cicli(passi):
    trovati, stato = [], {}

    def visita(c, pila):
        stato[c] = 1
        for p in passi[c]["pre"]:
            if p not in passi:
                continue
            if stato.get(p) == 1:
                trovati.append(pila[pila.index(p):] + [p])
            elif stato.get(p) is None:
                visita(p, pila + [p])
        stato[c] = 2

    for c in passi:
        if stato.get(c) is None:
            visita(c, [c])
    return trovati


def controlla(percorso):
    passi, catene = leggi(percorso)
    errori, avvisi = [], []
    attesi = {f"{f}{m}.{n}" for f in FILONI for m in range(1, 5) for n in range(1, 7)}
    for c in sorted(attesi - set(passi)):
        errori.append(f"manca il passo {c}")
    for c in sorted(set(passi) - attesi):
        errori.append(f"codice inatteso {c}")
    for c, d in passi.items():
        if d["doppio"]:
            errori.append(f"{c}: codice ripetuto")
        for p in d["pre"]:
            if p not in passi:
                errori.append(f"{c}: il prerequisito {p} non esiste")
                continue
            if p == c:
                errori.append(f"{c}: richiede sé stesso")
            if mondo(p) > mondo(c):
                errori.append(f"{c}: il prerequisito {p} è di un mondo successivo")
            if p[0] == c[0] and mondo(p) == mondo(c) and num(p) >= num(c):
                errori.append(f"{c}: il prerequisito {p} viene dopo nello stesso filone e mondo")
            if p[0] != c[0] and mondo(p) == mondo(c) and num(p) > num(c):
                avvisi.append(f"{c}: richiede {p}, stesso mondo ma altro filone con numero più alto (ordine da controllare)")
        if d["ponte"] and not any(mondo(p) == mondo(c) - 1 for p in d["pre"]):
            errori.append(f"{c}: passo ponte senza prerequisiti del mondo precedente")
        if num(c) == 1 and mondo(c) > 1 and not d["ponte"]:
            avvisi.append(f"{c}: primo passo del mondo {mondo(c)} non marcato [ponte]")
    for ciclo in cicli(passi):
        errori.append("ciclo: " + " -> ".join(ciclo))
    for i, catena in catene:
        for a, b in zip(catena, catena[1:]):
            if a in passi and b in passi and a not in antenati(passi, b):
                errori.append(f"catena {i}: {b} non richiede {a}, nemmeno indirettamente")
    richiesti = {p for d in passi.values() for p in d["pre"]}
    for c in sorted(passi):
        if c not in richiesti and mondo(c) < 4:
            avvisi.append(f"{c}: nessun passo lo richiede")
    return passi, errori, avvisi


def main():
    percorso = sys.argv[1] if len(sys.argv) > 1 else FILE
    passi, errori, avvisi = controlla(percorso)
    print(f"Passi letti: {len(passi)}")
    print(f"Errori: {len(errori)}")
    for e in errori:
        print("  ERRORE", e)
    print(f"Avvisi: {len(avvisi)}")
    for a in avvisi:
        print("  avviso", a)
    sys.exit(1 if errori else 0)


if __name__ == "__main__":
    main()
