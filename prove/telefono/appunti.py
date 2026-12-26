"""Prova gli appunti di chi gioca (js/appunti.js) e la mappa dei quattro livelli su schermi diversi.

Uso: python3 prove/telefono/appunti.py
"""
import asyncio
import os
import sys

from playwright.async_api import async_playwright

RADICE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGINA = "file://" + os.path.join(RADICE, "index.html")
SCHERMI = [(844, 390), (667, 375), (640, 320), (390, 844), (360, 640)]
esiti = []


def segna(nome, va):
    esiti.append(va)
    print(("ok  " if va else "NO  ") + nome)


async def prova(browser, w, h):
    c = await browser.new_context(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True)
    errori = []
    p = await c.new_page()
    p.on("pageerror", lambda e: errori.append(str(e)))
    dove = f"{w}x{h}: "
    await p.goto(PAGINA + "?seme=7")
    await p.wait_for_selector(".grande-gioca")
    segna(dove + "chi gioca normalmente non vede la matita", await p.locator("#btn-appunti").count() == 0)
    await p.goto(PAGINA + "?seme=7&appunti=1")
    await p.wait_for_selector(".grande-gioca")
    await p.evaluate("document.querySelector('.grande-gioca').click()")
    await p.wait_for_selector("#scegli-livello-4")
    dentro = await p.evaluate("""() => { const P = document.getElementById('pannello');
      const r = [...document.querySelectorAll('.isola-livello, #pannello-azioni .bottone')].map(x => x.getBoundingClientRect());
      return r.length === 5 && r.every(x => x.left >= 0 && x.right <= innerWidth) &&
        (Math.max(...r.map(x => x.bottom)) <= innerHeight || P.scrollHeight > P.clientHeight); }""")
    segna(dove + "quattro livelli e «Indietro» raggiungibili", dentro)
    await p.evaluate("document.getElementById('scegli-livello-4').click()")
    await p.wait_for_timeout(2500)
    await p.tap("#btn-appunti")
    prima = await p.evaluate("document.getElementById('pannello').innerText + (document.getElementById('racconto') || {}).innerText")
    await p.fill("#appunti textarea", "La prima frase è troppo lunga")
    segna(dove + "l'appunto sa il punto del gioco", "Livello 4" in await p.inner_text(".appunti-dove"))
    await p.tap("#appunti .bottone.principale")
    dopo = await p.evaluate("document.getElementById('pannello').innerText + (document.getElementById('racconto') || {}).innerText")
    segna(dove + "scrivere non fa andare avanti il gioco", prima == dopo)
    await p.goto(PAGINA + "?seme=7")
    await p.wait_for_selector("#btn-appunti")
    await p.tap("#btn-appunti")
    segna(dove + "l'appunto c'è ancora dopo aver chiuso il gioco", "1" in await p.inner_text(".appunti-nota"))
    foglio = await p.evaluate("(() => { const r = document.querySelector('.appunti-foglio').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })()")
    segna(dove + "il foglio sta nello schermo", foglio)
    await p.screenshot(path=f"/tmp/appunti-{w}.png")
    await p.evaluate("Object.defineProperty(navigator, 'clipboard', { value: { writeText: t => { window.copiato = t; return Promise.resolve(); } } })")
    await p.tap("#appunti .bottone.secondario")
    copiato = await p.evaluate("window.copiato || ''")
    segna(dove + "si copiano testo e punto", "troppo lunga" in copiato and "Livello 4" in copiato)
    segna(dove + "nessun errore " + "; ".join(errori), not errori)
    await c.close()


async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path="/usr/bin/google-chrome")
        await asyncio.gather(*[prova(b, w, h) for w, h in SCHERMI])
        await b.close()
    print(f"{sum(esiti)} su {len(esiti)}")
    sys.exit(0 if all(esiti) else 1)


asyncio.run(main())
