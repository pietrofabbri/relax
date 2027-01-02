/* Service worker: conserva i file del gioco per giocare anche senza connessione. */
var VERSIONE = "respira-v28";
/* i file della voce non cambiano con le versioni del gioco: stanno in una cache a parte e non si riscaricano */
var VOCE = "respira-voce";
var FILE = [
  "./",
  "index.html",
  "prova.html",
  "registra.html",
  "prove/sinuhe-scelte.html",
  "prove/popol-vuh-scelte.html",
  "prove/progetta.html",
  "voce/voci.json",
  "voce/voci.js",
  "css/stile.css",
  "js/testi-it.js",
  "js/testi-livello2.js",
  "js/testi-livello3.js",
  "js/testi-livello4.js",
  "js/impostazioni.js",
  "js/voce.js",
  "js/suoni.js",
  "js/soffio.js",
  "js/sensori.js",
  "js/battito.js",
  "js/pannello.js",
  "js/icone.js",
  "js/cartina.js",
  "js/schemi.js",
  "js/storia.js",
  "js/didascalia.js",
  "js/arte.js",
  "js/arte-mare.js",
  "js/arte-deserto.js",
  "js/arte-campo.js",
  "js/fondale.js",
  "js/app.js",
  "js/quaderno.js",
  "js/mondo.js",
  "js/spettacolo.js",
  "js/avventura.js",
  "js/comune.js",
  "js/regia.js",
  "js/livelli/avventure-1.js",
  "js/livello1.js",
  "js/livelli/avventure-2.js",
  "js/livello2.js",
  "js/livelli/scelte-3.js",
  "js/livelli/avventure-3.js",
  "js/livello3.js",
  "js/livelli/scelte-4.js",
  "js/livelli/progetto.js",
  "js/livelli/avventure-4.js",
  "js/livello4.js",
  "js/appunti.js",
  "js/capitoli.js",
  "js/main.js",
  "js/metriche.js",
  "manifest.webmanifest",
  "assets/icone/icona.svg",
  "assets/icone/icona-192.png",
  "assets/icone/icona-512.png",
  "assets/icone/icona-maschera-512.png",
  "assets/icone/icona-180.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSIONE).then(function (c) { return c.addAll(FILE); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (chiavi) {
    return Promise.all(chiavi.filter(function (k) { return k !== VERSIONE && k !== VOCE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

/* Prima la rete (così gli aggiornamenti arrivano subito), poi la copia salvata se si è offline. */
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  /* un file della voce: il nome è l'impronta del testo, quindi se c'è già è quello giusto */
  if (/\/voce\/[^/]+\/[0-9a-f]{8}\.\w+$/.test(new URL(e.request.url).pathname)) {
    e.respondWith(caches.open(VOCE).then(function (c) {
      return c.match(e.request).then(function (salvato) {
        return salvato || fetch(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; });
      });
    }));
    return;
  }
  e.respondWith(
    fetch(e.request).then(function (r) {
      var copia = r.clone();
      caches.open(VERSIONE).then(function (c) { c.put(e.request, copia); });
      return r;
    }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); })
  );
});
