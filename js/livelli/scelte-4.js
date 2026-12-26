/*
 * Livello 4: le dieci scelte (documentazione/livelli/04-popol-vuh-scelte.md), decise il 26 dicembre 2026.
 * Ogni scelta è tra due, tre o quattro varianti già pronte. La guida è il pappagallo: la volpe accompagna già il livello 3.
 * Con confermate = true il livello compare nella mappa.
 *
 * Per provare altre risposte senza toccare il codice:
 *   prove/popol-vuh-scelte.html oppure index.html?livello=4&scelte=1111111111 (dieci cifre, una per domanda).
 */
(function () {
  "use strict";

  var confermate = true;
  /* nome della scelta e sue varianti, nell'ordine della pagina delle domande */
  var SCELTE = [
    ["guida", ["volpe", "coyote", "pappagallo", "corvo"]],
    ["finale", ["villaggio", "viaggio", "pazienza"]],
    ["ricompensa", ["ricetta", "creatura", "potere"]],
    ["macina", ["respiro", "dito", "musica"]],
    ["zaino", ["tasche", "libero"]],
    ["farfalle", ["respiro", "nome", "insieme"]],
    ["mais", ["due", "quattro"]],
    ["vista", ["gioco", "racconto"]],
    ["prove", ["tre", "due", "una"]],
    ["soffio", ["microfono", "dito"]]
  ];
  var predefinite = "3111111111", CHIAVE = "respira.scelte4";

  function leggi(codice) {
    if (typeof codice !== "string" || codice.length !== SCELTE.length) return null;
    return SCELTE.every(function (s, i) { var n = Number(codice[i]); return n >= 1 && n <= s[1].length; }) ? codice : null;
  }
  var dalLink = null, salvate = null;
  try { if (/livello=4/.test(window.location.search)) dalLink = leggi(new URLSearchParams(window.location.search).get("scelte")); } catch (e) { /* browser vecchio */ }
  try { salvate = leggi(window.localStorage.getItem(CHIAVE)); } catch (e) { /* memoria non disponibile */ }
  var prova = dalLink || salvate, usate = prova || predefinite;

  window.Scelte4 = {
    CHIAVE: CHIAVE,
    SCELTE: SCELTE,
    confermate: confermate,
    inProva: !!prova,
    /* e("guida", "volpe"): vero se la variante scelta è quella */
    e: function (nome, variante) { return window.Scelte4.di(nome) === variante; },
    di: function (nome) { for (var i = 0; i < SCELTE.length; i++) if (SCELTE[i][0] === nome) return SCELTE[i][1][usate[i] - 1]; return null; },
    codice: function () { return usate; },
    leggi: leggi
  };
})();
