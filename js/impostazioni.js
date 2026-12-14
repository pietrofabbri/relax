/* Impostazioni e salvataggio. Tutto resta sul dispositivo (localStorage); se non è disponibile, il gioco funziona lo stesso. */
(function () {
  "use strict";

  var CHIAVE = "respira.v1";

  function leggi() {
    try {
      var grezzo = window.localStorage.getItem(CHIAVE);
      return grezzo ? JSON.parse(grezzo) : {};
    } catch (e) {
      return {};
    }
  }

  var stato = leggi();
  stato.impostazioni = stato.impostazioni || {
    testoGrande: false,
    voce: false,
    vibrazione: true,
    suoni: true,
    movimentoRidotto: false
  };
  stato.progressi = stato.progressi || {};

  function salva() {
    try {
      window.localStorage.setItem(CHIAVE, JSON.stringify(stato));
    } catch (e) {
      /* memoria non disponibile: si gioca senza salvare */
    }
  }

  function applica() {
    document.body.classList.toggle("testo-grande", !!stato.impostazioni.testoGrande);
    document.body.classList.toggle("movimento-ridotto", !!stato.impostazioni.movimentoRidotto);
    /* stile del mondo: inchiostro (bianco e nero su carta) è il predefinito, per accordarsi ai disegni */
    if (window.Mondo && window.Mondo.stile) window.Mondo.stile(stato.impostazioni.mondoAColori ? "colori" : "inchiostro");
  }

  window.Salvataggio = {
    impostazioni: function () { return stato.impostazioni; },
    imposta: function (nome, valore) { stato.impostazioni[nome] = valore; salva(); applica(); },
    progressi: function (livello) {
      stato.progressi[livello] = stato.progressi[livello] || {};
      return stato.progressi[livello];
    },
    salvaProgressi: salva,
    azzera: function () { stato.progressi = {}; salva(); },
    /* codice di salvataggio: i soli progressi del gioco (nessun dato personale), per passare
       da Safari all'app installata o da un telefono all'altro */
    esporta: function () {
      var dati = JSON.stringify({ v: 1, progressi: stato.progressi, quaderno: stato.quaderno || null });
      return "RESPIRA-" + btoa(unescape(encodeURIComponent(dati)));
    },
    importa: function (codice) {
      try {
        var testo = String(codice || "").trim().replace(/^RESPIRA-/, "");
        var dati = JSON.parse(decodeURIComponent(escape(atob(testo))));
        if (!dati || typeof dati.progressi !== "object") return false;
        stato.progressi = dati.progressi;
        if (dati.quaderno) stato.quaderno = dati.quaderno;
        salva();
        return true;
      } catch (e) { return false; }
    },
    applica: applica
  };
})();
