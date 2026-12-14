/*
 * Livello 2 — le tre prove "platform" sul mare (motore: js/avventura.js, stesse regole del livello 1).
 * Novità rispetto al livello 1:
 *  - sfondo "mare": acqua fino all'orizzonte, scogli o ponte di legno; le buche sono mare aperto;
 *  - zattere che galleggiano (e affondano un po' quando ci sali);
 *  - raffiche di vento che spingono di lato (prima arriva l'avviso);
 *  - ondate che attraversano il tratto: si saltano;
 *  - gabbiani che si tuffano, meduse che salgono dall'acqua (non ci si salta sopra);
 *  - otri come molle, reti da tagliare col remo, ricci di mare, lanterne dove si riparte;
 *  - lampi (fanno paura: l'agitazione sale) e pioggia;
 *  - il RESPIRO: un tasto in più. Tenendolo premuto Ulisse si ferma ed espira piano:
 *    la calma torna in fretta, il fiato pure, e le raffiche lo spostano meno.
 *    Se resta troppo agitato troppo a lungo, perde un cuore.
 *
 * Campi nuovi: sfondo "mare", terreno "scogli" | "ponte", raffiche [{da, a, forza, periodo, durata, ritardo}],
 *  ondate [{da, a, periodo, vel}], lampi (secondi tra un lampo e l'altro), pioggia, molleStile "otre",
 *  fuochiStile "lanterna", spineStile "ricci", roviStile "reti", piattaforme tipo "zattera", nemici gabbiano | medusa.
 */
(function () {
  "use strict";

  function fila(da, a, passo, y) { var r = []; for (var x = da; x <= a; x += passo) r.push([x, y]); return r; }
  function arco(cx, y, n) { var r = []; for (var i = 0; i < n; i++) { var f = i / (n - 1); r.push([cx - 120 + f * 240, y - Math.sin(f * Math.PI) * 130]); } return r; }

  var COMUNE = { sfondo: "mare", molleStile: "otre", fuochiStile: "lanterna", spineStile: "ricci", roviStile: "reti",
    testoSalvato: "LANTERNA ACCESA", testoFreddo: "FREDDO E BAGNATO! Cerca una lanterna", testoPiume: "PIUME DI GABBIANO: DOPPIO SALTO!" };
  function con(o) { var r = {}; Object.keys(COMUNE).forEach(function (k) { r[k] = COMUNE[k]; }); Object.keys(o).forEach(function (k) { r[k] = o[k]; }); return r; }

  window.AVVENTURE2 = {

    /* 1 — Il porto di Eolo (facile): zattere, le prime raffiche, un gabbiano.
       Il corpo: fiato, calma e il nuovo tasto del respiro. */
    porto: con({
      inizio: 520, fine: 5600, larghezza: 5900, traguardo: "nave", ora: 1, cuori0: 5, corpo: ["fiato", "calma", "respiro"], terreno: "scogli",
      buche: [[1200, 1560], [2900, 3420], [4400, 4640]],
      piattaforme: [
        { x: 1290, y: 700, w: 170, tipo: "zattera", ph: 0, ampX: 30 },
        { x: 2980, y: 700, w: 160, tipo: "zattera", ph: 1.2, ampX: 26 },
        { x: 3200, y: 690, w: 160, tipo: "zattera", ph: 2.1, ampX: 30 },
        { x: 2200, y: 610, w: 180 }
      ],
      muri: [{ x: 1900, h: 120, w: 110 }],
      rovi: [{ x: 3800, w: 90, h: 160 }],
      spine: [[2500, 2600]],
      molle: [{ x: 4250, y: 770 }],
      raffiche: [{ da: 1800, a: 2800, forza: -900, periodo: 5, durata: 1.6, ritardo: 1 }],
      nemici: [
        { tipo: "granchio", x: 2300, y: 610, da: 2220, a: 2360, vel: 0.6 },
        { tipo: "gabbiano", x: 3700, y: 470, da: 3500, a: 4100, vel: 0.8 },
        { tipo: "granchio", x: 5000, da: 4900, a: 5150, vel: 0.8 }
      ],
      semi: [].concat(fila(700, 1100, 80, 700), arco(1380, 600, 5), fila(1700, 1850, 75, 700), fila(2220, 2360, 70, 530),
        arco(3200, 580, 5), fila(3600, 3700, 50, 700), fila(4700, 4950, 80, 700)),
      frammenti: [[2290, 450], [3300, 470], [4250, 230]],
      cuori: [[1900, 560]],
      frutti: [[2700, 640], [4800, 640]]
    }),

    /* 2 — Gli scogli (media): ondate da saltare, meduse nelle buche, scogli che crollano, lanterne.
       Il corpo: fiato, calma, respiro. */
    scogli: con({
      inizio: 520, fine: 6200, larghezza: 6500, traguardo: "nave", ora: 1.6, cuori0: 4, corpo: ["fiato", "calma", "respiro"], terreno: "scogli", crolla: 1,
      buche: [[1100, 1500], [2700, 3200], [4600, 4980]],
      piattaforme: [
        { x: 1160, y: 680, w: 150, tipo: "crolla" },
        { x: 1340, y: 620, w: 150, tipo: "zattera", ph: 0.6 },
        { x: 2760, y: 690, w: 150, tipo: "zattera", ph: 0.2, ampX: 24 },
        { x: 2990, y: 640, w: 150, tipo: "crolla" },
        { x: 2880, y: 430, w: 130 },
        { x: 4660, y: 670, w: 160, tipo: "mobile", ampX: 60, periodo: 3.4 },
        { x: 5400, y: 600, w: 160 }
      ],
      muri: [{ x: 3700, h: 170, w: 120 }],
      rovi: [{ x: 4300, w: 90, h: 160 }],
      spine: [[2100, 2200], [5150, 5250]],
      molle: [{ x: 3550, y: 770 }],
      ondate: [{ da: 1600, a: 2600, periodo: 4.2, vel: 520 }, { da: 5000, a: 6000, periodo: 4.6, vel: 560 }],
      raffiche: [{ da: 3300, a: 4500, forza: 800, periodo: 6, durata: 1.8, ritardo: 2 }],
      nemici: [
        { tipo: "medusa", x: 1300, y: 900, vel: 0.8 },
        { tipo: "gabbiano", x: 2300, y: 470, da: 1900, a: 2600, vel: 0.9 },
        { tipo: "medusa", x: 3100, y: 900, vel: 1 },
        { tipo: "riccio", x: 4000, da: 3900, a: 4150, vel: 0.7 },
        { tipo: "medusa", x: 4800, y: 900, vel: 0.9 }
      ],
      fuochi: [1700, 3400, 5100],
      semi: [].concat(fila(700, 1000, 75, 700), arco(1300, 560, 5), fila(1700, 2000, 75, 640), arco(2950, 520, 5),
        fila(3800, 3800, 1, 570), fila(4700, 4880, 60, 580), fila(5420, 5540, 60, 520)),
      frammenti: [[1420, 470], [2940, 330], [5480, 420]],
      cuori: [[3700, 560]],
      frutti: [[2450, 640], [4450, 640]]
    }),

    /* 3 — La tempesta (difficile, ma con aiuti): lampi che spaventano, pioggia, raffiche forti, ondate.
       Si deve respirare per non andare nel panico. Piume di gabbiano per il doppio salto. */
    tempesta: con({
      inizio: 520, fine: 6800, larghezza: 7100, traguardo: "nave", ora: 2.5, buio: 0.25, cuori0: 4, corpo: ["fiato", "calma", "calore", "respiro"], terreno: "ponte", freddo: 0.028,
      crolla: 1, lampi: 6, pioggia: true,
      buche: [[1500, 1880], [3100, 3500], [4900, 5300]],
      piattaforme: [
        { x: 820, y: 640, w: 180 },
        { x: 1580, y: 680, w: 150, tipo: "zattera", ph: 0.4 },
        { x: 3180, y: 690, w: 160, tipo: "zattera", ph: 1.4, ampX: 30 },
        { x: 4000, y: 500, w: 170 },
        { x: 4980, y: 640, w: 150, tipo: "crolla" }
      ],
      muri: [{ x: 2500, h: 330, w: 130 }, { x: 5800, h: 200, w: 120 }],
      rovi: [{ x: 3800, w: 90, h: 160 }],
      spine: [[4500, 4600]],
      molle: [{ x: 4150, y: 770 }],
      raffiche: [{ da: 900, a: 2400, forza: -1000, periodo: 5.5, durata: 1.8, ritardo: 2.5 }, { da: 5400, a: 6700, forza: -1100, periodo: 5, durata: 2 }],
      ondate: [{ da: 2700, a: 3050, periodo: 3.6, vel: 480 }],
      nemici: [
        { tipo: "granchio", x: 2200, da: 2080, a: 2350, vel: 0.8 },
        { tipo: "gabbiano", x: 3600, y: 460, da: 3400, a: 4200, vel: 1 },
        { tipo: "medusa", x: 5100, y: 900, vel: 0.9 },
        { tipo: "riccio", x: 6200, da: 6100, a: 6350, vel: 0.8 }
      ],
      piume: [900, 540],
      fuochi: [700, 2050, 3000, 4300, 5550],
      semi: [].concat(fila(1000, 1400, 80, 700), arco(1690, 560, 5), fila(2500, 2500, 1, 380), arco(3300, 560, 5),
        fila(4000, 4140, 70, 430), arco(5100, 560, 5), fila(5900, 6100, 70, 700)),
      frammenti: [[2500, 280], [4080, 230], [5800, 480]],
      cuori: [[2750, 600]],
      frutti: [[2800, 640], [5600, 640]]
    })
  };
})();
