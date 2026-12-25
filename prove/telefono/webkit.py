"""Il gioco dentro WebKitGTK: è il motore della famiglia di Safari, ma NON è l'iPhone. Trova gli errori di linguaggio e di
disegno che Chromium non vede; non dice niente su interruttore del silenzioso, permessi di iOS o altoparlante vero.

Uso:  xvfb-run -a -s "-screen 0 1000x900x24" python3 prove/telefono/webkit.py [avvio,gira,interruzione,memoria,soffio,livelli] [tipi di giocatore per «livelli»]
Serve solo Python: parla con WebKitWebDriver (pacchetto webkit2gtk-driver). Esito in risultati/webkit.json, foto in RELAX_TMP/foto
"""
import base64, glob, json, os, socket, subprocess, sys, time, urllib.error, urllib.request
from comune import TMP, servi

QUI = os.path.dirname(os.path.abspath(__file__))
FOTO = TMP + "/foto"
os.makedirs(FOTO, exist_ok=True)
BROWSER = os.environ.get("MINIBROWSER") or (glob.glob("/usr/lib/*/webkit2gtk-4.*/MiniBrowser") + glob.glob("/usr/lib*/webkit2gtk-4.*/MiniBrowser") + [""])[0]
RIS = []


def esito(gruppo, prova, ok, nota=""):
    RIS.append({"gruppo": gruppo, "prova": prova, "ok": bool(ok), "nota": str(nota)[:300]})
    print("%-13s %-66s %s  %s" % (gruppo, prova, "ok" if ok else "NO", str(nota)[:220]), flush=True)


class Safari:
    def __init__(self, porta):
        self.u = "http://127.0.0.1:%d" % porta
        r = self._("POST", "/session", {"capabilities": {"alwaysMatch": {"webkitgtk:browserOptions": {"binary": BROWSER, "args": ["--automation"]}}}})
        self.s = "/session/" + r["sessionId"]

    def _(self, metodo, via, dati=None):
        q = urllib.request.Request(self.u + via, method=metodo, data=None if metodo != "POST" else json.dumps(dati or {}).encode(), headers={"Content-Type": "application/json"})
        try:
            return json.load(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(q, timeout=90))["value"]
        except urllib.error.HTTPError as e:
            raise RuntimeError(e.read().decode()[:300])

    def vai(self, url): self._("POST", self.s + "/url", {"url": url})
    def js(self, codice, *a): return self._("POST", self.s + "/execute/sync", {"script": codice, "args": list(a)})
    def misura(self, w, h):
        """la finestra ha bordi e barra: si aggiusta finché dentro ci sono w x h"""
        a, b = w, h
        for _ in range(4):
            self._("POST", self.s + "/window/rect", {"width": a, "height": b}); time.sleep(0.4)
            iw, ih = self.js("return [innerWidth, innerHeight]")
            if (iw, ih) == (w, h): break
            a += w - iw; b += h - ih
        return [iw, ih]
    def foto(self, nome): open("%s/webkit-%s.png" % (FOTO, nome), "wb").write(base64.b64decode(self._("GET", self.s + "/screenshot")))
    def fino(self, espr, s=10):
        t = time.time()
        while time.time() - t < s:
            if self.js("return !!(%s)" % espr): return True
            time.sleep(0.2)
        return False
    def tocca(self, sel):
        """un tocco vero (gesto dell'utente) al centro"""
        self.fino("document.querySelector(%s)" % json.dumps(sel))
        x, y, ok = self.js("""const e = document.querySelector(arguments[0]); e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
          const t = document.elementFromPoint(x, y); return [Math.round(x), Math.round(y), !!t && (t === e || e.contains(t))];""", sel)
        if not ok: esito("tocco", sel + " coperto o fuori schermo", False, "%d,%d" % (x, y))
        self.premi(x, y)
    def premi(self, x, y, ms=60):
        self._("POST", self.s + "/actions", {"actions": [{"type": "pointer", "id": "d", "parameters": {"pointerType": "mouse"}, "actions": [
            {"type": "pointerMove", "duration": 0, "x": x, "y": y}, {"type": "pointerDown", "button": 0}, {"type": "pause", "duration": ms}, {"type": "pointerUp", "button": 0}]}]})
    def errori(self): return self.js("return window.__err || []")
    def spia(self): self.js("window.__err = window.__err || []; addEventListener('error', e => __err.push(e.message)); addEventListener('unhandledrejection', e => __err.push('promessa: ' + e.reason));")
    def chiudi(self):
        try: self._("DELETE", self.s)
        except Exception: pass


FUORI = """const W = innerWidth, H = innerHeight, out = [];
  document.querySelectorAll('button, .dl-titolo, #suggerimento, h1, h2').forEach(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (r.width < 2 || s.visibility === 'hidden' || +s.opacity < 0.05 || e.closest('.nascosto')) return;
    if (r.left < -3 || r.right > W + 3) out.push((e.id || e.className) + ' ' + Math.round(r.left) + '-' + Math.round(r.right) + '/' + W);
    if ((r.top < -3 || r.bottom > H + 3) && !e.closest('#pannello,#capitolo,#spiegazione')) out.push((e.id || e.className) + ' alto ' + Math.round(r.top) + '-' + Math.round(r.bottom) + '/' + H); });
  const bb = [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 2 && !e.closest('.nascosto'));
  /* un pulsante che sta sotto uno strato a tutto schermo (il racconto, un pannello) è fuori gioco apposta: non conta */
  const strato = x => x.closest('#racconto,#pannello,#capitolo,#spiegazione,#sconfitta');
  bb.forEach(e => { const r = e.getBoundingClientRect(), su = [];
    [[.5,.5],[.15,.5],[.85,.5],[.5,.2],[.5,.8]].forEach(q => { const t = document.elementFromPoint(r.left + r.width * q[0], r.top + r.height * q[1]); if (t) su.push(t); });
    if (su.length && su.every(t => strato(t) && !strato(t).contains(e))) return;
    const b = su.map(t => t.closest('button')).find(b => b && b !== e);
    if (b) out.push((e.id || e.className) + ' coperto da ' + (b.id || b.className)); });
  return out;"""
NASCOSTO = """const si = arguments[0]; Object.defineProperty(document, 'hidden', { configurable: true, get: () => si });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => si ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange'));"""


def avvio(w, base):
    for nome, a, b in (("SE", 568, 320), ("14", 844, 390)):
        w.vai(base + "/index.html"); w.spia()
        esito("avvio", nome + ": misura dello schermo", w.misura(a, b) == [a, b], w.js("return [innerWidth, innerHeight]"))
        w.fino("document.querySelector('.grande-gioca')"); time.sleep(1)
        w.foto("titolo-" + nome)
        w.tocca("#btn-voce")
        esito("avvio", nome + ": al primo tocco la voce scelta parla", w.fino("Voce.parlando()", 10), w.js("return Voce.fonte(TESTI.livello1.prologo[0].testo)"))
        w.tocca(".grande-gioca"); w.fino("document.querySelector('#scegli-livello-1')"); time.sleep(.5); w.foto("mappa-" + nome)
        f = w.js(FUORI)
        w.tocca("#scegli-livello-1")
        esito("avvio", nome + ": il livello 1 parte", w.fino("!document.getElementById('racconto').classList.contains('nascosto')", 10))
        time.sleep(1.5); w.foto("racconto-" + nome); f += w.js(FUORI)
        esito("avvio", nome + ": tutto dentro lo schermo", not f, f)
        esito("avvio", nome + ": nessun errore", not w.errori(), w.errori())
        w.tocca("#btn-voce")


def gira(w, base):
    for liv, tappa in ((1, "segui"), (2, "respiro")):
        w.misura(568, 320)
        w.vai(base + "/index.html?livello=%d&tappa=%s" % (liv, tappa)); w.spia()
        w.tocca("#pannello-azioni .principale"); w.fino("!document.getElementById('capitolo').classList.contains('nascosto')")
        f = []
        for i in range(4):
            m = w.misura(*((430, 700) if i % 2 == 0 else (700, 360))); time.sleep(.6); g = w.js(FUORI)
            if g: time.sleep(1); g = w.js(FUORI)      # una scritta che sta ancora entrando non è un difetto: conta ciò che resta fuori
            f += g; w.foto("gira-%d-%d" % (liv, i))
        esito("gira", "livello %d: girando quattro volte tutto resta dentro" % liv, not f and not w.errori(), f or w.errori() or m)


def interruzione(w, base):
    w.misura(844, 390); w.vai(base + "/index.html?livello=1&tappa=cerva"); w.spia()
    w.tocca("#btn-voce"); time.sleep(.5); w.tocca("#pannello-azioni .principale"); w.fino("Voce.parlando()", 8)
    w.js(NASCOSTO, True); time.sleep(.8)
    esito("interruzione", "pagina nascosta: la voce tace", not w.js("return Voce.parlando()"))
    w.js(NASCOSTO, False); time.sleep(.8)
    esito("interruzione", "ritorno: nessun errore, il gioco va avanti", not w.errori() and w.fino("document.querySelector('.dl-scelta')", 40), w.errori())
    w.vai(base + "/index.html"); w.js("Salvataggio.progressi('livello2').tappa = 'timone'; Salvataggio.salvaProgressi()")
    w.vai(base + "/index.html"); w.tocca(".grande-gioca"); w.tocca("#scegli-livello-2")
    esito("interruzione", "pagina ricaricata: si riprende dal capitolo lasciato", w.fino("document.getElementById('capitolo').textContent.includes(TESTI.livello2.capitoli.timone.titolo)", 10))
    w.js("Salvataggio.azzera(); Salvataggio.imposta('voce', false)")


def memoria(w, base):
    for nome, v in (("rovinata", "{'mezzo"), ("strana", "null"), ("con dati di tipo sbagliato", '{"impostazioni":3,"progressi":[1]}')):
        w.vai(base + "/index.html"); w.js("localStorage.setItem('respira.v1', arguments[0]); localStorage.setItem('respira.record', '[]')", v)
        w.vai(base + "/index.html"); w.spia(); w.tocca(".grande-gioca"); w.tocca("#scegli-livello-1")
        esito("memoria", "memoria %s: il gioco parte" % nome, w.fino("!document.getElementById('racconto').classList.contains('nascosto')", 8) and not w.errori(), w.errori())
    w.vai(base + "/index.html"); w.js("localStorage.clear()")


def soffio(w, base):
    w.vai(base + "/index.html?livello=2&tappa=respiro"); w.spia()
    d = w.js("return [Soffio.disponibile(), !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia), typeof AnalyserNode.prototype.getFloatFrequencyData]")
    # senza un microfono vero la richiesta deve finire e lasciare il dito
    w.js("window.__r = 'aspetta'; Soffio.accendi().then(v => window.__r = v)")
    ok = w.fino("window.__r !== 'aspetta'", 30)
    esito("soffio", "senza microfono la richiesta finisce e si gioca col dito", ok and w.js("return window.__r") is False and not w.js("return Soffio.attivo()"), "%s esito %s" % (d, w.js("return window.__r")))


def livelli(w, base):
    w.misura(740, 360)
    tipi = sys.argv[2].split(",") if len(sys.argv) > 2 else ("attento", "impaziente")
    for liv in (1, 2):
        for tipo in tipi:
            w.vai(base + "/index.html?livello=%d&tutto=1&seme=3&veloce=1" % liv)
            # la prima finestra c'è solo in modo prova: chi tocca a caso uscirebbe subito verso prova.html
            w.fino("document.querySelector('#pannello-azioni .principale')"); w.js("document.querySelector('#pannello-azioni .principale').click()")
            w.js("Giocatori.avvia(arguments[0], 3)", tipo)
            t = time.time(); q = {}
            while time.time() - t < 1200:
                time.sleep(1); prima = q; q = w.js("return window.Giocatori ? Giocatori.stato() : null")
                if q is None:      # la pagina è cambiata sotto le dita: è un difetto del gioco o della prova, si dice dove
                    q = dict(prima or {"secondi": 0, "sconfitte": 0, "ozio": 0, "k": ""}, finito=False, errori=["uscito dal livello verso " + w.js("return location.href")]); break
                if q["finito"] or q["secondi"] > 7200: break
            ok = q.get("finito") and not q["errori"]
            esito("livelli", "livello %d dall'inizio alla fine, %s" % (liv, tipo), ok, "%.0f minuti di gioco, sconfitte %s, punto morto %s s %s %s" % (q["secondi"] / 60, q["sconfitte"], q["ozio"], "" if q["finito"] else q["k"], q["errori"][:2]))


def main():
    prove = {"avvio": avvio, "gira": gira, "interruzione": interruzione, "memoria": memoria, "soffio": soffio, "livelli": livelli}
    scelte = sys.argv[1].split(",") if len(sys.argv) > 1 else list(prove)
    with socket.socket() as z: z.bind(("127.0.0.1", 0)); porta = z.getsockname()[1]
    env = {k: v for k, v in os.environ.items() if not k.lower().endswith("_proxy")}
    env.update(WEBKIT_DISABLE_COMPOSITING_MODE="1", WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS="1", GSETTINGS_BACKEND="memory", GDK_BACKEND="x11", HOME=TMP + "/casa")
    os.makedirs(TMP + "/casa", exist_ok=True)
    guida = subprocess.Popen(["WebKitWebDriver", "--port=%d" % porta], env=env, stderr=subprocess.DEVNULL)
    time.sleep(1)
    base, server = servi(wav=True)      # frasi in WAV: qui manca il decodificatore AAC, che l'iPhone ha
    try:
        for s in scelte:
            w = None
            try:
                w = Safari(porta); prove[s](w, base)
            except Exception as e:
                esito(s, "la prova si è interrotta", False, repr(e))
            finally:
                if w: w.chiudi()
    finally:
        guida.terminate(); server.shutdown()
    if len(scelte) == len(prove):
        os.makedirs(QUI + "/risultati", exist_ok=True)
        json.dump(RIS, open(QUI + "/risultati/webkit.json", "w"), ensure_ascii=False, indent=1)
    male = sum(not r["ok"] for r in RIS)
    print("\nESITO: %d prove, %d da correggere" % (len(RIS), male))
    return 1 if male else 0


if __name__ == "__main__":
    sys.exit(main())
