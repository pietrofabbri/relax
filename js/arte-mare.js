/*
 * Disegni del livello 2 (il mare dei venti): la nave, il mare vicino, l'isola di Eolo, i venti, l'otre,
 * delfini, gabbiani, meduse, Itaca all'orizzonte, pioggia e fulmini.
 * Stesso stile del livello 1: forme piene che, nello stile "inchiostro", ricevono il contorno a china.
 */
(function () {
  "use strict";

  var A = window.Arte;
  var rgba = A.rgba, mescola = A.mescola;
  var INK = "#1d1815";

  /* colori dei quattro venti (Odissea: Borea, Noto, Euro, Zefiro) */
  var VENTI = {
    borea: { pelle: [200, 225, 255], guance: [140, 180, 240], nome: "Borea" },
    noto: { pelle: [255, 200, 150], guance: [240, 140, 90], nome: "Noto" },
    euro: { pelle: [255, 200, 225], guance: [235, 130, 170], nome: "Euro" },
    zefiro: { pelle: [200, 245, 205], guance: [110, 200, 130], nome: "Zefiro" }
  };

  function onda(x, tempo, k, a) { return Math.sin(x * 0.012 + tempo * 1.7 * k) * a + Math.sin(x * 0.031 - tempo * 2.3) * a * 0.4; }

  var M = {
    VENTI: VENTI,

    /* il mare vicino, dietro la nave: dall'orizzonte in giù */
    mareVicino: function (ctx, p, camX, vw, tempo, forza) {
      forza = forza || 0;
      var x0 = camX - 60, x1 = camX + vw + 60;
      var g = ctx.createLinearGradient(0, 630, 0, 1010);
      g.addColorStop(0, rgba(p.mareAlto));
      g.addColorStop(1, rgba(mescola(p.mareAlto, [6, 20, 40], 0.45)));
      ctx.fillStyle = g;
      ctx.fillRect(x0, 640, x1 - x0, 380);
      /* creste lontane */
      ctx.strokeStyle = rgba(mescola(p.mareBasso, [255, 255, 255], 0.4), 0.55);
      ctx.lineWidth = 3;
      for (var r = 0; r < 5; r++) {
        var y = 660 + r * 26;
        ctx.beginPath();
        for (var x = Math.floor(x0 / 40) * 40; x <= x1; x += 40) {
          var yy = y + onda(x + r * 300, tempo, 0.6 + r * 0.1, 3 + forza * 10);
          if (x === Math.floor(x0 / 40) * 40) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
    },

    /* acqua davanti: copre la parte bassa dello scafo. y: linea dell'acqua */
    ondeDavanti: function (ctx, p, camX, vw, tempo, y, forza) {
      forza = forza || 0;
      var x0 = camX - 60, x1 = camX + vw + 60, amp = 8 + forza * 34;
      var g = ctx.createLinearGradient(0, y - 20, 0, 1010);
      g.addColorStop(0, rgba(mescola(p.mareBasso, p.mareAlto, 0.35), 0.96));
      g.addColorStop(1, rgba(mescola(p.mareAlto, [4, 14, 30], 0.6), 0.98));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x0, 1020);
      for (var x = Math.floor(x0 / 24) * 24; x <= x1; x += 24) ctx.lineTo(x, y + onda(x, tempo, 1, amp));
      ctx.lineTo(x1, 1020);
      ctx.closePath();
      ctx.fill();
      /* schiuma sulle creste */
      ctx.strokeStyle = "rgba(255,255,255," + (0.65 - p.notte * 0.3).toFixed(2) + ")";
      ctx.lineWidth = 4 + forza * 3;
      ctx.beginPath();
      for (var xs = Math.floor(x0 / 24) * 24; xs <= x1; xs += 24) {
        var ys = y + onda(xs, tempo, 1, amp) - 2;
        if (xs === Math.floor(x0 / 24) * 24) ctx.moveTo(xs, ys); else ctx.lineTo(xs, ys);
      }
      ctx.stroke();
      /* spruzzi quando c'è tempesta */
      if (forza > 0.3) {
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        for (var k = 0; k < 18; k++) {
          var bx = x0 + ((k * 397 + tempo * 160) % (x1 - x0));
          var by = y + onda(bx, tempo, 1, amp) - 10 - Math.abs(Math.sin(tempo * 3 + k)) * 40 * forza;
          ctx.beginPath(); ctx.arc(bx, by, 4 + (k % 3) * 2, 0, 7); ctx.fill();
        }
      }
    },

    /*
     * La nave di Ulisse, vista di fianco. Il ponte è all'altezza y (dove stanno i personaggi).
     * o.vela 0..1 gonfia, o.sbanda angolo, o.remi true, o.timone (angolo del remo-timone), o.otre (disegnato a bordo)
     */
    nave: function (ctx, p, x, y, tempo, o) {
      o = o || {};
      var dondola = Math.sin(tempo * 1.1) * 0.012 + (o.sbanda || 0), alza = Math.sin(tempo * 1.1) * 5;
      ctx.save();
      ctx.translate(x, y + alza);
      ctx.rotate(dondola);
      var legno = mescola([92, 58, 34], p.bordo, 0.12), scuro = mescola(legno, [0, 0, 0], 0.45);
      /* albero e vela (dietro ai personaggi) */
      A.capsula(ctx, 30, 10, 30, -520, 9, rgba(scuro));
      A.capsula(ctx, -170, -470, 230, -470, 7, rgba(scuro));
      var gonfia = (o.vela === undefined ? 0.5 : o.vela);
      var verso = o.versoVento || 1;
      ctx.beginPath();
      ctx.moveTo(-160, -466);
      ctx.lineTo(220, -466);
      ctx.quadraticCurveTo(220 + gonfia * 90 * verso, -320, 200, -170);
      ctx.lineTo(-140, -170);
      ctx.quadraticCurveTo(-160 + gonfia * 90 * verso, -320, -160, -466);
      ctx.closePath();
      ctx.fillStyle = rgba(mescola([236, 222, 196], p.bordo, 0.2));
      ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.stroke();
      /* strisce rosse sulla vela */
      ctx.strokeStyle = rgba(mescola([190, 70, 50], p.bordo, 0.15), 0.8);
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(-150 + gonfia * 40 * verso, -380); ctx.lineTo(210 + gonfia * 40 * verso, -380);
      ctx.moveTo(-146 + gonfia * 50 * verso, -260); ctx.lineTo(214 + gonfia * 50 * verso, -260);
      ctx.stroke();
      ctx.restore();
    },

    /* lo scafo davanti ai personaggi (si disegna dopo di loro) */
    scafo: function (ctx, p, x, y, tempo, o) {
      o = o || {};
      var dondola = Math.sin(tempo * 1.1) * 0.012 + (o.sbanda || 0), alza = Math.sin(tempo * 1.1) * 5;
      ctx.save();
      /* il bordo della nave copre le gambe: chi è a bordo sta "dentro" la nave */
      ctx.translate(x, y + alza - 50);
      ctx.rotate(dondola);
      var legno = mescola([92, 58, 34], p.bordo, 0.12), scuro = mescola(legno, [0, 0, 0], 0.45);
      /* scafo lungo e basso, con prua alzata e poppa ricurva */
      ctx.beginPath();
      ctx.moveTo(-470, -40);
      ctx.quadraticCurveTo(-520, -110, -560, -150);
      ctx.quadraticCurveTo(-500, -60, -430, 80);
      ctx.quadraticCurveTo(0, 130, 410, 80);
      ctx.quadraticCurveTo(470, 20, 530, -90);
      ctx.lineTo(545, -60);
      ctx.lineTo(470, 0);
      ctx.lineTo(450, 0);
      ctx.lineTo(450, 6);
      ctx.lineTo(-450, 6);
      ctx.closePath();
      ctx.fillStyle = rgba(mescola(legno, p.bordo, 0.1));
      ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 5;
      ctx.stroke();
      /* fasce del fasciame */
      ctx.strokeStyle = rgba(scuro, 0.8);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-440, 30); ctx.quadraticCurveTo(0, 70, 430, 30);
      ctx.moveTo(-420, 60); ctx.quadraticCurveTo(0, 100, 410, 60);
      ctx.stroke();
      /* l'occhio dipinto sulla prua, come nelle navi greche */
      ctx.fillStyle = "#f4ecd8";
      ctx.beginPath(); ctx.ellipse(440, 30, 26, 14, -0.2, 0, 7); ctx.fill();
      ctx.fillStyle = "#1d1815";
      ctx.beginPath(); ctx.arc(446, 29, 8, 0, 7); ctx.fill();
      /* bordo del ponte */
      A.capsula(ctx, -460, 4, 460, 4, 10, rgba(mescola(legno, [255, 230, 190], 0.15)));
      /* remi */
      if (o.remi !== false) {
        var rem = Math.sin(tempo * (o.voga || 1.4)) * 0.25;
        for (var i = 0; i < 7; i++) {
          var rx = -300 + i * 100;
          ctx.save(); ctx.translate(rx, 34); ctx.rotate(0.55 + rem);
          A.capsula(ctx, 0, 0, 0, 170, 5, rgba(mescola(legno, [255, 230, 190], 0.2)));
          ctx.fillStyle = rgba(mescola(legno, [255, 230, 190], 0.2));
          ctx.beginPath(); ctx.ellipse(0, 175, 9, 26, 0, 0, 7); ctx.fill();
          ctx.restore();
        }
      }
      /* il remo-timone a poppa */
      ctx.save(); ctx.translate(-430, -10); ctx.rotate(0.7 + (o.timone || 0));
      A.capsula(ctx, 0, -40, 0, 190, 7, rgba(scuro));
      ctx.fillStyle = rgba(scuro);
      ctx.beginPath(); ctx.ellipse(0, 190, 16, 44, 0, 0, 7); ctx.fill();
      ctx.restore();
      ctx.restore();
    },

    /* l'isola galleggiante di Eolo, con il muro di bronzo. Il terreno è a y da x1 a x2 */
    isolaEolo: function (ctx, p, x1, x2, y, tempo) {
      var gal = Math.sin(tempo * 0.6) * 4;
      ctx.save(); ctx.translate(0, gal);
      /* rupe che galleggia: si stringe verso il basso */
      var roccia = mescola(p.terra, [120, 110, 120], 0.45);
      var g = ctx.createLinearGradient(0, y, 0, y + 330);
      g.addColorStop(0, rgba(roccia));
      g.addColorStop(1, rgba(mescola(roccia, [20, 30, 50], 0.6)));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      for (var x = x1; x <= x2; x += 60) ctx.lineTo(x, y + 4 * Math.sin(x * 0.05));
      ctx.lineTo(x2, y);
      ctx.quadraticCurveTo(x2 + 30, y + 120, x2 - 200, y + 260);
      ctx.quadraticCurveTo((x1 + x2) / 2, y + 380, x1 + 160, y + 250);
      ctx.quadraticCurveTo(x1 - 40, y + 120, x1, y);
      ctx.closePath();
      ctx.fill();
      /* venature */
      ctx.strokeStyle = rgba(mescola(roccia, [0, 0, 0], 0.4), 0.6);
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (var k = 0; k < 7; k++) {
        var vx = x1 + 120 + k * (x2 - x1 - 240) / 6;
        ctx.moveTo(vx, y + 30); ctx.lineTo(vx + 30, y + 120 + (k % 3) * 40);
      }
      ctx.stroke();
      /* prato in cima */
      ctx.fillStyle = rgba(mescola(p.medio, [120, 170, 90], 0.35));
      ctx.fillRect(x1, y - 4, x2 - x1, 22);
      ctx.restore();
    },

    /* muro di bronzo e palazzo (dietro ai personaggi) */
    palazzoEolo: function (ctx, p, x1, x2, y, tempo) {
      var gal = Math.sin(tempo * 0.6) * 4;
      ctx.save(); ctx.translate(0, gal);
      var bronzo = mescola([196, 140, 70], p.bordo, 0.2);
      /* colonne del palazzo */
      var cx = (x1 + x2) / 2 - 120;
      ctx.fillStyle = rgba(mescola([236, 226, 206], p.bordo, 0.2));
      ctx.beginPath(); ctx.moveTo(cx - 260, y - 360); ctx.lineTo(cx, y - 470); ctx.lineTo(cx + 260, y - 360); ctx.closePath(); ctx.fill();
      ctx.fillRect(cx - 250, y - 360, 500, 26);
      for (var i = 0; i < 6; i++) ctx.fillRect(cx - 230 + i * 90, y - 334, 34, 200);
      /* il muro di bronzo, che luccica */
      var g = ctx.createLinearGradient(0, y - 150, 0, y);
      g.addColorStop(0, rgba(mescola(bronzo, [255, 240, 200], 0.35)));
      g.addColorStop(1, rgba(mescola(bronzo, [60, 30, 10], 0.35)));
      ctx.fillStyle = g;
      ctx.fillRect(x1 + 20, y - 140, x2 - x1 - 40, 140);
      ctx.strokeStyle = rgba(mescola(bronzo, [60, 30, 10], 0.5));
      ctx.lineWidth = 3;
      for (var xb = x1 + 60; xb < x2 - 40; xb += 70) { ctx.beginPath(); ctx.moveTo(xb, y - 140); ctx.lineTo(xb, y); ctx.stroke(); }
      /* riflesso che scorre */
      var rx = x1 + ((tempo * 220) % (x2 - x1));
      var lg = ctx.createLinearGradient(rx - 80, 0, rx + 80, 0);
      lg.addColorStop(0, "rgba(255,250,220,0)"); lg.addColorStop(0.5, "rgba(255,250,220,0.55)"); lg.addColorStop(1, "rgba(255,250,220,0)");
      ctx.fillStyle = lg;
      ctx.fillRect(rx - 80, y - 140, 160, 140);
      ctx.restore();
    },

    /*
     * Un vento: una nuvola con la faccia che soffia. tipo: borea, noto, euro, zefiro.
     * o.soffia (0..1) disegna le correnti d'aria; o.verso (-1 / 1); o.chiuso: occhi chiusi, nella pelle dell'otre
     */
    vento: function (ctx, x, y, s, tempo, tipo, o) {
      o = o || {};
      var c = VENTI[tipo] || VENTI.zefiro, v = o.verso || 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s * v, s);
      var gonf = 1 + Math.sin(tempo * 3 + x) * 0.04;
      ctx.scale(gonf, 1 / gonf);
      /* nuvola */
      var bolle = [[-40, 0, 44], [0, -24, 50], [40, -4, 44], [20, 26, 38], [-24, 26, 36], [-70, 14, 30]];
      /* prima il contorno (cerchi un po' più grandi, scuri), poi il riempimento: resta solo il bordo esterno */
      ctx.fillStyle = INK;
      ctx.beginPath();
      bolle.forEach(function (b) { ctx.moveTo(b[0] + b[2] + 4, b[1]); ctx.arc(b[0], b[1], b[2] + 4, 0, 7); });
      ctx.fill();
      ctx.fillStyle = rgba(c.pelle);
      ctx.beginPath();
      bolle.forEach(function (b) { ctx.moveTo(b[0] + b[2], b[1]); ctx.arc(b[0], b[1], b[2], 0, 7); });
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath(); ctx.ellipse(-10, -40, 26, 12, -0.3, 0, 7); ctx.fill();
      /* guance gonfie */
      ctx.fillStyle = rgba(c.guance, 0.75);
      ctx.beginPath(); ctx.arc(34, 14, 16, 0, 7); ctx.arc(-6, 14, 14, 0, 7); ctx.fill();
      /* occhi */
      ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = 4;
      if (o.chiuso) {
        ctx.beginPath(); ctx.arc(-2, -8, 8, 0.2, Math.PI - 0.2); ctx.arc(30, -10, 8, 0.2, Math.PI - 0.2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(0, -8, 6, 0, 7); ctx.arc(30, -10, 6, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-10, -24); ctx.lineTo(8, -20); ctx.moveTo(22, -24); ctx.lineTo(40, -22); ctx.stroke();
      }
      /* bocca che soffia */
      ctx.fillStyle = "#7a2a2a";
      ctx.beginPath(); ctx.ellipse(56, 10, 9, 7, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.restore();
      /* correnti d'aria */
      if (o.soffia > 0) {
        ctx.save();
        ctx.strokeStyle = rgba(mescola(c.guance, [255, 255, 255], 0.5), 0.75 * o.soffia);
        ctx.lineWidth = 5 * s;
        ctx.lineCap = "round";
        for (var i = 0; i < 5; i++) {
          var f = ((tempo * 1.6 + i * 0.2) % 1);
          var sx = x + v * s * (70 + f * 320), sy = y + s * (-30 + i * 18);
          ctx.globalAlpha = 1 - f;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(sx + v * 50 * s, sy - 12 * s, sx + v * 110 * s, sy + Math.sin(tempo * 5 + i) * 8);
          ctx.stroke();
        }
        ctx.restore();
      }
    },

    /* l'otre: una pelle di bue gonfia, legata con un filo d'argento. o.gonfio 0..1, o.aperto */
    otre: function (ctx, x, y, s, tempo, o) {
      o = o || {};
      var g = 0.75 + (o.gonfio === undefined ? 0.5 : o.gonfio) * 0.4;
      var trema = o.trema ? Math.sin(tempo * 40) * 3 * o.trema : 0;
      ctx.save();
      ctx.translate(x + trema, y);
      ctx.scale(s, s);
      var gr = ctx.createRadialGradient(-20, -60, 10, 0, -40, 90 * g);
      gr.addColorStop(0, "#c08a56"); gr.addColorStop(1, "#6e4424");
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(-14, -100);
      ctx.bezierCurveTo(-80 * g, -96, -96 * g, 0, -40, 6);
      ctx.quadraticCurveTo(0, 16, 40, 6);
      ctx.bezierCurveTo(96 * g, 0, 80 * g, -96, 14, -100);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      /* zampe della pelle */
      ctx.fillStyle = "#6e4424";
      ctx.beginPath(); ctx.ellipse(-60 * g, -30, 12, 22, 0.8, 0, 7); ctx.ellipse(60 * g, -30, 12, 22, -0.8, 0, 7); ctx.fill(); ctx.stroke();
      /* collo e filo d'argento */
      ctx.fillStyle = "#8a5a34";
      ctx.fillRect(-12, -124, 24, 28);
      ctx.strokeRect(-12, -124, 24, 28);
      if (!o.aperto) {
        ctx.strokeStyle = "#e8eef8"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-18, -108); ctx.lineTo(18, -104); ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255," + (0.5 + Math.sin(tempo * 5) * 0.4).toFixed(2) + ")"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-10, -110); ctx.lineTo(0, -108); ctx.stroke();
      }
      ctx.restore();
    },

    /* un delfino che salta. fase 0..1 lungo l'arco */
    delfino: function (ctx, x, y, s, fase) {
      var a = -Math.PI * 0.75 + fase * Math.PI * 1.5;
      ctx.save();
      ctx.translate(x + (fase - 0.5) * 300 * s, y - Math.sin(fase * Math.PI) * 220 * s);
      ctx.rotate(a * 0.6);
      ctx.scale(s, s);
      ctx.fillStyle = "#6f8ea8";
      ctx.beginPath();
      ctx.moveTo(-80, 0); ctx.quadraticCurveTo(-20, -40, 60, -10); ctx.lineTo(96, -4); ctx.lineTo(64, 6);
      ctx.quadraticCurveTo(0, 24, -80, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-10, -26); ctx.lineTo(4, -52); ctx.lineTo(16, -22); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(-110, -22); ctx.lineTo(-102, 6); ctx.lineTo(-114, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#dfe8ee"; ctx.beginPath(); ctx.ellipse(10, 8, 40, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(50, -10, 4, 0, 7); ctx.fill();
      ctx.restore();
    },

    gabbiano: function (ctx, x, y, s, tempo, verso) {
      var ali = Math.sin(tempo * 9 + x) * 0.5;
      ctx.save(); ctx.translate(x, y); ctx.scale(s * (verso || 1), s);
      ctx.fillStyle = "#f4f2ee"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, 0, 34, 14, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(30, -8, 11, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f2b13a"; ctx.beginPath(); ctx.moveTo(40, -8); ctx.lineTo(58, -4); ctx.lineTo(40, -2); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(33, -10, 2.5, 0, 7); ctx.fill();
      ctx.fillStyle = "#d8dde4";
      [-1, 1].forEach(function (k) {
        ctx.save(); ctx.rotate(k * (0.2 + ali));
        ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-30, -50 * k * -1 - 10, -70, -40 * -k); ctx.lineTo(-20, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    },

    medusa: function (ctx, x, y, s, tempo) {
      var p = Math.sin(tempo * 3 + x * 0.01);
      ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + p * 0.08), s * (1 - p * 0.08));
      ctx.strokeStyle = "rgba(160,110,220,0.8)"; ctx.lineWidth = 4; ctx.lineCap = "round";
      for (var i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo(-28 + i * 14, -4);
        ctx.quadraticCurveTo(-34 + i * 14 + Math.sin(tempo * 4 + i) * 12, 40, -28 + i * 14, 80 + p * 10);
        ctx.stroke();
      }
      var g = ctx.createRadialGradient(0, -30, 4, 0, -20, 50);
      g.addColorStop(0, "rgba(240,210,255,0.95)"); g.addColorStop(1, "rgba(170,110,230,0.85)");
      ctx.fillStyle = g; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.moveTo(-46, 0); ctx.quadraticCurveTo(-46, -60, 0, -60); ctx.quadraticCurveTo(46, -60, 46, 0); ctx.quadraticCurveTo(0, 14, -46, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.beginPath(); ctx.ellipse(-16, -36, 10, 6, -0.5, 0, 7); ctx.fill();
      ctx.restore();
    },

    /* Itaca all'orizzonte: colline e fili di fumo dai focolari. alfa: quanto si vede */
    itaca: function (ctx, p, x, alfa, tempo) {
      if (alfa <= 0) return;
      ctx.save();
      ctx.globalAlpha = alfa;
      ctx.fillStyle = rgba(mescola(p.lontano, [80, 120, 90], 0.35));
      ctx.beginPath();
      ctx.moveTo(x - 260, 640);
      ctx.quadraticCurveTo(x - 160, 560, x - 60, 590);
      ctx.quadraticCurveTo(x + 40, 520, x + 150, 580);
      ctx.quadraticCurveTo(x + 230, 600, x + 280, 640);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(230,230,230,0.6)";
      ctx.lineWidth = 4;
      [x - 80, x + 60].forEach(function (fx, i) {
        ctx.beginPath();
        ctx.moveTo(fx, 575);
        for (var k = 1; k < 8; k++) ctx.lineTo(fx + Math.sin(tempo * 1.2 + k + i) * 8 + k * 4, 575 - k * 14);
        ctx.stroke();
      });
      ctx.restore();
    },

    lanterna: function (ctx, x, y, acceso, tempo) {
      ctx.save(); ctx.translate(x, y);
      A.capsula(ctx, 0, 0, 0, -110, 5, "#5a3a24");
      ctx.fillStyle = acceso ? "#ffd27a" : "#6a5a4a";
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-16, -150); ctx.lineTo(16, -150); ctx.lineTo(20, -110); ctx.lineTo(-20, -110); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (acceso) A.fiamma(ctx, 0, -116, 0.35, tempo, x);
      ctx.restore();
    },

    /* pioggia obliqua, in coordinate dello schermo */
    pioggia: function (ctx, vw, h, tempo, forza) {
      if (forza <= 0) return;
      ctx.save();
      ctx.strokeStyle = "rgba(200,220,255," + (0.35 * forza).toFixed(2) + ")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var i = 0; i < 90 * forza; i++) {
        var x = ((i * 137.5 + tempo * 900) % (vw + 200)) - 100;
        var y = ((i * 89.3 + tempo * 1600) % (h + 100)) - 50;
        ctx.moveTo(x, y); ctx.lineTo(x - 18, y + 40);
      }
      ctx.stroke();
      ctx.restore();
    },

    /* Eolo: corona d'oro (si disegna sopra la persona) */
    corona: function (ctx, x, y, tempo) {
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = "#f2c94c"; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-22, -18); ctx.lineTo(-11, -8); ctx.lineTo(0, -24); ctx.lineTo(11, -8); ctx.lineTo(22, -18); ctx.lineTo(22, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255," + (0.4 + Math.sin(tempo * 4) * 0.4).toFixed(2) + ")";
      ctx.beginPath(); ctx.arc(0, -14, 3, 0, 7); ctx.fill();
      ctx.restore();
    }
  };

  window.ArteMare = M;
})();
