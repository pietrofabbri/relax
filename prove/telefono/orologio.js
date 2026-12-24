/*
 * Orologio veloce per le prove: il gioco crede che il tempo scorra a 60 fotogrammi al secondo, ma si calcola subito.
 * Un capitolo di tre minuti si prova in pochi secondi. I disegni sulla tela sono saltati (li controlla collaudo.py).
 * Va caricato prima degli script del gioco.
 */
(function () {
  "use strict";
  var t = 1000, id = 1, coda = [], base = Date.now(), ch = new MessageChannel(), fermo = false;
  window.__vero = { setTimeout: window.setTimeout.bind(window), now: performance.now.bind(performance) };
  function metti(f, quando, ogni, arg) { var k = id++; coda.push({ k: k, f: f, q: quando, ogni: ogni, arg: arg }); return k; }
  function togli(k) { for (var i = 0; i < coda.length; i++) if (coda[i].k === k) { coda.splice(i, 1); return; } }
  window.setTimeout = function (f, ms) { var a = [].slice.call(arguments, 2); return metti(function () { f.apply(null, a); }, t + Math.max(0, +ms || 0)); };
  window.setInterval = function (f, ms) { return metti(f, t + Math.max(1, ms), Math.max(1, ms)); };
  window.clearTimeout = window.clearInterval = window.cancelAnimationFrame = togli;
  window.requestAnimationFrame = function (f) { return metti(function () { f(t); }, t + 16.667); };
  performance.now = function () { return t; };
  Date.now = function () { return base + t; };
  /* un solo lavoro per volta, così le Promise si risolvono fra uno e l'altro come nel browser */
  ch.port1.onmessage = function () {
    var p = null;
    for (var i = 0; i < coda.length; i++) if (!p || coda[i].q < p.q) p = coda[i];
    if (p) {
      if (p.q > t) t = p.q;
      if (p.ogni) p.q = t + p.ogni; else togli(p.k);
      try { p.f(); } catch (e) { (window.__errori = window.__errori || []).push(String(e && e.stack || e)); }
    }
    if (!fermo) ch.port2.postMessage(0);
  };
  ch.port2.postMessage(0);
  window.__orologio = { ora: function () { return t; }, ferma: function () { fermo = true; } };
  var P = CanvasRenderingContext2D.prototype;
  ["fill", "stroke", "fillRect", "strokeRect", "fillText", "strokeText", "drawImage", "clearRect", "clip"].forEach(function (n) { P[n] = function () {}; });
})();
