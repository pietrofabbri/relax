/* Didascalie: una riga alla volta, in basso. Sostituiscono le finestre di testo. */
(function () {
  "use strict";

  var box, testo, freccia, cattura, suggerimento, ascolta, fraseOra = "";
  var attesa = null;

  function chiudi() {
    box.classList.remove("visibile");
    cattura.classList.add("nascosto");
    window.Voce.zitto();
    if (attesa) { var a = attesa; attesa = null; a(); }
  }

  window.Didascalia = {
    prepara: function () {
      box = document.getElementById("didascalia");
      testo = document.getElementById("didascalia-testo");
      freccia = document.getElementById("didascalia-freccia");
      cattura = document.getElementById("cattura");
      suggerimento = document.getElementById("suggerimento");
      /* l'altoparlante legge la frase anche con la lettura automatica spenta; non manda avanti */
      ascolta = document.getElementById("didascalia-ascolta");
      if (ascolta) {
        ascolta.innerHTML = window.Icone.svg("altoparlante");
        ascolta.setAttribute("aria-label", window.TESTI.gioco.ascolta);
        ascolta.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
        ascolta.addEventListener("click", function (e) { e.stopPropagation(); window.Suoni.sblocca(); window.Voce.leggi(fraseOra); });
      }
      cattura.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        window.Suoni.sblocca();
        chiudi();
      });
    },

    /*
     * Mostra una frase. Se "tocca" è vero, aspetta un tocco; altrimenti sparisce dopo "durata" secondi.
     * Restituisce una Promise che si risolve quando la frase sparisce.
     */
    mostra: function (frase, o) {
      o = o || {};
      return new Promise(function (risolvi) {
        if (attesa) { var vecchia = attesa; attesa = null; vecchia(); }
        testo.innerHTML = (o.icona ? window.Icone.svg(o.icona, "chi") : "") + window.Storia.formatta(frase);
        box.classList.remove("visibile");
        void box.offsetWidth;
        box.classList.add("visibile");
        var tocca = o.tocca !== false;
        freccia.classList.toggle("nascosto", !tocca);
        fraseOra = frase;
        window.Voce.seAttiva(frase);
        attesa = risolvi;
        if (tocca) {
          cattura.classList.remove("nascosto");
        } else {
          setTimeout(function () { if (attesa === risolvi) chiudi(); }, (o.durata || 2.4) * 1000);
        }
      });
    },

    /* Più frasi, una dopo l'altra, ognuna con un tocco. */
    sequenza: function (frasi) {
      var D = window.Didascalia;
      return frasi.reduce(function (pr, f) { return pr.then(function () { return D.mostra(f); }); }, Promise.resolve());
    },

    chiudi: chiudi,

    /* Indicazione fissa in alto ("cosa devo fare"), finché non cambia. */
    obiettivo: function (frase) {
      if (!frase) { suggerimento.classList.add("nascosto"); return; }
      var nuovo = suggerimento.classList.contains("nascosto") || suggerimento.getAttribute("data-frase") !== frase;
      suggerimento.innerHTML = "<span class=\"freccia-obiettivo\">▶</span>" + window.Storia.formatta(frase);
      suggerimento.setAttribute("data-frase", frase);
      suggerimento.classList.remove("nascosto");
      /* quando cambia il compito, la riga in alto salta per farsi notare */
      if (nuovo) { suggerimento.classList.remove("cambia"); void suggerimento.offsetWidth; suggerimento.classList.add("cambia"); }
    }
  };
})();
