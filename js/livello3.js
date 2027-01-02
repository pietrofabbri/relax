/*
 * Livello 3: Sinuhe e le ombre (storia: il Racconto di Sinuhe, Egitto).
 * Filone E della roadmap (E1.1-E1.6), più A1.3 e M1.4. Scheda: documentazione/livelli/03-deserto-sinuhe.md
 *
 * Il corpo da governare cresce ancora: dopo il respiro del livello 2 qui entra l'EMOZIONE. Quando scatta l'allarme
 * si dà un nome a ciò che si sente, poi si respira piano: il cerchio di luce si allarga e l'ombra si vede per quello che è.
 *
 * Le 18 scelte, decise il 26/12/2026, restano interruttori (js/livelli/scelte-3.js). SC.si(7) = risposta alla domanda 7.
 *
 *  1 notizia      prendere le parole che escono dalla tenda; la prima carta-emozione        E1.1
 *  2 allarme      dove si sente la paura; restare nascosti dalla lanterna                   E1.2, R1.3
 *  3 fiume        la barca senza timone, guidata dal respiro (scelta 9)                     R1.6
 *  4 buio         tre allarmi, tre nomi, nove respiri; prova a piattaforme "dune"           E1.4
 *  5 sete         i miraggi, chiedere aiuto, il pozzo, bere a piccoli sorsi                 A1.3, M1.4
 *  6 accoglienza  montare la tenda, gli anni che passano, accogliere un altro               E1.5 (art. 14)
 *  7 sfida        una prova di calma; prova a piattaforme "oasi"                            E1.3
 *  8 lettera      scrivere al re ciò che si sente                                           E1.6
 *  9 ritorno      davanti al re, con l'aiuto dei suoi figli; prova "sabbia" (scelta 18)     E1.6 (art. 13)
 * 10 onda         l'onda di sabbia si ferma con nome e respiri                              ripasso
 */
(function () {
  "use strict";

  var T = window.TESTI.livello3, D = T.d, OB = T.obiettivi, SC = window.Scelte3;
  var M = window.Mondo, A = window.Arte, AD = window.ArteDeserto;
  var Did = window.Didascalia, Q = window.Quaderno, B = window.Battito, P = window.Pannello, S = window.Spettacolo;
  var SUOLO = 790, LARGHEZZA = 4600, TAU = Math.PI * 2;
  var FONT = "'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";

  /* senza il fiume (scelta 9) il livello ha nove tappe */
  var ORDINE = ["notizia", "allarme", "fiume", "buio", "sete", "accoglienza", "sfida", "lettera", "ritorno", "onda"]
    .filter(function (t) { return t !== "fiume" || SC.si(9); });
  var TAPPE = ORDINE.concat(["fine"]);
  var LUOGHI = { notizia: "campo", allarme: "campo", fiume: "fiume", buio: "notte", sete: "giorno", accoglienza: "tende", sfida: "tende", lettera: "tende", ritorno: "palazzo", onda: "onda", fine: "palazzo" };
  var ORE = { notizia: 3, allarme: 3, fiume: 3, buio: 3, sete: 1, accoglienza: 1, sfida: 1.2, lettera: 1.8, ritorno: 1, onda: 1.5, fine: 1.2 };
  /* punteggio pieno di ogni tappa: serve per le stelle */
  var MASSIMI = { notizia: 200, allarme: 220, fiume: 300, buio: 600, sete: 360, accoglienza: 340, sfida: 280, lettera: 160, ritorno: 330, onda: 600 };

  var progressi, scenaLivello = null;
  /* i nomi scelti restano solo in memoria: ciò che uno sente non si salva sul telefono */
  var nomi = [];

  /* ---------- personaggi ---------- */

  function persona(o) {
    return Object.assign({ x: 900, y: SUOLO, verso: 1, passo: 0, posa: "fermo", salto: 0, vy: 0, equip: {}, dest: undefined, vel: 260, cuore: 74, respiro: 1.6, scala: 1 }, o);
  }
  var GIOVANE = [30, 22, 20], VECCHIO = [226, 224, 220];
  var sinuhe = persona({ veste: "#efe6d0", capelli: GIOVANE, pelleColore: [160, 108, 72] });
  var principe = persona({ veste: "#8a4a3a", barba: true, capelli: [50, 34, 26], pelleColore: [186, 136, 98], verso: -1 });
  var pastora = persona({ veste: "#3f7a72", capelli: [44, 30, 24], pelleColore: [168, 116, 80], verso: -1 });
  var forte = persona({ veste: "#a5532f", barba: true, capelli: [26, 20, 18], pelleColore: [150, 100, 68], verso: -1, scala: 1.3 });
  var ospite = persona({ veste: "#7a6a9a", capelli: [70, 50, 36], pelleColore: [120, 82, 58], verso: -1 });
  var re = persona({ veste: "#f6f0dc", capelli: [20, 16, 16], pelleColore: [158, 106, 70], verso: -1, posa: "siede" });
  var figli = [
    persona({ veste: "#e0a32a", capelli: [26, 20, 18], pelleColore: [160, 108, 72], scala: 0.72 }),
    persona({ veste: "#2f6f8f", capelli: [34, 24, 20], pelleColore: [150, 100, 66], scala: 0.8 }),
    persona({ veste: "#b5532f", capelli: [22, 18, 16], pelleColore: [166, 112, 76], scala: 0.66 })
  ];
  var tutti = [sinuhe, principe, pastora, forte, ospite, re].concat(figli);

  var mondo;
  function nuovoMondo(luogo) {
    return {
      luogo: luogo, luce: 1, luceMeta: 1, ombre: [], anelli: [], salti: {}, scoperte: {}, noTocchi: false,
      volpe: { x: sinuhe.x - 150, passo: 0, verso: 1 }, chi: [], barca: null, pozzo: null, tenda: null, lanterna: null, onda: null, sabbia: 0, capre: [], uccelli: []
    };
  }
  mondo = nuovoMondo("campo");

  /* ---------- utilità ---------- */

  function attendi(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function salvaTappa(t) { progressi.tappa = t; window.Salvataggio.salvaProgressi(); }
  function vicino(wx, wy, x, y, r) { return Math.abs(wx - x) < r && Math.abs(wy - y) < r; }
  function limita(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function Mt(n) { if (window.Metriche) window.Metriche.azione(n); }
  function piuTempo() { try { return !!window.Salvataggio.impostazioni().piuTempo; } catch (e) { return false; } }
  /* frazione dello schermo → coordinata del mondo: le cose stanno nella vista anche col telefono dritto */
  function sx(f) { return M.camera.x + M.vista() * f; }
  function serie(lista, fa) { return lista.reduce(function (pr, x, i) { return pr.then(function () { return fa(x, i); }); }, Promise.resolve()); }

  function pagina(chiave) {
    var pg = T.pagine[chiave], sp = T.spiegazioni[chiave];
    return (sp ? window.Storia.spiega(sp) : Promise.resolve()).then(function () {
      return Q.aggiungi({ id: chiave, titolo: pg.titolo, testo: pg.testo, roadmap: pg.roadmap, icona: pg.icona, oro: pg.oro });
    });
  }
  function parola(nome) { return window.Storia.spiega({ titolo: "", schede: [{ parola: nome }] }); }

  function attivita(def) {
    return new Promise(function (r) {
      def.fine = function (v) { if (def.finita) return; def.finita = true; M.attivita(null); r(v); };
      if (!def.nome) def.nome = progressi.tappa || "";
      M.attivita(def);
    });
  }
  /* def.aspetta: secondi senza progressi prima che la mano mostri che cosa fare (nei giochi in cui si deve ragionare) */
  function gioco(obiettivo, def) {
    var fermo = 0, punti = 0, passo = def.aggiorna, guida = def.guida;
    if (def.aspetta) {
      def.aggiorna = function (dt, t) {
        var ora = S.riepilogo().punti;
        fermo = ora === punti ? fermo + dt : 0; punti = ora;
        if (passo) passo.call(def, dt, t);
      };
      def.guida = function () { return fermo > def.aspetta ? guida.call(def) : null; };
    }
    Did.obiettivo(obiettivo);
    mondo.noTocchi = true;
    return attivita(def).then(function (v) { mondo.noTocchi = false; Did.obiettivo(null); return v; });
  }

  function vai(ent, x, vel) {
    return new Promise(function (r) { ent.dest = x; ent.vel = vel || 260; ent.arrivo = r; });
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
    ent.x = ent.dest; ent.dest = undefined;
    if (ent.arrivo) { var a = ent.arrivo; ent.arrivo = null; a(); }
    return false;
  }

  function scopri(k, x, y) {
    if (S.scoperta) S.scoperta(k.replace(/[0-9]+$/, ""));
    if (window.Metriche) window.Metriche.toccato(k);
    if (mondo.scoperte[k]) return;
    mondo.scoperte[k] = true;
    S.premio(15, x, y - 120, null, { colore: "#ffe27a", scintille: 16, dim: 48 });
  }
  function allarme(bpm) {
    M.scuoti(14, 0.6); window.Suoni.tonfo();
    sinuhe.cuoreMeta = bpm;
    mondo.anelli.push({ x: sinuhe.x, y: SUOLO - 150, t: 0 });
  }
  function festa(n, testo, colore) {
    window.Suoni.fanfara(2);
    M.coriandoli(sinuhe.x, SUOLO - 420, 50);
    S.premio(n, sinuhe.x, SUOLO - 440, testo, { colore: colore || "#9cf0b6", dim: 70 });
    return attendi(1100);
  }

  /* ---------- le carte: emozioni e frasi da scegliere ---------- */

  /* opzioni: [{ icona, testo }]. Restituisce il numero di quella scelta. Nessuna è segnata come sbagliata. */
  function scegli(titolo, opzioni, frasi, nota) {
    var box = document.getElementById("carte-emozione");
    if (!box) { box = document.createElement("div"); box.id = "carte-emozione"; box.setAttribute("role", "dialog"); document.body.appendChild(box); }
    box.className = frasi ? "frasi" : opzioni.length > 6 ? "tante" : "";
    box.innerHTML = '<p class="ce-domanda"></p>' + (nota ? '<p class="ce-nota"></p>' : "") + '<div class="ce-carte"></div>';
    box.querySelector(".ce-domanda").textContent = titolo;
    if (nota) box.querySelector(".ce-nota").textContent = nota;
    var carte = box.querySelector(".ce-carte");
    window.Voce.seAttiva([titolo].concat(opzioni.map(function (o) { return o.testo; })));
    return new Promise(function (fatto) {
      opzioni.forEach(function (o, i) {
        var b = document.createElement("button");
        b.className = "ce-carta";
        b.innerHTML = (o.icona ? '<span class="ce-icona"></span>' : "") + '<span class="ce-nome"></span>';
        if (o.icona) b.querySelector(".ce-icona").textContent = o.icona;
        b.querySelector(".ce-nome").textContent = o.testo;
        b.addEventListener("click", function (e) {
          e.stopPropagation();
          if (box.classList.contains("scelta")) return;
          box.classList.add("scelta"); b.classList.add("presa");
          window.Suoni.sblocca(); window.Suoni.pop(); window.Voce.zitto();
          Mt("sceglie-carta");
          setTimeout(function () { box.classList.add("nascosto"); fatto(i); }, 420);
        });
        carte.appendChild(b);
      });
    });
  }

  /*
   * Dare un nome a ciò che si sente. Scelta 5: più di sei carte o sei. Scelta 6: ogni nome va bene,
   * oppure alcune carte non c'entrano con la scena (nonAdatte) e si riprova.
   */
  function daiUnNome(nonAdatte) {
    var carte = T.emozioni.filter(function (e) { return SC.si(5) || e.poche; });
    Did.obiettivo(OB.carta);
    return scegli(D.chiedi, carte.map(function (e) { return { icona: e.icona, testo: e.nome }; }), false, SC.si(6) ? D.nessunaSbagliata : null).then(function (i) {
      var e = carte[i];
      Did.obiettivo(null);
      if (!SC.si(6) && (nonAdatte || []).indexOf(e.id) >= 0) {
        window.Suoni.ops();
        return Did.mostra(D.nomeNo).then(function () { return daiUnNome(nonAdatte); });
      }
      nomi.push(e.nome);
      S.premio(30, sinuhe.x, SUOLO - 420, e.nome, { colore: "#ffe08a", dim: 72 });
      M.onda(sinuhe.x, SUOLO - 150, { r: 240, colore: [255, 230, 150], vita: 0.8 });
      window.Suoni.scoperta();
      sinuhe.cuoreMeta = Math.max(84, sinuhe.cuoreMeta - 6);
      return Did.mostra(D.nome.replace("{e}", e.nome), { tocca: false, durata: 1.8 }).then(function () { return e; });
    });
  }

  /* ---------- il respiro ---------- */

  var fiato = {};  /* fiato.respiro: lo stato del respiro in corso */
  var comune = window.Comune.crea({ eroe: sinuhe, mondo: fiato, testi: T, avventure: window.AVVENTURE3, attivita: attivita,
    progressi: function () { return progressi; }, scena: function () { return scenaLivello; } });
  /* scelta 11: il soffio vero nel microfono, oppure solo il dito */
  function preparaSoffio() { return SC.si(11) ? comune.preparaSoffio() : Promise.resolve(false); }

  /*
   * n respiri buoni. o: { obiettivo, durante, buono(q, quanti), veloce(), basta() }
   * Un respiro veloce non conta; ma ogni tre si va avanti lo stesso, così nessuno resta bloccato.
   */
  function respiri(n, o) {
    var buoni = 0, veloci = 0;
    return comune.respira({
      respiri: n, continua: true, obiettivo: o.obiettivo, durante: o.durante, fatti: function () { return buoni; },
      respiro: function (q) {
        var x = sinuhe.x, y = SUOLO - 430;
        if (q === "misura") { S.premio(10, x, y, null, { dim: 40 }); return false; }
        if (q === "veloce") {
          S.rompi(); M.scritta(D.veloce, x, y, { dim: 50, colore: "#ffb0a0", vita: 1.4 });
          if (o.veloce) o.veloce();
          if (++veloci % 3 === 0) buoni++;
        } else {
          buoni++; S.serie();
          S.premio(q === "lento" ? 40 : 25, x, y, q === "lento" ? D.lento : D.bene, { serie: true, colore: q === "lento" ? "#7ff0b0" : "#ffd27a", dim: 62 });
          M.onda(x, SUOLO - 150, { r: 260, colore: [180, 255, 210], vita: 0.8 });
          sinuhe.cuoreMeta = Math.max(76, sinuhe.cuoreMeta - (q === "lento" ? 9 : 6));
          if (o.buono) o.buono(q, buoni);
        }
        return buoni >= n || !!(o.basta && o.basta());
      }
    });
  }

  /* ---------- il paesaggio risponde al tocco ---------- */

  function tocca(wx, wy) {
    if (mondo.noTocchi) return;
    var Su = window.Suoni, L = mondo.luogo;
    function salta(ent, k) { mondo.salti[k] = 0.7; ent.k = k; Su.salto(); scopri(k, ent.x, SUOLO - 200); }
    if (vicino(wx, wy, sinuhe.x, SUOLO - 110, 70)) return salta(sinuhe, "sinuhe");
    for (var i = 0; i < mondo.chi.length; i++) if (!mondo.chi[i].nascosto && vicino(wx, wy, mondo.chi[i].x, SUOLO - 100, 75)) return salta(mondo.chi[i], "persona" + i);
    if (conVolpe() && vicino(wx, wy, mondo.volpe.x, SUOLO - 60, 80)) {
      mondo.salti.volpe = 0.7; Su.pop(); M.emetti("stella", mondo.volpe.x, SUOLO - 120, 8, { dispersione: 180, colori: [[255, 200, 120]] });
      return scopri("volpe", mondo.volpe.x, SUOLO - 100);
    }
    for (var c = 0; c < mondo.capre.length; c++) if (vicino(wx, wy, mondo.capre[c].x, SUOLO - 70, 80)) {
      mondo.capre[c].salto = 0.7; Su.pop(); return scopri("capra", mondo.capre[c].x, SUOLO - 100);
    }
    if (mondo.tenda && vicino(wx, wy, mondo.tenda.x, SUOLO - 120, 190)) {
      mondo.tenda.trema = 0.6; Su.whoosh(); return scopri("tenda", mondo.tenda.x, SUOLO - 200);
    }
    if (mondo.pozzo && !mondo.pozzo.nascosto && vicino(wx, wy, mondo.pozzo.x, SUOLO - 100, 110)) {
      Su.ding(1); M.emetti("goccia", mondo.pozzo.x, SUOLO - 60, 12, { vy: -400, dispersione: 200 }); return scopri("pozzo", mondo.pozzo.x, SUOLO - 160);
    }
    if (L === "palazzo" && wy < SUOLO) { Su.ding(3); M.emetti("scintilla", wx, wy, 14, { dispersione: 260 }); return scopri(wy < 340 ? "capitello" : "colonna", wx, wy); }
    if (wy > SUOLO + 10) {
      if (L === "fiume") { Su.pop(); M.emetti("goccia", wx, wy, 16, { vy: -480, dispersione: 300 }); return scopri("fiume", wx, wy); }
      Su.tonfo(); M.emetti("polvere", wx, wy, 14, { vy: -160, dispersione: 240 }); return scopri("sabbia", wx, wy);
    }
    if (wy < 420) {
      if (L === "campo" || L === "notte" || L === "fiume") { Su.stella(1); M.emetti("stella", wx, wy, 14, { dispersione: 200 }); return scopri("stelle", wx, wy); }
      Su.whoosh(); mondo.uccelli.push({ x: wx - 200, y: wy, v: 260 }); if (mondo.uccelli.length > 5) mondo.uccelli.shift();
      return scopri("cielo", wx, wy);
    }
    Su.whoosh(); M.emetti("polvere", wx, wy, 8, { vx: -200, dispersione: 160 }); scopri("duna", wx, wy);
  }

  /* ---------- aggiornamento continuo ---------- */

  function conVolpe() { return progressi.volpe && ["notte", "giorno", "tende", "onda"].indexOf(mondo.luogo) >= 0 && !mondo.ombre.some(function (o) { return o.cosa === "volpe" && !o.svelata; }); }

  function aggiorna(dt, tempo) {
    tutti.forEach(function (f) {
      if (f === sinuhe && f.inCorsa) return;
      var c = muovi(f, dt);
      if (f.posa === "cammina" || f.posa === "fermo") f.posa = c ? "cammina" : "fermo";
    });
    Object.keys(mondo.salti).forEach(function (k) { mondo.salti[k] = Math.max(0, mondo.salti[k] - dt); });
    mondo.capre.forEach(function (c) { c.salto = Math.max(0, (c.salto || 0) - dt); });
    if (mondo.tenda) mondo.tenda.trema = Math.max(0, (mondo.tenda.trema || 0) - dt);
    mondo.luce += (mondo.luceMeta - mondo.luce) * Math.min(1, dt * 2.2);
    if (sinuhe.cuoreMeta !== undefined) sinuhe.cuore += (sinuhe.cuoreMeta - sinuhe.cuore) * Math.min(1, dt * 1.2);
    if (B.visibile() && !window.Avventura.attivo()) B.vai(Math.round(sinuhe.cuore));
    mondo.anelli.forEach(function (a) { a.t += dt; });
    mondo.anelli = mondo.anelli.filter(function (a) { return a.t < 1.6; });
    mondo.uccelli.forEach(function (u) { u.x += u.v * dt; });
    /* la volpe segue Sinuhe, un po' indietro */
    var v = mondo.volpe, m = sinuhe.x - 150 * (sinuhe.verso || 1);
    if (Math.abs(m - v.x) > 30) { v.x += Math.sign(m - v.x) * Math.min(Math.abs(m - v.x), 300 * dt); v.verso = Math.sign(m - v.x); v.passo += dt * 12; }
    if (mondo.barca) {
      var b = mondo.barca;
      b.x += b.vx * dt; b.vx *= Math.pow(0.45, dt);
      b.giro += (b.giroMeta - b.giro) * Math.min(1, dt * 3); b.giroMeta *= Math.pow(0.5, dt);
      sinuhe.x = b.x;
    }
    if (mondo.onda) mondo.onda.d += (mondo.onda.meta - mondo.onda.d) * Math.min(1, dt * 1.6);
  }

  /* ---------- disegno ---------- */

  function disegnaPersona(ctx, p, o, tempo) {
    if (o.nascosto) return;
    var t = mondo.salti[o.k] || 0;
    ctx.save();
    ctx.translate(o.x, SUOLO - Math.sin(Math.min(1, t / 0.7) * Math.PI) * 60);
    ctx.scale(o.scala, o.scala);
    ctx.translate(-o.x, -SUOLO);
    A.persona(ctx, p, o, tempo);
    ctx.restore();
    if (o === re) AD.copricapo(ctx, o.x + 4 * o.verso, SUOLO - 194, o.verso);
  }

  function disegnaLontano(ctx, p, tempo, camX, vw) {
    if (mondo.luogo !== "palazzo") AD.dune(ctx, p, camX, vw);
  }
  function disegnaFondo(ctx, p, tempo, camX, vw) {
    if (mondo.luogo === "fiume") {
      AD.acqua(ctx, p, camX - 60, camX + vw + 60, 700, tempo);
      if (camX < RIVA1) { ctx.fillStyle = A.rgba(AD.sabbia(p, 0)); ctx.beginPath(); ctx.moveTo(camX - 60, 1010); ctx.lineTo(camX - 60, SUOLO); ctx.lineTo(RIVA1 - 120, SUOLO); ctx.lineTo(RIVA1 + 60, 1010); ctx.fill(); }
      if (camX + vw > RIVA2) { ctx.fillStyle = A.rgba(AD.sabbia(p, 0)); ctx.beginPath(); ctx.moveTo(RIVA2 - 60, 1010); ctx.lineTo(RIVA2 + 120, SUOLO); ctx.lineTo(camX + vw + 60, SUOLO); ctx.lineTo(camX + vw + 60, 1010); ctx.fill(); }
    } else AD.suolo(ctx, p, camX, vw, tempo);
    if (mondo.luogo === "palazzo") AD.palazzo(ctx, p, camX - 60, camX + vw + 60, SUOLO, re.nascosto ? undefined : re.x);
  }
  var RIVA1 = 640, RIVA2 = 2700;

  function disegna(ctx, p, tempo, camX, vw) {
    var L = mondo.luogo;
    function vis(x, m) { return x > camX - (m || 400) && x < camX + vw + (m || 400); }
    if (L === "campo") [260, 1500, 2700].forEach(function (x) { if (vis(x)) AD.tenda(ctx, p, x, SUOLO, 0.95, tempo); });
    if (L === "tende") [[180, 0.8], [2200, 0.95], [2750, 0.8]].forEach(function (q) { if (vis(q[0])) AD.tenda(ctx, p, q[0], SUOLO, q[1], tempo); });
    if (L === "giorno" || L === "fiume") [120, 3300, 3700].forEach(function (x) { if (vis(x)) A.palma(ctx, p, x, SUOLO + 4, 330, tempo, 0); });
    if (L === "notte" || L === "onda") for (var r = 0; r * 700 < LARGHEZZA; r++) if (vis(r * 700 + 90)) A.roccia(ctx, p, r * 700 + 90, SUOLO + 8, 110 + (r * 37) % 60, 60 + (r * 23) % 40, r + 2);
    if (mondo.tenda) {
      ctx.save(); ctx.translate(Math.sin(tempo * 30) * 8 * (mondo.tenda.trema || 0), 0);
      AD.tenda(ctx, p, mondo.tenda.x, SUOLO, mondo.tenda.s || 1, tempo, mondo.tenda.monta);
      ctx.restore();
    }
    if (mondo.pozzo && !mondo.pozzo.nascosto) AD.pozzo(ctx, p, mondo.pozzo.x, SUOLO, mondo.pozzo.giu);
    mondo.ombre.forEach(function (o) {
      if (o.svelata) AD.cosa(ctx, p, o.cosa, o.x, SUOLO, tempo);
      else if (o.viva) AD.ombra(ctx, o.x, SUOLO, o.s, tempo, true);
      else if (o.vista) AD.ombra(ctx, o.x, SUOLO, o.s, tempo, false);
    });
    mondo.capre.forEach(function (c) { if (vis(c.x)) AD.capra(ctx, p, c.x, SUOLO - Math.sin(Math.min(1, (c.salto || 0) / 0.7) * Math.PI) * 50, c.verso, tempo); });
    if (mondo.onda) AD.muro(ctx, p, ondaX(), camX + vw, SUOLO, tempo);
    mondo.chi.forEach(function (o) { if (vis(o.x)) disegnaPersona(ctx, p, o, tempo); });
    if (conVolpe()) {
      ctx.save(); ctx.translate(0, -Math.sin(Math.min(1, (mondo.salti.volpe || 0) / 0.7) * Math.PI) * 60);
      AD.volpe(ctx, p, mondo.volpe.x, SUOLO, tempo, { verso: mondo.volpe.verso, passo: mondo.volpe.passo });
      ctx.restore();
    }
    if (!sinuhe.inCorsa) {
      sinuhe.strato = "corpo";
      if (mondo.barca) {
        ctx.save(); ctx.translate(sinuhe.x, SUOLO + 30); ctx.rotate(mondo.barca.giro * 0.3); ctx.translate(-sinuhe.x, -SUOLO - 30);
        disegnaPersona(ctx, p, sinuhe, tempo);
        AD.barca(ctx, p, sinuhe.x, SUOLO + 30, tempo);
        ctx.restore();
      } else disegnaPersona(ctx, p, sinuhe, tempo);
    }
    mondo.uccelli.forEach(function (u) { if (vis(u.x)) AD.falco(ctx, { x: u.x, y: u.y, verso: 1 }, tempo); });
  }

  function disegnaDavanti(ctx, p, tempo, camX, vw) {
    if (mondo.luogo === "fiume") AD.acqua(ctx, p, Math.max(camX - 60, RIVA1), Math.min(camX + vw + 60, RIVA2), SUOLO + 42, tempo, true);
    if (mondo.luogo === "campo") for (var i = Math.floor((camX - 200) / 210); i * 210 < camX + vw + 200; i++) A.cespuglio(ctx, p, i * 210 + (i * 47) % 60, SUOLO + 34, 0.75, tempo, 0);
  }

  function anello(ctx, x, y, tempo, r) {
    var f = (tempo * 0.8) % 1;
    ctx.strokeStyle = "rgba(255,245,200," + (0.8 * (1 - f)).toFixed(2) + ")"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, (r || 60) + f * 50, 0, TAU); ctx.stroke();
  }

  function disegnaColore(ctx, p, tempo, camX, vw) {
    if (progressi.tappa === "notizia" && !sinuhe.inCorsa) {
      var yb = SUOLO - 250 + Math.sin(tempo * 4) * 8;
      ctx.fillStyle = "#4a90e2"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(sinuhe.x - 18, yb - 26); ctx.lineTo(sinuhe.x + 18, yb - 26); ctx.lineTo(sinuhe.x, yb); ctx.closePath(); ctx.fill(); ctx.stroke();
      scrivi(ctx, D.sinuhe, sinuhe.x, yb - 46, 30, "#fff");
    }
    if (mondo.luogo === "campo") {
      /* la luce accesa dentro alla tenda del principe */
      var g = ctx.createRadialGradient(1500, SUOLO - 50, 4, 1500, SUOLO - 50, 120);
      g.addColorStop(0, "rgba(255,200,110,0.85)"); g.addColorStop(1, "rgba(255,180,80,0)");
      ctx.fillStyle = g; ctx.fillRect(1380, SUOLO - 170, 240, 180);
    }
    if (mondo.lanterna) {
      var lx = mondo.lanterna.x;
      var f = ctx.createRadialGradient(lx, SUOLO - 160, 10, lx, SUOLO - 80, 210);
      f.addColorStop(0, "rgba(255,225,140,0.9)"); f.addColorStop(1, "rgba(255,200,90,0)");
      ctx.fillStyle = f; ctx.fillRect(lx - 210, SUOLO - 300, 420, 340);
      window.ArteMare.lanterna(ctx, lx, SUOLO, true, tempo);
    }
    mondo.anelli.forEach(function (a) {
      ctx.strokeStyle = "rgba(255,150,150," + (0.7 * (1 - a.t / 1.6)).toFixed(2) + ")"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(a.x, a.y, 20 + a.t * 120, 0, TAU); ctx.stroke();
    });
    if (mondo.luogo === "notte" && !sinuhe.inCorsa) {
      /* il bordo del cerchio di luce */
      ctx.strokeStyle = "rgba(255,226,150,0.55)"; ctx.lineWidth = 5; ctx.setLineDash([4, 18]); ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(sinuhe.x, SUOLO - 110, raggioLuce() * 0.8, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    }
    if (mondo.gara) {
      /* la sfida: quanto dura l'aria che esce, per i due */
      [[sinuhe.x, mondo.gara.io, D.tu, "#7ff0b0"], [forte.x, mondo.gara.lui, D.lui, "#ffb48a"]].forEach(function (q) {
        ctx.save(); if (q[2] === D.lui) ctx.translate(0, -70);
        ctx.fillStyle = "rgba(16,14,30,0.7)"; riquadro(ctx, q[0] - 22, SUOLO - 510, 44, 200, 20); ctx.fill();
        var h = 188 * limita(q[1], 0.08, 1);
        ctx.fillStyle = q[3]; riquadro(ctx, q[0] - 16, SUOLO - 316 - h, 32, h, 15); ctx.fill();
        scrivi(ctx, q[2] + " " + (q[2] === D.tu ? mondo.gara.puntiIo : mondo.gara.puntiLui), q[0], SUOLO - 540, 34);
        ctx.restore();
      });
    }
    if (mondo.ciotola) {
      var cx = sinuhe.x + 74, cy = SUOLO - 150, w = mondo.ciotola.onda(), a = mondo.ciotola.acqua();
      ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 62, cy - 34); ctx.quadraticCurveTo(cx - 50, cy + 34, cx, cy + 36); ctx.quadraticCurveTo(cx + 50, cy + 34, cx + 62, cy - 34); ctx.closePath();
      ctx.fillStyle = "#d9905a"; ctx.fill(); ctx.clip();
      ctx.fillStyle = "#58a6d8"; ctx.beginPath(); ctx.moveTo(cx - 70, cy + 40);
      for (var q2 = -70; q2 <= 70; q2 += 7) ctx.lineTo(cx + q2, cy + 26 - 52 * a + Math.sin(q2 * 0.09 + tempo * 7) * 13 * w);
      ctx.lineTo(cx + 70, cy + 40); ctx.fill(); ctx.restore();
      ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx - 62, cy - 34); ctx.quadraticCurveTo(cx - 50, cy + 34, cx, cy + 36); ctx.quadraticCurveTo(cx + 50, cy + 34, cx + 62, cy - 34); ctx.stroke();
    }
    if (mondo.sabbia > 0.02) AD.sabbiaVento(ctx, camX, vw, tempo, mondo.sabbia);
  }

  function scrivi(ctx, t, x, y, dim, colore) {
    ctx.font = "900 " + dim + "px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(5, dim * 0.16); ctx.strokeStyle = "rgba(29,24,21,0.9)"; ctx.lineJoin = "round";
    ctx.strokeText(t, x, y); ctx.fillStyle = colore || "#fff"; ctx.fillText(t, x, y);
  }
  /* un testo che sta sempre nella larghezza data */
  function scriviIn(ctx, t, x, y, dim, colore, largo) {
    ctx.font = "900 " + dim + "px " + FONT;
    var w = ctx.measureText(t).width;
    scrivi(ctx, t, x, y, w > largo ? Math.floor(dim * largo / w) : dim, colore);
  }
  function riquadro(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  }

  function raggioLuce() { return 130 + 125 * Math.max(0, mondo.luce); }
  function ondaX() { return sinuhe.x + 170 + mondo.onda.d * Math.max(320, M.vista() * 0.6); }

  function luci() {
    var l = [], L = mondo.luogo;
    if (L === "notte") {
      l.push({ x: sinuhe.x, y: SUOLO - 110, r: raggioLuce(), colore: [255, 224, 160] });
      mondo.ombre.forEach(function (o) { if (o.svelata) l.push({ x: o.x, y: SUOLO - 70, r: 210, colore: [255, 210, 140] }); });
    } else {
      l.push({ x: sinuhe.x, y: SUOLO - 110, r: 300, colore: [255, 224, 160] });
      if (L === "campo") l.push({ x: 1500, y: SUOLO - 80, r: 420, colore: [255, 190, 100] });
      if (L === "fiume") l.push({ x: sinuhe.x, y: SUOLO, r: 520, forza: 0.7 });
    }
    if (mondo.lanterna) l.push({ x: mondo.lanterna.x, y: SUOLO - 130, r: 330, colore: [255, 200, 110] });
    return l;
  }

  /* ================= TAPPE ================= */

  /* 1. La notizia: le parole escono dalla tenda; poi la prima carta-emozione */
  function tappaNotizia() {
    sinuhe.cuoreMeta = 74;
    return vai(sinuhe, 1130, 200).then(function () { return Did.mostra(D.campo); }).then(function () {
      var vw = M.vista(), presi = 0;
      var bolle = D.parole.map(function (t) { return { t: t, buona: true }; }).concat(D.rumori.map(function (t) { return { t: t }; }));
      bolle.forEach(function (b, i) { b.x = vw * (0.2 + 0.6 * ((i * 0.37) % 1)); b.y = 330 + ((i * 2) % 5) * 78; b.v = (i % 2 ? 1 : -1) * (34 + i * 6); b.ph = i * 1.3; b.w = 0; });
      return gioco(OB.parole, {
        gesto: "tocca",
        guida: function () { var b = bolle.filter(function (q) { return q.buona && !q.presa; })[0]; return b ? { sx: b.x, sy: b.y } : null; },
        aspetta: 2,
        giu: function (wx, wy, px, py) {
          var self = this, b = bolle.filter(function (q) { return !q.presa && Math.abs(px - q.x) < Math.max(70, q.w / 2 + 14) && Math.abs(py - q.y) < 56; })[0];
          if (!b) return;
          b.presa = true;
          if (!b.buona) { S.rompi(); window.Suoni.whoosh(); M.emetti("polvere", M.camera.x + b.x, b.y, 10, { dispersione: 200 }); return; }
          presi++; S.serie();
          S.premio(30, M.camera.x + b.x, b.y - 60, null, { serie: true });
          window.Suoni.ding(presi + 1);
          if (presi === D.parole.length) setTimeout(function () { self.fine(); }, 700);
        },
        aggiorna: function (dt) {
          bolle.forEach(function (b) {
            b.ph += dt; b.x += b.v * dt;
            var m = Math.min(vw / 2, (b.w || 160) / 2 + 20);
            if (b.x < m) { b.x = m; b.v = Math.abs(b.v); } if (b.x > vw - m) { b.x = vw - m; b.v = -Math.abs(b.v); }
          });
        },
        disegnaSchermo: function (ctx) {
          bolle.forEach(function (b) {
            if (b.presa) return;
            ctx.save(); ctx.translate(b.x, b.y + Math.sin(b.ph * 1.6) * 12);
            ctx.font = "800 34px " + FONT; b.w = ctx.measureText(b.t).width + 48;
            ctx.fillStyle = b.buona ? "#fff6dc" : "rgba(214,222,236,0.7)"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = b.buona ? 5 : 3;
            riquadro(ctx, -b.w / 2, -34, b.w, 68, 32); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#1d1815"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(b.t, 0, 2);
            ctx.restore();
          });
        }
      });
    }).then(function () {
      allarme(122);
      return Did.mostra(D.sentito);
    }).then(function () {
      return daiUnNome(["allegria", "sollievo"]);
    }).then(function () { return pagina("nomi"); });
  }

  /* 2. Il corpo in allarme: dove si sente la paura, poi restare nascosti */
  var PARTI = [["testa", 0, -300, 62], ["gola", 0, -205, 40], ["petto", 26, -130, 52], ["pancia", 0, -30, 54], ["mani", -128, 30, 50], ["mani", 128, 30, 50], ["gambe", -40, 200, 56], ["gambe", 40, 200, 56]];

  function giocaSagoma() {
    /* scelta 10: tocca il giocatore; altrimenti i punti si accendono da soli, come nel racconto */
    var tocco = SC.si(10), accese = {}, ultima = null, t = 0, ora = 0, auto = ["petto", "mani", "gambe"];
    function centro() { return { x: M.vista() / 2, y: 560 }; }
    function tasto() { var w = 190; return { x: M.vista() - w - 24, y: 850, w: w, h: 90 }; }
    function accendi(k) {
      ultima = k; if (accese[k]) return;
      accese[k] = true; window.Suoni.battito(0.5); S.premio(20, M.camera.x + centro().x, 300, null, { dim: 40 });
      Mt("sagoma");
    }
    return gioco(tocco ? OB.sagoma : null, {
      gesto: "tocca",
      aspetta: 4,
      guida: function () { var b = tasto(); return !tocco ? null : ultima ? { sx: b.x + b.w / 2, sy: b.y + b.h / 2 } : { sx: centro().x + 26, sy: centro().y - 130 }; },
      giu: function (wx, wy, px, py) {
        if (!tocco) return;
        var b = tasto(), c = centro();
        if (ultima && px > b.x && px < b.x + b.w && py > b.y && py < b.y + b.h) { this.fine(); return; }
        var q = PARTI.filter(function (z) { return Math.hypot(px - c.x - z[1], py - c.y - z[2]) < z[3] + 14; })[0];
        if (q) accendi(q[0]);
      },
      aggiorna: function (dt) {
        t += dt; ora += dt;
        if (tocco) return;
        if (ora > 1.7) { ora = 0; if (auto.length) accendi(auto.shift()); else this.fine(); }
      },
      disegnaSchermo: function (ctx, vw, h) {
        var c = centro();
        ctx.fillStyle = "rgba(16,12,28,0.72)"; ctx.fillRect(0, 0, vw, h);
        ctx.save(); ctx.translate(c.x, c.y);
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        /* la sagoma, con un tratto chiaro intorno */
        [["#f6ecd2", 0], ["#5a4a5e", -12]].forEach(function (q) {
          ctx.strokeStyle = ctx.fillStyle = q[0];
          ctx.lineWidth = 58 + q[1]; ctx.beginPath(); ctx.moveTo(-62, -170); ctx.lineTo(-126, 30); ctx.moveTo(62, -170); ctx.lineTo(126, 30); ctx.stroke();
          ctx.lineWidth = 74 + q[1]; ctx.beginPath(); ctx.moveTo(-36, 30); ctx.lineTo(-44, 300); ctx.moveTo(36, 30); ctx.lineTo(44, 300); ctx.stroke();
          ctx.lineWidth = 60 + q[1]; ctx.beginPath(); ctx.moveTo(0, -240); ctx.lineTo(0, -160); ctx.stroke();
          ctx.lineWidth = 130 + q[1]; ctx.beginPath(); ctx.moveTo(0, -130); ctx.lineTo(0, 0); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -300, 62 + q[1] / 2, 0, TAU); ctx.fill();
        });
        PARTI.forEach(function (q) {
          var on = accese[q[0]], r = q[3] * (on ? 0.8 + Math.sin(t * 7 + q[2]) * 0.08 : 0.42);
          ctx.fillStyle = on ? "rgba(240,90,80,0.9)" : "rgba(255,255,255,0.22)"; ctx.strokeStyle = on ? "#ffe0c8" : "rgba(255,255,255,0.6)"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(q[1], q[2], r, 0, TAU); ctx.fill(); ctx.stroke();
        });
        ctx.restore();
        if (ultima) scriviIn(ctx, D.parti[ultima], vw / 2, 960, 42, "#ffe0c8", vw - 40);
        if (tocco && ultima) {
          var b = tasto();
          ctx.fillStyle = "#3a9a6a"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; riquadro(ctx, b.x, b.y - 6, b.w, b.h, 28); ctx.fill(); ctx.stroke();
          scrivi(ctx, D.fatto, b.x + b.w / 2, b.y + b.h / 2 - 6, 38);
        }
      }
    });
  }

  function giocaNascosto() {
    var META = sinuhe.x + 900, da = sinuhe.x, visti = 0, premuto = false, invul = 0, tappe = 0;
    var L = mondo.lanterna = { x: sinuhe.x + M.vista(), v: -1 };
    return gioco(OB.nascosto, {
      gesto: "tieni",
      guida: function () {
        var d = L.x - sinuhe.x, arriva = d * L.v < 0 ? Math.abs(d) < 460 : Math.abs(d) < 150;
        if (arriva) return { sx: M.vista() * 0.7, sy: 700, gesto: "tieni", etichetta: D.gestoNascondi };
        return premuto ? { sx: M.vista() * 0.7, sy: 700, gesto: "lascia", etichetta: D.gestoVai } : null;
      },
      giu: function () { premuto = true; Mt("si-nasconde"); }, su: function () { premuto = false; },
      aggiorna: function (dt) {
        invul = Math.max(0, invul - dt);
        /* la lanterna passa avanti e indietro; dopo ogni sbaglio va un po' più piano */
        L.x += L.v * Math.max(300, M.vista() * 0.32) * Math.pow(0.88, Math.min(4, visti)) * (piuTempo() ? 0.75 : 1) * dt;
        var largo = Math.max(420, M.vista() * 0.75);
        if (L.x < sinuhe.x - largo) L.v = 1; if (L.x > sinuhe.x + largo) L.v = -1;
        sinuhe.posa = premuto ? "inginocchiato" : "cammina"; sinuhe.verso = 1;
        if (!premuto) { sinuhe.x += 105 * dt; sinuhe.passo += dt * 8; }
        var d = Math.abs(L.x - sinuhe.x);
        sinuhe.cuoreMeta = d < 420 ? 132 : 112;
        if (!premuto && d < 130 && !invul) {
          visti++; invul = 2; S.rompi(); allarme(140); M.lampo([255, 220, 140], 0.35);
          sinuhe.x = Math.max(da, sinuhe.x - 130);
          M.scritta(D.visto, sinuhe.x, SUOLO - 380, { dim: 44, colore: "#ffd27a", vita: 1.8 });
        }
        var n = Math.floor((sinuhe.x - da) / 225);
        if (n > tappe) { tappe = n; S.serie(); S.premio(25, sinuhe.x, SUOLO - 360, D.passo, { serie: true, colore: "#cfe6ff", dim: 46 }); }
        if (sinuhe.x >= META) this.fine();
      },
      disegnaSchermo: function (ctx, vw) {
        var f = limita((sinuhe.x - da) / (META - da), 0, 1), w = Math.min(420, vw - 80);
        ctx.fillStyle = "rgba(10,10,24,0.6)"; riquadro(ctx, vw / 2 - w / 2, 300, w, 26, 13); ctx.fill();
        ctx.fillStyle = "#9cf0b6"; riquadro(ctx, vw / 2 - w / 2, 300, Math.max(26, w * f), 26, 13); ctx.fill();
        if (premuto) scrivi(ctx, D.giu, vw / 2, 370, 40, "#cfe6ff");
      }
    }).then(function () { mondo.lanterna = null; sinuhe.posa = "fermo"; sinuhe.cuoreMeta = 104; });
  }

  function tappaAllarme() {
    sinuhe.cuoreMeta = 124; B.mostra();
    return Did.mostra(D.corpo).then(function () { return SC.si(10) ? Did.mostra(D.corpoTu) : null; }).then(giocaSagoma).then(function () {
      return Did.mostra(D.ognuno);
    }).then(function () { return pagina("corpo"); }).then(function () {
      return SC.si(14) ? S.indovina(D.cuoreScommessa, [{ icona: "💓", testo: D.corre }, { icona: "💤", testo: D.fermo }], 0) : null;
    }).then(function () { return Did.mostra(D.arrivaLuce); }).then(giocaNascosto).then(function () {
      return Did.mostra(D.andato);
    }).then(function () {
      vai(sinuhe, sinuhe.x + 700, 480);
      return Did.mostra(D.scappa);
    });
  }

  /* 3. Il fiume (scelta 9): la barca non ha il timone, la guida il respiro */
  function tappaFiume() {
    sinuhe.cuoreMeta = 116; B.mostra();
    return parola("timone").then(function () { return Did.mostra(D.fiume); }).then(preparaSoffio).then(function () {
      var totale = 5, b = mondo.barca, da = b.x, a = RIVA2 - 260;
      return respiri(totale, {
        obiettivo: OB.fiume,
        durante: function (dt, fase) {
          if (fase === "fuori") b.vx = Math.max(b.vx, 70);
          b.x = Math.min(b.x, a);
          if (Math.random() < dt * 3) M.emetti("goccia", b.x - 200, SUOLO + 40, 2, { vy: -120, vx: -100, dispersione: 80 });
        },
        buono: function (q, n) { b.vx = Math.max(b.vx, (da + (a - da) * n / totale - b.x) * 0.8); },
        veloce: function () { b.giroMeta = 0.9; M.scuoti(10, 0.4); M.scritta(D.storta, b.x, SUOLO - 330, { dim: 46, colore: "#ffd27a", vita: 1.4 }); }
      }).then(function () {
        return attivita({ aggiorna: function (dt) { b.x += Math.max(60, (a - b.x) * 1.4) * dt; if (b.x >= a) this.fine(); } });
      });
    }).then(function () { return festa(40, D.riva); });
  }

  /* 4. La fuga nel buio: la meccanica centrale */
  function tappaBuio() {
    B.mostra(); sinuhe.cuoreMeta = 100;
    var prima = SC.si(9) ? Promise.resolve() : Did.mostra(D.fiumeBreve);
    return prima.then(function () { return Did.mostra(D.buio); }).then(preparaSoffio).then(fugaNelBuio).then(function () {
      return pagina("falso");
    }).then(function () { return Did.mostra(D.dune); }).then(function () {
      return comune.prova("dune", "oroDune", function () { posiziona("buio"); });
    });
  }

  function fugaNelBuio() {
    var passo = Math.min(M.vista() * 0.34, 470), k = Math.min(1, M.vista() / 900 + 0.3);
    mondo.luce = mondo.luceMeta = 1;
    if (progressi.volpe && !progressi.volpeVista) progressi.volpe = false;
    mondo.ombre = [
      { x: sinuhe.x + passo, s: 0.95 * k, cosa: "cespuglio" },
      { x: sinuhe.x - passo * 0.95, s: 1.1 * k, cosa: "sasso" },
      { x: sinuhe.x + passo * 0.62, s: 1.5 * k, cosa: SC.si(1) ? "volpe" : "tenda" }
    ];
    return serie(mondo.ombre.slice(), function (o, i) { return i > 0 && mondo.persa ? null : allarmeNelBuio(o, i); }).then(function () {
      if (!mondo.persa) return null;
      /* scelta 8: a luce spenta si ricomincia, con un consiglio */
      mondo.persa = false;
      return Did.mostra(D.luceBassa).then(function () { sinuhe.cuoreMeta = 96; return fugaNelBuio(); });
    });
  }

  function allarmeNelBuio(o, i) {
    var fruscio = null, detto = false;
    o.viva = o.vista = true;
    sinuhe.verso = o.x > sinuhe.x ? 1 : -1;
    allarme(116 + i * 6);
    mondo.luceMeta = Math.max(0.7, mondo.luceMeta - 0.4);
    /* scelta 12: fruscii quando l'ombra si muove */
    if (SC.si(12)) { window.Suoni.whoosh(); fruscio = setInterval(function () { if (o.viva) window.Suoni.whoosh(); }, 3400); }
    return Did.mostra(i === 2 && !SC.si(1) ? D.allarmeTre : D.allarmi[i]).then(function () {
      return daiUnNome(["allegria", "sollievo"]);
    }).then(function () {
      mondo.luceMeta += 0.4;
      return Did.mostra(D.treRespiri, { tocca: false, durata: 1.3 });
    }).then(function () {
      return respiri(3, {
        obiettivo: OB.luce,
        buono: function (q) { mondo.luceMeta += q === "lento" ? 0.8 : 0.6; },
        veloce: function () {
          if (!SC.si(7)) return;
          /* scelta 7: il respiro veloce rimpicciolisce la luce e l'ombra si avvicina */
          mondo.luceMeta -= 0.7; o.x += (sinuhe.x - o.x) * 0.12; M.scuoti(8, 0.3);
          if (mondo.luceMeta <= 0.2) {
            if (SC.si(8)) mondo.persa = true;
            else { mondo.luceMeta = 0.3; if (!detto) { detto = true; M.scritta(D.luceMinima, sinuhe.x, SUOLO - 520, { dim: 40, colore: "#ffe08a", vita: 2 }); } }
          }
        },
        basta: function () { return mondo.persa; }
      });
    }).then(function () {
      clearInterval(fruscio);
      if (mondo.persa) { o.viva = false; return null; }
      /* la luce arriva fino all'ombra */
      mondo.luceMeta = Math.max(mondo.luceMeta, (Math.abs(o.x - sinuhe.x) + 60 - 130) / 125);
      return attendi(900).then(function () {
        o.viva = false; o.svelata = true;
        M.bagliore(o.x, SUOLO - 80, [255, 230, 160], 1.6);
        S.premio(40, o.x, SUOLO - 260, window.TESTI.avventura.svelate[o.cosa], { colore: "#ffe27a", dim: 52 });
        if (o.cosa === "volpe") { progressi.volpe = progressi.volpeVista = true; window.Salvataggio.salvaProgressi(); mondo.volpe.x = o.x; }
        return Did.mostra(D.svela[o.cosa]);
      }).then(function () {
        if (o.cosa === "volpe") mondo.ombre = mondo.ombre.filter(function (q) { return q !== o; });
        /* la luce torna più piccola, ma ogni volta un po' più grande di prima */
        mondo.luceMeta = 1.2 + i * 0.4; sinuhe.cuoreMeta = 84;
        return i !== 1 ? Did.mostra(D.falso) : null;
      });
    });
  }

  /* 5. La sete: i miraggi, chiedere aiuto, il pozzo, bere piano */
  function tappaSete() {
    B.mostra(); sinuhe.cuoreMeta = 92;
    pastora.nascosto = true;
    return Did.mostra(D.sete).then(function () { return parola("miraggio"); }).then(function () {
      return Did.mostra(D.acquaIndizio);
    }).then(giocaMiraggi).then(function () {
      return SC.si(3) ? incontraPastori().then(function chiedi() {
        /* scelta 3: si beve solo chiedendo aiuto */
        return scegli(D.chiediAiuto, [{ icona: "🙋", testo: D.chiedo }, { icona: "🚶", testo: D.daSolo }], true).then(function (i) {
          if (i === 0) return Did.mostra(D.aiuto);
          sinuhe.cuoreMeta = Math.min(110, sinuhe.cuoreMeta + 6);
          return Did.mostra(D.ancoraSete).then(chiedi);
        });
      }) : null;
    }).then(function () {
      return S.sipario(null, null, function () {
        mondo.pozzo.x = sinuhe.x + Math.min(330, M.vista() * 0.4); mondo.pozzo.nascosto = false;
        if (!pastora.nascosto) { pastora.x = sinuhe.x - Math.min(200, M.vista() * 0.27); pastora.verso = 1; mondo.capre.forEach(function (c, i) { c.x = sinuhe.x - 420 - i * 130; }); }
      });
    }).then(function () { return Did.mostra(D.pozzo); }).then(giocaCorda).then(giocaSorsi).then(function () {
      sinuhe.cuoreMeta = 76;
      return Did.mostra(D.bevuto, { icona: "goccia" });
    }).then(function () { return pagina("sete"); }).then(function () {
      return SC.si(3) ? null : incontraPastori().then(function () { return Did.mostra(D.latte); });
    }).then(function () { return pagina("aiuto"); });
  }

  function incontraPastori() {
    pastora.nascosto = false; pastora.x = sx(1) + 120;
    mondo.capre = [0, 1, 2].map(function (i) { return { x: sx(1) + 260 + i * 130, verso: -1 }; });
    var meta = sinuhe.x + Math.min(260, M.vista() * 0.4), passi = pastora.x - meta;
    mondo.capre.forEach(function (c) { c.da = c.x; });
    var cammino = vai(pastora, meta, 420);
    var t = setInterval(function () { mondo.capre.forEach(function (c) { c.x = c.da - (passi - (pastora.x - meta)); }); }, 40);
    cammino = cammino.then(function () { clearInterval(t); pastora.verso = -1; });
    /* il fumetto compare mentre arrivano: senza, lo schermo resta muto per molti secondi */
    return Promise.all([cammino, Did.mostra(D.nomadi)]).then(function () { return parola("nomadi"); });
  }

  function giocaMiraggi() {
    var veri = 2, trovata = false, t = 0;
    var pozze = [0.09, 0.23, 0.63, 0.87].map(function (f, i) { return { f: f, y: 610 + (i % 2) * 44, vera: i === veri, via: 0 }; });
    return gioco(OB.miraggi, {
      gesto: "osserva",
      aspetta: 9,
      guida: function () { return trovata ? null : { sx: pozze[veri].f * M.vista(), sy: pozze[veri].y }; },
      giu: function (wx, wy, px, py) {
        var self = this, vw = M.vista(), q = pozze.filter(function (z) { return !z.via && Math.abs(px - z.f * vw) < Math.min(130, vw * 0.075) && Math.abs(py - z.y) < 110; })[0];
        if (!q || trovata) return;
        if (q.vera) {
          trovata = true; S.serie(); S.premio(60, wx, q.y - 100, D.acquaVera, { colore: "#9cd8ff", dim: 62 }); window.Suoni.scoperta();
          setTimeout(function () { self.fine(); }, 1300);
        } else { q.via = 0.01; S.rompi(); window.Suoni.whoosh(); M.scritta(D.miraggio, wx, q.y - 90, { dim: 44, colore: "#ffe08a", vita: 1.5 }); }
      },
      aggiorna: function (dt) { t += dt; pozze.forEach(function (q) { if (q.via) q.via = Math.min(1, q.via + dt * 1.5); }); },
      disegnaSchermo: function (ctx, vw) {
        var l = Math.min(110, vw * 0.06);
        pozze.forEach(function (q, i) {
          if (q.via >= 1) return;
          var x = q.f * vw;
          ctx.save(); ctx.globalAlpha = 1 - q.via;
          ctx.fillStyle = "#58a6d8"; ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3;
          /* l'acqua falsa trema, quella vera sta ferma */
          ctx.beginPath(); ctx.ellipse(x + (q.vera ? 0 : Math.sin(t * 5 + i) * 7), q.y, l + (q.vera ? 0 : Math.sin(t * 7 + i * 2) * 10), 15, 0, 0, TAU); ctx.fill(); ctx.stroke();
          if (q.vera) {
            ctx.strokeStyle = "#3f7a4a"; ctx.lineWidth = 7; ctx.lineCap = "round";
            [-0.8, -0.6, 0.85].forEach(function (k, j) { ctx.beginPath(); ctx.moveTo(x + l * k, q.y); ctx.lineTo(x + l * k + (j - 1) * 5, q.y - 52 - j * 8); ctx.stroke(); });
            ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5;
            [0, 1, 2].forEach(function (j) { var ux = x - 40 + ((t * 26 + j * 46) % 120), uy = q.y - 130 - j * 22, a = Math.sin(t * 7 + j) * 9; ctx.beginPath(); ctx.moveTo(ux - 17, uy - a); ctx.quadraticCurveTo(ux - 5, uy - 9, ux, uy); ctx.quadraticCurveTo(ux + 5, uy - 9, ux + 17, uy - a); ctx.stroke(); });
          }
          ctx.restore();
        });
      }
    });
  }

  function giocaCorda() {
    var tirata = 0, ultimo = null, GIRI = 1500, tacca = 0;
    mondo.pozzo.giu = 1;
    return gioco(OB.corda, {
      gesto: "trascina",
      guida: function () { return ultimo === null ? { x: mondo.pozzo.x, y: 520, gesto: "trascina", a: { x: mondo.pozzo.x, y: 760 }, etichetta: D.gestoCorda } : null; },
      giu: function (wx, wy) { ultimo = wy; }, su: function () { ultimo = null; },
      muovi: function (wx, wy) {
        if (ultimo === null) return;
        if (wy > ultimo) tirata += wy - ultimo;
        ultimo = wy;
        mondo.pozzo.giu = 1 - Math.min(1, tirata / GIRI);
        var n = Math.floor(tirata / (GIRI / 4));
        if (n > tacca) { tacca = n; window.Suoni.ding(n); S.premio(15, mondo.pozzo.x, SUOLO - 330, D.corda, { dim: 44 }); }
        if (tirata >= GIRI) this.fine();
      },
      disegnaColore: function (ctx, p, tempo) {
        ctx.save(); ctx.strokeStyle = "rgba(255,226,150,0.9)"; ctx.lineWidth = 9; ctx.setLineDash([16, 14]); ctx.lineDashOffset = -tirata;
        ctx.beginPath(); ctx.moveTo(mondo.pozzo.x + 60, SUOLO - 226); ctx.lineTo(mondo.pozzo.x + 130, SUOLO - 20); ctx.stroke(); ctx.restore();
      }
    });
  }

  function giocaSorsi() {
    var t = 0, premuto = false, sorsi = 0, male = 0, TOT = 5, MIN = 0.35, MAX = 1.5;
    function lascia(att) {
      if (!premuto) return;
      premuto = false;
      /* chi non trova la misura non resta bloccato: ogni tre tentativi vale un sorso */
      if (t < MIN && ++male % 3) { M.scritta(D.pocoSorso, sinuhe.x, SUOLO - 380, { dim: 44, colore: "#fff", vita: 1 }); return; }
      sorsi++; S.serie(); S.premio(25, sinuhe.x, SUOLO - 380, D.sorso, { serie: true, colore: "#9cd8ff" });
      window.Suoni.pop(); M.emetti("goccia", sinuhe.x + 20, SUOLO - 170, 8, { vy: -160, dispersione: 120 });
      sinuhe.cuoreMeta = Math.max(76, sinuhe.cuoreMeta - 3);
      if (sorsi >= TOT) att.fine();
    }
    return gioco(OB.bevi, {
      gesto: "sorsi",
      guida: function () { return { sx: M.vista() / 2, sy: 640, gesto: premuto && t > 0.6 ? "lascia" : "tieni", etichetta: premuto && t > 0.6 ? D.gestoLascia : D.gestoBevi }; },
      giu: function () { premuto = true; t = 0; }, su: function () { lascia(this); },
      aggiorna: function (dt) {
        if (!premuto) return;
        t += dt;
        if (t > MAX) { if (++male % 3 === 0) { lascia(this); return; } premuto = false; S.rompi(); window.Suoni.ops(); M.scritta(D.troppo, sinuhe.x, SUOLO - 380, { dim: 44, colore: "#ffb0a0", vita: 1.6 }); }
      },
      disegnaSchermo: function (ctx, vw) {
        var w = Math.min(460, vw - 60), x = vw / 2 - w / 2, y = 330;
        ctx.fillStyle = "rgba(16,20,36,0.7)"; riquadro(ctx, x, y, w, 40, 20); ctx.fill();
        /* la zona verde: un sorso giusto */
        ctx.fillStyle = "rgba(120,220,150,0.75)"; ctx.fillRect(x + w * MIN / MAX, y, w * 0.86 - w * MIN / MAX, 40);
        ctx.fillStyle = "#fff"; if (premuto) ctx.fillRect(x + w * Math.min(1, t / MAX) - 5, y - 10, 10, 60);
        for (var i = 0; i < TOT; i++) { ctx.globalAlpha = i < sorsi ? 1 : 0.35; ctx.font = "40px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("💧", vw / 2 + (i - 2) * 58, y + 90); }
        ctx.globalAlpha = 1;
      }
    });
  }

  /* 6. Accolto da straniero: la tenda, gli anni, un altro che arriva */
  function tappaAccoglienza() {
    B.mostra(); sinuhe.cuoreMeta = 100;
    principe.x = sx(1) + 120;
    return vai(principe, sinuhe.x + Math.min(230, M.vista() * 0.36), 260).then(function () {
      principe.verso = -1;
      return Did.sequenza([D.perche, D.nonSo, D.principe]);
    }).then(function () {
      vai(principe, sinuhe.x - 190, 240);
      return giocaTenda();
    }).then(function () { return Did.mostra(D.tenda, { icona: "casa" }); }).then(function () { return pagina("asilo"); }).then(function () {
      if (!SC.si(17)) return Did.mostra(D.anni);
      return Did.mostra(D.primoAnno).then(giocaAnni).then(function () { return Did.mostra(D.scesa); });
    }).then(function () {
      sinuhe.cuoreMeta = 74;
      return pagina("onda");
    }).then(function () { return SC.si(16) ? accogliOspite() : null; });
  }

  function giocaTenda() {
    var k = Math.min(1, M.vista() / 820), c = M.camera.x + M.vista() * (M.vista() > 800 ? 0.66 : 0.5);
    mondo.tenda = { x: c, s: k, monta: 0 };
    var corde = [[-80, -210, -290], [80, -210, 290], [-150, -110, -230], [150, -110, 230]].map(function (q) {
      return { ax: c + q[0] * k, ay: SUOLO + q[1] * k * 0.6, px: c + q[2] * k * (M.vista() > 800 ? 1 : 0.72), py: SUOLO + 60, x: 0, y: 0 };
    });
    corde.forEach(function (r) { r.x = (r.ax + r.px) / 2; r.y = r.ay - 60; });
    var presa = null, tese = 0;
    return gioco(OB.corde, {
      gesto: "trascina",
      guida: function () { var r = corde.filter(function (q) { return !q.tesa; })[0]; return r && !presa ? { x: r.x, y: r.y, gesto: "trascina", a: { x: r.px, y: r.py } } : null; },
      giu: function (wx, wy) {
        var d0 = 110; presa = null;
        corde.forEach(function (r) { var d = Math.hypot(wx - r.x, wy - r.y); if (!r.tesa && d < d0) { d0 = d; presa = r; } });
        if (presa) window.Suoni.pop();
      },
      muovi: function (wx, wy) { if (presa) { presa.x = wx; presa.y = wy; } },
      su: function () {
        var r = presa, self = this; presa = null;
        if (!r) return;
        /* ogni paletto va bene per ogni corda del suo lato: conta arrivare al paletto */
        if (Math.hypot(r.x - r.px, r.y - r.py) < 85) {
          r.tesa = true; r.x = r.px; r.y = r.py; tese++; mondo.tenda.monta = tese / corde.length; mondo.tenda.trema = 0.4;
          S.serie(); S.premio(30, r.px, r.py - 110, D.tesa, { serie: true }); window.Suoni.tonfo(); M.emetti("polvere", r.px, r.py, 10);
          if (tese === corde.length) setTimeout(function () { self.fine(); }, 900);
        } else { r.x = (r.ax + r.px) / 2; r.y = r.ay - 60; }
      },
      disegnaColore: function (ctx, p, tempo) {
        corde.forEach(function (r) {
          ctx.strokeStyle = "#8a5a34"; ctx.lineWidth = 14; ctx.lineCap = "round";
          ctx.beginPath(); ctx.moveTo(r.px, r.py + 26); ctx.lineTo(r.px, r.py - 26); ctx.stroke();
          if (!r.tesa) anello(ctx, r.px, r.py, tempo, 34);
          ctx.strokeStyle = "#f0dca6"; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(r.ax, r.ay); ctx.lineTo(r.x, r.y); ctx.stroke();
          ctx.fillStyle = r.tesa ? "#9cf0b6" : "#ffd65a"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(r.x, r.y, 22, 0, TAU); ctx.fill(); ctx.stroke();
        });
      }
    });
  }

  /* scelta 17: gli anni sono un'onda che scende, con qualche onda piccola più tardi */
  function giocaAnni() {
    var u = 0, dito = null, passi = 0;
    function alt(v) { return Math.exp(-2.6 * v) * (0.82 + 0.18 * Math.min(1, v * 14)) + 0.13 * Math.exp(-Math.pow((v - 0.62) / 0.07, 2)); }
    function px(v) { var m = Math.min(110, M.vista() * 0.09); return m + v * (M.vista() - 2 * m); }
    function py(v) { return 760 - 400 * alt(v); }
    return gioco(OB.anni, {
      gesto: "segui",
      guida: function () { return dito === null ? { sx: px(u), sy: py(u), gesto: "trascina", a: { sx: px(Math.min(1, u + 0.3)), sy: py(Math.min(1, u + 0.3)) }, etichetta: D.gestoSegui } : null; },
      giu: function (wx, wy, x, y) { dito = [x, y]; }, muovi: function (wx, wy, x, y) { if (dito) dito = [x, y]; }, su: function () { dito = null; },
      aggiorna: function (dt) {
        if (dito && dito[0] > px(u) - 60 && Math.hypot(dito[0] - px(u), dito[1] - py(u)) < 240) {
          /* il tempo passa piano, anche se il dito corre */
          u = Math.min(1, u + Math.min(0.14 * dt, Math.max(0, (dito[0] - px(u)) / M.vista() + 0.02)));
          sinuhe.cuoreMeta = 74 + 46 * alt(u);
          var s = Math.floor(u * 4);
          if (s > passi) { passi = s; S.premio(25, M.camera.x + px(u), py(u) - 90, null, { nota: 8 - s }); }
        }
        if (u >= 1) this.fine();
      },
      disegnaSchermo: function (ctx, vw) {
        ctx.fillStyle = "rgba(16,14,30,0.62)"; ctx.fillRect(0, 0, vw, 1000);
        ctx.lineCap = ctx.lineJoin = "round";
        function linea(a, b) { ctx.beginPath(); for (var v = a; v <= b + 0.001; v += 0.01) { if (v === a) ctx.moveTo(px(v), py(v)); else ctx.lineTo(px(v), py(v)); } ctx.stroke(); }
        ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 8; ctx.setLineDash([4, 18]); linea(0, 1); ctx.setLineDash([]);
        ctx.fillStyle = "rgba(240,150,110,0.35)";
        ctx.beginPath(); ctx.moveTo(px(0), 780); for (var v = 0; v <= u; v += 0.01) ctx.lineTo(px(v), py(v)); ctx.lineTo(px(u), py(u)); ctx.lineTo(px(u), 780); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#ffb48a"; ctx.lineWidth = 13; linea(0, u);
        ctx.fillStyle = "#ffe08a"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(px(u), py(u), 32, 0, TAU); ctx.fill(); ctx.stroke();
        scriviIn(ctx, D.stagioni[Math.min(4, Math.floor(u * 4.99))], vw / 2, 870, 46, "#ffe08a", vw - 40);
      }
    });
  }

  /* scelta 16: l'accoglienza ricevuta diventa accoglienza data */
  function accogliOspite() {
    var cose = [["acqua", "💧"], ["pane", "🍞"], ["riparo", "⛺"]], chiede = 0, ordine = [0, 1, 2];
    ospite.nascosto = false; ospite.x = sx(1) + 100; principe.nascosto = true;
    return vai(ospite, sx(0.72), 170).then(function () { ospite.verso = -1; return Did.mostra(D.viaggiatore); }).then(function () {
      function posto(i, vw) { return { x: vw / 2 + (i - 1) * Math.min(230, vw * 0.3), y: 900 }; }
      return gioco(OB.ospite, {
        gesto: "tocca",
        aspetta: 6,
        guida: function () { if (chiede > 2) return null; var q = posto(ordine[chiede], M.vista()); return { sx: q.x, sy: q.y }; },
        giu: function (wx, wy, px, py) {
          var self = this, vw = M.vista(), i = [0, 1, 2].filter(function (j) { var q = posto(j, vw); return Math.hypot(px - q.x, py - q.y) < 84; })[0];
          if (i === undefined || chiede > 2) return;
          if (i !== ordine[chiede]) { S.rompi(); window.Suoni.ops(); M.scritta(D.nonOra, sx(0.5), 560, { dim: 40, colore: "#ffd27a", vita: 1.5 }); return; }
          chiede++; S.serie(); S.premio(30, ospite.x, SUOLO - 420, D.dato, { serie: true }); window.Suoni.ding(chiede + 2);
          if (chiede > 2) setTimeout(function () { self.fine(); }, 1000);
        },
        disegnaSchermo: function (ctx, vw) {
          if (chiede < 3) {
            var fx = limita(ospite.x - M.camera.x, 130, vw - 130), testo = D.bisogni[cose[ordine[chiede]][0]];
            ctx.font = "800 38px " + FONT; var w = ctx.measureText(testo).width + 50;
            ctx.fillStyle = "#fff6dc"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5;
            riquadro(ctx, fx - w / 2, SUOLO - 330, w, 74, 34); ctx.fill(); ctx.stroke();
            ctx.fillStyle = "#1d1815"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(testo, fx, SUOLO - 292);
          }
          cose.forEach(function (c, i) {
            var q = posto(i, vw), data = ordine.indexOf(i) < chiede;
            ctx.globalAlpha = data ? 0.35 : 1;
            ctx.fillStyle = "#fbf0d2"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(q.x, q.y, 66, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.font = "64px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#1d1815"; ctx.fillText(c[1], q.x, q.y + 4);
            ctx.globalAlpha = 1;
          });
        }
      });
    }).then(function () { return Did.mostra(D.ricevuto); });
  }

  /* 7. La sfida: si vince con la calma */
  function tappaSfida() {
    B.mostra(); sinuhe.cuoreMeta = 118;
    forte.nascosto = false; forte.x = sx(1) + 140;
    return vai(forte, sinuhe.x + Math.min(330, M.vista() * 0.46), 200).then(function () {
      forte.verso = -1; allarme(124);
      return Did.mostra(D.forte);
    }).then(function () {
      return SC.si(14) ? S.indovina(D.gambeScommessa, [{ icona: "⚡", testo: D.prepara }, { icona: "🪫", testo: D.spegne }], 0) : null;
    }).then(function () { return pagina("prepara"); }).then(preparaSoffio).then(function () {
      return SC.si(13) ? Did.mostra(D.regola).then(function () { return garaDiRespiri(1); }) : Did.mostra(D.regolaCiotola).then(ciotola);
    }).then(function () {
      sinuhe.cuoreMeta = 84;
      return festa(60, null).then(function () { return Did.mostra(D.vinta); });
    }).then(function () { return Did.mostra(D.alleOasi); }).then(function () {
      return comune.prova("oasi", "oroOasi", function () { posiziona("sfida"); });
    });
  }

  /* scelta 13, sì: respiri a due. L'altro non supera mai il ritmo guida: nessuno deve forzare il fiato */
  function garaDiRespiri(k) {
    var LUI = [0.62, 0.8, 0.72, 0.88, 0.78], giro = 0, io = 0, suoi = 0;
    mondo.gara = { io: 0, lui: 0, puntiIo: 0, puntiLui: 0 };
    function guida() { return (progressi.ritmo || { fuori: 3.6 }).fuori; }
    return comune.respira({
      respiri: LUI.length, continua: true, obiettivo: OB.gara, fatti: function () { return giro; },
      durante: function (dt, fase, f) {
        forte.respiro = fase === "fuori" ? 1 : 2.4;
        if (fase === "fuori") { mondo.gara.io = f; mondo.gara.lui = Math.min(f, (LUI[giro] || 0) * k); } else mondo.gara.io = mondo.gara.lui = 0;
      },
      respiro: function (q, dentro, fuori) {
        if (q === "misura") { S.premio(10, sinuhe.x, SUOLO - 420, null, { dim: 40 }); return false; }
        var suo = guida() * LUI[giro] * k;
        giro++;
        if (q !== "veloce" && fuori >= suo) {
          io++; S.serie(); S.premio(45, sinuhe.x, SUOLO - 420, D.puntoTuo, { serie: true, colore: "#7ff0b0", dim: 52 });
          sinuhe.cuoreMeta = Math.max(80, sinuhe.cuoreMeta - 8);
        } else { suoi++; S.rompi(); M.scritta(D.puntoSuo, forte.x, SUOLO - 440, { dim: 44, colore: "#ffd27a", vita: 1.5 }); }
        mondo.gara.puntiIo = io; mondo.gara.puntiLui = suoi;
        return giro >= LUI.length;
      }
    }).then(function () {
      mondo.gara = null;
      /* si riprova contro un avversario più veloce; dopo tre volte si va avanti comunque */
      if (io > suoi || k < 0.7) return null;
      return Did.mostra(D.persa).then(function () { return garaDiRespiri(k * 0.8); });
    });
  }

  /* scelta 13, no: tenere ferma l'acqua di una ciotola mentre soffia il vento */
  function ciotola() {
    var acqua = 1, onda = 0.5;
    mondo.sabbia = 0.5;
    mondo.ciotola = { acqua: function () { return acqua; }, onda: function () { return onda; } };
    return respiri(5, {
      obiettivo: OB.ciotola,
      durante: function (dt, fase) { onda += ((fase === "fuori" ? 0.12 : 0.45) - onda) * Math.min(1, dt * 1.5); },
      buono: function () { M.scritta(D.ferma, sinuhe.x, SUOLO - 520, { dim: 40, colore: "#9cd8ff", vita: 1.2 }); },
      veloce: function () { acqua -= 0.25; onda = 1; M.emetti("goccia", sinuhe.x + 60, SUOLO - 150, 18, { vy: -300, dispersione: 260 }); M.scritta(D.versata, sinuhe.x, SUOLO - 520, { dim: 40, colore: "#ffb0a0", vita: 1.4 }); },
      basta: function () { return acqua <= 0.01; }
    }).then(function () {
      mondo.sabbia = 0; mondo.ciotola = null;
      return acqua <= 0.01 ? Did.mostra(D.finita).then(ciotola) : null;
    });
  }

  /* 8. La lettera: dire ciò che si sente */
  function tappaLettera() {
    var righe = [];
    B.nascondi(); sinuhe.cuoreMeta = 84;
    return Did.mostra(D.vecchio).then(function () { return Did.mostra(D.pensaCasa); }).then(function () {
      return daiUnNome(["rabbia", "sorpresa", "allegria"]);
    }).then(function () { return parola("papiro"); }).then(function () {
      if (!SC.si(15)) { righe = D.letteraBreve.split("\n"); return Did.mostra(D.letteraBreve); }
      /* scelta 15: la lettera si compone; ogni frase va bene */
      return serie([[D.scriviA, D.frasiA], [D.scriviB, D.frasiB], [D.scriviC, D.frasiC]], function (q) {
        return scegli(q[0], q[1].map(function (t) { return { testo: t }; }), true).then(function (i) { righe.push(q[1][i]); S.premio(25, sinuhe.x, SUOLO - 400, null, {}); });
      }).then(function () { return Did.mostra(D.letta); });
    }).then(function () { return arrotola(righe); }).then(function () {
      M.emetti("foglia", sinuhe.x, SUOLO - 200, 16, { vx: 400, vy: -200, dispersione: 160, colori: [[250, 240, 210]] });
      window.Suoni.whoosh();
      return Did.mostra(D.parti2);
    }).then(function () { window.Suoni.scoperta(); return Did.mostra(D.risposta, { icona: "corona" }); }).then(function () { return pagina("dire"); });
  }

  function arrotola(righe) {
    var r = 0, ultimo = null, tacca = 0;
    return gioco(OB.arrotola, {
      gesto: "trascina",
      guida: function () { var vw = M.vista(); return ultimo === null ? { sx: vw * 0.78, sy: 560, gesto: "trascina", a: { sx: vw * 0.3, sy: 560 } } : null; },
      giu: function (wx, wy, x) { ultimo = x; }, su: function () { ultimo = null; },
      muovi: function (wx, wy, x) {
        if (ultimo === null) return;
        r = Math.min(1, r + Math.abs(x - ultimo) / (M.vista() * 0.95)); ultimo = x;
        if (Math.floor(r * 4) > tacca) { tacca = Math.floor(r * 4); window.Suoni.ding(tacca); S.premio(10, M.camera.x + x, 420, null, { dim: 40 }); }
        if (r >= 1) this.fine();
      },
      disegnaSchermo: function (ctx, vw) {
        var w = Math.min(820, vw - 40), x = vw / 2 - w / 2, y = 380, aperta = w * (1 - r);
        ctx.fillStyle = "rgba(16,14,30,0.5)"; ctx.fillRect(0, 0, vw, 1000);
        ctx.fillStyle = "#f0dca6"; ctx.strokeStyle = "#1d1815"; ctx.lineWidth = 5;
        ctx.fillRect(x, y, aperta, 360); ctx.strokeRect(x, y, aperta, 360);
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, aperta, 360); ctx.clip();
        ctx.fillStyle = "#3a2a1a"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        righe.forEach(function (t, i) {
          var dim = 38; ctx.font = "italic 700 " + dim + "px Georgia, serif";
          while (ctx.measureText(t).width > w - 50 && dim > 15) { dim -= 2; ctx.font = "italic 700 " + dim + "px Georgia, serif"; }
          ctx.fillText(t, vw / 2, y + 180 + (i - (righe.length - 1) / 2) * 96);
        });
        ctx.restore();
        ctx.fillStyle = "#d8bc78"; riquadro(ctx, x + aperta - 16, y - 16, 34 + 34 * r, 392, 16); ctx.fill(); ctx.stroke();
      }
    });
  }

  /* 9. Il ritorno: la paura torna, ma questa volta c'è qualcuno */
  function tappaRitorno() {
    /* scelta 18: la terza prova a piattaforme */
    var prima = SC.si(18) ? Did.mostra(D.viaggio).then(function () { return comune.prova("sabbia", "oroSabbia", function () { posiziona("ritorno"); }); }) : Promise.resolve();
    return prima.then(function () {
      B.mostra(); allarme(130);
      return Did.mostra(D.palazzo);
    }).then(function () { return daiUnNome(["rabbia"]); }).then(function () {
      figli.forEach(function (f, i) { f.nascosto = false; f.x = sinuhe.x - 420 - i * 90; vai(f, sinuhe.x - 90 - i * 78, 240); });
      return Did.mostra(D.figli);
    }).then(function () {
      /* scelta 4: i figli del re cantano, oppure aiutano con le parole */
      if (SC.si(4)) return Did.mostra(D.cantano).then(giocaCanto);
      return serie([[D.aiutaA, D.paroleA], [D.aiutaB, D.paroleB]], function (q) {
        return scegli(q[0], q[1].map(function (t) { return { testo: t }; }), true).then(function () { S.premio(60, sinuhe.x, SUOLO - 400, null, {}); sinuhe.cuoreMeta -= 8; });
      });
    }).then(preparaSoffio).then(function () { return respiri(3, { obiettivo: OB.insieme }); }).then(function () {
      return Did.mostra(D.ascolta);
    }).then(function () { return festa(40, null); }).then(function () { return Did.mostra(D.casa, { icona: "casa" }); }).then(function () { return pagina("ritorno"); });
  }

  /* il canto rallenta piano, e il cuore di Sinuhe lo segue */
  function giocaCanto() {
    var colpi = [], t = -1.4, TOT = 12, ultimo = -1, k = -1, NOTE = [0, 2, 4, 2, 5, 4, 2, 0, 2, 4, 2, 0];
    for (var i = 0, q = 0; i < TOT; i++) { colpi.push(q); q += 0.8 + i * 0.035; }
    var giusto = piuTempo() ? 0.24 : 0.16, buono = piuTempo() ? 0.42 : 0.3;
    function prossimo() { for (var i = 0; i < TOT; i++) if (colpi[i] > t - 0.12) return i; return TOT - 1; }
    return gioco(OB.canto, {
      gesto: "ritmo",
      guida: function () { return ultimo < 1 ? { sx: M.vista() / 2, sy: 380 } : null; },
      giu: function () {
        var i = 0, d = 9;
        colpi.forEach(function (c, j) { if (Math.abs(c - t) < d) { d = Math.abs(c - t); i = j; } });
        if (i <= ultimo || t < -0.5) return;
        ultimo = i;
        if (d < buono) { S.serie(); S.premio(d < giusto ? 15 : 10, sx(0.5), 300, d < giusto ? D.aTempo : D.quasi, { serie: true, nota: NOTE[i], colore: "#ffe08a" }); sinuhe.cuoreMeta = Math.max(92, sinuhe.cuoreMeta - 3); figli[i % 3].k = "figlio" + i % 3; mondo.salti["figlio" + i % 3] = 0.5; }
        else { S.rompi(); M.scritta(D.fuoriTempo, sx(0.5), 300, { dim: 42, colore: "#ccd" }); }
      },
      aggiorna: function (dt) {
        t += dt;
        while (k + 1 < TOT && colpi[k + 1] <= t) { k++; window.Suoni.ding(NOTE[k]); M.emetti("stella", figli[k % 3].x, SUOLO - 190, 3, { vy: -160, dispersione: 80, colori: [[255, 224, 140]] }); }
        if (t > colpi[TOT - 1] + 0.8) this.fine();
      },
      disegnaSchermo: function (ctx, vw) {
        var i = prossimo(), d = colpi[i] - t, ora = Math.abs(d) < 0.12, x = vw / 2, y = 380;
        ctx.strokeStyle = ora ? "#ffd65a" : "rgba(255,255,255,0.75)"; ctx.lineWidth = ora ? 14 : 7; ctx.beginPath(); ctx.arc(x, y, 74, 0, TAU); ctx.stroke();
        if (d > 0) { ctx.strokeStyle = "#ffb48a"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, 74 + Math.min(1, d / 0.9) * 130, 0, TAU); ctx.stroke(); }
        ctx.font = "70px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff"; ctx.fillText("🎵", x, y);
        scrivi(ctx, Math.min(TOT, k + 1) + " / " + TOT, x, y + 128, 32);
      }
    });
  }

  /* 10. L'onda di sabbia: nome e tre respiri, finché l'onda si posa */
  function tappaOnda() {
    B.mostra();
    /* scelta 2: il battito si sente */
    B.udibile(SC.si(2));
    sinuhe.cuoreMeta = 104;
    return Did.mostra(D.onda).then(preparaSoffio).then(sfidaOnda).then(function () {
      B.udibile(false);
      if (window.Soffio) window.Soffio.spegni();
      mondo.onda.meta = 2.6; mondo.sabbia = 0.1; sinuhe.cuoreMeta = 74;
      M.coriandoli(sinuhe.x, SUOLO - 500, 120);
      M.fuochi(5, {});
      window.Suoni.fanfara(3);
      S.premio(100, sinuhe.x, SUOLO - 460, D.calma, { colore: "#9cf0b6", dim: 90 });
      return Did.sequenza([D.ferma, D.adulto]);
    }).then(function () {
      salvaTappa("fine");
      progressi.completato = true;
      window.Salvataggio.salvaProgressi();
      return finale();
    });
  }

  function sfidaOnda() {
    /* scelta 18, no: due prove a piattaforme e una sfida finale più lunga */
    var cicli = SC.si(18) ? 3 : 5, persa = false, detto = false, o = mondo.onda;
    o.d = o.meta = 1; mondo.sabbia = 0.5;
    var giri = []; for (var i = 0; i < cicli; i++) giri.push(i);
    return serie(giri, function (i) {
      if (persa) return null;
      /* a ogni giro l'onda torna più vicina, e mentre la si tiene ferma resta in vista sul bordo dello schermo */
      o.meta = Math.min(Math.max(0.3, o.meta - 0.38), 0.64 - 0.08 * Math.min(i, 3)); mondo.sabbia = 0.7;
      allarme(124 + i * 4);
      M.scritta(D.cresce, sinuhe.x, SUOLO - 480, { dim: 52, colore: "#ffd27a", vita: 1.8 });
      return attendi(1500).then(function () { return daiUnNome(["allegria", "sollievo"]); }).then(function () {
        return respiri(3, {
          obiettivo: OB.onda,
          durante: function (dt, fase) { if (fase === "fuori") o.meta = Math.min(0.7, o.meta + dt * 0.02); },
          buono: function (q) { o.meta = Math.min(0.7, o.meta + (q === "lento" ? 0.2 : 0.15)); mondo.sabbia = Math.max(0.3, mondo.sabbia - 0.1); M.scritta(D.indietro, ondaX(), SUOLO - 380, { dim: 46, colore: "#9cf0b6", vita: 1.2 }); },
          veloce: function () {
            if (!SC.si(7)) return;
            o.meta -= 0.2; M.scuoti(12, 0.4); M.scritta(D.avanza, sinuhe.x, SUOLO - 520, { dim: 40, colore: "#ffb0a0", vita: 1.5 });
            if (o.meta <= 0.02) {
              if (SC.si(8)) persa = true;
              else { o.meta = 0.05; if (!detto) { detto = true; M.scritta(D.vicinissima, sinuhe.x, SUOLO - 580, { dim: 40, colore: "#ffe08a", vita: 2 }); } }
            }
          },
          basta: function () { return persa; }
        });
      });
    }).then(function () { return persa ? Did.mostra(D.presa).then(sfidaOnda) : null; });
  }

  /* ---------- la fine ---------- */

  function rigaDomande() {
    var c = window.Storia.conteggio(T), G = window.TESTI.gioco;
    if (!c.fatte) return "";
    return '<p class="riga-domande">' + window.Icone.svg("cervello") + "<span>" +
      G.domandeFinale.replace("{g}", c.giuste).replace("{n}", c.fatte) + (c.giuste < c.fatte ? " " + G.domandeRileggi : "") + "</span></p>";
  }

  function finale() {
    var F = T.finale, I = window.Icone, Fm = window.Storia.formatta;
    function premio(icona, valore, nome) { return '<div class="premio-finale">' + (icona ? I.svg(icona) : "") + "<b>" + valore + "</b><span>" + nome + "</span></div>"; }
    function riga(icona, t, fonte) { return '<div class="diritto-finale">' + I.svg(icona) + '<div><p class="grande">' + Fm(t) + '</p><p class="piccolo">' + Fm(fonte) + "</p></div></div>"; }
    return new Promise(function (fatto) {
      M.fuochi(10, { ogni: 0.45 });
      P.apri(F.titolo);
      var el = P.elementi(), r = S.riepilogo(), box = document.createElement("div");
      box.className = "finale";
      box.innerHTML = '<div class="bottino">' + premio(null, r.punti, F.punti) + premio("stella", r.stelle + "/" + r.max, F.stelle) + premio("puzzle", Q.numero() + "/" + Q.totale(), F.carte) + "</div>" +
        rigaDomande() + riga("casa", F.diritto, F.fonte) + riga("barca", F.diritto2, F.fonte2) +
        '<p class="domanda-finale">' + Fm(F.domanda) + '</p><p class="centrato">' + Fm(F.adulto) + "</p>";
      el.testo.appendChild(box);
      el.azioni.appendChild(P.bottone(window.TESTI.gioco.quaderno, "secondario", function () { Q.mostra().then(finale).then(fatto); }));
      el.azioni.appendChild(P.bottone(F.torna, "principale", function () { P.chiudi(); fatto(); window.location.reload(); }));
    });
  }

  /* ---------- ogni tappa ha il suo luogo: si prepara al buio, durante il cambio di scena ---------- */

  /* luogo: solo se diverso da quello della tappa */
  function posiziona(tappa, luogo) {
    if (TAPPE.indexOf(tappa) < 0) tappa = "notizia";
    var L = luogo || LUOGHI[tappa], i = TAPPE.indexOf(tappa);
    sinuhe.x = tappa === "notizia" ? 800 : tappa === "allarme" ? 1130 : 900;
    sinuhe.dest = undefined; sinuhe.arrivo = null; sinuhe.posa = "fermo"; sinuhe.verso = 1; sinuhe.k = "sinuhe"; sinuhe.y = SUOLO;
    sinuhe.cuore = sinuhe.cuoreMeta = 80; sinuhe.equip = i >= TAPPE.indexOf("buio") ? { bastone: true } : {};
    sinuhe.capelli = i >= TAPPE.indexOf("lettera") ? VECCHIO : GIOVANE;
    mondo = nuovoMondo(L);
    [principe, pastora, forte, ospite, re].concat(figli).forEach(function (f) { f.nascosto = true; f.dest = undefined; f.arrivo = null; });
    M.camera.segui = sinuhe;
    M.camera.x = Math.max(0, sinuhe.x - M.vista() * 0.38);
    M.ora(ORE[tappa]);
    if (L === "fiume") { sinuhe.x = 860; mondo.barca = { x: 860, vx: 0, giro: 0, giroMeta: 0 }; }
    if (L === "giorno") { mondo.pozzo = { x: sx(0.72), giu: 1, nascosto: true }; mondo.chi = [pastora]; }
    if (L === "tende") {
      mondo.capre = [{ x: 420, verso: 1 }, { x: 600, verso: -1 }];
      mondo.chi = [principe, forte, ospite];
      if (tappa === "accoglienza") principe.nascosto = false;
      else mondo.tenda = { x: sx(0.86), s: 0.9, monta: 1 };
    }
    if (L === "palazzo") { re.nascosto = false; re.x = sinuhe.x + Math.min(520, M.vista() * 0.48); re.posa = "siede"; mondo.chi = [re].concat(figli); if (tappa === "fine") figli.forEach(function (f, j) { f.nascosto = false; f.x = sinuhe.x - 90 - j * 78; }); }
    if (L === "onda") { mondo.onda = { d: 1.3, meta: 1.3 }; mondo.sabbia = 0.35; }
    B.udibile(false);
  }

  /* il ritorno, con la terza prova, comincia in viaggio: il palazzo si vede solo dopo */
  function partenza(tappa) { return tappa === "ritorno" && SC.si(18) ? "giorno" : undefined; }

  /* ---------- interfaccia pubblica ---------- */

  window.Livello3 = {
    carica: function () {
      document.body.classList.remove("cultura-greca", "cultura-andalusa");
      document.body.classList.add("cultura-egizia");
      window.Arte.figureNere = false;
      /* con la paura il battito sale in pochi secondi */
      B.velocita(9);
      progressi = window.Salvataggio.progressi("livello3");
      /* il ritmo del respiro misurato con Ulisse vale anche qui */
      if (!progressi.ritmo) { var due = window.Salvataggio.progressi("livello2"); if (due && due.ritmo) progressi.ritmo = due.ritmo; }
      M.caricaScena(scenaLivello = {
        larghezza: LARGHEZZA, sfondo: "deserto", spiaggiaDa: LARGHEZZA + 1000,
        disegnaLontano: disegnaLontano, disegnaFondo: disegnaFondo, disegna: disegna, disegnaDavanti: disegnaDavanti, disegnaColore: disegnaColore,
        aggiorna: aggiorna, luci: luci, calore: function () { return []; }, tocca: tocca
      });
      window.Fondale.carica("livello3");
      S.prepara(progressi);
      Q.catalogo(catalogo());
      window.Storia.usa(T.capitoli, ORDINE);
      posiziona(progressi.tappa || ORDINE[0], partenza(progressi.tappa));
    },

    /* opz.solo: gioca solo la tappa scelta */
    inizia: function (opz) {
      opz = opz || {};
      var tappa = progressi.tappa;
      var sequenza = { notizia: tappaNotizia, allarme: tappaAllarme, fiume: tappaFiume, buio: tappaBuio, sete: tappaSete,
        accoglienza: tappaAccoglienza, sfida: tappaSfida, lettera: tappaLettera, ritorno: tappaRitorno, onda: tappaOnda };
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
          return S.sipario(null, null, function () { posiziona(nome, partenza(nome)); }, undefined, undefined, function () { return window.Storia.capitolo(nome); });
        }).then(function () {
          S.tappa(nome, MASSIMI[nome]);
          return sequenza[nome]();
        }).then(function () {
          if (progressi.tappa !== "fine") return S.stelle();
        });
      }, inizio).catch(function (e) { if (window.console) console.error(e); });
    },

    ordine: function () { return ORDINE.slice(); },

    obiettiviTotali: function () { return ORDINE.length * 3; },

    /* solo una prova a piattaforme */
    provaSola: function (nome) {
      var ORO = { dune: "oroDune", oasi: "oroOasi", sabbia: "oroSabbia" };
      if (!ORO[nome]) return Promise.resolve();
      S.mostra();
      return comune.prova(nome, ORO[nome], function () { posiziona(progressi.tappa); });
    },

    /* solo per i test automatici */
    debug: function () {
      return { tappa: progressi.tappa, mondo: mondo, sinuhe: sinuhe, respiro: fiato.respiro, scelte: SC.codice(), nomi: nomi, aSchermo: function (wx, wy) { return M.aSchermo(wx, wy); } };
    }
  };

  /* le carte che si possono davvero trovare con queste scelte */
  function catalogo() {
    var c = Object.assign({}, T.pagine);
    if (!SC.si(18)) delete c.oroSabbia;
    return c;
  }
})();
