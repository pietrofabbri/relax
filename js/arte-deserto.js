/*
 * Disegni del livello 3 (il deserto di Sinuhe): sabbia e dune, ombre e ciò che sono davvero, tende, pozzo,
 * barca di papiro, palazzo, muro di sabbia, scorpioni e falchi delle prove a piattaforme.
 * Stesso stile degli altri livelli: forme piene che, nello stile "inchiostro", ricevono il contorno a china.
 */
(function () {
  "use strict";

  var A = window.Arte;
  var rgba = A.rgba, mescola = A.mescola;
  var INK = "#1d1815", TAU = Math.PI * 2;

  /* il colore della sabbia segue l'ora: k schiarisce (positivo) o scurisce (negativo) */
  function sabbia(p, k) {
    var c = mescola(mescola([226, 188, 124], p.bordo, 0.2), [40, 44, 78], (p.notte || 0) * 0.55);
    return k > 0 ? mescola(c, [255, 246, 220], k) : mescola(c, [70, 40, 20], -k || 0);
  }
  function duna(x, a, b, c) { return Math.sin(x * a + c) * b + Math.sin(x * a * 2.3 + c * 1.7) * b * 0.35; }

  var D = {
    sabbia: sabbia,

    /* le dune lontane, in due file che scorrono più piano del suolo */
    dune: function (ctx, p, camX, vw) {
      /* il cielo finisce dove negli altri livelli comincia il mare: qui arriva fino alle dune */
      /* una sfumatura tutta uguale: a un colore pieno lo stile "inchiostro" farebbe il contorno, una riga nel cielo.
         Comincia trasparente e un po' più su, così non si apre una fessura quando lo schermo trema */
      var cielo = ctx.createLinearGradient(0, 515, 0, 550);
      cielo.addColorStop(0, rgba(p.cieloBasso, 0)); cielo.addColorStop(1, rgba(p.cieloBasso));
      ctx.fillStyle = cielo;
      ctx.fillRect(-40, 515, vw + 80, 170);
      [[640, 34, 0.0042, 0.18, -0.02], [715, 26, 0.0061, 0.36, -0.16]].forEach(function (f, i) {
        var g = ctx.createLinearGradient(0, f[0] - 60, 0, 1000);
        g.addColorStop(0, rgba(sabbia(p, 0.25 - i * 0.12)));
        g.addColorStop(1, rgba(sabbia(p, f[4])));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-40, 1010);
        for (var x = -40; x <= vw + 40; x += 20) ctx.lineTo(x, f[0] + duna(x + camX * f[3], f[2], f[1], i * 2.1));
        ctx.lineTo(vw + 40, 1010);
        ctx.closePath();
        ctx.fill();
      });
    },

    /* il suolo su cui si cammina */
    suolo: function (ctx, p, camX, vw, tempo) {
      var x0 = camX - 60, x1 = camX + vw + 60, S = 790;
      var g = ctx.createLinearGradient(0, S - 10, 0, 1000);
      g.addColorStop(0, rgba(sabbia(p, 0.1)));
      g.addColorStop(1, rgba(sabbia(p, -0.35)));
      ctx.fillStyle = g;
      ctx.fillRect(x0, S, x1 - x0, 230);
      /* le increspature del vento sulla sabbia */
      ctx.strokeStyle = rgba(sabbia(p, -0.4), 0.45);
      ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath();
      for (var i = Math.floor(x0 / 90); i * 90 < x1; i++) {
        var y = S + 26 + ((i * 53) % 150), x = i * 90 + ((i * 37) % 50), l = 40 + (i * 29) % 40;
        ctx.moveTo(x, y); ctx.quadraticCurveTo(x + l / 2, y - 8, x + l, y);
      }
      ctx.stroke();
    },

    /* una spaccatura nella roccia, al posto dell'acqua */
    crepaccio: function (ctx, p, x1, x2, S) {
      var g = ctx.createLinearGradient(0, S - 6, 0, S + 220);
      g.addColorStop(0, rgba(sabbia(p, -0.7)));
      g.addColorStop(1, "rgb(14,8,8)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x1 - 6, S - 2); ctx.lineTo(x1 + 22, S + 70); ctx.lineTo(x1 + 8, S + 230);
      ctx.lineTo(x2 - 8, S + 230); ctx.lineTo(x2 - 24, S + 80); ctx.lineTo(x2 + 6, S - 2);
      ctx.closePath(); ctx.fill();
    },

    /* una piccola onda di sabbia che corre sul terreno */
    ondata: function (ctx, p, x, S, tempo) {
      ctx.fillStyle = rgba(sabbia(p, 0.2));
      ctx.beginPath();
      ctx.moveTo(x - 110, S + 4);
      ctx.quadraticCurveTo(x - 40, S - 30, x - 10, S - 105);
      ctx.quadraticCurveTo(x + 40, S - 125, x + 34, S - 70);
      ctx.quadraticCurveTo(x + 30, S - 20, x + 80, S + 4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = rgba(sabbia(p, 0.4), 0.5);
      for (var i = 0; i < 7; i++) {
        var f = (tempo * 1.6 + i * 0.31) % 1;
        ctx.beginPath(); ctx.arc(x + 20 - f * 110, S - 100 - Math.sin(f * 3) * 40 + i * 6, 5 + (i % 3) * 3, 0, TAU); ctx.fill();
      }
    },

    /* sabbia nel vento, sopra a tutto. forza 0..1 */
    sabbiaVento: function (ctx, camX, vw, tempo, forza) {
      ctx.save();
      ctx.lineCap = "round"; ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(244,214,150," + (0.22 + 0.3 * forza).toFixed(2) + ")";
      ctx.beginPath();
      for (var i = 0; i < 26 * forza + 6; i++) {
        var v = 500 + (i * 71) % 420, x = camX + vw + 100 - ((tempo * v + i * 331) % (vw + 300)), y = 180 + (i * 97) % 640;
        ctx.moveTo(x, y + Math.sin(tempo * 3 + i) * 12); ctx.lineTo(x + 60 + 60 * forza, y - 4 + Math.sin(tempo * 3 + i) * 12);
      }
      ctx.stroke();
      ctx.restore();
    },

    /* un'ombra: una macchia scura che sembra viva solo da vicino. Mai denti né artigli */
    ombra: function (ctx, x, S, s, tempo, viva) {
      ctx.save();
      ctx.translate(x, S);
      ctx.scale(s, s);
      ctx.fillStyle = "rgba(26,18,34,0.94)";
      ctx.beginPath();
      for (var i = 0; i <= 22; i++) {
        var a = Math.PI + (i / 22) * Math.PI, r = 78 + Math.sin(i * 2.4 + tempo * (viva ? 5 : 1.4)) * (viva ? 14 : 7);
        var px = Math.cos(a) * r * 0.85, py = Math.sin(a) * r * 1.9;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      if (viva) {
        ctx.fillStyle = "#ffe9a8";
        var chiusi = (tempo * 0.7) % 1 > 0.93 ? 0.15 : 1;
        [-20, 20].forEach(function (dx) { ctx.beginPath(); ctx.ellipse(dx, -94, 7, 9 * chiusi, 0, 0, TAU); ctx.fill(); });
      }
      ctx.restore();
    },

    /* che cosa era davvero l'ombra */
    cosa: function (ctx, p, nome, x, S, tempo) {
      if (nome === "volpe") D.volpe(ctx, p, x, S, tempo, { verso: -1 });
      else if (nome === "sasso") A.roccia(ctx, p, x, S + 6, 150, 110, 4);
      else if (nome === "tenda") D.telo(ctx, p, x, S, tempo);
      else if (nome === "palma") A.palma(ctx, p, x, S + 4, 210, tempo, 0);
      else A.cespuglio(ctx, p, x, S, 1.1, tempo, 0);
    },

    /* un telo strappato appeso a due pali */
    telo: function (ctx, p, x, S, tempo) {
      A.capsula(ctx, x - 60, S, x - 54, S - 170, 7, rgba([92, 62, 40]));
      A.capsula(ctx, x + 60, S, x + 50, S - 140, 7, rgba([92, 62, 40]));
      var v = Math.sin(tempo * 2.4) * 10;
      ctx.fillStyle = rgba(mescola([198, 160, 118], p.bordo, 0.2));
      ctx.beginPath();
      ctx.moveTo(x - 56, S - 168); ctx.lineTo(x + 52, S - 140);
      ctx.lineTo(x + 40 + v, S - 60); ctx.lineTo(x + 14 + v, S - 86); ctx.lineTo(x - 6 + v, S - 44); ctx.lineTo(x - 30 + v, S - 80); ctx.lineTo(x - 48 + v, S - 58);
      ctx.closePath(); ctx.fill();
    },

    /* la volpe del deserto: piccola, con le orecchie grandi. o: { verso, passo, seduta } */
    volpe: function (ctx, p, x, y, tempo, o) {
      o = o || {};
      A.ombra(ctx, x, y, 50, 0.28);
      ctx.save();
      ctx.translate(x, y); ctx.scale(o.verso || 1, 1);
      var pelo = rgba(mescola([232, 186, 126], p.bordo, 0.15)), chiaro = rgba(mescola([252, 238, 214], p.bordo, 0.1));
      var ph = o.passo || 0, c = Math.sin(tempo * 3) * 6;
      /* coda */
      ctx.fillStyle = pelo;
      ctx.beginPath(); ctx.moveTo(-34, -44); ctx.quadraticCurveTo(-90, -70 + c, -104, -34 + c); ctx.quadraticCurveTo(-76, -22, -34, -30); ctx.closePath(); ctx.fill();
      [-26, -14, 18, 28].forEach(function (dx, i) { A.capsula(ctx, dx, -32, dx + Math.sin(ph + i * 1.9) * 12, 0, 5, pelo); });
      ctx.fillStyle = pelo;
      ctx.beginPath(); ctx.ellipse(0, -44, 42, 20, 0, 0, TAU); ctx.fill();
      /* orecchie, muso */
      [[30, -84, 18, -132], [48, -84, 62, -130]].forEach(function (q) {
        ctx.beginPath(); ctx.moveTo(q[0] - 10, q[1]); ctx.lineTo(q[2], q[3]); ctx.lineTo(q[0] + 14, q[1] + 2); ctx.closePath(); ctx.fill();
      });
      ctx.beginPath(); ctx.arc(40, -72, 21, 0, TAU); ctx.fill();
      ctx.fillStyle = chiaro;
      ctx.beginPath(); ctx.moveTo(48, -74); ctx.lineTo(76, -62); ctx.lineTo(46, -54); ctx.closePath(); ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(47, -76, 3.6, 0, TAU); ctx.arc(75, -62, 4, 0, TAU); ctx.fill();
      ctx.restore();
    },

    /* capra dei pastori, bruna: quella bianca del livello 1 sulla sabbia chiara non si vede */
    capra: function (ctx, p, x, y, verso, tempo) {
      A.ombra(ctx, x, y, 70, 0.26);
      ctx.save(); ctx.translate(x, y); ctx.scale(verso || 1, 1);
      var pelo = rgba(mescola([134, 92, 64], p.bordo, 0.14)), scuro = rgba(mescola([84, 56, 42], p.bordo, 0.1));
      [-32, -18, 20, 34].forEach(function (dx) { A.capsula(ctx, dx, -50, dx, 0, 6, scuro); });
      ctx.fillStyle = pelo;
      ctx.beginPath(); ctx.ellipse(0, -66, 50, 26, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-48, -76); ctx.lineTo(-66, -92); ctx.lineTo(-46, -88); ctx.closePath(); ctx.fill();
      var t = Math.sin(tempo * 1.4 + x) * 3;
      ctx.beginPath(); ctx.moveTo(28, -80); ctx.lineTo(54, -122 + t); ctx.lineTo(86, -100 + t); ctx.lineTo(80, -88 + t); ctx.lineTo(48, -64); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = scuro; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(56, -120 + t); ctx.quadraticCurveTo(46, -150 + t, 24, -146 + t); ctx.stroke();
      ctx.fillStyle = scuro; ctx.beginPath(); ctx.moveTo(72, -90 + t); ctx.lineTo(76, -70 + t); ctx.lineTo(80, -88 + t); ctx.closePath(); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(62, -108 + t, 3.4, 0, TAU); ctx.fill();
      ctx.restore();
    },

    /* tenda dei pastori: scura, bassa e larga. monta 0..1: quanto è tesa */
    tenda: function (ctx, p, x, S, s, tempo, monta) {
      monta = monta === undefined ? 1 : monta;
      ctx.save();
      ctx.translate(x, S); ctx.scale(s, s);
      var h = 120 + 120 * monta, molle = (1 - monta) * 60;
      ctx.fillStyle = rgba(mescola([122, 82, 60], p.bordo, 0.18));
      ctx.beginPath();
      ctx.moveTo(-230, 0);
      ctx.quadraticCurveTo(-140, -h * 0.45 + molle, -80, -h);
      ctx.quadraticCurveTo(0, -h + 26 + molle, 80, -h);
      ctx.quadraticCurveTo(140, -h * 0.45 + molle, 230, 0);
      ctx.closePath(); ctx.fill();
      /* le strisce e l'apertura */
      ctx.strokeStyle = rgba(mescola([232, 206, 160], p.bordo, 0.2)); ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-150, -h * 0.42 + molle * 0.6); ctx.quadraticCurveTo(0, -h * 0.5 + molle, 150, -h * 0.42 + molle * 0.6); ctx.stroke();
      ctx.fillStyle = "rgb(44,26,22)";
      ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(-10, -h * 0.62); ctx.lineTo(50, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    },

    /* il pozzo, con la corda e il secchio. giu 0..1: quanto è sceso il secchio */
    pozzo: function (ctx, p, x, S, giu) {
      A.capsula(ctx, x - 80, S - 40, x - 60, S - 230, 9, rgba([98, 66, 42]));
      A.capsula(ctx, x + 80, S - 40, x + 60, S - 230, 9, rgba([98, 66, 42]));
      A.capsula(ctx, x - 78, S - 226, x + 78, S - 226, 9, rgba([98, 66, 42]));
      ctx.strokeStyle = "#e8d2a0"; ctx.lineWidth = 6;
      var y = S - 170 + giu * 130;
      ctx.beginPath(); ctx.moveTo(x, S - 226); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = rgba([150, 98, 58]);
      ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.lineTo(x + 26, y); ctx.lineTo(x + 19, y + 44); ctx.lineTo(x - 19, y + 44); ctx.closePath(); ctx.fill();
      for (var i = 0; i < 5; i++) A.roccia(ctx, p, x - 96 + i * 48, S + 8, 62, 58, i + 2);
    },

    /* barca di papiro, senza timone */
    barca: function (ctx, p, x, y, tempo) {
      ctx.save();
      ctx.translate(x, y + Math.sin(tempo * 1.3) * 5); ctx.rotate(Math.sin(tempo * 1.1) * 0.02);
      ctx.fillStyle = rgba(mescola([196, 164, 92], p.bordo, 0.15));
      ctx.beginPath();
      ctx.moveTo(-250, -90); ctx.quadraticCurveTo(-210, 10, -110, 14); ctx.lineTo(120, 14); ctx.quadraticCurveTo(220, 10, 270, -96);
      ctx.quadraticCurveTo(190, -34, 110, -32); ctx.lineTo(-110, -32); ctx.quadraticCurveTo(-190, -34, -250, -90);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      [-170, -100, -30, 40, 110, 180].forEach(function (dx) { ctx.beginPath(); ctx.moveTo(dx - 5, -32); ctx.lineTo(dx + 5, 12); ctx.stroke(); });
      ctx.restore();
    },

    /* il fiume visto di fianco. davanti: true per l'acqua che copre il fondo della barca */
    acqua: function (ctx, p, x0, x1, y, tempo, davanti) {
      var g = ctx.createLinearGradient(0, y, 0, 1010);
      g.addColorStop(0, rgba(mescola(p.mareBasso, p.mareAlto, 0.4), davanti ? 0.9 : 1));
      g.addColorStop(1, rgba(mescola(p.mareAlto, [6, 18, 36], 0.5), 1));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x0, 1010);
      for (var x = Math.floor(x0 / 30) * 30; x <= x1 + 30; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.02 + tempo * 1.4) * 6);
      ctx.lineTo(x1, 1010); ctx.closePath(); ctx.fill();
    },

    /* porta di una città egizia: due torri e un passaggio */
    portale: function (ctx, p, x, S, tempo) {
      var muro = mescola([232, 206, 158], p.bordo, 0.2), scuro = rgba(mescola(muro, [70, 40, 20], 0.35));
      [-1, 1].forEach(function (l) {
        ctx.fillStyle = rgba(muro);
        ctx.beginPath();
        ctx.moveTo(x + l * 90, S + 6); ctx.lineTo(x + l * 100, S - 420); ctx.lineTo(x + l * 250, S - 420); ctx.lineTo(x + l * 290, S + 6);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = scuro; ctx.fillRect(Math.min(x + l * 92, x + l * 260), S - 446, 168, 28);
        /* un disegno semplice sul muro: un sole e tre canne */
        ctx.fillStyle = "#b5532f"; ctx.beginPath(); ctx.arc(x + l * 180, S - 330, 26, 0, TAU); ctx.fill();
        ctx.strokeStyle = "#2f6f8f"; ctx.lineWidth = 7;
        ctx.beginPath();
        [-34, 0, 34].forEach(function (dx) { ctx.moveTo(x + l * 184 + dx, S - 160); ctx.lineTo(x + l * 184 + dx, S - 250); });
        ctx.stroke();
      });
      ctx.fillStyle = rgba(muro); ctx.fillRect(x - 100, S - 330, 200, 60);
      ctx.fillStyle = scuro; ctx.fillRect(x - 112, S - 350, 224, 24);
    },

    /* la sala del palazzo: colonne a forma di papiro e il trono. x: centro del trono */
    palazzo: function (ctx, p, x0, x1, S, trono) {
      ctx.fillStyle = rgba(mescola([238, 214, 168], p.bordo, 0.2));
      ctx.fillRect(x0, S - 610, x1 - x0, 620);
      ctx.fillStyle = "#b5532f"; ctx.fillRect(x0, S - 520, x1 - x0, 20);
      ctx.fillStyle = "#2f6f8f"; ctx.fillRect(x0, S - 490, x1 - x0, 20);
      for (var x = Math.ceil(x0 / 420) * 420; x < x1; x += 420) {
        ctx.fillStyle = rgba(mescola([214, 172, 112], p.bordo, 0.15));
        ctx.fillRect(x - 34, S - 480, 68, 486);
        ctx.fillStyle = "#4f8c6a";
        ctx.beginPath(); ctx.moveTo(x - 34, S - 480); ctx.quadraticCurveTo(x - 40, S - 570, x - 92, S - 610); ctx.lineTo(x + 92, S - 610); ctx.quadraticCurveTo(x + 40, S - 570, x + 34, S - 480); ctx.closePath(); ctx.fill();
      }
      if (trono !== undefined) {
        ctx.fillStyle = "#c9a13a"; ctx.fillRect(trono - 70, S - 40, 170, 46);
        ctx.fillRect(trono + 40, S - 230, 26, 200); ctx.fillRect(trono - 40, S - 104, 90, 22);
      }
    },

    /* il copricapo del re */
    copricapo: function (ctx, x, y, verso) {
      ctx.save(); ctx.translate(x, y); ctx.scale(1.3 * (verso || 1), 1.3);
      ctx.fillStyle = "#2f6f8f"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-26, 40); ctx.quadraticCurveTo(-40, -8, 0, -16); ctx.quadraticCurveTo(24, -12, 22, 4); ctx.lineTo(-6, 8); ctx.lineTo(-10, 44); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f2c94c"; ctx.fillRect(-2, -8, 24, 8);
      ctx.restore();
    },

    /* il muro di sabbia della sfida finale. x: il bordo che avanza verso sinistra; x1: fin dove si disegna */
    muro: function (ctx, p, x, x1, S, tempo) {
      if (x > x1) return;
      for (var f = 2; f >= 0; f--) {
        ctx.fillStyle = rgba(sabbia(p, f === 0 ? -0.2 : f === 1 ? -0.34 : -0.48), 0.97);
        ctx.beginPath(); ctx.moveTo(x1 + 60, S + 40); ctx.lineTo(x + f * 50, S + 40);
        for (var y = S; y > S - 660 + f * -40; y -= 60) {
          var b = x + f * 50 + Math.sin(y * 0.014 + tempo * 1.1 + f) * 34 + (S - y) * 0.12;
          ctx.quadraticCurveTo(b - 60, y - 20, b, y - 60);
        }
        ctx.lineTo(x1 + 60, S - 760); ctx.closePath(); ctx.fill();
      }
    },

    /* ---------- chi si incontra nelle prove ---------- */
    scorpione: function (ctx, n, tempo) {
      var c = Math.sin(tempo * 8) * 5;
      ctx.save(); ctx.translate(n.x, n.y); ctx.scale(n.verso > 0 ? 1 : -1, 1);
      if (n.stordito > 0) ctx.globalAlpha = 0.6;
      ctx.lineCap = "round"; ctx.strokeStyle = "#5a3324"; ctx.lineWidth = 6;
      ctx.beginPath();
      [-22, -6, 10].forEach(function (dx, i) { ctx.moveTo(dx, -20); ctx.lineTo(dx - 10 + (i % 2 ? c : -c), 0); });
      ctx.stroke();
      ctx.fillStyle = "#a5613a"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, -24, 40, 17, 0, 0, TAU); ctx.fill(); ctx.stroke();
      [[-42, -36, 13], [-56, -58, 11], [-52, -82, 9]].forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1] + c * 0.4, q[2], 0, TAU); ctx.fill(); ctx.stroke(); });
      ctx.beginPath(); ctx.ellipse(54, -30 + c * 0.6, 15, 9, -0.5, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(26, -34, 6, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.restore();
    },
    falco: function (ctx, n, tempo) {
      var ala = Math.sin(tempo * 7) * 34;
      ctx.save(); ctx.translate(n.x, n.y); ctx.scale(n.verso > 0 ? 1 : -1, 1);
      ctx.fillStyle = "#8a6242"; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-10, -4); ctx.quadraticCurveTo(-40, -50 - ala, -92, -30 - ala); ctx.quadraticCurveTo(-50, -6, 14, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 38, 15, 0.1, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(36, -10, 13, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f2c94c"; ctx.beginPath(); ctx.moveTo(47, -12); ctx.lineTo(62, -4); ctx.lineTo(46, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(38, -13, 4, 0, TAU); ctx.fill();
      ctx.restore();
    }
  };

  window.ArteDeserto = D;
})();
