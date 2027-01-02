"""iPhone e Android finti (Chromium): le cose che si provano di solito con il telefono in mano.

Uso:  python3 prove/telefono/emula_telefoni.py [avvio,gira,interruzione,memoria,offline,microfono]
Il microfono riceve file audio costruiti da genera_suoni.py (lanciarlo prima).
Chromium imita schermo, tocco e nome del telefono, non il motore di Safari: per quello c'è webkit.py.
Schermate in RELAX_TMP/foto (predefinita /tmp/relax/foto). Esito in risultati/telefoni.json
"""
import asyncio, json, os, sys, wave
import numpy as np
from playwright.async_api import async_playwright
from comune import CHROME, TMP, servi

QUI = os.path.dirname(os.path.abspath(__file__))
FOTO = TMP + "/foto"
os.makedirs(FOTO, exist_ok=True)
TELEFONI = ["iPhone SE landscape", "iPhone 14 landscape", "Pixel 7 landscape", "Galaxy S9+ landscape"]
RIS, MALE = [], []


def esito(gruppo, prova, ok, nota=""):
    RIS.append({"gruppo": gruppo, "prova": prova, "ok": bool(ok), "nota": str(nota)[:300]})
    if not ok:
        MALE.append(prova)
    print("%-13s %-66s %s  %s" % (gruppo, prova, "ok" if ok else "NO", str(nota)[:200]), flush=True)


NASCOSTO = """(si) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => si });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => si ? 'hidden' : 'visible' });
  document.dispatchEvent(new Event('visibilitychange')); }"""
FUORI = """() => { const W = innerWidth, H = innerHeight, out = [];
  document.querySelectorAll('button, .dl-titolo, #didascalia.visibile, #suggerimento, h1, h2').forEach(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 2 || s.visibility === 'hidden' || +s.opacity < 0.05 || e.closest('.nascosto')) return;
    if (r.left < -3 || r.right > W + 3) out.push((e.id || e.className) + ' ' + Math.round(r.left) + '-' + Math.round(r.right) + '/' + W);
    if ((r.top < -3 || r.bottom > H + 3) && !e.closest('#pannello,#capitolo,#spiegazione')) out.push((e.id || e.className) + ' alto ' + Math.round(r.top) + '-' + Math.round(r.bottom) + '/' + H); });
  const c = document.getElementById('mondo').getBoundingClientRect(); if (Math.abs(c.width - W) > 2 || Math.abs(c.height - H) > 2) out.push('tela ' + c.width + 'x' + c.height);
  const bb = [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 2 && !e.closest('.nascosto'));
  /* un pulsante che sta sotto uno strato a tutto schermo (il racconto, un pannello) è fuori gioco apposta: non conta */
  const strato = x => x.closest('#racconto,#pannello,#capitolo,#spiegazione,#sconfitta');
  bb.forEach(e => { const r = e.getBoundingClientRect(), su = [];
    [[.5,.5],[.15,.5],[.85,.5],[.5,.2],[.5,.8]].forEach(q => { const t = document.elementFromPoint(r.left + r.width * q[0], r.top + r.height * q[1]); if (t) su.push(t); });
    if (su.length && su.every(t => strato(t) && !strato(t).contains(e))) return;
    const b = su.map(t => t.closest('button')).find(b => b && b !== e);
    if (b) out.push((e.id || e.className) + ' coperto da ' + (b.id || b.className)); });
  return out; }"""


async def pagina(b, p, nome, **o):
    d = dict(p.devices[nome]); d.pop("default_browser_type", None); d.update(o)
    ctx = await b.new_context(**d)
    pg = await ctx.new_page()
    pg.errori = []
    pg.on("pageerror", lambda e: pg.errori.append(str(e)))
    pg.on("console", lambda m: pg.errori.append(m.text) if m.type == "error" else None)
    return ctx, pg


async def tocca(pg, sel):
    """un tocco vero al centro del bottone; dice se qualcos'altro lo copre"""
    await pg.wait_for_selector(sel, timeout=10000)
    x, y, sopra = await pg.evaluate("""(s) => { const e = document.querySelector(s); e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return [x, y, !!t && (e === t || e.contains(t))]; }""", sel)
    if not sopra:
        esito("tocco", "bottone %s coperto da altro o fuori schermo" % sel, False, "%d,%d" % (x, y))
    await pg.touchscreen.tap(x, y)


async def ctx_audio(pg):
    """stato dell'audio senza toccarlo: il contesto viene annotato quando nasce"""
    return await pg.evaluate("window.__ctx ? __ctx.map(c => c.state) : []")

SPIA = """(() => { const C = window.AudioContext; window.__ctx = []; window.AudioContext = class extends C { constructor(...a) { super(...a); window.__ctx.push(this); } }; })()"""


async def fino(pg, js, s=10):
    try:
        await pg.wait_for_function(js, timeout=s * 1000)
        return True
    except Exception:
        return False


async def avvio(b, p, base):
    for t in TELEFONI:
        ctx, pg = await pagina(b, p, t)
        await pg.add_init_script(SPIA)
        await pg.goto(base + "/index.html")
        await pg.wait_for_selector(".grande-gioca")
        await pg.wait_for_timeout(700)
        prima = await ctx_audio(pg)
        await pg.screenshot(path="%s/avvio-%s.png" % (FOTO, t.replace(" ", "_")))
        await tocca(pg, "#btn-voce")
        await pg.wait_for_timeout(1500)
        dopo = await ctx_audio(pg)
        esito("avvio", t + ": audio fermo prima del tocco, attivo dopo", "running" not in prima and dopo[:1] == ["running"], "%s -> %s" % (prima, dopo))
        esito("avvio", t + ": la voce parla al primo tocco", await fino(pg, "Voce.parlando()", 8), "")
        fonte = await pg.evaluate("Voce.fonte(TESTI.livello1.prologo[0].testo)")
        esito("avvio", t + ": legge la voce scelta, non quella del telefono", fonte == "gioco", fonte)
        await tocca(pg, ".grande-gioca"); await pg.wait_for_selector("#scegli-livello-1"); await pg.wait_for_timeout(300)
        f = await pg.evaluate(FUORI)
        await pg.screenshot(path="%s/mappa-%s.png" % (FOTO, t.replace(" ", "_")))
        await tocca(pg, "#scegli-livello-1"); await pg.wait_for_timeout(1200)
        f += await pg.evaluate(FUORI)
        esito("avvio", t + ": tutto dentro lo schermo", not f, f)
        esito("avvio", t + ": nessun errore", not pg.errori, pg.errori)
        await ctx.close()


async def gira(b, p, base):
    for t in ("iPhone SE", "iPhone 14", "Pixel 7"):
        ctx, pg = await pagina(b, p, t)
        v = pg.viewport_size
        for liv, tappa in ((1, "segui"), (2, "respiro")):
            await pg.goto(base + "/index.html?livello=%d&tappa=%s" % (liv, tappa))
            await pg.wait_for_selector("#pannello-azioni .principale")
            f = await pg.evaluate(FUORI)
            await tocca(pg, "#pannello-azioni .principale")
            ok = await fino(pg, "!document.getElementById('capitolo').classList.contains('nascosto')", 8)
            for i in range(4):
                await pg.wait_for_timeout(500)
                w, h = (v["height"], v["width"]) if i % 2 == 0 else (v["width"], v["height"])
                await pg.set_viewport_size({"width": w, "height": h}); await pg.wait_for_timeout(500)
                f += await pg.evaluate(FUORI)
                await pg.screenshot(path="%s/gira-%s-%d-%d.png" % (FOTO, t.replace(" ", "_"), liv, i))
            esito("gira", "%s, livello %d: girando quattro volte tutto resta dentro" % (t, liv), ok and not f, f)
            await pg.wait_for_selector(".dl-scelta", timeout=40000)
            await pg.wait_for_timeout(300)
            # in verticale la domanda si deve poter raggiungere (anche scorrendo) e toccare
            await pg.set_viewport_size(v); await pg.wait_for_timeout(400)
            n = 0
            for i in range(4):
                if await pg.query_selector(".vai-avanti"):
                    break
                for s in await pg.query_selector_all(".dl-scelta:not([disabled])"):
                    try:
                        await s.tap(timeout=2500); n += 1
                    except Exception:
                        pass
                    await pg.wait_for_timeout(1300)
                    if await pg.query_selector(".vai-avanti"):
                        break
            await pg.screenshot(path="%s/domanda-verticale-%s-%d.png" % (FOTO, t.replace(" ", "_"), liv))
            esito("gira", "%s, livello %d: in verticale si risponde alla domanda" % (t, liv), bool(await pg.query_selector(".vai-avanti")), "%d tocchi" % n)
        esito("gira", t + ": nessun errore", not pg.errori, pg.errori)
        await ctx.close()


async def interruzione(b, p, base):
    ctx, pg = await pagina(b, p, "iPhone 14 landscape")
    await pg.add_init_script(SPIA)
    await pg.goto(base + "/index.html?livello=1&tappa=cerva")
    await tocca(pg, "#btn-voce"); await pg.wait_for_timeout(600)
    await tocca(pg, "#pannello-azioni .principale")
    await fino(pg, "Voce.parlando()", 8)
    await pg.evaluate(NASCOSTO, True); await pg.wait_for_timeout(700)
    s = await ctx_audio(pg); parla = await pg.evaluate("Voce.parlando()")
    esito("interruzione", "arriva una telefonata: silenzio", s[:1] == ["suspended"] and not parla, s)
    await pg.evaluate(NASCOSTO, False); await pg.wait_for_timeout(700)
    s = await ctx_audio(pg)
    esito("interruzione", "si torna al gioco: l'audio riprende", s[:1] == ["running"], s)
    # l'iPhone può rifiutare di riprendere da solo: allora basta un tocco qualunque
    await pg.evaluate("__ctx[0].suspend()"); await pg.wait_for_timeout(300)
    await pg.touchscreen.tap(400, 60); await pg.wait_for_timeout(500)
    esito("interruzione", "l'audio non riprende da solo: basta un tocco", (await ctx_audio(pg))[:1] == ["running"], "")
    # nascosto con il dito premuto
    await pg.evaluate("""() => { window.__su = 0; Mondo.attivita({ giu() {}, su() { window.__su++; } }); }""")
    await pg.evaluate("document.querySelectorAll('#capitolo,#racconto,#spiegazione').forEach(e => e.classList.add('nascosto'))")
    await pg.evaluate("document.getElementById('mondo').dispatchEvent(new PointerEvent('pointerdown', { clientX: 300, clientY: 200, pointerId: 3, bubbles: true }))")
    await pg.evaluate(NASCOSTO, True)
    esito("interruzione", "si cambia app con il dito premuto: il dito viene lasciato", await pg.evaluate("window.__su") == 1, "")
    await pg.evaluate(NASCOSTO, False)
    esito("interruzione", "nessun errore", not pg.errori, pg.errori)
    # ricarica a metà: si riparte dal capitolo giusto
    await pg.goto(base + "/index.html")
    await pg.evaluate("Salvataggio.progressi('livello2').tappa = 'timone'; Salvataggio.salvaProgressi()")
    await pg.reload(); await tocca(pg, ".grande-gioca"); await tocca(pg, "#scegli-livello-2")
    await tocca(pg, "#pannello-azioni .principale")     # «Continua»: dalla versione 28 prima si vedono i capitoli
    ok = await fino(pg, "document.getElementById('capitolo').textContent.includes(TESTI.livello2.capitoli.timone.titolo)", 10)
    esito("interruzione", "pagina ricaricata a metà: si riprende dal capitolo lasciato", ok, "")
    await ctx.close()


async def memoria(b, p, base):
    casi = {
        "memoria piena": "Storage.prototype.setItem = function () { throw new DOMException('pieno', 'QuotaExceededError'); };",
        "memoria bloccata": """const no = { configurable: true, get() { throw new DOMException('vietato', 'SecurityError'); } };
            Object.defineProperty(window, 'localStorage', no); Object.defineProperty(window, 'indexedDB', no); Object.defineProperty(window, 'caches', no);""",
        "memoria rovinata": "localStorage.setItem('respira.v1', '{\\'mezzo'); localStorage.setItem('respira.record', 'x');",
        "memoria strana": "localStorage.setItem('respira.v1', 'null'); localStorage.setItem('respira.record', '[]');",
        "progressi strani": "localStorage.setItem('respira.v1', JSON.stringify({ impostazioni: 3, progressi: [1], quaderno: 'x' }));",
    }
    for nome, js in casi.items():
        ctx, pg = await pagina(b, p, "iPhone SE landscape")
        await pg.add_init_script(js)
        await pg.goto(base + "/index.html")
        ok = await fino(pg, "document.querySelector('.grande-gioca')", 8)
        if ok:
            await tocca(pg, "#btn-voce"); await pg.wait_for_timeout(1200)
            await tocca(pg, ".grande-gioca"); await tocca(pg, "#scegli-livello-1")
            ok = await fino(pg, "!document.getElementById('racconto').classList.contains('nascosto')", 8)
        esito("memoria", nome + ": il gioco parte", ok and not pg.errori, pg.errori)
        await ctx.close()


async def offline(b, p, base):
    ctx, pg = await pagina(b, p, "Pixel 7 landscape")
    await pg.goto(base + "/index.html")
    await pg.evaluate("navigator.serviceWorker.ready.then(() => 1)")
    await pg.wait_for_timeout(2500)
    await ctx.set_offline(True)
    # il server resta acceso ma il telefono è senza rete
    for liv in (1, 2):
        try:
            await pg.goto(base + "/index.html?livello=%d" % liv, timeout=8000)
            await tocca(pg, "#pannello-azioni .principale")
            ok = await fino(pg, "!document.getElementById('racconto').classList.contains('nascosto')", 8)
        except Exception as e:
            ok = False; pg.errori.append(str(e)[:120])
        esito("offline", "alla prima apertura senza rete parte il livello %d" % liv, ok, "")
    await pg.goto(base + "/index.html"); await pg.wait_for_timeout(1800)
    fonte = await pg.evaluate("Voce.fonte(TESTI.livello1.prologo[0].testo)")
    esito("offline", "senza rete l'elenco delle frasi della voce c'è", fonte == "gioco", fonte)
    veri = [e for e in pg.errori if "ERR_INTERNET" not in e and "Failed to load" not in e]
    esito("offline", "nessun errore", not veri, veri)
    await ctx.close()


def wav(nome, pezzi):
    """pezzi: [(suono, dB, secondi)], uno dopo l'altro, sopra un fondo comune"""
    out = []
    for lista, sec in pezzi:
        x = np.zeros(int(sec * 48000))
        for s, db in lista:
            y = np.fromfile("%s/suoni/%s.f32" % (TMP, s), "<f4")[48000 * 3:]
            x += np.resize(y, len(x)) * 10 ** (db / 20)
        out.append(x)
    x = np.clip(np.concatenate(out), -1, 1)
    f = "%s/%s.wav" % (TMP, nome)
    with wave.open(f, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes((x * 32767).astype("<i2").tobytes())
    return f


async def microfono(b, p, base):
    async def entra(pg, tappa="respiro"):
        await pg.goto(base + "/index.html?livello=2&tappa=%s" % tappa)
        await pg.evaluate("Salvataggio.imposta('microfono', undefined)")
        await pg.evaluate("Pannello.chiudi(); Livello2.carica(); window.__p = Livello2.sfidaClasse(); 0")

    async def avanti(pg, fine, s=30):
        """tocca le didascalie finché non si avvera la condizione"""
        for _ in range(int(s / 0.4)):
            if await pg.evaluate("!!(%s)" % fine):
                return True
            if await pg.evaluate("!document.getElementById('cattura').classList.contains('nascosto')"):
                await pg.evaluate("document.getElementById('cattura').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }))")
            si = await pg.query_selector("#pannello:not(.nascosto) #pannello-azioni .principale")
            if si and await pg.evaluate("document.getElementById('pannello').textContent.includes(TESTI.livello2.d.micSi)"):
                await si.click()
            await pg.wait_for_timeout(400)
        return False
    RESPIRO = "Livello2.debug().mondo.respiro"
    dito = "document.getElementById('suggerimento').textContent"

    casi = {
        "permesso negato": "navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError'));",
        "microfono assente": "navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotFoundError'));",
        "browser senza microfono": "Object.defineProperty(navigator, 'mediaDevices', { get: () => undefined });",
        "microfono occupato": "navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotReadableError'));",
        "l'audio non parte": "const C = AudioContext; window.AudioContext = class extends C { createMediaStreamSource() { throw new Error('frequenze diverse'); } };",
        "permesso senza risposta": "navigator.mediaDevices.getUserMedia = () => new Promise(() => {});",
        "microfono muto": "navigator.mediaDevices.getUserMedia = () => { const c = new AudioContext(); return Promise.resolve(c.createMediaStreamDestination().stream); };",
    }
    for nome, js in casi.items():
        ctx, pg = await pagina(b, p, "iPhone 14 landscape")
        await ctx.grant_permissions(["microphone"])
        await pg.add_init_script("(() => { %s })()" % js)
        await entra(pg)
        ok = await avanti(pg, RESPIRO, 60)
        att = await pg.evaluate("Soffio.attivo()")
        n0 = await pg.evaluate(RESPIRO + " && " + RESPIRO + ".n")
        if ok:       # un respiro col dito deve bastare
            await pg.evaluate("document.getElementById('mondo').dispatchEvent(new PointerEvent('pointerdown', { clientX: 300, clientY: 200, pointerId: 3, bubbles: true }))")
            await pg.wait_for_timeout(2500)
            await pg.evaluate("document.getElementById('mondo').dispatchEvent(new PointerEvent('pointerup', { clientX: 300, clientY: 200, pointerId: 3, bubbles: true }))")
            await fino(pg, RESPIRO + " && " + RESPIRO + ".n > %d" % n0, 25)
        n1 = await pg.evaluate(RESPIRO + " && " + RESPIRO + ".n")
        esito("microfono", nome + ": si gioca col dito", ok and not att and n1 and n1 > n0 and not pg.errori, "respiri %s -> %s, mic %s %s" % (n0, n1, att, pg.errori))
        await ctx.close()

    # microfono di Chromium con un file: calibrazione, poi soffi di 4 s ogni 7 s
    if not os.path.exists(TMP + "/suoni/soffio_misto.f32"):
        esito("microfono", "suoni finti", False, "lanciare prima genera_suoni.py"); return
    fondi = {"stanza silenziosa": [("silenzio", -70)], "aula che parla, 12 dB sotto": [("brusio_classe", -42)], "aula che parla, 6 dB sotto": [("brusio_classe", -36)]}
    for nome, fondo in fondi.items():
        giro = [(fondo, 3.0), (fondo + [("soffio_misto", -30)], 4.0)]
        f = wav("mic", giro * 6)
        bm = await p.chromium.launch(executable_path=CHROME, args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-file-for-fake-audio-capture=" + f, "--mute-audio"])
        ctx, pg = await pagina(bm, p, "Pixel 7 landscape")
        await ctx.grant_permissions(["microphone"])
        await pg.goto(base + "/index.html")
        # il file parte quando si apre il microfono: prima 3 s di fondo, poi 4 s di soffio, proprio come chiede il gioco
        r = await pg.evaluate("""async () => { await Soffio.accendi();
          const c = await Soffio.calibra(); const t0 = performance.now(); let su = 0, n = 0, volte = 0, p = false, acceso = [];
          await new Promise(ok => { const t = setInterval(() => { const s = Soffio.soffia(); n++; if (s) su++; if (s && !p) volte++; p = s; if (performance.now() - t0 > 28000) { clearInterval(t); ok(); } }, 20); });
          return { buona: c.buona, parte: su / n, volte }; }""")
        esito("microfono", "file audio vero, %s: soffi 4 s su 7" % nome, r["buona"] and 0.45 < r["parte"] < 0.68 and 4 <= r["volte"] <= 6, r)
        await ctx.close(); await bm.close()

    # il microfono sparisce a metà, poi pagina nascosta
    ctx, pg = await pagina(b, p, "iPhone 14 landscape")
    await pg.add_init_script("""navigator.mediaDevices.getUserMedia = () => { const c = window.__mc = new OfflineAudioContext(1, 48000, 48000); const a = new AudioContext(); const d = a.createMediaStreamDestination(); window.__fl = d.stream; window.__presi = (window.__presi || 0) + 1; return Promise.resolve(d.stream); };""")
    await pg.goto(base + "/index.html")
    await pg.evaluate("Soffio.accendi()")
    await pg.evaluate("__fl.getTracks()[0].dispatchEvent(new Event('ended'))")
    esito("microfono", "un altro programma prende il microfono: si torna al dito", not await pg.evaluate("Soffio.attivo()"), "")
    await pg.evaluate("Soffio.accendi()"); await pg.evaluate(NASCOSTO, True)
    spento = await pg.evaluate("[Soffio.attivo(), __fl.getTracks()[0].readyState]")
    await pg.evaluate(NASCOSTO, False); await pg.wait_for_timeout(300)
    esito("microfono", "pagina nascosta: microfono spento, poi riacceso", spento == [False, "ended"] and await pg.evaluate("Soffio.attivo()"), spento)
    await ctx.close()


async def main():
    prove = {"avvio": avvio, "gira": gira, "interruzione": interruzione, "memoria": memoria, "offline": offline, "microfono": microfono}
    scelte = sys.argv[1].split(",") if len(sys.argv) > 1 else list(prove)
    base, server = servi()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--mute-audio"])
        for s in scelte:
            try:
                await prove[s](b, p, base)
            except Exception as e:
                esito(s, "la prova si è interrotta", False, repr(e))
        await b.close()
    server.shutdown()
    if len(scelte) == len(prove):
        os.makedirs(QUI + "/risultati", exist_ok=True)
        json.dump(RIS, open(QUI + "/risultati/telefoni.json", "w"), ensure_ascii=False, indent=1)
    print("\nESITO: %d prove, %d da correggere" % (len(RIS), len(MALE)))
    return 1 if MALE else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
