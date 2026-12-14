"""Misura veloce dei fotogrammi al secondo su un telefono lento simulato (CPU rallentata, densità 3).

Uso: python3 strumenti/prestazioni.py [livelli...] [--rallenta 4]
Soglia del progetto: almeno 30 fotogrammi al secondo in ogni scena.
"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import collaudo as C
from playwright.async_api import async_playwright


async def main():
    arg = [a for a in sys.argv[1:] if not a.startswith("--")]
    rall = 4
    if "--rallenta" in sys.argv:
        rall = int(sys.argv[sys.argv.index("--rallenta") + 1])
        arg = [a for a in arg if a != str(rall)]
    livelli = [int(a) for a in arg] or [1, 2]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=C.CHROME, args=["--no-sandbox"])
        for n in livelli:
            r = await C.prestazioni(b, n, rall)
            print("Livello %d (CPU / %d):" % (n, rall), r, "OK" if min(r.values()) >= 30 else "SOTTO 30", flush=True)
        await b.close()

asyncio.run(main())
