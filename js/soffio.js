/*
 * Il soffio vero: il microfono del telefono sente quando il ragazzo soffia piano (espira) verso lo schermo.
 *
 * Privacy: il suono non viene registrato né inviato. Si leggono solo, istante per istante, quanto è
 * forte il suono in sei fasce (sei numeri) e li si dimentica subito. Il microfono si accende solo se il ragazzo
 * lo sceglie, si spegne quando il gioco va dietro a un'altra app, e il dito resta sempre un'alternativa completa.
 *
 * Come funziona:
 *   1. 2 secondi di silenzio: il rumore della stanza, fascia per fascia;
 *   2. un soffio leggero di prova: la sua «forma» (quali fasce riempie) e la sua forza;
 *   3. poi, 50 volte al secondo, si toglie il rumore e si guarda se ciò che resta riempie le stesse fasce
 *      del soffio di prova. Una voce o un colpo sul banco hanno un'altra forma, oppure durano troppo poco.
 * Il rumore della stanza si aggiorna mentre nessuno soffia: se la classe comincia a parlare, il gioco si adatta.
 * Le soglie sono scelte con prove al computer (prove/telefono/README.md).
 */
(function () {
  "use strict";

  /* i confini delle sei fasce, in Hz */
  var FASCE = [80, 160, 300, 600, 1200, 2400, 5000], NF = FASCE.length - 1;
  /* forma di un soffio qualunque: serve se la prova non si sente */
  var FORMA = [1, 1, 0.8, 0.6, 0.45, 0.35];
  var MARGINE = 1.2;        /* quante volte il rumore si toglie (il rumore non è mai fermo) */
  var UTILE = 0.6;          /* una fascia conta se il soffio di prova è almeno così forte rispetto al rumore */
  var SOGLIA = 0.3;         /* forza minima, rispetto al soffio di prova */
  var FORTE = 2.6;          /* oltre questa forza: «più piano» */
  var CONFERMA = 160;       /* ms: un suono più breve non è un soffio */
  var CODA = 160;           /* ms: un buco più breve non interrompe il soffio */
  var TROPPO_LUNGO = 9000;  /* ms: nessuno soffia così a lungo, quindi è rumore nuovo */
  var ATTESA = 25000;       /* ms: se il permesso non arriva, si gioca col dito */

  var st = nuovo();
  function nuovo() {
    return {
      attivo: false, ctx: null, flusso: null, analisi: null, buf: null, timer: null, ripresa: false,
      x: vuoto(), rumore: vuoto(1e-5), forma: normale(FORMA), forza0: 0.01, misurata: false,
      forza: 0, inizia: 0, soglia: SOGLIA, soffia: false, troppo: false, ultimo: 0, da: 0, giu: 0, inizio: 0
    };
  }
  function vuoto(v) { var a = []; for (var i = 0; i < NF; i++) a.push(v || 0); return a; }
  function normale(v) { var s = 0; v.forEach(function (y) { s += y * y; }); s = Math.sqrt(s) || 1; return v.map(function (y) { return y / s; }); }

  /* ampiezza in ognuna delle sei fasce, adesso */
  function fasce() {
    if (!st.analisi) return vuoto();
    st.analisi.getFloatFrequencyData(st.buf);
    var passo = st.ctx.sampleRate / st.analisi.fftSize, out = [];
    for (var f = 0; f < NF; f++) {
      var s = 0, a = Math.max(1, Math.round(FASCE[f] / passo)), b = Math.min(st.buf.length, Math.round(FASCE[f + 1] / passo));
      for (var i = a; i < b; i++) if (st.buf[i] > -200) s += Math.pow(10, st.buf[i] / 10);
      out.push(Math.sqrt(s));
    }
    return out;
  }

  /*
   * Quanto si soffia (st.forza): tolto il rumore, ogni fascia dice «sento tanto quanto nel soffio di prova» (1),
   * «la metà» (0,5)… Un soffio le riempie tutte insieme; una voce ne riempie solo alcune. Per questo non conta
   * la fascia più forte ma una delle più basse: una voce sopra al soffio non lo nasconde, e da sola non lo imita.
   * Le fasce in cui il rumore copre il soffio non contano.
   */
  function confronta(x) {
    var v = [], f;
    for (f = 0; f < NF; f++) v.push({ r: Math.max(0, x[f] - st.rumore[f] * MARGINE) / (st.forma[f] * st.forza0), u: st.forma[f] * st.forza0 / (st.rumore[f] + 1e-7) });
    v.sort(function (a, b) { return b.u - a.u; });
    var utili = v.filter(function (y, i) { return i < 3 || y.u > UTILE; });
    utili.sort(function (a, b) { return a.r - b.r; });
    /* per cominciare si chiede di più (quasi tutte le fasce), per continuare un po' meno */
    st.inizia = utili[Math.floor(utili.length / 4)].r;
    st.forza = utili[Math.floor(utili.length / 3)].r;
  }

  function aggiorna() {
    if (!st.attivo || st.calibra) return;
    var adesso = performance.now(), dt = adesso - st.ultimo;
    if (dt < 15) return;
    st.ultimo = adesso;
    dt = Math.min(dt, 100);
    var y = fasce(), f;
    /* inviluppo: sale in fretta, scende piano (così un soffio continuo non «trema») */
    for (f = 0; f < NF; f++) st.x[f] += (y[f] - st.x[f]) * (1 - Math.exp(-dt / (y[f] > st.x[f] ? 35 : 110)));
    confronta(st.x);
    var si = st.soffia ? st.forza > st.soglia * 0.4 : st.inizia > st.soglia;
    if (!st.soffia) {
      if (!si) st.da = 0;
      else if (!st.da) st.da = adesso;
      else if (adesso - st.da >= CONFERMA) { st.soffia = true; st.inizio = adesso; st.giu = 0; st.minimo = st.x.slice(); }
    } else if (si) st.giu = 0;
    else if (!st.giu) st.giu = adesso;
    else if (adesso - st.giu >= CODA) { st.soffia = false; st.da = 0; }
    if (st.soffia) {
      for (f = 0; f < NF; f++) st.minimo[f] = Math.min(st.minimo[f], st.x[f]);
      if (adesso - st.inizio > TROPPO_LUNGO) {
        /* il rumore nuovo è ciò che non è mai mancato, non il soffio che magari c'era sopra */
        for (f = 0; f < NF; f++) st.rumore[f] = Math.max(st.rumore[f], st.minimo[f] * 1.3);
        st.soffia = false; st.da = 0;
      }
    }
    /* il rumore della stanza segue ciò che si sente quando nessuno soffia */
    if (!st.soffia && !st.da) {
      for (f = 0; f < NF; f++) st.rumore[f] += (y[f] - st.rumore[f]) * (1 - Math.exp(-dt / (y[f] > st.rumore[f] ? 2500 : 1200)));
    }
    st.troppo = st.soffia && st.misurata && st.forza > FORTE;
  }

  function raccogli(ms) {
    return new Promise(function (r) {
      var tutti = [], fine = performance.now() + ms;
      var t = setInterval(function () {
        tutti.push(fasce());
        if (performance.now() >= fine) { clearInterval(t); r(tutti); }
      }, 20);
    });
  }
  function media(lista, f) { var s = 0; lista.forEach(function (x) { s += x[f]; }); return s / Math.max(1, lista.length); }

  /* il valore di mezzo: un colpo isolato durante il silenzio non conta */
  function meta(lista, f) { var v = lista.map(function (x) { return x[f]; }).sort(function (a, b) { return a - b; }); return v[Math.floor(v.length * 0.6)] || 0; }

  function chiudi() {
    clearInterval(st.timer);
    try { st.flusso.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* niente */ }
    try { st.ctx.close(); } catch (e) { /* niente */ }
    st.ctx = st.flusso = st.analisi = null;
    st.attivo = st.soffia = st.troppo = false; st.da = 0; st.forza = 0;
  }

  function accendi() {
    if (st.attivo) return Promise.resolve(true);
    return new Promise(function (r) {
      var scaduto = false;
      /* il permesso può restare senza risposta: non si resta fermi ad aspettarlo */
      var t = setTimeout(function () { scaduto = true; r(false); }, ATTESA);
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (flusso) {
        clearTimeout(t);
        if (scaduto) { flusso.getTracks().forEach(function (x) { x.stop(); }); return; }
        st.flusso = flusso;
        var C = window.AudioContext || window.webkitAudioContext;
        st.ctx = new C();
        st.analisi = st.ctx.createAnalyser();
        st.analisi.fftSize = 2048;
        st.analisi.smoothingTimeConstant = 0;
        st.buf = new Float32Array(st.analisi.frequencyBinCount);
        st.ctx.createMediaStreamSource(flusso).connect(st.analisi);
        if (st.ctx.state !== "running") st.ctx.resume();
        /* una telefonata o un altro programma può portare via il microfono: si torna al dito */
        flusso.getTracks().forEach(function (x) { x.addEventListener("ended", function () { if (st.flusso === flusso) chiudi(); }); });
        st.attivo = true;
        st.timer = setInterval(aggiorna, 20);
        r(true);
      }).catch(function () { clearTimeout(t); chiudi(); r(false); });
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      /* il gioco non si vede: il microfono si spegne */
      if (st.attivo && !st.calibra) { chiudi(); st.ripresa = true; }
    } else if (st.ripresa) { st.ripresa = false; accendi(); }
  });

  window.Soffio = {
    disponibile: function () {
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && (window.isSecureContext || location.protocol === "file:");
    },
    attivo: function () { return st.attivo; },

    /* chiede il permesso e accende il microfono; false se non si può (allora si usa il dito) */
    accendi: accendi,

    spegni: function () { st.ripresa = false; chiudi(); },

    /* 1) silenzio, 2) un soffio leggero di prova. fase(nome) avvisa l'interfaccia */
    calibra: function (fase) {
      fase = fase || function () {};
      fase("silenzio");
      st.calibra = true; st.soffia = false; st.da = 0; st.troppo = false;
      var silenzio, f;
      return raccogli(1800).then(function (tutti) {
        silenzio = tutti;
        for (f = 0; f < NF; f++) st.rumore[f] = Math.max(1e-6, meta(tutti, f));
        fase("soffia");
        return raccogli(2600);
      }).then(function (tutti) {
        /* si tiene la metà dei momenti in cui si sente di più: chi gioca parte un po' dopo la scritta */
        var piu = tutti.map(function (x) {
          var e = x.map(function (v, k) { return Math.max(0, v - st.rumore[k]); }), s = 0, n = 0;
          for (var k = 0; k < NF; k++) { s += e[k] * e[k]; n += st.rumore[k] * st.rumore[k]; }
          return { e: e, s: Math.sqrt(s), n: Math.sqrt(n) };
        }).sort(function (a, b) { return b.s - a.s; });
        var forti = piu.slice(0, Math.floor(piu.length / 2));
        var medio = vuoto().map(function (_, k) { return media(forti.map(function (m) { return m.e; }), k); });
        var forza = 0; medio.forEach(function (v) { forza += v * v; }); forza = Math.sqrt(forza);
        var debole = forti[forti.length - 1], buona = !!debole && debole.s > debole.n * 0.35 && forza > 2e-4;
        st.misurata = buona;
        st.forma = normale(buona ? medio : FORMA);
        st.forza0 = buona ? forza : Math.max(0.004, piu[0] ? piu[0].n * 2 : 0);
        /* quanto «finge» di soffiare il rumore di questa stanza: la soglia sta sopra */
        var finto = silenzio.map(function (x) { confronta(x); return st.inizia; }).sort(function (a, b) { return a - b; });
        st.soglia = Math.max(SOGLIA, Math.min(0.7, 1.4 * (finto[Math.floor(finto.length * 0.98)] || 0)));
        st.x = vuoto(); st.forza = 0;
        st.calibra = false;
        fase("fatto");
        return { rumore: media(st.rumore.map(function (v) { return [v]; }), 0), soglia: st.soglia, buona: buona };
      });
    },

    soffia: function () { return st.attivo && st.soffia; },
    troppoForte: function () { return st.attivo && st.troppo; },
    /* 0..1,5: quanto si sta soffiando; un soffio come quello di prova sta a circa 0,8, oltre 1 è forte */
    intensita: function () {
      if (!st.attivo) return 0;
      if (st.calibra) { confronta(fasce()); return Math.max(0, Math.min(1, st.forza * st.forza0 / 0.05)); }
      return Math.max(0, Math.min(1.5, st.forza / 1.3));
    },
    debug: function () { return { livello: st.forza, rumore: st.rumore.slice(), soglia: st.soglia, forma: st.forma.slice(), forza0: st.forza0, soffia: st.soffia, misurata: st.misurata }; }
  };
})();
