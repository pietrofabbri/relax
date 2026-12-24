/* Impostazioni e salvataggio. Tutto resta sul dispositivo (localStorage); se non è disponibile, il gioco funziona lo stesso. */
(function () {
  "use strict";

  var CHIAVE = "respira.v1";

  /*
   * Modalità prova (dalla pagina prova.html): index.html?livello=2&tappa=timone[&prova=tempesta][&sfida=1][&tutto=1]
   * Si gioca da lì, con una memoria a parte: i progressi veri non vengono toccati.
   */
  var modoProva = null;
  try {
    var q = new URLSearchParams(window.location.search);
    if (q.get("livello")) {
      modoProva = { livello: parseInt(q.get("livello"), 10) || 1, tappa: q.get("tappa") || "", prova: q.get("prova") || "",
        sfida: q.get("sfida") === "1", solo: q.get("tutto") !== "1",
        /* per i programmi di prova: salta le corse a piattaforme dentro una tappa */
        salta: q.get("salta") === "1" };
    }
  } catch (e) { /* niente */ }

  /* legge un oggetto dalla memoria; se è vuota, bloccata o rovinata restituisce un oggetto vuoto */
  function oggetto(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function leggi(chiave) {
    try { return oggetto(JSON.parse(window.localStorage.getItem(chiave || CHIAVE))); } catch (e) { return {}; }
  }

  var stato = leggi();
  if (modoProva) {
    /* si tengono le impostazioni vere, i progressi ripartono dalla tappa scelta */
    CHIAVE = "respira.prova";
    stato = { impostazioni: stato.impostazioni, progressi: {} };
    stato.progressi["livello" + modoProva.livello] = modoProva.tappa ? { tappa: modoProva.tappa } : {};
  }
  if (oggetto(stato.impostazioni) !== stato.impostazioni) stato.impostazioni = {
    testoGrande: false,
    voce: false,
    vibrazione: true,
    suoni: true,
    musica: true,
    movimentoRidotto: false
  };
  stato.progressi = oggetto(stato.progressi);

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
    modoProva: function () { return modoProva; },
    /* record di una prova: restituisce il record di prima (o null) e salva quello nuovo se è migliore */
    record: function (chiave, tempo) {
      /* i record stanno in una memoria a parte: valgono anche giocando dalla pagina di prova */
      var tutti = leggi("respira.record");
      var prima = tutti[chiave] === undefined ? null : tutti[chiave];
      if (prima === null || tempo < prima) {
        tutti[chiave] = tempo;
        try { localStorage.setItem("respira.record", JSON.stringify(tutti)); } catch (e) { /* niente */ }
      }
      return prima;
    },
    progressi: function (livello) {
      stato.progressi[livello] = oggetto(stato.progressi[livello]);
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
        if (!dati || oggetto(dati.progressi) !== dati.progressi) return false;
        stato.progressi = dati.progressi;
        if (dati.quaderno) stato.quaderno = dati.quaderno;
        salva();
        return true;
      } catch (e) { return false; }
    },
    applica: applica
  };
})();
