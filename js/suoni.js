/*
 * Suoni sintetizzati con Web Audio: nessun file da scaricare per effetti e musica.
 *
 * Il percorso del suono (il «mixer»):
 *
 *   effetti ─┐                ┌─ riverbero ─┐
 *   musica ──┼─ (abbassa) ────┤             ├─ compressore ─ limitatore ─ altoparlante
 *   ambiente ┘                └─────────────┘
 *   voce ─────────────────────────────────────┘
 *
 * - Quando qualcuno parla (Voce), musica, ambiente ed effetti si abbassano un po': la voce si capisce meglio.
 * - Il compressore tiene insieme i volumi; il limitatore evita che i suoni forti gracchino.
 * - Il riverbero è generato (rumore che si spegne piano): dà spazio senza file da scaricare.
 *
 * Per i programmi di prova (strumenti/collaudo_audio.py): Suoni.provaContesto(ctx) fa suonare tutto
 * dentro un OfflineAudioContext, così si può misurare il volume di ogni suono senza altoparlanti.
 */
(function () {
  "use strict";

  var ctx = null, rete = null, rumoreBuf = null;

  function costruisciRete(c) {
    var r = {};
    r.limitatore = c.createDynamicsCompressor();
    r.limitatore.threshold.value = -2; r.limitatore.knee.value = 0; r.limitatore.ratio.value = 20;
    r.limitatore.attack.value = 0.002; r.limitatore.release.value = 0.08;
    r.compressore = c.createDynamicsCompressor();
    r.compressore.threshold.value = -18; r.compressore.knee.value = 12; r.compressore.ratio.value = 3;
    r.compressore.attack.value = 0.01; r.compressore.release.value = 0.25;
    r.compressore.connect(r.limitatore);
    r.limitatore.connect(c.destination);

    /* riverbero: risposta all'impulso sintetica, stereo, 2 secondi */
    r.riverbero = c.createConvolver();
    var dur = 2.0, n = Math.floor(c.sampleRate * dur), ir = c.createBuffer(2, n, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = ir.getChannelData(ch);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
    }
    r.riverbero.buffer = ir;
    r.ritorno = c.createGain(); r.ritorno.gain.value = 0.55;
    r.riverbero.connect(r.ritorno); r.ritorno.connect(r.compressore);

    /* i canali; «abbassa» è il nodo che scende quando qualcuno parla */
    r.abbassa = c.createGain(); r.abbassa.connect(r.compressore);
    function canale(volume, mandata) {
      var g = c.createGain(); g.gain.value = volume; g.connect(r.abbassa);
      if (mandata) { var s = c.createGain(); s.gain.value = mandata; g.connect(s); s.connect(r.riverbero); }
      return g;
    }
    r.effetti = canale(0.9, 0.18);
    r.musica = canale(0.55, 0.45);
    r.ambiente = canale(0.5, 0.2);
    r.voce = c.createGain(); r.voce.gain.value = 1; r.voce.connect(r.compressore);
    return r;
  }

  function contesto() {
    if (ctx) return ctx;
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { ctx = new C(); rete = costruisciRete(ctx); } catch (e) { ctx = null; rete = null; }
    return ctx;
  }

  function uscita(canale) {
    contesto();
    return rete ? rete[canale || "effetti"] : null;
  }

  function imp() { return window.Salvataggio ? window.Salvataggio.impostazioni() : {}; }
  function attivo() { return !!imp().suoni; }
  function musicaAttiva() { var i = imp(); return !!i.suoni && i.musica !== false; }

  /* rumore bianco: uno solo, riusato (prima se ne creava uno nuovo a ogni suono) */
  function rumoreBuffer(c) {
    if (rumoreBuf && rumoreBuf.sampleRate === c.sampleRate) return rumoreBuf;
    var n = Math.floor(c.sampleRate * 3);
    rumoreBuf = c.createBuffer(1, n, c.sampleRate);
    var d = rumoreBuf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return rumoreBuf;
  }

  /* inviluppo: sale in «attacco» secondi, poi scende fino a zero in «durata» */
  function inviluppo(g, quando, volume, attacco, durata) {
    g.gain.setValueAtTime(0.0001, quando);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), quando + attacco);
    g.gain.exponentialRampToValueAtTime(0.0001, quando + durata);
  }

  /* Un colpo sordo, come un battito: frequenza bassa che scende in fretta, con un po' di «pelle». */
  function colpo(quando, volume, canale) {
    var c = contesto();
    if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(72, quando);
    o.frequency.exponentialRampToValueAtTime(40, quando + 0.12);
    inviluppo(g, quando, volume, 0.012, 0.2);
    o.connect(g); g.connect(uscita(canale));
    o.start(quando); o.stop(quando + 0.22);
    /* la pelle: un attimo di rumore basso */
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g2 = c.createGain();
    s.buffer = rumoreBuffer(c); f.type = "lowpass"; f.frequency.value = 260;
    inviluppo(g2, quando, volume * 0.5, 0.004, 0.06);
    s.connect(f); f.connect(g2); g2.connect(uscita(canale));
    s.start(quando, Math.random() * 2, 0.08);
  }

  /* una nota breve */
  function nota(f, quando, durata, volume, tipo, scivola, canale) {
    var c = contesto();
    if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = tipo || "triangle";
    o.frequency.setValueAtTime(f, quando);
    if (scivola) o.frequency.exponentialRampToValueAtTime(scivola, quando + durata);
    inviluppo(g, quando, volume, 0.012, durata);
    o.connect(g); g.connect(uscita(canale));
    o.start(quando); o.stop(quando + durata + 0.02);
  }

  /*
   * Corda pizzicata (lira, liuto): somma di armoniche che si spengono, le alte più in fretta,
   * dentro un filtro che si chiude. Suona morbida, non come un fischio elettronico.
   */
  function pizzico(f, quando, volume, timbro, canale) {
    var c = contesto();
    if (!c) return;
    var T = timbro === "liuto"
      ? { armoniche: [1, 0.7, 0.5, 0.35, 0.22, 0.12], durata: 1.1, filtro: 2400, piega: 0.985 }
      : { armoniche: [1, 0.45, 0.25, 0.12, 0.06], durata: 2.2, filtro: 3200, piega: 1 };
    var filt = c.createBiquadFilter(), tot = c.createGain();
    filt.type = "lowpass";
    filt.frequency.setValueAtTime(T.filtro, quando);
    filt.frequency.exponentialRampToValueAtTime(500, quando + T.durata);
    tot.gain.value = volume;
    filt.connect(tot); tot.connect(uscita(canale || "musica"));
    T.armoniche.forEach(function (a, k) {
      var o = c.createOscillator(), g = c.createGain(), fk = f * (k + 1);
      if (fk > 9000) return;
      o.type = "sine";
      /* il liuto «piega» un poco la nota all'inizio, come una corda tirata */
      o.frequency.setValueAtTime(fk / T.piega, quando);
      o.frequency.exponentialRampToValueAtTime(fk, quando + 0.06);
      inviluppo(g, quando, a, 0.004, T.durata / (1 + k * 0.6));
      o.connect(g); g.connect(filt);
      o.start(quando); o.stop(quando + T.durata + 0.05);
    });
  }

  /* rumore filtrato (esplosioni, fruscii, fuoco) */
  function rumore(durata, filtro, da, a, volume, canale, quando) {
    var c = contesto();
    if (!c) return;
    var t = quando || c.currentTime;
    var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = rumoreBuffer(c);
    f.type = filtro;
    f.frequency.setValueAtTime(da, t);
    f.frequency.exponentialRampToValueAtTime(a, t + durata);
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    src.connect(f); f.connect(g); g.connect(uscita(canale));
    src.start(t, Math.random() * 1.5, durata + 0.05);
  }

  /* scoppiettii del fuoco: tanti piccoli clic a caso */
  function scoppiettii(quando, quanti, durata, volume) {
    for (var i = 0; i < quanti; i++) {
      var t = quando + Math.random() * durata;
      rumore(0.012 + Math.random() * 0.02, "highpass", 1800 + Math.random() * 2500, 6000, volume * (0.4 + Math.random() * 0.6), "effetti", t);
    }
  }

  /* scala pentatonica: le note dei premi salgono con la serie */
  var PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

  /*
   * Musica che segue il cuore: una nota pizzicata ogni due battiti, sulla scala della cultura del livello
   * (lira greca: scala pentatonica; liuto andaluso: scala con il secondo grado abbassato),
   * sopra un bordone basso e tenue. Quando il battito rallenta, rallenta anche la musica:
   * si sente che ci si sta calmando.
   */
  var musica = { stile: null, prossima: 0, passo: 0, timer: null, bordone: null };
  var SCALE = {
    greca: [293.66, 329.63, 392.0, 440.0, 523.25, 587.33],
    andalusa: [329.63, 349.23, 415.3, 440.0, 493.88, 523.25, 587.33],
    /* la musica dell'antico Egitto non è arrivata fino a noi: questa scala è un'invenzione del gioco */
    egizia: [293.66, 311.13, 392.0, 440.0, 466.16, 587.33],
    /* anche questa è inventata: non imita la musica dei Maya */
    campo: [261.63, 293.66, 349.23, 392.0, 440.0, 523.25]
  };
  var MELODIA = [0, 2, 4, 3, 1, 2, 5, 4, 2, 3, 1, 0];

  function bordone(accendi) {
    var c = contesto();
    if (!c) return;
    if (musica.bordone) {
      var b = musica.bordone; musica.bordone = null;
      b.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.6);
      setTimeout(function () { b.o.forEach(function (o) { try { o.stop(); } catch (e) { /* già fermo */ } }); }, 3000);
    }
    if (!accendi) return;
    var base = SCALE[musica.stile][0] / 2, g = c.createGain(), f = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain();
    f.type = "lowpass"; f.frequency.value = 700;
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.setTargetAtTime(0.05, c.currentTime, 1.5);
    /* il bordone «respira»: il volume sale e scende piano */
    lfo.frequency.value = 0.08; lg.gain.value = 0.018; lfo.connect(lg); lg.connect(g.gain);
    var osc = [base, base * 1.5, base * 2.003].map(function (fr, k) {
      var o = c.createOscillator(); o.type = k === 0 ? "triangle" : "sine"; o.frequency.value = fr;
      var gk = c.createGain(); gk.gain.value = [1, 0.5, 0.3][k]; o.connect(gk); gk.connect(f); o.start(); return o;
    });
    f.connect(g); g.connect(uscita("musica"));
    lfo.start(); osc.push(lfo);
    musica.bordone = { g: g, o: osc };
  }

  function suonaMusica() {
    var c = contesto();
    if (!c || !musica.stile || !musicaAttiva() || document.hidden) {
      if (musica.bordone && (!musicaAttiva() || document.hidden)) bordone(false);
      return;
    }
    if (!musica.bordone && c.state === "running") bordone(true);
    var ora = c.currentTime;
    if (musica.prossima < ora) musica.prossima = ora + 0.05;
    while (musica.prossima < ora + 0.3) {
      var bpm = window.Battito ? Math.max(40, window.Battito.valore()) : 70;
      var sc = SCALE[musica.stile], k = MELODIA[musica.passo % MELODIA.length] % sc.length;
      var f = sc[k] / (musica.passo % 4 === 0 ? 2 : 1);
      if (musica.stile === "greca") {
        pizzico(f, musica.prossima, 0.11, "lira");
      } else {
        pizzico(f, musica.prossima, 0.1, "liuto");
        /* il tamburo a cornice, piano, ogni quattro note */
        if (musica.passo % 4 === 0) colpo(musica.prossima, 0.08, "musica");
      }
      musica.passo++;
      musica.prossima += 120 / bpm;
    }
  }

  /*
   * Ambiente: il mare (rumore filtrato che sale e scende come le onde). Resta basso,
   * si spegne con la musica.
   */
  var amb = { nome: null, nodi: null };
  function ambiente(nome) {
    var c = contesto();
    amb.nome = nome || null;
    if (amb.nodi) {
      var n = amb.nodi; amb.nodi = null;
      if (c) n.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.8);
      setTimeout(function () { try { n.src.stop(); n.lfo.stop(); } catch (e) { /* già fermo */ } }, 4000);
    }
    if (!c || !amb.nome || !musicaAttiva()) return;
    var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), lf = c.createGain();
    src.buffer = rumoreBuffer(c); src.loop = true;
    /* il vento del deserto è lo stesso fruscio, più acuto e più piano */
    f.type = nome === "vento" ? "bandpass" : "lowpass"; f.frequency.value = nome === "vento" ? 900 : 600; f.Q.value = 0.4;
    /* le onde: circa una ogni 7 secondi; il filtro si apre quando l'onda arriva */
    lfo.frequency.value = 0.14;
    lg.gain.value = 0.05; lfo.connect(lg); lg.connect(g.gain);
    lf.gain.value = 350; lfo.connect(lf); lf.connect(f.frequency);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.setTargetAtTime(0.07, c.currentTime, 2);
    src.connect(f); f.connect(g); g.connect(uscita("ambiente"));
    src.start(); lfo.start();
    amb.nodi = { src: src, lfo: lfo, g: g };
  }

  /* quanto si abbassa tutto il resto quando parla la voce */
  var parlanti = 0;
  function abbassa(si) {
    var c = contesto();
    if (!c || !rete) return;
    parlanti = Math.max(0, parlanti + (si ? 1 : -1));
    rete.abbassa.gain.setTargetAtTime(parlanti > 0 ? 0.25 : 1, c.currentTime, parlanti > 0 ? 0.03 : 0.4);
  }

  function T0() { var c = contesto(); return c ? c.currentTime + 0.01 : 0; }

  /*
   * Il telefono può fermare il suono: prima del primo tocco («suspended»), oppure per una telefonata o la sveglia
   * (su iPhone «interrupted»). Si riprende al tocco successivo, dovunque sia. Su iPhone vale quando il dito si alza,
   * non quando si appoggia: per questo si ascoltano anche pointerup, touchend e click.
   */
  function riprendi() {
    if (!ctx || document.hidden || ctx.state === "running" || ctx.state === "closed" || !ctx.resume) return;
    try { var p = ctx.resume(); if (p && p.catch) p.catch(function () { /* al prossimo tocco */ }); } catch (e) { /* al prossimo tocco */ }
  }
  ["pointerup", "touchend", "click", "keydown"].forEach(function (n) { window.addEventListener(n, riprendi, { capture: true, passive: true }); });
  /* il gioco non si vede: silenzio (prima il mare continuava); quando torna, riprende */
  document.addEventListener("visibilitychange", function () {
    if (!ctx || !ctx.suspend) return;
    if (document.hidden) {
      if (window.Voce) window.Voce.zitto();
      try { var p = ctx.suspend(); if (p && p.catch) p.catch(function () { /* niente */ }); } catch (e) { /* niente */ }
    } else riprendi();
  });

  window.Suoni = {
    /* per la voce e per i programmi di prova */
    contesto: contesto,
    uscita: uscita,
    abbassa: abbassa,
    provaContesto: function (c) { ctx = c; rete = costruisciRete(c); rumoreBuf = null; },
    /* per le prove: programma «secondi» di musica dall'inizio (in un OfflineAudioContext il tempo non scorre) */
    provaMusica: function (stile, secondi, conBordone) {
      musica.stile = stile; musica.prossima = 0.05; musica.passo = 0;
      if (conBordone) { musica.bordone = null; bordone(true); musica.bordone = null; }
      var sc = SCALE[stile];
      while (musica.prossima < secondi) {
        var k = MELODIA[musica.passo % MELODIA.length] % sc.length, f = sc[k] / (musica.passo % 4 === 0 ? 2 : 1);
        pizzico(f, musica.prossima, stile === "greca" ? 0.11 : 0.1, stile === "greca" ? "lira" : "liuto");
        if (stile !== "greca" && musica.passo % 4 === 0) colpo(musica.prossima, 0.08, "musica");
        musica.passo++; musica.prossima += 120 / 70;
      }
      musica.stile = null;
    },
    /* quanto è abbassato il resto mentre parla la voce (1 = niente) */
    stato: function () { return { abbassa: rete ? rete.abbassa.gain.value : 1, parlanti: parlanti }; },

    /* stile: "greca", "andalusa" oppure null per spegnere */
    musica: function (stile) {
      var cambia = (stile || null) !== musica.stile;
      musica.stile = stile || null;
      if (cambia && musica.bordone) bordone(false);
      if (musica.stile && !musica.timer) musica.timer = setInterval(suonaMusica, 120);
      if (!musica.stile && musica.timer) { clearInterval(musica.timer); musica.timer = null; }
    },
    /* "mare" oppure null */
    ambiente: ambiente,
    /* da chiamare quando cambia un'impostazione dei suoni */
    aggiorna: function () {
      if (!musicaAttiva()) { bordone(false); ambiente(null); }
      else if (amb.nome && !amb.nodi) ambiente(amb.nome);
    },

    /* premio: una nota che sale con la serie (combo) */
    ding: function (serie) {
      if (!attivo() || !contesto()) return;
      var f = PENTA[Math.min(PENTA.length - 1, serie || 0)], t = T0();
      nota(f, t, 0.3, 0.12, "triangle");
      nota(f * 2, t + 0.03, 0.22, 0.05, "sine");
      nota(f * 3, t + 0.05, 0.12, 0.015, "sine");
    },
    pop: function () {
      if (!attivo() || !contesto()) return;
      nota(300, T0(), 0.09, 0.24, "sine", 900);
    },
    /* salto: un fischio che sale, morbido */
    salto: function () {
      if (!attivo() || !contesto()) return;
      nota(260, T0(), 0.22, 0.15, "triangle", 720);
      nota(520, T0(), 0.16, 0.02, "sine", 1300);
    },
    /* errore morbido: due note che scendono, senza ronzio */
    ops: function () {
      if (!attivo() || !contesto()) return;
      var t = T0();
      nota(330, t, 0.16, 0.1, "triangle", 260);
      nota(247, t + 0.13, 0.24, 0.1, "triangle", 190);
    },
    /* tuono: un boato basso e lungo, con un colpo iniziale */
    tuono: function () {
      if (!attivo() || !contesto()) return;
      rumore(2.6, "lowpass", 1400, 50, 0.85);
      rumore(1.2, "bandpass", 500, 120, 0.25, "effetti", T0() + 0.15);
      colpo(T0(), 0.9);
    },
    /* fuoco che divampa: soffio che si apre e scoppiettii */
    fiammata: function () {
      if (!attivo() || !contesto()) return;
      rumore(1.1, "bandpass", 250, 2200, 0.32);
      rumore(1.4, "lowpass", 300, 120, 0.25);
      scoppiettii(T0() + 0.1, 14, 1.2, 0.18);
    },
    /* folata veloce (sipario, scatti) */
    whoosh: function () {
      if (!attivo() || !contesto()) return;
      rumore(0.45, "bandpass", 300, 2200, 0.6);
    },
    /* razzo dei fuochi: un fischio che sale */
    razzo: function () {
      if (!attivo() || !contesto()) return;
      var f = 700 + Math.random() * 200;
      nota(f, T0(), 0.55, 0.05, "sine", f * 2.4);
      rumore(0.5, "highpass", 2000, 5000, 0.1);
    },
    /* scoppio dei fuochi: un colpo sordo e poi lo scoppiettio */
    scoppio: function () {
      if (!attivo() || !contesto()) return;
      rumore(0.6, "lowpass", 900, 80, 0.3);
      scoppiettii(T0() + 0.12, 18, 0.8, 0.12);
    },
    /* fanfara: arpeggio che sale, con corde pizzicate e un accordo finale */
    fanfara: function (stelle) {
      if (!attivo() || !contesto()) return;
      var t = T0(), note = [523.25, 659.25, 783.99, 1046.5].slice(0, 1 + (stelle || 3));
      note.forEach(function (f, i) {
        pizzico(f, t + i * 0.11, 0.1, "lira", "effetti");
        nota(f / 2, t + i * 0.11, 0.4, 0.025, "sine");
      });
      var fine = t + note.length * 0.11;
      [523.25, 659.25, 783.99].forEach(function (f) { nota(f, fine, 1.1, 0.02, "sine"); });
    },
    /* stella: un tintinnio */
    stella: function (i) {
      if (!attivo() || !contesto()) return;
      var f = [880, 1108.73, 1318.51][Math.min(2, i || 0)], t = T0();
      nota(f, t, 0.6, 0.1, "sine");
      nota(f * 1.5, t + 0.03, 0.45, 0.04, "sine");
      nota(f * 2.76, t + 0.01, 0.2, 0.015, "sine");
    },

    sblocca: function () { contesto(); riprendi(); },
    /* Battito doppio (lub-dub) */
    battito: function (volume) {
      if (!attivo() || !contesto()) return;
      var v = volume === undefined ? 0.5 : volume, t = T0();
      colpo(t, v);
      colpo(t + 0.16, v * 0.6);
    },
    /* Un piccolo suono di scoperta: due corde pizzicate */
    scoperta: function () {
      if (!attivo() || !contesto()) return;
      var t = T0();
      pizzico(523.25, t, 0.13, "lira", "effetti");
      pizzico(783.99, t + 0.12, 0.13, "lira", "effetti");
    },
    /* Una folata di vento: rumore filtrato che sale e scende, con un fischio leggero */
    vento: function () {
      var c = contesto();
      if (!attivo() || !c) return;
      var durata = 2.2, t = c.currentTime;
      var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      src.buffer = rumoreBuffer(c);
      f.type = "bandpass"; f.Q.value = 1.2;
      f.frequency.setValueAtTime(350, t);
      f.frequency.linearRampToValueAtTime(950, t + durata * 0.45);
      f.frequency.linearRampToValueAtTime(280, t + durata);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.3, t + 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
      src.connect(f); f.connect(g); g.connect(uscita("effetti"));
      src.start(t, Math.random() * 0.7, durata + 0.05);
      nota(820, t + 0.3, 1.2, 0.012, "sine", 1150);
    },
    /* Un tonfo leggero (il cocco sulla sabbia) */
    tonfo: function () {
      if (!attivo() || !contesto()) return;
      colpo(T0(), 0.3);
      rumore(0.15, "lowpass", 1200, 200, 0.08);
    }
  };
})();
