/*
 * Appunti di chi prova il gioco: un pulsante con la matita, sempre visibile, per scrivere che cosa migliorare
 * mentre si gioca. Accanto a ogni appunto si segna da solo il punto del gioco.
 *
 * Si accende aprendo index.html?appunti=1 e si spegne con ?appunti=0. Chi gioca normalmente non lo vede.
 * Gli appunti restano su questo telefono: escono solo se chi li ha scritti li copia o li condivide.
 */
(function () {
  "use strict";

  var ACCESO = "respira.appunti.acceso", CHIAVE = "respira.appunti", T = window.TESTI.appunti;

  function leggi() {
    try { var v = JSON.parse(localStorage.getItem(CHIAVE)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function scrivi(v) {
    try { localStorage.setItem(CHIAVE, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function acceso() {
    var q = null;
    try { q = new URLSearchParams(location.search).get("appunti"); } catch (e) { /* browser vecchio */ }
    try {
      if (q === "1") localStorage.setItem(ACCESO, "1");
      if (q === "0") localStorage.removeItem(ACCESO);
      return localStorage.getItem(ACCESO) === "1";
    } catch (e) { return q === "1"; }
  }

  /* dove si è nel gioco: livello, capitolo e la frase che si sta leggendo */
  function punto() {
    var n = window.App.livello(), L = window.TESTI["livello" + n] || {};
    if (!n) return T.titolo;
    var tappa = window.Salvataggio.progressi("livello" + n).tappa, cap = L.capitoli && L.capitoli[tappa];
    var parti = [T.livello + " " + n, cap ? cap.titolo : tappa || T.inizio];
    if (!document.getElementById("avv-hud").classList.contains("nascosto")) parti.push(T.corsa);
    var frase = ["pannello-testo", "racconto", "didascalia"].map(function (id) {
      var e = document.getElementById(id);
      return e && e.offsetParent !== null ? e.innerText.replace(/\s+/g, " ").trim() : "";
    }).filter(Boolean)[0];
    if (frase) parti.push("«" + frase.slice(0, 70) + (frase.length > 70 ? "…" : "") + "»");
    return parti.join(" · ");
  }

  function testo(v) {
    return v.map(function (a, i) { return (i + 1) + ". " + a.testo + "\n   (" + a.dove + ")"; }).join("\n");
  }

  function crea(tag, classe, scritta) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (scritta) e.textContent = scritta;
    return e;
  }

  function prepara() {
    if (!acceso()) return;
    var b = crea("button", "tondo");
    b.id = "btn-appunti";
    b.type = "button";
    b.setAttribute("aria-label", T.apri);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

    var f = crea("div", "nascosto");
    f.id = "appunti";
    f.setAttribute("role", "dialog");
    f.setAttribute("aria-label", T.apri);
    var foglio = crea("div", "appunti-foglio"), dove = crea("p", "appunti-dove"), area = crea("textarea"), nota = crea("p", "appunti-nota");
    area.rows = 3;
    area.placeholder = T.scrivi;
    area.setAttribute("aria-label", T.scrivi);
    nota.setAttribute("aria-live", "polite");
    var riga = crea("div", "appunti-bottoni");

    /* vero quando nel riquadro c'è l'elenco da copiare a mano, che non è un appunto nuovo */
    var daCopiare = false, eraFermo = false;

    function conta() { var n = leggi().length; nota.textContent = n ? T.quanti.replace("{n}", n) : T.privato; }
    function chiudi() {
      if (daCopiare) { area.value = ""; daCopiare = false; }
      f.classList.add("nascosto");
      window.Mondo.pausa(eraFermo);
      b.focus();
    }
    /* salva quello che è scritto; se non c'è niente di scritto non fa nulla */
    function salva() {
      var v = leggi(), t = area.value.trim();
      if (!t || daCopiare) return true;
      v.push({ testo: t, dove: dove.textContent });
      if (!scrivi(v)) { nota.textContent = T.pieno; return false; }
      area.value = "";
      return true;
    }
    function bottone(scritta, classe, azione) {
      var x = crea("button", "bottone " + classe, scritta);
      x.type = "button";
      x.addEventListener("click", azione);
      riga.appendChild(x);
    }
    bottone(T.salva, "principale", function () { if (salva()) chiudi(); });
    bottone(T.copia, "secondario", function () {
      if (!salva()) return;
      var v = leggi();
      if (!v.length) { conta(); return; }
      var tutto = T.intestazione + "\n" + testo(v);
      function aMano() { area.value = tutto; daCopiare = true; area.select(); nota.textContent = T.aMano; }
      try { navigator.clipboard.writeText(tutto).then(function () { nota.textContent = T.copiati.replace("{n}", v.length); }, aMano); } catch (e) { aMano(); }
    });
    bottone(T.chiudi, "secondario", chiudi);

    [dove, area, riga, nota].forEach(function (x) { foglio.appendChild(x); });
    f.appendChild(foglio);
    /* tocchi e tasti dentro gli appunti non devono arrivare al gioco */
    [b, f].forEach(function (x) {
      ["pointerdown", "pointerup", "touchstart", "touchend", "mousedown", "click", "keydown", "keyup"].forEach(function (tipo) {
        x.addEventListener(tipo, function (e) { e.stopPropagation(); });
      });
    });
    f.addEventListener("keydown", function (e) { if (e.key === "Escape") chiudi(); });
    b.addEventListener("click", function () {
      dove.textContent = punto();
      eraFermo = window.Mondo.pausa(true);
      conta();
      f.classList.remove("nascosto");
      area.focus();
    });
    document.body.appendChild(b);
    document.body.appendChild(f);
  }

  window.Appunti = { prepara: prepara, testo: testo };
})();
