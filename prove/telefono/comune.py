"""Cose comuni alle prove sul telefono finto: server locale del gioco (porta libera a caso) e browser."""
import functools, http.server, os, socketserver, threading

RADICE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CHROME = os.environ.get("CHROME", "/usr/bin/google-chrome")
TMP = os.environ.get("RELAX_TMP", "/tmp/relax")
os.makedirs(TMP, exist_ok=True)


class Muto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True

    def handle_error(self, *a):
        pass


def servi():
    """avvia il server; restituisce (indirizzo, server). Chiudere con server.shutdown()"""
    s = Server(("127.0.0.1", 0), functools.partial(Muto, directory=RADICE))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return "http://127.0.0.1:%d" % s.server_port, s
