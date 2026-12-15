"""Genera il kit stampabile per la prova del gioco con i ragazzi (documentazione/prova-ragazzi/kit-prova.pdf).

Contenuto: consenso dei genitori, istruzioni per chi osserva, foglio di osservazione,
faccine prima e dopo (Smileyometer), tabella «Lo rifaresti?», domande prima e dopo.
Nessun dato personale: ogni ragazzo è un codice (R1, R2...).
"""
import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
USCITA = os.path.join(RADICE, "documentazione", "prova-ragazzi", "kit-prova.pdf")
pdfmetrics.registerFont(TTFont("S", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("SB", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"))
W, H = A4
M = 50

MINIGIOCHI = {
    1: ["Seguire Hayy", "Gli animali", "La corsa", "I cocchi", "La cerva", "Il fuoco", "Il calore", "L'alba",
        "Prova: il bosco", "Prova: la scogliera", "Prova: la notte"],
    2: ["Calmare Ulisse (persone di fiducia)", "I venti nell'otre", "La vela col respiro", "Il timone (riposare)",
        "Contare il polso", "Il ritmo del cuore che dorme", "La nave nella tempesta", "Calmare i venti fino a Itaca",
        "Prova: il porto", "Prova: gli scogli", "Prova: la tempesta"],
}


def testo(c, x, y, s, size=11, bold=False, larg=W - 2 * M):
    c.setFont("SB" if bold else "S", size)
    parole, riga = s.split(" "), ""
    for p in parole:
        prova = (riga + " " + p).strip()
        if c.stringWidth(prova, "SB" if bold else "S", size) > larg:
            c.drawString(x, y, riga); y -= size * 1.4; riga = p
        else:
            riga = prova
    if riga:
        c.drawString(x, y, riga); y -= size * 1.4
    return y


def titolo(c, s, sotto=None):
    c.setFillColorRGB(0.12, 0.16, 0.28)
    c.rect(0, H - 70, W, 70, fill=1, stroke=0)
    c.setFillColorRGB(1, 1, 1)
    c.setFont("SB", 20); c.drawString(M, H - 42, s)
    if sotto:
        c.setFont("S", 10); c.drawString(M, H - 60, sotto)
    c.setFillColorRGB(0, 0, 0)
    return H - 100


def faccina(c, x, y, r, umore):
    c.circle(x, y, r)
    c.circle(x - r * 0.35, y + r * 0.25, r * 0.08, fill=1)
    c.circle(x + r * 0.35, y + r * 0.25, r * 0.08, fill=1)
    p = c.beginPath()
    curva = [-0.45, -0.25, 0, 0.25, 0.45][umore]
    p.moveTo(x - r * 0.45, y - r * 0.35)
    p.curveTo(x - r * 0.2, y - r * 0.35 - curva * r, x + r * 0.2, y - r * 0.35 - curva * r, x + r * 0.45, y - r * 0.35)
    c.drawPath(p)


def riga_tabella(c, y, celle, larghezze, alt=22, bold=False):
    x = M
    for t, w in zip(celle, larghezze):
        c.rect(x, y - alt + 6, w, alt)
        c.setFont("SB" if bold else "S", 9.5)
        c.drawString(x + 4, y - alt + 12, t)
        x += w
    return y - alt


c = canvas.Canvas(USCITA, pagesize=A4)
c.setTitle("Respira - kit per la prova con i ragazzi")

# 1. consenso
y = titolo(c, "Respira: prova del gioco", "Modulo per i genitori")
for par in [
    "Gentili genitori,",
    "nell'ambito di un progetto scolastico è stato realizzato «Respira», un gioco per telefono che racconta storie antiche di culture diverse e spiega in modo semplice come respiro e battito del cuore ci aiutano a calmarci.",
    "Chiediamo il permesso di far giocare vostro figlio o vostra figlia per circa 15 minuti, a scuola, alla presenza di un adulto.",
    "Che cosa faremo: osserveremo come gioca e gli faremo alcune domande con faccine da colorare. Non ci saranno foto, video o registrazioni audio. Il gioco non raccoglie dati e funziona anche senza internet. Sugli appunti non scriveremo il nome: ogni ragazzo sarà indicato con un codice (R1, R2...).",
    "Il microfono del telefono si usa solo se il ragazzo lo sceglie: sente il soffio, ma non registra niente e non manda niente.",
    "Respirare lentamente è sicuro; il gioco ricorda di non trattenere mai il fiato a lungo e di fermarsi se gira la testa.",
    "Vostro figlio può smettere quando vuole, senza dare spiegazioni.",
]:
    y = testo(c, M, y, par) - 8
y -= 10
for riga in ["Io sottoscritto/a ______________________________________ genitore di ______________________________",
             "[  ] acconsento        [  ] non acconsento        alla partecipazione alla prova del gioco.",
             "Data ______________          Firma ________________________________________",
             "(Se i genitori sono due, firmano entrambi: _________________________________________ )"]:
    y = testo(c, M, y, riga) - 14
c.showPage()

# 2. istruzioni per chi osserva
y = titolo(c, "Istruzioni per chi osserva", "Da leggere prima della prova (circa 25 minuti per ragazzo)")
passi = [
    ("Prima (3 min)", "Spiegare: «Stiamo provando un gioco, non stiamo provando te. Se qualcosa non va, è colpa del gioco.» Far fare la faccina PRIMA e le 6 domande PRIMA (pagina 4)."),
    ("Durante (15 min)", "Dare il telefono già acceso sulla schermata iniziale, con l'audio. Non aiutare e non suggerire: se il ragazzo chiede, dire «Prova tu, cosa faresti?». Aiutare solo se è bloccato da più di 1 minuto, e segnarlo. Scrivere sul foglio di osservazione (pagina 3) dove esita, rilegge, ride, sbuffa, si arrende."),
    ("Dopo (7 min)", "Faccina DOPO e le stesse 6 domande DOPO (pagina 5), poi la tabella «Lo rifaresti?» (pagina 6). Risposte giuste: 1 no; 2 il sangue; 3 il cervello che decide; 4 l'adrenalina resta nel sangue; 5 va più piano; 6 30 secondi × 2. Poi chiedere, guardando insieme il gioco: «Cosa ti è piaciuto di più? Cosa cambieresti?». Ai più piccoli è difficile «pensare ad alta voce» mentre giocano: meglio chiedere dopo."),
    ("Sicurezza", "Se il ragazzo dice che gli gira la testa: fermarsi, respirare normalmente, segnarlo. Non insistere mai sul trattenere il respiro."),
    ("Privacy", "Niente nomi sui fogli, solo il codice R1, R2... Niente foto o video. I fogli restano a scuola."),
    ("Dopo tutti i ragazzi", "Ricopiare i fogli in risultati.csv (una riga per ragazzo: 1 giusta, 0 sbagliata, vuoto se «non lo so») e lanciare strumenti/analizza_prova.py: dice se dopo il gioco si risponde meglio. Per dirlo servono almeno 12 ragazzi; con 5-8 si vede soprattutto come giocano. Segnare anche i 5 problemi visti più spesso, correggere e riprovare con altri ragazzi."),
]
for t, d in passi:
    y = testo(c, M, y, t, 12, True)
    y = testo(c, M + 10, y, d, 10.5, larg=W - 2 * M - 10) - 10
c.showPage()

# 3. foglio di osservazione
y = titolo(c, "Foglio di osservazione", "Codice ragazzo: R___    Età: ___    Livello giocato: 1 / 2    Microfono: sì / no")
y = riga_tabella(c, y, ["Minuto", "Dove (capitolo, schermata)", "Cosa succede", "Tipo"], [55, 160, 220, 60], bold=True)
for i in range(20):
    y = riga_tabella(c, y, ["", "", "", ""], [55, 160, 220, 60])
y -= 14
testo(c, M, y, "Tipo: E = esita (più di 5 secondi fermo)   L = rilegge   R = ride / si diverte   S = sbuffa   A = chiede aiuto   F = si arrende   G = gira la testa", 9)
c.showPage()

# 4. faccine e domande prima / dopo
# 5 domande, una per ogni idea principale dei due livelli; le stesse prima e dopo
# (risposte giuste, per chi osserva: no; il sangue; il cervello che decide; l'adrenalina resta nel sangue; va più piano; 30 × 2)
domande = [
    ("Il battito del cuore si può comandare come il respiro?", "sì / no / non lo so"),
    ("Chi porta l'ossigeno dai polmoni ai muscoli?", "il sangue / i nervi / l'aria / non lo so"),
    ("Quando prendi al volo una cosa che cade, che cosa usa più tempo?", "i nervi / il cervello che decide / la mano / non lo so"),
    ("Dopo uno spavento il cuore corre ancora per un po'. Perché?", "______________________________________"),
    ("Quando respiri piano, il cuore di solito…", "va più veloce / va più piano / non cambia"),
    ("Per contare il battito: quanti secondi conti, e poi per quanto moltiplichi?", "____ secondi  × ____"),
]
nomi = ["Bruttissimo", "Brutto", "Così così", "Bello", "Bellissimo"]
for quando, frase in [("PRIMA", "PRIMA di giocare: quanto pensi che sarà divertente? Fai un cerchio."),
                      ("DOPO", "DOPO aver giocato: quanto è stato divertente? Fai un cerchio.")]:
    y = titolo(c, "Faccine e domande " + quando, "Codice ragazzo: R___")
    y = testo(c, M, y, frase, 12, True) - 10
    for i in range(5):
        x = M + 45 + i * 100
        faccina(c, x, y - 25, 24, i)
        c.setFont("S", 9); c.drawCentredString(x, y - 65, nomi[i])
    y -= 100
    y = testo(c, M, y, "Domande " + quando + " (se non sai, scrivi «non lo so»: va bene)", 12, True) - 6
    for i, (d, r) in enumerate(domande):
        y = testo(c, M + 10, y, "%d. %s" % (i + 1, d), 11, larg=W - 2 * M - 10)
        y = testo(c, M + 30, y, r, 11) - 10
    c.showPage()

# 5. lo rifaresti?
for n in (1, 2):
    y = titolo(c, "Lo rifaresti? (livello %d)" % n, "Codice ragazzo: R___    Fai una crocetta")
    y = riga_tabella(c, y, ["Minigioco", "Sì", "Forse", "No"], [320, 60, 60, 60], alt=26, bold=True)
    for g in MINIGIOCHI[n]:
        y = riga_tabella(c, y, [g, "", "", ""], [320, 60, 60, 60], alt=26)
    y -= 20
    y = testo(c, M, y, "La cosa più bella: ____________________________________________________________", 11) - 10
    y = testo(c, M, y, "La cosa da cambiare: __________________________________________________________", 11)
    c.showPage()

c.save()
print(USCITA)
