"""Gioca da solo il prototipo della meccanica del livello 3 (prove/sinuhe-meccanica.html).

Uso:
    python3 strumenti/test_sinuhe.py [cartella_foto] [--schermo 390x844]   # foto in /tmp/foto_sinuhe; schermo predefinito 844x390

Apre la pagina con ?veloce=1&calmo=1 su un telefono 844x390, tocca Avanti, sceglie una carta-emozione,
fa i respiri (tieni premuto, poi lascia più a lungo) e controlla che si arrivi alla fine dei tre allarmi
senza errori JavaScript. Esce con codice 1 se qualcosa non va.
Serve Playwright per Python e Google Chrome in /usr/bin/google-chrome.
"""
import asyncio, os, sys, time
from playwright.async_api import async_playwright

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGINA = "file://" + os.path.join(RADICE, "prove", "sinuhe-meccanica.html") + "?veloce=1&calmo=1"
SCHERMO = (844, 390)
if "--schermo" in sys.argv:
    SCHERMO = tuple(int(v) for v in sys.argv[sys.argv.index("--schermo") + 1].split("x"))
FOTO = next((a for a in sys.argv[1:] if not a.startswith("--") and not a[:1].isdigit()), "/tmp/foto_sinuhe")
CHROME = "/usr/bin/google-chrome"


async def main():
    os.makedirs(FOTO, exist_ok=True)
    errori, carte, respiri, foto = [], 0, 0, 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": SCHERMO[0], "height": SCHERMO[1]}, has_touch=False)
        pg.on("pageerror", lambda e: errori.append(str(e)))
        pg.on("console", lambda m: errori.append(m.text) if m.type == "error" else None)
        await pg.goto(PAGINA)
        await pg.wait_for_timeout(500)
        inizio = time.time()
        while time.time() - inizio < 120:
            if await pg.evaluate("document.body.dataset.finito === '1'"):
                await pg.screenshot(path=os.path.join(FOTO, "fine.png"))
                break
            if await pg.is_visible("#carte"):
                if carte == 0:
                    await pg.screenshot(path=os.path.join(FOTO, "carte.png"))
                await pg.click("#carte .emozione >> nth=0")
                carte += 1
            elif await pg.is_visible("#avanti"):
                await pg.screenshot(path=os.path.join(FOTO, f"passo{foto:02d}.png")); foto += 1
                await pg.click("#btn-avanti")
            else:
                # un respiro: l'aria entra (tieni premuto) e poi esce più a lungo
                await pg.mouse.move(SCHERMO[0] // 3, SCHERMO[1] // 2)
                await pg.mouse.down()
                await pg.wait_for_timeout(320)
                await pg.mouse.up()
                await pg.wait_for_timeout(650)
                respiri += 1
                if respiri == 2:
                    await pg.screenshot(path=os.path.join(FOTO, "respiro.png"))
            await pg.wait_for_timeout(150)
        finito = await pg.evaluate("document.body.dataset.finito === '1'")
        await b.close()
    print(f"Schermo {SCHERMO[0]}x{SCHERMO[1]}. Carte scelte: {carte}; tentativi di respiro: {respiri}; finito: {finito}; errori JavaScript: {len(errori)}")
    for e in errori:
        print("  ERRORE", e)
    print(f"Foto in {FOTO}")
    sys.exit(0 if finito and carte == 3 and not errori else 1)


asyncio.run(main())
