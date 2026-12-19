"""Dal testo ai fonemi per la voce Piper, con meno «accento».

La voce «Paola» riceve i fonemi da espeak-ng. Per l'italiano espeak-ng ha due difetti che si sentono:
  - scrive le «i» e le «u» non accentate come vocali ridotte, [ɪ] e [ʊ] («paˈʊra», «fʊˈori», «kˈɔrɾɪ»):
    in italiano standard non esistono, e fanno sentire una parlata del Sud;
  - sbaglia spesso le «e» e le «o» aperte o chiuse, e qualche accento.

Tre modi, dal meno al più corretto:
  - "espeak":  i fonemi di espeak-ng così come sono (la voce prima di questa correzione);
  - "pulito":  espeak-ng con le vocali ridotte corrette: [ɪ]→[i] (o [j] davanti a vocale), [ʊ]→[u] (o [w]),
               e senza il segno [ʲ] che espeak aggiunge in parole come «storia»;
  - "lessico": per ogni parola che c'è nel dizionario di pronuncia italiano di gruut (circa 29.500 parole,
               https://github.com/rhasspy/gruut, licenza MIT) si usa la sua pronuncia, adattata alle convenzioni
               di espeak con cui è stata addestrata la voce (accento sulla vocale, doppie con «ː»);
               per le altre parole, «pulito». Articoli, preposizioni e congiunzioni restano senza accento.

Misure (usate da strumenti/prova_voci.py):
  - non_italiani(fonemi): quanti fonemi che l'italiano standard non ha;
  - accordo(testo, fonemi_di): per le parole del dizionario, quante hanno accento e vocali come il dizionario.
"""
import functools
import os
import threading
import re
import sqlite3

import piper_tts
from piper_tts import espeakbridge

espeakbridge.initialize(os.path.join(os.path.dirname(piper_tts.__file__), "espeak-ng-data"))
espeakbridge.set_voice("it")

VOCALI = set("aeiouɛɔ")
OCCLUSIVE = {"p", "b", "t", "d", "k", "ɡ", "ts", "dz", "tʃ", "dʒ"}
STANDARD = set("aeiouɛɔ" "pbtdkɡfvszʃʒmnɲŋlʎrɾjwh" "ˈˌː" " ,.;:!?")   # ʒ: in espeak fa parte di «dʒ»
# parole che in una frase non hanno accento proprio
ATONE = set("""il lo la i gli le l un uno una un' di a da in con su per tra fra e ed o od ma che se non
mi ti si ci vi ne del dello della dei degli delle dell al allo alla ai agli alle all dal dallo dalla dai dagli dalle dall
nel nello nella nei negli nelle nell sul sullo sulla sui sugli sulle sull col coi""".split())


@functools.lru_cache(maxsize=None)
def _db():
    import gruut_lang_it
    return sqlite3.connect(os.path.join(os.path.dirname(gruut_lang_it.__file__), "lexicon.db"), check_same_thread=False)


@functools.lru_cache(maxsize=50000)
def dal_dizionario(parola):
    """La pronuncia del dizionario (stringa di fonemi separati da spazi) o None."""
    r = _db().execute("select phonemes from word_phonemes where word=? order by pron_order limit 1", (parola.lower(),)).fetchone()
    return r[0] if r else None


def pulisci_espeak(f):
    """Toglie le vocali ridotte e il segno di palatalizzazione dai fonemi di espeak."""
    f = f.replace("ʲ", "")
    out = []
    for i, c in enumerate(f):
        dopo = f[i + 1:i + 3].replace("ˈ", "").replace("ˌ", "")[:1]
        if c == "ɪ":
            out.append("j" if dopo in VOCALI else "i")
        elif c == "ʊ":
            out.append("w" if dopo in VOCALI else "u")
        else:
            out.append(c)
    return "".join(out)


def da_gruut(pron):
    """'ɡ a d ˈd͡z ɛ l l a' → 'ɡadzːˈɛlla' (convenzioni di espeak: accento davanti alla vocale, doppie con ː)."""
    f = [p.replace("͡", "") for p in pron.split()]
    accento = None
    for i, p in enumerate(f):
        if p.startswith("ˈ"):
            f[i] = p[1:]
            accento = i
    # l'accento va davanti alla prima vocale della sillaba accentata
    if accento is not None:
        j = accento
        while j < len(f) and f[j] not in VOCALI:
            j += 1
        if j < len(f):
            f[j] = "ˈ" + f[j]
    # doppie come le scrive espeak: occlusive e affricate con «ː» (tː, dzː, tʃː), le altre con la lettera ripetuta (ll, ss)
    uniti = []
    i = 0
    while i < len(f):
        a = f[i]
        b = f[i + 1] if i + 1 < len(f) else ""
        bn = b.lstrip("ˈ")
        if b and (a == bn or (a == "d" and bn in ("dz", "dʒ")) or (a == "t" and bn in ("ts", "tʃ"))) and a not in VOCALI:
            acc = "ˈ" if b.startswith("ˈ") else ""
            if bn in OCCLUSIVE:
                uniti.append(acc + bn + "ː")
            else:
                uniti.append(bn + acc + bn)
            i += 2
            continue
        uniti.append(a)
        i += 1
    s = "".join(uniti)
    # la «r» doppia e la «r» dopo una consonante come le scrive espeak
    s = s.replace("rː", "rɾ")
    s = re.sub(r"(?<=[ptkbdɡfv])r", "ɾ", s)
    return s


def espeak(testo):
    """Come PiperVoice.phonemize: la punteggiatura resta, le frasi si dividono dove espeak vede la fine di una frase."""
    frasi, cur = [], ""
    for ph, term, fine in espeakbridge.get_phonemes(testo):
        cur += re.sub(r"\([^)]+\)", "", ph) + term
        if not fine:
            cur += " "
        else:
            frasi.append(cur)
            cur = ""
    if cur.strip():
        frasi.append(cur)
    return frasi


def _parola_espeak(w, atona=False):
    f = pulisci_espeak("".join(p[0] for p in espeakbridge.get_phonemes(w)).replace(" ", ""))
    # presa da sola, espeak le dà accento e allungamento: dentro la frase una parola atona non li ha
    return f.replace("ˈ", "").replace("ˌ", "").replace("ː", "") if atona else f


def lessico(testo):
    """Fonemi frase per frase (stessa divisione in frasi di espeak), parola per parola dal dizionario quando c'è."""
    # le parole del testo, nello stesso ordine
    token = re.findall(r"[A-Za-zÀ-ÿ]+(?:'[A-Za-zÀ-ÿ]+)?|[,.;:!?]", testo)
    out, corrente = [], []
    for t in token:
        if t in ",.;:!?":
            corrente.append(t)
            if t in ".!?":
                out.append(" ".join(corrente).replace(" ,", ",").replace(" .", ".").replace(" ?", "?").replace(" !", "!").replace(" ;", ";").replace(" :", ":"))
                corrente = []
            continue
        w = t.lower()
        if w in ATONE:
            corrente.append(_parola_espeak(t, atona=True))
            continue
        if "'" in w:
            corrente.append(_parola_espeak(t))
            continue
        d = dal_dizionario(w)
        corrente.append(da_gruut(d) if d else _parola_espeak(t))
    if corrente:
        out.append(" ".join(corrente).replace(" ,", ",").replace(" ;", ";").replace(" :", ":"))
    return [o for o in out if o.strip(" ,.;:!?")]


# espeak-ng e la connessione al dizionario non reggono due thread insieme: un lucchetto
# (la fonetizzazione è veloce; la parte lenta, la sintesi, resta in parallelo)
_LUCCHETTO = threading.Lock()


def fonemi(testo, modo):
    with _LUCCHETTO:
        return _fonemi(testo, modo)


def _fonemi(testo, modo):
    if modo == "espeak":
        return espeak(testo)
    if modo == "pulito":
        return [pulisci_espeak(f) for f in espeak(testo)]
    if modo == "lessico":
        return lessico(testo)
    raise ValueError(modo)


# ------------------------------------------------------------------ misure

def non_italiani(lista):
    return sum(1 for f in lista for c in f if c not in STANDARD)


def _nucleo(f):
    """Vocali e accento di una parola: 'ˈkwɔre' → 'ˈɔe' (per confrontare con il dizionario)."""
    return "".join(c for c in f if c in VOCALI or c == "ˈ")


def accordo(testo, fonemi_di):
    """Per le parole piene del testo che sono nel dizionario: quante hanno vocali e accento uguali al dizionario."""
    giuste = tot = 0
    for w in re.findall(r"[A-Za-zÀ-ÿ]+", testo):
        lw = w.lower()
        if lw in ATONE or len(lw) < 3:
            continue
        d = dal_dizionario(lw)
        if not d:
            continue
        atteso = _nucleo(da_gruut(d)).replace("j", "").replace("w", "")
        avuto = _nucleo("".join(fonemi_di(w))).replace("j", "").replace("w", "")
        # una sola vocale: l'accento non conta (espeak non lo segna sui monosillabi)
        if sum(c in VOCALI for c in atteso) == 1:
            atteso, avuto = atteso.replace("ˈ", ""), avuto.replace("ˈ", "")
        tot += 1
        giuste += atteso == avuto
    return giuste, tot


if __name__ == "__main__":
    for t in ["La paura passa. Il cuore corre!", "Una gazzella trova Hài sull'isola, e lo allatta.", "Ogni battito porta ossigeno ai muscoli."]:
        for m in ("espeak", "pulito", "lessico"):
            print(m.ljust(8), fonemi(t, m))
