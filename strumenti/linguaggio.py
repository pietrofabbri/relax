#!/usr/bin/env python3
"""
Controllo del linguaggio di Respira: deve essere semplice, chiaro, piano. Niente toni gonfiati.

Cerca, in tutti i testi (js/testi-*.js) e nelle scritte scritte direttamente nel codice:
  - esclamazioni (quante, e dove ce ne sono più di una)
  - parole TUTTE MAIUSCOLE (urlate)
  - parole enfatiche o pubblicitarie (super, fantastico, incredibile, magico, epico, perfetto, ottimo...)
  - superlativi in -issimo
  - formule tipiche dei testi generati: «parola: spiegazione», «non è X, è Y», trattino lungo, puntini di sospensione
  - frasi lunghe (più di 15 parole)
Uso: python3 strumenti/linguaggio.py  →  documentazione/verifica/linguaggio.md (e .json)
"""
import json, os, re, subprocess, glob, collections

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
USCITA = os.path.join(RADICE, "documentazione", "verifica")

ENFASI = ["super", "fantastic", "incredibil", "magic", "magia", "epic", "straordinar", "pazzesc", "wow", "mitic",
          "perfett", "ottim", "bravissim", "eccezional", "spettacolar", "favolos", "meraviglios", "potent", "eroe", "eroi",
          "festa", "boom", "grandios", "leggendar", "campion", "record", "trionf", "vittori"]
# parole che in un gioco servono e non sono enfasi (comandi, nomi propri, unità)
MAIUSCOLE_OK = {"N", "E", "S", "O", "OK", "ITACA", "ZEFIRO", "BOREA", "NOTO", "EURO", "ULISSE", "HAYY", "ms", "UDHR"}


def stringhe_nel_codice():
    """Scritte italiane scritte direttamente nei .js (fuori dai file dei testi)."""
    out = []
    for f in sorted(glob.glob(os.path.join(RADICE, "js", "*.js"))):
        if os.path.basename(f).startswith("testi-"):
            continue
        for n, riga in enumerate(open(f, encoding="utf8"), 1):
            if riga.strip().startswith(("/*", "*", "//")):
                continue
            for m in re.finditer(r'"([^"\\]{4,})"', riga):
                t = m.group(1)
                if re.search(r"[a-zà-ù]{3,} [a-zà-ù]{2,}", t, re.I) and not re.search(r"[{}<>=;]|px|rgba|\.js|\.css|#|var\(|Trebuchet|sans-serif|data:|https?:", t):
                    out.append({"chiave": "%s:%d" % (os.path.basename(f), n), "testo": t})
    return out


def esamina(t):
    s = t.replace("\\n", " ").replace("\n", " ")
    note = []
    n_escl = s.count("!")
    if n_escl >= 2:
        note.append("esclamazioni: %d" % n_escl)
    maiusc = [w for w in re.findall(r"\b[A-ZÀ-Ù]{3,}\b", s) if w not in MAIUSCOLE_OK]
    if maiusc:
        note.append("maiuscole: " + " ".join(maiusc))
    enf = sorted(set(w for w in re.findall(r"[A-Za-zÀ-ÿ]+", s.lower()) if any(w.startswith(e) for e in ENFASI)))
    if enf:
        note.append("enfasi: " + ", ".join(enf))
    sup = sorted(set(re.findall(r"\b\w+issim[oaie]\b", s.lower())))
    if sup:
        note.append("superlativo: " + ", ".join(sup))
    if re.search(r"^\W*[\wÀ-ÿ' ]{1,22}:\s+\S", s) and not re.search(r"\d:\d", s):
        note.append("formula «parola: spiegazione»")
    if re.search(r"\bnon è\b[^.]{1,40},\s*(ma\s+)?è\b", s.lower()):
        note.append("formula «non è X, è Y»")
    if "—" in s or " – " in s:
        note.append("trattino lungo")
    if "…" in s or "..." in s:
        note.append("puntini")
    for frase in re.split(r"(?<=[.!?])\s+", s):
        if len(re.findall(r"[A-Za-zÀ-ÿ']+", frase)) > 15:
            note.append("frase lunga (%d parole)" % len(re.findall(r"[A-Za-zÀ-ÿ']+", frase)))
    return n_escl, note


def main():
    testi = json.loads(subprocess.check_output(["node", os.path.join(RADICE, "strumenti", "estrai_testi.js")]))
    testi = [t for t in testi if not re.search(r"\.(icona|immagine|roadmap|id|ar|tr|schema|parola)$", t["chiave"])]
    codice = stringhe_nel_codice()
    tot = collections.Counter()
    righe, dati = [], []
    for gruppo, lista in (("testi", testi), ("codice", codice)):
        for t in lista:
            n, note = esamina(t["testo"])
            tot["esclamazioni"] += n
            tot["stringhe"] += 1
            if note:
                for x in note:
                    tot[x.split(":")[0].split(" (")[0]] += 1
                dati.append({"gruppo": gruppo, "chiave": t["chiave"], "testo": t["testo"], "note": note})
    os.makedirs(USCITA, exist_ok=True)
    json.dump({"conteggi": tot, "segnalazioni": dati}, open(os.path.join(USCITA, "linguaggio.json"), "w"), ensure_ascii=False, indent=1)
    righe = ["# Controllo del linguaggio", "", "Generato da `strumenti/linguaggio.py`.", "",
             "Testi esaminati: %d. Esclamazioni in tutto: %d." % (tot["stringhe"], tot["esclamazioni"]), "",
             "| Tipo | Quante |", "|---|---|"]
    for k, v in tot.most_common():
        if k not in ("stringhe", "esclamazioni"):
            righe.append("| %s | %d |" % (k, v))
    righe += ["", "## Segnalazioni", ""]
    for d in dati:
        righe.append("- `%s` «%s» → %s" % (d["chiave"], d["testo"].replace("\n", " / ")[:110], "; ".join(d["note"])))
    open(os.path.join(USCITA, "linguaggio.md"), "w").write("\n".join(righe) + "\n")
    print("\n".join(righe))


if __name__ == "__main__":
    main()
