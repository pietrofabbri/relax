/*
 * Livello 2 — Il mare dei venti (storia: l'otre dei venti, Odissea libro X, Grecia).
 * Filone R della roadmap (R1.1-R1.6), più M1.4 e M1.6. Scheda: documentazione/livelli/02-mare-dei-venti-ulisse.md
 *
 * Il corpo da governare cresce ancora: nel livello 1 fiato, calma e calore; qui si aggiunge il RESPIRO,
 * che si comanda (tieni premuto = inspira, lascia = espira) e fa da freno al cuore.
 *
 *  1 eolo      calmare Ulisse toccando le persone di fiducia                  M1.4
 *  2 otre      trascinare i venti contrari nell'otre (Zefiro no), legarlo      R1.4
 *  3 porto     prova a piattaforme: zattere, raffiche, il tasto del respiro
 *  4 respiro   la vela: inspira tenendo premuto, espira lasciando             R1.5
 *  5 timone    nove giorni al timone: stanchezza e diritto al riposo          R1.3, M1.6 (art. 24)
 *  6 battito   contare il proprio polso toccando a ogni battito (30 s × 2)    R1.2
 *  7 sonno     battere il tempo del cuore che dorme                           R1.1
 *  8 tempesta  l'otre aperto: tenere dritta la nave, poi la prova nella tempesta
 *  9 rifiuto   Eolo dice di no; prova sugli scogli per tornare alla nave
 * 10 piano     calmare i venti uno alla volta, espirando piano, fino a Itaca  R1.6 (art. 13)
 */
(function () {
  "use strict";

  var T = window.TESTI.livello2, D = T.d, OB = T.obiettivi;
  var M = window.Mondo, A = window.Arte, AM = window.ArteMare;
  var Did = window.Didascalia, Q = window.Quaderno, B = window.Battito, P = window.Pannello;
  var S = window.Spettacolo;
  var SUOLO = 790;
  var LARGHEZZA = 7800;
  var ISOLA = 1700;            /* l'isola di Eolo va da 0 a ISOLA */
  var PORTO = 2330;            /* dove si ferma la nave al porto */
  var ITACA = 7200;            /* dove arriva la nave alla fine */
  var ORDINE = ["eolo", "otre", "porto", "respiro", "timone", "battito", "sonno", "tempesta", "rifiuto", "piano"];
  var TAPPE = ORDINE.concat(["fine"]);

  var progressi;

  /* ---------- personaggi ---------- */

  function persona(o) {
    var b = { x: 0, y: SUOLO, verso: 1, passo: 0, posa: "fermo", salto: 0, vy: 0, equip: {}, dest: undefined, vel: 260, cuore: 74, respiro: 1.6 };
    Object.keys(o).forEach(function (k) { b[k] = o[k]; });
    return b;
  }
  var ulisse = persona({ x: 380, veste: "#3f5f8a", barba: true, elmo: true, capelli: [72, 46, 30], pelleColore: [196, 146, 104], cuore: 118, aBordo: false, offset: 0 });
  var eolo = persona({ x: 960, verso: -1, veste: "#2f4f8f", barba: true, capelli: [236, 236, 240], pelleColore: [210, 166, 126] });
  var regina = persona({ x: 1120, verso: -1, veste: "#8a3f6b", capelli: [60, 32, 22], pelleColore: [214, 170, 130] });
  var figlio = persona({ x: 640, verso: -1, veste: "#3f8a5a", capelli: [44, 30, 20], pelleColore: [200, 150, 110] });
  var figlia = persona({ x: 1300, verso: -1, veste: "#c9902a", capelli: [96, 52, 22], pelleColore: [214, 170, 130] });
  var famiglia = [eolo, regina, figlio, figlia];
  var compagni = [
    persona({ offset: -230, veste: "#7a4a2a", barba: true, capelli: [50, 34, 24], pelleColore: [190, 140, 100] }),
    persona({ offset: 150, veste: "#5a6a3a", capelli: [30, 22, 16], pelleColore: [176, 124, 88] }),
    persona({ offset: 300, verso: -1, veste: "#6a3a3a", barba: true, capelli: [120, 90, 60], pelleColore: [204, 156, 116] })
  ];
  var nave = { x: PORTO, vela: 0.25, sbanda: 0, timone: 0, vx: 0, versoVento: 1 };
  var otre = { x: 1360, gonfio: 0.15, legato: false, aperto: false, trema: 0, aBordo: false, visibile: false };

  var mondo = {
    venti: [],              /* venti in volo: { tipo, x, y, vx, vy, chiuso, arrabbiato, calmo } */
    delfini: [],
    gabbiani: [{ x: 600, y: 230, v: 120 }, { x: 1700, y: 180, v: -90 }, { x: 3000, y: 260, v: 110 }],
    spruzzi: [],
    salti: {},
    scoperte: {},
    itaca: 0,               /* quanto si vede Itaca all'orizzonte */
    tempesta: 0,            /* forza delle onde */
    famiglia: true,
    passerella: true,
    anelli: [],
    noTocchi: false
  };
  window.Livello2Ulisse = ulisse;

  /* punteggio pieno di ogni tappa: serve per le stelle */
  var MASSIMI = { eolo: 160, otre: 330, respiro: 380, timone: 700, battito: 120, sonno: 460, tempesta: 400, piano: 600 };
  var scenaLivello = null;

  /* ---------- utilità ---------- */

  function attendi(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function salvaTappa(t) { progressi.tappa = t; window.Salvataggio.salvaProgressi(); }
  function vicino(wx, wy, x, y, r) { return Math.abs(wx - x) < r && Math.abs(wy - y) < r; }
  function limita(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function Mt(n) { if (window.Metriche) window.Metriche.azione(n); }

  function pagina(chiave, sostituzioni) {
    var pg = T.pagine[chiave];
    var testo = pg.testo;
    Object.keys(sostituzioni || {}).forEach(function (k) { testo = testo.replace("{" + k + "}", sostituzioni[k]); });
    var sp = T.spiegazioni && T.spiegazioni[chiave];
    var prima = sp ? window.Storia.spiega(sp) : Promise.resolve();
    return prima.then(function () {
      return Q.aggiungi({ id: chiave, titolo: pg.titolo, testo: testo, roadmap: pg.roadmap, icona: pg.icona, oro: pg.oro });
    });
  }
  function parola(nome) { return window.Storia.spiega({ titolo: "", schede: [{ parola: nome }] }); }

  function attivita(def) {
    return new Promise(function (r) {
      def.fine = function (v) { M.attivita(null); r(v); };
      if (!def.nome) def.nome = progressi.tappa || "";
      M.attivita(def);
    });
  }

  function vai(ent, x, vel) {
    return new Promise(function (r) {
      ent.dest = x; ent.vel = vel || 260;
      ent.arrivo = r;
    });
  }

  function muovi(ent, dt) {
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

  function saltello(k, alto) { var t = mondo.salti[k] || 0; return -Math.sin(Math.min(1, t / 0.7) * Math.PI) * (alto || 60); }

  function scopri(k, x, y) {
    if (window.Spettacolo.scoperta) window.Spettacolo.scoperta(k.replace(/[0-9]+$/, ""));
    if (window.Metriche) window.Metriche.toccato(k);
    if (mondo.scoperte[k]) return;
    mondo.scoperte[k] = true;
    S.premio(15, x, y - 120, null, { colore: "#ffe27a", scintille: 16, dim: 48 });
    M.coriandoli(x, y - 60, 18);
  }

  function aBordo() {
    if (ulisse.aBordo && !ulisse.inCorsa) { ulisse.x = nave.x + ulisse.offset; ulisse.dest = undefined; }
    compagni.forEach(function (c) { if (!c.libero) c.x = nave.x + c.offset; });
    if (otre.aBordo) otre.x = nave.x + 60;
  }

  /* ---------- il paesaggio risponde al tocco ---------- */

  function tocca(wx, wy) {
    if (mondo.noTocchi) return;
    var Su = window.Suoni;
    if (mondo.famiglia) {
      for (var i = 0; i < famiglia.length; i++) {
        var f = famiglia[i];
        if (vicino(wx, wy, f.x, SUOLO - 110, 90)) {
          mondo.salti["fam" + i] = 0.7; Su.pop();
          M.emetti("stella", f.x, SUOLO - 230, 10, { dispersione: 220, colori: [[255, 200, 120]] });
          scopri(i === 0 ? "eolo" : "famiglia", f.x, SUOLO - 200); return;
        }
      }
    }
    for (var v = 0; v < mondo.venti.length; v++) {
      var w = mondo.venti[v];
      if (!w.chiuso && vicino(wx, wy, w.x, w.y, 90)) {
        Su.whoosh(); w.soffio = 0.8;
        M.emetti("foglia", w.x + 60, w.y, 12, { vx: 400, dispersione: 200, colori: [[230, 240, 255]] });
        scopri("vento", w.x, w.y); return;
      }
    }
    if (otre.visibile && vicino(wx, wy, otre.x, SUOLO - 80, 90)) {
      otre.trema = 1; Su.tonfo(); M.scritta("SHHH!", otre.x, SUOLO - 260, { dim: 48, colore: "#fff", vita: 1 });
      scopri("otre", otre.x, SUOLO - 160); return;
    }
    for (var c = 0; c < compagni.length; c++) {
      if (vicino(wx, wy, compagni[c].x, SUOLO - 110, 70)) {
        mondo.salti["comp" + c] = 0.7; Su.salto(); M.scritta("EHI!", compagni[c].x, SUOLO - 280, { dim: 44, colore: "#fff", vita: 0.9 });
        scopri("compagni", compagni[c].x, SUOLO - 200); return;
      }
    }
    if (vicino(wx, wy, ulisse.x, SUOLO - 110, 70)) { mondo.salti.ulisse = 0.7; Su.salto(); scopri("ulisse", ulisse.x, SUOLO - 200); return; }
    if (wx < ISOLA - 100 && wy > SUOLO - 480 && wy < SUOLO - 160 && Math.abs(wx - 840) < 300) {
      /* il muro di bronzo e il palazzo */
      Su.ding(1); M.onda(wx, wy, { r: 160, colore: [255, 210, 120], vita: 0.6 });
      M.emetti("scintilla", wx, wy, 16, { dispersione: 300 });
      M.scritta("DONG!", wx, wy - 100, { dim: 50, colore: "#ffd27a", vita: 1 });
      scopri("palazzo", wx, wy); return;
    }
    if (Math.abs(wx - nave.x) < 300 && wy > SUOLO - 540 && wy < SUOLO - 150 && wx > ISOLA) {
      nave.scossa = 1; Su.whoosh(); M.emetti("foglia", nave.x + 100, SUOLO - 330, 14, { vx: 300, dispersione: 200, colori: [[250, 245, 230]] });
      scopri("vela", nave.x, SUOLO - 330); return;
    }
    for (var gi = 0; gi < mondo.gabbiani.length; gi++) {
      var gb = mondo.gabbiani[gi];
      if (vicino(wx, wy, gb.x, gb.y, 90)) {
        gb.v = -gb.v * 1.6; Su.whoosh();
        M.scritta("KIA!", gb.x, gb.y - 80, { dim: 44, colore: "#fff", vita: 0.9 });
        M.emetti("foglia", gb.x, gb.y, 10, { dispersione: 200, vy: 100, colori: [[250, 250, 255]] });
        scopri("gabbiano", gb.x, gb.y); return;
      }
    }
    if (mondo.itaca > 0.3 && wy > 500 && wy < 650 && Math.abs(wx - (M.camera.x + M.vista() * 0.8)) < 320) {
      Su.ding(5); M.scritta("ITACA!", wx, wy - 80, { dim: 50, colore: "#ffe08a", vita: 1.4 });
      M.emetti("brace", wx, wy, 20, { vy: -200, dispersione: 200 });
      scopri("itaca", wx, wy); return;
    }
    if (nave.lanterna && vicino(wx, wy, nave.x - 380, SUOLO - 160, 90)) {
      Su.fiammata(); M.emetti("scintilla", nave.x - 380, SUOLO - 160, 24, { dispersione: 260 });
      scopri("lanterna", wx, wy); return;
    }
    if (wx > ISOLA && Math.abs(wx - nave.x) < 420 && wy > SUOLO && wy < SUOLO + 160) {
      Su.pop(); nave.voga = 4;
      M.emetti("goccia", wx, SUOLO + 120, 20, { vy: -500, dispersione: 300 });
      M.scritta("SPLASH!", wx, SUOLO - 60, { dim: 44, colore: "#cfe6ff", vita: 0.9 });
      scopri("remi", wx, wy); return;
    }
    if (wy > SUOLO + 40 && wx > ISOLA - 100) {
      /* il mare: uno spruzzo, e a volte un delfino */
      Su.pop();
      M.emetti("goccia", wx, wy, 18, { vy: -500, dispersione: 360 });
      M.onda(wx, wy, { r: 120, colore: [200, 235, 255], vita: 0.5 });
      if (mondo.delfini.length < 3) mondo.delfini.push({ x: wx, t: 0 });
      scopri("mare", wx, wy); return;
    }
    if (wy < 330) {
      var g = { x: wx - 500, y: wy, v: 260, tocco: 2 };
      mondo.gabbiani.push(g);
      if (mondo.gabbiani.length > 6) mondo.gabbiani.shift();
      Su.ding(Math.floor(Math.random() * 8));
      M.emetti("stella", wx, wy, 10, { dispersione: 160 });
      scopri("cielo", wx, wy);
    }
  }

  /* ---------- aggiornamento continuo ---------- */

  function aggiorna(dt, tempo) {
    nave.x += nave.vx * dt;
    nave.vx *= Math.pow(0.4, dt);
    nave.scossa = Math.max(0, (nave.scossa || 0) - dt);
    nave.voga = Math.max(0, (nave.voga || 0) - dt * 2);
    aBordo();
    if (!ulisse.inCorsa && !ulisse.aBordo) {
      var cammina = muovi(ulisse, dt);
      if (ulisse.posa === "cammina" || ulisse.posa === "fermo" || ulisse.posa === "corre") ulisse.posa = cammina ? "cammina" : "fermo";
    }
    famiglia.concat(compagni).forEach(function (f) {
      if (f.dest !== undefined) { var c = muovi(f, dt); if (f.posa !== "siede") f.posa = c ? "cammina" : "fermo"; }
    });
    Object.keys(mondo.salti).forEach(function (k) { mondo.salti[k] = Math.max(0, mondo.salti[k] - dt); });
    otre.trema = Math.max(0, otre.trema - dt * 2);
    /* il cuore di Ulisse va verso il suo valore di riposo, piano */
    if (ulisse.cuoreMeta !== undefined) ulisse.cuore += (ulisse.cuoreMeta - ulisse.cuore) * Math.min(1, dt * 1.2);
    if (B.visibile() && !window.Avventura.attivo()) B.vai(Math.round(ulisse.cuore));

    mondo.delfini.forEach(function (d) { d.t += dt / 1.6; if (d.t > 0.1 && !d.tuffo) { d.tuffo = true; } if (d.t >= 1 && !d.giu) { d.giu = true; M.emetti("goccia", d.x + 150, SUOLO + 80, 16, { vy: -400, dispersione: 300 }); } });
    mondo.delfini = mondo.delfini.filter(function (d) { return d.t < 1.05; });
    mondo.gabbiani.forEach(function (g) { g.x += g.v * dt; var vw = M.vista(), cx = M.camera.x; if (g.x > cx + vw + 300) g.x = cx - 200; if (g.x < cx - 300) g.x = cx + vw + 200; });

    /* venti: volano, rimbalzano dentro lo schermo */
    var cx0 = M.camera.x, vw0 = M.vista();
    mondo.venti.forEach(function (w) {
      w.soffio = Math.max(0, (w.soffio || 0) - dt);
      if (w.chiuso) {
        /* rientra nell'otre */
        w.k = Math.max(0, (w.k === undefined ? 1 : w.k) - dt * 2.2);
        w.x += (otre.x - w.x) * Math.min(1, dt * 6); w.y += (SUOLO - 120 - w.y) * Math.min(1, dt * 6);
        return;
      }
      if (w.preso) return;
      if (w.calmo) {
        /* un vento calmo va a gonfiare la vela */
        w.x += (nave.x - 260 - w.x) * Math.min(1, dt * 1.5); w.y += (SUOLO - 380 - w.y) * Math.min(1, dt * 1.5);
        w.k = Math.max(0.75, (w.k || 1) - dt * 0.6);
        return;
      }
      w.t = (w.t || 0) + dt;
      w.x += w.vx * dt; w.y += w.vy * dt + Math.sin(w.t * 3) * 20 * dt;
      if (w.x < cx0 + 120) { w.x = cx0 + 120; w.vx = Math.abs(w.vx); }
      var dx = w.margineDx || 120, alto = w.alto || 170;
      if (w.x > cx0 + vw0 - dx) { w.x = cx0 + vw0 - dx; w.vx = -Math.abs(w.vx); }
      if (w.y < alto) { w.y = alto; w.vy = Math.abs(w.vy); }
      if (w.y > (w.basso || 600)) { w.y = w.basso || 600; w.vy = -Math.abs(w.vy); }
    });
    mondo.venti = mondo.venti.filter(function (w) { return !(w.chiuso && w.k <= 0.02); });
    mondo.anelli.forEach(function (a) { a.t += dt; });
    mondo.anelli = mondo.anelli.filter(function (a) { return a.t < 1.6; });
    /* la prua che taglia l'onda: spruzzi quando la nave corre */
    if (Math.abs(nave.vx) > 60 && Math.random() < dt * 4) M.emetti("goccia", nave.x + 500, SUOLO + 30, 8, { vy: -420, vx: 160, dispersione: 220 });
    if (mondo.tempesta > 0.3 && Math.random() < dt * 6) M.emetti("goccia", M.camera.x + Math.random() * M.vista(), SUOLO + 60, 3, { vy: -600, dispersione: 200 });
  }

  /* ---------- disegno ---------- */

  function disegnaPersona(ctx, p, o, tempo, chiave) {
    if (o.nascosto) return;
    ctx.save();
    ctx.translate(0, saltello(chiave, 60));
    if (o.posa === "dorme") {
      ctx.translate(o.x, SUOLO - 26);
      ctx.rotate(-Math.PI / 2);
      A.persona(ctx, p, { x: 0, y: 0.001, verso: 1, posa: "fermo", veste: o.veste, barba: o.barba, capelli: o.capelli, pelleColore: o.pelleColore, respiro: 0.8, strato: o.strato }, tempo);
    } else A.persona(ctx, p, o, tempo);
    ctx.restore();
  }

  function disegnaLontano(ctx, p, tempo, camX, vw) {
    AM.itaca(ctx, p, vw * 0.8, mondo.itaca, tempo);
  }

  function disegnaFondo(ctx, p, tempo, camX, vw) {
    AM.mareVicino(ctx, p, camX, vw, tempo, mondo.tempesta);
  }

  function disegna(ctx, p, tempo, camX, vw) {
    var vis = function (x, m) { return x > camX - (m || 500) && x < camX + vw + (m || 500); };
    if (camX < ISOLA + 200) {
      AM.isolaEolo(ctx, p, 0, ISOLA, SUOLO, tempo);
      AM.palazzoEolo(ctx, p, 0, ISOLA, SUOLO, tempo);
      if (mondo.famiglia) famiglia.forEach(function (f, i) {
        disegnaPersona(ctx, p, f, tempo, "fam" + i);
        if (i === 0) AM.corona(ctx, f.x + 2 * f.verso, SUOLO - 196 + saltello("fam0", 60), tempo);
      });
    }
    if (mondo.passerella && vis(ISOLA + 60)) {
      ctx.fillStyle = A.rgba(A.mescola([120, 84, 52], p.bordo, 0.15));
      ctx.fillRect(ISOLA - 60, SUOLO - 6, nave.x - 470 - ISOLA + 120, 16);
    }
    mondo.delfini.forEach(function (d) { if (vis(d.x)) AM.delfino(ctx, d.x, SUOLO + 90, 0.9, d.t); });
    if (vis(nave.x, 900)) {
      var o = { vela: nave.vela + (nave.scossa || 0) * 0.3, sbanda: nave.sbanda, timone: nave.timone, versoVento: nave.versoVento, voga: 1.4 + (nave.voga || 0) };
      AM.nave(ctx, p, nave.x, SUOLO, tempo, o);
      ctx.save();
      /* chi è a bordo si inclina con la nave */
      ctx.translate(nave.x, SUOLO); ctx.rotate(nave.sbanda || 0); ctx.translate(-nave.x, -SUOLO);
      compagni.forEach(function (c, i) { if (!c.libero) disegnaPersona(ctx, p, c, tempo, "comp" + i); });
      if (ulisse.aBordo && !ulisse.inCorsa) { ulisse.strato = "corpo"; disegnaPersona(ctx, p, ulisse, tempo, "ulisse"); }
      ctx.restore();
      AM.scafo(ctx, p, nave.x, SUOLO, tempo, o);
    }
    compagni.forEach(function (c, i) { if (c.libero) disegnaPersona(ctx, p, c, tempo, "comp" + i); });
    if (!ulisse.aBordo && !ulisse.inCorsa) { ulisse.strato = "corpo"; disegnaPersona(ctx, p, ulisse, tempo, "ulisse"); }
    mondo.gabbiani.forEach(function (g) { if (vis(g.x)) AM.gabbiano(ctx, g.x, g.y + Math.sin(tempo * 2 + g.x * 0.01) * 20, 0.8, tempo, g.v > 0 ? 1 : -1); });
  }

  function disegnaDavanti(ctx, p, tempo, camX, vw) {
    AM.ondeDavanti(ctx, p, camX, vw, tempo, SUOLO + 46, mondo.tempesta);
  }

  /* dove spinge ogni vento (verso cui soffia), con nord in alto */
  var DIREZIONE = { borea: [0, 1], noto: [0, -1], euro: [-1, 0], zefiro: [1, 0] };
  var NOMI_VENTI = { borea: "BOREA", noto: "NOTO", euro: "EURO", zefiro: "ZEFIRO" };

  function frecciaVento(ctx, x, y, tipo, tempo) {
    var d = DIREZIONE[tipo] || [1, 0], spinta = (tempo * 1.2) % 1;
    ctx.save();
    ctx.translate(x, y);
    /* il nome */
    ctx.font = "900 26px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(30,24,20,0.8)"; ctx.fillStyle = "#fff";
    ctx.strokeText(NOMI_VENTI[tipo], 0, -52); ctx.fillText(NOMI_VENTI[tipo], 0, -52);
    /* la freccia, che "spinge" nella sua direzione */
    ctx.translate(d[0] * spinta * 10, d[1] * spinta * 10);
    ctx.rotate(Math.atan2(d[1], d[0]));
    ctx.fillStyle = "#ffd65a"; ctx.strokeStyle = "#2a2420"; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-34, -9); ctx.lineTo(10, -9); ctx.lineTo(10, -22); ctx.lineTo(38, 0); ctx.lineTo(10, 22); ctx.lineTo(10, 9); ctx.lineTo(-34, 9);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  /* la rosa dei venti: Itaca è a est */
  function rosaDeiVenti(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(255,250,240,0.92)"; ctx.strokeStyle = "#2a2420"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 120, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#c4421a";
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (d) {
      ctx.beginPath();
      ctx.moveTo(d[0] * 92, d[1] * 92);
      ctx.lineTo(d[1] * 16, -d[0] * 16);
      ctx.lineTo(-d[1] * 16, d[0] * 16);
      ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = "#2a2420"; ctx.font = "900 28px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var P = D.puntiCardinali;
    ctx.fillText(P[0], 0, -100); ctx.fillText(P[2], 0, 102); ctx.fillText(P[3], -100, 0);
    /* a est, la casetta di Itaca */
    ctx.translate(150, 0);
    ctx.fillStyle = "#e5484d"; ctx.strokeStyle = "#2a2420"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-26, -4); ctx.lineTo(0, -30); ctx.lineTo(26, -4); ctx.lineTo(26, 26); ctx.lineTo(-26, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "900 26px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(30,24,20,0.85)";
    ctx.strokeText(D.itacaEst, -10, 62); ctx.fillText(D.itacaEst, -10, 62);
    ctx.restore();
  }

  function anelloInvito(ctx, x, y, tempo) {
    var f = (tempo * 0.8) % 1;
    ctx.strokeStyle = "rgba(255,245,200," + (0.8 * (1 - f)).toFixed(2) + ")";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, 60 + f * 50, 0, Math.PI * 2); ctx.stroke();
  }

  function disegnaColore(ctx, p, tempo, camX, vw) {
    /* l'otre è a colori: è la cosa più preziosa del livello */
    if (otre.visibile) AM.otre(ctx, otre.x, SUOLO + 4, otre.aBordo ? 0.7 : 0.8, tempo, otre);
    /* all'inizio: chi è Ulisse (un segno sopra la testa) */
    if ((progressi.tappa === "eolo" || progressi.tappa === "otre") && !ulisse.inCorsa) {
      var yb = SUOLO - 250 + Math.sin(tempo * 4) * 8;
      ctx.fillStyle = "#4a90e2"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(ulisse.x - 18, yb - 26); ctx.lineTo(ulisse.x + 18, yb - 26); ctx.lineTo(ulisse.x, yb); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "900 30px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.textAlign = "center";
      ctx.lineWidth = 6; ctx.strokeText("ULISSE", ulisse.x, yb - 38); ctx.fillText("ULISSE", ulisse.x, yb - 38);
    }
    mondo.venti.forEach(function (w) {
      var k = w.k === undefined ? 1 : w.k;
      if (k <= 0.02) return;
      AM.vento(ctx, w.x, w.y, (w.s || 1) * k, tempo, w.calmo ? "zefiro" : w.tipo, { soffia: w.soffio > 0 || w.calmo ? 1 : 0, verso: w.calmo ? 1 : (w.vx >= 0 ? 1 : -1), chiuso: w.calmo });
      if (w.arrabbiato && !w.calmo) {
        ctx.strokeStyle = "rgba(255,120,100,0.6)"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(w.x, w.y, 90 + Math.sin(tempo * 8) * 6, 0, 7); ctx.stroke();
      }
    });
    if (otre.visibile && !otre.legato && progressi.tappa === "otre") {
      ctx.strokeStyle = "rgba(220,235,255," + (0.5 + Math.sin(tempo * 4) * 0.3).toFixed(2) + ")"; ctx.lineWidth = 5;
      ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.arc(otre.x, SUOLO - 80, 150, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    ulisse.strato = "colore";
    if (!ulisse.inCorsa) A.persona(ctx, p, ulisse, tempo);
    ulisse.strato = "corpo";
    mondo.anelli.forEach(function (a) {
      ctx.strokeStyle = "rgba(255,150,150," + (0.7 * (1 - a.t / 1.6)).toFixed(2) + ")";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(a.x, a.y, 20 + a.t * 120, 0, Math.PI * 2); ctx.stroke();
    });
  }

  function luci() {
    var l = [];
    if (nave.lanterna) l.push({ x: nave.x - 380, y: SUOLO - 160, r: 520, colore: [255, 190, 100] });
    l.push({ x: ulisse.x, y: SUOLO - 120, r: 200, forza: 0.5 });
    return l;
  }

  /* ================= IL RESPIRO ================= */

  /*
   * Tieni premuto = inspira (l'aria entra), lascia = espira (l'aria esce).
   * I primi respiri misurano il ritmo di chi gioca; poi il cerchio guida un ritmo un po' più lento,
   * con l'aria che esce più piano di come entra. Mai trattenere a lungo: dopo 5 secondi il gioco dice di lasciare.
   * o: { respiri, calibra, obiettivo, durante(dt, fase, frazione), respiro(qualita, dentro, fuori) -> true per finire }
   */
  function respira(o) {
    var st = { fase: "pronto", t: 0, dentro: 0, n: 0, misure: [], fermo: 0, silenzio: 0, forte: 0, mic: false, dito: false, muto: 0 };
    var SF = window.Soffio;
    /* il microfono è acceso e serve; se per 8 secondi non sente soffi, il gioco mostra come fare col dito */
    var SENZA_SOFFI = 8, compito = null;
    function conSoffio() { return !!(SF && SF.attivo() && st.muto < SENZA_SOFFI); }
    function scriviCompito() {
      var ob = o.obiettivo || (conSoffio() ? OB.respiraMic : OB.respira);
      if (ob !== compito) { compito = ob; Did.obiettivo(ob); }
    }
    var meta = o.meta || progressi.ritmo || { dentro: 2.4, fuori: 3.6 };
    var calibra = o.meta ? 0 : o.calibra === undefined ? (progressi.ritmo ? 0 : 2) : o.calibra;
    mondo.respiro = st;
    scriviCompito();
    return attivita({
      gesto: "respiro",
      giu: function () {
        st.dito = true;
        if (st.fase === "dentro") return;
        if (st.fase === "fuori") valuta(this);
        if (st.finito) return;
        st.fase = "dentro"; st.t = 0;
        window.Suoni.whoosh();
        M.onda(ulisse.x, SUOLO - 160, { r: 160, colore: [170, 225, 255], vita: 0.9 });
      },
      su: function () {
        st.dito = false;
        if (st.fase !== "dentro") return;
        st.dentro = st.t; st.fase = "fuori"; st.t = 0;
      },
      aggiorna: function (dt) {
        st.t += dt;
        /* con il microfono: il soffio vero decide quando l'aria esce */
        /* (mentre il dito preme comanda il dito: un rumore dell'aula non gli toglie il respiro) */
        if (SF && SF.attivo() && !st.dito) {
          if (SF.soffia()) {
            if (st.fase !== "fuori") {
              st.dentro = Math.min(5, Math.max(0.8, st.t));
              st.fase = "fuori"; st.t = 0; st.forte = 0;
            }
            st.mic = true; st.silenzio = 0; st.muto = 0;
            if (SF.troppoForte()) {
              st.forte += dt;
              if (st.forte > 0.5 && !st.avvisoForte) { st.avvisoForte = true; M.scritta(D.piuPiano, ulisse.x, SUOLO - 420, { dim: 50, colore: "#ffe08a", vita: 1.4 }); }
            }
          } else {
            st.muto += dt;
            if (st.fase === "fuori" && st.mic) {
              st.silenzio += dt;
              if (st.silenzio > 0.45) { st.t -= st.silenzio; valuta(this); st.t = st.silenzio; return; }
            }
          }
        }
        scriviCompito();
        if (st.fase === "dentro" && st.t > 5) {
          /* mai trattenere a lungo */
          M.scritta(D.lascia, ulisse.x, SUOLO - 420, { dim: 52, colore: "#ffe08a", vita: 1.8 });
          st.dentro = 5; st.fase = "fuori"; st.t = 0; st.forzato = true;
        }
        if (st.fase === "fuori" && st.t > meta.fuori + 2.5) valuta(this);
        if (st.fase === "pronto") { st.fermo += dt; if (st.fermo > 7) { st.fermo = 0; M.scritta(D.tocca, M.camera.x + M.vista() / 2, 520, { dim: 54, colore: "#fff", vita: 1.4 }); } }
        else st.fermo = 0;
        if (o.durante) o.durante(dt, st.fase, st.fase === "dentro" ? st.t / meta.dentro : st.fase === "fuori" ? st.t / meta.fuori : 0);
        /* polmoni e cuore di Ulisse seguono il respiro */
        ulisse.respiro = st.fase === "dentro" ? 3 : 1.2;
      },
      guida: function () {
        if (conSoffio()) return null;
        var cx = M.vista() - 260, cy = 1000 - 280;
        if (st.fase === "pronto") return { sx: cx, sy: cy, gesto: "tieni", etichetta: D.gestoAnnusa };
        if (st.fase === "dentro" && st.n >= calibra && st.t >= meta.dentro) return { sx: cx, sy: cy, gesto: "lascia", etichetta: D.gestoSoffia };
        return null;
      },
      disegnaSchermo: function (ctx, vw, h, p, tempo) {
        /* il grande pulsante del respiro: è anche la guida (si può tenere premuto dovunque) */
        var cx = vw - 260, cy = h - 280, base = 84, max = 170;
        var r = base;
        if (st.fase === "dentro") r = base + (max - base) * Math.min(1, st.t / meta.dentro);
        else if (st.fase === "fuori") r = max - (max - base) * Math.min(1, st.t / meta.fuori);
        var calibrato = st.n >= calibra;
        ctx.save();
        /* cerchio guida (il ritmo da seguire) */
        if (calibrato) {
          ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 4; ctx.setLineDash([10, 10]);
          ctx.beginPath(); ctx.arc(cx, cy, max, 0, 7); ctx.stroke(); ctx.setLineDash([]);
          /* arco del tempo: si riempie mentre l'aria esce */
          if (st.fase === "fuori") {
            var f = Math.min(1, st.t / meta.fuori);
            ctx.strokeStyle = f >= 0.8 ? "#7ff0b0" : "#ffd27a"; ctx.lineWidth = 12; ctx.lineCap = "round";
            ctx.beginPath(); ctx.arc(cx, cy, max + 16, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.stroke();
          }
          if (st.fase === "dentro") {
            var g = Math.min(1, st.t / meta.dentro);
            ctx.strokeStyle = "#9cd8ff"; ctx.lineWidth = 12; ctx.lineCap = "round";
            ctx.beginPath(); ctx.arc(cx, cy, max + 16, -Math.PI / 2, -Math.PI / 2 + g * Math.PI * 2); ctx.stroke();
          }
        }
        var gr = ctx.createRadialGradient(cx, cy - r * 0.3, r * 0.2, cx, cy, r);
        gr.addColorStop(0, st.fase === "dentro" ? "rgba(190,235,255,0.95)" : "rgba(255,240,210,0.95)");
        gr.addColorStop(1, st.fase === "dentro" ? "rgba(70,160,220,0.85)" : "rgba(230,140,90,0.85)");
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 5; ctx.stroke();
        ctx.fillStyle = "#1d1815"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = "900 40px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";
        var conMic = conSoffio();
        var scritta = st.fase === "dentro" ? (calibrato && st.t >= meta.dentro ? (conMic ? "SOFFIA" : "LASCIA") : "ANNUSA") : st.fase === "fuori" ? "PIANO…" : (conMic ? "SOFFIA" : "TIENI");
        ctx.fillText(scritta, cx, cy);
        ctx.font = "800 26px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";
        ctx.fillStyle = "#fff";
        ctx.fillText((Math.min(st.n, o.respiri)) + " / " + o.respiri, cx, cy - max - 44);
        if (conMic) {
          /* quanto si sta soffiando: verde = leggero (giusto), giallo = forte */
          var iv = SF.intensita();
          ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(cx - max - 70, cy - 120, 26, 240);
          ctx.fillStyle = iv > 1 ? "#ffd27a" : "#7ff0b0";
          ctx.fillRect(cx - max - 70, cy + 120 - 240 * Math.min(1, iv / 1.5), 26, 240 * Math.min(1, iv / 1.5));
          ctx.font = "800 22px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";
          ctx.fillStyle = "#fff";
          ctx.fillText("🎤", cx - max - 57, cy - 140);
        }
        ctx.restore();
      }
    });

    function valuta(att) {
      var fuori = st.t, dentro = st.dentro, q;
      var troppoForte = st.mic && st.forte > fuori * 0.35;
      st.mic = false; st.avvisoForte = false;
      st.n++;
      Mt("respiro-completo");
      if (st.n <= calibra) {
        st.misure.push(dentro);
        q = "misura";
        if (st.n === calibra) {
          var m = st.misure.reduce(function (a, b) { return a + b; }, 0) / st.misure.length;
          meta = { dentro: limita(m * 1.1, 1.6, 3.4), fuori: 0 };
          meta.fuori = limita(meta.dentro * 1.5, 2.6, 5.2);
          if (!o.meta) progressi.ritmo = meta;
          window.Salvataggio.salvaProgressi();
          Did.mostra(D.oraPiano, { tocca: false, durata: 2.4 });
        }
      } else if (fuori >= meta.fuori * 0.8 && fuori > dentro * 1.1 && !st.forzato && !troppoForte) q = "lento";
      else if (fuori > dentro && !st.forzato) q = "bene";
      else q = "veloce";
      st.forzato = false;
      st.fase = "pronto"; st.t = 0;
      var basta = o.respiro(q, dentro, fuori);
      if (basta || (st.n >= o.respiri && !o.continua)) { st.finito = true; mondo.respiro = null; Did.obiettivo(null); att.fine(); }
    }
  }

  /*
   * Il microfono, se il ragazzo lo vuole: si chiede una volta (con una frase chiara), poi si misura
   * il silenzio della stanza e un soffio leggero di prova. Se dice di no, o il telefono non può, si usa il dito.
   */
  function preparaSoffio() {
    var SF = window.Soffio, imp = window.Salvataggio.impostazioni();
    if (!SF || !SF.disponibile() || imp.microfono === false) return Promise.resolve(false);
    var chiedi = imp.microfono === true ? Promise.resolve(true) : new Promise(function (r) {
      P.apri(D.micTitolo);
      var el = P.elementi();
      D.micTesto.split("\n").forEach(function (riga) { el.testo.appendChild(P.paragrafo(riga, "centrato")); });
      el.azioni.appendChild(P.bottone(D.micNo, "secondario", function () { P.chiudi(); window.Salvataggio.imposta("microfono", false); r(false); }));
      el.azioni.appendChild(P.bottone(D.micSi, "principale", function () { P.chiudi(); r(true); }));
    });
    return chiedi.then(function (si) {
      if (!si) return false;
      return SF.accendi().then(function (ok) {
        if (!ok) { window.Salvataggio.imposta("microfono", false); return Did.mostra(D.micNegato).then(function () { return false; }); }
        window.Salvataggio.imposta("microfono", true);
        Mt("microfono");
        /* se il soffio di prova non si sente si riprova una volta; poi si passa al dito */
        return calibraSoffio().then(function (sente) {
          return sente ? true : calibraSoffio().then(function (ora) {
            if (ora) return true;
            SF.spegni();
            return Did.mostra(D.micNegato).then(function () { return false; });
          });
        });
      });
    });
  }

  function calibraSoffio() {
    var fase = "silenzio";
    var finito = false;
    /* musica e mare si abbassano: l'altoparlante è vicino al microfono */
    window.Suoni.abbassa(true);
    var lavoro = window.Soffio.calibra(function (f) { fase = f; });
    var schermo = {
      nome: "calibra",
      disegnaSchermo: function (ctx, vw, h, p, tempo) {
        ctx.save();
        ctx.fillStyle = "rgba(10,16,30,0.6)"; ctx.fillRect(0, 0, vw, h);
        ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = "900 54px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";
        ctx.fillText(fase === "silenzio" ? D.micSilenzio : fase === "soffia" ? D.micProva : D.micPronto, vw / 2, h / 2 - 80);
        var iv = window.Soffio.intensita();
        ctx.fillStyle = "rgba(255,255,255,0.2)"; ctx.fillRect(vw / 2 - 300, h / 2 + 20, 600, 40);
        ctx.fillStyle = fase === "soffia" ? "#7ff0b0" : "#9cd8ff"; ctx.fillRect(vw / 2 - 300, h / 2 + 20, 600 * Math.min(1, iv), 40);
        if (fase === "soffia") {
          /* una candela lontana che si piega con il soffio */
          var piega = Math.min(1, iv) * 0.9;
          ctx.save(); ctx.translate(vw / 2, h / 2 + 230);
          ctx.fillStyle = "#f4ecd8"; ctx.fillRect(-18, 0, 36, 110);
          ctx.rotate(piega); ctx.fillStyle = "#ffb347";
          ctx.beginPath(); ctx.ellipse(0, -30, 16, 34 - piega * 10, 0, 0, 7); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
    };
    attivita(schermo);
    lavoro.then(function () { finito = true; window.Suoni.abbassa(false); if (schermo.fine) schermo.fine(); });
    return lavoro.then(function (r) {
      return Did.mostra(r.buona ? D.micOk : D.micDebole).then(function () { return r.buona; });
    });
  }

  /* ================= PROVE PLATFORM ================= */

  function prova(nome, oro, dopo, cuoriInPiu, comeEra) {
    var def = window.AVVENTURE2[nome], TA = window.TESTI.avventura;
    def.nome = nome;
    if (cuoriInPiu) { def = Object.assign({}, def); def.cuori0 = (def.cuori0 || 3) + cuoriInPiu; }
    /* chi riprova torna a com'era prima del primo tentativo: ora del giorno e oggetti */
    var prima = comeEra || { ora: M.oraAttuale(), equip: ulisse.equip, bordo: ulisse.aBordo };
    Did.obiettivo(null);
    return S.sipario(null, TA.nomi[nome], function () {
      window.EroeAvventura = ulisse;
      ulisse.equip = { bastone: true };
      M.caricaScena(window.Avventura.scena(def));
      if (def.ora !== undefined) M.ora(def.ora);
      ulisse.x = def.inizio; ulisse.inCorsa = true; ulisse.aBordo = false;
      M.camera.segui = ulisse;
      M.camera.x = 0;
    }).then(function () {
      return Did.mostra(TA.intro[nome]);
    }).then(function () {
      var gioco = window.Avventura.gioca(def);
      ["cmd-dx", "cmd-salta", "cmd-colpo", "cmd-respira"].forEach(function (id) {
        var b = document.getElementById(id);
        b.classList.add("invito");
        setTimeout(function () { b.classList.remove("invito"); }, 3500);
      });
      return gioco;
    }).then(function (ris) {
      return risultato(ris, oro);
    }).then(function (scelta) {
      if (scelta === "riprova") return prova(nome, oro, dopo, cuoriInPiu, prima);
      return S.sipario(null, null, function () {
        window.EroeAvventura = null;
        M.caricaScena(scenaLivello);
        M.ora(prima.ora);
        ulisse.inCorsa = false; ulisse.y = SUOLO; ulisse.salto = 0; ulisse.posa = "fermo"; ulisse.verso = 1;
        ulisse.equip = prima.equip || {};
        if (dopo) dopo();
        M.camera.segui = ulisse;
        M.camera.x = Math.max(0, ulisse.x - M.vista() * 0.38);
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

  /* 1 — Eolo: le persone di fiducia calmano Ulisse */
  function tappaEolo() {
    salvaTappa("eolo");
    M.ora(1);
    B.mostra();
    ulisse.cuore = 120; ulisse.cuoreMeta = 120;
    M.camera.segui = ulisse;
    return Did.mostra(D.arrivo).then(function () {
      mondo.anelli.push({ x: ulisse.x, y: SUOLO - 150, t: 0 });
      M.scritta(D.cuoreAlto, ulisse.x, SUOLO - 380, { dim: 46, colore: "#ffb0c0", vita: 2.2 });
      Did.obiettivo(OB.fiducia);
      var nomi = [D.eoloNome, D.reginaNome, D.figlioNome, D.figliaNome];
      var fatti = 0, persi = 0;
      /*
       * Alla festa tutti sono indaffarati: ognuno ogni tanto si gira verso Ulisse e lo guarda.
       * Si tocca chi è libero e ti guarda: lui ascolta. Chi è occupato non sente.
       */
      famiglia.forEach(function (f, i) { f.fatto = false; f.libero = false; f.timer = 0.6 + i * 1.1 + Math.random() * 0.6; f.verso = f.x < ulisse.x ? -1 : 1; });
      function verso(f) { return f.libero || f.fatto ? (ulisse.x > f.x ? 1 : -1) : (ulisse.x > f.x ? -1 : 1); }
      return attivita({
        guida: function () {
          var f = famiglia.filter(function (q) { return q.libero && !q.fatto; })[0];
          return f ? { x: f.x, y: SUOLO - 110 } : null;
        },
        aggiorna: function (dt) {
          famiglia.forEach(function (f) {
            if (f.fatto) return;
            f.timer -= dt;
            if (f.timer <= 0) {
              f.libero = !f.libero;
              /* se passano tanti sguardi senza un tocco, chi si gira aspetta più a lungo */
              if (!f.libero) persi++;
              f.timer = f.libero ? 1.9 + limita((persi - 5) * 0.5, 0, 8) : 2.2 + Math.random() * 2.2;
              if (f.libero) window.Suoni.pop();
            }
            if (f.dest === undefined || Math.abs(f.dest - f.x) < 2) f.verso = verso(f);
          });
          /* nessuno libero da troppo: il prossimo si gira subito */
          if (!famiglia.some(function (f) { return f.libero && !f.fatto; })) {
            var prossimo = famiglia.filter(function (f) { return !f.fatto; }).sort(function (a, b) { return a.timer - b.timer; })[0];
            if (prossimo && prossimo.timer > 1.2) prossimo.timer = 1.2;
          }
        },
        giu: function (wx, wy) {
          var self = this;
          famiglia.forEach(function (f, i) {
            if (f.fatto || !vicino(wx, wy, f.x, SUOLO - 110, 120)) return;
            if (!f.libero) {
              S.rompi(); window.Suoni.ops();
              M.scritta(D.occupato, f.x, SUOLO - 330, { dim: 40, colore: "#ffffff", vita: 1.3 });
              return;
            }
            f.fatto = true; f.libero = false;
            fatti++;
            var lato = fatti % 2 ? 1 : -1;
            vai(f, ulisse.x + lato * (80 + fatti * 40), 300).then(function () { f.verso = ulisse.x > f.x ? 1 : -1; });
            ulisse.cuoreMeta = 120 - fatti * 11.5;
            S.serie();
            S.premio(40, f.x, SUOLO - 300, nomi[i], { serie: true, colore: "#ffd0a0" });
            M.emetti("stella", ulisse.x, SUOLO - 200, 18, { dispersione: 300, colori: [[255, 140, 170], [255, 220, 140]] });
            M.onda(ulisse.x, SUOLO - 150, { r: 200, colore: [255, 200, 220], vita: 0.7 });
            window.Suoni.ding(fatti + 2);
            if (fatti === famiglia.length) setTimeout(function () { self.fine(); }, 1600);
          });
        },
        disegnaColore: function (ctx, p, tempo) {
          famiglia.forEach(function (f) {
            if (f.fatto) return;
            var y = SUOLO - 300 + Math.sin(tempo * 3 + f.x) * 5;
            /* il fumetto: un cuore se ti guarda e ti ascolta, tre puntini se è occupato */
            ctx.save();
            ctx.translate(f.x, y);
            ctx.fillStyle = f.libero ? "#fffaf0" : "rgba(230,225,215,0.85)";
            ctx.strokeStyle = "#2a2420"; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.ellipse(0, 0, 54, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-10, 38); ctx.lineTo(0, 62); ctx.lineTo(12, 37); ctx.fill(); ctx.stroke();
            if (f.libero) {
              ctx.fillStyle = "#e5484d";
              ctx.beginPath(); ctx.moveTo(0, 20); ctx.bezierCurveTo(-34, -4, -18, -30, 0, -12); ctx.bezierCurveTo(18, -30, 34, -4, 0, 20); ctx.fill();
            } else {
              ctx.fillStyle = "#7a7068";
              [-20, 0, 20].forEach(function (dx, k) { ctx.beginPath(); ctx.arc(dx, 2 + Math.sin(tempo * 6 + k) * 3, 7, 0, Math.PI * 2); ctx.fill(); });
            }
            ctx.restore();
            if (f.libero) anelloInvito(ctx, f.x, SUOLO - 110, tempo);
          });
        }
      });
    }).then(function () {
      Did.obiettivo(null);
      famiglia.forEach(function (f) { f.libero = false; });
      M.coriandoli(ulisse.x, SUOLO - 420, 90);
      window.Suoni.fanfara(3);
      S.premio(60, ulisse.x, SUOLO - 440, D.calmo, { colore: "#9cf0b6", dim: 90 });
      return Did.mostra(D.festa, { icona: "corona" });
    }).then(function () {
      return pagina("fiducia");
    });
  }

  /* 2 — L'otre: si chiudono i venti contrari, Zefiro resta fuori */
  function tappaOtre() {
    salvaTappa("otre");
    M.ora(1);
    B.mostra();
    ulisse.cuoreMeta = 76;
    otre.visibile = true; otre.x = 1380; otre.gonfio = 0.15; otre.legato = false;
    eolo.dest = 1240; eolo.vel = 200;
    return vai(ulisse, 1060, 260).then(function () {
      ulisse.verso = 1;
      return Did.mostra(D.dono);
    }).then(function () {
      return parola("otre");
    }).then(function () {
      var cx = M.camera.x, vw = M.vista();
      /*
       * Ogni vento soffia in una direzione (la freccia). Itaca è a est, a destra sulla rosa dei venti.
       * Si chiudono nell'otre i venti che NON portano a Itaca: bisogna guardare le frecce.
       */
      var tipi = ["borea", "noto", "euro", "zefiro", "borea", "noto", "euro"];
      mondo.venti = tipi.map(function (t, i) {
        var a = (i / tipi.length) * Math.PI * 2;
        /* restano sotto i nomi e lontani dalla rosa dei venti, a destra */
        return { tipo: t, x: cx + (vw - 480) * (0.15 + 0.75 * ((i * 0.37) % 1)), y: 330 + (i % 3) * 90, vx: Math.cos(a) * 140, vy: Math.sin(a) * 80,
          alto: 320, basso: 560, margineDx: 480, s: 0.85 };
      });
      Did.obiettivo(OB.venti);
      mondo.noTocchi = true;
      var preso = null, dx = 0, dy = 0;
      function restano() { return mondo.venti.filter(function (w) { return w.tipo !== "zefiro" && !w.chiuso; }).length; }
      return attivita({
        giu: function (wx, wy) {
          var migliore = null, d0 = 130;
          mondo.venti.forEach(function (w) {
            if (w.chiuso) return;
            var d = Math.hypot(w.x - wx, w.y - wy);
            if (d < d0) { d0 = d; migliore = w; }
          });
          if (migliore) { preso = migliore; preso.preso = true; dx = preso.x - wx; dy = preso.y - wy; window.Suoni.pop(); }
        },
        guida: function () {
          var w = mondo.venti.filter(function (q) { return !q.chiuso && q.tipo !== "zefiro"; })[0];
          return w ? { x: w.x, y: w.y, gesto: "trascina", a: { x: otre.x, y: SUOLO - 90 } } : null;
        },
        muovi: function (wx, wy) {
          if (!preso) return;
          preso.x = wx + dx; preso.y = wy + dy;
        },
        su: function () {
          if (!preso) return;
          var w = preso; preso = null; w.preso = false;
          if (Math.hypot(w.x - otre.x, w.y - (SUOLO - 80)) < 170) {
            if (w.tipo === "zefiro") {
              S.rompi(); window.Suoni.ops(); M.scuoti(8, 0.25);
              M.scritta(D.zefiroNo, w.x, w.y - 140, { dim: 46, colore: "#9cf0b6", vita: 2.4 });
              w.y = 260; w.vy = 120; w.vx = 220;
              return;
            }
            w.chiuso = true;
            otre.gonfio = Math.min(1, otre.gonfio + 0.14); otre.trema = 1;
            S.serie();
            S.premio(40, otre.x, SUOLO - 300, D.chiuso, { serie: true, colore: "#cfe6ff" });
            M.onda(otre.x, SUOLO - 80, { r: 180, colore: [200, 230, 255], vita: 0.5 });
            M.coriandoli(otre.x, SUOLO - 220, 24); M.scuoti(5, 0.15);
            window.Suoni.ding(7 - restano());
            /* più ne restano fuori, più sono agitati */
            mondo.venti.forEach(function (x) { if (!x.chiuso && x.tipo !== "zefiro") { x.vx *= 1.18; x.vy *= 1.18; } });
            if (restano() === 0) this.fine();
          }
        },
        disegnaColore: function (ctx, p, tempo) {
          /* sopra ogni vento: il nome e la freccia di dove soffia */
          mondo.venti.forEach(function (w) {
            if (w.chiuso) return;
            frecciaVento(ctx, w.x, w.y - 110, w.tipo, tempo);
          });
        },
        disegnaSchermo: function (ctx, vw2) { rosaDeiVenti(ctx, vw2 - 330, 330); }
      });
    }).then(function () {
      mondo.noTocchi = false;
      Did.obiettivo(null);
      return Did.mostra(D.tuttiChiusi);
    }).then(function () {
      Did.obiettivo(OB.lega);
      /* il nodo si fa girando il dito intorno al collo dell'otre: due giri completi */
      var giri = 0, angolo = null, NX = otre.x, NY = SUOLO - 175, GIRI = 2;
      return attivita({
        nome: "lega",
        gesto: "gira",
        guida: function () { return angolo === null ? { x: NX, y: NY, gesto: "gira" } : null; },
        giu: function (wx, wy) {
          angolo = vicino(wx, wy, NX, NY, 260) ? Math.atan2(wy - NY, wx - NX) : null;
          /* anche chi tocca soltanto stringe un poco il nodo */
          if (angolo !== null) { giri += 0.06; if (giri >= GIRI) { angolo = null; this.fine(); } }
        },
        muovi: function (wx, wy) {
          if (angolo === null) return;
          if (Math.hypot(wx - NX, wy - NY) < 25) return;
          var a = Math.atan2(wy - NY, wx - NX), d = a - angolo;
          if (d > Math.PI) d -= Math.PI * 2;
          if (d < -Math.PI) d += Math.PI * 2;
          angolo = a;
          giri += Math.abs(d) / (Math.PI * 2);
          if (Math.random() < 0.3) M.emetti("scintilla", NX + Math.cos(a) * 60, NY + Math.sin(a) * 60, 1, { colori: [[230, 240, 255]], dispersione: 60 });
          otre.trema = 0.4;
          if (giri >= GIRI) { angolo = null; this.fine(); }
        },
        su: function () { angolo = null; },
        disegnaColore: function (ctx, p, tempo) {
          anelloInvito(ctx, NX, NY, tempo);
          /* il filo d'argento: si avvolge mentre si gira */
          ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 12; ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(NX, NY, 50, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = "#e8eef8";
          ctx.beginPath(); ctx.arc(NX, NY, 50, -Math.PI / 2, -Math.PI / 2 + Math.min(1, giri / GIRI) * Math.PI * 2); ctx.stroke();
          ctx.fillStyle = "#fff"; ctx.font = "900 34px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.textAlign = "center";
          ctx.fillText(Math.min(GIRI, Math.floor(giri)) + " / " + GIRI, NX, NY - 90);
        }
      });
    }).then(function () {
      Did.obiettivo(null);
      otre.legato = true;
      M.lampo([230, 240, 255], 0.6);
      M.coriandoli(otre.x, SUOLO - 300, 70);
      window.Suoni.scoperta();
      S.premio(60, otre.x, SUOLO - 360, D.legato, { colore: "#e8eef8", dim: 80 });
      /* Zefiro resta: sarà il vento della vela */
      mondo.venti.forEach(function (w) { if (w.tipo === "zefiro") { w.calmo = true; } });
      return Did.mostra(D.aNave, { icona: "otre" });
    }).then(function () {
      return pagina("scambio");
    });
  }

  /* 3 — Il porto: prova a piattaforme fino alla nave */
  function tappaPorto() {
    salvaTappa("porto");
    M.ora(1);
    otre.visibile = true; otre.legato = true;
    return Did.mostra(D.corri).then(function () {
      return prova("porto", "oroPorto", function () { saliABordo(); });
    });
  }

  function saliABordo() {
    nave.x = PORTO;
    ulisse.aBordo = true; ulisse.offset = 0; ulisse.posa = "fermo"; ulisse.verso = 1;
    otre.aBordo = true; otre.visibile = true; otre.legato = true;
    mondo.passerella = false;
    aBordo();
  }

  /* 4 — Il respiro gonfia la vela: la nave parte */
  function tappaRespiro() {
    salvaTappa("respiro");
    M.ora(1);
    B.mostra();
    saliABordo();
    ulisse.cuoreMeta = 84;
    mondo.venti = mondo.venti.filter(function (w) { return w.tipo === "zefiro"; });
    if (!mondo.venti.length) mondo.venti.push({ tipo: "zefiro", calmo: true, x: nave.x - 300, y: SUOLO - 380, k: 0.9 });
    M.camera.segui = ulisse;
    return Did.mostra(D.lettura, { icona: "vento" }).then(function () {
      return Did.mostra(D.mai);
    }).then(function () {
      return preparaSoffio();
    }).then(function () {
      return progressi.ritmo ? null : Did.mostra(D.comeSempre);
    }).then(function () {
      var buoni = 0;
      return respira({
        respiri: 7,
        durante: function (dt, fase, f) {
          if (fase === "fuori") {
            if (Math.random() < dt * 2.5) M.onda(nave.x + (Math.random() - 0.3) * 500, SUOLO + 90, { r: 120, colore: [200, 240, 255], vita: 0.7 });
            nave.vela = 0.3 + 0.7 * Math.min(1, f);
            nave.vx = Math.max(nave.vx, 150 * Math.min(1.2, f + 0.2));
            mondo.venti.forEach(function (w) { if (w.tipo === "zefiro") w.soffio = 0.3; });
            if (Math.random() < dt * 20) M.emetti("foglia", nave.x - 260, SUOLO - 360 + Math.random() * 120, 1, { vx: 500, dispersione: 40, colori: [[210, 250, 220]] });
          } else nave.vela += (0.25 - nave.vela) * Math.min(1, dt * 2);
        },
        respiro: function (q) {
          var x = ulisse.x, y = SUOLO - 420;
          if (q === "misura") { S.premio(10, x, y, null, { dim: 40 }); return; }
          if (q === "lento") { buoni++; S.serie(); S.premio(60, x, y, D.lento, { serie: true, colore: "#7ff0b0", dim: 70 }); ulisse.cuoreMeta = Math.max(72, ulisse.cuoreMeta - 3); M.onda(nave.x, SUOLO - 330, { r: 260, colore: [180, 255, 210], vita: 0.8 }); }
          else if (q === "bene") { S.premio(30, x, y, D.bene, { colore: "#ffd27a" }); }
          else { S.rompi(); M.scritta(D.veloce, x, y, { dim: 50, colore: "#ffb0a0" }); }
        }
      });
    }).then(function () {
      nave.vx = 220;
      M.coriandoli(ulisse.x, SUOLO - 400, 60);
      window.Suoni.fanfara(2);
      S.premio(40, ulisse.x, SUOLO - 440, D.salpati, { colore: "#9cf0ff", dim: 80 });
      return attendi(1500);
    }).then(function () {
      return pagina("comando");
    });
  }

  /* 5 — Nove giorni al timone: guidare tra gli scogli; la stanchezza cresce; si può riposare */
  function tappaTimone() {
    salvaTappa("timone");
    M.ora(1);
    B.mostra();
    saliABordo();
    nave.x = Math.max(nave.x, 3200);
    ulisse.offset = -380; ulisse.verso = -1;
    return parola("timone").then(function () {
      return Did.mostra(D.noveGiorni);
    }).then(function () { return giocaTimone(0); }).then(function (st) {
      progressi.riposi = st.riposi;
      mondo.itaca = 0.6;
      nave.x += 600;
      ulisse.offset = 0; ulisse.verso = 1;
      M.coriandoli(ulisse.x, SUOLO - 420, 70);
      window.Suoni.fanfara(3);
      S.premio(100, ulisse.x, SUOLO - 440, D.itaca, { colore: "#9cf0b6", dim: 64 });
      return Did.mostra(D.eroiRiposo, { icona: "luna" });
    }).then(function () {
      return pagina("riposo");
    });
  }

  /* aiuto: quante volte la nave è già affondata. Ogni volta il viaggio è un po' più facile; dalla terza non si affonda più */
  function giocaTimone(aiuto) {
    aiuto = aiuto > 0 ? aiuto : 0;
    var vw = M.vista(), H = 1000;
    var st = { x: vw / 2, meta: vw / 2, fatica: 0, giorno: 1, scafo: 3 + Math.min(2, aiuto), invul: 0, scogli: [], semi: [], vortici: [], t: 0, prossimo: 0.6, prossimoSeme: 1.4,
      riposo: 0, sonno: 0, riposi: 0, colpi: 0, finito: false };
    mondo.timone = st;
    Did.obiettivo(OB.timone);
    mondo.noTocchi = true;
    var tasto = { x: vw - 250, y: H - 230, w: 220, h: 150 };
    return attivita({
      gesto: "timone",
      guida: function () {
        if (st.riposo <= 0 && st.fatica > 0.55) return { sx: tasto.x + tasto.w / 2, sy: tasto.y + tasto.h / 2, etichetta: D.gestoRiposa };
        var lato = st.x < vw / 2 ? 1 : -1;
        return { sx: st.x, sy: H - 290, gesto: "trascina", a: { sx: st.x + lato * 280, sy: H - 290 } };
      },
      giu: function (wx, wy, sx, sy) {
        if (sx > tasto.x && sx < tasto.x + tasto.w && sy > tasto.y && sy < tasto.y + tasto.h) {
          if (st.riposo <= 0) {
            st.riposo = 4; st.riposi++;
            Mt("riposa");
            /* la prima volta si dice che nel libro non succede; poi basta il nome */
            M.scritta(st.detto ? D.eurilocoBreve : D.euriloco, M.camera.x + vw / 2, 380, { dim: st.detto ? 48 : 40, colore: "#cfe6ff", vita: st.detto ? 2 : 4 });
            st.detto = true;
            if (st.riposi <= 3) S.premio(40, M.camera.x + vw - 200, 600, D.riposato, { colore: "#c9b6ff" });
            window.Suoni.ding(3);
          }
          return;
        }
        st.meta = sx;
      },
      muovi: function (wx, wy, sx) { st.meta = sx; },
      aggiorna: function (dt) {
        st.t += dt;
        var primaGiorno = Math.floor(st.giorno);
        st.giorno += dt / 5;
        if (Math.floor(st.giorno) > primaGiorno && st.giorno < 10) {
          /* un giorno in più di navigazione: un premio */
          S.premio(20, M.camera.x + 200, 420, D.giorno + " " + Math.floor(st.giorno), { colore: "#ffe27a", dim: 50 });
        }
        var vel = 300 + st.giorno * 14;
        /* chi guida: Ulisse (stanco) o un compagno (riposo) */
        if (st.riposo > 0) {
          st.riposo -= dt;
          st.fatica = Math.max(0, st.fatica - dt * 0.24);
          st.meta = lontanoDagliScogli(st, vw);
        } else if (st.sonno > 0) {
          st.sonno -= dt;
        } else {
          st.fatica = Math.min(1, st.fatica + dt * 0.042);
          if (st.fatica >= 1) {
            st.sonno = 1.6; st.fatica = 0.78;
            M.scritta(D.addormentato, M.camera.x + vw / 2, 360, { dim: 52, colore: "#ffb0c0", vita: 2.2 });
            window.Suoni.tonfo();
          }
        }
        var reattivo = st.sonno > 0 ? 0 : (st.riposo > 0 ? 7 : 7 * (1 - 0.7 * st.fatica));
        st.x += (st.meta - st.x) * Math.min(1, dt * reattivo);
        st.x += Math.sin(st.t * 2.3) * st.fatica * 140 * dt;
        st.x = limita(st.x, 90, vw - 90);
        /* scogli, vortici, semi di luce */
        st.prossimo -= dt;
        if (st.prossimo <= 0) {
          st.prossimo = Math.max(0.55, 1.05 - st.giorno * 0.05) * (1 + 0.35 * Math.min(4, aiuto));
          st.scogli.push({ x: 120 + Math.random() * (vw - 240), y: -80, r: 46 + Math.random() * 34 });
        }
        st.prossimoSeme -= dt;
        if (st.prossimoSeme <= 0) {
          st.prossimoSeme = 1.8;
          var sx = 150 + Math.random() * (vw - 300);
          for (var k = 0; k < 4; k++) st.semi.push({ x: sx + Math.sin(k) * 40, y: -60 - k * 70 });
        }
        st.scogli.forEach(function (s) {
          s.y += vel * dt;
          /* scoglio evitato per poco: uno spruzzo */
          if (!s.colpito && !s.passato && s.y > H - 290 && Math.abs(s.x - st.x) < s.r + 120) { s.passato = true; M.onda(M.camera.x + s.x, s.y, { r: 140, colore: [220, 240, 255], vita: 0.5 }); M.scritta("UFF!", M.camera.x + s.x, s.y - 90, { dim: 40, colore: "#cfe6ff", vita: 0.7 }); }
        });
        st.semi.forEach(function (s) { s.y += vel * dt; });
        st.scogli = st.scogli.filter(function (s) { return s.y < H + 120; });
        st.invul = Math.max(0, st.invul - dt);
        var NY = H - 290;
        st.scogli.forEach(function (s) {
          if (st.invul > 0 || s.colpito) return;
          if (Math.abs(s.x - st.x) < s.r + 34 && Math.abs(s.y - NY) < s.r + 70) {
            s.colpito = true; st.colpi++; if (aiuto < 3 || st.scafo > 1) st.scafo--; st.invul = 1.2;
            M.scuoti(18, 0.4); M.lampo([255, 90, 70], 0.3); window.Suoni.ops(); S.rompi();
            M.scritta(D.scoglio, M.camera.x + st.x, NY - 120, { dim: 54, colore: "#ff9a8a" });
          }
        });
        var self = this;
        st.semi = st.semi.filter(function (s) {
          if (Math.abs(s.x - st.x) < 60 && Math.abs(s.y - NY) < 80) {
            S.premio(10, M.camera.x + s.x, s.y - 60, null, { dim: 40, scintille: 6, nota: Math.floor(Math.random() * 8) });
            M.onda(M.camera.x + s.x, s.y, { r: 90, colore: [255, 230, 140], vita: 0.4 });
            return false;
          }
          return s.y < H + 60;
        });
        nave.timone = (st.meta - st.x) * 0.002;
        nave.vx = 160;
        ulisse.cuoreMeta = 78 + st.fatica * 50;
        M.ora(((st.giorno - 1) % 1) < 0.75 ? 1 : 3);
        if (st.scafo <= 0 && !st.finito) { st.finito = true; self.fine("affondata"); return; }
        if (st.giorno >= 10 && !st.finito) { st.finito = true; self.fine("arrivati"); }
      },
      disegnaSchermo: function (ctx, vw2, h, p, tempo) {
        /* il mare visto dall'alto */
        var notte = ((st.giorno - 1) % 1) >= 0.75;
        ctx.save();
        /* il mare dall'alto: più chiaro al centro, più scuro ai bordi */
        var mare = ctx.createRadialGradient(vw2 / 2, h * 0.6, 100, vw2 / 2, h * 0.6, vw2 * 0.75);
        mare.addColorStop(0, notte ? "rgba(26,48,96,0.96)" : "rgba(70,165,200,0.96)");
        mare.addColorStop(1, notte ? "rgba(8,16,44,0.98)" : "rgba(24,86,140,0.98)");
        ctx.fillStyle = mare;
        ctx.fillRect(0, 0, vw2, h);
        /* increspature che scorrono */
        ctx.strokeStyle = notte ? "rgba(180,200,255,0.14)" : "rgba(255,255,255,0.22)"; ctx.lineWidth = 4; ctx.lineCap = "round";
        for (var i = 0; i < 22; i++) {
          var y = ((i * 71 + st.t * 300) % (h + 60)) - 30, x = (i * 263) % vw2;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 10, x + 60, y); ctx.quadraticCurveTo(x + 90, y + 10, x + 120, y); ctx.stroke();
        }
        st.semi.forEach(function (s) {
          var g = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, 30);
          g.addColorStop(0, "rgba(255,240,170,1)"); g.addColorStop(1, "rgba(255,210,90,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, 30, 0, 7); ctx.fill();
          ctx.fillStyle = "#fff2b8"; ctx.beginPath(); ctx.arc(s.x, s.y, 10, 0, 7); ctx.fill();
        });
        st.scogli.forEach(function (s) {
          /* schiuma intorno, poi la roccia con un lato in luce */
          ctx.fillStyle = "rgba(255,255,255,0.5)";
          ctx.beginPath(); ctx.ellipse(s.x, s.y + 8, s.r + 18 + Math.sin(st.t * 4 + s.x) * 4, s.r * 0.8 + 14, 0.3, 0, 7); ctx.fill();
          ctx.fillStyle = "#5d5862"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r * 0.8, 0.3, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#8f8994";
          ctx.beginPath(); ctx.ellipse(s.x - s.r * 0.25, s.y - s.r * 0.25, s.r * 0.5, s.r * 0.35, 0.3, 0, 7); ctx.fill();
        });
        /* la nave dall'alto */
        var NY = h - 290, lamp = st.invul > 0 && Math.floor(st.invul * 10) % 2 === 0;
        if (!lamp) {
          ctx.save(); ctx.translate(st.x, NY); ctx.rotate((st.meta - st.x) * 0.0015);
          ctx.fillStyle = "#8a5a34"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(0, -80); ctx.quadraticCurveTo(36, -20, 30, 70); ctx.lineTo(-30, 70); ctx.quadraticCurveTo(-36, -20, 0, -80); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#f4ecd8"; ctx.fillRect(-46, -10, 92, 16); ctx.strokeRect(-46, -10, 92, 16);
          ctx.fillStyle = "#3f5f8a"; ctx.beginPath(); ctx.arc(0, 52, 11, 0, 7); ctx.fill();
          ctx.restore();
          ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(st.x - 26, NY + 80); ctx.lineTo(st.x - 46, NY + 170); ctx.moveTo(st.x + 26, NY + 80); ctx.lineTo(st.x + 46, NY + 170); ctx.stroke();
        }
        /* indicatori: giorno, scafo, stanchezza */
        ctx.fillStyle = "#fff"; ctx.font = "900 40px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "top";
        ctx.fillText(D.giorno + " " + Math.min(9, Math.floor(st.giorno)) + " / 9", 40, 330);
        for (var c = 0; c < Math.max(3, st.scafo); c++) {
          ctx.fillStyle = c < st.scafo ? "#f2c94c" : "rgba(255,255,255,0.25)";
          ctx.beginPath(); ctx.moveTo(60 + c * 60, 396); ctx.lineTo(90 + c * 60, 396); ctx.lineTo(80 + c * 60, 418); ctx.lineTo(70 + c * 60, 418); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(40, 446, 320, 30);
        ctx.fillStyle = st.fatica > 0.7 ? "#ff7a6a" : st.fatica > 0.45 ? "#ffd27a" : "#9cf0b6";
        ctx.fillRect(40, 446, 320 * st.fatica, 30);
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.strokeRect(40, 446, 320, 30);
        ctx.fillStyle = "#fff"; ctx.font = "800 26px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.font = "800 30px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.fillText(D.stanchezza, 40, 486);
        if (st.sonno > 0) { ctx.fillStyle = "rgba(10,10,30,0.5)"; ctx.fillRect(0, 0, vw2, h); ctx.fillStyle = "#fff"; ctx.font = "900 70px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.textAlign = "center"; ctx.fillText("Z z z", vw2 / 2, h / 2 - 60); }
        /* il tasto RIPOSA */
        var pronto = st.riposo <= 0;
        var invito = pronto && st.fatica > 0.5 ? 1 + Math.sin(tempo * 8) * 0.05 : 1;
        ctx.save(); ctx.translate(tasto.x + tasto.w / 2, tasto.y + tasto.h / 2); ctx.scale(invito, invito);
        ctx.fillStyle = pronto ? "rgba(150,120,230,0.92)" : "rgba(120,120,140,0.7)";
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-tasto.w / 2, -tasto.h / 2, tasto.w, tasto.h, 30) : ctx.rect(-tasto.w / 2, -tasto.h / 2, tasto.w, tasto.h); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "900 40px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";
        ctx.fillText(pronto ? D.riposa : Math.ceil(st.riposo) + "…", 0, 0);
        ctx.restore();
        ctx.restore();
      }
    }).then(function (esito) {
      mondo.timone = null;
      mondo.noTocchi = false;
      Did.obiettivo(null);
      M.ora(1);
      if (esito === "affondata") {
        window.Suoni.tonfo();
        return Did.mostra(D.affondata).then(function () { return giocaTimone(aiuto + 1); });
      }
      return st;
    });
  }

  /* dove andare per stare lontani dagli scogli (lo usa il compagno quando guida lui) */
  function lontanoDagliScogli(st, vw) {
    var migliore = st.x, punteggio = -1e9;
    for (var x = 100; x <= vw - 100; x += 40) {
      var v = -Math.abs(x - st.x) * 0.2;
      st.scogli.forEach(function (s) { if (s.y > 200 && s.y < 900) v -= Math.max(0, 260 - Math.abs(s.x - x)) * (s.y / 900); });
      if (v > punteggio) { punteggio = v; migliore = x; }
    }
    return migliore;
  }

  /* 6 — Il battito: si conta il proprio polso per 30 secondi, toccando a ogni colpo */
  function tappaBattito() {
    salvaTappa("battito");
    M.ora(1.4);
    B.mostra();
    saliABordo();
    nave.x = Math.max(nave.x, 3800);
    ulisse.cuoreMeta = 96;
    return window.Storia.spiega(T.spiegazioni.conta).then(function () {
      return contaPolso(0);
    }).then(function (bpm) {
      return Did.mostra(D.ulisseBpm.replace("{bpm}", "96"), { icona: "cuore" }).then(function () {
        if (bpm) {
          progressi.polso = bpm;
          window.Salvataggio.salvaProgressi();
          var pg = T.pagine.mioPolso;
          return Q.aggiungi({ id: "mioPolso", titolo: pg.titolo, testo: pg.testo.replace("{bpm}", bpm), roadmap: pg.roadmap, icona: pg.icona });
        }
      });
    }).then(function () {
      return pagina("cambia");
    });
  }

  function contaPolso(tentativo) {
    return new Promise(function (r) {
      P.apri("");
      var el = P.elementi();
      D.polso.split("\n").forEach(function (riga) { el.testo.appendChild(P.paragrafo(riga, "centrato")); });
      el.azioni.appendChild(P.bottone(D.salta, "secondario", function () { P.chiudi(); r(null); }));
      if (window.PolsoCamera && window.PolsoCamera.disponibile()) el.azioni.appendChild(P.bottone(D.fotocamera, "secondario", function () { P.chiudi(); r("camera"); }));
      el.azioni.appendChild(P.bottone(D.via, "principale", function () { P.chiudi(); r("via"); }));
    }).then(function (scelta) {
      if (!scelta) return null;
      if (scelta === "camera") return polsoFotocamera().then(function (bpm) { return bpm || contaPolso(tentativo + 1); });
      Did.obiettivo(OB.polso);
      var st = { t: 0, n: 0, lampo: 0 };
      mondo.polso = st;
      mondo.noTocchi = true;
      return attivita({
        gesto: "polso",
        guida: function () { return st.n < 2 ? { sx: M.vista() / 2, sy: 450, etichetta: D.gestoBattito } : null; },
        giu: function () {
          st.n++; st.lampo = 1;
          M.onda(M.camera.x + M.vista() / 2, 470, { r: 260, colore: [255, 150, 170], vita: 0.5 });
          window.Suoni.battito(0.6);
          M.emetti("stella", M.camera.x + M.vista() / 2, 420, 6, { dispersione: 200, colori: [[255, 120, 140]] });
        },
        aggiorna: function (dt) {
          st.t += dt; st.lampo = Math.max(0, st.lampo - dt * 4);
          if (st.t >= 30) this.fine(st.n);
        },
        disegnaSchermo: function (ctx, vw, h) {
          var cx = vw / 2, cy = h / 2 - 20;
          ctx.save();
          ctx.fillStyle = "rgba(20,24,40,0.55)"; ctx.fillRect(0, 0, vw, h);
          ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 18;
          ctx.beginPath(); ctx.arc(cx, cy, 230, 0, 7); ctx.stroke();
          ctx.strokeStyle = "#ffd27a";
          ctx.beginPath(); ctx.arc(cx, cy, 230, -Math.PI / 2, -Math.PI / 2 + (st.t / 30) * Math.PI * 2); ctx.stroke();
          var s = 1 + st.lampo * 0.25;
          ctx.translate(cx, cy - 30); ctx.scale(s * 3, s * 3);
          ctx.fillStyle = "#e5484d"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, 26); ctx.bezierCurveTo(-40, -6, -22, -34, 0, -14); ctx.bezierCurveTo(22, -34, 40, -6, 0, 26); ctx.fill(); ctx.stroke();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.restore();
          ctx.save();
          ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.font = "900 90px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.fillText(String(st.n), cx, cy + 150);
          ctx.font = "800 40px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.fillText(Math.ceil(30 - st.t) + " s", cx, cy - 300);
          ctx.restore();
        }
      }).then(function (n) {
        mondo.polso = null;
        mondo.noTocchi = false;
        Did.obiettivo(null);
        var bpm = n * 2;
        if (bpm < 40 || bpm > 180) {
          window.Suoni.ops();
          if (tentativo < 1) return Did.mostra(D.strano).then(function () { return contaPolso(tentativo + 1); });
          return null;
        }
        window.Suoni.fanfara(3);
        S.premio(80, M.camera.x + M.vista() / 2, 400, bpm + " bpm", { colore: "#ffb0c0", dim: 80 });
        return Did.mostra(D.contato.replace("{n}", n) + "\n" + D.perDue.replace("{bpm}", bpm), { icona: "battito" }).then(function () { return bpm; });
      });
    });
  }

  /*
   * Il polso con la fotocamera: il dito appoggiato sopra, si vede la propria onda del polso.
   * Non è uno strumento medico; nessuna immagine viene salvata.
   */
  function polsoFotocamera() {
    var PC = window.PolsoCamera;
    return PC.accendi().then(function (ok) {
      if (!ok) return Did.mostra(D.camNo).then(function () { return 0; });
      Mt("fotocamera");
      var st = { t: 0, misura: -1, bpm: 0 };
      mondo.noTocchi = true;
      Did.obiettivo(OB.camera);
      return attivita({
        gesto: "fotocamera",
        aggiorna: function (dt) {
          st.t += dt;
          if (st.misura < 0) { if (PC.ditoSopra()) { st.sopra = (st.sopra || 0) + dt; if (st.sopra > 1.5) st.misura = 0; } else st.sopra = 0; }
          else {
            st.misura += dt;
            if (!PC.ditoSopra()) { st.misura = -1; st.sopra = 0; M.scritta(D.camDito, M.camera.x + M.vista() / 2, 300, { dim: 46, colore: "#ffe08a", vita: 1.4 }); }
            if (st.misura >= 20) { st.bpm = PC.bpm(15); this.fine(); }
          }
          if (st.t > 60 || (st.t > 25 && st.misura < 0)) this.fine();
        },
        disegnaSchermo: function (ctx, vw, h) {
          ctx.save();
          ctx.fillStyle = "rgba(20,10,14,0.75)"; ctx.fillRect(0, 0, vw, h);
          ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.font = "900 44px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";
          ctx.fillText(st.misura < 0 ? D.camAppoggia : D.camFermo + " " + Math.ceil(20 - st.misura) + " s", vw / 2, 170);
          /* la propria onda del polso */
          var o = st.misura >= 0 ? PC.onda(5) : [];
          if (o.length > 10) {
            var vs = o.map(function (x) { return x[1]; }), mx = Math.max.apply(null, vs), mn = Math.min.apply(null, vs), t0 = o[0][0], t1 = o[o.length - 1][0];
            ctx.strokeStyle = "#ff6b7a"; ctx.lineWidth = 6; ctx.lineJoin = "round";
            ctx.beginPath();
            o.forEach(function (x, i) {
              var px = vw * 0.1 + (x[0] - t0) / Math.max(1, t1 - t0) * vw * 0.8, py = 600 - (x[1] - mn) / Math.max(0.01, mx - mn) * 260;
              if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
            });
            ctx.stroke();
          }
          ctx.font = "700 26px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";
          ctx.fillStyle = "rgba(255,255,255,0.8)";
          ctx.fillText(D.camNota, vw / 2, h - 90);
          ctx.restore();
        }
      }).then(function () {
        PC.spegni();
        mondo.noTocchi = false;
        Did.obiettivo(null);
        var bpm = st.bpm;
        if (bpm < 40 || bpm > 180) return Did.mostra(D.camDebole).then(function () { return 0; });
        window.Suoni.fanfara(3);
        S.premio(80, M.camera.x + M.vista() / 2, 400, bpm + " bpm", { colore: "#ffb0c0", dim: 80 });
        return Did.mostra(D.camRisultato.replace("{bpm}", bpm), { icona: "battito" }).then(function () { return bpm; });
      });
    });
  }

  /* 7 — Itaca in vista: Ulisse dorme; si batte il tempo del suo cuore lento */
  function tappaSonno() {
    salvaTappa("sonno");
    B.mostra();
    saliABordo();
    nave.x = Math.max(nave.x, 4300);
    M.ora(2.5); M.ora(3, 4);
    mondo.itaca = 1;
    nave.lanterna = true;
    return Did.mostra(D.itaca, { icona: "casa" }).then(function () {
      ulisse.posa = "dorme"; ulisse.offset = -120;
      ulisse.cuoreMeta = 56;
      return Did.mostra(D.dorme);
    }).then(function () {
      return giocaRitmo();
    }).then(function () {
      return Did.mostra(D.compagni);
    }).then(function () {
      return pagina("sempre");
    });
  }

  /* impostazione «più tempo»: i giochi di velocità lasciano più margine (la guida del respiro non cambia) */
  function piuTempo() { try { return !!window.Salvataggio.impostazioni().piuTempo; } catch (e) { return false; } }

  function giocaRitmo() {
    var periodo = 60 / 54, colpi = 14;
    /* con «più tempo» il battito resta vero (54 al minuto), ma la finestra per toccare è più larga */
    var giusto = piuTempo() ? 0.2 : 0.13, quasi = piuTempo() ? 0.4 : 0.28;
    var st = { t: -1.2, k: -1, punti: 0, giudizi: [], ultimo: -1 };
    mondo.ritmo = st;
    mondo.noTocchi = true;
    Did.obiettivo(OB.ritmo);
    return attivita({
      gesto: "ritmo",
      guida: function () { return st.punti < 2 ? { sx: M.vista() / 2, sy: 330, etichetta: D.gestoRitmo } : null; },
      giu: function () {
        /* il battito più vicino */
        var i = Math.round(st.t / periodo);
        if (i < 0 || i >= colpi || i === st.ultimo) return;
        var d = Math.abs(st.t - i * periodo);
        st.ultimo = i;
        var x = M.camera.x + M.vista() / 2;
        if (d < giusto) { st.punti++; S.serie(); S.premio(30, x, 300, D.perfetto, { serie: true, colore: "#ffb0c0" }); M.onda(x, 330, { r: 220, colore: [255, 160, 180], vita: 0.6 }); window.Suoni.battito(0.7); }
        else if (d < quasi) { S.premio(15, x, 300, D.bene2, { colore: "#ffd27a" }); window.Suoni.battito(0.4); M.onda(x, 330, { r: 160, colore: [255, 220, 140], vita: 0.5 }); }
        else { S.rompi(); M.scritta(D.fuoriTempo, x, 300, { dim: 44, colore: "#aab" }); }
      },
      aggiorna: function (dt) {
        st.t += dt;
        /* i battiti che si vedono sono gli stessi che contano: da 0 a colpi - 1 */
        var i = Math.floor(st.t / periodo);
        if (i > st.k && i < colpi) {
          st.k = i;
          /* intanto i compagni si avvicinano all'otre, un passo per battito */
          compagni.forEach(function (c) { c.offset += (60 - c.offset) * 0.08; });
          M.onda(M.camera.x + M.vista() / 2, 330, { r: 130, colore: [255, 120, 140], vita: 0.6, spessore: 5 });
          if (B.visibile()) B.vai(56);
        }
        if (st.t > (colpi - 1) * periodo + 0.5) this.fine();
      },
      disegnaSchermo: function (ctx, vw, h, p, tempo) {
        var cx = vw / 2, cy = 330;
        var f = ((st.t % periodo) + periodo) % periodo / periodo;
        var vicinoBattito = Math.min(f, 1 - f);
        ctx.save();
        /* il bersaglio fisso: quando il cerchio che si stringe arriva qui, si tocca */
        ctx.strokeStyle = vicinoBattito < 0.08 ? "#ffd65a" : "rgba(255,255,255,0.55)"; ctx.lineWidth = vicinoBattito < 0.08 ? 12 : 6;
        ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.arc(cx, cy, 80, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = "rgba(255,190,200,0.9)"; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(cx, cy, 80 + (1 - f) * 190, 0, 7); ctx.stroke();
        var s = 1 + (vicinoBattito < 0.08 ? 0.25 : 0);
        ctx.translate(cx, cy); ctx.scale(2.6 * s, 2.6 * s);
        ctx.fillStyle = "#e5484d"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 26); ctx.bezierCurveTo(-40, -6, -22, -34, 0, -14); ctx.bezierCurveTo(22, -34, 40, -6, 0, 26); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "800 34px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";
        ctx.fillText("54 bpm · " + Math.min(colpi, st.k + 1) + " / " + colpi, cx, cy + 300);
        /* i primi battiti: la parola ORA quando è il momento */
        if (st.k < 4 && vicinoBattito < 0.1 && st.t > 0) {
          ctx.font = "900 64px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.fillStyle = "#ffd65a";
          ctx.fillText(D.ora, cx + 230, cy);
        }
        ctx.restore();
      }
    }).then(function () {
      mondo.ritmo = null;
      mondo.noTocchi = false;
      Did.obiettivo(null);
      progressi.ritmoPunti = st.punti;
    });
  }

  /* 8 — L'otre aperto: la tempesta. Prima si tiene dritta la nave, poi la prova */
  function tappaTempesta() {
    salvaTappa("tempesta");
    B.mostra();
    saliABordo();
    nave.x = Math.max(nave.x, 4700);
    M.ora(3); M.ora(3.6, 3);
    mondo.itaca = 1; nave.lanterna = true;
    ulisse.posa = "dorme"; ulisse.offset = -120;
    compagni.forEach(function (c) { c.offset = 20 + compagni.indexOf(c) * 60; });
    return S.indovina(D.indovinaOtre, [{ icona: "💰", testo: D.oro }, { icona: "🌬️", testo: D.venti }], 1).then(function () {
      otre.aperto = true; otre.gonfio = 0;
      M.lampo([235, 240, 255], 1); M.scuoti(30, 1); window.Suoni.tuono();
      M.zoom(1.2, 1.4, { x: otre.x, y: SUOLO - 150 });
      ["borea", "noto", "euro", "borea", "noto", "euro"].forEach(function (t, i) {
        var a = -Math.PI / 2 + (i - 2.5) * 0.45;
        mondo.venti.push({ tipo: t, x: otre.x, y: SUOLO - 160, vx: Math.cos(a) * 520, vy: Math.sin(a) * 420, arrabbiato: true, s: 1.1 });
      });
      M.scritta(D.escono, otre.x, SUOLO - 460, { dim: 70, colore: "#ffb0a0", vita: 2.4 });
      mondo.tempesta = 1;
      mondo.itaca = 0;
      ulisse.posa = "fermo"; ulisse.offset = -380;
      compagni.forEach(function (c, i) { c.offset = [-230, 150, 300][i]; });
      ulisse.cuoreMeta = 130;
      return attendi(1800);
    }).then(function () { return giocaEquilibrio(0); }).then(function () {
      /* chi ha riposato al timone ha più forze nella tempesta */
      var riposato = (progressi.riposi || 0) > 0;
      var prima = riposato ? Did.mostra(D.riposoPremio, { icona: "luna" }) : Promise.resolve();
      return prima.then(function () { return prova("tempesta", "oroTempesta", function () { saliABordo(); }, riposato ? 1 : 0); });
    });
  }

  /* aiuto: come per il timone, dopo ogni nave rovesciata le onde spingono meno; dalla terza si arriva in fondo comunque */
  function giocaEquilibrio(aiuto) {
    aiuto = aiuto > 0 ? aiuto : 0;
    var st = { a: 0, va: 0, t: 0, spinta: 0, prossima: 1, lato: 0, colpi: ((progressi.riposi || 0) > 0 ? 4 : 3) + Math.min(2, aiuto), durata: 22, lampo: 3 };
    mondo.equilibrio = st;
    mondo.noTocchi = true;
    Did.obiettivo(OB.tempesta);
    return attivita({
      gesto: "equilibrio",
      guida: function () {
        if (Math.abs(st.a) < 0.12 && st.t > 2) return null;
        var lato = st.a > 0 ? -1 : 1;
        return { sx: M.vista() * (lato < 0 ? 0.25 : 0.75), sy: 1000 - 140, gesto: "tieni" };
      },
      giu: function (wx, wy, sx) {
        st.lato = sx < M.vista() / 2 ? -1 : 1; st.dito = true;
        if (!st.chiestaInclinazione && window.Inclinazione) { st.chiestaInclinazione = true; window.Inclinazione.accendi(); }
      },
      muovi: function (wx, wy, sx) { st.lato = sx < M.vista() / 2 ? -1 : 1; },
      su: function () { st.lato = 0; st.dito = false; },
      aggiorna: function (dt) {
        st.t += dt;
        st.prossima -= dt;
        if (st.prossima <= 0) { st.prossima = 0.9 + Math.random() * 1.1; st.spinta = (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.6 + st.t * 0.02) * Math.pow(0.75, aiuto); window.Suoni.whoosh(); M.scuoti(6, 0.3); M.onda(nave.x + st.spinta * 300, SUOLO + 60, { r: 260, colore: [220, 240, 255], vita: 0.8 }); M.emetti("goccia", nave.x + st.spinta * 300, SUOLO + 40, 30, { vy: -700, dispersione: 500 }); }
        st.lampo -= dt;
        if (st.lampo <= 0) { st.lampo = 3 + Math.random() * 3; M.lampo([235, 240, 255], 0.8); window.Suoni.tuono(); M.scuoti(14, 0.4); }
        /* anche inclinando il telefono: si sposta il peso della ciurma da quella parte */
        var IN = window.Inclinazione;
        if (!st.dito && IN && IN.attiva()) {
          var g = IN.gradi();
          st.lato = Math.abs(g) < 4 ? 0 : limita(g / 15, -1, 1);
          if (st.lato && !st.usataInclinazione) { st.usataInclinazione = true; Mt("inclina"); }
        }
        st.va += (st.spinta * 1.3 + st.lato * 2.2 - st.a * 0.8 - st.va * 1.4) * dt;
        st.a += st.va * dt;
        nave.sbanda = st.a * 0.6;
        if (Math.abs(st.a) > 0.85) {
          if (aiuto < 3 || st.colpi > 1) st.colpi--; st.a = 0; st.va = 0;
          M.scuoti(30, 0.6); M.lampo([255, 90, 70], 0.4); window.Suoni.tonfo(); S.rompi();
          M.emetti("goccia", nave.x, SUOLO, 50, { vy: -800, dispersione: 900 });
          M.scritta(D.ribaltata, nave.x, SUOLO - 460, { dim: 54, colore: "#ff9a8a", vita: 1.8 });
        } else if (Math.abs(st.a) > 0.55 && Math.random() < dt * 2) M.scritta(D.rovescia, nave.x, SUOLO - 460, { dim: 50, colore: "#ffd27a", vita: 0.8 });
        ulisse.cuoreMeta = 100 + Math.abs(st.a) * 60;
        st.premioT = (st.premioT || 0) + dt;
        if (st.premioT >= 5 && Math.abs(st.a) < 0.4) { st.premioT = 0; S.premio(20, nave.x, SUOLO - 520, D.tieniDuro, { colore: "#9cf0ff", dim: 50 }); }
        if (st.colpi <= 0) { this.fine("persa"); return; }
        if (st.t >= st.durata) this.fine("ok");
      },
      disegnaSchermo: function (ctx, vw, h, p, tempo) {
        AM.pioggia(ctx, vw, h, tempo, 1);
        ctx.save();
        /* metà sinistra e destra: dove tenere premuto */
        /* il lato da premere è quello che si alza: si illumina */
        var giusto = Math.abs(st.a) < 0.12 ? 0 : (st.a > 0 ? -1 : 1);
        [-1, 1].forEach(function (l) {
          var x = l < 0 ? 0 : vw / 2;
          ctx.fillStyle = st.lato === l ? "rgba(255,217,138,0.35)" : giusto === l ? "rgba(255,217,138," + (0.14 + 0.1 * Math.sin(tempo * 8)) + ")" : "rgba(255,255,255,0.05)";
          ctx.fillRect(x, h - 260, vw / 2, 260);
          ctx.fillStyle = giusto === l ? "#ffd65a" : "rgba(255,255,255,0.7)"; ctx.font = "900 44px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(giusto === l ? D.qui : (l < 0 ? D.sinistra : D.destra), x + vw / 4, h - 130);
        });
        /* inclinometro */
        var cx = vw / 2, cy = 260;
        ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(cx, cy, 120, Math.PI + 0.3, -0.3); ctx.stroke();
        ctx.strokeStyle = "#ff7a6a";
        ctx.beginPath(); ctx.arc(cx, cy, 120, Math.PI + 0.3, Math.PI + 0.75); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, 120, -0.75, -0.3); ctx.stroke();
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(st.a);
        ctx.strokeStyle = Math.abs(st.a) > 0.55 ? "#ff7a6a" : "#fff"; ctx.lineWidth = 10; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -110); ctx.stroke();
        ctx.restore();
        for (var c = 0; c < Math.max(3, st.colpi); c++) { ctx.fillStyle = c < st.colpi ? "#f2c94c" : "rgba(255,255,255,0.25)"; ctx.beginPath(); ctx.arc(cx - 50 + c * 50, cy + 50, 14, 0, 7); ctx.fill(); }
        ctx.fillStyle = "#fff"; ctx.font = "800 34px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; ctx.textAlign = "center";
        ctx.fillText(Math.max(0, Math.ceil(st.durata - st.t)) + " s", cx, cy + 110);
        ctx.restore();
      }
    }).then(function (esito) {
      mondo.equilibrio = null;
      mondo.noTocchi = false;
      Did.obiettivo(null);
      nave.sbanda = 0;
      if (esito === "persa") return Did.mostra(D.affondata).then(function () { return giocaEquilibrio(aiuto + 1); });
      window.Suoni.fanfara(2);
      S.premio(100, nave.x, SUOLO - 460, D.resistito, { colore: "#9cf0ff", dim: 64 });
      return attendi(1200);
    });
  }

  /* 9 — Di nuovo da Eolo: dice di no. Si torna alla nave sugli scogli */
  function tappaRifiuto() {
    salvaTappa("rifiuto");
    B.mostra();
    return S.sipario(null, null, function () {
      M.ora(1.2);
      mondo.tempesta = 0.2; mondo.venti = []; mondo.itaca = 0;
      nave.x = PORTO; nave.sbanda = 0; nave.lanterna = false;
      otre.aBordo = false; otre.visibile = false;
      ulisse.aBordo = false; ulisse.posa = "fermo"; ulisse.x = ulisse.dest = 1300; ulisse.verso = -1;
      eolo.x = eolo.dest = 1000; eolo.verso = 1;
      mondo.famiglia = true; mondo.passerella = true;
      M.camera.segui = ulisse;
      M.camera.x = Math.max(0, ulisse.x - M.vista() * 0.5);
    }).then(function () {
      return Did.mostra(D.indietro);
    }).then(function () {
      return vai(eolo, 1150, 200);
    }).then(function () {
      M.scritta(D.no, eolo.x, SUOLO - 420, { dim: 100, colore: "#ff8a7a", vita: 2.4 });
      M.lampo([255, 120, 90], 0.5); M.scuoti(22, 0.6); window.Suoni.tuono();
      ulisse.cuoreMeta = 124;
      return Did.mostra(D.eoloNo, { icona: "corona" });
    }).then(function () {
      return Did.mostra(D.tristi);
    }).then(function () {
      /* prima di decidere, tre respiri lenti */
      return respira({
        respiri: 3, calibra: progressi.ritmo ? 0 : 1, obiettivo: OB.treRespiri,
        respiro: function (q) {
          ulisse.cuoreMeta = Math.max(88, ulisse.cuoreMeta - (q === "lento" ? 12 : q === "bene" ? 7 : 2));
          if (q === "lento" || q === "bene") { S.premio(q === "lento" ? 40 : 20, ulisse.x, SUOLO - 420, q === "lento" ? D.lento : D.bene, { colore: "#9cf0b6" }); M.onda(ulisse.x, SUOLO - 150, { r: 220, colore: [180, 255, 210], vita: 0.8 }); }
          else { M.scritta(D.veloce, ulisse.x, SUOLO - 420, { dim: 46, colore: "#ffb0a0" }); }
        }
      });
    }).then(function () {
      return S.indovina(D.indovinaCompagni, [{ icona: "😠", testo: D.arrabbia }, { icona: "🌬️", testo: D.parla }], 1);
    }).then(function () {
      ulisse.cuoreMeta = 90;
      return Did.mostra(D.alleNavi);
    }).then(function () {
      return prova("scogli", "oroScogli", function () { saliABordo(); });
    });
  }

  /* 10 — Piano piano, verso casa: ogni espirazione lenta calma un vento */
  function tappaPiano() {
    salvaTappa("piano");
    M.ora(1.3);
    B.mostra();
    saliABordo();
    nave.x = Math.max(nave.x, 2700);
    mondo.tempesta = 0.4; mondo.itaca = 0.15;
    ulisse.cuoreMeta = 112;
    return pagina("freno").then(preparaSoffio).then(function () {
      return Did.mostra(D.altraStrada);
    }).then(function () {
      var cx = M.camera.x, vw = M.vista();
      mondo.venti = [];
      ["borea", "noto", "euro", "borea", "noto", "euro", "borea"].forEach(function (t, i) {
        mondo.venti.push({ tipo: t, x: cx + vw * (0.15 + 0.7 * ((i * 0.41) % 1)), y: 220 + (i % 3) * 90, vx: (i % 2 ? 1 : -1) * 160, vy: 70, arrabbiato: true, basso: 470 });
      });
      return Did.mostra(D.calmaVento, { icona: "vento" });
    }).then(function () {
      var calmati = 0, totale = 7, veloci = 0;
      var partenza = nave.x, arrivo = ITACA;
      return respira({
        respiri: totale, continua: true, obiettivo: OB.piano,
        durante: function (dt, fase, f) {
          if (fase === "fuori") { nave.vela = 0.3 + 0.6 * Math.min(1, f); nave.vx = Math.max(nave.vx, 70); }
          mondo.itaca = 0.15 + 0.85 * calmati / totale;
          mondo.tempesta = 0.4 * (1 - calmati / totale);
        },
        respiro: function (q) {
          var x = ulisse.x, y = SUOLO - 440;
          if (q === "misura") { S.premio(10, x, y, null, { dim: 40 }); return false; }
          /* chi soffia sempre in fretta non resta fermo qui: ogni tre respiri un vento si calma da solo */
          var stanco = q === "veloce" && ++veloci % 3 === 0;
          if (q === "lento" || q === "bene" || stanco) {
            var w = mondo.venti.filter(function (v) { return v.arrabbiato && !v.calmo; })[0];
            if (w) {
              w.calmo = true; w.arrabbiato = false; calmati++;
              S.serie();
              S.premio(q === "lento" ? 80 : stanco ? 10 : 50, w.x, w.y - 120, D.calmato, { serie: true, colore: "#9cf0b6", dim: 60 });
              M.emetti("stella", w.x, w.y, 24, { dispersione: 300, colori: [[180, 255, 210], [255, 255, 255]] });
              window.Suoni.ding(calmati);
            }
            nave.vx = 260;
            nave.x = Math.min(arrivo - 1200, nave.x + (arrivo - 1200 - partenza) / totale * 0.6);
            ulisse.cuoreMeta = Math.max(76, 112 - calmati * 5.5);
          } else {
            S.rompi();
            M.scritta(D.scappato, x, y, { dim: 46, colore: "#ffb0a0", vita: 2 });
            M.scuoti(16, 0.5); window.Suoni.whoosh();
            nave.vx = -180;
            ulisse.cuoreMeta = Math.min(120, ulisse.cuoreMeta + 4);
          }
          return calmati >= totale;
        }
      });
    }).then(function () {
      /* tutti calmi: si arriva; il microfono non serve più */
      if (window.Soffio) window.Soffio.spegni();
      mondo.tempesta = 0; mondo.itaca = 1;
      return attivita({
        aggiorna: function (dt) {
          nave.vx = 420; nave.vela = 1;
          if (nave.x >= ITACA) this.fine();
        }
      });
    }).then(function () {
      nave.vx = 0;
      M.zoom(1.2, 4, { x: nave.x, y: SUOLO - 250 });
      M.coriandoli(nave.x, SUOLO - 500, 140);
      M.emetti("stella", nave.x, 260, 380, { dispersione: 1400, colori: [[255, 210, 120], [140, 220, 255], [255, 140, 170]] });
      window.Suoni.fanfara(3);
      for (var i = 0; i < 6; i++) (function (k) { setTimeout(function () { M.emetti("stella", nave.x - 600 + k * 240, 200, 120, { dispersione: 800, colori: [[255, 210, 120], [140, 220, 255], [255, 140, 170]] }); window.Suoni.ding(k); }, k * 300); })(i);
      S.premio(150, nave.x, SUOLO - 500, D.casa, { colore: "#ffd27a", dim: 110 });
      ulisse.cuoreMeta = 74;
      return Did.mostra(D.arrivati, { icona: "casa" });
    }).then(function () {
      return pagina("casa");
    }).then(function () {
      salvaTappa("fine");
      progressi.completato = true;
      window.Salvataggio.salvaProgressi();
      return finale();
    });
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
    return new Promise(function (fatto) {
      /* la grande festa finale: fuochi d'artificio dietro al pannello */
      M.fuochi(12, { ogni: 0.45 });
      setTimeout(function () { M.fuochi(8, { ogni: 0.6 }); }, 6500);
      P.apri(F.titolo);
      var el = P.elementi();
      var r = S.riepilogo(), I = window.Icone, Fm = window.Storia.formatta;
      var box = document.createElement("div");
      box.className = "finale";
      box.innerHTML =
        '<div class="bottino">' +
        '<div class="premio-finale"><b>' + r.punti + "</b><span>" + F.punti + "</span></div>" +
        '<div class="premio-finale">' + I.svg("stella") + "<b>" + r.stelle + "/" + r.max + "</b><span>" + F.stelle + "</span></div>" +
        '<div class="premio-finale">' + I.svg("puzzle") + "<b>" + Q.numero() + "/" + Q.totale() + "</b><span>" + F.carte + "</span></div>" +
        "</div>" + rigaDomande() +
        '<div class="diritto-finale">' + I.svg("luna") + "<div><p class=\"grande\">" + Fm(F.diritto) + '</p><p class="piccolo">' + Fm(F.fonte) + "</p></div></div>" +
        '<div class="diritto-finale">' + I.svg("casa") + "<div><p class=\"grande\">" + Fm(F.diritto2) + '</p><p class="piccolo">' + Fm(F.fonte2) + "</p></div></div>" +
        '<p class="domanda-finale">' + Fm(F.domanda) + "</p>";
      el.testo.appendChild(box);
      el.azioni.appendChild(P.bottone(window.TESTI.gioco.quaderno, "secondario", function () {
        Q.mostra().then(finale).then(fatto);
      }));
      el.azioni.appendChild(P.bottone(F.torna, "principale", function () {
        P.chiudi();
        fatto();
        window.location.reload();
      }));
    });
  }

  /* ---------- posizioni per riprendere una tappa ---------- */

  function posiziona(tappa) {
    var i = TAPPE.indexOf(tappa);
    if (i < 0) i = 0;
    ulisse.aBordo = false; ulisse.posa = "fermo"; ulisse.offset = 0; ulisse.cuore = 80; ulisse.cuoreMeta = 80;
    otre.visibile = i >= 1; otre.legato = i >= 2; otre.aBordo = false; otre.aperto = i >= 8;
    mondo.famiglia = true; mondo.passerella = i < 3 || tappa === "rifiuto";
    nave.x = PORTO; nave.lanterna = false;
    mondo.itaca = 0; mondo.tempesta = 0; mondo.venti = [];
    var ore = { eolo: 1, otre: 1, porto: 1, respiro: 1, timone: 1, battito: 1.4, sonno: 3, tempesta: 3.4, rifiuto: 1.2, piano: 1.3, fine: 1.2 };
    M.ora(ore[tappa] === undefined ? 1 : ore[tappa]);
    if (tappa === "eolo" || !tappa) { ulisse.x = ulisse.dest = 380; }
    else if (tappa === "otre" || tappa === "porto") { ulisse.x = ulisse.dest = 900; otre.x = 1380; }
    else if (tappa === "rifiuto") { ulisse.x = ulisse.dest = 1300; }
    else {
      var navi = { respiro: PORTO, timone: 3200, battito: 3800, sonno: 4300, tempesta: 4700, piano: 2700, fine: ITACA };
      nave.x = navi[tappa] || PORTO;
      saliABordo();
      nave.x = navi[tappa] || PORTO;
      if (tappa === "sonno" || tappa === "tempesta") mondo.itaca = 1;
      if (tappa === "fine") mondo.itaca = 1;
      if (tappa === "tempesta") otre.aperto = false;
      aBordo();
    }
    M.camera.segui = ulisse;
    M.camera.x = Math.max(0, ulisse.x - M.vista() * 0.38);
  }

  /* ---------- interfaccia pubblica ---------- */

  window.Livello2 = {
    carica: function () {
      document.body.classList.remove("cultura-greca", "cultura-andalusa");
      document.body.classList.add("cultura-greca");
      window.Arte.figureNere = true;
      progressi = window.Salvataggio.progressi("livello2");
      M.caricaScena(scenaLivello = {
        larghezza: LARGHEZZA,
        sfondo: "mare",
        spiaggiaDa: LARGHEZZA + 1000,
        disegnaLontano: disegnaLontano,
        disegnaFondo: disegnaFondo,
        disegna: disegna,
        disegnaDavanti: disegnaDavanti,
        disegnaColore: disegnaColore,
        aggiorna: aggiorna,
        luci: luci,
        calore: function () { return []; },
        tocca: tocca
      });
      window.Fondale.carica("livello2");
      S.prepara(progressi);
      Q.catalogo(T.pagine);
      window.Storia.usa(T.capitoli, ORDINE);
      posiziona(progressi.tappa || "eolo");
    },

    /* opz.solo: gioca solo la tappa scelta (per provare il gioco con calma) */
    inizia: function (opz) {
      opz = opz || {};
      var tappa = progressi.tappa;
      var sequenza = { eolo: tappaEolo, otre: tappaOtre, porto: tappaPorto, respiro: tappaRespiro, timone: tappaTimone,
        battito: tappaBattito, sonno: tappaSonno, tempesta: tappaTempesta, rifiuto: tappaRifiuto, piano: tappaPiano };
      var da = tappa ? ORDINE.indexOf(tappa) : 0;
      if (tappa === "fine") return finale();
      var inizio = tappa ? Promise.resolve() : window.Storia.prologo(T.prologo);
      S.mostra();
      document.getElementById("inventario").classList.add("nascosto");
      var scelte = ORDINE.slice(Math.max(0, da));
      if (opz.solo) scelte = scelte.slice(0, 1);
      return scelte.reduce(function (pr, nome) {
        return pr.then(function () {
          document.getElementById("num-capitolo").textContent = ORDINE.indexOf(nome) + 1;
          return S.sipario(null, null, null, undefined, undefined, function () { return window.Storia.capitolo(nome); });
        }).then(function () {
          if (MASSIMI[nome]) S.tappa(nome, MASSIMI[nome]);
          return sequenza[nome]();
        }).then(function () {
          if (MASSIMI[nome]) return S.stelle();
        });
      }, inizio).catch(function (e) { if (window.console) console.error(e); });
    },

    obiettiviTotali: function () { return Object.keys(MASSIMI).length * 3; },

    /* solo una prova platform, per provarla con calma */
    provaSola: function (nome) {
      var ORO = { porto: "oroPorto", scogli: "oroScogli", tempesta: "oroTempesta" };
      if (!ORO[nome]) return Promise.resolve();
      S.mostra();
      return prova(nome, ORO[nome], function () { saliABordo(); });
    },

    /*
     * Sfida di classe: da proiettare. Tutta la classe respira insieme seguendo il grande cerchio
     * (aria dentro 4 secondi, fuori 6); con il microfono acceso la nave avanza solo se la classe soffia piano.
     */
    sfidaClasse: function () {
      progressi = progressi || window.Salvataggio.progressi("livello2");
      S.mostra();
      B.mostra();
      saliABordo();
      nave.x = 2700; mondo.itaca = 0.15; mondo.tempesta = 0.3; mondo.famiglia = false;
      ulisse.cuore = 96; ulisse.cuoreMeta = 96;
      M.ora(1.2);
      M.camera.segui = ulisse;
      var lenti = 0, totale = 8;
      return Did.mostra(D.classe1, { icona: "vento" }).then(function () {
        return Did.mostra(D.classe2);
      }).then(preparaSoffio).then(function () {
        return respira({
          respiri: totale, meta: { dentro: 4, fuori: 6 }, obiettivo: OB.classe,
          durante: function (dt, fase, f) {
            if (fase === "fuori") { nave.vela = 0.3 + 0.7 * Math.min(1, f); nave.vx = Math.max(nave.vx, 120); }
            mondo.itaca = 0.15 + 0.85 * lenti / totale;
            mondo.tempesta = 0.3 * (1 - lenti / totale);
          },
          respiro: function (q) {
            if (q === "lento" || q === "bene") {
              lenti++;
              S.serie();
              S.premio(50, ulisse.x, SUOLO - 440, q === "lento" ? D.lento : D.bene, { serie: true, colore: "#9cf0b6", dim: 70 });
              ulisse.cuoreMeta = Math.max(72, ulisse.cuoreMeta - 3);
              nave.x += 260;
            } else { S.rompi(); M.scritta(D.veloce, ulisse.x, SUOLO - 440, { dim: 50, colore: "#ffb0a0" }); }
          }
        });
      }).then(function () {
        if (window.Soffio) window.Soffio.spegni();
        M.coriandoli(ulisse.x, SUOLO - 500, 140);
        M.emetti("stella", ulisse.x, 260, 300, { dispersione: 1400, colori: [[255, 210, 120], [140, 220, 255], [255, 140, 170]] });
        window.Suoni.fanfara(3);
        M.fuochi(lenti >= totale - 1 ? 7 : 3, {});
        return Did.mostra(D.classeFine.replace("{n}", lenti).replace("{t}", totale), { icona: "casa" });
      });
    },

    /* Solo per i test automatici */
    debug: function () {
      return {
        tappa: progressi.tappa,
        mondo: mondo, ulisse: ulisse, nave: nave, otre: otre, famiglia: famiglia, compagni: compagni,
        aSchermo: function (wx, wy) { return M.aSchermo(wx, wy); }
      };
    }
  };
})();
