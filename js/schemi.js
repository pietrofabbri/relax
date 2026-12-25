/*
 * Schemi per le spiegazioni: disegni a inchiostro su carta, con un solo colore d'accento.
 * Le parti compaiono una dopo l'altra (classe "passo", con ritardo), così l'occhio segue l'ordine giusto.
 * Schemi.svg(nome, etichette) — le etichette arrivano da testi-it.js (TESTI.schemi), per poterle tradurre.
 */
(function () {
  "use strict";

  var INK = "#2b2622", CARTA = "#fbf6ea";
  var k = 0, indice = 0, opz = {};
  /* un passo dello schema. opz.fino: quanti passi mostrare; opz.da: passi già visti (compaiono subito) */
  function passo(contenuto, ritardo) {
    var i = indice++;
    if (opz.fino !== undefined && i >= opz.fino) return "";
    var r = ritardo !== undefined ? ritardo : (k++ * 0.45);
    if (opz.da !== undefined) r = i < opz.da ? 0 : (i - opz.da) * 0.5 + 0.2;
    return '<g class="passo" style="animation-delay:' + r.toFixed(2) + 's">' + contenuto + "</g>";
  }
  function testo(x, y, t, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.ancora || "middle") + '" font-size="' + (o.dim || 26) +
      '" font-weight="' + (o.peso || 800) + '" fill="' + (o.colore || INK) + '" font-family="Trebuchet MS, sans-serif">' + t + "</text>";
  }
  function freccia(x1, y1, x2, y2, colore, curva) {
    var mx = (x1 + x2) / 2 + (curva || 0), my = (y1 + y2) / 2 - (curva || 0) * 0.3;
    var a = Math.atan2(y2 - my, x2 - mx), L = 16;
    return '<path d="M' + x1 + " " + y1 + "Q" + mx + " " + my + " " + x2 + " " + y2 + '" stroke="' + (colore || INK) + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M' + x2 + " " + y2 + "L" + (x2 - L * Math.cos(a - 0.45)) + " " + (y2 - L * Math.sin(a - 0.45)) + "M" + x2 + " " + y2 + "L" +
      (x2 - L * Math.cos(a + 0.45)) + " " + (y2 - L * Math.sin(a + 0.45)) + '" stroke="' + (colore || INK) + '" stroke-width="5" stroke-linecap="round"/>';
  }
  function tondo(x, y, r, icona, colore) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + CARTA + '" stroke="' + (colore || INK) + '" stroke-width="5"/>' +
      '<g transform="translate(' + (x - r * 0.62) + "," + (y - r * 0.62) + ") scale(" + (r * 1.24 / 64) + ')">' + window.Icone.svgInterno(icona) + "</g>";
  }
  /* sagoma di una persona, a inchiostro */
  function sagoma(x, y, s) {
    return '<g transform="translate(' + x + "," + y + ") scale(" + s + ')" fill="' + CARTA + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round">' +
      '<circle cx="0" cy="-150" r="30"/>' +
      '<path d="M-42 -110 Q0 -122 42 -110 L50 -10 Q0 4 -50 -10 Z"/>' +
      '<path d="M-42 -104 L-70 -20 M42 -104 L70 -20" fill="none" stroke-width="16" stroke-linecap="round"/>' +
      '<path d="M-42 -104 L-70 -20 M42 -104 L70 -20" fill="none" stroke="' + CARTA + '" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M-22 -6 L-28 110 M22 -6 L28 110" fill="none" stroke-width="20" stroke-linecap="round"/>' +
      '<path d="M-22 -6 L-28 110 M22 -6 L28 110" fill="none" stroke="' + CARTA + '" stroke-width="12" stroke-linecap="round"/></g>';
  }

  var S = {
    /* le parti del corpo e i loro compiti */
    corpo: function (L) {
      var h = passo(sagoma(400, 230, 1.15), 0);
      var parti = [
        ["cervello", 400, 58, 560, 50, "#c4421a"],
        ["polmoni", 378, 130, 210, 110, "#4a90e2"],
        ["cuore", 412, 132, 600, 150, "#e5484d"],
        ["stomaco", 400, 185, 220, 215, "#2fb27a"],
        ["muscoli", 432, 300, 590, 300, "#9a6a2a"]
      ];
      parti.forEach(function (q, i) {
        var g = '<circle cx="' + q[1] + '" cy="' + q[2] + '" r="13" fill="' + q[5] + '" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M' + q[1] + " " + q[2] + "L" + q[3] + " " + q[4] + '" stroke="' + INK + '" stroke-width="2.5" stroke-dasharray="6 5"/>' +
          testo(q[3] + (q[3] > 400 ? 12 : -12), q[4] - 6, L[q[0]], { ancora: q[3] > 400 ? "start" : "end", colore: q[5] }) +
          testo(q[3] + (q[3] > 400 ? 12 : -12), q[4] + 22, L[q[0] + "Fa"], { ancora: q[3] > 400 ? "start" : "end", dim: 20, peso: 600 });
        h += passo(g, 0.6 + i * 0.55);
      });
      return h;
    },

    /* corsa: tutto cambia insieme, a catena */
    catena: function (L) {
      var nodi = [["corsa", 130, 120, L.muscoli], ["polmoni", 400, 70, L.respiro], ["cuore", 670, 120, L.cuore], ["fuoco", 560, 300, L.calore], ["goccia", 240, 300, L.sudore]];
      var h = "", icone = { corsa: "corsa", polmoni: "ingranaggi", cuore: "cuore", fuoco: "fuoco", goccia: "goccia" };
      nodi.forEach(function (n, i) {
        var g = tondo(n[1], n[2], 48, icone[n[0]] === "ingranaggi" ? "polmoni" : icone[n[0]]) + testo(n[1], n[2] + 80, n[3], { dim: 24 });
        h += passo(g, i * 0.6);
        if (i < nodi.length - 1) {
          var m = nodi[i + 1];
          h += passo(freccia(n[1] + (m[1] - n[1]) * 0.25, n[2] + (m[2] - n[2]) * 0.25, n[1] + (m[1] - n[1]) * 0.72, n[2] + (m[2] - n[2]) * 0.72, "#c4421a", 20), i * 0.6 + 0.3);
        }
      });
      h += passo(testo(400, 210, L.insieme, { dim: 30, colore: "#c4421a" }), 3.2);
      return h;
    },

    /* il messaggio veloce: occhio, nervo, cervello, nervo, mano */
    riflesso: function (L) {
      var h = "", xs = [90, 400, 710];
      h += passo(tondo(xs[0], 170, 62, "occhio") + testo(xs[0], 270, L.occhio), 0);
      h += passo('<path d="M152 170 C230 120 290 220 338 170" stroke="#f2a01b" stroke-width="7" fill="none" stroke-dasharray="10 8"/>' + testo(245, 125, L.nervo, { dim: 20, colore: "#b0600a" }) + freccia(310, 178, 338, 170, "#f2a01b"), 0.6);
      h += passo(tondo(xs[1], 170, 62, "cervello") + testo(xs[1], 270, L.cervello), 1.1);
      h += passo('<path d="M462 170 C510 220 570 120 648 170" stroke="#f2a01b" stroke-width="7" fill="none" stroke-dasharray="10 8"/>' + testo(555, 125, L.nervo, { dim: 20, colore: "#b0600a" }) + freccia(620, 162, 648, 170, "#f2a01b"), 1.7);
      h += passo(tondo(xs[2], 170, 62, "mano") + testo(xs[2], 270, L.mano), 2.2);
      h += passo('<rect x="230" y="310" width="340" height="56" rx="28" fill="#ffd34d" stroke="' + INK + '" stroke-width="4"/>' + testo(400, 348, L.tempo, { dim: 28 }), 2.9);
      return h;
    },

    /* il neurone: corpo, filo lungo (assone), segnale elettrico, sinapsi */
    neurone: function (L) {
      var h = "";
      var corpo = '<path d="M120 200 m-46 0 a46 46 0 1 0 92 0 a46 46 0 1 0 -92 0" fill="#f4d9c0" stroke="' + INK + '" stroke-width="5"/>' +
        '<circle cx="120" cy="200" r="14" fill="#c4421a"/>' +
        '<path d="M80 176 L40 140 M40 140 L22 150 M40 140 L36 118 M84 226 L44 262 M44 262 L26 254 M44 262 L42 286 M118 154 L112 112 M112 112 L96 100 M112 112 L126 96" stroke="' + INK + '" stroke-width="5" stroke-linecap="round" fill="none"/>';
      h += passo(corpo + testo(120, 330, L.neurone, { dim: 26 }), 0);
      var assone = '<path id="assone" d="M166 200 H560" stroke="' + INK + '" stroke-width="6"/>';
      for (var i = 0; i < 6; i++) assone += '<rect x="' + (182 + i * 64) + '" y="188" width="48" height="24" rx="12" fill="#fff" stroke="' + INK + '" stroke-width="4"/>';
      h += passo(assone + testo(360, 168, L.filo, { dim: 22, peso: 600 }), 0.8);
      h += passo('<circle r="12" fill="#ffd34d" stroke="#b0600a" stroke-width="3"><animateMotion dur="1.4s" repeatCount="indefinite" path="M166 200 H560"/></circle>' +
        testo(360, 262, L.elettrico, { dim: 26, colore: "#b0600a" }) + testo(360, 296, L.velocita, { dim: 22, peso: 600 }), 1.6);
      h += passo('<path d="M560 200 L600 182 M560 200 L600 218" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M630 160 Q650 200 630 240" stroke="' + INK + '" stroke-width="6" fill="#f4d9c0"/>' +
        '<circle cx="614" cy="190" r="4" fill="#4a90e2"/><circle cx="618" cy="206" r="4" fill="#4a90e2"/><circle cx="610" cy="214" r="4" fill="#4a90e2"/>' +
        testo(640, 120, L.sinapsi, { dim: 24, colore: "#4a90e2" }) + testo(640, 290, L.chimica, { dim: 20, peso: 600 }), 2.5);
      return h;
    },

    /* dove si spende il tempo di una reazione */
    tempi: function (L) {
      var h = "", x0 = 90, W = 620;
      var parti = [[0.12, "#f2a01b", L.viaggio1], [0.72, "#c4421a", L.cervello], [0.16, "#4a90e2", L.muscolo]];
      var x = x0;
      parti.forEach(function (q, i) {
        var w = W * q[0];
        h += passo('<rect x="' + x + '" y="150" width="' + w + '" height="70" rx="8" fill="' + q[1] + '" stroke="' + INK + '" stroke-width="4"/>' +
          testo(x + w / 2, i === 1 ? 194 : 120 + (i === 2 ? 0 : 0), i === 1 ? q[2] : "", { dim: 24, colore: "#fff" }), i * 0.7);
        if (i !== 1) h += passo(testo(x + w / 2, i === 0 ? 120 : 260, q[2], { dim: 20, peso: 700 }), i * 0.7 + 0.2);
        x += w;
      });
      h += passo('<path d="M' + x0 + ' 300H' + (x0 + W) + '" stroke="' + INK + '" stroke-width="4"/><path d="M' + x0 + ' 290v20M' + (x0 + W) + ' 290v20" stroke="' + INK + '" stroke-width="4"/>' +
        testo(x0 + W / 2, 345, L.totale, { dim: 26 }), 2.2);
      return h;
    },

    /* misurare più volte: tre barre e la media */
    media: function (L) {
      var h = "", v = [310, 240, 275], x0 = 230;
      v.forEach(function (n, i) {
        var hh = n * 0.8;
        h += passo('<rect x="' + (x0 + i * 130) + '" y="' + (340 - hh) + '" width="90" height="' + hh + '" rx="10" fill="#f2b84b" stroke="' + INK + '" stroke-width="4"/>' +
          testo(x0 + i * 130 + 45, 330 - hh, n + " ms", { dim: 22 }), i * 0.5);
      });
      var m = 275 * 0.8;
      h += passo('<path d="M200 ' + (340 - m) + 'H620" stroke="#c4421a" stroke-width="5" stroke-dasharray="14 10"/>' + testo(640, 345 - m, L.media, { ancora: "start", colore: "#c4421a" }), 1.7);
      h += passo('<path d="M200 340H620" stroke="' + INK + '" stroke-width="4"/>', 0);
      return h;
    },

    /* il cuore non si ferma mai */
    cuoreGiorno: function (L) {
      var h = passo('<g class="batte-svg">' + tondo(250, 190, 110, "cuore", "#e5484d") + "</g>", 0);
      h += passo(testo(560, 150, L.numero, { dim: 54, colore: "#e5484d" }) + testo(560, 195, L.alGiorno, { dim: 28 }), 0.8);
      h += passo(tondo(500, 290, 40, "luna") + testo(620, 300, L.ancheDormi, { dim: 24, ancora: "start" }), 1.6);
      return h;
    },

    /* due strade per i messaggi: nervi (veloci) e sangue (lenti) */
    dueStrade: function (L) {
      var h = "";
      h += passo('<rect x="30" y="30" width="350" height="330" rx="26" fill="#fff4cc" stroke="' + INK + '" stroke-width="4"/>' + tondo(205, 120, 58, "fulmine") +
        testo(205, 220, L.nervi, { dim: 30 }) + testo(205, 262, L.veloce, { dim: 24, peso: 600 }) + testo(205, 300, L.breve, { dim: 24, peso: 600 }), 0);
      h += passo('<rect x="420" y="30" width="350" height="330" rx="26" fill="#ffe1e1" stroke="' + INK + '" stroke-width="4"/>' + tondo(595, 120, 58, "sangue") +
        testo(595, 220, L.sangue, { dim: 30 }) + testo(595, 262, L.lento, { dim: 24, peso: 600 }) + testo(595, 300, L.dura, { dim: 24, peso: 600 }), 1);
      return h;
    },

    /* cuore e polmoni: un unico giro. I polmoni caricano l'ossigeno, il cuore lo porta ai muscoli */
    cuorePolmoni: function (L) {
      var h = passo(tondo(150, 200, 78, "polmoni", "#4a90e2") + testo(150, 315, L.polmoni, { dim: 26, colore: "#2a6fc4" }) +
        freccia(20, 90, 90, 140, "#4a90e2") + testo(20, 70, L.aria, { dim: 22, ancora: "start", colore: "#2a6fc4" }), 0);
      h += passo(tondo(400, 200, 78, "cuore", "#e5484d") + testo(400, 315, L.cuore, { dim: 26, colore: "#c4421a" }), 0.7);
      h += passo(freccia(230, 170, 318, 170, "#e5484d", -20) + testo(275, 120, L.ossigeno, { dim: 20, colore: "#c4421a" }), 1.3);
      h += passo(tondo(650, 200, 78, "corsa") + testo(650, 315, L.muscoli, { dim: 26 }) +
        freccia(480, 170, 568, 170, "#e5484d", -20) + testo(525, 120, L.porta, { dim: 20, colore: "#c4421a" }), 1.9);
      h += passo(freccia(568, 240, 480, 240, "#4a90e2", -20) + freccia(318, 240, 230, 240, "#4a90e2", -20) +
        testo(400, 380, L.giro, { dim: 24, colore: "#2a6fc4" }), 2.6);
      return h;
    },

    /* parola nuova: cellula. Il corpo, la lente, i mattoncini */
    cellula: function (L) {
      var h = passo(sagoma(130, 250, 0.95) + testo(130, 385, L.corpo, { dim: 24 }), 0);
      h += passo('<circle cx="175" cy="150" r="26" fill="none" stroke="#c4421a" stroke-width="5"/>' +
        '<path d="M195 135 L430 40 M195 168 L430 360" stroke="#c4421a" stroke-width="3" stroke-dasharray="8 6"/>' + testo(300, 210, L.pelle, { dim: 22, colore: "#c4421a" }), 0.8);
      var c = '<clipPath id="lente-c"><circle cx="590" cy="200" r="165"/></clipPath><g clip-path="url(#lente-c)"><rect x="420" y="30" width="340" height="340" fill="#ffe9dc"/>';
      for (var r = 0; r < 6; r++) for (var q = 0; q < 6; q++) {
        var x = 440 + q * 62 + (r % 2) * 31, y = 50 + r * 58;
        c += '<rect x="' + x + '" y="' + y + '" width="56" height="52" rx="18" fill="#ffc9b3" stroke="' + INK + '" stroke-width="3"/>' +
          '<circle cx="' + (x + 28) + '" cy="' + (y + 26) + '" r="9" fill="#c4421a"/>';
      }
      c += '</g><circle cx="590" cy="200" r="165" fill="none" stroke="' + INK + '" stroke-width="7"/>';
      h += passo(c, 1.5);
      h += passo(testo(590, 392, L.cellule + " · " + L.mattoni, { dim: 26, colore: "#c4421a" }), 2.3);
      return h;
    },

    /* parola nuova: zuccheri. Cibo → zuccheri → muscoli → energia */
    zuccheri: function (L) {
      var h = passo(tondo(90, 90, 50, "cocco") + testo(90, 170, L.frutta, { dim: 22 }) +
        '<g transform="translate(90 245)"><path d="M-48 20 Q-50 -26 0 -28 Q50 -26 48 20 Z" fill="#e8b46a" stroke="' + INK + '" stroke-width="4"/><path d="M-20 -18 l8 18 M2 -22 l8 18 M22 -18 l8 18" stroke="' + INK + '" stroke-width="3"/></g>' + testo(90, 300, L.pane, { dim: 22 }) +
        '<g transform="translate(90 340)"><rect x="-28" y="-14" width="56" height="44" rx="10" fill="#f6c142" stroke="' + INK + '" stroke-width="4"/><rect x="-32" y="-24" width="64" height="12" rx="4" fill="#b98863" stroke="' + INK + '" stroke-width="3"/></g>' + testo(160, 360, L.miele, { dim: 22, ancora: "start" }), 0);
      h += passo(freccia(180, 200, 290, 200), 0.9);
      var cubi = "";
      [[330, 160], [390, 160], [360, 108], [330, 220], [390, 220]].forEach(function (c) {
        cubi += '<rect x="' + c[0] + '" y="' + c[1] + '" width="50" height="50" rx="6" fill="#fff" stroke="' + INK + '" stroke-width="4"/><path d="M' + (c[0] + 10) + ' ' + (c[1] + 12) + 'l8 0" stroke="#c4421a" stroke-width="4" stroke-linecap="round"/>';
      });
      h += passo(cubi + testo(385, 310, L.zuccheri, { dim: 30, colore: "#c4421a" }), 1.3);
      h += passo(freccia(460, 200, 560, 200) + tondo(630, 180, 62, "corsa") + testo(630, 275, L.muscolo, { dim: 24 }), 2);
      h += passo(tondo(730, 330, 40, "fulmine") + testo(660, 340, L.energia, { dim: 24, ancora: "end", colore: "#c4421a" }), 2.6);
      return h;
    },

    /* parola nuova: ossigeno. L'aria è un miscuglio */
    ossigeno: function (L) {
      var cx = 230, cy = 200, r = 150, a = -Math.PI / 2, b = a + Math.PI * 2 * 0.21;
      var h = passo('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#e6e1d6" stroke="' + INK + '" stroke-width="5"/>' + testo(cx - 30, cy + 70, L.altro, { dim: 26, colore: "#6b6258" }), 0);
      h += passo('<path d="M' + cx + " " + cy + "L" + (cx + r * Math.cos(a)) + " " + (cy + r * Math.sin(a)) + "A" + r + " " + r + " 0 0 1 " + (cx + r * Math.cos(b)) + " " + (cy + r * Math.sin(b)) + 'Z" fill="#6fb3ff" stroke="' + INK + '" stroke-width="5"/>' +
        testo(cx + 70, cy - 70, "O₂", { dim: 34, colore: "#fff" }) + testo(440, 70, L.ossigeno, { dim: 34, colore: "#2a6fc4", ancora: "start" }), 0.9);
      h += passo(freccia(440, 150, 540, 210, "#2a6fc4") + tondo(600, 250, 58, "fuoco"), 1.7);
      h += passo(freccia(470, 160, 690, 120, "#2a6fc4", 40) + tondo(730, 140, 50, "polmoni"), 2.3);
      return h;
    },

    /* parola nuova: evaporare. Il panno al sole */
    evapora: function (L) {
      var h = passo(tondo(660, 90, 60, "sole"), 0);
      h += passo('<path d="M140 250 H460 V300 H140 Z" fill="#9cc9ff" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M120 250 H480" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="200" cy="320" r="8" fill="#6fb3ff"/><circle cx="330" cy="330" r="8" fill="#6fb3ff"/>' + testo(300, 370, L.panno, { dim: 24 }), 0.6);
      var v = "";
      for (var i = 0; i < 4; i++) { var x = 180 + i * 80; v += '<path d="M' + x + ' 230 q-20 -30 0 -60 q20 -30 0 -60" fill="none" stroke="#7fa8d8" stroke-width="5" stroke-linecap="round" opacity="0.8"/>'; }
      h += passo(v + testo(300, 70, L.vapore, { dim: 26, colore: "#2a6fc4" }), 1.4);
      h += passo(tondo(600, 280, 50, "termometro") + freccia(600, 340, 600, 390, "#2a6fc4") + testo(670, 290, L.fresco, { dim: 22, ancora: "start", colore: "#2a6fc4" }), 2.2);
      return h;
    },

    /* parola nuova: millesimo di secondo */
    millesimo: function (L) {
      var h = passo('<rect x="60" y="150" width="680" height="70" rx="10" fill="#fff4cc" stroke="' + INK + '" stroke-width="5"/>' + testo(400, 120, L.secondo, { dim: 32 }), 0);
      var t = "";
      for (var i = 1; i < 100; i++) { var x = 60 + i * 6.8; t += '<path d="M' + x.toFixed(1) + " 150 V" + (i % 10 ? 172 : 200) + '" stroke="' + INK + '" stroke-width="' + (i % 10 ? 1 : 2.5) + '"/>'; }
      h += passo(t + testo(400, 260, L.pezzi, { dim: 26, colore: "#c4421a" }), 0.9);
      h += passo('<rect x="60" y="150" width="204" height="70" fill="#6fb3ff" opacity="0.45"/>' + tondo(162, 330, 46, "occhio") + testo(225, 340, L.ciglia, { dim: 22, ancora: "start" }), 1.8);
      return h;
    },

    /* il termostato del corpo */
    termostato: function (L) {
      var h = passo(tondo(400, 170, 80, "termometro") + testo(400, 290, "37 °C", { dim: 44, colore: "#c4421a" }), 0);
      h += passo(freccia(300, 170, 180, 170, "#e5484d") + testo(150, 110, L.caldo, { dim: 28, colore: "#e5484d" }) + tondo(130, 200, 44, "sole") + testo(130, 280, L.sudi, { dim: 24 }), 0.9);
      h += passo(freccia(500, 170, 620, 170, "#4a90e2") + testo(650, 110, L.freddo, { dim: 28, colore: "#4a90e2" }) + tondo(670, 200, 44, "fiocco") + testo(670, 280, L.tremi, { dim: 24 }), 1.7);
      h += passo(testo(400, 360, L.sempre, { dim: 26 }), 2.5);
      return h;
    },

    /* fuoco e corpo: tutti e due usano l'aria per "bruciare" */
    fuocoAria: function (L) {
      var h = passo(tondo(170, 170, 80, "fuoco") + testo(170, 290, L.legna, { dim: 24 }), 0);
      h += passo(testo(400, 120, "+", { dim: 60 }) + tondo(400, 190, 56, "polmoni") + testo(400, 280, L.aria, { dim: 26, colore: "#4a90e2" }), 0.8);
      h += passo(freccia(470, 190, 560, 190, INK) + tondo(640, 170, 80, "cuore") + testo(640, 290, L.corpo, { dim: 24 }), 1.6);
      h += passo(testo(400, 360, L.energia, { dim: 26, colore: "#c4421a" }), 2.4);
      return h;
    }
  };

  /* ===== livello 2: respiro e cuore ===== */
  function otreSvg(x, y, s, legato) {
    return '<g transform="translate(' + x + "," + y + ") scale(" + s + ')"><path d="M-14 -100C-80 -96 -96 0 -40 6Q0 16 40 6C96 0 80 -96 14 -100Z" fill="#a8703e" stroke="' + INK + '" stroke-width="5"/>' +
      '<rect x="-12" y="-124" width="24" height="28" fill="#8a5a34" stroke="' + INK + '" stroke-width="4"/>' +
      (legato ? '<path d="M-20 -108 L20 -104" stroke="#9aa8c0" stroke-width="8" stroke-linecap="round"/>' : "") + "</g>";
  }
  function nuvola(x, y, s, col) {
    return '<g transform="translate(' + x + "," + y + ") scale(" + s + ')"><path d="M-60 20a30 30 0 0 1 10-50a40 40 0 0 1 70-10a30 30 0 0 1 40 40a20 20 0 0 1-10 20z" fill="' + col + '" stroke="' + INK + '" stroke-width="4"/>' +
      '<circle cx="-10" cy="-4" r="5" fill="' + INK + '"/><circle cx="20" cy="-6" r="5" fill="' + INK + '"/><ellipse cx="46" cy="8" rx="8" ry="6" fill="#7a2a2a"/></g>';
  }
  function soffio(x, y, l, col) {
    return '<path d="M' + x + " " + y + "q" + l * 0.3 + " -14 " + l * 0.6 + " 0t" + l * 0.4 + ' 0" fill="none" stroke="' + (col || "#4a90e2") + '" stroke-width="5" stroke-linecap="round"/>';
  }
  function cuoreSvg(x, y, s, col) {
    return '<path transform="translate(' + x + "," + y + ") scale(" + s + ')" d="M0 26C-22 12-32 0-32-14a16 16 0 0 1 32-6 16 16 0 0 1 32 6c0 14-10 26-32 40z" fill="' + (col || "#e5484d") + '" stroke="' + INK + '" stroke-width="4"/>';
  }

  S.otre = function (L) {
    var h = passo(otreSvg(250, 330, 2.2, false) + testo(250, 385, L.pelle, { dim: 24 }), 0);
    h += passo(nuvola(560, 120, 0.9, "#cfe0ff") + nuvola(650, 250, 0.8, "#ffd8b0") + freccia(500, 190, 330, 200, "#4a90e2", -30) + testo(620, 360, L.dentro, { dim: 26, colore: "#2a6fc4" }), 0.9);
    h += passo(otreSvg(250, 330, 2.2, true) + testo(250, 40, L.filo, { dim: 24, colore: "#6a7a9a" }), 1.8);
    return h;
  };
  S.inspirare = function (L) {
    var h = passo(sagoma(400, 250, 1.05), 0);
    h += passo(freccia(170, 120, 360, 110, "#4a90e2") + testo(170, 80, L.dentro, { dim: 30, colore: "#2a6fc4" }), 0.7);
    h += passo(freccia(440, 110, 630, 120, "#c4421a") + testo(640, 80, L.fuori, { dim: 30, colore: "#c4421a" }), 1.5);
    return h;
  };
  S.anidride = function (L) {
    var h = passo(tondo(170, 200, 80, "polmoni") , 0);
    h += passo(freccia(290, 200, 470, 200, "#6b6258") + testo(380, 170, L.esce, { dim: 24 }), 0.7);
    var bolle = "";
    [[560, 150, 34], [640, 210, 42], [560, 270, 30], [700, 120, 26]].forEach(function (b) {
      bolle += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#d8d2c6" stroke="' + INK + '" stroke-width="4"/>' + testo(b[0], b[1] + 8, "CO₂", { dim: b[2] * 0.6, colore: "#6b6258" });
    });
    h += passo(bolle + testo(630, 350, L.scarto, { dim: 26, colore: "#6b6258" }), 1.3);
    return h;
  };
  S.timone = function (L) {
    var h = passo('<path d="M150 230 Q400 300 650 230 L700 170 L640 190 L160 190 L100 150 Z" fill="#a8703e" stroke="' + INK + '" stroke-width="5"/>' +
      '<path d="M380 190 V40" stroke="' + INK + '" stroke-width="8"/><path d="M300 50 H470 L450 170 H320 Z" fill="#f6eedc" stroke="' + INK + '" stroke-width="4"/>', 0);
    h += passo('<path d="M170 180 L90 330" stroke="#c4421a" stroke-width="12" stroke-linecap="round"/><ellipse cx="85" cy="340" rx="18" ry="40" transform="rotate(30 85 340)" fill="#c4421a" stroke="' + INK + '" stroke-width="4"/>' +
      testo(190, 360, L.timone, { dim: 30, colore: "#c4421a", ancora: "start" }), 0.8);
    h += passo(freccia(560, 330, 760, 300, "#2a6fc4", -30) + testo(650, 380, L.rotta, { dim: 24, colore: "#2a6fc4" }), 1.6);
    return h;
  };
  S.alMinuto = function (L) {
    var h = passo('<circle cx="200" cy="200" r="130" fill="#fff4cc" stroke="' + INK + '" stroke-width="6"/><path d="M200 200 V100 M200 200 L270 230" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' + testo(200, 375, L.minuto, { dim: 28 }), 0);
    var c = "";
    for (var i = 0; i < 8; i++) c += cuoreSvg(450 + (i % 4) * 85, 130 + Math.floor(i / 4) * 100, 0.9);
    h += passo(c + testo(580, 375, "… " + L.battiti, { dim: 28, colore: "#c4421a" }), 0.9);
    return h;
  };
  S.fiducia = function (L) {
    var h = passo(sagoma(250, 270, 0.95) + cuoreSvg(250, 160, 0.9) + testo(250, 390, L.paura, { dim: 26, colore: "#c4421a" }) +
      '<path d="M190 60l10 20M310 60l-10 20M250 40v24" stroke="#c4421a" stroke-width="5" stroke-linecap="round"/>', 0);
    h += passo(sagoma(470, 280, 0.85) + sagoma(600, 280, 0.85) + testo(535, 390, L.amici, { dim: 24, colore: "#2a6fc4" }) +
      freccia(420, 200, 320, 200, "#2a6fc4", 20), 1);
    return h;
  };
  S.scambio = function (L) {
    var h = passo(sagoma(400, 260, 1), 0);
    h += passo(freccia(120, 150, 350, 120, "#2a6fc4") + testo(110, 105, L.entra, { dim: 24, ancora: "start" }) +
      '<circle cx="170" cy="190" r="22" fill="#6fb3ff" stroke="' + INK + '" stroke-width="3"/>' + testo(200, 198, L.ossigeno, { dim: 22, ancora: "start", colore: "#2a6fc4" }), 0.6);
    h += passo(freccia(450, 120, 680, 150, "#6b6258") + testo(690, 105, L.esce, { dim: 24, ancora: "end" }) +
      '<circle cx="610" cy="200" r="22" fill="#d8d2c6" stroke="' + INK + '" stroke-width="3"/>' + testo(640, 208, L.anidride, { dim: 20, ancora: "start", colore: "#6b6258" }), 1.4);
    h += passo('<circle cx="610" cy="260" r="16" fill="#6fb3ff" stroke="' + INK + '" stroke-width="3"/>' + testo(635, 268, L.ancora, { dim: 20, ancora: "start", colore: "#2a6fc4" }), 2.2);
    return h;
  };
  S.comando = function (L) {
    var h = passo('<rect x="40" y="40" width="340" height="320" rx="26" fill="#e3f1ff" stroke="' + INK + '" stroke-width="4"/>' + tondo(210, 140, 62, "polmoni") +
      testo(210, 245, L.respiro, { dim: 32 }) + testo(210, 290, L.si, { dim: 24, colore: "#2a6fc4" }) + '<path d="M150 320 l25 25 l50 -55" stroke="#2fb27a" stroke-width="10" fill="none" stroke-linecap="round"/>', 0);
    h += passo('<rect x="420" y="40" width="340" height="320" rx="26" fill="#ffe1e1" stroke="' + INK + '" stroke-width="4"/>' + tondo(590, 140, 62, "cuore") +
      testo(590, 245, L.battito, { dim: 32 }) + testo(590, 290, L.no, { dim: 24, colore: "#c4421a" }), 1);
    return h;
  };
  S.graficoBattito = function (L) {
    var h = passo('<path d="M80 40 V340 H760" stroke="' + INK + '" stroke-width="5" fill="none"/>' + testo(90, 30, L.bpm, { dim: 20, ancora: "start" }), 0);
    h += passo('<path d="M80 270 H260" stroke="#e5484d" stroke-width="8" fill="none" stroke-linecap="round"/>' + testo(170, 380, L.fermo, { dim: 24 }), 0.5);
    h += passo('<path d="M260 270 Q300 270 320 110 H500" stroke="#e5484d" stroke-width="8" fill="none" stroke-linecap="round"/>' + testo(410, 380, L.rema, { dim: 24 }) + tondo(410, 200, 36, "corsa"), 1.1);
    h += passo('<path d="M500 110 Q560 110 600 220 Q650 270 740 270" stroke="#e5484d" stroke-width="8" fill="none" stroke-linecap="round"/>' + testo(640, 380, L.riposa, { dim: 24 }) + tondo(670, 160, 36, "luna"), 1.8);
    return h;
  };
  S.conta30 = function (L) {
    var h = passo('<path d="M60 300 Q200 240 360 250 L380 200 Q420 190 430 230 L440 300 Q300 340 60 340 Z" fill="#e8c4a6" stroke="' + INK + '" stroke-width="4"/>' +
      '<ellipse cx="300" cy="262" rx="34" ry="16" fill="#e5484d" opacity="0.6"/>' + testo(300, 210, L.polso, { dim: 28, colore: "#c4421a" }), 0);
    h += passo('<circle cx="600" cy="170" r="110" fill="#fff4cc" stroke="' + INK + '" stroke-width="6"/><path d="M600 170 V80 A90 90 0 0 1 600 260 Z" fill="#6fb3ff" opacity="0.6"/>' +
      testo(600, 320, L.secondi, { dim: 28 }) + testo(600, 375, L.per2, { dim: 40, colore: "#c4421a" }), 1);
    return h;
  };
  S.battitoNotte = function (L) {
    var h = passo('<rect x="40" y="40" width="340" height="320" rx="26" fill="#fff4cc" stroke="' + INK + '" stroke-width="4"/>' + tondo(210, 120, 50, "sole") +
      '<path d="M70 260 h40 l15 -50 l20 90 l20 -40 h40 l15 -50 l20 90 l20 -40 h60" stroke="#e5484d" stroke-width="6" fill="none" stroke-linejoin="round"/>' + testo(210, 340, L.giorno, { dim: 26 }), 0);
    h += passo('<rect x="420" y="40" width="340" height="320" rx="26" fill="#1d2a4a" stroke="' + INK + '" stroke-width="4"/>' + tondo(590, 120, 50, "luna") +
      '<path d="M450 260 h80 l15 -40 l20 70 l20 -30 h90 l15 -40 l20 70 l20 -30 h20" stroke="#ff8a8a" stroke-width="6" fill="none" stroke-linejoin="round"/>' + testo(590, 340, L.notte, { dim: 26, colore: "#fff" }), 0.9);
    h += passo(testo(400, 395, L.sempre, { dim: 26, colore: "#c4421a" }), 1.7);
    return h;
  };
  S.freno = function (L) {
    var h = passo('<path d="M80 300 Q200 60 320 300" fill="none" stroke="#4a90e2" stroke-width="10" stroke-linecap="round"/>' + testo(200, 350, L.dentro, { dim: 26, colore: "#2a6fc4" }), 0);
    h += passo('<path d="M320 300 Q500 40 700 300" fill="none" stroke="#c4421a" stroke-width="10" stroke-linecap="round"/>' + testo(510, 350, L.fuori, { dim: 26, colore: "#c4421a" }), 0.8);
    h += passo(cuoreSvg(700, 110, 1.4) + '<path d="M640 60 l-30 -20 M760 60 l30 -20" stroke="#2fb27a" stroke-width="6" stroke-linecap="round"/>' + testo(560, 395, L.cuore, { dim: 24 }), 1.6);
    return h;
  };

  /* ===== livello 3: emozioni ===== */
  function fumetto(x, y, l, t, col) {
    return '<rect x="' + (x - l / 2) + '" y="' + (y - 30) + '" width="' + l + '" height="60" rx="26" fill="' + (col || "#fff4cc") + '" stroke="' + INK + '" stroke-width="4"/>' + testo(x, y + 9, t, { dim: 24 });
  }
  S.papiro = function (L) {
    var g = "";
    [[150, 0], [200, -14], [250, 8]].forEach(function (q) {
      g += '<path d="M' + q[0] + " 330 Q" + (q[0] + q[1]) + " 220 " + (q[0] + q[1]) + ' 120" stroke="#4f8c4a" stroke-width="9" fill="none"/>';
      for (var i = -3; i <= 3; i++) g += '<path d="M' + (q[0] + q[1]) + " 120 l" + i * 13 + " " + (-44 + Math.abs(i) * 7) + '" stroke="#4f8c4a" stroke-width="5" stroke-linecap="round"/>';
    });
    var h = passo(g + '<path d="M80 335 H330" stroke="#4a90e2" stroke-width="8" stroke-linecap="round"/>' + testo(205, 382, L.pianta, { dim: 26 }), 0);
    h += passo(freccia(350, 210, 450, 210, "#c4421a") + '<rect x="490" y="100" width="230" height="210" fill="#f0dca6" stroke="' + INK + '" stroke-width="5"/><path d="M520 150 H690 M520 190 H690 M520 230 H650" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
      testo(605, 382, L.foglio, { dim: 26 }), 0.9);
    return h;
  };
  S.miraggio = function (L) {
    var h = passo(tondo(660, 80, 44, "sole") + sagoma(130, 250, 0.9) + '<path d="M40 350 H760" stroke="' + INK + '" stroke-width="5"/>', 0);
    h += passo('<ellipse cx="560" cy="330" rx="130" ry="20" fill="#6fb3ff" stroke="' + INK + '" stroke-width="3" stroke-dasharray="9 8"/>' + testo(560, 280, L.sembra, { dim: 26, colore: "#2a6fc4" }), 0.8);
    h += passo('<path d="M470 240 q14 -18 0 -36 M560 240 q14 -18 0 -36 M650 240 q14 -18 0 -36" stroke="#c4421a" stroke-width="6" fill="none" stroke-linecap="round"/>' + testo(560, 180, L.aria, { dim: 26, colore: "#c4421a" }), 1.6);
    return h;
  };
  S.nomadi = function (L) {
    function t(x) { return '<path d="M' + (x - 100) + " 270 L" + (x - 30) + " 150 Q" + x + " 168 " + (x + 30) + " 150 L" + (x + 100) + ' 270 Z" fill="#a5714e" stroke="' + INK + '" stroke-width="5"/><path d="M' + (x - 18) + " 270 L" + x + " 200 L" + (x + 24) + ' 270 Z" fill="' + INK + '"/>'; }
    var h = passo(t(180) + tondo(180, 85, 34, "sole") + testo(180, 330, L.estate, { dim: 26 }), 0);
    h += passo(freccia(300, 230, 490, 230, "#c4421a", 0) + tondo(395, 160, 36, "capra"), 0.8);
    h += passo(t(620) + tondo(620, 85, 34, "luna") + testo(620, 330, L.inverno, { dim: 26 }), 1.5);
    return h;
  };
  S.nomi = function (L) {
    var h = passo(sagoma(400, 260, 0.95) + fumetto(400, 52, 190, L.male, "#e3ddd0"), 0), n = L.nomi || [];
    var g = "";
    [[150, 120], [650, 120], [130, 230], [670, 230], [160, 340]].forEach(function (q, i) { if (n[i]) g += fumetto(q[0], q[1], 200, n[i], ["#cfe0ff", "#d8e8d0", "#ffe0b8", "#ffd0c8", "#f3d6ec"][i]); });
    h += passo(g, 0.8);
    return h;
  };
  S.corpoPaura = function (L) {
    var h = passo(sagoma(400, 250, 1.1), 0);
    h += passo(cuoreSvg(412, 150, 0.8) + freccia(560, 100, 450, 140, "#c4421a") + testo(570, 100, L.cuore, { ancora: "start", dim: 24, colore: "#c4421a" }), 0.6);
    h += passo('<circle cx="323" cy="228" r="13" fill="#4a90e2" stroke="' + INK + '" stroke-width="3"/>' + testo(290, 215, L.mani, { ancora: "end", dim: 24, colore: "#2a6fc4" }), 1.2);
    h += passo('<circle cx="400" cy="215" r="15" fill="#2fb27a" stroke="' + INK + '" stroke-width="3"/>' + freccia(560, 220, 425, 216, "#2f7a4e") + testo(570, 228, L.pancia, { ancora: "start", dim: 24, colore: "#2f7a4e" }), 1.8);
    h += passo('<circle cx="372" cy="330" r="13" fill="#9a6a2a" stroke="' + INK + '" stroke-width="3"/>' + testo(340, 336, L.gambe, { ancora: "end", dim: 24, colore: "#7a4e14" }), 2.4);
    return h;
  };
  S.allarme = function (L) {
    function sirena(x) { return '<path d="M' + (x - 44) + " 170 V130 a44 44 0 0 1 88 0 V170 Z" + '" fill="#e5484d" stroke="' + INK + '" stroke-width="5"/><rect x="' + (x - 60) + '" y="170" width="120" height="24" rx="6" fill="#8a8aa0" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M' + (x - 80) + " 100 l-22 -16 M" + (x + 80) + " 100 l22 -16 M" + x + ' 66 v-26" stroke="#c4421a" stroke-width="6" stroke-linecap="round"/>'; }
    var h = passo(sirena(200) + tondo(200, 265, 44, "fuoco") + testo(200, 350, L.vero, { dim: 28, colore: "#c4421a" }), 0);
    h += passo(sirena(600) + tondo(600, 265, 44, "foglia") + testo(600, 350, L.falso, { dim: 28, colore: "#2f7a4e" }), 0.9);
    h += passo(tondo(400, 200, 46, "occhio") + testo(400, 290, L.controlla, { dim: 26 }), 1.7);
    return h;
  };
  S.sete = function (L) {
    var h = passo(tondo(90, 80, 40, "sole") + sagoma(260, 245, 0.92) + '<g transform="translate(330,110) scale(.6)">' + window.Icone.svgInterno("goccia") + '</g><g transform="translate(160,170) scale(.5)">' + window.Icone.svgInterno("goccia") + "</g>" + testo(260, 384, L.sudore, { dim: 24, colore: "#2a6fc4" }), 0);
    h += passo(freccia(400, 180, 520, 180, "#c4421a") + '<path d="M570 110 h120 l-14 170 h-92 z" fill="#e3f1ff" stroke="' + INK + '" stroke-width="5"/><path d="M577 180 h106 l-9 92 h-88 z" fill="#6fb3ff"/>' + testo(620, 330, L.sete, { dim: 24, colore: "#c4421a" }), 0.9);
    return h;
  };
  S.ondaEmozione = function (L) {
    var h = passo('<path d="M70 40 V330 H760" stroke="' + INK + '" stroke-width="5" fill="none"/>' + testo(740, 370, L.tempo, { dim: 22, ancora: "end" }), 0);
    h += passo('<path d="M80 310 C190 300 210 80 320 80" stroke="#c4421a" stroke-width="10" fill="none" stroke-linecap="round"/>' + testo(150, 190, L.sale, { dim: 26, colore: "#c4421a" }) + testo(330, 55, L.alto, { dim: 26 }), 0.7);
    h += passo('<path d="M320 80 C430 80 450 290 560 305 C610 310 620 250 660 250 C700 250 700 312 750 314" stroke="#2a6fc4" stroke-width="10" fill="none" stroke-linecap="round"/>' + testo(530, 190, L.scende, { dim: 26, colore: "#2a6fc4" }), 1.6);
    return h;
  };
  S.prepara = function (L) {
    var h = passo(tondo(140, 130, 56, "cuore") + testo(140, 225, L.cuore, { dim: 26 }), 0);
    h += passo(freccia(210, 130, 330, 130, "#e5484d") + tondo(400, 130, 56, "corsa") + testo(400, 225, L.muscoli, { dim: 26 }), 0.7);
    h += passo('<rect x="60" y="280" width="680" height="34" rx="17" fill="' + CARTA + '" stroke="' + INK + '" stroke-width="4"/><rect x="62" y="282" width="330" height="30" rx="15" fill="#9cd6a8"/><rect x="560" y="282" width="178" height="30" rx="15" fill="#f0a090"/>' +
      testo(225, 360, L.poca, { dim: 26, colore: "#2f7a4e" }) + testo(650, 360, L.troppa, { dim: 26, colore: "#c4421a" }), 1.5);
    return h;
  };
  S.dire = function (L) {
    var h = passo(sagoma(110, 260, 0.75) + sagoma(230, 260, 0.75) + tondo(170, 60, 40, "parola") + testo(170, 385, L.parla, { dim: 26 }), 0);
    h += passo(tondo(430, 190, 74, "libro") + testo(430, 385, L.scrivi, { dim: 26 }), 0.8);
    h += passo(tondo(660, 190, 74, "vento") + testo(660, 385, L.respira, { dim: 26 }), 1.5);
    return h;
  };

  /* ---------- livello 4 ---------- */
  function mais(x, y, s) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><path d="M-6 58 C-40 30 -34 -6 -20 -20 C-22 14 -8 40 0 58 C8 40 22 14 20 -20 C34 -6 40 30 6 58 Z" fill="#8fbf6a" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<ellipse cx="0" cy="-10" rx="19" ry="46" fill="#f2c23a" stroke="' + INK + '" stroke-width="4"/><path d="M-17 -26h34M-19 -10h38M-17 6h34M-7 -52v84M7 -52v84" stroke="#b9861c" stroke-width="2.5"/></g>';
  }
  S.altopiano = function (L) {
    var h = passo('<path d="M40 340 L190 340 L270 170 L560 170 L640 340 L760 340" fill="#cfe0b0" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/><path d="M20 340 L110 220 L190 340 M610 340 L690 200 L780 340" fill="#b8c79a" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>', 0);
    h += passo('<path d="M275 160 H555" stroke="#c4421a" stroke-width="8" stroke-linecap="round"/>' + testo(415, 135, L.piatto, { dim: 28, colore: "#c4421a" }), 0.7);
    h += passo(freccia(415, 335, 415, 190, "#2a6fc4") + testo(440, 280, L.alto, { dim: 28, colore: "#2a6fc4", ancora: "start" }), 1.4);
    return h;
  };
  S.macina = function (L) {
    var h = passo(mais(120, 150, 1) + testo(120, 260, L.chicchi, { dim: 28 }), 0);
    h += passo('<path d="M260 250 Q400 300 560 230 L545 270 Q400 335 275 290 Z" fill="#a9a29a" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/><path d="M300 290 L285 350 M530 275 L545 350" stroke="' + INK + '" stroke-width="12" stroke-linecap="round"/><rect x="330" y="205" width="150" height="44" rx="22" fill="#c9c2b8" stroke="' + INK + '" stroke-width="5"/>', 0.6);
    h += passo(freccia(340, 170, 470, 170, "#c4421a") + freccia(470, 145, 340, 145, "#c4421a"), 1.2);
    h += passo('<path d="M600 330 Q670 230 740 330 Z" fill="#f7e6ae" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' + testo(670, 372, L.farina, { dim: 28 }), 1.8);
    return h;
  };
  S.cibo = function (L) {
    var h = passo(mais(400, 180, 1.25) + freccia(340, 180, 220, 180, "#e08a2a") + tondo(140, 160, 62, "corsa") + testo(140, 275, L.energia, { dim: 32, colore: "#b45f10" }) + testo(140, 312, L.muovi, { dim: 24, peso: 600 }), 0);
    h += passo(freccia(460, 180, 580, 180, "#2f7a4e") + tondo(660, 160, 62, "mano") + '<path d="M632 128 l28 28 m0 -28 l-28 28" stroke="#c4421a" stroke-width="7" stroke-linecap="round"/>' + testo(660, 275, L.materiali, { dim: 32, colore: "#2f7a4e" }) + testo(660, 312, L.ripara, { dim: 24, peso: 600 }), 0.7);
    return h;
  };
  S.pasto = function (L) {
    var assi = '<path d="M80 60 V330 H750" stroke="' + INK + '" stroke-width="5" fill="none"/>';
    var h = passo(assi + testo(90, 45, L.energia, { dim: 24, ancora: "start" }) + testo(745, 370, L.tempo, { dim: 24, ancora: "end" }) + '<path d="M90 310 C180 170 260 150 380 155 S620 200 720 260" stroke="#2f7a4e" stroke-width="10" fill="none" stroke-linecap="round"/>' + testo(560, 150, L.insieme, { dim: 28, colore: "#2f7a4e" }), 0);
    h += passo('<path d="M90 310 C120 90 170 60 210 95 S260 300 330 312 H720" stroke="#e08a2a" stroke-width="8" stroke-dasharray="4 16" fill="none" stroke-linecap="round"/>' + testo(230, 80, L.solo, { dim: 28, colore: "#b45f10", ancora: "start" }), 0.7);
    return h;
  };
  S.fameScala = function (L) {
    var h = passo('<path d="M80 150 Q400 90 720 150 L700 215 Q400 155 100 215 Z" fill="' + CARTA + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<circle cx="150" cy="168" r="24" fill="#e08a5a" stroke="' + INK + '" stroke-width="4"/><circle cx="400" cy="143" r="24" fill="#8fcf8a" stroke="' + INK + '" stroke-width="4"/><circle cx="650" cy="168" r="24" fill="#d8b45a" stroke="' + INK + '" stroke-width="4"/>' +
      testo(150, 80, L.fame, { dim: 32 }) + testo(400, 65, L.bene, { dim: 32 }) + testo(650, 80, L.sazio, { dim: 32 }), 0);
    h += passo([60, 105, 80, 120, 70].map(function (a, i) { return '<rect x="' + (240 + i * 68) + '" y="' + (345 - a) + '" width="44" height="' + a + '" rx="8" fill="#e08a5a" stroke="' + INK + '" stroke-width="4"/>'; }).join("") + testo(400, 385, L.cambia, { dim: 28 }), 0.7);
    return h;
  };
  S.panciaTesta = function (L) {
    var h = passo(sagoma(400, 210, 1.15) + tondo(170, 90, 54, "cervello") + testo(170, 180, L.cervello, { dim: 30 }) + '<circle cx="170" cy="280" r="50" fill="#f3b9a0" stroke="' + INK + '" stroke-width="5"/><path d="M150 262 q40 -14 38 10 q-4 16 -30 14 q-22 4 -8 20 q18 12 38 -2" fill="none" stroke="#a5432a" stroke-width="7" stroke-linecap="round"/>' + testo(170, 368, L.pancia, { dim: 30 }) +
      freccia(232, 110, 232, 260, "#2a6fc4", 40) + freccia(108, 260, 108, 110, "#c4421a", -40), 0);
    function ala(x, y) { return '<g transform="translate(' + x + " " + y + ')"><path d="M0 0 C-14 -34 -46 -30 -38 -4 C-46 22 -14 26 0 0 C14 -34 46 -30 38 -4 C46 22 14 26 0 0" fill="#f2c23a" stroke="' + INK + '" stroke-width="4"/><path d="M0 -14V16" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/></g>'; }
    h += passo(ala(610, 90) + ala(690, 130) + testo(650, 200, L.farfalle, { dim: 30 }) + '<path d="M560 290 C620 250 690 330 650 335 C610 340 640 250 740 295" stroke="#a5432a" stroke-width="10" fill="none" stroke-linecap="round"/>' + testo(650, 378, L.nodo, { dim: 30 }), 0.7);
    return h;
  };
  S.acquaCorpo = function (L) {
    var h = passo(sagoma(200, 200, 1.3) + '<rect x="60" y="200" width="280" height="180" rx="20" fill="#6fb3ff" opacity="0.45"/>' + testo(200, 392, L.acqua, { dim: 34, colore: "#2a6fc4" }), 0);
    h += passo([["sole", L.sudore, 80], ["goccia", L.pipi, 200], ["vento", L.respiro, 320]].map(function (q) { return freccia(360, 200, 500, q[2], "#2a6fc4") + tondo(560, q[2], 42, q[0]) + testo(620, q[2] + 10, q[1], { dim: 32, ancora: "start" }); }).join(""), 0.7);
    return h;
  };
  S.calmaPasto = function (L) {
    var h = passo('<path d="M90 190 H330 Q320 300 210 300 Q100 300 90 190 Z" fill="#c9824f" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round"/><path d="M150 165 q-16 -26 0 -50 M210 165 q-16 -26 0 -50 M270 165 q-16 -26 0 -50" stroke="#c4421a" stroke-width="7" fill="none" stroke-linecap="round"/>' + testo(210, 365, L.sapore, { dim: 32 }), 0);
    h += passo(freccia(360, 220, 450, 220) + tondo(530, 210, 60, "orologio") + testo(530, 325, L.tempo, { dim: 28 }) + tondo(690, 210, 56, "cuore") + testo(690, 325, L.sazio, { dim: 28 }), 0.7);
    return h;
  };

  window.Schemi = {
    svg: function (nome, etichette, o) {
      k = 0; indice = 0; opz = o || {};
      return '<svg class="schema" viewBox="0 0 800 400" aria-hidden="true">' + (S[nome] ? S[nome](etichette || {}) : "") + "</svg>";
    }
  };
})();
