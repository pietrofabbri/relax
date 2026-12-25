/*
 * Giocatori simulati, dentro la pagina: toccano con il dito vero (eventi pointer), guardano solo ciò che si vede.
 *   attento     fa ciò che la mano sullo schermo indica
 *   impaziente  tocca dappertutto, sette volte al secondo, non legge
 *   lento       ci mette da 4 a 8 secondi a ogni gesto
 *   sbaglia     sbaglia sempre prima tutte le risposte; nei giochi fa il contrario di ciò che serve
 *   siferma     come l'attento, ma ogni tanto si ferma per un minuto intero
 * Uso: Giocatori.avvia("lento", seme) → poi Giocatori.stato()
 */
(function () {
  "use strict";
  var W = function () { return innerWidth; }, H = function () { return innerHeight; };
  var seme = 1, tipo = "attento", st;
  function caso() { seme |= 0; seme = seme + 0x6D2B79F5 | 0; var x = Math.imul(seme ^ seme >>> 15, 1 | seme); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }
  function tra(a, b) { return a + caso() * (b - a); }
  function el(id) { return document.getElementById(id); }
  function vede(id) { var e = el(id); if (!e || e.classList.contains("nascosto")) return null; var r = e.getBoundingClientRect(); return r.width > 0 ? e : null; }
  function visibile(b) { var r = b.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !b.disabled && r.bottom > 0 && r.top < H() && r.right > 0 && r.left < W(); }
  function centro(b) {
    var r = b.getBoundingClientRect();
    if (r.top < 0 || r.bottom > H()) { b.scrollIntoView({ block: "center" }); r = b.getBoundingClientRect(); }
    return [Math.max(2, Math.min(W() - 2, r.left + r.width / 2)), Math.max(2, Math.min(H() - 2, r.top + r.height / 2))];
  }

  /* ---- il dito ---- */
  var dito = null;
  function evento(nome, x, y, dove) {
    dove.dispatchEvent(new PointerEvent(nome, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 7, pointerType: "touch", isPrimary: true, buttons: nome === "pointerup" ? 0 : 1 }));
  }
  function giu(x, y) { if (dito) su(); var d = document.elementFromPoint(x, y) || document.body; dito = { d: d, x: x, y: y }; evento("pointerdown", x, y, d); }
  function muovi(x, y) { if (!dito) return; dito.x = x; dito.y = y; evento("pointermove", x, y, dito.d); }
  function su() {
    if (!dito) return;
    var q = dito; dito = null;
    evento("pointerup", q.x, q.y, q.d);
    var a = document.elementFromPoint(q.x, q.y);
    if (a && (a === q.d || q.d.contains(a) || a.contains(q.d))) (a.closest("button,label,input") || a).dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: q.x, clientY: q.y }));
  }
  function tocca(x, y, ms) { giu(x, y); return dopo(ms || 70).then(function () { su(); }); }
  function dopo(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function trascina(x0, y0, x1, y1, ms) {
    giu(x0, y0);
    var n = Math.max(6, Math.round(ms / 40)), p = Promise.resolve();
    for (var i = 1; i <= n; i++) (function (k) { p = p.then(function () { muovi(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n); return dopo(ms / n); }); })(i);
    return p.then(function () { su(); });
  }
  function gira(x, y, giri) {
    giu(x + 45, y);
    var p = Promise.resolve();
    for (var i = 1; i <= giri * 24; i++) (function (k) { p = p.then(function () { var a = k / 24 * 2 * Math.PI; muovi(x + 45 * Math.cos(a), y + 45 * Math.sin(a)); return dopo(35); }); })(i);
    return p.then(function () { su(); });
  }

  /* ---- che cosa si vede adesso ---- */
  function finestra() {
    var b, e;
    if ((e = vede("pannello"))) {
      if (el("pannello-titolo").textContent === TESTI.gioco.prova.fatto || e.querySelector(".finale")) return { fine: true };
      b = [].filter.call(e.querySelectorAll("#pannello-azioni button"), function (x) { return !x.disabled; });
      return { nome: "pannello", bottoni: b, giusto: b[b.length - 1], campo: e.querySelector("#pannello-testo input[type=number]") };
    }
    if ((e = vede("sconfitta"))) { b = [].slice.call(e.querySelectorAll("button")); return { nome: "sconfitta", bottoni: b, giusto: b[b.length - 1] }; }
    if ((e = vede("avv-risultato"))) { b = [].slice.call(e.querySelectorAll("button")); return { nome: "risultato", bottoni: b, giusto: e.querySelector(".principale") }; }
    if ((e = vede("indovina"))) { b = [].filter.call(e.querySelectorAll(".scelta"), visibile); return { nome: "indovina", bottoni: b, giusto: b[0] }; }
    if ((e = vede("carte-emozione"))) {
      /* carte e frasi del livello 3: vanno bene tutte; chi sbaglia sceglie l'ultima, che con certe scelte non è adatta */
      if (e.classList.contains("scelta")) return { nome: "carte-emozione" };
      b = [].slice.call(e.querySelectorAll(".ce-carta")); return { nome: "carte-emozione", bottoni: b, giusto: tipo === "sbaglia" && caso() < 0.6 ? b[b.length - 1] : b[0] };
    }
    if ((e = vede("stelle"))) return { nome: "stelle", tocco: e.classList.contains("aspetta") };
    var tre = ["racconto", "capitolo", "spiegazione", "carta-nuova"];
    for (var i = 0; i < tre.length; i++) if ((e = vede(tre[i]))) {
      var av = e.querySelector(".vai-avanti");
      if (av && visibile(av)) return { nome: tre[i], bottoni: [av], giusto: av };
      b = [].filter.call(e.querySelectorAll(".dl-scelta"), function (x) { return !x.disabled; });
      if (b.length) return { nome: tre[i], bottoni: b, domanda: true };
      var inv = e.querySelector(".tocca-racconto");
      return { nome: tre[i], tocco: tre[i] === "carta-nuova" || !!(inv && !inv.classList.contains("spento")) };
    }
    if (vede("cattura")) return { nome: "didascalia", tocco: true };
    return null;
  }
  function livello() { if (/livello=4/.test(location.search)) return { respiro: Livello4.debug().respiro, k: W() / Mondo.vista(), vw: Mondo.vista() }; if (/livello=3/.test(location.search)) return { respiro: Livello3.debug().respiro, k: W() / Mondo.vista(), vw: Mondo.vista() }; if (!/livello=2/.test(location.search)) return {}; var q = Livello2.debug(), m = q.mondo; return { respiro: m.respiro, timone: m.timone, polso: m.polso, ritmo: m.ritmo, eq: m.equilibrio, k: W() / Mondo.vista(), vw: Mondo.vista() }; }
  function chiave() {
    /* cambia quando il gioco va avanti: serve a trovare i punti morti */
    var f = finestra(), o = el("suggerimento");
    return (f ? f.nome + "|" + (f.fine ? "fine" : (el(f.nome === "risultato" ? "avv-risultato" : f.nome) || document.body).textContent.slice(0, 160)) : "gioco") + "|" + (o.classList.contains("nascosto") ? "" : o.textContent) + "|" + el("punti-numero").textContent;
  }

  /* ---- la prova a piattaforme ---- */
  function piattaforme() {
    var q = Avventura.debug();
    if (!q || q.fermo) return dopo(120);
    var p = q.p, x = p.x;
    function premi(id, si) {
      var b = el(id), e = new PointerEvent(si ? "pointerdown" : "pointerup", { bubbles: true, cancelable: true, pointerId: 9 });
      if (b) b.dispatchEvent(e);
    }
    st.premi = premi;
    if (tipo === "lento" && caso() < 0.5) { premi("cmd-dx", false); return dopo(tra(300, 1500)); }
    if (tipo !== "sbaglia" && q.corpo.indexOf("respiro") >= 0 && q.agit > 0.6 && p.aTerra) { premi("cmd-dx", false); premi("cmd-respira", true); return dopo(1500).then(function () { premi("cmd-respira", false); }); }
    if (tipo !== "sbaglia" && q.fiato < 0.2 && p.aTerra) { premi("cmd-dx", false); return dopo(1500); }
    premi("cmd-dx", true);
    if (tipo === "sbaglia") {
      /* corre e basta; se un tasto brilla, dopo un po' ci prova */
      var br = [].filter.call(document.querySelectorAll(".cmd.invito"), function (b) { return b.id !== "cmd-dx"; })[0];
      if (!br || performance.now() - (st.brilla || -1e9) < 3000) return dopo(200);
      st.brilla = performance.now(); premi(br.id, true);
      return dopo(600).then(function () { premi(br.id, false); });
    }
    if (tipo === "impaziente") { var c = caso(); if (c < 0.3) { premi("cmd-salta", true); return dopo(tra(60, 300)).then(function () { premi("cmd-salta", false); }); } if (c < 0.4) { premi("cmd-colpo", true); premi("cmd-colpo", false); } return dopo(130); }
    var salta = false, colpo = false, v = 1 + (tipo === "lento" ? 0.2 : 0);
    q.buche.forEach(function (b) { if (b[0] - x < 70 * v && b[0] - x > -40) salta = true; });
    q.spine.forEach(function (b) { if (b[0] - x < 90 * v && b[0] - x > 0) salta = true; });
    q.muri.forEach(function (b) { if (b.x - b.w / 2 - x < 110 && b.x > x) salta = true; });
    q.rovi.forEach(function (b) { if (b.vivo && b.x - b.w / 2 - x < 90 && b.x > x) colpo = true; });
    q.nemici.forEach(function (n) { if (n.vivo && n.x - x < 170 && n.x - x > -20 && Math.abs((n.y || 790) - p.y) < 200) { if (n.x - x < 130) colpo = true; if (n.tipo === "riccio") salta = true; } });
    (q.ondate || []).forEach(function (o) { if (o.x !== null && o.x - x < 230 && o.x > x) salta = true; });
    if (!p.aTerra && p.vy > 150 && q.buche.some(function (b) { return x > b[0] - 20 && x < b[1] + 20; }) && q.piume) salta = true;
    if (p.su && p.x > p.su.x + p.su.dx + p.su.w - 45) salta = true;
    if (colpo) { premi("cmd-colpo", true); premi("cmd-colpo", false); }
    if (salta && (p.aTerra || q.piume)) { premi("cmd-salta", true); return dopo(330).then(function () { premi("cmd-salta", false); }); }
    return dopo(45);
  }

  /* ---- i giochi con regole proprie ---- */
  function giochi(L) {
    var x, lato;
    if (L.respiro) {
      var r = L.respiro;
      if (tipo === "sbaglia") { if (!dito) giu(W() / 2, H() * 0.55); return dopo(1500).then(function () { su(); return dopo(500); }); }
      if (tipo === "impaziente") return null;
      if (!dito && r.fase !== "fuori") { return dopo(tipo === "lento" ? tra(1500, 4000) : 300).then(function () { giu(W() / 2, H() * 0.55); return dopo(2600); }).then(function () { su(); return dopo(tipo === "lento" ? 6000 : 4400); }); }
      return dopo(120);
    }
    if (L.timone && tipo !== "impaziente") {
      var tm = L.timone, meglio = tm.x, punti = -1e9;
      if (tipo !== "sbaglia" && tm.fatica > 0.55 && tm.riposo <= 0) { su(); return tocca((L.vw - 140) * L.k, 845 * L.k); }
      for (x = 100; x <= L.vw - 100; x += 40) {
        var v = -Math.abs(x - tm.x) * 0.15;
        tm.scogli.forEach(function (s) { if (s.y > 100 && s.y < 800) v += (tipo === "sbaglia" ? 1 : -1) * Math.max(0, s.r + 150 - Math.abs(s.x - x)) * (s.y / 800) * 3; });
        if (v > punti) { punti = v; meglio = x; }
      }
      if (dito) muovi(meglio * L.k, H() * 0.4); else giu(meglio * L.k, H() * 0.4);
      return dopo(tipo === "lento" ? 900 : 90);
    }
    if (L.polso && tipo !== "impaziente") return tocca(W() / 2, H() / 2).then(function () { return dopo(tipo === "sbaglia" ? 5000 : tipo === "lento" ? 1200 : 780); });
    if (L.ritmo && tipo !== "impaziente") return tocca(W() / 2, H() / 2).then(function () { return dopo(tipo === "sbaglia" ? 700 : tra(900, 1100)); });
    if (L.eq && tipo !== "impaziente") {
      lato = L.eq.a + L.eq.va * 0.4 > 0 ? -1 : 1;
      if (tipo === "sbaglia") lato = -lato;
      x = W() * (lato < 0 ? 0.2 : 0.8);
      if (dito) muovi(x, H() * 0.85); else giu(x, H() * 0.85);
      return dopo(tipo === "lento" ? 700 : 120);
    }
    return null;
  }

  function reazione() { return tipo === "lento" ? tra(4000, 8000) : tipo === "impaziente" ? tra(60, 160) : tra(350, 900); }

  /* ---- un passo ---- */
  function passo() {
    var f = finestra(), g, L;
    if (f && f.fine) { st.finito = true; st.fine = performance.now(); su(); return null; }
    if (f && f.nome === "sconfitta" && !st.vistaSconfitta) { st.sconfitte++; st.vistaSconfitta = true; }
    if (!f || f.nome !== "sconfitta") st.vistaSconfitta = false;

    if (tipo === "siferma" && performance.now() > st.prossimaPausa) {
      st.pause++; st.prossimaPausa = performance.now() + 60000 + tra(15000, 40000);
      return dopo(60000);                                     /* il dito resta dov'è: magari premuto */
    }
    if (tipo === "impaziente") {
      /* tocca a caso; un tocco su tre finisce su qualcosa che si nota (un bottone, la mano che indica) */
      if (!f && Avventura.attivo()) return piattaforme();
      if (st.premi) { st.premi("cmd-dx", false); st.premi = null; }
      if (f && f.campo && !f.campo.value) f.campo.value = Math.round(tra(1, 99));
      var c = caso();
      if (f && f.bottoni && f.bottoni.length && c < 0.35) { var bt = f.bottoni[Math.floor(caso() * f.bottoni.length)]; return tocca.apply(null, centro(bt)).then(function () { return dopo(reazione()); }); }
      g = f ? null : Mondo.guidaOra();
      if (g && c < 0.35) {
        if (g.gesto === "trascina" && g.a) return trascina(g.x, g.y, g.a.x, g.a.y, tra(120, 400));
        if (g.gesto === "gira") return gira(g.x, g.y, tra(0.3, 1));
        return tocca(g.x + tra(-20, 20), g.y + tra(-20, 20), g.gesto === "tieni" ? tra(80, 900) : 50).then(function () { return dopo(reazione()); });
      }
      /* il bordo alto resta fuori: lì ci sono album e impostazioni */
      return tocca(tra(5, W() - 5), tra(H() * 0.2, H() - 5), 40).then(function () { return dopo(reazione()); });
    }
    if (f) {
      su();
      if (st.premi) { st.premi("cmd-dx", false); st.premi = null; }
      if (f.domanda) {
        var scelta = f.bottoni[Math.floor(caso() * f.bottoni.length)];
        if (tipo === "sbaglia") {
          var tutte = [];
          ["livello1", "livello2", "livello3", "livello4"].forEach(function (n) { [TESTI[n].capitoli, TESTI[n].spiegazioni || {}].forEach(function (o) { Object.keys(o).forEach(function (k) { [o[k].domanda, o[k].ripasso].forEach(function (d) { if (d) tutte.push(d.opzioni[d.giusta].replace(/\*/g, "")); }); }); }); });
          var male = f.bottoni.filter(function (b) { return tutte.indexOf(b.textContent) < 0; });
          if (male.length) scelta = male[0];
        }
        return dopo(reazione()).then(function () { return tocca.apply(null, centro(scelta)); }).then(function () { return dopo(600); });
      }
      if (f.campo && !f.campo.value) f.campo.value = tipo === "sbaglia" && !st.numeroSbagliato ? (st.numeroSbagliato = 1, "900") : "36";
      if (f.giusto) {
        var vai = tipo === "sbaglia" && f.nome === "indovina" ? f.bottoni[f.bottoni.length - 1] : f.giusto;
        /* chi sbaglia rifà una volta ogni prova già finita: dopo, il mondo dev'essere com'era prima */
        if (tipo === "sbaglia" && f.nome === "risultato" && f.bottoni.length > 1) {
          st.rifatta = !st.rifatta;
          if (st.rifatta) vai = f.bottoni.filter(function (b) { return b !== f.giusto; })[0];
        }
        return dopo(reazione()).then(function () { return visibile(vai) ? tocca.apply(null, centro(vai)) : null; }).then(function () { return dopo(500); });
      }
      if (f.tocco) return dopo(reazione()).then(function () { return tocca(W() / 2, H() * 0.4); }).then(function () { return dopo(200); });
      return dopo(200);
    }
    if (Avventura.attivo()) { su(); return piattaforme(); }
    if (st.premi) { st.premi("cmd-dx", false); st.premi = null; }
    L = livello(); g = giochi(L);
    if (g) return g;
    g = Mondo.guidaOra();
    if (!g) {
      if (dito && !L.eq) su();
      /* niente mano: dopo un po' si prova a toccare in giro */
      if (performance.now() - st.ultimoCambio > 4000 && caso() < 0.1) return tocca(tra(W() * 0.2, W() * 0.9), H() * tra(0.5, 0.75));
      return dopo(60);
    }
    if (tipo === "sbaglia" && caso() < 0.85) {
      su();
      return dopo(reazione()).then(function () {
        if (g.gesto === "tieni") return tocca(g.x, g.y, 200);
        var x = g.x + (g.x > W() / 2 ? -1 : 1) * tra(150, 300), y = Math.min(H() - 5, Math.max(H() * 0.2, g.y + tra(-60, 60)));
        return g.gesto === "trascina" ? trascina(g.x, g.y, x, y, 300) : tocca(x, y);
      });
    }
    if (g.gesto === "tieni") { if (!dito) return dopo(tipo === "lento" ? tra(1500, 4000) : 250).then(function () { var h = Mondo.guidaOra(); if (h && h.gesto === "tieni") giu(h.x, h.y); }); return dopo(80); }
    if (g.gesto === "lascia") { su(); return dopo(300); }
    if (dito) su();
    return dopo(reazione()).then(function () {
      var h = Mondo.guidaOra();                                /* la mano può essersi spostata */
      if (finestra()) return null;
      /* il lento tocca dove aveva visto la mano, se intanto è sparita */
      h = h || (tipo === "lento" ? g : null);
      if (!h || h.gesto === "tieni" || h.gesto === "lascia") return null;
      if (h.gesto === "gira") return gira(h.x, h.y, 2.4);
      if (h.gesto === "trascina" && h.a) return trascina(h.x, h.y, h.a.x, h.a.y, tipo === "lento" ? 2500 : 450);
      return tocca(h.x, h.y);
    });
  }

  /* le parole di Absal: c'è una domanda aperta sullo schermo, la mano arriva dopo 8 secondi di proposito */
  function indovinello() { var o = el("suggerimento"); return !o.classList.contains("nascosto") && o.textContent.indexOf(TESTI.livello1.obiettivi.parole) >= 0; }

  function guarda() {
    if (st.finito) return;
    var q = finestra();
    if (q && q.fine) { st.finito = true; st.fine = performance.now(); su(); return; }
    var ora = performance.now(), k = chiave();
    if (k !== st.k) { st.k = k; st.ultimoCambio = ora; }
    /* punto morto: niente finestra, niente mano, niente prova: chi gioca non sa che cosa fare */
    var f = finestra(), L = livello();
    /* (una frase che si sta leggendo, con la sua barra che avanza, non è un punto morto) */
    var legge = f && !f.tocco && [].some.call(document.querySelectorAll("#racconto .barra-lettura, #spiegazione .barra-lettura"), visibile);
    var ozio = !legge && !vede("pannello-testo") && !(f && (f.tocco || (f.bottoni && f.bottoni.length))) && !Avventura.attivo() && !Mondo.guidaOra() && !indovinello() && !L.respiro && !L.timone && !L.polso && !L.ritmo && !L.eq;
    if (!ozio) st.ozioDa = 0; else if (!st.ozioDa) st.ozioDa = ora;
    if (ozio && ora - st.ozioDa > st.ozioMax) { st.ozioMax = ora - st.ozioDa; st.ozioDove = k.slice(0, 120); }
    if (ora - st.ultimoCambio > st.fermoMax) { st.fermoMax = ora - st.ultimoCambio; st.fermoDove = k.slice(0, 120); }
    setTimeout(guarda, 100);
  }

  window.Giocatori = {
    avvia: function (t, s) {
      tipo = t; seme = s || 1;
      var o = performance.now();
      st = { inizio: o, finito: false, sconfitte: 0, pause: 0, prossimaPausa: o + tra(5000, 20000), k: "", ultimoCambio: o, ozioDa: 0, ozioMax: 0, fermoMax: 0, passi: 0 };
      guarda();
      (function giro() {
        st.passi++;
        var p;
        try { p = passo(); } catch (e) { (window.__errori = window.__errori || []).push("giocatore: " + (e.stack || e)); p = dopo(500); }
        if (st.finito) return;
        (p || dopo(60)).then(giro, function (e) { (window.__errori = window.__errori || []).push("giocatore: " + (e.stack || e)); setTimeout(giro, 500); });
      })();
    },
    stato: function () {
      return { finito: st.finito, secondi: Math.round(((st.fine || performance.now()) - st.inizio) / 1000), sconfitte: st.sconfitte, pause: st.pause, ozio: +(st.ozioMax / 1000).toFixed(1), ozioDove: st.ozioDove,
        fermo: +(st.fermoMax / 1000).toFixed(1), fermoDove: st.fermoDove, k: st.k.slice(0, 200), errori: window.__errori || [] };
    }
  };
})();
