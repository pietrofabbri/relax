/*
 * Scegliere da quale capitolo giocare, e tornare alla mappa dei livelli.
 * Toccando un livello già cominciato si vedono i suoi capitoli: quelli raggiunti si possono rigiocare.
 * Nei progressi del livello: raggiunta = il numero più alto di capitolo a cui si è arrivati.
 */
(function () {
  "use strict";

  var CHIAVE = "respira.allaMappa";
  var salto = false;

  /* fin dove si è arrivati: conta anche i progressi salvati prima che ci fosse la scelta dei capitoli */
  function raggiunta(pr, ordine) {
    if (pr.completato || pr.tappa === "fine") return ordine.length - 1;
    var n = Math.max(0, pr.raggiunta || 0, ordine.indexOf(pr.tappa));
    ordine.forEach(function (c, i) { if (pr.obiettivi && pr.obiettivi[c]) n = Math.max(n, Math.min(i + 1, ordine.length - 1)); });
    return Math.min(n, ordine.length - 1);
  }

  window.Capitoli = {
    raggiunta: raggiunta,

    /* apre la scelta dei capitoli; false se il livello è nuovo e si comincia subito */
    scegli: function (n, indietro, avvia) {
      var G = window.TESTI.gioco, P = window.Pannello, T = window.TESTI["livello" + n];
      var pr = window.Salvataggio.progressi("livello" + n);
      if (!pr.tappa) return false;
      var ordine = window["Livello" + n].ordine(), fino = raggiunta(pr, ordine);

      function gioca(tappa) {
        pr.raggiunta = fino;
        pr.tappa = tappa;
        window.Salvataggio.salvaProgressi();
        salto = true;
        avvia(n);
      }

      P.apri(G.capitoliTitolo);
      var el = P.elementi(), griglia = document.createElement("div");
      griglia.className = "scelta-capitoli";
      ordine.forEach(function (nome, i) {
        var c = T.capitoli[nome], ob = (pr.obiettivi && pr.obiettivi[nome]) || [], b = document.createElement("button");
        b.type = "button";
        b.disabled = i > fino;
        b.setAttribute("data-capitolo", nome);
        b.innerHTML = '<span class="sc-icona">' + window.Icone.svg(c.icona) + '</span><span class="sc-nome"></span><span class="sc-obiettivi" aria-hidden="true">' +
          (i > fino ? "" : [0, 1, 2].map(function (k) { return ob[k] ? "●" : "○"; }).join("")) + "</span>";
        b.querySelector(".sc-nome").textContent = (i + 1) + ". " + c.titolo;
        b.addEventListener("click", function () { window.Suoni.sblocca(); gioca(nome); });
        griglia.appendChild(b);
      });
      el.testo.appendChild(griglia);
      el.testo.appendChild(P.paragrafo(G.capitoliNota, "piccolo centrato"));
      el.azioni.appendChild(P.bottone(G.indietro, "secondario", indietro));
      if (pr.completato) el.azioni.appendChild(P.bottone(G.rivediFine, "secondario", function () { gioca("fine"); }));
      var b = P.bottone(pr.completato ? G.daCapo : G.continua, "principale", function () { gioca(ordine[pr.completato ? 0 : fino]); });
      el.azioni.appendChild(b);
      b.focus();
      return true;
    },

    /* vero una volta sola, subito dopo la scelta di un capitolo: il livello va preparato di nuovo da lì */
    saltato: function () { var s = salto; salto = false; return s; },

    tornaAllaMappa: function () {
      try { window.sessionStorage.setItem(CHIAVE, "1"); } catch (e) { /* si torna al titolo */ }
      window.location.reload();
    },
    versoLaMappa: function () {
      try {
        var si = window.sessionStorage.getItem(CHIAVE) === "1";
        window.sessionStorage.removeItem(CHIAVE);
        return si;
      } catch (e) { return false; }
    }
  };
})();
