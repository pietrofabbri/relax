/* Avvio del gioco: schermata iniziale, impostazioni, pulsanti fissi. */
(function () {
  "use strict";

  var G = window.TESTI.gioco;
  var P = window.Pannello;

  var suTitolo = false;

  function schermataIniziale() {
    suTitolo = true;
    var giaIniziato = LIVELLI.some(function (l) { return !!window.Salvataggio.progressi("livello" + l.n).tappa; });

    P.apri("");
    var el = P.elementi();
    document.getElementById("pannello").classList.add("titolo");
    var I = window.Icone;
    var h = document.createElement("h1");
    h.className = "titolo-gioco";
    h.innerHTML = G.titolo.split("").map(function (c, i) { return '<span style="animation-delay:' + (i * 0.08) + 's">' + c + "</span>"; }).join("");
    var giro = document.createElement("div");
    giro.className = "giro-icone";
    giro.innerHTML = ["cuore", "cervello", "fuoco", "foglia", "barca", "stella"].map(function (n, i) {
      return '<span style="--i:' + i + '">' + I.svg(n) + "</span>";
    }).join("");
    el.testo.appendChild(giro);
    el.testo.appendChild(h);
    el.testo.appendChild(P.paragrafo(G.sottotitolo, "sottotitolo"));
    el.testo.appendChild(P.paragrafo(G.avviso, "piccolo centrato avviso-titolo"));

    el.azioni.appendChild(P.bottone(G.impostazioni, "secondario", function () {
      impostazioni().then(schermataIniziale);
    }));
    if (giaIniziato) {
      el.azioni.appendChild(P.bottone(G.ricomincia, "secondario", function () {
        /* un tocco per sbaglio non deve cancellare ore di gioco */
        P.scegli(G.cancellaTitolo, [G.cancellaTesto], [G.cancellaSi, G.cancellaNo]).then(function (i) {
          if (i === 1) return schermataIniziale();
          window.Salvataggio.azzera();
          window.location.reload();
        });
      }));
    }
    var come = window.App.comeInstallare();
    if (come) {
      el.azioni.appendChild(P.bottone(G.installa, "secondario installa", function () {
        if (come === "android") window.App.installa().then(schermataIniziale);
        else istruzioniIos().then(schermataIniziale);
      }));
    }
    if (window.Livello2 && window.Livello2.sfidaClasse) {
      el.azioni.appendChild(P.bottone(G.sfidaClasse, "secondario", function () {
        window.App.schermoIntero();
        avviaSfida().then(function () { location.reload(); });
      }));
    }
    var b = P.bottone(giaIniziato ? G.continua : G.inizia, "principale grande-gioca", function () {
      window.App.schermoIntero();
      scegliLivello();
    });
    el.azioni.appendChild(b);
    b.focus();
  }

  /* I livelli: ogni livello è una storia di un'altra cultura */
  var LIVELLI = [
    { n: 1, icona: "fuoco" },
    { n: 2, icona: "barca" },
    /* i livelli 3 e 4 si vedono con le scelte confermate (js/livelli/scelte-3.js, scelte-4.js) */
    { n: 3, icona: "sinuhe", pronto: function () { return window.Scelte3.confermate || window.Scelte3.inProva; } },
    { n: 4, icona: "mais", pronto: function () { return window.Scelte4.confermate || window.Scelte4.inProva; } }
  ];
  var livelloAttivo = 1;

  /* lo schermo resta acceso mentre si gioca (si legge, si respira senza toccare) */
  var luce = null;
  function schermoAcceso() {
    try {
      if (!navigator.wakeLock || luce) return;
      navigator.wakeLock.request("screen").then(function (l) {
        luce = l;
        l.addEventListener("release", function () { luce = null; });
      }, function () { /* non disponibile */ });
    } catch (e) { /* niente */ }
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && !suTitolo) schermoAcceso(); });

  function preparaLivello(n) {
    schermoAcceso();
    window.Suoni.musica(n === 4 ? "campo" : n === 3 ? "egizia" : n === 2 ? "greca" : "andalusa");
    /* i livelli 1 e 2 sono sul mare, il 3 è nel deserto, il 4 sull'altopiano */
    window.Suoni.ambiente(n > 2 ? "vento" : "mare");
    var L = window["Livello" + n];
    if (!L) return null;
    document.getElementById("pannello").classList.remove("titolo");
    suTitolo = false;
    P.chiudi();
    document.getElementById("barra").classList.remove("nascosto");
    if (n !== livelloAttivo || window.Capitoli.saltato()) { L.carica(); livelloAttivo = n; }
    return L;
  }

  function avviaSfida() {
    var L = preparaLivello(2);
    return L.sfidaClasse();
  }

  /*
   * Modalità prova (si arriva da prova.html): un pannello dice che cosa si prova,
   * poi si gioca solo quel pezzo; alla fine si può rifare o tornare alla scelta.
   */
  function pannelloProva(mp) {
    var GP = G.prova;
    var T = window.TESTI["livello" + mp.livello] || {};
    var nome = mp.sfida ? G.sfidaClasse :
      mp.prova ? window.TESTI.avventura.nomi[mp.prova] :
      mp.tappa && T.capitoli && T.capitoli[mp.tappa] ? T.capitoli[mp.tappa].titolo :
      mp.tappa === "fine" ? GP.finale : GP.dallInizio;
    var Lv = window["Livello" + mp.livello];
    if (Lv && mp.livello !== livelloAttivo) { Lv.carica(); livelloAttivo = mp.livello; }
    P.apri(GP.titolo);
    var el = P.elementi();
    el.testo.appendChild(P.paragrafo((T.nome || "") + " · " + nome, "centrato"));
    el.testo.appendChild(P.paragrafo(GP.nota, "piccolo centrato"));
    el.azioni.appendChild(P.bottone(GP.scelta, "secondario", function () { location.href = "prova.html"; }));
    var b = P.bottone(GP.inizia, "principale", function () {
      window.Suoni.sblocca();
      var gioco;
      if (mp.sfida) gioco = avviaSfida();
      else if (mp.prova) gioco = preparaLivello(mp.livello).provaSola(mp.prova);
      else gioco = avviaLivello(mp.livello, { solo: mp.solo });
      Promise.resolve(gioco).then(function () { fineProva(mp); });
    });
    el.azioni.appendChild(b);
    b.focus();
  }

  function fineProva(mp) {
    var GP = G.prova;
    if (!mp.solo && !mp.prova && !mp.sfida) return;
    P.apri(GP.fatto);
    var el = P.elementi();
    el.azioni.appendChild(P.bottone(GP.scelta, "secondario", function () { location.href = "prova.html"; }));
    el.azioni.appendChild(P.bottone(GP.rifai, "principale", function () { location.reload(); }));
  }

  function avviaLivello(n, opz) {
    var L = preparaLivello(n);
    if (!L) return;
    return L.inizia(opz);
  }

  function contaObiettivi(pr) {
    var n = 0;
    Object.keys(pr.obiettivi || {}).forEach(function (k) { pr.obiettivi[k].forEach(function (v) { if (v) n++; }); });
    return n;
  }

  /* la mappa dei livelli: due isole, si sceglie toccando */
  function scegliLivello() {
    var disponibili = LIVELLI.filter(function (l) { return window["Livello" + l.n] && (!l.pronto || l.pronto()); });
    if (disponibili.length < 2) return avviaLivello(1);
    P.apri("");
    document.getElementById("pannello").classList.add("titolo");
    var el = P.elementi();
    var I = window.Icone;
    var mappa = document.createElement("div");
    mappa.className = "mappa-livelli" + (disponibili.length > 2 ? " tanti" : "");
    disponibili.forEach(function (l) {
      var T = window.TESTI["livello" + l.n];
      var pr = window.Salvataggio.progressi("livello" + l.n);
      var b = document.createElement("button");
      b.className = "isola-livello" + (pr.completato ? " fatto" : "") + (pr.tappa && !pr.completato ? " in-corso" : "");
      b.id = "scegli-livello-" + l.n;
      b.innerHTML = '<span class="il-numero">' + l.n + '</span><span class="il-icona">' + I.svg(l.icona) + '</span>' +
        '<span class="il-nome">' + T.nome + '</span>' +
        '<span class="il-stato">' + (pr.completato ? "★ " + (pr.stelle || 0) : pr.tappa ? G.continua : G.nuovo) + "</span>" +
        '<span class="il-obiettivi">✓ ' + contaObiettivi(pr) + " / " + window["Livello" + l.n].obiettiviTotali() + " " + G.obiettivi + "</span>";
      b.addEventListener("click", function () {
        window.Suoni.sblocca();
        window.App.schermoIntero();
        var daDove = window.Capitoli.scegli(l.n, scegliLivello, avviaLivello);
        if (!daDove) avviaLivello(l.n);
      });
      mappa.appendChild(b);
    });
    el.testo.appendChild(mappa);
    el.azioni.appendChild(P.bottone(G.indietro, "secondario", function () { schermataIniziale(); }));
  }

  /* Su iPhone non c'è un pulsante di installazione: si mostrano i due tocchi da fare in Safari */
  function istruzioniIos() {
    return new Promise(function (r) {
      P.apri(G.iosTitolo);
      var el = P.elementi();
      var passi = document.createElement("div");
      passi.className = "passi-ios";
      passi.innerHTML =
        '<div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span></div>' +
        '<div><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span></span></div>';
      passi.querySelectorAll("span")[0].textContent = G.iosPasso1;
      passi.querySelectorAll("span")[1].textContent = G.iosPasso2;
      el.testo.appendChild(passi);
      var b = P.bottone(G.capito, "principale", function () { P.chiudi(); r(); });
      el.azioni.appendChild(b);
    });
  }

  function impostazioni() {
    var I = window.TESTI.impostazioni;
    var valori = window.Salvataggio.impostazioni();
    return new Promise(function (r) {
      P.apri(I.titolo);
      var el = P.elementi();
      [
        ["testoGrande", I.testoGrande],
        ["voce", I.voce],
        ["suoni", I.suoni],
        ["musica", I.musica],
        ["vibrazione", I.vibrazione, !navigator.vibrate],
        ["microfono", I.microfono, !(window.Soffio && window.Soffio.disponibile())],
        ["movimentoRidotto", I.movimentoRidotto],
        ["piuTempo", I.piuTempo],
        ["mondoAColori", I.mondoAColori]
      ].forEach(function (op) {
        if (op[2]) return;
        var etichetta = document.createElement("label");
        etichetta.className = "opzione";
        var c = document.createElement("input");
        c.type = "checkbox";
        c.setAttribute("data-op", op[0]);
        /* «musica» è nuova: chi aveva già salvato le impostazioni la trova accesa */
        c.checked = op[0] === "musica" ? valori.musica !== false : !!valori[op[0]];
        c.addEventListener("change", function () {
          window.Salvataggio.imposta(op[0], c.checked);
          if (op[0] === "suoni" || op[0] === "musica") window.Suoni.aggiorna();
          if (op[0] === "voce") { if (c.checked) { window.Suoni.sblocca(); window.Voce.leggi(window.TESTI.gioco.voceAccesa); } else window.Voce.zitto(); aggiornaVoce(); }
        });
        etichetta.appendChild(c);
        etichetta.appendChild(document.createTextNode(op[1]));
        el.testo.appendChild(etichetta);
      });
      /* quale voce legge il gioco: si sente subito toccandola */
      var sv = document.createElement("div");
      sv.className = "riquadro-disegno scelta-voci";
      sv.appendChild(P.paragrafo(window.TESTI.gioco.voceGioco, "titoletto"));
      var righe = document.createElement("div");
      righe.className = "righe-voci";
      sv.appendChild(righe);
      el.testo.appendChild(sv);
      /* l'elenco delle voci è caricato all'avvio (vociDelGioco): i pulsanti si costruiscono subito */
      var e = vociDelGioco || { voci: [] }, sc = window.Salvataggio.impostazioni().voceGioco;
      var ora = e.voci.some(function (v) { return v.cartella === sc; }) ? sc : e.predefinita;
      if (e.voci.length < 2) sv.remove();
      /* la voce predefinita per prima */
      e.voci.slice().sort(function (a, b) { return (b.cartella === e.predefinita) - (a.cartella === e.predefinita); }).forEach(function (v) {
        var bv = P.bottone(v.nome, "secondario", function () {
          window.Salvataggio.imposta("voceGioco", v.cartella);
          righe.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === bv ? "true" : "false"); });
          window.Voce.cambia().then(function () { window.Voce.leggi(v.prova); });
        });
        bv.setAttribute("aria-pressed", v.cartella === ora ? "true" : "false");
        if (v.descrizione) { var d = document.createElement("small"); d.textContent = v.descrizione; bv.appendChild(d); }
        righe.appendChild(bv);
      });
      /* le vostre voci: un registratore a parte */
      var rv = document.createElement("div");
      rv.className = "riquadro-disegno";
      rv.appendChild(P.paragrafo(I.registra, "titoletto"));
      rv.appendChild(P.paragrafo(I.registraNota, "piccolo"));
      rv.appendChild(P.bottone(I.registra, "secondario", function () { window.location.href = "registra.html"; }));
      el.testo.appendChild(rv);
      /* il disegno del ragazzo come fondale, da una foto del telefono */
      var riquadro = document.createElement("div");
      riquadro.className = "riquadro-disegno";
      var titolo = P.paragrafo(I.disegno, "titoletto");
      var nota = P.paragrafo(I.disegnoNota, "piccolo");
      var file = document.createElement("input");
      file.type = "file";
      file.accept = "image/*";
      file.multiple = true;
      file.id = "foto-disegno";
      file.className = "nascosto";
      var righe = document.createElement("div");
      righe.className = "riga-bottoni";
      var scegli = P.bottone(I.scegliFoto, "secondario", function () { file.click(); });
      righe.appendChild(scegli);
      if (window.Fondale.origine() === "foto") {
        righe.appendChild(P.bottone(I.togliFoto, "secondario", function () {
          window.Fondale.rimuovi().then(function () { P.chiudi(); r(); });
        }));
      }
      file.addEventListener("change", function () {
        if (!file.files || !file.files[0]) return;
        scegli.textContent = I.preparo;
        window.Fondale.daFoto(file.files).then(function () { P.chiudi(); r(); }, function () { scegli.textContent = I.scegliFoto; });
      });
      riquadro.appendChild(titolo);
      riquadro.appendChild(righe);
      riquadro.appendChild(nota);
      riquadro.appendChild(file);
      el.testo.appendChild(riquadro);

      /* codice di salvataggio */
      var rc = document.createElement("div");
      rc.className = "riquadro-disegno";
      rc.appendChild(P.paragrafo(I.codice, "titoletto"));
      var area = document.createElement("textarea");
      area.className = "codice-salvataggio nascosto";
      area.rows = 2;
      area.setAttribute("aria-label", I.codice);
      var rb = document.createElement("div");
      rb.className = "riga-bottoni";
      rb.appendChild(P.bottone(I.copiaCodice, "secondario", function () {
        area.value = window.Salvataggio.esporta();
        area.readOnly = true;
        area.classList.remove("nascosto");
        area.select();
        try { navigator.clipboard.writeText(area.value).then(function () { nc.textContent = I.copiato; }, function () {}); } catch (e) { /* niente */ }
      }));
      rb.appendChild(P.bottone(I.usaCodice, "secondario", function () {
        if (area.classList.contains("nascosto") || area.readOnly) { area.value = ""; area.readOnly = false; area.classList.remove("nascosto"); area.focus(); nc.textContent = I.incolla; return; }
        if (window.Salvataggio.importa(area.value)) { nc.textContent = I.codiceOk; setTimeout(function () { location.reload(); }, 900); }
        else nc.textContent = I.codiceNo;
      }));
      var nc = P.paragrafo(I.codiceNota, "piccolo");
      rc.appendChild(rb);
      rc.appendChild(area);
      rc.appendChild(nc);
      el.testo.appendChild(rc);

      var b = P.bottone(G.chiudi, "principale", function () { P.chiudi(); r(); });
      el.azioni.appendChild(b);
      b.focus();
    });
  }

  /* il pulsante della voce, in alto a destra: accende e spegne la lettura ad alta voce, in ogni momento */
  var ICONA_VOCE = {
    accesa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    spenta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  var vociDelGioco = null;

  function aggiornaVoce() {
    var b = document.getElementById("btn-voce"), on = !!window.Salvataggio.impostazioni().voce, G = window.TESTI.gioco;
    if (!b) return;
    b.innerHTML = on ? ICONA_VOCE.accesa : ICONA_VOCE.spenta;
    b.classList.toggle("accesa", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", on ? G.voceTogli : G.voceMetti);
    b.title = on ? G.voceTogli : G.voceMetti;
  }

  function avvia() {
    window.Salvataggio.applica();
    window.Battito.prepara();
    P.prepara();
    window.Didascalia.prepara();
    window.Quaderno.carica();
    window.Mondo.prepara();
    window.Salvataggio.applica();
    window.Livello1.carica();

    document.getElementById("btn-storia").addEventListener("click", function () {
      if (!P.aperto()) { window.Mondo.pausa(true); window.Storia.mostraFilo(); }
    });
    document.querySelectorAll("#inventario .slot").forEach(function (sl) {
      sl.innerHTML = window.Icone.svg(sl.getAttribute("data-oggetto"));
    });
    document.getElementById("btn-quaderno").addEventListener("click", function () {
      if (!P.aperto()) { window.Mondo.pausa(true); window.Quaderno.mostra(); }
    });
    document.getElementById("btn-impostazioni").addEventListener("click", function () {
      if (!P.aperto()) { window.Mondo.pausa(true); impostazioni(); }
    });
    var bv = document.getElementById("btn-voce");
    /* non deve far avanzare il gioco né contare come tocco nella scena */
    bv.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    bv.addEventListener("click", function (e) {
      e.stopPropagation();
      var on = !window.Salvataggio.impostazioni().voce;
      window.Salvataggio.imposta("voce", on);
      if (on) { window.Suoni.sblocca(); window.Voce.leggi(window.TESTI.gioco.voceAccesa); } else window.Voce.zitto();
      aggiornaVoce();
      /* se è aperto il pannello delle impostazioni, la casella segue */
      var c = document.querySelector('#pannello input[data-op="voce"]');
      if (c) c.checked = on;
    });
    aggiornaVoce();
    window.Voce.elenco().then(function (e) { vociDelGioco = e; });

    var mp = window.Salvataggio.modoProva();
    if (mp) pannelloProva(mp);
    else if (window.Capitoli.versoLaMappa()) { suTitolo = true; scegliLivello(); }
    else schermataIniziale();

    /* App sul telefono: aggiornamenti da GitHub Pages e uso senza rete */
    window.App.sulTitolo = function () { return suTitolo; };
    window.App.quandoCambia(function () { if (suTitolo && P.aperto()) schermataIniziale(); });
    window.App.registra();
    window.App.livello = function () { return suTitolo ? 0 : livelloAttivo; };
    window.Appunti.prepara();

    /* Per i test automatici */
    window.RESPIRA = { avvia: avviaLivello, storia: window.Storia, livello: window.Livello1, mondo: window.Mondo, battito: window.Battito, quaderno: window.Quaderno, didascalia: window.Didascalia };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", avvia);
  else avvia();
})();
