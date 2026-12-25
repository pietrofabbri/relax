/*
 * Livello 3: le 18 scelte del ragazzo (documentazione/livelli/03-sinuhe-scelte.md).
 * Ogni scelta è un interruttore: true = sì, false = no. Finché il ragazzo non ha risposto, valgono i valori qui sotto,
 * che servono solo a poter provare il livello: NON sono decisioni.
 * Quando le risposte arrivano: si scrivono qui e si mette confermate = true. Solo allora il livello compare nella mappa.
 *
 * Per provare altre risposte senza toccare il codice:
 *   prove/sinuhe-scelte.html (le domande, una per una) oppure index.html?livello=3&scelte=SSNS… (18 lettere, S o N).
 */
(function () {
  "use strict";

  var confermate = false;
  var predefinite = [
    true,   /*  1  l'ombra più grande è un animale (la volpe) */
    true,   /*  2  nell'onda finale si sente il battito */
    true,   /*  3  si beve solo chiedendo aiuto */
    true,   /*  4  i figli del re cantano */
    true,   /*  5  più di sei carte-emozione */
    true,   /*  6  ogni nome va bene */
    true,   /*  7  il respiro veloce rimpicciolisce la luce */
    false,  /*  8  a luce spenta si ricomincia la tappa */
    true,   /*  9  c'è il fiume */
    true,   /* 10  si tocca la sagoma per dire dove si sente la paura */
    true,   /* 11  si può usare il microfono */
    false,  /* 12  le ombre fanno rumore */
    true,   /* 13  la sfida è una gara di respiri a due */
    true,   /* 14  prima delle prove si scommette (Indovina) */
    true,   /* 15  la lettera si compone */
    true,   /* 16  Sinuhe accoglie un viaggiatore */
    true,   /* 17  gli anni passano come un'onda che scende */
    true    /* 18  tre prove a piattaforme (no = due e una sfida finale più lunga) */
  ];
  var CHIAVE = "respira.scelte3";

  function leggi(codice) {
    if (!/^[SN]{18}$/i.test(codice || "")) return null;
    return codice.toUpperCase().split("").map(function (c) { return c === "S"; });
  }
  function scritte() {
    var dalLink = null, salvate = null;
    try { dalLink = leggi(new URLSearchParams(window.location.search).get("scelte")); } catch (e) { /* browser vecchio */ }
    try { salvate = leggi(window.localStorage.getItem(CHIAVE)); } catch (e) { /* memoria non disponibile */ }
    return dalLink || salvate;
  }

  var prova = scritte(), usate = prova || predefinite;
  window.Scelte3 = {
    CHIAVE: CHIAVE,
    confermate: confermate,
    /* il livello si vede nella mappa solo con le risposte confermate; chi prova ci arriva da prova.html */
    inProva: !!prova,
    /* si(7): la risposta alla domanda numero 7 */
    si: function (n) { return usate[n - 1]; },
    codice: function () { return usate.map(function (v) { return v ? "S" : "N"; }).join(""); },
    leggi: leggi
  };
})();
