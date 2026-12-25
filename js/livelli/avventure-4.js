/*
 * Livello 4: le prove a piattaforme (motore: js/avventura.js, campi spiegati in avventure-1.js).
 *  sentiero (facile), api (media), altopiano (con il vento e il respiro), viaggio (sfida finale, se il ragazzo la sceglie).
 *  - sfondo "campo": erba e monti (js/arte-campo.js); le buche sono fossi.
 */
(function () {
  "use strict";

  function fila(da, a, passo, y) { var r = []; for (var x = da; x <= a; x += passo) r.push([x, y]); return r; }
  function arco(cx, y, n) { var r = []; for (var i = 0; i < n; i++) { var f = i / (n - 1); r.push([cx - 120 + f * 240, y - Math.sin(f * Math.PI) * 130]); } return r; }
  function con(o) { return Object.assign({ sfondo: "campo", corpo: ["fiato"], testoPiume: window.TESTI.avventura.piumePappagallo, traguardo: "capanna" }, o); }

  window.AVVENTURE4 = {

    sentiero: con({
      inizio: 520, fine: 5100, larghezza: 5400, ora: 1, cuori0: 5,
      buche: [[1200, 1370], [2650, 2860], [4050, 4260]],
      piattaforme: [{ x: 1900, y: 630, w: 190 }, { x: 2690, y: 670, w: 140 }, { x: 3400, y: 620, w: 200 }],
      muri: [{ x: 1700, h: 110, w: 110 }],
      molle: [{ x: 4600, y: 770 }],
      nemici: [
        { tipo: "granchio", aspetto: "armadillo", x: 2250, da: 2180, a: 2420, vel: 0.6 },
        { tipo: "granchio", aspetto: "armadillo", x: 3750, da: 3650, a: 3900, vel: 0.7 }
      ],
      fuochi: [2050, 3560],
      semi: [].concat(fila(720, 1020, 75, 700), arco(1285, 600, 5), fila(1920, 2070, 70, 550), arco(2755, 570, 5), fila(3420, 3570, 70, 540), arco(4155, 600, 5), fila(4750, 4950, 70, 700)),
      frammenti: [[1995, 440], [3500, 430], [4660, 270]],
      cuori: [[3500, 550]],
      frutti: [[2520, 640], [4400, 640]]
    }),

    api: con({
      inizio: 520, fine: 5700, larghezza: 6000, ora: 1.2, cuori0: 4, crolla: 1, corpo: ["fiato", "calma", "respiro"],
      buche: [[1150, 1520], [2900, 3300], [4500, 4780]],
      piattaforme: [
        { x: 1240, y: 680, w: 180, tipo: "mobile", ampX: 60, periodo: 4 },
        { x: 2150, y: 610, w: 190 },
        { x: 2960, y: 690, w: 150, tipo: "crolla" }, { x: 3130, y: 640, w: 140 },
        { x: 3900, y: 610, w: 190 },
        { x: 4570, y: 680, w: 150 }
      ],
      muri: [{ x: 1950, h: 130, w: 110 }, { x: 5150, h: 150, w: 120 }],
      palme: [2550],
      nemici: [
        { tipo: "vespa", x: 1780, y: 560, ampX: 60, ampY: 60, vel: 0.8 },
        { tipo: "granchio", aspetto: "armadillo", x: 2450, da: 2380, a: 2700, vel: 0.8 },
        { tipo: "vespa", x: 3650, y: 540, ampX: 80, ampY: 50, vel: 0.9 },
        { tipo: "vespa", x: 4950, y: 550, ampX: 70, ampY: 60, vel: 0.9 }
      ],
      fuochi: [1650, 3400, 4880],
      semi: [].concat(fila(700, 1000, 75, 700), arco(1335, 570, 5), fila(2170, 2320, 70, 530), arco(3110, 560, 5), fila(3920, 4070, 70, 530), arco(4640, 580, 5), fila(5350, 5550, 70, 700)),
      frammenti: [[2245, 420], [3995, 420], [5150, 430]],
      cuori: [[3200, 560]],
      frutti: [[2780, 640], [5400, 640]]
    }),

    altopiano: con({
      inizio: 520, fine: 6000, larghezza: 6300, ora: 1.6, cuori0: 4, crolla: 1, corpo: ["fiato", "calma", "respiro"],
      buche: [[1300, 1620], [3000, 3340], [4700, 5030]],
      piattaforme: [
        { x: 850, y: 640, w: 180 },
        { x: 1390, y: 690, w: 150 },
        { x: 2280, y: 620, w: 190 },
        { x: 3090, y: 690, w: 160 },
        { x: 3800, y: 590, w: 190 },
        { x: 4780, y: 680, w: 160 }
      ],
      muri: [{ x: 2100, h: 150, w: 110 }, { x: 5450, h: 170, w: 120 }],
      raffiche: [{ da: 1750, a: 2050, forza: -760, periodo: 5.6, durata: 1.4, ritardo: 2 }, { da: 4050, a: 4600, forza: -800, periodo: 5.6, durata: 1.5 }],
      nemici: [
        { tipo: "gabbiano", aspetto: "falco", x: 2700, y: 460, da: 2550, a: 2900, vel: 0.8 },
        { tipo: "granchio", aspetto: "armadillo", x: 3600, da: 3500, a: 3760, vel: 0.8 },
        { tipo: "gabbiano", aspetto: "falco", x: 4300, y: 450, da: 4150, a: 4550, vel: 0.9 }
      ],
      piume: [930, 540],
      fuochi: [1700, 3450, 5130],
      semi: [].concat(fila(1080, 1260, 60, 700), arco(1460, 580, 5), fila(2300, 2450, 70, 540), arco(3170, 580, 5), fila(3820, 3970, 70, 510), arco(4860, 570, 5), fila(5650, 5850, 70, 700)),
      frammenti: [[2375, 420], [3895, 380], [5450, 380]],
      cuori: [[3170, 600]],
      frutti: [[2650, 640], [5250, 640]]
    }),

    viaggio: con({
      inizio: 520, fine: 7400, larghezza: 7700, ora: 1.4, cuori0: 5, crolla: 1, corpo: ["fiato", "calma", "respiro"],
      buche: [[1200, 1520], [2500, 2860], [3900, 4240], [5500, 5840]],
      piattaforme: [
        { x: 1290, y: 680, w: 160 },
        { x: 1900, y: 620, w: 190 },
        { x: 2580, y: 680, w: 180, tipo: "mobile", ampX: 50, periodo: 4 },
        { x: 3300, y: 600, w: 190 },
        { x: 3950, y: 690, w: 140, tipo: "crolla" }, { x: 4090, y: 650, w: 130 },
        { x: 4850, y: 610, w: 190 },
        { x: 5590, y: 680, w: 170 },
        { x: 6400, y: 610, w: 190 }
      ],
      muri: [{ x: 1720, h: 120, w: 110 }, { x: 6150, h: 150, w: 120 }],
      molle: [{ x: 6850, y: 770 }],
      raffiche: [{ da: 4400, a: 4800, forza: -760, periodo: 5.8, durata: 1.4, ritardo: 2 }],
      nemici: [
        { tipo: "granchio", aspetto: "armadillo", x: 2250, da: 2150, a: 2420, vel: 0.7 },
        { tipo: "vespa", x: 3100, y: 550, ampX: 70, ampY: 50, vel: 0.8 },
        { tipo: "gabbiano", aspetto: "falco", x: 5250, y: 460, da: 5100, a: 5450, vel: 0.8 },
        { tipo: "granchio", aspetto: "armadillo", x: 6700, da: 6620, a: 6800, vel: 0.8 }
      ],
      fuochi: [1620, 2960, 4330, 5940],
      semi: [].concat(fila(700, 1000, 75, 700), arco(1370, 570, 5), fila(1920, 2070, 70, 540), arco(2680, 570, 5), fila(3320, 3470, 70, 520), arco(4080, 560, 5), fila(4870, 5020, 70, 530), arco(5670, 570, 5), fila(7000, 7250, 80, 700)),
      frammenti: [[3395, 400], [4945, 410], [6910, 270]],
      cuori: [[4160, 560], [6490, 530]],
      frutti: [[2380, 640], [4700, 640], [6050, 640]]
    })
  };
})();
