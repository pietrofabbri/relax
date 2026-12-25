/*
 * Disegni del livello 4 (gli altopiani del mais): monti, campo, piante di mais, capanna, cibi, macina,
 * persone di fango, di legno e di mais, animali guida, farfalle, nebbia.
 * Stesso stile degli altri livelli: forme piene che, nello stile "inchiostro", ricevono il contorno a china.
 * suolo, dune, crepaccio e ondata hanno gli stessi nomi di arte-deserto.js: il motore delle prove li chiama allo stesso modo.
 */
(function () {
  "use strict";

  var A = window.Arte;
  var rgba = A.rgba, mescola = A.mescola;
  var INK = "#1d1815", TAU = Math.PI * 2;
  var MAIS = { giallo: "#f2c23a", bianco: "#fbf3da", rosso: "#b5402f", nero: "#4a3a52" };

  /* il verde dell'erba segue l'ora: k schiarisce (positivo) o scurisce (negativo) */
  function verde(p, k) {
    var c = mescola(mescola([150, 178, 96], p.bordo, 0.18), [26, 40, 62], (p.notte || 0) * 0.55);
    return k > 0 ? mescola(c, [246, 244, 200], k) : mescola(c, [40, 50, 20], -k || 0);
  }
  function contornata(ctx, colore, spesso) { ctx.fillStyle = colore; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = spesso || 4; ctx.stroke(); }

  var C = {
    MAIS: MAIS,

    /* i monti, in due file. alti 0..1: quanto sono già usciti dal mare (scena del mondo vuoto) */
    dune: function (ctx, p, camX, vw, alti) {
      alti = typeof alti === "number" ? alti : 1;
      /* una sfumatura tutta uguale: a un colore pieno lo stile "inchiostro" farebbe il contorno, una riga nel cielo.
         Comincia trasparente e un po' più su, così non si apre una fessura quando lo schermo trema */
      var cielo = ctx.createLinearGradient(0, 515, 0, 550);
      cielo.addColorStop(0, rgba(p.cieloBasso, 0)); cielo.addColorStop(1, rgba(p.cieloBasso));
      ctx.fillStyle = cielo;
      ctx.fillRect(-40, 515, vw + 80, 290);
      [[330, 640, 0.14, 0.34], [250, 520, 0.3, 0.08]].forEach(function (f, i) {
        ctx.fillStyle = rgba(verde(p, f[3]));
        ctx.beginPath(); ctx.moveTo(-60, 1010);
        var passo = f[1], off = camX * f[2], n0 = Math.floor((off - passo) / passo);
        for (var n = n0; n * passo - off < vw + passo; n++) {
          var x = n * passo - off, h = f[0] * (0.7 + 0.3 * Math.abs(Math.sin(n * 2.7 + i))) * alti;
          ctx.lineTo(x, 760); ctx.quadraticCurveTo(x + passo * 0.34, 740 - h * 0.4, x + passo * 0.46, 760 - h);
          ctx.lineTo(x + passo * 0.54, 760 - h); ctx.quadraticCurveTo(x + passo * 0.66, 740 - h * 0.4, x + passo, 760);
        }
        ctx.lineTo(vw + 60, 1010); ctx.closePath(); ctx.fill();
      });
    },

    /* nelle prove a piattaforme: il suolo e, dietro, qualche pianta di mais piccola e chiara che non si confonde con gli ostacoli */
    suoloProva: function (ctx, p, camX, vw, tempo) {
      C.suolo(ctx, p, camX, vw);
      ctx.save(); ctx.globalAlpha = 0.5;
      for (var i = Math.floor(camX / 260) - 1; i * 260 < camX + vw + 200; i++) if ((i * 7) % 4) C.pianta(ctx, p, i * 260 + (i * 53) % 90, 792, 0.52, tempo, i % 2 ? "giallo" : "bianco");
      ctx.restore();
    },

    suolo: function (ctx, p, camX, vw) {
      var x0 = camX - 60, x1 = camX + vw + 60, S = 790;
      var g = ctx.createLinearGradient(0, S - 10, 0, 1000);
      g.addColorStop(0, rgba(verde(p, 0.12))); g.addColorStop(1, rgba(verde(p, -0.4)));
      ctx.fillStyle = g; ctx.fillRect(x0, S, x1 - x0, 230);
      ctx.strokeStyle = rgba(verde(p, -0.5), 0.6); ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath();
      for (var i = Math.floor(x0 / 80); i * 80 < x1; i++) {
        var y = S + 30 + ((i * 53) % 150), x = i * 80 + ((i * 37) % 50);
        ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 14); ctx.moveTo(x + 6, y); ctx.lineTo(x + 8, y - 17); ctx.moveTo(x + 12, y); ctx.lineTo(x + 18, y - 12);
      }
      ctx.stroke();
    },

    /* il mare fermo dell'inizio */
    mare: function (ctx, p, camX, vw, tempo) {
      var g = ctx.createLinearGradient(0, 640, 0, 1010);
      g.addColorStop(0, rgba(mescola(p.mareBasso, p.cieloBasso, 0.3))); g.addColorStop(1, rgba(p.mareAlto));
      ctx.fillStyle = g; ctx.fillRect(camX - 60, 640, vw + 120, 380);
      ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 4; ctx.beginPath();
      for (var i = 0; i < 9; i++) { var x = camX + vw * ((i * 0.37) % 1), y = 680 + (i * 61) % 280; ctx.moveTo(x, y); ctx.lineTo(x + 70 + Math.sin(tempo * 0.6 + i) * 14, y); }
      ctx.stroke();
    },

    crepaccio: function (ctx, p, x1, x2, S) {
      var g = ctx.createLinearGradient(0, S - 6, 0, S + 220);
      g.addColorStop(0, rgba(mescola(verde(p, -0.4), [90, 62, 40], 0.7))); g.addColorStop(1, "rgb(16,12,10)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x1 - 6, S - 2); ctx.lineTo(x1 + 20, S + 70); ctx.lineTo(x1 + 8, S + 230);
      ctx.lineTo(x2 - 8, S + 230); ctx.lineTo(x2 - 22, S + 80); ctx.lineTo(x2 + 6, S - 2); ctx.closePath(); ctx.fill();
    },
    /* foglie portate dal vento */
    ondata: function (ctx, p, x, S, tempo) {
      for (var i = 0; i < 12; i++) {
        ctx.fillStyle = i % 2 ? "#c9a13a" : "#7f9a4a";
        ctx.beginPath(); ctx.ellipse(x + Math.sin(tempo * 5 + i * 2) * 50, S - 12 - (i * 17) % 100, 20, 9, tempo * 4 + i, 0, TAU); ctx.fill();
      }
    },

    /* una pianta di mais. s: grandezza, colore: nome del colore della pannocchia */
    pianta: function (ctx, p, x, S, s, tempo, colore) {
      var v = Math.sin(tempo * 1.1 + x * 0.02) * 6;
      ctx.save(); ctx.translate(x, S); ctx.scale(s, s);
      var foglia = rgba(verde(p, -0.18));
      A.capsula(ctx, 0, 0, v, -250, 8, foglia);
      ctx.fillStyle = foglia;
      [[-60, 1], [-105, -1], [-150, 1], [-190, -1]].forEach(function (q) {
        var bx = v * -q[0] / 250;
        ctx.beginPath(); ctx.moveTo(bx, q[0]); ctx.quadraticCurveTo(q[1] * 56, q[0] - 74, q[1] * 104 + v, q[0] - 8); ctx.quadraticCurveTo(q[1] * 52, q[0] - 38, bx, q[0] + 13); ctx.closePath(); ctx.fill();
      });
      ctx.save(); ctx.translate(16, -146); ctx.rotate(0.28); C.pannocchia(ctx, 0, 0, 30, colore || "giallo"); ctx.restore();
      ctx.strokeStyle = "#c9a13a"; ctx.lineWidth = 5; ctx.beginPath();
      [-16, 0, 16].forEach(function (d) { ctx.moveTo(v, -248); ctx.lineTo(v + d, -290); }); ctx.stroke();
      ctx.restore();
    },

    pannocchia: function (ctx, x, y, r, colore) {
      ctx.save(); ctx.translate(x, y); ctx.scale(r / 30, r / 30);
      ctx.beginPath(); ctx.ellipse(0, -8, 14, 33, 0, 0, TAU); contornata(ctx, MAIS[colore] || MAIS.giallo, 3.5);
      ctx.strokeStyle = colore === "nero" ? "rgba(255,255,255,0.3)" : "rgba(80,50,10,0.45)"; ctx.lineWidth = 2; ctx.beginPath();
      [-28, -18, -8, 2, 12].forEach(function (dy) { ctx.moveTo(-11, dy); ctx.lineTo(11, dy); });
      ctx.moveTo(-4, -34); ctx.lineTo(-4, 18); ctx.moveTo(5, -34); ctx.lineTo(5, 18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-18, -8); ctx.quadraticCurveTo(-20, 28, 0, 33); ctx.quadraticCurveTo(20, 28, 18, -8); ctx.quadraticCurveTo(6, 14, 0, 16); ctx.quadraticCurveTo(-6, 14, -18, -8); ctx.closePath(); contornata(ctx, "#7fa650", 3.5);
      ctx.restore();
    },

    /* i cibi: si riconoscono dalla forma, non solo dal colore. r: raggio */
    cibo: function (ctx, nome, x, y, r) {
      if (nome === "mais") return C.pannocchia(ctx, x, y, r * 0.9, "giallo");
      ctx.save(); ctx.translate(x, y); ctx.scale(r / 30, r / 30); ctx.lineJoin = "round"; ctx.lineCap = "round";
      if (nome === "fagioli") [[-13, 6, 0.5], [11, 9, -0.4], [0, -12, 0.1]].forEach(function (q) {
        ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(q[2]);
        ctx.beginPath(); ctx.moveTo(-15, 0); ctx.bezierCurveTo(-16, -15, 16, -15, 15, 0); ctx.bezierCurveTo(14, 11, 6, 6, 0, 4); ctx.bezierCurveTo(-6, 6, -14, 11, -15, 0); ctx.closePath(); contornata(ctx, "#7a3a34", 3); ctx.restore();
      });
      else if (nome === "zucca") {
        [-14, 14, 0].forEach(function (dx) { ctx.beginPath(); ctx.ellipse(dx, 5, 14, 20, 0, 0, TAU); contornata(ctx, "#e08a35", 3); });
        ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(-2, -27); ctx.lineTo(7, -27); ctx.lineTo(5, -14); ctx.closePath(); contornata(ctx, "#5f8a45", 3);
      } else if (nome === "pomodoro") {
        ctx.beginPath(); ctx.arc(0, 4, 23, 0, TAU); contornata(ctx, "#d8483a", 3);
        ctx.beginPath(); for (var i = 0; i < 10; i++) { var a = i / 10 * TAU - Math.PI / 2, q = i % 2 ? 5 : 15; ctx.lineTo(Math.cos(a) * q, -16 + Math.sin(a) * q * 0.55); } ctx.closePath(); contornata(ctx, "#5f8a45", 2.5);
      } else if (nome === "uova") [[-10, 2, -0.2], [11, 6, 0.25]].forEach(function (q) { ctx.beginPath(); ctx.ellipse(q[0], q[1], 14, 19, q[2], 0, TAU); contornata(ctx, "#fbf0dc", 3); });
      else if (nome === "patata") {
        ctx.beginPath(); ctx.moveTo(-28, 6); ctx.quadraticCurveTo(-14, -20, 8, -14); ctx.quadraticCurveTo(26, -10, 29, -2); ctx.quadraticCurveTo(14, 22, -8, 18); ctx.quadraticCurveTo(-20, 15, -28, 6); ctx.closePath(); contornata(ctx, "#b8604a", 3);
        ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(-1, -5); ctx.moveTo(6, 6); ctx.lineTo(13, 4); ctx.stroke();
      } else if (nome === "miele") {
        ctx.beginPath(); ctx.moveTo(-18, -14); ctx.quadraticCurveTo(-30, 24, 0, 25); ctx.quadraticCurveTo(30, 24, 18, -14); ctx.closePath(); contornata(ctx, "#a5623a", 3);
        ctx.beginPath(); ctx.ellipse(0, -14, 19, 7, 0, 0, TAU); contornata(ctx, "#f0b030", 3);
      } else if (nome === "acqua") {
        ctx.beginPath(); ctx.moveTo(0, -28); ctx.bezierCurveTo(10, -10, 22, 0, 20, 12); ctx.bezierCurveTo(16, 30, -16, 30, -20, 12); ctx.bezierCurveTo(-22, 0, -10, -10, 0, -28); ctx.closePath(); contornata(ctx, "#5aa8dc", 3);
      }
      ctx.restore();
    },

    /* casa di pali e tetto di paglia, come quelle che si costruiscono ancora negli altopiani */
    capanna: function (ctx, p, x, S, s) {
      ctx.save(); ctx.translate(x, S); ctx.scale(s, s);
      ctx.fillStyle = rgba(mescola([206, 170, 118], p.bordo, 0.2)); ctx.fillRect(-120, -140, 240, 144);
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath();
      for (var i = -100; i <= 100; i += 25) { ctx.moveTo(i, -138); ctx.lineTo(i, 0); } ctx.stroke();
      ctx.fillStyle = "rgb(52,34,26)"; ctx.fillRect(-30, -108, 60, 110);
      ctx.fillStyle = rgba(mescola([190, 156, 84], p.bordo, 0.2));
      ctx.beginPath(); ctx.moveTo(-170, -120); ctx.quadraticCurveTo(-90, -200, -40, -290); ctx.lineTo(40, -290); ctx.quadraticCurveTo(90, -200, 170, -120); ctx.closePath(); ctx.fill();
      ctx.beginPath(); [-110, -60, -10, 40, 90].forEach(function (d) { ctx.moveTo(d * 0.35, -280); ctx.lineTo(d + 10, -128); }); ctx.stroke();
      ctx.restore();
    },

    /* la pietra per macinare e il suo rullo. avanti -1..1: dove sta il rullo; farina 0..1 */
    macina: function (ctx, p, x, S, avanti, farina, colore) {
      ctx.save(); ctx.translate(x, S);
      [-62, 58].forEach(function (d) { ctx.beginPath(); ctx.moveTo(d - 12, 0); ctx.lineTo(d - 7, -48); ctx.lineTo(d + 15, -48); ctx.lineTo(d + 10, 0); ctx.closePath(); contornata(ctx, "#77716c"); });
      ctx.beginPath(); ctx.moveTo(-108, -76); ctx.quadraticCurveTo(0, -46, 108, -62); ctx.lineTo(100, -36); ctx.quadraticCurveTo(0, -22, -100, -50); ctx.closePath(); contornata(ctx, "#98918a");
      if (farina > 0) { ctx.beginPath(); ctx.moveTo(60, -60); ctx.quadraticCurveTo(96, -68 - farina * 62, 134, -58); ctx.closePath(); contornata(ctx, MAIS[colore || "giallo"], 3); }
      ctx.beginPath(); ctx.ellipse(avanti * 58, -76 + Math.abs(avanti) * 2, 34, 13, 0.08, 0, TAU); contornata(ctx, "#6a645f");
      ctx.restore();
    },

    /* una figura semplice, uguale per fango, legno e mais: cambia la materia.
       o: { materia, parti: quante parti (0-5), sciolto 0..1, passo, occhi, colore, s } */
    figura: function (ctx, x, S, tempo, o) {
      var n = o.parti === undefined ? 5 : o.parti, m = o.sciolto || 0, col = o.colore || { fango: "#8a6246", legno: "#b98a52", mais: MAIS.giallo }[o.materia];
      ctx.save(); ctx.translate(x, S); ctx.scale((o.s || 1) * (1 + m * 0.7), (o.s || 1) * (1 - m * 0.86));
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      function stecca(x1, y1, x2, y2, w) { ctx.strokeStyle = INK; ctx.lineWidth = w + 7; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
      var a = Math.sin(o.passo || 0) * 16;
      if (n > 1) { stecca(-15, -66, -18 + a, -8, 20); stecca(15, -66, 18 - a, -8, 20); }
      if (n > 3) { stecca(-30, -132, -54 - a * 0.5, -78, 15); stecca(30, -132, 54 - a * 0.5, -78, 15); }
      if (n > 0) { ctx.beginPath(); ctx.moveTo(-32, -140); ctx.quadraticCurveTo(0, -152, 32, -140); ctx.lineTo(28, -58); ctx.quadraticCurveTo(0, -48, -28, -58); ctx.closePath(); contornata(ctx, col); }
      if (n > 2) {
        ctx.beginPath(); ctx.arc(0, -178, 33, 0, TAU); contornata(ctx, col);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-11, -182, 4, 0, TAU); ctx.arc(13, -182, 4, 0, TAU); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); if (o.materia === "mais") ctx.arc(1, -174, 13, 0.35, 2.8); else { ctx.moveTo(-9, -162); ctx.lineTo(11, -162); } ctx.stroke();
      }
      if (o.materia === "legno" && n > 0) { ctx.strokeStyle = "rgba(70,40,16,0.6)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, -130); ctx.quadraticCurveTo(-8, -100, -15, -70); ctx.moveTo(8, -132); ctx.quadraticCurveTo(14, -100, 7, -66); ctx.stroke(); }
      if (o.materia === "mais" && n > 2) { ctx.fillStyle = "#3a2a22"; ctx.beginPath(); ctx.arc(0, -190, 34, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(0, -206, -33, -192); ctx.fill(); ctx.fillStyle = "#d8483a"; ctx.beginPath(); ctx.moveTo(0, -92); ctx.bezierCurveTo(-20, -108, -11, -122, 0, -111); ctx.bezierCurveTo(11, -122, 20, -108, 0, -92); ctx.fill(); }
      ctx.restore();
    },

    /* l'animale che fa da guida */
    animale: function (ctx, p, nome, x, y, tempo, o) {
      o = o || {};
      if (nome === "pappagallo" || nome === "corvo") return C.uccello(ctx, nome, x, y - (o.terra ? 30 : 190 + Math.sin(tempo * 2) * 14), tempo, o);
      var pelo = rgba(mescola(nome === "volpe" ? [204, 116, 62] : [160, 138, 112], p.bordo, 0.12)), chiaro = rgba([246, 234, 214]), s = nome === "volpe" ? 1 : 1.25;
      A.ombra(ctx, x, y, 56 * s, 0.28);
      ctx.save(); ctx.translate(x, y); ctx.scale((o.verso || 1) * s, s);
      var ph = o.passo || 0, c = Math.sin(tempo * 3) * 6;
      ctx.fillStyle = pelo; ctx.beginPath(); ctx.moveTo(-36, -52); ctx.quadraticCurveTo(-92, -66 + c, -112, -24 + c); ctx.quadraticCurveTo(-74, -16, -34, -36); ctx.closePath(); ctx.fill();
      ctx.fillStyle = nome === "volpe" ? chiaro : INK; ctx.beginPath(); ctx.arc(-108, -26 + c, 9, 0, TAU); ctx.fill();
      [-28, -16, 18, 30].forEach(function (dx, i) { A.capsula(ctx, dx, -38, dx + Math.sin(ph + i * 1.9) * 13, 0, 5.5, i % 2 ? pelo : rgba([70, 48, 38])); });
      ctx.fillStyle = pelo; ctx.beginPath(); ctx.ellipse(0, -52, 45, 21, 0, 0, TAU); ctx.fill();
      [[34, -92, 28, -122], [50, -90, 58, -120]].forEach(function (q) { ctx.beginPath(); ctx.moveTo(q[0] - 9, q[1]); ctx.lineTo(q[2], q[3]); ctx.lineTo(q[0] + 11, q[1]); ctx.closePath(); ctx.fill(); });
      ctx.beginPath(); ctx.arc(43, -80, 21, 0, TAU); ctx.fill();
      ctx.fillStyle = chiaro; ctx.beginPath(); ctx.moveTo(50, -82); ctx.lineTo(82, -68); ctx.lineTo(47, -62); ctx.closePath(); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(50, -84, 3.6, 0, TAU); ctx.arc(81, -68, 4.4, 0, TAU); ctx.fill();
      ctx.restore();
    },
    uccello: function (ctx, nome, x, y, tempo, o) {
      var verde1 = nome === "corvo" ? "#33303c" : "#3f9a4e", ala = Math.sin(tempo * (o.terra ? 2 : 9)) * (o.terra ? 3 : 32);
      ctx.save(); ctx.translate(x, y); ctx.scale(o.verso || 1, 1);
      ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(nome === "corvo" ? -66 : -104, 26); ctx.lineTo(nome === "corvo" ? -60 : -90, 38); ctx.lineTo(-18, 16); ctx.closePath(); contornata(ctx, nome === "corvo" ? verde1 : "#d8483a");
      ctx.beginPath(); ctx.ellipse(0, 0, 38, 23, 0.15, 0, TAU); contornata(ctx, verde1);
      ctx.beginPath(); ctx.arc(32, -22, 20, 0, TAU); contornata(ctx, verde1);
      ctx.beginPath(); ctx.moveTo(48, -32); ctx.quadraticCurveTo(76, -26, nome === "corvo" ? 78 : 60, nome === "corvo" ? -18 : -2); ctx.quadraticCurveTo(54, -14, 46, -14); ctx.closePath(); contornata(ctx, nome === "corvo" ? "#6a6470" : "#f0dca0");
      ctx.beginPath(); ctx.moveTo(12, -6); ctx.quadraticCurveTo(-14, -40 - ala, -58, -20 - ala); ctx.quadraticCurveTo(-30, 8, 8, 8); ctx.closePath(); contornata(ctx, nome === "corvo" ? "#4a4654" : "#f2c23a");
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(37, -26, 6, 0, TAU); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(39, -26, 3, 0, TAU); ctx.fill();
      ctx.restore();
    },

    farfalla: function (ctx, x, y, s, tempo, colore) {
      var a = 0.35 + Math.abs(Math.sin(tempo * 7)) * 0.65;
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      [-1, 1].forEach(function (l) {
        ctx.beginPath(); ctx.ellipse(l * 17 * a, -9, 17 * a, 16, l * 0.4, 0, TAU); contornata(ctx, colore, 3);
        ctx.beginPath(); ctx.ellipse(l * 13 * a, 13, 12 * a, 11, -l * 0.4, 0, TAU); contornata(ctx, colore, 3);
      });
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 16); ctx.stroke();
      ctx.restore();
    },

    nebbia: function (ctx, vw, tempo, forza) {
      for (var i = 0; i < 7; i++) {
        var x = ((i * 0.23 + tempo * 0.012) % 1.3 - 0.15) * vw, y = 180 + (i * 167) % 560, r = 300 + (i % 3) * 90;
        var g = ctx.createRadialGradient(x, y, 10, x, y, r);
        g.addColorStop(0, "rgba(246,244,232," + (0.6 * forza).toFixed(2) + ")"); g.addColorStop(1, "rgba(246,244,232,0)");
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    },

    /* ---------- chi si incontra nelle prove ---------- */
    armadillo: function (ctx, n, tempo) {
      ctx.save(); ctx.translate(n.x, n.y); ctx.scale(n.verso > 0 ? 1 : -1, 1);
      if (n.stordito > 0) ctx.globalAlpha = 0.6;
      ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath();
      [-24, -8, 14, 28].forEach(function (d, i) { ctx.moveTo(d, -14); ctx.lineTo(d + Math.sin(tempo * 8 + i * 2) * 6, 0); }); ctx.moveTo(-44, -16); ctx.lineTo(-74, -6); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(54, -22, 21, 12, 0.35, 0, TAU); contornata(ctx, "#c9a688");
      ctx.beginPath(); ctx.moveTo(-50, -10); ctx.quadraticCurveTo(-46, -66, 2, -68); ctx.quadraticCurveTo(46, -64, 48, -10); ctx.closePath(); contornata(ctx, "#a88868");
      ctx.lineWidth = 3; ctx.beginPath(); [-24, -8, 8, 24].forEach(function (d) { ctx.moveTo(d, -62 + Math.abs(d) * 0.3); ctx.lineTo(d * 1.15, -12); }); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(58, -27, 3.4, 0, TAU); ctx.fill();
      ctx.restore();
    },
    falco: window.ArteDeserto.falco
  };

  window.ArteCampo = C;
})();
