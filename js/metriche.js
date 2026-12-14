/*
 * Metriche per il collaudo automatico (strumenti/collaudo.py).
 * Conta che cosa succede durante il gioco: azioni del giocatore, effetti, premi, cose toccate.
 * Non manda nulla da nessuna parte: i numeri restano nella pagina e li legge solo il collaudo.
 */
(function () {
  "use strict";

  var M = {
    inizio: Date.now(),
    azioni: {},       /* nome dell'azione -> volte (es. "salto", "trascina", "respiro") */
    effetti: {},      /* tipo di effetto -> volte (particelle, scritte, onde, scosse...) */
    particelle: 0,
    toccabili: {},    /* cose del paesaggio che reagiscono al tocco, per livello */
    toccate: {},      /* cose effettivamente toccate */
    premi: { punti: 0, volte: 0, carte: 0, oro: 0 },
    sconfitte: 0,
    eventi: [],       /* ultimi eventi, per il rapporto */

    azione: function (nome) {
      M.azioni[nome] = (M.azioni[nome] || 0) + 1;
      if (M.eventi.length < 400) M.eventi.push([Date.now() - M.inizio, "azione", nome]);
    },
    effetto: function (nome, n) {
      M.effetti[nome] = (M.effetti[nome] || 0) + 1;
      if (n) M.particelle += n;
    },
    toccabile: function (livello, nomi) {
      M.toccabili[livello] = nomi.slice();
    },
    toccato: function (nome) {
      M.toccate[nome] = (M.toccate[nome] || 0) + 1;
      M.azione("tocca-paesaggio");
    },
    gesti: {},        /* "attività|gesto" -> volte */
    gesto: function (tipo, dove) {
      var k = (dove || "?") + "|" + tipo;
      M.gesti[k] = (M.gesti[k] || 0) + 1;
      M.azione(tipo);
    },
    sconfitta: function () { M.sconfitte++; },
    leggi: function () {
      return JSON.parse(JSON.stringify({
        durata: (Date.now() - M.inizio) / 1000, azioni: M.azioni, effetti: M.effetti, particelle: M.particelle,
        toccabili: M.toccabili, toccate: M.toccate, gesti: M.gesti, campioni: M.campioni, premi: M.premi, sconfitte: M.sconfitte
      }));
    }
  };
  window.Metriche = M;

  /* casualità ripetibile per il collaudo: index.html?seme=42 (il gioco normale non cambia) */
  var seme = /[?&]seme=(\d+)/.exec(location.search);
  if (seme) {
    var st = parseInt(seme[1], 10) >>> 0;
    Math.random = function () {
      st = (st + 0x6D2B79F5) >>> 0;
      var t = st;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* avvolge le funzioni degli effetti, senza cambiarne il comportamento */
  function avvolgi(oggetto, nome, quanti) {
    if (!oggetto || typeof oggetto[nome] !== "function") return;
    var orig = oggetto[nome];
    oggetto[nome] = function () {
      try { M.effetto(nome, quanti ? quanti(arguments) : 0); } catch (e) { /* niente */ }
      return orig.apply(this, arguments);
    };
  }
  function prepara() {
    var Mo = window.Mondo, S = window.Spettacolo, Q = window.Quaderno;
    avvolgi(Mo, "emetti", function (a) { return a[3] || 1; });
    ["scritta", "onda", "scuoti", "lampo", "zoom", "rallenta", "coriandoli"].forEach(function (n) { avvolgi(Mo, n); });
    if (S && S.premio) {
      var p = S.premio;
      S.premio = function (n) { M.premi.punti += n || 0; M.premi.volte++; M.effetto("premio"); return p.apply(this, arguments); };
    }
    if (Q && Q.aggiungi) {
      var a = Q.aggiungi;
      Q.aggiungi = function (pg) { M.premi.carte++; if (pg && pg.oro) M.premi.oro++; return a.apply(this, arguments); };
    }
  }
  /* campionatore: fotogrammi al secondo, particelle vive, quanto cambia l'immagine (movimento) */
  M.campioni = [];
  var piccolo = document.createElement("canvas"); piccolo.width = 64; piccolo.height = 30;
  var pc = piccolo.getContext("2d", { willReadFrequently: true });
  var prima = null, frame = 0, t0 = performance.now();
  function campiona(ora) {
    frame++;
    if (ora - t0 >= 1000) {
      var fps = frame * 1000 / (ora - t0);
      frame = 0; t0 = ora;
      var mov = 0;
      try {
        pc.clearRect(0, 0, 64, 30);
        ["colore", "mondo"].forEach(function (id) { var c = document.getElementById(id); if (c && c.width) pc.drawImage(c, 0, 0, 64, 30); });
        var dati = pc.getImageData(0, 0, 64, 30).data;
        if (prima) { var s = 0; for (var i = 0; i < dati.length; i += 4) s += Math.abs(dati[i] - prima[i]) + Math.abs(dati[i + 1] - prima[i + 1]) + Math.abs(dati[i + 2] - prima[i + 2]); mov = s / (dati.length / 4) / 3; }
        prima = dati;
      } catch (e) { /* niente */ }
      var np = window.Mondo && window.Mondo.quanteParticelle ? window.Mondo.quanteParticelle() : 0;
      if (M.campioni.length < 3000) M.campioni.push([Math.round((Date.now() - M.inizio) / 100) / 10, Math.round(fps), np, Math.round(mov * 10) / 10]);
    }
    requestAnimationFrame(campiona);
  }
  requestAnimationFrame(campiona);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", prepara);
  else prepara();
})();
