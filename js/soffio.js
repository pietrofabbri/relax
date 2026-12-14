/*
 * Il soffio vero: il microfono del telefono sente quando il ragazzo soffia piano (espira) verso lo schermo.
 *
 * Privacy: il suono non viene registrato né inviato. Si leggono solo, istante per istante, quanto è
 * forte il suono (un numero) e lo si dimentica subito. Il microfono si accende solo se il ragazzo lo sceglie,
 * e il dito resta sempre un'alternativa completa.
 *
 * Come funziona: si misura il rumore della stanza (2 secondi di silenzio), poi un soffio leggero di prova;
 * la soglia sta a metà strada. Un soffio troppo forte viene segnalato: si vuole un'espirazione lenta e leggera.
 */
(function () {
  "use strict";

  var st = {
    attivo: false, ctx: null, flusso: null, analisi: null, buf: null,
    rumore: 0.004, soglia: 0.02, forte: 0.2, livello: 0, soffia: false, troppo: false, ultimo: 0
  };

  function rms() {
    if (!st.analisi) return 0;
    st.analisi.getFloatTimeDomainData(st.buf);
    var s = 0;
    for (var i = 0; i < st.buf.length; i++) s += st.buf[i] * st.buf[i];
    return Math.sqrt(s / st.buf.length);
  }

  /* inviluppo: sale in fretta, scende piano (così un soffio continuo non "trema") */
  function aggiorna() {
    if (!st.attivo) return;
    var adesso = performance.now();
    if (adesso - st.ultimo < 15) return;
    st.ultimo = adesso;
    var r = rms();
    st.livello += (r - st.livello) * (r > st.livello ? 0.5 : 0.12);
    if (!st.soffia && st.livello > st.soglia) st.soffia = true;
    else if (st.soffia && st.livello < st.soglia * 0.7) st.soffia = false;
    st.troppo = st.livello > st.forte;
  }

  function media(ms) {
    return new Promise(function (r) {
      var somma = 0, n = 0, max = 0, fine = performance.now() + ms;
      (function giro() {
        var v = rms();
        somma += v; n++; if (v > max) max = v;
        if (performance.now() < fine) requestAnimationFrame(giro);
        else r({ media: somma / Math.max(1, n), max: max });
      })();
    });
  }

  window.Soffio = {
    disponibile: function () {
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && (window.isSecureContext || location.protocol === "file:");
    },
    attivo: function () { return st.attivo; },

    /* chiede il permesso e accende il microfono */
    accendi: function () {
      if (st.attivo) return Promise.resolve(true);
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (flusso) {
        var C = window.AudioContext || window.webkitAudioContext;
        st.ctx = new C();
        st.flusso = flusso;
        var sorgente = st.ctx.createMediaStreamSource(flusso);
        /* il soffio è un fruscio basso: si taglia la voce acuta e i fischi */
        var filtro = st.ctx.createBiquadFilter();
        filtro.type = "lowpass"; filtro.frequency.value = 1200;
        st.analisi = st.ctx.createAnalyser();
        st.analisi.fftSize = 1024;
        st.buf = new Float32Array(st.analisi.fftSize);
        sorgente.connect(filtro); filtro.connect(st.analisi);
        if (st.ctx.state === "suspended") st.ctx.resume();
        st.attivo = true;
        st.timer = setInterval(aggiorna, 20);
        return true;
      }, function () { return false; });
    },

    spegni: function () {
      st.attivo = false; st.soffia = false;
      clearInterval(st.timer);
      try { st.flusso.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* niente */ }
      try { st.ctx.close(); } catch (e) { /* niente */ }
      st.ctx = st.flusso = st.analisi = null;
    },

    /* 1) silenzio, 2) un soffio leggero di prova. fase(nome) avvisa l'interfaccia */
    calibra: function (fase) {
      fase = fase || function () {};
      fase("silenzio");
      return media(1800).then(function (sil) {
        st.rumore = Math.max(0.002, sil.media);
        fase("soffia");
        return media(2600);
      }).then(function (sf) {
        var prova = Math.max(sf.media * 1.3, st.rumore * 4);
        st.soglia = Math.max(st.rumore * 2.2, st.rumore + (prova - st.rumore) * 0.35);
        st.forte = Math.max(st.soglia * 4, prova * 2.6);
        fase("fatto");
        return { rumore: st.rumore, soglia: st.soglia, buona: prova > st.rumore * 3 };
      });
    },

    soffia: function () { return st.attivo && st.soffia; },
    troppoForte: function () { return st.attivo && st.troppo; },
    /* 0..1: quanto si sta soffiando, rispetto a un soffio leggero */
    intensita: function () {
      if (!st.attivo) return 0;
      return Math.max(0, Math.min(1.5, (st.livello - st.rumore) / Math.max(1e-4, st.forte - st.rumore) * 2));
    },
    debug: function () { return { livello: st.livello, rumore: st.rumore, soglia: st.soglia, forte: st.forte, soffia: st.soffia }; }
  };
})();
