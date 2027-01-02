/*
 * Livello 4: il campo di mais (storia: Popol Vuh, testo sacro dei Maya K'iche', Guatemala).
 * Filone A della roadmap (A1.1-A1.6). Scheda: documentazione/livelli/04-campo-di-mais-popol-vuh.md
 *
 * Il corpo da ascoltare cresce ancora: dopo l'emozione del livello 3 qui entrano la fame, la sazietà e la sete.
 * Nessun cibo è cattivo, niente si conta, nessuno deve mangiare meno: si osserva solo che effetto fa.
 *
 * Dieci cose hanno varianti pronte, decise il 26/12/2026 (js/livelli/scelte-4.js). SC.e("finale", "viaggio") = ha scelto quella.
 *
 *  1 vuoto     le parole dei creatori fanno nascere il mondo                      introduzione
 *  2 prove     le persone di fango e di legno                                     A1.1
 *  3 animali   la guida; prova "sentiero"; lo zaino del cibo                      A1.4
 *  4 fame      i messaggi del corpo; la scodella e la sazietà                     A1.2
 *  5 pancia    le farfalle prima di parlare a tutti; prova "api"                  A1.5
 *  6 macina    nove giri lenti con la nonna, l'acqua; prova "altopiano"           A1.3, A1.6
 *  7 persone   le quattro persone di mais; la vista annebbiata                    A1.1 (art. 1)
 *  8 pasto     sfida finale: il villaggio, il viaggio o la pazienza               ripasso (art. 25)
 */
(function () {
  "use strict";

  var T = window.TESTI.livello4, D = T.d, OB = T.obiettivi, SC = window.Scelte4;
  var M = window.Mondo, A = window.Arte, AC = window.ArteCampo, G = window.Regia;
  var Did = window.Didascalia, Q = window.Quaderno, B = window.Battito, P = window.Pannello, S = window.Spettacolo;
  var SUOLO = 790, LARGHEZZA = 4600, TAU = Math.PI * 2, FONT = G.FONT;
  var sx = G.sx, serie = G.serie, attendi = G.attendi, limita = G.limita, scrivi = G.scrivi, riquadro = G.riquadro;

  var ORDINE = ["vuoto", "prove", "animali", "fame", "pancia", "macina", "persone", "pasto"];
  var TAPPE = ORDINE.concat(["fine"]);
  var ORE = { vuoto: 0.3, prove: 1, animali: 1, fame: 1.4, pancia: 2.1, macina: 1, persone: 1.2, pasto: 1.4, fine: 1.6 };
  /* punteggio pieno di ogni tappa: serve per le stelle */
  var MASSIMI = { vuoto: 120, prove: 320, animali: 260, fame: 260, pancia: 260, macina: 340, persone: 260, pasto: 420 };
  var PROVE = { tre: 3, due: 2, una: 1 }[SC.di("prove")];
  var COLORI = SC.e("mais", "quattro") ? ["giallo", "bianco", "rosso", "nero"] : ["giallo", "bianco", "giallo", "bianco"];
  var GUIDA = SC.di("guida"), ALTRI = ["volpe", "coyote", "pappagallo", "corvo"].filter(function (a) { return a !== GUIDA; });

  var progressi, scenaLivello = null;

  /* ---------- personaggi ---------- */

  function persona(o) {
    return Object.assign({ x: 900, y: SUOLO, verso: 1, passo: 0, posa: "fermo", salto: 0, vy: 0, equip: {}, dest: undefined, vel: 260, cuore: 78, cuoreMeta: 78, respiro: 1.6, scala: 1 }, o);
  }
  var eroe = persona({ veste: "#f1e6cc", capelli: [40, 28, 24], pelleColore: [166, 112, 76], scala: 0.92 });
  var nonna = persona({ veste: "#a5322f", capelli: [214, 212, 210], pelleColore: [150, 100, 70], verso: -1 });
  var tutti = [eroe, nonna];

  var mondo;
  function nuovoMondo() {
    return { terra: 1, monti: 1, piante: 1, animali: 1, noTocchi: false, scoperte: {}, salti: {}, uccelli: [], figure: [], guida: null, altri: [], macina: null, pioggia: 0, nebbia: 0, capanne: [180, 2500, 3200] };
  }
  mondo = nuovoMondo();

  var fiato = {};
  var R = G.crea({ testi: T, eroe: eroe, avventure: window.AVVENTURE4, respiro: fiato,
    mondo: function () { return mondo; }, progressi: function () { return progressi; }, scena: function () { return scenaLivello; },
    soffio: function () { return SC.e("soffio", "microfono"); } });
  var vai = R.vai, pagina = R.pagina;
  /* nei giochi con i bottoni sullo schermo il paesaggio dietro non risponde al tocco */
  function gioco(obiettivo, a) {
    var prima = mondo.noTocchi;
    if (a.disegnaSchermo) mondo.noTocchi = true;
    return R.gioco(obiettivo, a).then(function (x) { mondo.noTocchi = prima; return x; });
  }

  /* la ricompensa "mani calme" vale nelle prove che vengono dopo */
  function prova(nome, oro, tappa) { return R.prova(nome, oro, function () { posiziona(tappa); }, progressi.maniCalme ? 1 : 0); }

  /* ---------- il paesaggio risponde al tocco ---------- */

  function vicino(wx, wy, x, y, r) { return Math.abs(wx - x) < r && Math.abs(wy - y) < r; }
  function tocca(wx, wy) {
    if (mondo.noTocchi) return;
    var Su = window.Suoni, i;
    function salta(k, x) { mondo.salti[k] = 0.7; Su.salto(); R.scopri(k, x, SUOLO - 200); }
    if (!eroe.nascosto && vicino(wx, wy, eroe.x, SUOLO - 110, 70)) return salta("eroe", eroe.x);
    if (!nonna.nascosto && vicino(wx, wy, nonna.x, SUOLO - 110, 70)) return salta("nonna", nonna.x);
    if (mondo.guida && vicino(wx, wy, mondo.guida.x, SUOLO - 120, 110)) { mondo.salti.guida = 0.7; Su.pop(); return R.scopri("guida", mondo.guida.x, SUOLO - 160); }
    for (i = 0; i < mondo.figure.length; i++) if (vicino(wx, wy, mondo.figure[i].x, SUOLO - 90, 70)) return salta("figura" + i, mondo.figure[i].x);
    for (i = 0; i < mondo.capanne.length; i++) if (vicino(wx, wy, mondo.capanne[i], SUOLO - 130, 130)) { Su.tonfo(); M.emetti("polvere", mondo.capanne[i], SUOLO - 240, 12, { dispersione: 200 }); return R.scopri("capanna", mondo.capanne[i], SUOLO - 260); }
    if (wy > SUOLO + 10) { Su.pop(); M.emetti("foglia", wx, wy, 10, { vy: -260, dispersione: 200, colori: [[150, 180, 90]] }); return R.scopri(mondo.terra < 0.5 ? "mare" : "erba", wx, wy); }
    if (wy < 420) { Su.whoosh(); mondo.uccelli.push({ x: wx - 200, y: wy, v: 260 }); if (mondo.uccelli.length > 5) mondo.uccelli.shift(); return R.scopri("cielo", wx, wy); }
    Su.ding(2); M.emetti("stella", wx, wy, 8, { dispersione: 160, colori: [[250, 210, 90]] }); R.scopri("mais", wx, wy);
  }

  /* ---------- aggiornamento e disegno ---------- */

  function aggiorna(dt) {
    tutti.forEach(function (f) {
      if (f === eroe && f.inCorsa) return;
      var c = R.muovi(f, dt);
      if (f.posa === "cammina" || f.posa === "fermo") f.posa = c ? "cammina" : "fermo";
    });
    mondo.figure.forEach(function (f) { if (f.dest !== undefined) R.muovi(f, dt); });
    if (mondo.guida) R.muovi(mondo.guida, dt);
    Object.keys(mondo.salti).forEach(function (k) { mondo.salti[k] = Math.max(0, mondo.salti[k] - dt); });
    ["terra", "monti", "piante", "animali"].forEach(function (k) { var m = mondo[k + "Meta"]; if (m !== undefined) mondo[k] += (m - mondo[k]) * Math.min(1, dt * 1.8); });
    eroe.cuore += (eroe.cuoreMeta - eroe.cuore) * Math.min(1, dt * 1.2);
    if (B.visibile() && !window.Avventura.attivo()) B.vai(Math.round(eroe.cuore));
    mondo.uccelli.forEach(function (u) { u.x += u.v * dt; });
    if (mondo.pioggia > 0 && Math.random() < dt * 40) M.emetti("goccia", sx(Math.random()), 260, 1, { vy: 500, dispersione: 20 });
  }

  function balzo(k) { return Math.sin(Math.min(1, (mondo.salti[k] || 0) / 0.7) * Math.PI) * 60; }
  function disegnaPersona(ctx, p, o, k, tempo) {
    if (o.nascosto) return;
    ctx.save();
    ctx.translate(o.x, SUOLO - balzo(k)); ctx.scale(o.scala, o.scala); ctx.translate(-o.x, -SUOLO);
    A.persona(ctx, p, o, tempo);
    ctx.restore();
  }

  function disegnaLontano(ctx, p, tempo, camX, vw) { if (mondo.monti > 0.01) AC.dune(ctx, p, camX, vw, mondo.monti); }
  function disegnaFondo(ctx, p, tempo, camX, vw) {
    if (mondo.terra < 0.99) AC.mare(ctx, p, camX, vw, tempo);
    ctx.save(); ctx.translate(0, (1 - mondo.terra) * 240); AC.suolo(ctx, p, camX, vw); ctx.restore();
  }
  function disegna(ctx, p, tempo, camX, vw) {
    function vis(x, m) { return x > camX - (m || 300) && x < camX + vw + (m || 300); }
    /* il campo resta indietro: le persone si devono vedere bene */
    ctx.globalAlpha = 0.72;
    if (mondo.piante > 0.03) for (var i = Math.floor((camX - 200) / 150); i * 150 < camX + vw + 200; i++) {
      if (((i % 5) + 5) % 5 === 3) continue;
      AC.pianta(ctx, p, i * 150 + (i * 37) % 40, SUOLO + 6, (0.72 + (((i * 7) % 5) + 5) % 5 * 0.05) * mondo.piante, tempo, COLORI[((i % 4) + 4) % 4]);
    }
    ctx.globalAlpha = 1;
    if (mondo.terra > 0.98) mondo.capanne.forEach(function (x) { if (vis(x)) AC.capanna(ctx, p, x, SUOLO + 2, 1); });
    mondo.altri.forEach(function (a) { if (vis(a.x)) AC.animale(ctx, p, a.nome, a.x, SUOLO, tempo + a.x, { verso: a.verso, terra: true }); });
    if (mondo.macina) AC.macina(ctx, p, mondo.macina.x, SUOLO, mondo.macina.avanti, mondo.macina.farina, COLORI[0]);
    mondo.figure.forEach(function (f, k) { if (vis(f.x) && f.materia !== "mais") AC.figura(ctx, f.x, SUOLO - balzo("figura" + k), tempo, f); });
    disegnaPersona(ctx, p, nonna, "nonna", tempo);
    if (mondo.guida) AC.animale(ctx, p, GUIDA, mondo.guida.x, SUOLO - balzo("guida"), tempo, { verso: mondo.guida.verso, passo: mondo.guida.passo, terra: mondo.guida.dest === undefined });
    if (!eroe.inCorsa) { eroe.strato = "corpo"; disegnaPersona(ctx, p, eroe, "eroe", tempo); }
    mondo.uccelli.forEach(function (u) { if (vis(u.x)) AC.uccello(ctx, "pappagallo", u.x, u.y, tempo, { verso: 1 }); });
  }
  function disegnaColore(ctx, p, tempo) {
    /* le persone di mais hanno il colore del loro mais: è una scelta del ragazzo e si deve vedere */
    mondo.figure.forEach(function (f, k) { if (f.materia === "mais") AC.figura(ctx, f.x, SUOLO - balzo("figura" + k), tempo, f); });
    if (progressi.tappa === "vuoto" && !eroe.nascosto && !eroe.inCorsa) {
      var yb = SUOLO - 240 + Math.sin(tempo * 4) * 8;
      ctx.fillStyle = "#4a90e2"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(eroe.x - 18, yb - 26); ctx.lineTo(eroe.x + 18, yb - 26); ctx.lineTo(eroe.x, yb); ctx.closePath(); ctx.fill(); ctx.stroke();
      scrivi(ctx, D.tu, eroe.x, yb - 46, 30);
    }
    if (mondo.nebbia > 0.01) { ctx.save(); ctx.translate(M.camera.x, 0); AC.nebbia(ctx, M.vista(), tempo, mondo.nebbia); ctx.restore(); }
  }
  function luci() { return [{ x: eroe.x, y: SUOLO - 110, r: 460, colore: [255, 224, 160] }]; }

  /* ---------- pezzi di gioco usati da più tappe ---------- */

  /* un fumetto con una frase, sempre dentro lo schermo */
  function fumetto(ctx, testo, x, y, vw) {
    var dim = 46; ctx.font = "800 " + dim + "px " + FONT;
    while (ctx.measureText(testo).width > vw - 80 && dim > 18) { dim -= 2; ctx.font = "800 " + dim + "px " + FONT; }
    var w = ctx.measureText(testo).width + 50, fx = limita(x, w / 2 + 12, vw - w / 2 - 12);
    ctx.fillStyle = "#fff6dc"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5;
    riquadro(ctx, fx - w / 2, y, w, 74, 34); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1d1815"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(testo, fx, y + 38);
  }
  /* un bottone tondo con un cibo e il suo nome */
  function gettone(ctx, nome, x, y, r, spento, testo, largo) {
    ctx.save(); ctx.globalAlpha = spento ? 0.35 : 1;
    ctx.fillStyle = "#fbf0d2"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
    AC.cibo(ctx, nome, x, y, r * 0.58);
    if (testo) {
      largo = largo || r * 2.6; ctx.font = "900 40px " + FONT;
      /* due parole che non ci stanno vanno su due righe, non più piccole */
      var righe = ctx.measureText(testo).width > largo ? testo.split(" ") : [testo];
      righe.forEach(function (t, k) { scrivi(ctx, t, x, y + r + 24 + k * 36, 40, "#fff", largo); });
    }
    ctx.restore();
  }
  /* n posti in fila, centrati; su uno schermo stretto si avvicinano */
  function posto(i, n, y, largo) {
    var vw = M.vista(), riga = 0;
    /* su uno schermo stretto più di quattro cose vanno su due righe */
    if (n > 4 && vw < n * 120) { var a = Math.ceil(n / 2); riga = i < a ? -1 : 1; if (i >= a) { i -= a; n -= a; } else n = a; }
    var passo = Math.min(largo || 250, (vw - 30) / n);
    return { x: vw / 2 + (i - (n - 1) / 2) * passo, y: y + riga * 100, r: Math.min(84, passo * 0.38), l: passo - 12 };
  }
  function preso(px, py, q) { return Math.hypot(px - q.x, py - q.y) < q.r + 18; }

  /* pezzi di materia da portare sulle figure. dopo(i): un pezzo è arrivato */
  function componi(obiettivo, colore, pezzi, mete, dopo) {
    var cose = pezzi.map(function (x) { return { x: x, y: SUOLO + 90, x0: x }; }), fatti = 0, presa = null;
    return gioco(obiettivo, {
      gesto: "trascina",
      guida: function () { var c = cose.filter(function (q) { return !q.via; })[0]; return c && !presa ? { x: c.x, y: c.y, gesto: "trascina", a: { x: mete[fatti].x, y: mete[fatti].y }, etichetta: D.gestoTrascina } : null; },
      giu: function (wx, wy) { presa = null; var d0 = 100; cose.forEach(function (c) { var d = Math.hypot(wx - c.x, wy - c.y); if (!c.via && d < d0) { d0 = d; presa = c; } }); if (presa) window.Suoni.pop(); },
      muovi: function (wx, wy) { if (presa) { presa.x = wx; presa.y = wy; } },
      su: function () {
        var c = presa, self = this, m = mete[fatti]; presa = null;
        if (!c || !m) return;
        /* ogni pezzo va bene: conta portarlo sulla figura */
        if (Math.hypot(c.x - m.x, c.y - m.y) < 150) {
          c.via = true; fatti++; S.serie(); S.premio(20, m.x, m.y - 90, null, { serie: true }); window.Suoni.tonfo();
          M.emetti("polvere", m.x, m.y, 10, { dispersione: 180 });
          dopo(fatti - 1);
          if (fatti === mete.length) setTimeout(function () { self.fine(); }, 800);
        } else { c.x = c.x0; c.y = SUOLO + 90; }
      },
      disegnaColore: function (ctx, p, tempo) {
        var m = mete[fatti];
        if (m) { var f = (tempo * 0.8) % 1; ctx.strokeStyle = "rgba(255,245,200," + (0.9 * (1 - f)).toFixed(2) + ")"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(m.x, m.y, 44 + f * 40, 0, TAU); ctx.stroke(); }
        cose.forEach(function (c, i) {
          if (c.via) return;
          ctx.fillStyle = typeof colore === "string" ? colore : colore[i]; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.ellipse(c.x, c.y, 40, 30 + (i % 2) * 5, i, 0, TAU); ctx.fill(); ctx.stroke();
        });
      }
    });
  }

  /* ================= TAPPE ================= */

  /* 1. Il mondo vuoto: ogni parola dei creatori fa nascere una cosa */
  function tappaVuoto() {
    B.nascondi();
    return Did.mostra(D.silenzio).then(function () {
      var detta = 0, vw = M.vista();
      return gioco(OB.parole, {
        gesto: "tocca",
        guida: function () { return detta < 4 ? { sx: vw / 2, sy: 400 } : null; },
        giu: function (wx, wy, px, py) {
          var self = this, k = D.parole[detta];
          if (!k || Math.abs(px - vw / 2) > 190 || Math.abs(py - 400) > 100 || mondo.attesa > 0) return;
          mondo[k + "Meta"] = 1; detta++; mondo.attesa = 1.1;
          window.Suoni.scoperta(); M.scuoti(k === "monti" ? 14 : 6, 0.6);
          S.serie(); S.premio(20, sx(0.5), 330, D.nato[k], { serie: true, colore: "#ffe08a", dim: 60 });
          M.onda(sx(0.5), 420, { r: 500, colore: [255, 240, 190], vita: 1.2 });
          if (k === "terra") M.ora(1, 4);
          if (k === "animali") { mondo.altri = ["volpe", "corvo", "coyote"].map(function (a, i) { return { nome: a, x: sx([0.18, 0.5, 0.82][i]), verso: i ? -1 : 1 }; }); [0, 1].forEach(function (i) { mondo.uccelli.push({ x: M.camera.x - 200 - i * 180, y: 240 + i * 60, v: 240 }); }); }
          if (detta === 4) setTimeout(function () { self.fine(); }, 2200);
        },
        aggiorna: function (dt) { mondo.attesa = Math.max(0, (mondo.attesa || 0) - dt); },
        disegnaSchermo: function (ctx, vista, h, p, tempo) {
          if (detta < 4 && !(mondo.attesa > 0)) fumetto(ctx, D.parole[detta], vw / 2, 363 + Math.sin(tempo * 2) * 10, vista);
        }
      });
    }).then(function () { return Did.mostra(D.manca); }).then(function () {
      mondo.altri = [];
      nonna.nascosto = eroe.nascosto = false; nonna.x = sx(1) + 100;
      return vai(nonna, eroe.x + Math.min(260, M.vista() * 0.4), 240);
    }).then(function () { nonna.verso = -1; return Did.mostra(D.nonnaArriva, { icona: "nonna" }); });
  }

  /* 2. Le persone di fango e di legno */
  function tappaProve() {
    var x = sx(M.vista() > 800 ? 0.62 : 0.6), passo = Math.min(120, M.vista() * 0.17);
    nonna.x = eroe.x - Math.min(150, M.vista() * 0.2);
    var f = { x: x, materia: "fango", parti: 0, verso: 1, passo: 0, vel: 120 };
    function pezzi() { return [-2, -1, 0, 1, 2].map(function (i) { return sx(0.5) + i * passo; }); }
    var mete = [[0, -100], [0, -40], [0, -180], [0, -110], [0, -110]].map(function (q) { return { x: x + q[0], y: SUOLO + q[1] }; });
    function monta(i) { f.parti = i + 1; }
    mondo.figure = [f];
    return Did.mostra(D.fango).then(function () { return componi(OB.fango, "#8a6246", pezzi(), mete, monta); }).then(function () {
      mondo.pioggia = 1; window.Suoni.whoosh();
      var t = setInterval(function () { f.sciolto = Math.min(1, (f.sciolto || 0) + 0.02); if (f.sciolto >= 1) clearInterval(t); }, 60);
      return Did.mostra(D.pioggia, { tocca: false, durata: 2.4 });
    }).then(function () { return attendi(1200); }).then(function () { mondo.pioggia = 0; return Did.mostra(D.sciolta); }).then(function () {
      f = { x: x, materia: "legno", parti: 0, verso: 1, passo: 0, vel: 120 }; mondo.figure = [f];
      return Did.mostra(D.legno);
    }).then(function () { return componi(OB.legno, "#b98a52", pezzi(), mete, monta); }).then(function () {
      return vai(f, x - Math.min(90, M.vista() * 0.1), 90).then(function () { return vai(f, x, 90); });
    }).then(function () { return Did.mostra(D.cammina); }).then(function () { return domandaAlLegno(f); }).then(function () {
      return Did.sequenza([D.vuota, D.nonDurano]);
    }).then(function () { mondo.figure = []; return Did.mostra(D.servono); }).then(function () { return pagina("cibo"); });
  }

  /* tre domande alla persona di legno: le risposte non rispondono */
  function domandaAlLegno(f) {
    var fatte = [], risposta = null;
    function riga(i) { var h = 84; return { x: M.vista() / 2, y: 300 + i * h }; }
    return gioco(OB.chiama, {
      gesto: "tocca", aspetta: 3,
      guida: function () { var i = [0, 1, 2].filter(function (j) { return fatte.indexOf(j) < 0; })[0]; return i === undefined ? null : { sx: riga(i).x, sy: riga(i).y + 36 }; },
      giu: function (wx, wy, px, py) {
        var self = this, i = [0, 1, 2].filter(function (j) { return fatte.indexOf(j) < 0 && py > riga(j).y - 4 && py < riga(j).y + 78 && Math.abs(px - riga(j).x) < 260; })[0];
        if (i === undefined) return;
        fatte.push(i); risposta = D.risposte[i]; window.Suoni.tonfo(); S.premio(15, f.x, SUOLO - 330, null, { dim: 40 });
        if (fatte.length === 3) setTimeout(function () { self.fine(); }, 2200);
      },
      disegnaSchermo: function (ctx, vw) {
        D.domande.forEach(function (t, i) { if (fatte.indexOf(i) < 0) fumetto(ctx, t, riga(i).x, riga(i).y, vw); });
        if (risposta) scrivi(ctx, risposta, limita(f.x - M.camera.x, 160, vw - 160), SUOLO + 90, 60, "#ffe08a", vw - 60);
      }
    });
  }

  /* 3. Gli animali guida; lo zaino del cibo */
  var TASCHE = [["mais", "patata"], ["fagioli", "uova"], ["zucca", "pomodoro"]];

  function tappaAnimali() {
    mondo.guida = { x: sx(1) + 200, verso: -1, passo: 0 };
    return R.parola("altopiano").then(function () {
      return vai(mondo.guida, eroe.x + Math.min(240, M.vista() * 0.32), 420);
    }).then(function () { return Did.mostra(D.guida[GUIDA]); }).then(function () {
      mondo.altri = ALTRI.map(function (a, i) { return { nome: a, x: sx(0.1 + i * 0.4), verso: 1 }; });
      window.Suoni.pop();
      return Did.mostra(GUIDA === "volpe" ? D.altri : D.altriLui);
    }).then(function () { return Did.mostra(D.segui); }).then(function () { return prova("sentiero", "oroSentiero", "animali"); }).then(function () {
      return Did.sequenza([D.campo, D.aggiunta]);
    }).then(function () { return SC.e("zaino", "tasche") ? zainoTasche() : zainoLibero(); }).then(function () { return pagina("pasto"); }).then(function () { return Q.aggiungi(carta("campo")); });
  }
  function carta(k) { return Object.assign({ id: k }, T.pagine[k]); }

  /* sei cibi, tre tasche: quello che ognuno fa di più */
  function zainoTasche() {
    var ordine = ["fagioli", "mais", "zucca", "uova", "pomodoro", "patata"], messi = {}, presa = null, dove = [0, 0], n = 0;
    function cibo(i) { return posto(i, 6, 330, 280); }
    function tasca(i) { var vw = M.vista(), w = Math.min(420, vw / 3 - 14); return { x: vw / 2 + (i - 1) * (w + 12), y: 620, w: w, h: 270 }; }
    function giusta(c) { return TASCHE[0].indexOf(c) >= 0 ? 0 : TASCHE[1].indexOf(c) >= 0 ? 1 : 2; }
    return gioco(OB.tasche, {
      gesto: "trascina", aspetta: 3,
      guida: function () { var i = ordine.findIndex(function (c) { return messi[c] === undefined; }); if (i < 0 || presa !== null) return null; var a = cibo(i), b = tasca(giusta(ordine[i])); return { sx: a.x, sy: a.y, gesto: "trascina", a: { sx: b.x, sy: b.y + 90 } }; },
      giu: function (wx, wy, px, py) { presa = null; ordine.forEach(function (c, i) { if (messi[c] === undefined && preso(px, py, cibo(i))) presa = i; }); dove = [px, py]; if (presa !== null) window.Suoni.pop(); },
      muovi: function (wx, wy, px, py) { dove = [px, py]; },
      su: function () {
        var i = presa, self = this; presa = null;
        if (i === null) return;
        var t = [0, 1, 2].filter(function (j) { var q = tasca(j); return Math.abs(dove[0] - q.x) < q.w / 2 + 8 && dove[1] > q.y - 50; })[0], c = ordine[i];
        if (t === undefined) return;
        if (t !== giusta(c)) { S.rompi(); window.Suoni.ops(); M.scritta(D.altraTasca, sx(0.5), 550, { dim: 52, colore: "#ffd27a", vita: 1.4 }); return; }
        messi[c] = t; n++; S.serie(); S.premio(20, M.camera.x + tasca(t).x, 600, null, { serie: true }); window.Suoni.ding(n);
        if (n === 6) setTimeout(function () { self.fine(); }, 900);
      },
      disegnaSchermo: function (ctx, vw, h) {
        ctx.fillStyle = "rgba(24,20,30,0.6)"; ctx.fillRect(0, 0, vw, h);
        [0, 1, 2].forEach(function (j) {
          var q = tasca(j);
          ctx.fillStyle = ["#f2d58a", "#e8b79a", "#bcd69a"][j]; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 6;
          riquadro(ctx, q.x - q.w / 2, q.y, q.w, q.h, 26); ctx.fill(); ctx.stroke();
          scrivi(ctx, D.tasche[j], q.x, q.y + 42, 50, "#fff", q.w - 20);
          TASCHE[j].forEach(function (c, k) { if (messi[c] !== undefined) AC.cibo(ctx, c, q.x + (k ? 1 : -1) * q.w * 0.22, q.y + 165, Math.min(62, q.w * 0.2)); });
        });
        ordine.forEach(function (c, i) {
          if (messi[c] !== undefined) return;
          var q = cibo(i), mio = presa === i;
          gettone(ctx, c, mio ? dove[0] : q.x, mio ? dove[1] : q.y, q.r, false, mio ? null : D.cibi[c], q.l);
        });
      }
    }).then(function () { return Did.mostra(D.tuttoUtile); });
  }

  /* tre cibi a scelta, poi si vede quanto dura l'energia. Dopo tre viaggi si va avanti comunque */
  function zainoLibero(giro) {
    giro = giro || 1;
    var tutto = ["miele", "mais", "patata", "fagioli", "uova", "zucca", "pomodoro"], scelti = [];
    function gruppo(c) { return c === "miele" ? 0 : [0, 1, 2].filter(function (j) { return TASCHE[j].indexOf(c) >= 0; })[0]; }
    function varieta() { var g = {}; scelti.forEach(function (c) { g[gruppo(c)] = 1; }); return Object.keys(g).length; }
    return gioco(OB.libero, {
      gesto: "tocca", aspetta: 4,
      guida: function () { var i = ["mais", "fagioli", "zucca"].filter(function (c) { return scelti.indexOf(c) < 0; }); if (!i.length || scelti.length > 2) return null; var q = posto(tutto.indexOf(i[0]), 7, 380, 270); return { sx: q.x, sy: q.y }; },
      giu: function (wx, wy, px, py) {
        var self = this;
        tutto.forEach(function (c, i) {
          if (scelti.length > 2 || scelti.indexOf(c) >= 0 || !preso(px, py, posto(i, 7, 380, 270))) return;
          scelti.push(c); window.Suoni.ding(scelti.length); S.premio(15, M.camera.x + px, 340, null, { dim: 40 });
          if (scelti.length === 3) setTimeout(function () { self.fine(); }, 800);
        });
      },
      disegnaSchermo: function (ctx, vw, h) {
        ctx.fillStyle = "rgba(24,20,30,0.6)"; ctx.fillRect(0, 0, vw, h);
        tutto.forEach(function (c, i) { var q = posto(i, 7, 380, 270); gettone(ctx, c, q.x, q.y, q.r, scelti.indexOf(c) >= 0, D.cibi[c], q.l); });
        [0, 1, 2].forEach(function (i) { var q = posto(i, 3, 740, 200); ctx.fillStyle = "rgba(255,240,205,0.25)"; ctx.strokeStyle = "#ffe9b8"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(q.x, q.y, 66, 0, TAU); ctx.fill(); ctx.stroke(); if (scelti[i]) AC.cibo(ctx, scelti[i], q.x, q.y, 40); });
      }
    }).then(function () { return Did.mostra(D.strada, { tocca: false, durata: 1.8 }); }).then(function () {
      var v = varieta(), durata = [0, 0.42, 0.7, 1][v], t = 0;
      return R.attivita({
        aggiorna: function (dt) { t += dt / 4; eroe.posa = "cammina"; eroe.passo += dt * 8; if (t >= 1.15) this.fine(); },
        disegnaSchermo: function (ctx, vw) {
          var w = Math.min(700, vw - 60), x = vw / 2 - w / 2, u = Math.min(1, t);
          ctx.fillStyle = "rgba(16,14,30,0.65)"; riquadro(ctx, x, 380, w, 60, 30); ctx.fill();
          ctx.fillStyle = "#f2c23a"; riquadro(ctx, x + 6, 386, Math.max(48, (w - 12) * Math.max(0.03, 1 - u / durata)), 48, 24); ctx.fill();
          scrivi(ctx, "☀️", x + w * u, 330, 54);
        }
      }).then(function () { eroe.posa = "fermo"; if (v === 3) S.premio(60, eroe.x, SUOLO - 420, null, {}); return Did.mostra(v === 3 ? D.molta : D.pocaVarieta).then(function () { return v === 3 || giro > 2 ? null : zainoLibero(giro + 1); }); });
    });
  }

  /* 4. La fame e la sazietà */
  function tappaFame() {
    nonna.x = eroe.x - Math.min(170, M.vista() * 0.22); nonna.verso = 1;
    return Did.mostra(D.ascolta).then(giocaMessaggi).then(function () { return pagina("fame"); }).then(function () { return Did.sequenza([D.scodella, D.ritardo]); }).then(giocaScodella);
  }
  function giocaMessaggi() {
    var n = 0, AZ = ["mangia", "bevi", "basta"], IC = { mangia: "mais", bevi: "acqua" };
    return gioco(OB.messaggi, {
      gesto: "ascolta", aspetta: 4,
      guida: function () { var m = D.messaggi[n]; if (!m) return null; var q = posto(AZ.indexOf(m.r), 3, 822, 280); return { sx: q.x, sy: q.y }; },
      giu: function (wx, wy, px, py) {
        var self = this, m = D.messaggi[n], i = [0, 1, 2].filter(function (j) { return preso(px, py, posto(j, 3, 822, 280)); })[0];
        if (!m || i === undefined) return;
        if (AZ[i] !== m.r) { S.rompi(); window.Suoni.ops(); M.scritta(D.riascolta, sx(0.5), 420, { dim: 42, colore: "#ffd27a", vita: 1.4 }); return; }
        n++; S.serie(); S.premio(25, eroe.x, SUOLO - 440, D.ascoltato, { serie: true, dim: 44, colore: "#9cf0b6" }); window.Suoni.ding(n);
        if (n === D.messaggi.length) setTimeout(function () { self.fine(); }, 1000);
      },
      disegnaSchermo: function (ctx, vw) {
        if (D.messaggi[n]) fumetto(ctx, D.messaggi[n].t, eroe.x - M.camera.x, SUOLO - 350, vw);
        AZ.forEach(function (a, j) {
          var q = posto(j, 3, 822, 280);
          if (IC[a]) gettone(ctx, IC[a], q.x, q.y, q.r);
          else { ctx.fillStyle = "#fbf0d2"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.lineWidth = 11; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(q.x - 12, q.y - 20); ctx.lineTo(q.x - 12, q.y + 20); ctx.moveTo(q.x + 12, q.y - 20); ctx.lineTo(q.x + 12, q.y + 20); ctx.stroke(); }
          scrivi(ctx, D.azioni[a], q.x, q.y + q.r + 26, 44, "#fff", q.l);
        });
      }
    });
  }
  /* la scodella calda: resta: quanto cibo c'è ancora, da 1 a 0 */
  function ciotola(ctx, cx, y, resta, tempo) {
    var w = 330, h = 190;
    function fondo() { ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.quadraticCurveTo(cx - w * 0.42, y + h, cx - 50, y + h); ctx.lineTo(cx + 50, y + h); ctx.quadraticCurveTo(cx + w * 0.42, y + h, cx + w / 2, y); ctx.closePath(); }
    fondo(); ctx.fillStyle = "#c9824f"; ctx.fill(); ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = "#8a4f2c"; ctx.beginPath(); ctx.ellipse(cx, y, w / 2, 40, 0, 0, TAU); ctx.fill(); ctx.stroke();
    if (resta > 0.02) { ctx.fillStyle = "#f2d58a"; ctx.beginPath(); ctx.ellipse(cx, y + 12 * (1 - resta), (w / 2 - 14) * (0.35 + 0.65 * resta), 30 * (0.35 + 0.65 * resta), 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 7; ctx.lineCap = "round";
    [-70, 0, 70].forEach(function (dx) { var s = Math.sin(tempo * 2 + dx) * 12; ctx.beginPath(); ctx.moveTo(cx + dx, y - 45); ctx.quadraticCurveTo(cx + dx + s, y - 75, cx + dx, y - 105); ctx.stroke(); });
  }
  /* il messaggio della sazietà arriva in ritardo: chi aspetta tra un boccone e l'altro lo sente in tempo */
  function giocaScodella() {
    var bocconi = 0, senti = 0, chiuso = false;
    function tasto(k) { var vw = M.vista(), w = Math.min(360, vw * 0.44); return { x: vw / 2 + (k ? 1 : -1) * (w / 2 + 10), y: 830, w: w, h: 110 }; }
    return gioco(OB.scodella, {
      gesto: "ascolta",
      guida: function () { var k = senti > 0.62 ? 1 : bocconi / 8 - senti < 0.1 ? 0 : -1; if (k < 0 || chiuso) return null; var b = tasto(k); return { sx: b.x, sy: b.y + 46 }; },
      giu: function (wx, wy, px, py) {
        var self = this, k = [0, 1].filter(function (j) { var b = tasto(j); return Math.abs(px - b.x) < b.w / 2 && py > b.y - 10 && py < b.y + b.h + 10; })[0];
        if (k === undefined || chiuso) return;
        if (k === 0) { if (bocconi < 8) { bocconi++; window.Suoni.pop(); S.premio(8, sx(0.5), 520, null, { dim: 44 }); } return; }
        if (senti < 0.55) { M.scritta(D.ancoraFame, sx(0.5), 520, { dim: 42, colore: "#ffd27a", vita: 1.4 }); return; }
        chiuso = true; S.premio(50, eroe.x, SUOLO - 420, null, {}); window.Suoni.scoperta(); setTimeout(function () { self.fine(bocconi); }, 900);
      },
      aggiorna: function (dt) { senti += limita(bocconi / 8 - senti, 0, 0.09 * dt); if (senti > 0.96 && !chiuso) { chiuso = true; this.fine(bocconi); } },
      disegnaSchermo: function (ctx, vw, h, p, tempo) {
        var w = Math.min(900, vw - 50), x = vw / 2 - w / 2, y = 220, i = Math.min(4, Math.floor(senti * 5));
        var g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#e08a5a"); g.addColorStop(0.5, "#8fcf8a"); g.addColorStop(0.8, "#8fcf8a"); g.addColorStop(1, "#d8b45a");
        ctx.fillStyle = g; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5; riquadro(ctx, x, y, w, 46, 23); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + 20 + (w - 40) * senti, y + 23, 30, 0, TAU); ctx.fill(); ctx.stroke();
        scrivi(ctx, D.scala[i], vw / 2, y + 105, 56, "#fff", vw - 40);
        ciotola(ctx, vw / 2, 560, 1 - bocconi / 8, tempo);
        [D.boccone, D.sazio].forEach(function (t, k) { var b = tasto(k); ctx.fillStyle = k ? "#3a9a6a" : "#c9772f"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; riquadro(ctx, b.x - b.w / 2, b.y, b.w, b.h, 28); ctx.fill(); ctx.stroke(); scrivi(ctx, t, b.x, b.y + b.h / 2, 50, "#fff", b.w - 24); });
      }
    }).then(function (n) { return Did.mostra(n > 6 ? D.troppoPieno : D.giusto); });
  }

  /* 5. La pancia sente le emozioni */
  function tappaPancia() {
    B.mostra(); eroe.cuoreMeta = 104;
    var come = SC.di("farfalle"), scena = { posate: 0, t: 0 };
    return Did.sequenza([D.domani, D.farfalle]).then(function () { return come === "respiro" ? null : nominaEmozione(); }).then(function () {
      mondo.farfalle = scena;
      if (come === "nome") return contaFarfalle(scena);
      return R.preparaSoffio().then(function () { return R.respiri(4, { obiettivo: OB.farfalle, buono: function (q, n) { scena.posate = n; M.scritta(D.posata, eroe.x, SUOLO - 520, { dim: 40, colore: "#ffe08a", vita: 1.2 }); } }); });
    }).then(function () { mondo.farfalle = null; eroe.cuoreMeta = 78; return Did.mostra(D.posate); }).then(function () { return pagina("pancia"); }).then(function () { return Did.mostra(D.adulto); }).then(function () {
      return PROVE > 1 ? Did.mostra(D.bosco).then(function () { return prova("api", "oroApi", "pancia"); }) : null;
    });
  }
  function nominaEmozione() {
    return R.scegli(D.chiedi, D.emozioni.map(function (e) { return { icona: e[0], testo: e[1] }; }), false, D.nessunaSbagliata).then(function (i) {
      /* il nome scelto resta solo sullo schermo: ciò che uno sente non si salva */
      S.premio(40, eroe.x, SUOLO - 420, null, {}); eroe.cuoreMeta -= 8;
      return Did.mostra(D.nome.replace("{e}", D.emozioni[i][1]), { tocca: false, durata: 1.8 });
    });
  }
  /* senza il respiro le farfalle si posano una a una quando si toccano piano */
  function contaFarfalle(scena) {
    return gioco(OB.farfalle, {
      aggiorna: function (dt) { scena.t += dt; var n = Math.min(4, Math.floor(scena.t / 1.3)); if (n > scena.posate) { scena.posate = n; S.premio(25, eroe.x, SUOLO - 480, D.posata, { dim: 40 }); } if (scena.t > 6.2) this.fine(); }
    });
  }
  function disegnaFarfalle(ctx, tempo) {
    var s = mondo.farfalle; if (!s) return;
    var cx = eroe.x, cy = SUOLO - 385;
    ctx.fillStyle = "rgba(255,246,222,0.92)"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(cx, cy, 120, 100, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, SUOLO - 262, 11, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, SUOLO - 236, 7, 0, TAU); ctx.fill(); ctx.stroke();
    for (var i = 0; i < 5; i++) {
      var giu = i < s.posate, v = giu ? 0 : 1;
      AC.farfalla(ctx, cx + (giu ? -70 + i * 35 : Math.sin(tempo * (2 + i * 0.4) + i * 2) * 76), giu ? cy + 58 : cy + Math.cos(tempo * (2.4 + i * 0.3) + i) * 52, 0.85, giu ? 0.15 + i : tempo + i * v, ["#f2c23a", "#e08a5a", "#7fb8e0", "#c78ad0", "#9ad07a"][i]);
    }
  }

  /* 6. La macina: nove giri */
  function tappaMacina() {
    B.mostra(); eroe.cuoreMeta = 92;
    preparaMacina();
    return R.parola("macina").then(function () { return Did.sequenza([D.pietra, D.piano]); }).then(function () { return macina(SC.di("macina"), OB[{ respiro: "macinaRespiro", dito: "macinaDito", musica: "macinaMusica" }[SC.di("macina")]]); }).then(function () {
      return Did.mostra(D.farina);
    }).then(function () { return pagina("calma"); }).then(function () { return Did.mostra(D.acqua); }).then(giocaVersa).then(function () { return Did.mostra(D.impasto); }).then(function () { return pagina("acqua"); }).then(function () {
      return PROVE > 2 ? Did.mostra(D.altopiano).then(function () { return prova("altopiano", "oroAltopiano", "macina"); }) : null;
    });
  }
  function preparaMacina() {
    mondo.macina = { x: eroe.x + Math.min(150, M.vista() * 0.26), avanti: 0, farina: 0 };
    nonna.x = mondo.macina.x + Math.min(210, M.vista() * 0.26); nonna.verso = -1;
  }
  function giroFatto(n) {
    mondo.macina.farina = n / 9;
    M.emetti("polvere", mondo.macina.x + 90, SUOLO - 80, 8, { vy: -120, dispersione: 90 });
    M.scritta(n + " / 9", mondo.macina.x, SUOLO - 200, { dim: 50, colore: "#ffe08a", vita: 1.2 });
  }
  function macina(come, obiettivo) {
    return come === "dito" ? macinaDito(obiettivo) : come === "musica" ? macinaMusica(obiettivo) :
      R.preparaSoffio().then(function () { return R.respiri(9, {
        obiettivo: obiettivo,
        /* il rullo va avanti con l'aria che entra e torna con quella che esce */
        durante: function (dt, fase, f) { var m = fase === "dentro" ? -1 + 2 * Math.min(1, f) : fase === "fuori" ? 1 - 2 * Math.min(1, f) : -1; mondo.macina.avanti += (m - mondo.macina.avanti) * Math.min(1, dt * 6); },
        buono: function (q, n) { giroFatto(n); }
      }); });
  }
  function macinaDito(obiettivo) {
    var ultimo = null, verso = 1, n = 0, svelto = 0, avviso = 0, corsa = 0;
    return gioco(obiettivo, {
      gesto: "trascina",
      guida: function () { var x = mondo.macina.x, y = SUOLO - 76; return ultimo === null ? { x: x - 60 * verso, y: y, gesto: "trascina", a: { x: x + 60 * verso, y: y }, etichetta: D.gestoTrascina } : null; },
      giu: function (wx) { ultimo = wx; }, su: function () { ultimo = null; },
      muovi: function (wx) {
        if (ultimo === null) return;
        var d = wx - ultimo, a = mondo.macina.avanti; ultimo = wx;
        corsa += Math.abs(d);
        mondo.macina.avanti = limita(a + d / 90, -1, 1);
        if (mondo.macina.avanti * verso >= 0.95) {
          verso = -verso;
          if (verso > 0) { n++; S.serie(); S.premio(20, eroe.x, SUOLO - 420, null, { serie: true, dim: 40 }); window.Suoni.tonfo(); giroFatto(n); if (n >= 9) this.fine(); }
        }
      },
      aggiorna: function (dt) {
        /* troppo svelto non toglie niente: il gioco lo dice e basta */
        svelto += ((corsa / Math.max(dt, 0.001) > 1100 ? 1 : 0) - svelto) * Math.min(1, dt * 3); corsa = 0; avviso = Math.max(0, avviso - dt);
        if (svelto > 0.6 && !avviso) { avviso = 3; S.rompi(); M.scritta(D.troppoSvelto, sx(0.5), 420, { dim: 42, colore: "#ffb0a0", vita: 1.6 }); }
      }
    });
  }
  function macinaMusica(obiettivo) {
    var t = -1.6, n = 0, k = -1, PASSO = 1.5, NOTE = [0, 2, 4, 2, 5, 4, 2, 1, 0], ultimo = -1;
    return gioco(obiettivo, {
      gesto: "ritmo",
      guida: function () { return n < 2 ? { sx: M.vista() / 2, sy: 380 } : null; },
      giu: function () {
        var i = Math.max(0, Math.round(t / PASSO)), d = Math.abs(i * PASSO - t);
        if (i <= ultimo || t < -0.5) return;
        ultimo = i;
        if (d < 0.36) { S.serie(); S.premio(d < 0.18 ? 25 : 18, sx(0.5), 290, d < 0.18 ? D.aTempo : D.quasi, { serie: true, nota: NOTE[i % 9], dim: 46 }); eroe.cuoreMeta = Math.max(76, eroe.cuoreMeta - 2); }
        else { S.rompi(); M.scritta(D.fuoriTempo, sx(0.5), 290, { dim: 42, colore: "#ccd" }); }
      },
      aggiorna: function (dt) {
        t += dt; mondo.macina.avanti = Math.cos(t / PASSO * Math.PI * 2);
        /* la nonna macina comunque: ogni battuta è un giro */
        while ((k + 1) * PASSO <= t && k < 8) { k++; n = k + 1; window.Suoni.ding(NOTE[k]); giroFatto(n); }
        if (t > 8 * PASSO + 0.9) this.fine();
      },
      disegnaSchermo: function (ctx, vw) {
        var pross = Math.max(0, Math.ceil((t - 0.12) / PASSO)) * PASSO - t, x = vw / 2, y = 380;
        ctx.strokeStyle = Math.abs(pross) < 0.12 ? "#ffd65a" : "rgba(255,255,255,0.8)"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, 74, 0, TAU); ctx.stroke();
        if (pross > 0) { ctx.strokeStyle = "#ffb48a"; ctx.beginPath(); ctx.arc(x, y, 74 + Math.min(1, pross / 1.1) * 130, 0, TAU); ctx.stroke(); }
        AC.pannocchia(ctx, x, y, 40, COLORI[0]);
      }
    });
  }
  /* l'acqua nell'impasto: si tiene premuto e si lascia sulla linea */
  function giocaVersa() {
    var l = 0, premuto = false, giu = false, prove = 0;
    return gioco(OB.versa, {
      gesto: "tieni",
      /* "Lascia" anche quando l'acqua è uscita dal bordo e il dito è ancora giù */
      guida: function () { var via = giu && (!premuto || l > 0.62); return { sx: M.vista() / 2, sy: 620, gesto: via ? "lascia" : "tieni", etichetta: via ? D.gestoBasta : D.gestoVersa }; },
      giu: function () { premuto = giu = true; },
      su: function () {
        giu = false;
        if (!premuto) return;
        premuto = false; prove++;
        /* dopo quattro prove va bene comunque */
        if ((l > 0.58 && l < 0.86) || prove > 3) { S.premio(50, eroe.x, SUOLO - 420, null, {}); window.Suoni.scoperta(); this.fine(); } else M.scritta(D.ancoraAcqua, sx(0.5), 420, { dim: 44, vita: 1.2 });
      },
      aggiorna: function (dt) {
        if (!premuto) return;
        l += dt * 0.26; if (Math.random() < dt * 14) window.Suoni.pop();
        if (l > 0.98) { l = 0.35; premuto = false; prove++; if (prove > 3) { this.fine(); return; } S.rompi(); M.scritta(D.troppaAcqua, sx(0.5), 420, { dim: 40, colore: "#ffd27a", vita: 1.8 }); }
      },
      disegnaSchermo: function (ctx, vw) {
        var cx = vw / 2, y = 480, w = Math.min(300, vw * 0.5), h = 230;
        ctx.save(); ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.quadraticCurveTo(cx - w * 0.44, y + h, cx, y + h); ctx.quadraticCurveTo(cx + w * 0.44, y + h, cx + w / 2, y); ctx.closePath();
        ctx.fillStyle = "#c9824f"; ctx.fill(); ctx.clip();
        ctx.fillStyle = "#5aa8dc"; ctx.fillRect(cx - w / 2, y + h * (1 - l), w, h);
        ctx.fillStyle = "rgba(140,230,160,0.55)"; ctx.fillRect(cx - w / 2, y + h * 0.14, w, h * 0.28); ctx.restore();
        ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx - w / 2, y); ctx.quadraticCurveTo(cx - w * 0.44, y + h, cx, y + h); ctx.quadraticCurveTo(cx + w * 0.44, y + h, cx + w / 2, y); ctx.stroke();
        if (premuto) { ctx.strokeStyle = "#5aa8dc"; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(cx, y - 150); ctx.lineTo(cx, y + h * (1 - l)); ctx.stroke(); }
      }
    });
  }

  /* 7. Le quattro persone di mais */
  function schieraPersone(parti) {
    var vw = M.vista(), passo = Math.min(210, vw * 0.21);
    mondo.figure = COLORI.map(function (c, i) { return { x: sx(0.5) + (i - 1.5) * passo, materia: "mais", colore: AC.MAIS[c] === AC.MAIS.nero ? "#7a6684" : AC.MAIS[c], parti: parti, passo: 0, s: Math.min(1, passo / 150) }; });
  }
  function tappaPersone() {
    eroe.nascosto = nonna.nascosto = true;
    schieraPersone(1);
    var f = mondo.figure;
    return Did.mostra(D.forma).then(function () {
      return componi(OB.forma, f.map(function (q) { return q.colore; }), f.map(function (q) { return q.x; }), f.map(function (q) { return { x: q.x, y: SUOLO - 100 }; }), function (i) {
        f[i].parti = 5; mondo.salti["figura" + i] = 0.7; M.scritta(D.viva, f[i].x, SUOLO - 290, { dim: 40, colore: "#ffe08a", vita: 1.3 });
        M.bagliore(f[i].x, SUOLO - 100, [255, 230, 150], 1.4); window.Suoni.ding(i + 2);
      });
    }).then(function () { return R.festa(40, null); }).then(function () { return Did.sequenza([D.vive, D.grazie, D.lontano]); }).then(function () {
      var t = setInterval(function () { mondo.nebbia = Math.min(1, mondo.nebbia + 0.03); if (mondo.nebbia >= 1) clearInterval(t); }, 60);
      return Did.sequenza([D.nebbia, D.vicino]);
    }).then(function () { return SC.e("vista", "gioco") ? cercaVicino() : null; }).then(function () { return Did.mostra(D.nostro); }).then(function () { mondo.nebbia = 0.15; });
  }
  /* nella nebbia si vede solo intorno al dito: tre messaggi del corpo, vicini */
  function cercaVicino() {
    var lente = null, trovati = [], POSTI = [[0.24, 470], [0.7, 380], [0.5, 640]];
    return gioco(OB.vicino, {
      gesto: "cerca", aspetta: 3,
      guida: function () { var i = [0, 1, 2].filter(function (j) { return trovati.indexOf(j) < 0; })[0]; return i === undefined ? null : { sx: POSTI[i][0] * M.vista(), sy: POSTI[i][1] }; },
      giu: function (wx, wy, px, py) { lente = [px, py]; this.guarda(); }, muovi: function (wx, wy, px, py) { lente = [px, py]; this.guarda(); },
      guarda: function () {
        var self = this;
        POSTI.forEach(function (q, i) {
          if (trovati.indexOf(i) >= 0 || Math.hypot(lente[0] - q[0] * M.vista(), lente[1] - q[1]) > 80) return;
          trovati.push(i); S.serie(); S.premio(30, M.camera.x + q[0] * M.vista(), q[1] - 80, null, { serie: true }); window.Suoni.scoperta();
          if (trovati.length === 3) setTimeout(function () { self.fine(); }, 1300);
        });
      },
      disegnaSchermo: function (ctx, vw, h, p, tempo) {
        ctx.fillStyle = "rgba(244,242,230,0.8)"; ctx.beginPath(); ctx.rect(0, 0, vw, h); if (lente) ctx.arc(lente[0], lente[1], 150, 0, TAU, true); ctx.fill();
        if (lente) { ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(lente[0], lente[1], 150, 0, TAU); ctx.stroke(); }
        POSTI.forEach(function (q, i) {
          var x = q[0] * vw, si = trovati.indexOf(i) >= 0;
          if (si) fumetto(ctx, D.segnali[i], x, q[1] - 37, vw);
          else { ctx.fillStyle = "rgba(120,112,96,0.35)"; [0, 1, 2].forEach(function (j) { ctx.beginPath(); ctx.arc(x + (j - 1) * 46, q[1], 17 + Math.sin(tempo * 3 + j) * 4, 0, TAU); ctx.fill(); }); }
        });
      }
    });
  }

  /* 8. La sfida finale: la sceglie il ragazzo */
  function tappaPasto() {
    var come = SC.di("finale");
    schieraPersone(5); eroe.nascosto = nonna.nascosto = true;
    return Did.mostra(D[come]).then(function () {
      if (come === "viaggio") return prova("viaggio", "oroViaggio", "pasto");
      if (come === "pazienza") { mondo.figure = []; eroe.nascosto = nonna.nascosto = false; preparaMacina(); B.mostra(); eroe.cuoreMeta = 100; return macina(SC.e("macina", "respiro") ? "respiro" : SC.di("macina"), OB.pazienza); }
      return giocaVillaggio();
    }).then(function () {
      if (window.Soffio) window.Soffio.spegni();
      B.nascondi();
      M.coriandoli(sx(0.5), SUOLO - 500, 120); M.fuochi(5, {}); window.Suoni.fanfara(3);
      S.premio(100, sx(0.5), SUOLO - 460, null, { colore: "#9cf0b6", dim: 90 });
      return Did.mostra(D.tutti);
    }).then(function () { return Q.aggiungi(carta("diritto")); }).then(function () {
      var r = SC.di("ricompensa");
      return Did.mostra(D.ricompensa[r]).then(function () { if (r === "potere") progressi.maniCalme = true; return Q.aggiungi(carta(r)); });
    }).then(function () {
      salvaTappa("fine"); progressi.completato = true; window.Salvataggio.salvaProgressi();
      return finale();
    });
  }
  /* quattro persone, tre giri: a ogni piatto manca una cosa. Un piatto completo ha energia, costruzione, protezione e acqua */
  function giocaVillaggio() {
    var GR = [["mais", D.mancaEnergia], ["fagioli", D.mancaCostruire], ["zucca", D.mancaProteggere], ["acqua", D.mancaAcqua]];
    var ordine = [2, 0, 3, 1, 1, 3, 0, 2], n = 0;
    function chi() { return mondo.figure[n % 4]; }
    return gioco(OB.villaggio, {
      gesto: "tocca", aspetta: 4,
      guida: function () { if (n >= ordine.length) return null; var q = posto(ordine[n], 4, 880, 240); return { sx: q.x, sy: q.y }; },
      giu: function (wx, wy, px, py) {
        var self = this, i = [0, 1, 2, 3].filter(function (j) { return preso(px, py, posto(j, 4, 880, 240)); })[0];
        if (i === undefined || n >= ordine.length) return;
        if (i !== ordine[n]) { S.rompi(); window.Suoni.ops(); M.scritta(D.nonManca, sx(0.5), 330, { dim: 42, colore: "#ffd27a", vita: 1.3 }); return; }
        S.serie(); S.premio(35, chi().x, SUOLO - 330, D.completo, { serie: true, dim: 44, colore: "#9cf0b6" }); mondo.salti["figura" + n % 4] = 0.7; window.Suoni.ding(n); n++;
        if (n === ordine.length) setTimeout(function () { self.fine(); }, 1000);
      },
      disegnaSchermo: function (ctx, vw) {
        if (n < ordine.length) {
          var x = chi().x - M.camera.x;
          ctx.fillStyle = "rgba(251,240,210,0.92)"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(limita(x, 190, vw - 190), 512, 180, 52, 0, 0, TAU); ctx.fill(); ctx.stroke();
          fumetto(ctx, GR[ordine[n]][1], x, 370, vw);
          /* il piatto: tre cose ci sono, una no */
          [0, 1, 2, 3].forEach(function (j) { var q = { x: limita(x, 190, vw - 190) + (j - 1.5) * 84, y: 505 }; ctx.globalAlpha = j === ordine[n] ? 0.22 : 1; AC.cibo(ctx, GR[j][0], q.x, q.y, 36); ctx.globalAlpha = 1; });
        }
        GR.forEach(function (g, j) { var q = posto(j, 4, 880, 240); gettone(ctx, g[0], q.x, q.y, q.r); });
      }
    });
  }

  /* ---------- la fine ---------- */

  function finale() {
    var F = T.finale, I = window.Icone, Fm = window.Storia.formatta, c = window.Storia.conteggio(T), GI = window.TESTI.gioco;
    function premio(icona, valore, nome) { return '<div class="premio-finale">' + (icona ? I.svg(icona) : "") + "<b>" + valore + "</b><span>" + nome + "</span></div>"; }
    function riga(icona, t, fonte) { return '<div class="diritto-finale">' + I.svg(icona) + '<div><p class="grande">' + Fm(t) + '</p><p class="piccolo">' + Fm(fonte) + "</p></div></div>"; }
    var domande = c.fatte ? '<p class="riga-domande">' + I.svg("cervello") + "<span>" + GI.domandeFinale.replace("{g}", c.giuste).replace("{n}", c.fatte) + (c.giuste < c.fatte ? " " + GI.domandeRileggi : "") + "</span></p>" : "";
    return new Promise(function (fatto) {
      M.fuochi(10, { ogni: 0.45 });
      P.apri(F.titolo);
      var el = P.elementi(), r = S.riepilogo(), box = document.createElement("div");
      box.className = "finale";
      box.innerHTML = '<div class="bottino">' + premio(null, r.punti, F.punti) + premio("stella", r.stelle + "/" + r.max, F.stelle) + premio("puzzle", Q.numero() + "/" + Q.totale(), F.carte) + "</div>" +
        domande + riga("mais", F.diritto, F.fonte) + riga("mano", F.diritto2, F.fonte2) + '<p class="domanda-finale">' + Fm(F.domanda) + '</p><p class="centrato">' + Fm(F.adulto) + "</p>";
      el.testo.appendChild(box);
      el.azioni.appendChild(P.bottone(GI.quaderno, "secondario", function () { Q.mostra().then(finale).then(fatto); }));
      el.azioni.appendChild(P.bottone(F.torna, "principale", function () { P.chiudi(); fatto(); window.location.reload(); }));
    });
  }

  /* ---------- ogni tappa ha la sua scena: si prepara al buio, durante il cambio ---------- */

  function salvaTappa(t) { progressi.tappa = t; window.Salvataggio.salvaProgressi(); }
  function posiziona(tappa) {
    if (TAPPE.indexOf(tappa) < 0) tappa = "vuoto";
    eroe.x = 900; eroe.y = SUOLO; eroe.dest = undefined; eroe.arrivo = null; eroe.posa = "fermo"; eroe.verso = 1; eroe.nascosto = false; eroe.equip = {};
    eroe.cuore = eroe.cuoreMeta = 78;
    nonna.dest = undefined; nonna.arrivo = null; nonna.posa = "fermo"; nonna.nascosto = false;
    mondo = nuovoMondo();
    M.camera.segui = eroe;
    M.camera.x = Math.max(0, eroe.x - M.vista() * 0.38);
    nonna.x = eroe.x - Math.min(160, M.vista() * 0.22); nonna.verso = 1;
    M.ora(ORE[tappa]);
    if (tappa === "vuoto") { mondo.terra = mondo.monti = mondo.piante = mondo.animali = 0; mondo.terraMeta = mondo.montiMeta = mondo.pianteMeta = 0; eroe.nascosto = nonna.nascosto = true; mondo.capanne = []; }
    if (tappa === "fine" || tappa === "pasto") { schieraPersone(5); eroe.nascosto = nonna.nascosto = true; }
    if (tappa === "fine") { mondo.capanne = [180, 2500]; }
    B.udibile(false);
  }

  /* le carte che si possono davvero trovare con queste scelte */
  function catalogo() {
    var c = Object.assign({}, T.pagine);
    ["ricetta", "creatura", "potere"].forEach(function (k) { if (!SC.e("ricompensa", k)) delete c[k]; });
    if (PROVE < 2) delete c.oroApi;
    if (PROVE < 3) delete c.oroAltopiano;
    if (!SC.e("finale", "viaggio")) delete c.oroViaggio;
    return c;
  }

  window.Livello4 = {
    carica: function () {
      document.body.classList.remove("cultura-greca", "cultura-andalusa", "cultura-egizia");
      document.body.classList.add("cultura-maya");
      A.figureNere = false;
      progressi = window.Salvataggio.progressi("livello4");
      /* il ritmo del respiro misurato con Ulisse vale anche qui */
      if (!progressi.ritmo) { var due = window.Salvataggio.progressi("livello2"); if (due && due.ritmo) progressi.ritmo = due.ritmo; }
      M.caricaScena(scenaLivello = {
        larghezza: LARGHEZZA, sfondo: "campo", spiaggiaDa: LARGHEZZA + 1000,
        disegnaLontano: disegnaLontano, disegnaFondo: disegnaFondo, disegna: disegna,
        disegnaColore: function (ctx, p, tempo) { disegnaColore(ctx, p, tempo); disegnaFarfalle(ctx, tempo); },
        aggiorna: aggiorna, luci: luci, calore: function () { return []; }, tocca: tocca
      });
      window.Fondale.carica("livello4");
      S.prepara(progressi);
      Q.catalogo(catalogo());
      window.Storia.usa(T.capitoli, ORDINE);
      posiziona(progressi.tappa || ORDINE[0]);
    },

    /* opz.solo: gioca solo la tappa scelta */
    inizia: function (opz) {
      opz = opz || {};
      var tappa = progressi.tappa;
      var sequenza = { vuoto: tappaVuoto, prove: tappaProve, animali: tappaAnimali, fame: tappaFame, pancia: tappaPancia, macina: tappaMacina, persone: tappaPersone, pasto: tappaPasto };
      if (tappa === "fine") return finale();
      var inizio = tappa ? Promise.resolve() : window.Storia.prologo(T.prologo);
      S.mostra();
      document.getElementById("inventario").classList.add("nascosto");
      var scelte = ORDINE.slice(Math.max(0, ORDINE.indexOf(tappa)));
      if (opz.solo) scelte = scelte.slice(0, 1);
      return scelte.reduce(function (pr, nome) {
        return pr.then(function () {
          document.getElementById("num-capitolo").textContent = ORDINE.indexOf(nome) + 1;
          salvaTappa(nome);
          return S.sipario(null, null, function () { posiziona(nome); }, undefined, undefined, function () { return window.Storia.capitolo(nome); });
        }).then(function () { S.tappa(nome, MASSIMI[nome]); return sequenza[nome](); }).then(function () {
          if (progressi.tappa !== "fine") return S.stelle();
        });
      }, inizio).catch(function (e) { if (window.console) console.error(e); });
    },

    ordine: function () { return ORDINE.slice(); },

    obiettiviTotali: function () { return ORDINE.length * 3; },

    /* solo una prova a piattaforme */
    provaSola: function (nome) {
      var ORO = { sentiero: "oroSentiero", api: "oroApi", altopiano: "oroAltopiano", viaggio: "oroViaggio" };
      if (!ORO[nome]) return Promise.resolve();
      S.mostra();
      return prova(nome, ORO[nome], progressi.tappa);
    },

    /* solo per i test automatici */
    debug: function () { return { tappa: progressi.tappa, mondo: mondo, eroe: eroe, respiro: fiato.respiro, scelte: SC.codice() }; }
  };
})();
