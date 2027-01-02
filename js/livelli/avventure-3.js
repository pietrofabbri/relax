/*
 * Livello 3: le prove a piattaforme nel deserto (motore: js/avventura.js, stesse regole dei livelli 1 e 2).
 * Novità:
 *  - sfondo "deserto": sabbia e dune; le buche sono spaccature nella roccia (o acqua, con acqua: true);
 *  - OMBRE: nel buio fanno salire l'agitazione; fermandosi a respirare si vede che cosa sono davvero;
 *  - luceCalma: il cerchio di luce è grande quanto la calma;
 *  - ondate di sabbia, sabbia nel vento, scorpioni (si saltano) e falchi.
 */
(function () {
  "use strict";

  function fila(da, a, passo, y) { var r = []; for (var x = da; x <= a; x += passo) r.push([x, y]); return r; }
  function arco(cx, y, n) { var r = []; for (var i = 0; i < n; i++) { var f = i / (n - 1); r.push([cx - 120 + f * 240, y - Math.sin(f * Math.PI) * 130]); } return r; }

  var T = window.TESTI.avventura;
  var COMUNE = { sfondo: "deserto", corpo: ["fiato", "calma", "respiro"], fuochiStile: "lanterna", testoSalvato: T.salvatoLanterna, testoPiume: T.piumeFalco };
  function con(o) { return Object.assign({}, COMUNE, o); }

  window.AVVENTURE3 = {

    /* 1. Le dune di notte (facile): la luce dipende dalla calma, tre ombre da svelare */
    dune: con({
      inizio: 520, fine: 5600, larghezza: 5900, traguardo: "tenda", ora: 3, luceCalma: true, cuori0: 5,
      buche: [[1250, 1480], [2900, 3180], [4350, 4600]],
      piattaforme: [
        { x: 2030, y: 610, w: 190 },
        { x: 2960, y: 690, w: 170 },
        { x: 3650, y: 590, w: 190 },
        { x: 4400, y: 690, w: 160 }
      ],
      muri: [{ x: 1760, h: 110, w: 110 }],
      ombre: [{ x: 1020, cosa: "cespuglio" }, { x: 2550, cosa: "sasso" }, { x: 4900, cosa: "tenda" }],
      nemici: [
        { tipo: "granchio", aspetto: "scorpione", x: 2250, da: 2150, a: 2400, vel: 0.6 },
        { tipo: "granchio", aspetto: "scorpione", x: 3950, da: 3860, a: 4150, vel: 0.7 }
      ],
      fuochi: [1600, 3350],
      semi: [].concat(fila(700, 940, 80, 700), arco(1365, 590, 5), fila(2050, 2200, 70, 530), arco(3045, 580, 5),
        fila(3670, 3820, 70, 510), arco(4475, 580, 5), fila(5080, 5320, 80, 700)),
      frammenti: [[2120, 440], [3740, 420], [4480, 440]],
      cuori: [[2700, 620]],
      frutti: [[4200, 640]]
    }),

    /* 2. L'oasi (media): di giorno, con acqua, rocce che crollano e falchi */
    oasi: con({
      inizio: 520, fine: 6000, larghezza: 6300, traguardo: "tenda", ora: 1, acqua: true, cuori0: 4, crolla: 1,
      buche: [[1150, 1560], [2700, 3180], [4500, 4900]],
      piattaforme: [
        { x: 1210, y: 690, w: 150, tipo: "zattera", ph: 0.4, ampX: 24 },
        { x: 1390, y: 640, w: 140, tipo: "crolla" },
        { x: 2760, y: 690, w: 150, tipo: "zattera", ph: 1.2, ampX: 24 },
        { x: 2970, y: 640, w: 150, tipo: "crolla" },
        { x: 3650, y: 600, w: 190 },
        { x: 4570, y: 670, w: 170, tipo: "mobile", ampX: 60, periodo: 3.6 }
      ],
      muri: [{ x: 2100, h: 160, w: 120 }],
      palme: [2450, 5250],
      nemici: [
        { tipo: "gabbiano", aspetto: "falco", x: 2400, y: 460, da: 2200, a: 2650, vel: 0.8 },
        { tipo: "granchio", aspetto: "scorpione", x: 3450, da: 3300, a: 3600, vel: 0.8 },
        { tipo: "gabbiano", aspetto: "falco", x: 4150, y: 460, da: 3950, a: 4400, vel: 0.9 },
        { tipo: "granchio", aspetto: "scorpione", x: 5500, da: 5400, a: 5700, vel: 0.9 }
      ],
      fuochi: [1700, 3280, 5050],
      semi: [].concat(fila(700, 1000, 75, 700), arco(1360, 550, 5), fila(1850, 2000, 75, 700), arco(2940, 550, 5),
        fila(3670, 3820, 70, 520), arco(4700, 560, 5), fila(5150, 5350, 70, 700)),
      frammenti: [[2160, 430], [3740, 430], [4700, 400]],
      cuori: [[3260, 600]],
      frutti: [[2560, 640], [5100, 640]]
    }),

    /* 3. La tempesta di sabbia (difficile, ma con aiuti): raffiche, onde di sabbia, piume per il doppio salto */
    sabbia: con({
      inizio: 520, fine: 6400, larghezza: 6700, traguardo: "porta", ora: 1.9, cuori0: 4, crolla: 1, sabbia: 0.8, luceCalma: true,
      buche: [[1450, 1760], [3150, 3500], [4850, 5200]],
      piattaforme: [
        { x: 820, y: 640, w: 180 },
        { x: 1520, y: 690, w: 160 },
        /* anche senza le piume si supera il muro alto */
        { x: 2230, y: 620, w: 190 },
        { x: 3230, y: 690, w: 170 },
        { x: 3950, y: 500, w: 180 },
        { x: 4930, y: 660, w: 170, tipo: "crolla" }
      ],
      muri: [{ x: 2500, h: 300, w: 130 }, { x: 5700, h: 190, w: 120 }],
      /* la seconda raffica comincia dopo il muretto: ombra, salto e vento insieme bloccavano chi gioca */
      raffiche: [{ da: 1850, a: 2450, forza: -900, periodo: 5.5, durata: 1.6, ritardo: 2 }, { da: 5860, a: 6250, forza: -850, periodo: 5.4, durata: 1.5 }],
      ondate: [{ da: 3550, a: 4700, periodo: 4.6, vel: 500 }],
      ombre: [{ x: 2900, cosa: "palma" }, { x: 5480, cosa: "sasso" }],
      nemici: [
        { tipo: "granchio", aspetto: "scorpione", x: 2150, da: 2050, a: 2300, vel: 0.8 },
        { tipo: "gabbiano", aspetto: "falco", x: 4300, y: 450, da: 4100, a: 4650, vel: 1 }
      ],
      piume: [900, 540],
      fuochi: [1900, 3000, 4720],
      semi: [].concat(fila(1050, 1350, 75, 700), arco(1600, 580, 5), arco(3315, 580, 5), fila(3970, 4110, 70, 430),
        arco(5015, 560, 5), fila(5900, 6150, 80, 700)),
      frammenti: [[2560, 320], [4040, 250], [5760, 470]],
      cuori: [[2720, 600]],
      frutti: [[2800, 640], [5320, 640]]
    })
  };
})();
