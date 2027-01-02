/*
 * Livello 1 — L'isola (storia: Hayy ibn Yaqzan, Andalusia, XII secolo).
 * Filone B della roadmap (B1.1-B1.6) e R1.1-R1.2. Scheda: documentazione/livelli/01-isola-hayy.md
 *
 * Il livello è una sequenza di tappe. In ogni tappa si impara facendo qualcosa:
 *  1 segui      seguire la cerva
 *  2 animali    copiare gli animali (trascinare gli oggetti su Hayy)         B1.1
 *  3 corsa      correre e saltare: cuore, respiro e calore cambiano insieme  B1.2
 *  4 cocchi     afferrare i cocchi al volo: messaggi velocissimi             B1.3, B1.6
 *  5 cerva      ascoltare il cuore della cerva, piantare i fiori             R1.1, B1.4
 *  6 fuoco      portare il fuoco riparandolo dal vento
 *  7 calore     guardare il calore delle cose                                B1.5
 *  8 misura     contare il proprio battito (facoltativo)                     R1.2
 *  9 alba       Absal e il diritto di imparare
 */
(function () {
  "use strict";

  var T = window.TESTI.livello1, D = T.d, OB = T.obiettivi;
  var M = window.Mondo, A = window.Arte;
  var Did = window.Didascalia, Q = window.Quaderno, B = window.Battito, P = window.Pannello;
  var S = window.Spettacolo;
  var SUOLO = 790;
  var LARGHEZZA = 4700;
  var TAPPE = ["segui", "animali", "corsa", "cocchi", "cerva", "fuoco", "calore", "misura", "alba", "fine"];

  var progressi;

  /* ---------- personaggi e oggetti ---------- */

  var hayy = { x: 260, y: SUOLO, verso: 1, passo: 0, posa: "fermo", salto: 0, vy: 0, equip: {}, dest: 260, vel: 340, cuore: 74, respiro: 1.6, calore: 0 };
  var cerva = { x: 520, y: SUOLO, verso: 1, passo: 0, stato: "ferma", dest: 520, vel: 300, visibile: true, alfa: 1 };
  window.Livello1Hayy = hayy;
  window.Livello1Cerva = cerva;
  var absal = { x: 4380, y: SUOLO, verso: -1, passo: 0, posa: "fermo", veste: "#6b4f8a", barba: true, capelli: [150, 140, 130], pelleColore: [196, 150, 112], visibile: false };

  var mondo = {
    animali: { capra: { x: 860, fatto: false }, uccello: { x: 1130, fatto: false }, tartaruga: { x: 1420, fatto: false } },
    ostacoli: [1900, 2160, 2420, 2640].map(function (x) { return { x: x, passato: false }; }),
    palme: [2920, 3110, 3300],
    cocco: null,
    grottaX: 3720,
    grottaLuce: 0,
    canneX: 4180,
    canneFuoco: false,
    bastone: { x: 4040, visibile: false },
    fiori: [],
    tomba: false,
    sasso: { x: 3420 },
    capra2: { x: 3980, visibile: false },
    barca: { x: 5000, visibile: false },
    parola: null,           /* la parola che Absal sta insegnando */
    etichette: [],
    anelli: [],
    oggetto: null,          /* oggetto da trascinare */
    evidenzia: null,        /* parte dell'animale osservata */
    temperature: [],        /* etichette della vista del calore */
    /* semi di luce: si raccolgono passandoci sopra */
    semi: [380, 480, 580, 680, 780, 1000, 1280, 1550, 3500, 3640, 3780, 3920, 4060].map(function (x, i) {
      return { x: x, y: SUOLO - 70 - (i % 3) * 30, preso: false, t: 0 };
    }),
    semiPresi: 0,
    /* il paesaggio risponde al tocco */
    salti: {},              /* chiave -> tempo rimasto del saltello */
    cocchiLiberi: [],       /* cocchi fatti cadere toccando le palme */
    scoperte: {},           /* cose toccate almeno una volta */
    noTocchi: false         /* durante i giochi di precisione il paesaggio non reagisce */
  };

  /* punteggio pieno di ogni tappa: serve per le stelle */
  var MASSIMI = { segui: 130, animali: 170, corsa: 900, cocchi: 1100, cerva: 170, fuoco: 270, calore: 1100, alba: 260 };
  var scenaLivello = null;

  /* ---------- utilità ---------- */

  function attendi(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function salvaTappa(t) { progressi.tappa = t; window.Salvataggio.salvaProgressi(); }

  function pagina(chiave, sostituzioni) {
    var pg = T.pagine[chiave];
    var testo = pg.testo;
    Object.keys(sostituzioni || {}).forEach(function (k) { testo = testo.replace("{" + k + "}", sostituzioni[k]); });
    /* prima la spiegazione a schede (con domanda), poi la carta come premio */
    var sp = T.spiegazioni && T.spiegazioni[chiave];
    var prima = sp ? window.Storia.spiega(sp) : Promise.resolve();
    return prima.then(function () {
      return Q.aggiungi({ id: chiave, titolo: pg.titolo, testo: testo, roadmap: pg.roadmap, icona: pg.icona });
    });
  }

  /* impostazione «più tempo»: i giochi di velocità lasciano più margine (la guida del respiro non cambia) */
  function piuTempo() { try { return !!window.Salvataggio.impostazioni().piuTempo; } catch (e) { return false; } }

  /* Imposta l'attività corrente e risolve quando l'attività chiama fine(). */
  function attivita(def) {
    return new Promise(function (r) {
      def.fine = function (v) { M.attivita(null); r(v); };
      if (!def.nome) def.nome = progressi.tappa || "";
      M.attivita(def);
    });
  }

  function vai(ent, x, vel) {
    return new Promise(function (r) {
      ent.dest = x;
      if (vel) ent.vel = vel;
      ent.arrivo = r;
    });
  }

  function vicino(wx, wy, x, y, raggio) {
    return Math.abs(wx - x) < raggio && Math.abs(wy - y) < raggio * 1.6;
  }

  function etichetta(testo, colore) {
    mondo.etichette.push({ testo: testo, colore: colore || "#ffffff", vita: 2.6, dy: 0 });
  }

  /* ---------- il paesaggio si tocca ---------- */

  function saltello(k, alto) {
    var t = mondo.salti[k] || 0;
    return t > 0 ? -Math.sin((1 - t / 0.7) * Math.PI) * (alto || 60) : 0;
  }

  function scopri(k, x, y) {
    if (window.Spettacolo.scoperta) window.Spettacolo.scoperta(k.replace(/[0-9]+$/, ""));
    if (window.Metriche) window.Metriche.toccato(k.replace(/[0-9]+$/, ""));
    if (mondo.scoperte[k]) return;
    mondo.scoperte[k] = true;
    /* la prima volta, dalle cose nascoste esce un seme di luce: esplorare conviene */
    S.premio(15, x, y - 120, null, { colore: "#ffe27a", scintille: 16, dim: 48 });
    M.coriandoli(x, y - 60, 18);
  }

  function tocca(wx, wy) {
    if (mondo.noTocchi) return;
    var an = mondo.animali, Su = window.Suoni;
    function su(x, y, r, ry) { return Math.abs(wx - x) < r && Math.abs(wy - y) < (ry || r); }
    if (su(an.capra.x, SUOLO - 90, 110)) {
      mondo.salti.capra = 0.7; Su.pop(); M.scritta("BEEE!", an.capra.x, SUOLO - 260, { dim: 54, colore: "#fff", vita: 1 });
      M.emetti("polvere", an.capra.x, SUOLO, 12, { dispersione: 260 }); scopri("capra", an.capra.x, SUOLO - 120); return;
    }
    if (su(an.uccello.x, SUOLO - 140, 100)) {
      mondo.salti.uccello = 0.7; Su.whoosh(); M.scritta("cip cip", an.uccello.x, SUOLO - 320, { dim: 50, colore: "#fff", vita: 1 });
      M.emetti("foglia", an.uccello.x, SUOLO - 150, 14, { dispersione: 380, vy: -200, colori: [[250, 250, 255], [210, 220, 240]] }); scopri("uccello", an.uccello.x, SUOLO - 160); return;
    }
    if (su(an.tartaruga.x, SUOLO - 30, 100, 70)) {
      mondo.salti.tartaruga = 0.7; Su.tonfo(); M.scritta("zzz…", an.tartaruga.x, SUOLO - 160, { dim: 44, colore: "#fff", vita: 1.2 });
      scopri("tartaruga", an.tartaruga.x, SUOLO - 60); return;
    }
    for (var i = 0; i < mondo.palme.length; i++) {
      var px = mondo.palme[i], alt = 470 + i * 30;
      if (Math.abs(wx - px) < 150 && wy < SUOLO - 60 && wy > SUOLO - alt - 120) {
        Su.whoosh();
        M.emetti("foglia", px + 30, SUOLO - alt, 20, { dispersione: 500, vy: 100 });
        if (mondo.cocchiLiberi.length < 4) mondo.cocchiLiberi.push({ x: px + 40, y: SUOLO - alt + 20, vy: 0, vx: (Math.random() - 0.5) * 120, a: 0, t: 0 });
        scopri("palma" + i, px, SUOLO - alt / 2); return;
      }
    }
    if (su(mondo.grottaX, SUOLO - 120, 190, 150)) {
      Su.pop();
      for (var k = 0; k < 3; k++) (function (k) { setTimeout(function () { M.onda(mondo.grottaX, SUOLO - 120, { r: 220 + k * 70, colore: [255, 230, 190], vita: 0.8 }); }, k * 180); })(k);
      M.scritta("Ooo… ooo…", mondo.grottaX, SUOLO - 330, { dim: 46, colore: "#fff", vita: 1.6 });
      scopri("grotta", mondo.grottaX, SUOLO - 200); return;
    }
    if (su(mondo.sasso.x, SUOLO - 30, 90, 60) || su(1150, SUOLO - 80, 120, 70) || su(150, SUOLO - 120, 200, 120)) {
      Su.tonfo(); M.emetti("scintilla", wx, wy, 14, { dispersione: 300 }); M.scritta("TOC!", wx, wy - 120, { dim: 46, colore: "#fff", vita: 0.9 });
      scopri("sasso" + Math.round(wx / 600), wx, wy); return;
    }
    if (su(700, SUOLO - 70, 120, 80) || su(1600, SUOLO - 70, 130, 90) || su(mondo.canneX, SUOLO - 160, 170, 180)) {
      Su.whoosh(); M.emetti("foglia", wx, wy, 18, { dispersione: 420, vy: -160 });
      scopri("cespuglio" + Math.round(wx / 500), wx, wy); return;
    }
    if (cerva.visibile && su(cerva.x, SUOLO - 110, 120, 110)) {
      mondo.salti.cerva = 0.7; Su.battito(0.5);
      M.emetti("stella", cerva.x, SUOLO - 160, 12, { dispersione: 260, colori: [[255, 120, 150]] }); scopri("cerva", cerva.x, SUOLO - 180); return;
    }
    if (su(hayy.x, SUOLO - 110, 70, 120) && !hayy.inCorsa) {
      mondo.salti.hayy = 0.7; Su.salto(); scopri("hayy", hayy.x, SUOLO - 200); return;
    }
    if (wy < 300) {
      /* il cielo: una stella cadente */
      Su.ding(Math.floor(Math.random() * 8));
      M.emetti("stella", wx, wy, 16, { vx: 500, vy: 200, dispersione: 120 });
      M.onda(wx, wy, { r: 90, colore: [255, 250, 210], vita: 0.5 });
      if (window.Metriche) window.Metriche.toccato("cielo");
    }
  }

  /* ---------- aggiornamento continuo ---------- */

  function muovi(ent, dt, corsa) {
    if (ent.dest === undefined) return false;
    var diff = ent.dest - ent.x;
    if (Math.abs(diff) > 3) {
      ent.x += Math.sign(diff) * Math.min(Math.abs(diff), ent.vel * dt);
      ent.verso = Math.sign(diff);
      ent.passo += dt * (ent.vel > 400 ? 13 : 9);
      return true;
    }
    ent.x = ent.dest;
    if (ent.arrivo) { var a = ent.arrivo; ent.arrivo = null; a(); }
    return false;
  }

  function aggiorna(dt, tempo) {
    if (!hayy.inCorsa) {
      var cammina = muovi(hayy, dt);
      if (hayy.posa === "cammina" || hayy.posa === "fermo" || hayy.posa === "corre") hayy.posa = cammina ? (hayy.vel > 400 ? "corre" : "cammina") : "fermo";
    }
    if (cerva.stato !== "sdraiata") {
      var c = muovi(cerva, dt);
      cerva.stato = c ? (cerva.vel > 400 ? "corre" : "cammina") : "ferma";
    }
    if (absal.visibile) muovi(absal, dt);

    mondo.semi.forEach(function (sm) {
      if (sm.preso) { sm.t += dt; return; }
      if (Math.abs(hayy.x - sm.x) < 55) {
        sm.preso = true;
        mondo.semiPresi++;
        M.onda(sm.x, sm.y, { r: 90, colore: [255, 230, 140], vita: 0.5 });
        S.premio(10, sm.x, sm.y - 50, null, { nota: mondo.semiPresi % 10, dim: 44, scintille: 8 });
      }
    });

    Object.keys(mondo.salti).forEach(function (k) { mondo.salti[k] = Math.max(0, mondo.salti[k] - dt); });
    mondo.cocchiLiberi.forEach(function (c) {
      c.t += dt;
      if (c.y < SUOLO - 26 || c.vy < 0) { c.vy += 2200 * dt; c.y += c.vy * dt; c.x += c.vx * dt; c.a += dt * 6; }
      if (c.y >= SUOLO - 26 && c.vy > 0) {
        c.y = SUOLO - 26;
        if (c.vy > 300) { c.vy = -c.vy * 0.4; window.Suoni.tonfo(); M.emetti("polvere", c.x, SUOLO, 8); M.scuoti(4, 0.1); }
        else { c.vy = 0; c.x += c.vx * dt; c.vx *= 0.98; c.a += c.vx * dt * 0.04; }
      }
    });
    mondo.cocchiLiberi = mondo.cocchiLiberi.filter(function (c) { return c.t < 5; });
    mondo.etichette.forEach(function (e) { e.vita -= dt; e.dy += dt * 30; });
    mondo.etichette = mondo.etichette.filter(function (e) { return e.vita > 0; });
    mondo.anelli.forEach(function (a) { a.t += dt; });
    mondo.anelli = mondo.anelli.filter(function (a) { return a.t < 1.6; });
    mondo.temperature.forEach(function (e) { e.t += dt; });
    mondo.fiori.forEach(function (f) { f.s = Math.min(1, f.s + dt * 2); });

    if (mondo.canneFuoco && Math.random() < dt * 14) M.emetti("scintilla", mondo.canneX + (Math.random() - 0.5) * 260, 620, 1, { vy: -80 });
    if (mondo.grottaLuce > 0.5 && Math.random() < dt * 5) M.emetti("scintilla", mondo.grottaX, 740, 1, { vy: -60, dispersione: 30 });

    /* il battito sullo schermo segue quello di Hayy */
    if (B.visibile()) B.vai(Math.round(hayy.cuore));
  }

  /* ---------- disegno della scena ---------- */

  function disegna(ctx, p, tempo, camX, vw) {
    var visibile = function (x, m) { return x > camX - (m || 400) && x < camX + vw + (m || 400); };

    /* rifugio di Hayy */
    if (visibile(150)) A.roccia(ctx, p, 120, SUOLO - 20, 360, 230, 11);

    /* boschetto degli animali */
    if (visibile(1000, 700)) {
      A.cespuglio(ctx, p, 700, SUOLO - 40, 1.1, tempo, 4);
      A.roccia(ctx, p, 1150, SUOLO - 30, 200, 110, 5);
      A.cespuglio(ctx, p, 1600, SUOLO - 40, 1.3, tempo, 3);
    }
    var an = mondo.animali;
    if (visibile(an.capra.x)) A.capra(ctx, p, an.capra.x, SUOLO + 10 + saltello("capra"), -1, tempo);
    if (visibile(an.uccello.x)) A.uccello(ctx, p, an.uccello.x, SUOLO - 130 + saltello("uccello", 140), tempo, mondo.salti.uccello > 0);
    if (visibile(an.tartaruga.x)) A.tartaruga(ctx, p, an.tartaruga.x, SUOLO + 6 + saltello("tartaruga", 16), tempo);


    /* ostacoli della corsa */
    mondo.ostacoli.forEach(function (o, i) {
      if (!visibile(o.x)) return;
      if (i % 2) A.roccia(ctx, p, o.x, SUOLO + 4, 90, 60, 20 + i);
      else tronco(ctx, p, o.x, SUOLO + 4);
    });

    /* palme dei cocchi */
    mondo.palme.forEach(function (x, i) {
      if (visibile(x, 500)) A.palma(ctx, p, x, SUOLO - 10, 470 + i * 30, tempo, 3);
    });

    mondo.cocchiLiberi.forEach(function (c) { if (visibile(c.x)) A.cocco(ctx, p, c.x, c.y, 26); });

    /* grotta, sasso, tomba */
    if (visibile(mondo.grottaX, 600)) A.grotta(ctx, p, mondo.grottaX, SUOLO - 4, mondo.grottaLuce, tempo);
    if (visibile(mondo.sasso.x)) A.roccia(ctx, p, mondo.sasso.x, SUOLO + 6, 110, 64, 33);
    if (mondo.tomba) {
      ctx.fillStyle = A.rgba(A.mescola(p.terra, [60, 50, 40], 0.3));
      ctx.beginPath();
      ctx.ellipse(3420 - 150, SUOLO + 2, 110, 30, 0, Math.PI, 0);
      ctx.fill();
    }

    /* canne e fuoco */
    if (visibile(mondo.canneX, 500)) {
      A.canne(ctx, p, mondo.canneX, SUOLO - 6, tempo, false);
    }

    /* capra che dorme vicino alla grotta */
    if (mondo.capra2.visibile) A.capra(ctx, p, mondo.capra2.x, SUOLO + 10, -1, tempo * 0.2);

    /* barca e Absal */
    if (mondo.barca.visibile) A.barca(ctx, p, mondo.barca.x, 680, tempo);
    if (absal.visibile) A.persona(ctx, p, absal, tempo);

    /* cerva e Hayy */
    if (cerva.visibile) {
      ctx.globalAlpha = cerva.alfa;
      ctx.save(); ctx.translate(0, saltello("cerva", 40));
      A.cerva(ctx, p, cerva, tempo);
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    hayy.strato = "corpo";
    ctx.save(); ctx.translate(0, saltello("hayy", 70));
    A.persona(ctx, p, hayy, tempo);
    ctx.restore();
  }

  function anelloInvito(ctx, x, y, tempo) {
    var f = (tempo * 0.8) % 1;
    ctx.strokeStyle = "rgba(255,245,200," + (0.8 * (1 - f)) + ")";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 50 + f * 40, 0, Math.PI * 2);
    ctx.stroke();
  }

  function pillola(ctx, testo, x, y, colore, alfa) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, alfa);
    ctx.font = "800 30px 'Trebuchet MS', sans-serif";
    var w = ctx.measureText(testo).width + 36;
    ctx.fillStyle = "rgba(20,20,30,0.72)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - w / 2, y - 26, w, 52, 26); else ctx.rect(x - w / 2, y - 26, w, 52);
    ctx.fill();
    ctx.fillStyle = colore;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(testo, x, y + 1);
    ctx.restore();
  }

  function tronco(ctx, p, x, y) {
    A.ombra(ctx, x, y, 70, 0.3);
    var legno = A.mescola([120, 85, 55], p.bordo, 0.15);
    var g = ctx.createLinearGradient(x, y - 50, x, y);
    g.addColorStop(0, A.rgba(A.mescola(legno, p.bordo, 0.3)));
    g.addColorStop(1, A.rgba(A.mescola(legno, [0, 0, 0], 0.4)));
    ctx.fillStyle = g;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x - 60, y - 46, 120, 44, 22); else ctx.rect(x - 60, y - 46, 120, 44);
    ctx.fill();
    ctx.fillStyle = A.rgba(A.mescola(legno, [255, 230, 190], 0.4));
    ctx.beginPath();
    ctx.ellipse(x + 58, y - 24, 10, 21, 0, 0, Math.PI * 2);
    ctx.fill();
  }


  /*
   * Lo strato a COLORI, sopra al mondo a inchiostro: solo ciò che conta.
   * Fuoco, cuore e organi, cose da toccare, fiori, semi di luce, fumetti.
   * soloCaldo: durante la vista del calore si ridisegnano solo le fiamme.
   */
  function disegnaColore(ctx, p, tempo, camX, vw, soloCaldo) {
    var visibile = function (x, m) { return x > camX - (m || 400) && x < camX + vw + (m || 400); };
    var an = mondo.animali;
    if (mondo.grottaLuce > 0.3) A.fiamma(ctx, mondo.grottaX, SUOLO - 20, 0.9, tempo, 1);
    if (visibile(mondo.canneX, 500)) {
      if (mondo.canneFuoco) {
        A.fiamma(ctx, mondo.canneX - 90, SUOLO - 30, 1.8, tempo, 1);
        A.fiamma(ctx, mondo.canneX + 20, SUOLO - 40, 2.2, tempo, 2);
        A.fiamma(ctx, mondo.canneX + 120, SUOLO - 25, 1.6, tempo, 3);
      }
    }
    hayy.strato = "colore";
    A.persona(ctx, p, hayy, tempo);
    hayy.strato = "corpo";
    if (soloCaldo) return;
    disegnaSemi(ctx, tempo, visibile);
    /* anelli che indicano cosa si può toccare */
    if (progressi.tappa === "animali") {
      ["capra", "uccello", "tartaruga"].forEach(function (k) {
        if (an[k].fatto || mondo.oggetto) return;
        var y = k === "uccello" ? SUOLO - 160 : SUOLO - 80;
        anelloInvito(ctx, an[k].x, y, tempo);
      });
    }
    if (mondo.evidenzia) {
      var e = mondo.evidenzia;
      ctx.strokeStyle = "rgba(255,240,180," + (0.6 + Math.sin(tempo * 6) * 0.3) + ")";
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + Math.sin(tempo * 4) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    mondo.fiori.forEach(function (f) { fiore(ctx, f.x, SUOLO - 2, f.s, f.c, tempo); });
    if (mondo.bastone.visibile) {
      capsulaBastone(ctx, mondo.bastone.x, SUOLO + 4);
      anelloInvito(ctx, mondo.bastone.x, SUOLO - 10, tempo);
    }
    mondo.anelli.forEach(function (a) {
      ctx.strokeStyle = "rgba(255,150,150," + (0.7 * (1 - a.t / 1.6)) + ")";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(a.x, a.y, 20 + a.t * 120, 0, Math.PI * 2);
      ctx.stroke();
    });
    if (mondo.parola && absal.visibile) fumetto(ctx, absal.x - 40, SUOLO - 330, mondo.parola, tempo);

    /* cocco che cade */
    if (mondo.cocco && mondo.cocco.stato !== "preso") A.cocco(ctx, p, mondo.cocco.x, mondo.cocco.y, 16);

    /* oggetto da trascinare */
    if (mondo.oggetto) disegnaOggetto(ctx, p, mondo.oggetto, tempo);

    /* etichette sopra Hayy */
    mondo.etichette.forEach(function (e, i) {
      pillola(ctx, e.testo, hayy.x + 90, SUOLO - 280 - i * 46 - e.dy, e.colore, Math.min(1, e.vita));
    });
    mondo.temperature.forEach(function (e) {
      pillola(ctx, e.testo, e.x, e.y - Math.min(30, e.t * 60), e.colore, Math.min(1, e.t * 3));
    });
  }

  /* fumetto con la parola in arabo, la pronuncia e (dopo la risposta) l'italiano */
  function fumetto(ctx, x, y, parola, tempo) {
    var k = Math.min(1, parola.t * 4), w = parola.w;
    var s = k < 1 ? 0.4 + 0.7 * k : 1 + Math.sin(tempo * 3) * 0.02;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = "#fffdf6";
    ctx.strokeStyle = "#3a2a5a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-190, -150, 380, 170, 40); else ctx.rect(-190, -150, 380, 170);
    ctx.moveTo(40, 18); ctx.lineTo(70, 70); ctx.lineTo(90, 18);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#3a2a5a";
    ctx.font = "700 76px 'Geeza Pro', 'Noto Naskh Arabic', 'Arial', sans-serif";
    ctx.fillText(w.ar, 0, -82);
    ctx.font = "italic 600 34px Georgia, serif";
    ctx.fillStyle = "#7a5ab0";
    ctx.fillText(parola.risolta ? "« " + w.tr + " » = " + w.it : "« " + w.tr + " »", 0, -18);
    ctx.restore();
  }

  function disegnaSemi(ctx, tempo, visibile) {
    mondo.semi.forEach(function (sm) {
      if (!visibile(sm.x) || (sm.preso && sm.t > 0.4)) return;
      var y = sm.y + Math.sin(tempo * 3 + sm.x) * 8;
      var k = sm.preso ? 1 + sm.t * 4 : 1, a = sm.preso ? 1 - sm.t / 0.4 : 1;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.globalCompositeOperation = "lighter";
      var g = ctx.createRadialGradient(sm.x, y, 0, sm.x, y, 44 * k);
      g.addColorStop(0, "rgba(255,240,170,0.95)");
      g.addColorStop(0.35, "rgba(255,200,90,0.45)");
      g.addColorStop(1, "rgba(255,180,60,0)");
      ctx.fillStyle = g;
      ctx.fillRect(sm.x - 50 * k, y - 50 * k, 100 * k, 100 * k);
      ctx.strokeStyle = "rgba(255,240,190,0.6)";
      ctx.lineWidth = 2;
      for (var i = 0; i < 4; i++) {
        var an = tempo * 1.5 + i * Math.PI / 2, r1 = 14 * k, r2 = (26 + Math.sin(tempo * 5 + i) * 4) * k;
        ctx.beginPath();
        ctx.moveTo(sm.x + Math.cos(an) * r1, y + Math.sin(an) * r1);
        ctx.lineTo(sm.x + Math.cos(an) * r2, y + Math.sin(an) * r2);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "rgba(255,255,240," + a + ")";
      ctx.beginPath();
      ctx.arc(sm.x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function capsulaBastone(ctx, x, y) {
    ctx.strokeStyle = "#7a5636";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 55, y);
    ctx.lineTo(x + 55, y - 14);
    ctx.stroke();
  }

  function fiore(ctx, x, y, s, colore, tempo) {
    var h = 50 * s, sw = Math.sin(tempo * 1.5 + x) * 3;
    ctx.strokeStyle = "#4f7d48";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sw, y - h * 0.5, x + sw, y - h);
    ctx.stroke();
    ctx.fillStyle = colore;
    for (var i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(x + sw + Math.cos(i * 1.05) * 9 * s, y - h + Math.sin(i * 1.05) * 9 * s, 7 * s, 4 * s, i * 1.05, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffe08a";
    ctx.beginPath();
    ctx.arc(x + sw, y - h, 4 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  function disegnaOggetto(ctx, p, o, tempo) {
    var x = o.x, y = o.y + (o.trascinato ? 0 : Math.sin(tempo * 3) * 5);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var g = ctx.createRadialGradient(x, y, 0, x, y, 70);
    g.addColorStop(0, "rgba(255,240,180,0.45)");
    g.addColorStop(1, "rgba(255,240,180,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - 70, y - 70, 140, 140);
    ctx.restore();
    if (o.tipo === "bastone") {
      ctx.strokeStyle = "#8a6440";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 30, y + 40);
      ctx.lineTo(x + 26, y - 44);
      ctx.stroke();
      ctx.fillStyle = "#d8c7a0";
      ctx.beginPath();
      ctx.moveTo(x + 22, y - 40);
      ctx.lineTo(x + 36, y - 62);
      ctx.lineTo(x + 32, y - 36);
      ctx.fill();
    } else if (o.tipo === "foglie") {
      for (var i = 0; i < 5; i++) {
        ctx.fillStyle = A.rgba(A.mescola([70, 130, 70], [140, 190, 90], i / 5));
        ctx.beginPath();
        ctx.ellipse(x - 20 + i * 10, y - 10 + (i % 2) * 14, 24, 11, 0.5 + i * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      var gs = ctx.createLinearGradient(x - 20, y - 40, x + 20, y + 40);
      gs.addColorStop(0, "#b48a58");
      gs.addColorStop(1, "#5d3f26");
      ctx.fillStyle = gs;
      ctx.beginPath();
      ctx.ellipse(x, y, 26, 42, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* luci della notte */
  function luci() {
    var l = [];
    if (mondo.canneFuoco) l.push({ x: mondo.canneX, y: SUOLO - 120, r: 700, colore: [255, 150, 60] });
    if (mondo.grottaLuce > 0) l.push({ x: mondo.grottaX, y: SUOLO - 100, r: 620 * mondo.grottaLuce, colore: [255, 160, 70] });
    if (hayy.equip.fuoco) l.push({ x: hayy.x + 40 * hayy.verso, y: SUOLO - 260, r: 120 + 260 * (hayy.fuocoForza || 0), colore: [255, 170, 80] });
    l.push({ x: hayy.x, y: SUOLO - 120, r: 170, forza: 0.5 });
    return l;
  }

  /* corpi caldi e freddi, per la vista del calore */
  function calore() {
    var c = [
      { x: mondo.sasso.x, y: SUOLO - 30, r: 90, temp: 18 },
      { x: hayy.x, y: SUOLO - 130, r: 130, temp: 37 }
    ];
    if (mondo.capra2.visibile) c.push({ x: mondo.capra2.x, y: SUOLO - 90, r: 130, temp: 39 });
    if (mondo.grottaLuce > 0) c.push({ x: mondo.grottaX, y: SUOLO - 60, r: 160, temp: 300 });
    if (mondo.canneFuoco) c.push({ x: mondo.canneX, y: SUOLO - 80, r: 260, temp: 300 });
    return c;
  }

  /* ================= PROVE PLATFORM ================= */

  /*
   * Una prova "platform": si cambia scena, si gioca (si può perdere), poi il risultato.
   * I tre pezzi di carta aprono la carta d'oro: un premio vero, che si può anche mancare.
   */
  function prova(nome, oro, xDopo, comeEra) {
    var mp = window.Salvataggio.modoProva();
    if (mp && mp.salta) { if (xDopo) hayy.x = xDopo; return Promise.resolve(); }
    var def = window.AVVENTURE1[nome], TA = window.TESTI.avventura;
    def.nome = nome;
    /* chi riprova torna a com'era prima del primo tentativo: durante la prova la gazzella corre lontano */
    var prima = comeEra || { x: xDopo || hayy.x, cx: cerva.x, cv: cerva.visibile, ora: M.oraAttuale() };
    Did.obiettivo(null);
    return S.sipario(null, TA.nomi[nome], function () {
      M.caricaScena(window.Avventura.scena(def));
      if (def.ora !== undefined) M.ora(def.ora);
      hayy.x = def.inizio; hayy.inCorsa = true;
      M.camera.segui = hayy;
      M.camera.x = 0;
    }).then(function () {
      /* le istruzioni prima di partire: si va avanti con un tocco */
      return Did.mostra(TA.intro[nome]);
    }).then(function () {
      var gioco = window.Avventura.gioca(def);
      /* i comandi lampeggiano: si capisce subito che cosa toccare */
      ["cmd-dx", "cmd-salta"].concat(def.bastone === false ? [] : ["cmd-colpo"]).forEach(function (id) {
        var b = document.getElementById(id);
        b.classList.add("invito");
        setTimeout(function () { b.classList.remove("invito"); }, 3500);
      });
      return gioco;
    }).then(function (ris) {
      return risultato(ris, oro);
    }).then(function (scelta) {
      if (scelta === "riprova") return prova(nome, oro, xDopo, prima);
      return S.sipario(null, null, function () {
        M.caricaScena(scenaLivello);
        M.ora(prima.ora);
        hayy.inCorsa = false; hayy.x = hayy.dest = prima.x; hayy.y = SUOLO; hayy.salto = 0; hayy.posa = "fermo"; hayy.verso = 1;
        cerva.x = cerva.dest = prima.cx; cerva.visibile = prima.cv; cerva.stato = "ferma";
        M.camera.segui = hayy;
        M.camera.x = Math.max(0, hayy.x - M.vista() * 0.38);
      });
    });
  }

  function risultato(r, oro) {
    var TA = window.TESTI.avventura, I = window.Icone, F = window.Storia.formatta;
    var box = document.getElementById("avv-risultato");
    var tutti = r.frammenti >= r.totFrammenti;
    var framm = "";
    for (var i = 0; i < r.totFrammenti; i++) framm += '<span class="' + (i < r.frammenti ? "" : "manca") + '">' + I.svg("stella") + "</span>";
    box.innerHTML = '<p class="ris-titolo">' + TA.risultato + "</p>" +
      '<div class="ris-righe">' +
      '<div class="ris-voce" style="animation-delay:.2s"><div class="ris-framm">' + framm + "</div><small>" + r.frammenti + "/" + r.totFrammenti + " " + TA.pezzi + "</small></div>" +
      '<div class="ris-voce" style="animation-delay:.6s">' + I.svg("sole") + "<span>" + r.semi + (r.totSemi ? "<em>/" + r.totSemi + "</em>" : "") + "</span><small>" + TA.semi + "</small></div>" +
      '<div class="ris-voce" style="animation-delay:1s">' + I.svg("cuore") + "<span>" + (r.cadute + r.colpiti) + "</span><small>" + TA.cadute + "</small></div>" +
      (r.tempo ? '<div class="ris-voce' + (r.nuovoRecord ? " record" : "") + '" style="animation-delay:1.4s">' + I.svg("orologio") + "<span>" + r.tempo.toFixed(1).replace(".", ",") + "<em> s</em></span><small>" +
        (r.nuovoRecord ? TA.nuovoRecord : r.record !== null && r.record !== undefined ? TA.record.replace("{t}", r.record.toFixed(1).replace(".", ",")) : TA.tempo) + "</small></div>" : "") +
      "</div>" +
      '<p class="ris-nota">' + F(tutti ? TA.tuttiPezzi : TA.mancano) + "</p>" +
      '<div class="ris-azioni"></div>';
    box.classList.remove("nascosto");
    window.Suoni.fanfara(tutti ? 3 : 1);
    if (r.nuovoRecord) setTimeout(function () { M.fuochi(4, {}); window.Suoni.scoperta(); }, 1500);
    var az = box.querySelector(".ris-azioni");
    return new Promise(function (fatto) {
      function bottone(testo, classe, valore) {
        var b = document.createElement("button");
        b.className = "bottone " + classe;
        b.textContent = testo;
        b.addEventListener("click", function () {
          window.Suoni.pop();
          box.classList.add("nascosto");
          if (valore === "avanti" && tutti && oro && !Q.ha(oro)) {
            var pg = T.pagine[oro];
            Q.aggiungi({ id: oro, titolo: pg.titolo, testo: pg.testo, roadmap: pg.roadmap, icona: pg.icona, oro: true }).then(function () { fatto(valore); });
          } else fatto(valore);
        });
        az.appendChild(b);
        return b;
      }
      setTimeout(function () {
        if (!tutti) bottone(TA.riprovaPezzi, "secondario", "riprova");
        bottone(TA.avanti, "principale", "avanti").focus();
      }, 1300);
    });
  }

  /* ================= TAPPE ================= */

  /* 1 — seguire la cerva */
  function tappaSegui() {
    salvaTappa("segui");
    M.ora(0.15);
    M.ora(1, 14);
    M.camera.segui = hayy;
    return Did.mostra(D.inizio).then(function () {
      vai(cerva, 900, 220);
      Did.obiettivo(OB.segui);
      /*
       * Le orme della gazzella compaiono una alla volta sulla sabbia e svaniscono:
       * bisogna toccarle prima che spariscano. Ogni orma toccata, Hayy fa un passo.
       */
      var TOT = 5, fatte = 0, orma = null, svanite = 0;
      var x0 = hayy.x, passo = (700 - x0) / TOT;
      function nuova() {
        var vita = (3.4 - fatte * 0.3) * (piuTempo() ? 1.6 : 1);
        /* chi ne ha già perse alcune ha più tempo anche per le prossime */
        vita = Math.max(vita, Math.min(10, svanite * 1.6));
        orma = { x: x0 + passo * (fatte + 1) + (Math.random() - 0.5) * 40, y: SUOLO + 5 + Math.random() * 35, t: 0, vita: vita, verso: fatte % 2 };
        mondo.orma = orma;
      }
      nuova();
      return attivita({
        gesto: "orme",
        giu: function (wx, wy) {
          if (!orma || orma.presa) return;
          if (vicino(wx, wy, orma.x, orma.y, 95)) {
            orma.presa = true;
            fatte++;
            hayy.dest = orma.x; hayy.vel = 300;
            M.onda(orma.x, orma.y, { r: 150, colore: [255, 220, 120], vita: 0.5, spessore: 12 });
            M.emetti("stella", orma.x, orma.y, 10, { dispersione: 220 });
            S.premio(20, orma.x, orma.y - 150, null, { colore: "#ffe08a", nota: fatte + 2, dim: 48 });
            var self = this;
            setTimeout(function () { if (fatte >= TOT) { mondo.orma = null; self.fine(); } else nuova(); }, 420);
          } else {
            M.scritta(D.orme, wx, wy - 90, { colore: "#ffe9a8", dim: 40, vita: 0.9 });
          }
        },
        aggiorna: function (dt) {
          if (!orma || orma.presa) return;
          orma.t += dt;
          if (orma.t > orma.vita) {
            /* svanita: ne torna una nello stesso punto, un po' più lenta */
            M.scritta(D.svanita, orma.x, orma.y - 120, { colore: "#ffffff", dim: 44, vita: 1 });
            svanite++;
            orma.t = 0; orma.vita = Math.max(Math.min(piuTempo() ? 5.8 : 3.6, orma.vita + 0.4), Math.min(10, svanite * 1.6));
          }
        },
        guida: function () { return orma && !orma.presa ? { x: orma.x, y: orma.y } : null; },
        disegnaColore: function (ctx) {
          if (!orma) return;
          var f = orma.presa ? 1 : Math.max(0, 1 - orma.t / orma.vita);
          var a = orma.presa ? 0.35 : 0.35 + 0.65 * f;
          /* l'orma: due mezze gocce, come uno zoccolo diviso */
          ctx.save();
          ctx.translate(orma.x, orma.y);
          ctx.rotate(orma.verso ? 0.15 : -0.15);
          ctx.scale(1.7, 1.7);
          ctx.fillStyle = "rgba(255,214,90," + (0.28 * a) + ")";
          ctx.beginPath(); ctx.ellipse(0, 0, 70, 40, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(92,58,30," + a + ")";
          [-1, 1].forEach(function (lato) {
            ctx.beginPath();
            ctx.moveTo(lato * 6, -28);
            ctx.quadraticCurveTo(lato * 26, -18, lato * 22, 10);
            ctx.quadraticCurveTo(lato * 16, 28, lato * 6, 22);
            ctx.closePath();
            ctx.fill();
          });
          /* il tempo che resta: un anello che si accorcia */
          if (!orma.presa) {
            ctx.strokeStyle = "rgba(255,214,90," + a + ")";
            ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(0, 0, 58, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke();
          }
          ctx.restore();
        }
      });
    });
  }

  /* 2 — copiare gli animali */
  function tappaAnimali() {
    salvaTappa("animali");
    M.ora(1);
    M.camera.segui = hayy;
    Did.obiettivo(null);
    var dati = {
      capra: { testo: D.capra, fatto: D.capraFatto, tipo: "bastone", equip: "bastone", parte: [0, -190, 60] },
      uccello: { testo: D.uccello, fatto: D.uccelloFatto, tipo: "foglie", equip: "mantello", parte: [-20, -160, 70] },
      tartaruga: { testo: D.tartaruga, fatto: D.tartarugaFatto, tipo: "corteccia", equip: "scudo", parte: [0, -40, 75] }
    };
    vai(cerva, 1700, 200);
    return Did.mostra(D.copia).then(function () {
      Did.obiettivo(OB.animali);
      return attivita({
        occupato: false,
        guida: function () {
          if (this.occupato) return null;
          var o = mondo.oggetto;
          if (o) return { x: o.x, y: o.y, gesto: "trascina", a: { x: hayy.x, y: SUOLO - 150 } };
          var k = Object.keys(dati).filter(function (q) { return !mondo.animali[q].fatto; })
            .sort(function (p1, p2) { return Math.abs(mondo.animali[p1].x - hayy.x) - Math.abs(mondo.animali[p2].x - hayy.x); })[0];
          return k ? { x: mondo.animali[k].x, y: SUOLO - 90 } : null;
        },
        giu: function (wx, wy) {
          var self = this;
          var o = mondo.oggetto;
          if (o && vicino(wx, wy, o.x, o.y, 90)) { o.trascinato = true; o.dx = o.x - wx; o.dy = o.y - wy; return; }
          if (self.occupato || o) return;
          var scelto = null;
          Object.keys(dati).forEach(function (k) {
            var a = mondo.animali[k];
            if (!a.fatto && Math.abs(wx - a.x) < 120 && wy > 500) scelto = k;
          });
          if (scelto) { osserva(self, scelto); return; }
          hayy.dest = Math.max(100, Math.min(1650, wx));
        },
        muovi: function (wx, wy) {
          var o = mondo.oggetto;
          if (o && o.trascinato) { o.x = wx + o.dx; o.y = wy + o.dy; }
        },
        su: function () {
          var self = this, o = mondo.oggetto;
          if (!o || !o.trascinato) return;
          o.trascinato = false;
          if (Math.abs(o.x - hayy.x) < 110 && o.y > SUOLO - 300 && o.y < SUOLO + 20) {
            var d = dati[o.animale];
            hayy.equip[d.equip] = true;
            S.oggetto(d.equip === "mantello" ? "foglia" : d.equip, true);
            mondo.animali[o.animale].fatto = true;
            mondo.oggetto = null;
            M.emetti("stella", hayy.x, SUOLO - 150, 30, { dispersione: 420, spazio: 80 });
            M.onda(hayy.x, SUOLO - 150, { r: 260, colore: [255, 230, 150], vita: 0.7, spessore: 16 });
            M.zoom(1.22, 0.7, { x: hayy.x, y: SUOLO - 150 });
            M.coriandoli(hayy.x, SUOLO - 260, 40);
            M.scuoti(8, 0.2);
            S.premio(50, hayy.x, SUOLO - 330, D.super);
            Did.obiettivo(OB.animali);
            Did.mostra(d.fatto, { tocca: false, durata: 2.2 });
            var tutti = Object.keys(dati).every(function (k) { return mondo.animali[k].fatto; });
            if (tutti) {
              progressi.equip = hayy.equip;
              setTimeout(function () { self.fine(); }, 1800);
            }
          } else {
            o.x = o.casaX; o.y = o.casaY;
          }
        }
      });
    }).then(function () {
      Did.obiettivo(null);
      return pagina("parti");
    });

    function osserva(self, k) {
      self.occupato = true;
      var a = mondo.animali[k], d = dati[k];
      var lato = hayy.x < a.x ? -1 : 1;
      vai(hayy, a.x + lato * 170, 340).then(function () {
        hayy.verso = -lato;
        mondo.evidenzia = { x: a.x + d.parte[0], y: SUOLO + d.parte[1], r: d.parte[2] };
        M.zoom(1.3, 2.2, { x: a.x, y: SUOLO + d.parte[1] });
        window.Suoni.pop();
        return Did.mostra(d.testo);
      }).then(function () {
        mondo.evidenzia = null;
        var ox = hayy.x + lato * 110;
        mondo.oggetto = { tipo: d.tipo, animale: k, x: ox, y: SUOLO - 60, casaX: ox, casaY: SUOLO - 60 };
        Did.obiettivo(OB.trascina.replace("{cosa}", { bastone: D.ilBastone, foglie: D.leFoglie, corteccia: D.laCorteccia }[d.tipo] || ""));
        self.occupato = false;
      });
    }
  }

  /* 3 — la corsa */
  function tappaCorsa() {
    salvaTappa("corsa");
    M.ora(1);
    hayy.equip = progressi.equip || { bastone: true, mantello: true, scudo: true };
    Did.obiettivo(null);
    return vai(hayy, 1680, 340).then(function () {
      cerva.x = Math.max(cerva.x, 1800);
      cerva.dest = cerva.x;
      return S.indovina(D.indovinaCorsa, [{ icona: "▲", testo: D.accelera }, { icona: "▼", testo: D.rallenta }], 0);
    }).then(function () {
      cerva.x = 2860;
      return prova("bosco", "oroBosco", 2720);
    }).then(function () {
      B.mostra();
      hayy.raggiX = true;
      hayy.cuore = 150; hayy.respiro = 6.6; hayy.calore = 1;
      M.camera.x = Math.max(0, hayy.x - M.vista() * 0.38);
      Did.obiettivo(null);
      cerva.vel = 220;
      M.zoom(1.25, 1.2, { x: 2720, y: SUOLO - 150 });
      return Did.mostra(D.corsaFine);
    }).then(function () {
      hayy.posa = "siede";
      return Did.mostra(D.riposo);
    }).then(function () {
      return attivita({
        aggiorna: function (dt) {
          hayy.cuore += (74 - hayy.cuore) * dt * 0.7;
          hayy.respiro += (1.6 - hayy.respiro) * dt * 0.7;
          hayy.calore += (0 - hayy.calore) * dt * 0.7;
          if (hayy.cuore < 78) this.fine();
        }
      });
    }).then(function () {
      hayy.raggiX = false;
      hayy.posa = "fermo";
      return pagina("insieme");
    });
  }

  /* 4 — i cocchi */
  function tappaCocchi() {
    salvaTappa("cocchi");
    M.ora(1);
    B.mostra();
    hayy.equip = progressi.equip || hayy.equip;
    return prova("scogliera", "oroScogliera", 2900).then(function () {
      return vai(hayy, 3110, 300);
    }).then(function () {
      hayy.verso = 1;
      /* prima di misurare in millesimi, si vede che cos'è un millesimo */
      return window.Storia.spiega({ titolo: "", schede: [{ parola: "millesimo" }] });
    }).then(function () {
      return Did.mostra(D.cocchi);
    }).then(function () {
      Did.obiettivo(OB.cocchi);
      mondo.noTocchi = true;
      var tempi = [], stato = "attesa", timer = 0, cocco = null, risultati = null, persi = 0, presti = 0;
      function nuovo() {
        stato = "attesa";
        timer = 1.2 + Math.random() * 2;
        mondo.cocco = null;
      }
      nuovo();
      return attivita({
        guida: function () { return stato === "cade" && cocco ? { x: cocco.x, y: cocco.y, etichetta: D.oraTocca } : null; },
        giu: function () {
          if (risultati) { if (risultati.t > 1) this.fine(tempi); return; }
          if (stato === "attesa") {
            M.scritta(D.presto, hayy.x, SUOLO - 380, { colore: "#ff8a8a", dim: 66 });
            window.Suoni.ops();
            M.scuoti(6, 0.2);
            /* chi tocca sempre in anticipo non aspetta all'infinito: dopo tre volte il cocco cade lo stesso */
            if (++presti <= 3) nuovo();
            return;
          }
          if (stato === "cade") {
            var ms = Math.round(performance.now() - cocco.t0);
            /* se intanto il gioco è rimasto nascosto, conta solo il tempo in cui il cocco si vedeva */
            if (ms > cocco.eta * 1000 + 400) ms = Math.round(cocco.eta * 1000);
            tempi.push(ms);
            stato = "preso";
            cocco.stato = "preso";
            M.emetti("stella", cocco.x, cocco.y, 24, { dispersione: 360 });
            M.onda(cocco.x, cocco.y, { r: 180, colore: [255, 240, 160], vita: 0.5, spessore: 14 });
            /* giudizi pensati per i ragazzi: fino a 600 ms è normale (gli adulti stanno intorno a 250-300) */
            var voto = ms < 300 ? [100, D.fulmine2, "#9cf0ff"] : ms < 400 ? [80, D.ottimo, "#ffd27a"] : ms < 600 ? [50, D.bene, "#ffe9a8"] : [20, D.lento, "#ffffff"];
            if (ms < 300) { M.lampo([255, 250, 200], 0.5); M.scuoti(12, 0.25); M.rallenta(0.3, 0.35); }
            S.premio(voto[0], cocco.x, cocco.y - 120, voto[1], { colore: voto[2], nota: tempi.length * 2 });
            M.scritta(ms + " ms", cocco.x, cocco.y + 10, { colore: "#ffffff", dim: 42, vita: 1.6, sale: 20 });
            if (tempi.length >= 3) { risultati = { t: 0 }; Did.obiettivo(null); }
            else setTimeout(nuovo, 900);
          }
        },
        aggiorna: function (dt) {
          if (risultati) { risultati.t += dt; if (risultati.t > 3.5) this.fine(tempi); return; }
          if (stato === "attesa") {
            timer -= dt;
            if (timer <= 0) {
              var px = mondo.palme[Math.floor(Math.random() * 3)];
              var alt = 470 + mondo.palme.indexOf(px) * 30;
              cocco = { x: px + 40, y: SUOLO - 10 - alt + 26, vy: 0, t0: performance.now(), eta: 0, stato: "cade" };
              mondo.cocco = cocco;
              stato = "cade";
            }
          } else if (stato === "cade") {
            cocco.eta += dt;
            /* a ogni cocco mancato il prossimo cade più piano: prima o poi ci riescono tutti */
            cocco.vy += Math.max(20, (piuTempo() ? 850 : 1500) * Math.pow(0.6, Math.max(0, persi - 1))) * dt;
            cocco.y += cocco.vy * dt;
            if (cocco.y >= SUOLO - 6) {
              cocco.y = SUOLO - 6;
              stato = "terra"; persi++;
              window.Suoni.tonfo();
              M.emetti("polvere", cocco.x, SUOLO, 10);
              M.scuoti(7, 0.2);
              M.scritta(D.riprova, cocco.x, SUOLO - 200, { colore: "#ffffff", dim: 54 });
              setTimeout(nuovo, 1000);
            }
          }
        },
        disegnaSchermo: function (ctx, vw, h) {
          if (!risultati) return;
          var a = Math.min(1, risultati.t * 2);
          var max = Math.max.apply(null, tempi.concat([400]));
          var bw = 90, gap = 40, tot = tempi.length * bw + (tempi.length - 1) * gap;
          var x0 = vw / 2 - tot / 2, base = 470;
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = "rgba(20,20,30,0.6)";
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(x0 - 50, 110, tot + 100, 420, 30); else ctx.rect(x0 - 50, 110, tot + 100, 420);
          ctx.fill();
          tempi.forEach(function (t, i) {
            var hh = 300 * (t / max) * Math.min(1, risultati.t * 1.5);
            var x = x0 + i * (bw + gap);
            var g = ctx.createLinearGradient(0, base - hh, 0, base);
            g.addColorStop(0, "#ffe08a");
            g.addColorStop(1, "#f08a4b");
            ctx.fillStyle = g;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(x, base - hh, bw, hh, 14); else ctx.rect(x, base - hh, bw, hh);
            ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.font = "800 30px 'Trebuchet MS', sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(t + " ms", x + bw / 2, base - hh - 16);
          });
          ctx.restore();
        }
      });
    }).then(function (tempi) {
      mondo.noTocchi = false;
      mondo.cocco = null;
      progressi.riflessi = tempi;
      var media = Math.round(tempi.reduce(function (a, b) { return a + b; }, 0) / tempi.length);
      return Did.mostra(D.cocchiRisultato.replace("{media}", media));
    }).then(function () {
      /* la media si spiega più avanti, prima di misurare il battito: qui i concetti nuovi sono già tanti */
      return pagina("veloci");
    });
  }

  /* 5 — il cuore della cerva */
  function tappaCerva() {
    salvaTappa("cerva");
    B.mostra();
    hayy.equip = progressi.equip || hayy.equip;
    M.ora(2, 6);
    cerva.visibile = true;
    cerva.alfa = 1;
    cerva.x = Math.max(cerva.x, 3200);
    vai(cerva, 3420, 140);
    return vai(hayy, 3240, 180).then(function () {
      return attendi(400);
    }).then(function () {
      cerva.stato = "sdraiata";
      cerva.verso = -1;
      hayy.verso = 1;
      return Did.mostra(D.sera);
    }).then(function () {
      hayy.posa = "inginocchiato";
      Did.obiettivo(OB.ascolta);
      var intervalli = [0.9, 1.0, 1.15, 1.3, 1.5, 1.8, 2.2, 2.7], battito = 0, attesaBattito = 0.3, tiene = false, detto = false;
      return attivita({
        guida: { x: cerva.x - 20, y: SUOLO - 40, gesto: "tieni" },
        giu: function (wx, wy) { if (vicino(wx, wy, cerva.x, SUOLO - 40, 160)) tiene = true; },
        su: function () { tiene = false; },
        aggiorna: function (dt) {
          if (!tiene) return;
          attesaBattito -= dt;
          if (attesaBattito <= 0) {
            window.Suoni.battito(0.5 - battito * 0.05);
            mondo.anelli.push({ x: cerva.x - 20, y: SUOLO - 40, t: 0 });
            if (navigator.vibrate && window.Salvataggio.impostazioni().vibrazione) { try { navigator.vibrate(30); } catch (e) { /* niente */ } }
            battito++;
            if (battito === 3 && !detto) { detto = true; Did.mostra(D.cuoreCerva, { tocca: false, durata: 3.2 }); }
            if (battito >= intervalli.length) { S.premio(60, cerva.x, SUOLO - 260, null, { colore: "#ffb3c1" }); this.fine(); return; }
            attesaBattito = intervalli[battito];
          }
        }
      });
    }).then(function () {
      Did.obiettivo(null);
      return attendi(1600);
    }).then(function () {
      return Did.mostra(D.fermo);
    }).then(function () {
      for (var i = 0; i < 14; i++) M.emetti("lucciola", cerva.x + (Math.random() - 0.5) * 500, SUOLO - 150 - Math.random() * 200, 1, { spazio: 10 });
      Did.obiettivo(OB.fiori);
      var colori = ["#f39ab2", "#f6d36b", "#b9a2f0"];
      return attivita({
        guida: function () { return { x: cerva.x - 200 + mondo.fiori.length * 110, y: SUOLO - 40 }; },
        giu: function (wx) {
          var x = Math.max(cerva.x - 220, Math.min(cerva.x + 160, wx));
          mondo.fiori.push({ x: x, s: 0, c: colori[mondo.fiori.length % 3] });
          M.emetti("foglia", x, SUOLO - 40, 8, { dispersione: 200 });
          M.onda(x, SUOLO - 40, { r: 110, colore: [255, 200, 220], vita: 0.6 });
          S.premio(20, x, SUOLO - 180, null, { colore: "#ffc2d6", nota: mondo.fiori.length + 2, dim: 46 });
          if (mondo.fiori.length >= 3) this.fine();
        }
      });
    }).then(function () {
      Did.obiettivo(null);
      /* la cerva sfuma lentamente */
      return attivita({
        aggiorna: function (dt) {
          cerva.alfa = Math.max(0, cerva.alfa - dt * 0.4);
          if (cerva.alfa <= 0) { cerva.visibile = false; mondo.tomba = true; this.fine(); }
        }
      });
    }).then(function () {
      progressi.fiori = mondo.fiori.map(function (f) { return f.x; });
      return Did.mostra(D.fiori);
    }).then(function () {
      hayy.posa = "fermo";
      hayy.raggiX = true;
      hayy.cuore = 104;
      return S.indovina(D.indovinaCuore, [{ icona: "⚡", testo: D.subito }, { icona: "〰", testo: D.piano }], 1);
    }).then(function () {
      return Did.mostra(D.tuoCuore);
    }).then(function () {
      return attivita({
        aggiorna: function (dt) {
          hayy.cuore += (74 - hayy.cuore) * dt * 0.35;
          if (hayy.cuore < 78) this.fine();
        }
      });
    }).then(function () {
      hayy.raggiX = false;
      return pagina("cuore");
    }).then(function () {
      return pagina("lenti");
    });
  }

  /* 6 — il fuoco */
  function tappaFuoco() {
    salvaTappa("fuoco");
    B.mostra();
    hayy.equip = progressi.equip || hayy.equip;
    hayy.equip.bastone = false;
    ripristinaFiori();
    M.ora(3, 5);
    return attendi(1200).then(function () {
      /*
       * Come nel libro di Ibn Tufayl: il vento sfrega tra loro le canne secche
       * finché fanno fumo, poi scintille, poi prendono fuoco.
       */
      window.Suoni.vento();
      M.zoom(1.08, 1.4, { x: mondo.canneX, y: SUOLO - 200 });  /* breve: uno zoom lungo pesa sui telefoni lenti */
      M.emetti("foglia", mondo.canneX - 500, SUOLO - 260, 30, { vx: 420, dispersione: 160, colori: [[214, 196, 140]] });
      return attendi(900);
    }).then(function () {
      M.emetti("fumo", mondo.canneX, SUOLO - 180, 14, { vy: -60, dispersione: 120 });
      return attendi(900);
    }).then(function () {
      M.emetti("scintilla", mondo.canneX, SUOLO - 200, 24, { dispersione: 260 });
      return attendi(600);
    }).then(function () {
      window.Suoni.fiammata();
      mondo.canneFuoco = true;
      M.scuoti(8, 0.3);
      M.emetti("scintilla", mondo.canneX, SUOLO - 200, 60, { dispersione: 500 });
      M.emetti("brace", mondo.canneX, SUOLO - 260, 30, { vy: -500, dispersione: 500 });
      return Did.mostra(D.fulmine);
    }).then(accendi);

    var spenti = 0;
    function accendi() {
      mondo.bastone.visibile = true;
      hayy.equip.fuoco = false;
      return vai(hayy, 3900, 260).then(function () {
        hayy.verso = 1;
        Did.obiettivo(OB.accendi);
        return attivita({
          guida: { x: mondo.bastone.x, y: SUOLO - 20 },
          giu: function (wx, wy) {
            if (vicino(wx, wy, mondo.bastone.x, SUOLO - 20, 120)) this.fine();
          }
        });
      }).then(function () {
        Did.obiettivo(null);
        mondo.bastone.visibile = false;
        return vai(hayy, 4010, 200);
      }).then(function () {
        hayy.equip.fuoco = true;
        hayy.fuocoForza = 1;
        M.emetti("scintilla", hayy.x + 60, SUOLO - 260, 40, { dispersione: 320 });
        M.onda(hayy.x + 40, SUOLO - 270, { r: 220, colore: [255, 170, 80], vita: 0.6, spessore: 14 });
        window.Suoni.fiammata();
        S.premio(50, hayy.x, SUOLO - 380, D.fuocoPreso, { colore: "#ffb36a" });
        return Did.mostra(D.acceso);
      }).then(porta);
    }

    function porta() {
      Did.obiettivo(OB.ripara);
      var vento = { prossimo: 1.5, avviso: 0, soffia: 0 }, tiene = false;
      hayy.dest = hayy.x;
      return attivita({
        guida: function () {
          return vento.avviso > 0 || vento.soffia > 0 ? { x: hayy.x + 40, y: SUOLO - 260, gesto: "tieni", etichetta: D.ripara } : null;
        },
        giu: function () { tiene = true; hayy.ripara = true; },
        su: function () { tiene = false; hayy.ripara = false; },
        aggiorna: function (dt) {
          /* Hayy cammina verso la grotta */
          hayy.dest = mondo.grottaX + 150;
          hayy.vel = 120;
          vento.prossimo -= dt;
          if (vento.prossimo <= 0 && vento.avviso <= 0 && vento.soffia <= 0) {
            vento.avviso = 0.9;
            M.scritta(D.vento, hayy.x + 200, SUOLO - 420, { colore: "#cfe6ff", dim: 60, vita: 1 });
          }
          if (vento.avviso > 0) {
            vento.avviso -= dt;
            if (vento.avviso <= 0) { vento.soffia = 1.3; vento.tenuto = 0; vento.totale = 0; window.Suoni.vento && window.Suoni.vento(); M.scuoti(7, 1.3); }
          }
          if (vento.soffia > 0) {
            vento.soffia -= dt;
            vento.totale += dt;
            if (tiene) vento.tenuto += dt;
            if (vento.soffia <= 0 && vento.tenuto / vento.totale > 0.7) {
              S.serie();
              S.premio(30, hayy.x, SUOLO - 380, D.parata, { serie: true, colore: "#9cf0ff" });
            }
            if (Math.random() < dt * 40) M.emetti("foglia", hayy.x + 500, SUOLO - 100 - Math.random() * 300, 1, { vx: -700, dispersione: 40 });
            if (!tiene) hayy.fuocoForza = Math.max(0, hayy.fuocoForza - dt * 0.75 * Math.pow(0.6, spenti));
            if (vento.soffia <= 0) vento.prossimo = 1.6 + Math.random() * 1.6;
          } else {
            hayy.fuocoForza = Math.min(1, hayy.fuocoForza + dt * 0.15);
          }
          this.vento = vento;
          if (hayy.fuocoForza <= 0.05) { hayy.equip.fuoco = false; hayy.ripara = false; hayy.dest = hayy.x; this.fine("spento"); return; }
          if (hayy.x <= mondo.grottaX + 160) { hayy.ripara = false; this.fine("arrivato"); }
        },
        disegnaSchermo: function (ctx, vw) {
          var v = this.vento;
          if (!v) return;
          var forza = v.avviso > 0 ? 0.35 : v.soffia > 0 ? 0.8 : 0;
          if (!forza) return;
          ctx.strokeStyle = "rgba(220,235,255," + forza * 0.6 + ")";
          ctx.lineWidth = 3;
          var t = M.tempo();
          for (var i = 0; i < 14; i++) {
            var y = 150 + i * 50 + Math.sin(i * 3.1) * 20;
            var x = vw - ((t * 1400 + i * 260) % (vw + 400));
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.quadraticCurveTo(x + 80, y - 10, x + 180, y);
            ctx.stroke();
          }
        }
      }).then(function (esito) {
        Did.obiettivo(null);
        hayy.posa = "fermo";
        hayy.dest = hayy.x;
        if (esito === "spento") {
          /* al prossimo tentativo il vento è un po' meno forte */
          spenti++;
          M.emetti("fumo", hayy.x + 40, SUOLO - 270, 14);
          M.scritta(D.spentoBreve, hayy.x, SUOLO - 380, { colore: "#bbbbbb", dim: 66 });
          window.Suoni.ops();
          S.rompi();
          return Did.mostra(D.spento).then(accendi);
        }
        hayy.equip.fuoco = false;
        return attivita({
          aggiorna: function (dt) {
            mondo.grottaLuce = Math.min(1, mondo.grottaLuce + dt * 0.8);
            if (mondo.grottaLuce >= 1) this.fine();
          }
        }).then(function () {
          M.lampo([255, 180, 90], 0.6);
          M.emetti("scintilla", mondo.grottaX, SUOLO - 120, 70, { dispersione: 600 });
          M.zoom(1.15, 1.6, { x: mondo.grottaX, y: SUOLO - 150 });
          window.Suoni.fiammata();
          S.premio(100, mondo.grottaX, SUOLO - 380, D.casa, { colore: "#ffb36a" });
          progressi.grotta = true;
          S.oggetto("fuoco", true);
          return Did.mostra(D.grotta);
        }).then(function () {
          /* il fuoco respira: ponte verso il livello 2 */
          return S.indovina(D.indovinaFuoco, [{ icona: "🌬️", testo: D.aria }, { icona: "💧", testo: D.acqua }], 0);
        }).then(function () {
          return window.Storia.spiega(T.spiegazioni.fuocoAria);
        });
      });
    }
  }

  /* 7 — la vista del calore */
  function tappaCalore() {
    salvaTappa("calore");
    B.mostra();
    hayy.equip = progressi.equip || hayy.equip;
    hayy.equip.fuoco = false;
    ripristinaFiori();
    M.ora(3);
    mondo.canneFuoco = false;
    mondo.grottaLuce = 1;
    mondo.capra2.visibile = true;
    mondo.capra2.x = 3980;
    var bottone = document.getElementById("btn-calore");
    return prova("notte", "oroNotte", 3500).then(function () {
      return vai(hayy, 3700, 260);
    }).then(function () {
      hayy.verso = 1;
      return S.indovina(D.indovinaCalore, [{ icona: "🪨", testo: D.ilSasso }, { icona: "🐐", testo: D.laCapra }], 1);
    }).then(function () {
      return Did.mostra(D.calore);
    }).then(function () {
      bottone.classList.remove("nascosto");
      bottone.onclick = function () {
        var attivo = !bottone.classList.contains("attivo");
        bottone.classList.toggle("attivo", attivo);
        M.termica(attivo);
        if (attivo) { M.lampo([80, 140, 255], 0.5); window.Suoni.whoosh(); }
      };
      Did.obiettivo(OB.calore);
      var visti = {};
      function bersagli() {
        return [
          ["sasso", mondo.sasso.x, SUOLO - 30, 110, "#7fb8ff"],
          ["capra2", mondo.capra2.x, SUOLO - 90, 130, "#ff9a5a"],
          ["hayy", hayy.x, SUOLO - 130, 110, "#ffb36a"]
        ];
      }
      return attivita({
        guida: function () {
          if (!bottone.classList.contains("attivo") && !Object.keys(visti).length) return { el: bottone };
          var b = bersagli().filter(function (q) { return !visti[q[0]]; })[0];
          return b ? { x: b[1], y: b[2] } : null;
        },
        giu: function (wx, wy) {
          var self = this;
          bersagli().forEach(function (b) {
            if (visti[b[0]] || !vicino(wx, wy, b[1], b[2], b[3])) return;
            visti[b[0]] = true;
            if (!bottone.classList.contains("attivo")) { bottone.classList.add("attivo"); M.termica(true); M.lampo([80, 140, 255], 0.5); window.Suoni.whoosh(); }
            S.premio(30, b[1], b[2] - 260, D[b[0]].replace(/[^0-9]/g, "") + "°", { colore: b[4], dim: 90 });
            M.onda(b[1], b[2], { r: 200, colore: b[0] === "sasso" ? [120, 180, 255] : [255, 150, 90], vita: 0.6, spessore: 14 });
            mondo.temperature.push({ testo: { sasso: D.ilSasso, capra2: D.laCapra, hayy: "Hayy" }[b[0]] + " " + D[b[0]].replace(/[^0-9]/g, "") + "°", x: b[1], y: b[2] - 150, colore: b[4], t: 0 });
            Did.mostra(D[b[0]], { tocca: false, durata: 1.8 });
            if (Object.keys(visti).length === 3) setTimeout(function () { self.fine(); }, 2000);
          });
        }
      });
    }).then(function () {
      Did.obiettivo(null);
      return Did.mostra(D.caldoFine);
    }).then(function () {
      M.termica(false);
      mondo.temperature = [];
      bottone.classList.add("nascosto");
      bottone.classList.remove("attivo");
      return pagina("equilibrio");
    });
  }

  /* 8 — il battito vero (facoltativo) */
  function tappaMisura() {
    salvaTappa("misura");
    var Mi = T.misura;
    /* prima di misurare: ogni misura cambia un po', si ripete e si fa la media */
    return pagina("ripeti").then(function () {
      return P.scegli("", [D.misura], [Mi.dopo, Mi.via]);
    }).then(function (scelta) {
      if (scelta === 0) return null;
      return contoAllaRovescia().then(chiediNumero);
    }).then(function (n) {
      if (!n) return;
      var bpm = n * 2;
      progressi.mioBattito = bpm;
      return Did.mostra(Mi.risultato.replace("{bpm}", bpm)).then(function () {
        return pagina("mioBattito", { bpm: bpm });
      });
    });
  }

  function contoAllaRovescia() {
    return new Promise(function (r) {
      P.apri("");
      var el = P.elementi();
      var num = document.createElement("p");
      num.className = "grande-numero";
      el.testo.appendChild(num);
      el.testo.appendChild(P.paragrafo(T.misura.conta, "centrato"));
      var s = 30;
      num.textContent = s;
      var timer = setInterval(function () {
        s--;
        num.textContent = s;
        if (s <= 0) { clearInterval(timer); window.Suoni.scoperta(); P.chiudi(); r(); }
      }, 1000);
    });
  }

  function chiediNumero() {
    return new Promise(function (r) {
      function chiedi(testo) {
        P.apri("");
        var el = P.elementi();
        el.testo.appendChild(P.paragrafo(testo, "centrato"));
        var riga = document.createElement("div");
        riga.className = "riga-campo";
        var campo = document.createElement("input");
        campo.type = "number";
        campo.inputMode = "numeric";
        campo.setAttribute("aria-label", T.misura.domanda);
        riga.appendChild(campo);
        el.testo.appendChild(riga);
        el.azioni.appendChild(P.bottone(T.misura.dopo, "secondario", function () { P.chiudi(); r(null); }));
        el.azioni.appendChild(P.bottone(T.misura.conferma, "principale", function () {
          var n = parseInt(campo.value, 10);
          if (!(n >= 15 && n <= 90)) { chiedi(T.misura.strano); return; }
          P.chiudi();
          r(n);
        }));
        setTimeout(function () { campo.focus(); }, 50);
      }
      chiedi(T.misura.domanda);
    });
  }

  /* 9 — l'alba e Absal */
  function tappaAlba() {
    salvaTappa("alba");
    B.mostra();
    hayy.equip = progressi.equip || hayy.equip;
    hayy.equip.fuoco = false;
    ripristinaFiori();
    mondo.grottaLuce = 1;
    mondo.capra2.visibile = true;
    M.ora(3);
    M.ora(4, 7);
    mondo.barca.visibile = true;
    mondo.barca.x = 5000;
    return Did.mostra(D.alba).then(function () {
      Did.obiettivo(OB.spiaggia);
      var arrivata = false;
      return attivita({
        guida: function () { return arrivata ? { x: 4180, y: SUOLO + 30 } : null; },
        giu: function (wx) { hayy.dest = Math.max(3300, Math.min(4250, wx)); hayy.vel = 340; },
        aggiorna: function (dt) {
          if (!arrivata) {
            mondo.barca.x = Math.max(4560, mondo.barca.x - dt * 120);
            if (mondo.barca.x <= 4560) {
              arrivata = true; absal.visibile = true; absal.x = 4470; absal.dest = 4380; absal.vel = 120;
              M.emetti("goccia", 4520, SUOLO - 20, 30, { vy: -400, dispersione: 400 });
              M.scritta("!", 4470, SUOLO - 360, { colore: "#ffd27a", dim: 120 });
              window.Suoni.pop();
            }
          }
          if (arrivata && hayy.x > 4100) this.fine();
        }
      });
    }).then(function () {
      Did.obiettivo(null);
      hayy.verso = 1;
      M.zoom(1.2, 4, { x: (hayy.x + absal.x) / 2, y: SUOLO - 180 });
      M.coriandoli((hayy.x + absal.x) / 2, SUOLO - 400, 90);
      window.Suoni.fanfara(3);
      S.premio(100, (hayy.x + absal.x) / 2, SUOLO - 420, D.amico, { colore: "#c9a6ff" });
      return Did.mostra(D.absal, { icona: "barca" });
    }).then(function () {
      return Did.mostra(D.absalParole);
    }).then(paroleConAbsal).then(function () {
      M.coriandoli(hayy.x, SUOLO - 400, 60);
      return Did.mostra(D.scuola, { icona: "scuola" });
    }).then(function () {
      salvaTappa("fine");
      progressi.completato = true;
      window.Salvataggio.salvaProgressi();
      return finale();
    });
  }

  /* Absal dice una parola nella sua lingua (arabo): Hayy tocca la cosa giusta */
  function paroleConAbsal() {
    var bersagli = {
      fuoco: function () { return [mondo.grottaX, SUOLO - 90, 170]; },
      capra: function () { return [mondo.capra2.x, SUOLO - 90, 130]; },
      barca: function () { return [mondo.barca.x, SUOLO - 110, 190]; }
    };
    return T.parole.reduce(function (pr, w) {
      return pr.then(function () {
        mondo.parola = { w: w, t: 0, risolta: false };
        Did.obiettivo(OB.parole);
        window.Suoni.pop();
        var errori = 0;
        return attivita({
          guida: function () {
            if (mondo.parola.risolta || (mondo.parola.t < 8 && errori < 2)) return null;
            var b = bersagli[w.id]();
            return { x: b[0], y: b[1] };
          },
          giu: function (wx, wy) {
            var self = this;
            if (mondo.parola.risolta) return;
            var b = bersagli[w.id](), giusto = vicino(wx, wy, b[0], b[1], b[2]);
            var altro = Object.keys(bersagli).some(function (k) { var q = bersagli[k](); return k !== w.id && vicino(wx, wy, q[0], q[1], q[2]); });
            if (giusto) {
              mondo.parola.risolta = true;
              S.serie();
              S.premio(40, b[0], b[1] - 220, D.giusto, { serie: true, colore: "#9cf0b6" });
              M.onda(b[0], b[1], { r: 220, colore: [160, 255, 190], vita: 0.6, spessore: 14 });
              M.scritta(w.ar + " = " + w.it, b[0], b[1] - 120, { colore: "#ffffff", dim: 50, vita: 2, sale: 10 });
              setTimeout(function () { self.fine(); }, 1500);
            } else if (altro) {
              errori++;
              S.rompi();
              window.Suoni.ops();
              M.scuoti(6, 0.2);
              M.scritta(D.sbagliato, wx, wy - 100, { colore: "#ff8a8a", dim: 56 });
            }
          },
          aggiorna: function (dt) { mondo.parola.t += dt; }
        });
      });
    }, Promise.resolve()).then(function () { mondo.parola = null; Did.obiettivo(null); });
  }

  /* quante domande giuste al primo colpo: una riga semplice, senza voto */
  function rigaDomande() {
    var c = window.Storia.conteggio(T), G = window.TESTI.gioco;
    if (!c.fatte) return "";
    return '<p class="riga-domande">' + window.Icone.svg("cervello") + "<span>" +
      G.domandeFinale.replace("{g}", c.giuste).replace("{n}", c.fatte) + (c.giuste < c.fatte ? " " + G.domandeRileggi : "") + "</span></p>";
  }

  function finale() {
    var F = T.finale;
    return new Promise(function (r) {
      /* la grande festa finale: fuochi d'artificio dietro al pannello */
      M.fuochi(12, { ogni: 0.45 });
      setTimeout(function () { M.fuochi(8, { ogni: 0.6 }); }, 6500);
      P.apri(F.titolo);
      var el = P.elementi();
      var tot = S.riepilogo(), I = window.Icone, Fm = window.Storia.formatta;
      var box = document.createElement("div");
      box.className = "finale";
      box.innerHTML =
        '<div class="bottino">' +
        '<div class="premio-finale"><b>' + tot.punti + "</b><span>" + F.punti + "</span></div>" +
        '<div class="premio-finale">' + I.svg("stella") + "<b>" + tot.stelle + "/" + tot.max + "</b><span>" + F.stelle + "</span></div>" +
        '<div class="premio-finale">' + I.svg("puzzle") + "<b>" + Q.numero() + "/" + Q.totale() + "</b><span>" + F.carte + "</span></div>" +
        "</div>" + rigaDomande() +
        '<div class="diritto-finale">' + I.svg("scuola") + "<div><p class=\"grande\">" + Fm(F.diritto) + '</p><p class="piccolo">' + Fm(F.fonte) + "</p></div></div>" +
        '<p class="domanda-finale">' + Fm(F.domanda) + "</p>" +
        '<div class="prossimo-finale">' + I.svg("barca") + "<span>" + Fm(F.prossimo) + "</span></div>";
      el.testo.appendChild(box);
      el.azioni.appendChild(P.bottone(window.TESTI.gioco.quaderno, "secondario", function () {
        Q.mostra().then(finale).then(r);
      }));
      el.azioni.appendChild(P.bottone(F.torna, "principale", function () {
        P.chiudi();
        r();
        window.location.reload();
      }));
    });
  }

  function ripristinaFiori() {
    if (!mondo.fiori.length && progressi.fiori) {
      mondo.fiori = progressi.fiori.map(function (x, i) { return { x: x, s: 1, c: ["#f39ab2", "#f6d36b", "#b9a2f0"][i % 3] }; });
    }
    if (progressi.fiori) { mondo.tomba = true; cerva.visibile = false; }
  }

  /* ---------- posizioni per riprendere una tappa ---------- */

  function posiziona(tappa) {
    var pos = { segui: [260, 520], animali: [700, 900], corsa: [1500, 1800], cocchi: [2720, 2860], cerva: [2900, 3100],
      fuoco: [3300, 0], calore: [3800, 0], misura: [3700, 0], alba: [3700, 0], fine: [4200, 0] };
    var p = pos[tappa] || pos.segui;
    hayy.x = hayy.dest = p[0];
    if (p[1]) { cerva.x = cerva.dest = p[1]; } else { cerva.visibile = false; }
    var segnati = TAPPE.indexOf(tappa);
    if (segnati > TAPPE.indexOf("animali")) {
      Object.keys(mondo.animali).forEach(function (k) { mondo.animali[k].fatto = true; });
      hayy.equip = progressi.equip || { bastone: true, mantello: true, scudo: true };
    }
    M.camera.x = Math.max(0, hayy.x - M.vista() * 0.38);
    var ore = { segui: 0.2, animali: 1, corsa: 1, cocchi: 1, cerva: 1.3, fuoco: 2, calore: 3, misura: 3, alba: 3, fine: 4 };
    M.ora(ore[tappa] === undefined ? 1 : ore[tappa]);
    if (segnati >= TAPPE.indexOf("calore")) mondo.grottaLuce = 1;
  }

  /* ---------- interfaccia pubblica ---------- */

  window.Livello1 = {
    carica: function () {
      document.body.classList.remove("cultura-greca", "cultura-andalusa", "cultura-egizia", "cultura-maya");
      document.body.classList.add("cultura-andalusa");
      window.Arte.figureNere = false;
      progressi = window.Salvataggio.progressi("livello1");
      M.caricaScena(scenaLivello = {
        larghezza: LARGHEZZA,
        spiaggiaDa: 4300,
        /* Quando arriverà la scansione del disegno del ragazzo, si potrà aggiungere qui come strato. */
        disegna: disegna,
        disegnaColore: disegnaColore,
        aggiorna: aggiorna,
        luci: luci,
        calore: calore,
        tocca: tocca
      });
      window.Fondale.carica("livello1");
      S.prepara(progressi);
      Q.catalogo(T.pagine);
      window.Storia.usa(T.capitoli, ["segui", "animali", "corsa", "cocchi", "cerva", "fuoco", "calore", "misura", "alba"]);
      M.camera.segui = hayy;
      posiziona(progressi.tappa || "segui");
      ripristinaFiori();
    },

    /* opz.solo: gioca solo la tappa scelta (per provare il gioco con calma) */
    inizia: function (opz) {
      opz = opz || {};
      var tappa = progressi.tappa;
      var sequenza = { segui: tappaSegui, animali: tappaAnimali, corsa: tappaCorsa, cocchi: tappaCocchi, cerva: tappaCerva,
        fuoco: tappaFuoco, calore: tappaCalore, misura: tappaMisura, alba: tappaAlba };
      var ordine = ["segui", "animali", "corsa", "cocchi", "cerva", "fuoco", "calore", "misura", "alba"];
      var da = tappa ? ordine.indexOf(tappa) : 0;
      if (tappa === "fine") return finale();
      var inizio = tappa ? Promise.resolve() : window.Storia.prologo(T.prologo);
      S.mostra();
      S.mostraInventario();
      ["bastone", "mantello", "scudo"].forEach(function (k) { if (hayy.equip[k]) S.oggetto(k === "mantello" ? "foglia" : k, true); });
      if (progressi.grotta) S.oggetto("fuoco", true);
      var scelte = ordine.slice(Math.max(0, da));
      if (opz.solo) scelte = scelte.slice(0, 1);
      return scelte.reduce(function (pr, nome) {
        return pr.then(function () {
          document.getElementById("num-capitolo").textContent = ordine.indexOf(nome) + 1;
          return S.sipario(null, null, null, undefined, undefined, function () { return window.Storia.capitolo(nome); });
        }).then(function () {
          if (MASSIMI[nome]) S.tappa(nome, MASSIMI[nome]);
          return sequenza[nome]();
        }).then(function () {
          if (MASSIMI[nome]) return S.stelle();
        });
      }, inizio).catch(function (e) { if (window.console) console.error(e); });
    },

    ordine: function () { return ["segui", "animali", "corsa", "cocchi", "cerva", "fuoco", "calore", "misura", "alba"]; },

    obiettiviTotali: function () { return Object.keys(MASSIMI).length * 3; },

    /* solo una prova platform, per provarla con calma */
    provaSola: function (nome) {
      var PROVE = { bosco: ["oroBosco", 2720], scogliera: ["oroScogliera", 2900], notte: ["oroNotte", 3500] };
      var p = PROVE[nome];
      if (!p) return Promise.resolve();
      S.mostra();
      hayy.equip = progressi.equip || { bastone: true, mantello: true, scudo: true };
      if (nome === "notte") { hayy.equip.fuoco = false; M.ora(3); }
      return prova(nome, p[0], p[1]);
    },

    /* Solo per i test automatici */
    debug: function () {
      return {
        tappa: progressi.tappa,
        hayy: { x: hayy.x, salto: hayy.salto, equip: hayy.equip, cuore: hayy.cuore },
        cerva: { x: cerva.x, visibile: cerva.visibile },
        oggetto: mondo.oggetto ? { x: mondo.oggetto.x, y: mondo.oggetto.y } : null,
        cocco: mondo.cocco ? mondo.cocco.stato : null,
        ostacoli: mondo.ostacoli.map(function (o) { return o.x; }),
        animali: mondo.animali,
        aSchermo: function (wx, wy) { return M.aSchermo(wx, wy); },
        mondo: mondo,
        hayyRef: hayy,
        cervaRef: cerva,
        absalRef: absal
      };
    }
  };
})();
