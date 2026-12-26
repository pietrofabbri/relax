"""Genera i PDF di approfondimento dai file contenuto.txt.
Uso: python3 testi/comune/genera.py [odissea sinuhe ...]   (senza nomi: tutti)
Servono: Playwright, Google Chrome (o CHROME=percorso), carattere Lora."""
import asyncio, html, json, os, re, sys
from pathlib import Path
from playwright.async_api import async_playwright
sys.path.insert(0, str(Path(__file__).parent))
from diritti import NOTE, DUDU, COST, PREMESSA, FONTIDUDU

QUI = Path(__file__).resolve().parent
TESTI = QUI.parent
CHROME = os.environ.get("CHROME", "/usr/bin/google-chrome")
# cartella: nome del PDF
NOMI = {
 "odissea": "Odissea - la storia e i diritti umani",
 "sinuhe": "Sinuhe - la storia e i diritti umani",
 "popol-vuh": "Popol Vuh - la storia e i diritti umani",
 "maui": "Maui e il sole - la storia e i diritti umani",
 "urashima": "Urashima Taro - la storia e i diritti umani",
 "sundiata": "Sundiata - la storia e i diritti umani",
}

def articolo(m):
    quale, n, tipo = m.group(1), int(m.group(2)), m.group(3)
    tit, commi = (DUDU if quale == "DUDU" else COST)[n]
    nome = "Dichiarazione universale" if quale == "DUDU" else "Costituzione italiana"
    if quale == "DUDU":
        corpo = "<br>".join(f"{i}. {c}" for i, c in enumerate(commi, 1)) if len(commi) > 1 else commi[0]
        rif = f"Dichiarazione universale dei diritti umani, art. {n} (testo integrale)"
    else:
        corpo = "<br>".join(commi)
        rif = f"Costituzione della Repubblica italiana, art. {n} (testo integrale)"
        if n == 9:
            rif = "Costituzione della Repubblica italiana, art. 9 (testo vigente; l'ultimo comma è stato aggiunto dalla legge costituzionale 11 febbraio 2022, n. 1)"
    tipo = "collegamento diretto" if tipo == "diretto" else "contesto"
    return f"## {nome}, articolo {n}: {tit} ({tipo})\n<blockquote>«{corpo}»<span class=\"rif\">{rif}</span></blockquote>"

class Conv:
    def __init__(self):
        self.defs = {}
    def nota_libera(self, m):
        # [[termine|definizione]]; il termine visibile e quello in nota coincidono
        t, d = m.group(1), m.group(2)
        k = "x" + re.sub(r"\W", "_", t.lower())
        self.defs[k] = [t, d]
        return f'<span class="g" data-k="{k}">{t}</span>'
    def nota_comune(self, m):
        k, t = m.group(1), m.group(2)
        self.defs[k] = list(NOTE[k])
        return f'<span class="g" data-k="{k}">{t or NOTE[k][0]}</span>'
    def inline(self, s):
        s = re.sub(r"\[\[([^|\]]+)\|([^\]]+)\]\]", self.nota_libera, s)
        s = re.sub(r"\{(\w+)(?:\|([^}]+))?\}", self.nota_comune, s)
        s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
        return re.sub(r"\*(.+?)\*", r"<i>\1</i>", s)
    def html(self, src):
        src = re.sub(r"@@PREMESSA\|(.+?)\|(.+?)@@", lambda m: PREMESSA.format(dove=m[1], chi=m[2]), src)
        src = re.sub(r"@@(DUDU|COST)(\d+)\|(.+?)@@", articolo, src).replace("@@FONTIDUDU@@", FONTIDUDU)
        out, tab, lista, meta = [], [], [], {}
        def chiudi():
            if tab:
                r = "".join("<tr>" + "".join(f"<{'th' if i == 0 else 'td'}>{self.inline(c)}</{'th' if i == 0 else 'td'}>" for c in riga) + "</tr>" for i, riga in enumerate(tab))
                out.append(f"<table>{r}</table>"); tab.clear()
            if lista:
                out.append('<ol class="fonti">' + "".join(f"<li>{x}</li>" for x in lista) + "</ol>"); lista.clear()
        for r in src.split("\n"):
            r = r.strip()
            m = re.match(r"(TITOLO|SOTTO|INDICE): (.+)", r)
            if m:
                meta[m[1]] = m[2]
                if m[1] == "INDICE":
                    voci = "".join(f"<p>{i}. {v}</p>" for i, v in enumerate(m[2].split("; "), 1))
                    out.append(f'<div class="frontespizio"><p class="nota">Testo di approfondimento</p><h1>{self.inline(meta["TITOLO"])}</h1><p class="sottotitolo">{meta["SOTTO"]}</p></div>')
                    out.append(f'<div class="indice">{voci}<p class="nota">Le parole contrassegnate da un numero sono spiegate in nota a piè di pagina.</p></div>')
                continue
            if r.startswith("|"):
                # le barre dentro le note [[a|b]] non separano le colonne
                p = re.sub(r"\[\[[^\]]+\]\]", lambda m: m[0].replace("|", "\0"), r[1:])
                tab.append([c.replace("\0", "|") for c in p.split("|")]); continue
            if r.startswith("- "):
                lista.append(self.inline(r[2:])); continue
            chiudi()
            if not r: continue
            if r.startswith("## "): out.append(f"<h3>{self.inline(r[3:])}</h3>")
            elif r.startswith("# "): out.append(f"<h2>{self.inline(r[2:])}</h2>")
            elif r.startswith("!"):
                f, cap, h = r[1:].split("|")
                svg = (TESTI / "mappe" / f"{f}.svg").as_uri()
                out.append(f'<figure><img src="{svg}" style="height:{h}mm"><figcaption>{cap}</figcaption></figure>')
            elif r.startswith("NOTA: "): out.append(f'<p class="nota">{self.inline(r[6:])}</p>')
            elif r.startswith("<blockquote>"): out.append(self.inline(r))
            else: out.append(f"<p>{self.inline(r)}</p>")
        chiudi()
        return "\n".join(out)

# stile e impaginazione sono quelli del testo su Hayy (testi/hayy/genera.py)
def stile_e_script():
    s = (TESTI / "hayy" / "genera.py").read_text()
    css = re.search(r'CSS = """(.*?)"""', s, re.S)[1]
    js = re.search(r'JS = """(.*?)""" %', s, re.S)[1]
    css += "\np,td,li,blockquote{overflow-wrap:break-word}h2,h3{break-after:avoid}td:first-child{min-width:78px}"
    return css, js

async def main(quali):
    css, js = stile_e_script()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox", "--allow-file-access-from-files"])
        for q in quali:
            c = Conv()
            corpo = c.html((TESTI / q / "contenuto.txt").read_text())
            doc = f'<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>{html.escape(NOMI[q])}</title><style>{css}</style></head><body><div id="src">{corpo}</div><script>Promise.all([document.fonts.load("14px Testo"),document.fonts.load("italic 14px Testo"),document.fonts.load("bold 14px Testo"),...[...document.images].map(i=>i.decode())]).then(()=>{{{js % json.dumps(c.defs, ensure_ascii=False)}}});</script></body></html>'
            tmp = TESTI / q / "_pagina.html"
            tmp.write_text(doc)
            pg = await b.new_page(viewport={"width": 794, "height": 1123})
            pg.on("pageerror", lambda e: print("ERRORE", e))
            await pg.goto(tmp.as_uri())
            await pg.wait_for_function("document.body.dataset.pronto", timeout=30000)
            n = await pg.evaluate("document.body.dataset.pronto")
            troppo = await pg.evaluate("[...document.querySelectorAll('.corpo')].map((c,i)=>[i+1,c.scrollHeight-c.clientHeight]).filter(x=>x[1]>1)")
            await pg.pdf(path=str(TESTI / q / f"{NOMI[q]}.pdf"), width="210mm", height="297mm", print_background=True, prefer_css_page_size=True)
            print(q, "pagine", n, "note", len(c.defs), "fuori pagina", troppo)
            await pg.close(); tmp.unlink()
        await b.close()

if __name__ == "__main__":
    asyncio.run(main(sys.argv[1:] or list(NOMI)))
