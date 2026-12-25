"""Cose comuni alle prove sul telefono finto: server locale del gioco (porta libera a caso) e browser."""
import functools, http.server, os, socketserver, subprocess, threading, urllib.parse

RADICE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CHROME = os.environ.get("CHROME", "/usr/bin/google-chrome")
TMP = os.environ.get("RELAX_TMP", "/tmp/relax")
os.makedirs(TMP, exist_ok=True)


class Muto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        """index.html?...&veloce=1 riceve anche orologio.js e giocatori.js: serve a WebKitGTK, che non sa aggiungerli da sé"""
        if self.path.startswith("/index.html?") and "veloce=1" in self.path:
            qui = os.path.dirname(os.path.abspath(__file__))
            pagina = open(RADICE + "/index.html", encoding="utf-8").read()
            # senza service worker: dalla seconda volta darebbe la pagina conservata, senza questi due file
            dentro = "<script>if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => {});</script><script>" + open(qui + "/orologio.js", encoding="utf-8").read() + "</script>"
            fuori = "<script>" + open(qui + "/giocatori.js", encoding="utf-8").read() + "</script>"
            b = pagina.replace("<head>", "<head>" + dentro, 1).replace("</body>", fuori + "</body>", 1).encode()
            self.send_response(200); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(b)))
            self.end_headers(); self.wfile.write(b)
            return
        if self.path.endswith(".m4a") and self.server.wav:
            # il WebKitGTK di questa macchina non ha il decodificatore AAC (l'iPhone sì): riceve la stessa frase in WAV
            f = RADICE + urllib.parse.unquote(self.path)
            b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "wav", "-"], capture_output=True).stdout
            self.send_response(200); self.send_header("Content-Type", "audio/wav"); self.send_header("Content-Length", str(len(b)))
            self.end_headers(); self.wfile.write(b)
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    wav = False

    def handle_error(self, *a):
        pass


def servi(wav=False):
    """avvia il server; restituisce (indirizzo, server). Chiudere con server.shutdown()"""
    s = Server(("127.0.0.1", 0), functools.partial(Muto, directory=RADICE))
    s.wav = wav
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d" % s.server_port, s
