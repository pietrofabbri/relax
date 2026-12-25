"""Un ragazzo simulato progetta i livelli 5, 6 e 7 con prove/progetta.html, su un telefono finto.

Uso:  python3 prove/telefono/progetta.py
Controlla: il progetto completo, il salvataggio dopo la ricarica, il testo copiato, il file salvato e riaperto,
i file sbagliati, e che ogni «Provalo nel gioco» apra davvero il pezzo giusto senza errori.
"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from comune import CHROME, servi

male = 0


def esito(nome, ok, nota=""):
    global male
    male += not ok
    print("%s  %s%s" % ("ok " if ok else "NO ", nome, "" if ok else "   " + str(nota)[:300]), flush=True)


RIEMPI = """() => {
  const cambia = (e, v, q) => { if (e.type === 'checkbox' || e.type === 'radio') e.checked = v; else e.value = v; e.dispatchEvent(new Event(q, { bubbles: true })); };
  const gesti = Object.keys(PROGETTO.GESTI).filter(k => k !== 'nuovo');
  for (let i = 0; i < 4; i++) cambia(document.querySelectorAll('#scene > .scena')[i].querySelector('input[type=checkbox]'), true, 'change');
  document.getElementById('aggiungi').click();
  cambia([...document.querySelectorAll('.titolo-suo')].pop(), 'La mia scena <b>"5"</b>', 'input');
  let tipi = [...new Set(gesti.map(k => PROGETTO.GESTI[k].tipo))], n = 0;
  for (const s of document.querySelectorAll('#scene > .scena.usata')) {
    const t = tipi[n++ % tipi.length];
    cambia(s.querySelector('select'), gesti.find(k => PROGETTO.GESTI[k].tipo === t), 'change');
    cambia(s.querySelector('textarea'), 'Fa una cosa, è facile', 'input');
  }
  cambia(document.querySelector('#idee input'), true, 'change');
  for (const c of document.querySelectorAll('[data-campo]')) if (c.tagName !== 'SELECT') cambia(c, 'Risposta per ' + c.dataset.campo, 'input');
  cambia(document.querySelector('[data-campo=gestoSfida]'), 'respiro', 'change');
  for (const c of document.querySelectorAll('#regole input')) cambia(c, true, 'change');
}"""


async def main():
    base, server = servi()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--mute-audio"])
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, service_workers="block", accept_downloads=True)
        pg, err = await ctx.new_page(), []
        pg.on("pageerror", lambda e: err.append(str(e)))
        await pg.goto(base + "/prove/progetta.html")
        for n in (5, 6, 7):
            await pg.click("#livelli button[data-n='%d']" % n)
            await pg.evaluate(RIEMPI)
            stato = await pg.inner_text("#stato")
            esito("livello %d: riempito tutto, il progetto risulta completo" % n, "progetto completo" in stato, await pg.inner_text("#consigli"))
            await pg.reload()
            esito("livello %d: dopo la ricarica c'è ancora tutto" % n, await pg.inner_text("#stato") == stato, await pg.inner_text("#stato"))
            await pg.click("#copia")
            testo = await pg.input_value("#copione")
            esito("livello %d: il testo copiato è completo" % n, "(da decidere)" not in testo and 'La mia scena <b>"5"</b>' in testo and "Nessuna." in testo, testo)
            esito("livello %d: ciò che scrive il ragazzo resta testo" % n, await pg.locator(".scena b").count() == 0)
            async with pg.expect_download() as d:
                await pg.click("#salva")
            file = "/tmp/progetto-%d.json" % n
            await (await d.value).save_as(file)
            await pg.click("#vuoto"); await pg.click("#vuoto")
            vuoto = await pg.inner_text("#stato")
            await pg.set_input_files("#file", file)
            await pg.wait_for_timeout(150)
            esito("livello %d: svuotato e riaperto dal file torna com'era" % n, vuoto.startswith("0 scene") and await pg.inner_text("#stato") == stato, vuoto)
            esito("livello %d: niente esce dallo schermo" % n, await pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        prima = await pg.inner_text("#stato")
        for nome, corpo in (("vuoto", ""), ("non JSON", "ciao"), ("lista", "[]"), ("nullo", "null"), ("altro livello", '{"livello":99,"scene":[]}'), ("scene rotte", '{"livello":7,"scene":"x"}')):
            await pg.set_input_files("#file", {"name": "x.json", "mimeType": "application/json", "buffer": corpo.encode()})
            await pg.wait_for_timeout(100)
            esito("file sbagliato (%s): lo dice e non cambia nulla" % nome, "non è un progetto" in await pg.inner_text("#nota") and await pg.inner_text("#stato") == prima, await pg.inner_text("#nota"))
        await pg.evaluate("localStorage.setItem('respira.progetto.6', '{\"scene\":[null,{\"id\":\"mia1\",\"nota\":5}],\"campi\":7,\"regole\":[]}')")
        await pg.click("#livelli button[data-n='6']")
        esito("memoria rovinata: la pagina si apre lo stesso", await pg.locator("#scene > .scena").count() > 0)
        esito("nessun errore nella pagina", not err, err)

        gesti = await pg.evaluate("Object.entries(PROGETTO.GESTI).filter(g => g[1].prova).map(g => [g[0], '../index.html?' + new URLSearchParams(g[1].prova)])")

        async def apri(nome, via):
            g, guai = await ctx.new_page(), []
            g.on("pageerror", lambda e: guai.append(str(e)))
            await g.goto(base + "/prove/" + via)
            try:
                await g.wait_for_selector("#pannello:not(.nascosto) #pannello-azioni button", timeout=15000)
                titolo = (await g.inner_text("#pannello")).strip()
                await g.click("#pannello-azioni button.principale")
                await g.wait_for_selector("#pannello", state="hidden", timeout=15000)
                await g.wait_for_timeout(1500)
                tappa = via.split("tappa=")[1].split("&")[0]
                qui = await g.evaluate("(function () { var m = Salvataggio.modoProva(); return m && m.tappa; })()")
                esito("gesto «%s»: si apre e parte" % nome, bool(titolo) and qui == tappa and not guai, (titolo[:60], qui, guai))
            except Exception as e:
                esito("gesto «%s»: si apre e parte" % nome, False, str(e)[:200])
            await g.close()
        for i in range(0, len(gesti), 3):
            await asyncio.gather(*[apri(*g) for g in gesti[i:i + 3]])
        await b.close()
    server.shutdown()
    print("Tutto bene." if not male else "%d prove non passate." % male)
    return 1 if male else 0

sys.exit(asyncio.run(main()))
