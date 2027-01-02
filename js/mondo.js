/*
 * Il mondo: camera, ora del giorno, luce, particelle, tocchi.
 * Coordinate del mondo: altezza fissa 1000, larghezza decisa dalla scena.
 * Il disegno vero e proprio sta in arte.js; le regole del livello in livello1.js.
 */
(function () {
  "use strict";

  var A = window.Arte;
  var ALTEZZA = 1000;

  /*
   * Due tele sovrapposte:
   *  - il MONDO (cielo, paesaggio, personaggi): in stile "inchiostro" diventa bianco e nero su carta,
   *    con i contorni neri, per stare bene accanto ai disegni a matita o a china del ragazzo;
   *  - il COLORE (fuoco, cuore, cose da toccare, effetti, scritte): resta a colori, sopra a tutto,
   *    così l'occhio va subito a ciò che conta.
   */
  var canvas, ctx, dpr = 1, scala = 1, vw = 1000;
  /*
   * Qualità automatica: se il telefono fatica (meno di 40 fotogrammi al secondo), si disegna a una risoluzione
   * più bassa e con meno particelle; se torna fluido, si risale. Così il gioco resta giocabile sui telefoni economici.
   */
  var qualita = 1, misuraQ = { t: 0, n: 0, buoni: 0 };
  try { qualita = Math.max(0.4, Math.min(1, parseFloat(localStorage.getItem("respira.qualita")) || 1)); } catch (e) { /* niente */ }
  var velo = null, veloChiave = "";
  var cw = null, telaColore = null, cc = null;
  var inchiostro = false, contorno = false;
  var buio = null, bctx = null, carta = null;
  var scena = null, attivita = null;
  var tempo = 0, ultimo = 0;
  var camera = { x: 0, segui: null, anticipo: 0.38 };
  var ora = { valore: 1, da: 1, a: 1, t: 1, durata: 1 };
  var termica = { attiva: false, mix: 0 };
  var particelle = [];
  var tocchi = { giu: false };
  /* effetti: scossa, zoom, rallentatore, lampo, scritte, sipario */
  var fx = { scossa: 0, scossaMax: 0, sx: 0, sy: 0, zoom: 1, zoomA: 1, zoomT: 0, fuoco: null,
    lento: 1, lentoT: 0, lampo: 0, lampoCol: [255, 255, 255], scritte: [], onde: [],
    sipario: null };
  var calmo = function () { try { return window.Salvataggio.impostazioni().movimentoRidotto; } catch (e) { return false; } };

  /* ---------- particelle ---------- */

  var TIPI = {
    polvere: { colore: [230, 210, 170], vita: 0.8, gravita: -20, dimensione: 6, sfuma: true },
    scintilla: { colore: [255, 170, 60], vita: 1.4, gravita: -60, dimensione: 3, luce: true },
    goccia: { colore: [190, 230, 255], vita: 0.7, gravita: 600, dimensione: 3 },
    foglia: { colore: [110, 160, 90], vita: 3, gravita: 40, dimensione: 7 },
    lucciola: { colore: [230, 255, 140], vita: 4, gravita: 0, dimensione: 2.5, luce: true },
    stella: { colore: [255, 240, 180], vita: 0.9, gravita: 0, dimensione: 5, luce: true },
    fumo: { colore: [180, 180, 190], vita: 2.5, gravita: -40, dimensione: 18, sfuma: true },
    coriandolo: { colore: [255, 255, 255], vita: 2.6, gravita: 520, dimensione: 9 },
    brace: { colore: [255, 120, 40], vita: 0.9, gravita: 300, dimensione: 4, luce: true },
    /* fuochi d'artificio: scintille con la scia, che rallentano nell'aria e alla fine tremolano */
    favilla: { colore: [255, 220, 140], vita: 1.5, gravita: 230, dimensione: 6, luce: true, scia: true, attrito: 1.4 },
    salice: { colore: [255, 200, 110], vita: 2.6, gravita: 150, dimensione: 5, luce: true, scia: true, attrito: 2.2 },
    codaRazzo: { colore: [255, 214, 150], vita: 0.35, gravita: 200, dimensione: 4, luce: true },
    /* un lampo di luce morbido, che si allarga e svanisce */
    bagliore: { colore: [255, 236, 190], vita: 0.55, gravita: 0, dimensione: 150, luce: true, alone: true },
    /* pulviscolo dorato che galleggia nella luce del giorno */
    pulviscolo: { colore: [255, 236, 180], vita: 7, gravita: -4, dimensione: 2.2, luce: true }
  };

  function emetti(tipo, x, y, n, o) {
    var t = TIPI[tipo];
    o = o || {};
    for (var i = 0; i < (n || 1); i++) {
      particelle.push({
        tipo: tipo, x: x + (Math.random() - 0.5) * (o.spazio || 20), y: y + (Math.random() - 0.5) * (o.spazio || 20),
        vx: (o.vx || 0) + (Math.random() - 0.5) * (o.dispersione || 60),
        vy: (o.vy || 0) + (Math.random() - 0.5) * (o.dispersione || 60),
        vita: t.vita * (0.6 + Math.random() * 0.6), max: 0, d: t.dimensione * (0.6 + Math.random() * 0.8),
        ph: Math.random() * 6,
        col: o.colori ? o.colori[Math.floor(Math.random() * o.colori.length)] : null
      });
      particelle[particelle.length - 1].max = particelle[particelle.length - 1].vita;
    }
    var maxP = Math.round(650 * (0.4 + 0.6 * qualita));
    if (particelle.length > maxP) particelle.splice(0, particelle.length - maxP);
  }

  function aggiornaParticelle(dt) {
    for (var i = particelle.length - 1; i >= 0; i--) {
      var q = particelle[i], t = TIPI[q.tipo];
      q.vita -= dt;
      if (q.vita <= 0) { particelle.splice(i, 1); continue; }
      if (t.attrito) { var at = Math.max(0, 1 - t.attrito * dt); q.vx *= at; q.vy *= at; }
      q.vy += t.gravita * dt;
      if (q.tipo === "pulviscolo") { q.vx = Math.sin(tempo * 0.5 + q.ph) * 14; }
      if (q.tipo === "lucciola") { q.vx = Math.sin(tempo + q.ph) * 30; q.vy = Math.cos(tempo * 0.7 + q.ph) * 20; }
      if (q.tipo === "foglia") q.vx += Math.sin(tempo * 3 + q.ph) * 40 * dt;
      if (q.tipo === "coriandolo") { q.vx *= 1 - dt * 1.5; q.vy = Math.min(q.vy, 260); }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
    }
  }

  function disegnaParticelle() {
    particelle.forEach(function (q) {
      var t = TIPI[q.tipo], f = q.vita / q.max;
      var a = t.sfuma ? f * 0.6 : Math.min(1, f * 2);
      if (q.tipo === "lucciola") a *= 0.5 + 0.5 * Math.sin(tempo * 6 + q.ph);
      if (q.tipo === "pulviscolo") a = Math.min(f * 3, 1) * Math.min((1 - f) * 4, 1) * (0.35 + 0.3 * Math.sin(tempo * 3 + q.ph)) * luceGiorno;
      if (t.scia && f < 0.4) a *= Math.sin(tempo * 38 + q.ph * 7) > -0.2 ? 1 : 0.25;
      if (t.luce) ctx.globalCompositeOperation = "lighter";
      if (t.alone) {
        /* bagliore: cerchio morbido che si allarga */
        var rr = q.d * (1.6 - f * 0.8);
        var gb = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, rr);
        gb.addColorStop(0, A.rgba(q.col || t.colore, f * 0.55));
        gb.addColorStop(1, A.rgba(q.col || t.colore, 0));
        ctx.fillStyle = gb;
        ctx.fillRect(q.x - rr, q.y - rr, rr * 2, rr * 2);
        ctx.globalCompositeOperation = "source-over";
        return;
      }
      if (t.scia) {
        /* la scia: un trattino lungo quanto la velocità */
        ctx.strokeStyle = A.rgba(q.col || t.colore, a);
        ctx.lineWidth = q.d * (0.5 + f * 0.5);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(q.x - q.vx * 0.05, q.y - q.vy * 0.05);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        ctx.globalCompositeOperation = "source-over";
        return;
      }
      ctx.fillStyle = A.rgba(q.col || t.colore, a);
      if (q.tipo === "coriandolo") {
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.rotate(tempo * 6 + q.ph);
        ctx.scale(1, Math.sin(tempo * 9 + q.ph));
        ctx.fillRect(-q.d / 2, -q.d / 3, q.d, q.d * 0.66);
        ctx.restore();
        return;
      }
      ctx.beginPath();
      if (q.tipo === "foglia") ctx.ellipse(q.x, q.y, q.d, q.d * 0.45, tempo * 2 + q.ph, 0, Math.PI * 2);
      else ctx.arc(q.x, q.y, q.d * (t.sfuma ? (2 - f) : 1), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    });
  }

  /* ---------- fuochi d'artificio ----------
   * M.fuochi(n, { x, y, colori, ogni }) lancia n razzi (uno ogni "ogni" secondi) dal basso;
   * ognuno sale con una scia e scoppia in una forma: sfera, anello, salice dorato o doppia corona.
   */
  var razzi = [], luceGiorno = 0, festa = 0, veloFesta = 0;
  var TAVOLOZZE = [
    [[255, 214, 90], [255, 250, 220]], [[255, 110, 130], [255, 200, 210]], [[120, 210, 255], [220, 245, 255]],
    [[170, 255, 150], [240, 255, 220]], [[200, 150, 255], [255, 220, 255]], [[255, 160, 70], [255, 230, 160]]
  ];
  function lanciaRazzo(o) {
    var x = o.x !== undefined ? o.x + (Math.random() - 0.5) * (o.largo || 700) : camera.x + vw * (0.15 + Math.random() * 0.7);
    var alto = (o.alto || 230) + Math.random() * 200;
    festa = Math.max(festa, 3.5);
    var y0 = o.y !== undefined ? o.y : 900;
    razzi.push({ x: x, y: y0, vx: (Math.random() - 0.5) * 120, vy: -Math.sqrt(2 * 700 * Math.max(200, y0 - alto)),
      col: o.colori || TAVOLOZZE[Math.floor(Math.random() * TAVOLOZZE.length)], forma: o.forma || ["sfera", "anello", "salice", "doppia"][Math.floor(Math.random() * 4)] });
    if (window.Suoni && window.Suoni.razzo) window.Suoni.razzo();
  }
  function scoppia(r) {
    var k = calmo() ? 0.4 : 0.55 + 0.45 * qualita, i, n, a, v;
    function scintilla(tipo, ang, vel, col) {
      emetti(tipo, r.x, r.y, 1, { spazio: 4, dispersione: 0 });
      var q = particelle[particelle.length - 1];
      q.vx = Math.cos(ang) * vel + r.vx * 0.3; q.vy = Math.sin(ang) * vel + r.vy * 0.2; q.col = col;
    }
    if (r.forma === "anello") {
      n = Math.round(44 * k);
      for (i = 0; i < n; i++) scintilla("favilla", i / n * Math.PI * 2, 520, r.col[0]);
    } else if (r.forma === "salice") {
      n = Math.round(60 * k);
      for (i = 0; i < n; i++) { a = Math.random() * Math.PI * 2; scintilla("salice", a, 320 + Math.random() * 260, [255, 200 + Math.random() * 40, 110]); }
    } else if (r.forma === "doppia") {
      n = Math.round(36 * k);
      for (i = 0; i < n; i++) { scintilla("favilla", i / n * Math.PI * 2, 560, r.col[0]); scintilla("favilla", (i + 0.5) / n * Math.PI * 2, 300, r.col[1]); }
    } else {
      n = Math.round(70 * k);
      for (i = 0; i < n; i++) { a = Math.random() * Math.PI * 2; v = 520 * Math.sqrt(Math.random()); scintilla("favilla", a, v, r.col[Math.random() < 0.75 ? 0 : 1]); }
    }
    festa = Math.max(festa, 2.2);
    if (!calmo()) emetti("bagliore", r.x, r.y, 1, { spazio: 0, dispersione: 0, colori: [r.col[1]] });
    onda(r.x - camera.x, r.y, { r: 200, colore: r.col[0], vita: 0.45, spessore: 6 });
    if (window.Suoni && window.Suoni.scoppio) window.Suoni.scoppio();
  }
  function aggiornaRazzi(dt) {
    for (var i = razzi.length - 1; i >= 0; i--) {
      var r = razzi[i];
      r.vy += 700 * dt; r.x += r.vx * dt; r.y += r.vy * dt;
      if (Math.random() < 0.85) {
        emetti("codaRazzo", r.x, r.y + 8, 1, { vy: 60, dispersione: 40, spazio: 6 });
      }
      if (r.vy > -60) { scoppia(r); razzi.splice(i, 1); }
    }
  }

  /* ---------- punti che volano nel contatore ---------- */
  var volanti = [];
  function aggiornaVolanti(dt) {
    for (var i = volanti.length - 1; i >= 0; i--) {
      var v = volanti[i];
      v.t += dt;
      if (v.t >= v.durata) {
        volanti.splice(i, 1);
        if (v.arrivo) v.arrivo();
      }
    }
  }
  function disegnaVolanti(c) {
    volanti.forEach(function (v) {
      if (v.t < 0) return;
      var f = Math.min(1, v.t / v.durata), e = f * f;
      /* curva: prima scatta fuori, poi vola verso il contatore */
      var x = (1 - e) * (1 - e) * v.x0 + 2 * (1 - e) * e * v.cx + e * e * v.x1;
      var y = (1 - e) * (1 - e) * v.y0 + 2 * (1 - e) * e * v.cy + e * e * v.y1;
      c.globalCompositeOperation = "lighter";
      var g = c.createRadialGradient(x, y, 0, x, y, 26);
      g.addColorStop(0, A.rgba(v.col, 0.95));
      g.addColorStop(0.35, A.rgba(v.col, 0.5));
      g.addColorStop(1, A.rgba(v.col, 0));
      c.fillStyle = g;
      c.fillRect(x - 26, y - 26, 52, 52);
      c.fillStyle = "rgba(255,255,255,0.95)";
      c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = "source-over";
    });
  }

  /* ---------- raggi di sole (di giorno, quando la qualità lo permette) ---------- */
  function disegnaRaggi(c, giorno) {
    if (giorno < 0.05 || qualita < 0.55 || calmo()) return;
    c.save();
    c.globalCompositeOperation = "lighter";
    for (var i = 0; i < 5; i++) {
      var x0 = vw * (0.5 + i * 0.12) + Math.sin(tempo * 0.13 + i * 1.7) * 40 - (camera.x * 0.03) % 80;
      var largo = 70 + (i % 3) * 45, inclina = -vw * 0.28;
      var g = c.createLinearGradient(0, 0, 0, ALTEZZA);
      var forza = giorno * (0.09 + 0.04 * Math.sin(tempo * 0.4 + i * 2.1));
      g.addColorStop(0, "rgba(255,238,180," + forza.toFixed(3) + ")");
      g.addColorStop(0.7, "rgba(255,238,180," + (forza * 0.35).toFixed(3) + ")");
      g.addColorStop(1, "rgba(255,238,180,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x0, -20); c.lineTo(x0 + largo, -20);
      c.lineTo(x0 + largo * 2.2 + inclina, ALTEZZA); c.lineTo(x0 + inclina, ALTEZZA);
      c.closePath(); c.fill();
    }
    c.restore();
  }

  /* ---------- carta (grana leggera, per restare nello stile del quaderno) ---------- */

  function preparaCarta() {
    var c = document.createElement("canvas");
    c.width = c.height = 200;
    var g = c.getContext("2d");
    var r = A.casuale(7);
    for (var i = 0; i < 3000; i++) {
      var v = Math.floor(r() * 255);
      g.fillStyle = "rgba(" + v + "," + v + "," + v + "," + (r() * 0.08).toFixed(3) + ")";
      g.fillRect(r() * 200, r() * 200, 1.5, 1.5);
    }
    return c;
  }

  /* ---------- disegno ---------- */

  function ridimensiona() {
    dpr = Math.min(window.devicePixelRatio || 1, 2) * qualita;
    veloChiave = "";
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    scala = canvas.height / ALTEZZA;
    vw = canvas.width / scala;
    /* il buio è morbido: basta disegnarlo a un quarto della risoluzione */
    buio.width = Math.ceil(canvas.width / 4);
    buio.height = Math.ceil(canvas.height / 4);
    telaColore.width = canvas.width;
    telaColore.height = canvas.height;
    var ruota = document.getElementById("ruota");
    if (ruota) {
      ruota.textContent = window.TESTI.gioco.ruota;
      ruota.classList.toggle("nascosto", window.innerWidth >= window.innerHeight);
    }
  }

  function aggiornaCamera(dt) {
    if (!scena) return;
    var obiettivo = camera.x;
    if (camera.segui) obiettivo = camera.segui.x - vw * camera.anticipo;
    if (camera.fisso !== undefined && camera.fisso !== null) obiettivo = camera.fisso;
    obiettivo = Math.max(0, Math.min(scena.larghezza - vw, obiettivo));
    camera.x += (obiettivo - camera.x) * Math.min(1, dt * 3.5);
  }

  /* Trasformazione con zoom (intorno al punto fuoco) e scossa. mondo=true: coordinate del mondo */
  function trasforma(c, mondo, profondita) {
    var z = fx.zoom, W = canvas.width, H = canvas.height;
    var px = fx.fuoco ? (fx.fuoco.x - camera.x) * scala : W / 2, py = fx.fuoco ? fx.fuoco.y * scala : H * 0.6;
    var k = profondita === undefined ? 1 : profondita;
    var ox = px * (1 - z) + fx.sx * k * dpr, oy = py * (1 - z) + fx.sy * k * dpr;
    if (mondo) ox -= camera.x * scala * z;
    c.setTransform(scala * z, 0, 0, scala * z, ox, oy);
  }

  var tempi = null;   /* per il collaudo: Mondo.tempi(true) misura quanto costa ogni parte del disegno */
  function segna(nome, t0) { if (tempi) { var t = performance.now(); tempi[nome] = (tempi[nome] || 0) + t - t0; return t; } return 0; }

  function disegna() {
    var t0 = tempi ? performance.now() : 0;
    var p = A.tavolozza(ora.valore);
    var W = canvas.width, H = canvas.height;
    var F = window.Fondale;

    /* ===== tela del MONDO ===== */
    ctx = cw;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    /* cielo: fermo, solo un po' di scossa */
    ctx.setTransform(scala, 0, 0, scala, fx.sx * 0.2 * dpr, fx.sy * 0.2 * dpr);
    A.cielo(ctx, p, vw, tempo);
    A.nuvole(ctx, p, camera.x, vw, tempo);
    /* lontananza: il fondale disegnato dal ragazzo, oppure il paesaggio del codice */
    trasforma(ctx, false, 0.5);
    contorno = inchiostro;
    /* mare, deserto e campo si disegnano da sé il loro suolo; negli ultimi due non ci sono né isole né mare */
    var secco = scena.sfondo === "deserto" || scena.sfondo === "campo", proprio = secco || scena.sfondo === "mare";
    if (!secco && !F.sostituisce("isole")) A.isoleLontane(ctx, p, camera.x, vw);
    if (!secco && !F.sostituisce("mare")) A.mare(ctx, p, camera.x, vw, tempo);
    contorno = false;
    F.disegna(ctx, p, ora.valore, camera.x, vw, scena.larghezza);
    contorno = inchiostro;
    if (!F.sostituisce("giungla") && !proprio) A.giungla(ctx, p, camera.x, vw, tempo);
    if (scena.disegnaLontano) scena.disegnaLontano(ctx, p, tempo, camera.x, vw);

    t0 = segna("lontano", t0);
    /* mondo vicino */
    trasforma(ctx, true);
    if (proprio) { if (scena.disegnaFondo) scena.disegnaFondo(ctx, p, tempo, camera.x, vw); }
    else A.terreno(ctx, p, camera.x, vw, tempo, scena.larghezza, scena.spiaggiaDa);
    if (scena.disegna) scena.disegna(ctx, p, tempo, camera.x, vw);
    if (attivita && attivita.disegnaMondo) attivita.disegnaMondo(ctx, p, tempo);
    if (scena.disegnaDavanti) scena.disegnaDavanti(ctx, p, tempo, camera.x, vw);

    t0 = segna("vicino", t0);
    /* primo piano */
    trasforma(ctx, false, 1.4);
    if (!proprio) A.primoPiano(ctx, p, camera.x, vw, tempo, scena.larghezza);
    contorno = false;

    t0 = segna("primoPiano", t0);
    /* buio con le fonti di luce */
    var forzaBuio = Math.min(0.88, p.notte * 0.82 + (scena.buio ? scena.buio() : 0));
    var luci = scena.luci ? scena.luci() : [];
    if (forzaBuio > 0.02) {
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.globalCompositeOperation = "source-over";
      bctx.clearRect(0, 0, buio.width, buio.height);
      bctx.fillStyle = "rgba(4,6,18," + forzaBuio.toFixed(3) + ")";
      bctx.fillRect(0, 0, buio.width, buio.height);
      bctx.globalCompositeOperation = "destination-out";
      trasforma(bctx, true);
      var mb = bctx.getTransform();
      bctx.setTransform(mb.a / 4, 0, 0, mb.d / 4, mb.e / 4, mb.f / 4);
      luci.forEach(function (l) {
        var trem = 1 + Math.sin(tempo * 11 + l.x) * 0.04 + Math.sin(tempo * 17) * 0.03;
        var g = bctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * trem);
        g.addColorStop(0, "rgba(0,0,0," + (l.forza || 1) + ")");
        g.addColorStop(0.5, "rgba(0,0,0," + ((l.forza || 1) * 0.6) + ")");
        g.addColorStop(1, "rgba(0,0,0,0)");
        bctx.fillStyle = g;
        bctx.fillRect(l.x - l.r * 1.1, l.y - l.r * 1.1, l.r * 2.2, l.r * 2.2);
      });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(buio, 0, 0, W, H);
    }

    /* grana della carta e vignetta: preparate una volta (per dimensione e livello di agitazione), poi copiate */
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var agit = Math.round(window.Battito.agitazione() * 5) / 5;
    if (inchiostro) {
      /* nello stile a inchiostro la carta e la vignetta sono strati fissi sopra la tela (CSS): costano quasi nulla */
      if (veloChiave !== "css:" + agit) {
        veloChiave = "css:" + agit;
        var vd = document.getElementById("velo-carta");
        if (vd && !vd.dataset.grana) { vd.style.backgroundImage = "url(" + carta.toDataURL() + "), radial-gradient(ellipse at 50% 45%, #f6ecd4, #e2cfa6)"; vd.dataset.grana = "1"; }
        var vg = document.getElementById("vignetta");
        if (vg) vg.style.opacity = (0.35 + agit * 0.4).toFixed(2);
      }
    }
    var chiave = W + "x" + H + ":" + agit + ":" + inchiostro;
    if (!inchiostro && chiave !== veloChiave) {
      velo = velo || document.createElement("canvas");
      velo.width = W; velo.height = H;
      var vc = velo.getContext("2d");
      vc.globalAlpha = inchiostro ? 0.9 : 0.5;
      vc.fillStyle = vc.createPattern(carta, "repeat");
      vc.fillRect(0, 0, W, H);
      vc.globalAlpha = 1;
      A.vignetta(vc, W, H, 0.35 + agit * 0.4);
      veloChiave = chiave;
    }
    if (!inchiostro) ctx.drawImage(velo, 0, 0);

    t0 = segna("buioVelo", t0);
    /* ===== tela del COLORE ===== */
    ctx = cc;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    luceGiorno = Math.max(0, 1 - p.notte * 1.6 - forzaBuio * 1.4) * (scena.raggi === false ? 0 : 1);
    if (termica.mix < 0.05) {
      ctx.setTransform(scala, 0, 0, scala, fx.sx * 0.2 * dpr, fx.sy * 0.2 * dpr);
      disegnaRaggi(ctx, luceGiorno);
    }

    /* bagliore caldo delle luci (fuoco): il colore che scalda il bianco e nero */
    if (forzaBuio > 0.02 || inchiostro) {
      trasforma(ctx, true);
      luci.forEach(function (l) {
        if (!l.colore) return;
        var forza = (l.forza || 1) * (inchiostro ? 0.26 + forzaBuio * 0.1 : 0.22);
        var g2 = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 0.8);
        g2.addColorStop(0, A.rgba(l.colore, forza));
        g2.addColorStop(1, A.rgba(l.colore, 0));
        ctx.fillStyle = g2;
        ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
      });
    }

    if (veloFesta > 0.01) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      var gv = ctx.createLinearGradient(0, 0, 0, H);
      gv.addColorStop(0, "rgba(14,16,48," + veloFesta.toFixed(3) + ")");
      gv.addColorStop(1, "rgba(14,16,48," + (veloFesta * 0.45).toFixed(3) + ")");
      ctx.fillStyle = gv;
      ctx.fillRect(0, 0, W, H);
    }

    /* ciò che va a colori: fuoco, cuore, cose da toccare */
    trasforma(ctx, true);
    if (scena.disegnaColore) scena.disegnaColore(ctx, p, tempo, camera.x, vw);
    if (attivita && attivita.disegnaColore) attivita.disegnaColore(ctx, p, tempo);
    disegnaParticelle();
    disegnaScritte(p);

    /* vista del calore */
    if (termica.mix > 0.01) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "rgba(6,14,48," + (0.86 * termica.mix).toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
      trasforma(ctx, true);
      ctx.globalCompositeOperation = "lighter";
      (scena.calore ? scena.calore() : []).forEach(function (c) {
        var caldo = Math.max(0, Math.min(1, (c.temp - 10) / 30));
        var col = caldo > 0.7 ? [255, 90, 40] : caldo > 0.45 ? [255, 190, 60] : [60, 140, 255];
        var g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
        g.addColorStop(0, A.rgba(col, 0.85 * termica.mix));
        g.addColorStop(0.6, A.rgba(col, 0.35 * termica.mix));
        g.addColorStop(1, A.rgba(col, 0));
        ctx.fillStyle = g;
        ctx.fillRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
      });
      ctx.globalCompositeOperation = "source-over";
      /* le cose calde restano visibili anche sopra il velo blu */
      trasforma(ctx, true);
      if (scena.disegnaColore) scena.disegnaColore(ctx, p, tempo, camera.x, vw, true);
    }

    /* onde dei tocchi e lampo */
    ctx.setTransform(scala, 0, 0, scala, 0, 0);
    fx.onde.forEach(function (o) {
      var f = o.t / o.vita;
      ctx.strokeStyle = A.rgba(o.colore, (1 - f) * 0.8);
      ctx.lineWidth = o.spessore * (1 - f) + 1;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r0 + (o.r - o.r0) * (1 - Math.pow(1 - f, 3)), 0, Math.PI * 2);
      ctx.stroke();
    });
    if (fx.lampo > 0.01) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = A.rgba(fx.lampoCol, Math.min(1, fx.lampo));
      ctx.fillRect(0, 0, W, H);
    }

    /* interfaccia dell'attività, in coordinate dello schermo */
    if (attivita && attivita.disegnaSchermo) {
      ctx.setTransform(scala, 0, 0, scala, 0, 0);
      attivita.disegnaSchermo(ctx, vw, ALTEZZA, p, tempo);
    }
    ctx.setTransform(scala, 0, 0, scala, 0, 0);
    disegnaVolanti(ctx);
    disegnaGuida(ctx);
    disegnaSipario();
    segna("colore", t0);
    if (tempi) tempi.frame = (tempi.frame || 0) + 1;
  }

  /*
   * Contorno a inchiostro: nello stile "inchiostro", ogni forma piena e ben visibile
   * riceve anche un tratto nero, come un disegno a china. Ombre e bagliori (sfumati o trasparenti) no.
   */
  function preparaContorno(c) {
    /* anche i tratti spessi (zampe, tronchi, steli) ricevono un bordo nero sotto */
    var traccia = c.stroke;
    c.stroke = function () {
      if (contorno && !c._inBordo && c.lineWidth >= 5 && c.globalAlpha >= 0.6 && typeof c.strokeStyle === "string" &&
          c.strokeStyle !== "#1d1815" && !(c.strokeStyle.charAt(0) === "r" && parseFloat(c.strokeStyle.split(",")[3]) < 0.6)) {
        var ss = c.strokeStyle, lw = c.lineWidth;
        c.strokeStyle = "#1d1815";
        c.lineWidth = lw + 5;
        traccia.apply(c, arguments);
        c.strokeStyle = ss;
        c.lineWidth = lw;
      }
      traccia.apply(c, arguments);
    };
    var riempi = c.fill;
    c.fill = function () {
      riempi.apply(c, arguments);
      if (!contorno || c.globalAlpha < 0.6 || typeof c.fillStyle !== "string") return;
      var fs = c.fillStyle;
      if (fs.charAt(0) === "r") {
        var a = parseFloat(fs.split(",")[3]);
        if (!isNaN(a) && a < 0.6) return;
      }
      var lw = c.lineWidth, ss = c.strokeStyle, lj = c.lineJoin, ld = c.getLineDash();
      c.setLineDash([]);
      c.lineWidth = 3.4;
      c.lineJoin = "round";
      c.strokeStyle = "#1d1815";
      c._inBordo = true;
      if (arguments.length && typeof arguments[0] === "object") c.stroke(arguments[0]); else c.stroke();
      c._inBordo = false;
      c.lineWidth = lw; c.strokeStyle = ss; c.lineJoin = lj; c.setLineDash(ld);
    };
  }

  /* ---------- scritte che saltano fuori ("PERFETTO!", "+10") ---------- */

  function disegnaScritte() {
    fx.scritte.forEach(function (s) {
      var f = s.t / s.vita;
      var entra = Math.min(1, s.t / 0.18);
      var rimbalzo = entra < 1 ? 0.3 + 0.9 * entra : 1 + Math.sin(Math.min(1, (s.t - 0.18) / 0.25) * Math.PI) * 0.15;
      var a = f > 0.75 ? (1 - f) / 0.25 : 1;
      ctx.save();
      /* vicino al bordo la scritta si sposta quanto basta per leggersi intera */
      if (!s.largo) { ctx.font = "900 " + s.dim + "px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif"; s.largo = ctx.measureText(s.testo).width + s.dim * 0.5; }
      var x = s.x, sx = s.x - camera.x, mezza = s.largo / 2 + 12;
      if (sx > -40 && sx < vw + 40 && s.largo < vw - 24) x = camera.x + Math.max(mezza, Math.min(vw - mezza, sx));
      ctx.translate(x, s.y - s.t * s.sale);
      ctx.rotate(s.ruota * (1 - entra));
      ctx.scale(rimbalzo, rimbalzo);
      ctx.globalAlpha = a;
      ctx.font = "900 " + s.dim + "px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineWidth = s.dim * 0.22;
      ctx.strokeStyle = "rgba(30,20,40,0.85)";
      ctx.strokeText(s.testo, 0, 0);
      var g = ctx.createLinearGradient(0, -s.dim / 2, 0, s.dim / 2);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.5, s.colore);
      g.addColorStop(1, s.colore);
      ctx.fillStyle = g;
      ctx.fillText(s.testo, 0, 0);
      ctx.restore();
    });
  }

  /* ---------- sipario tra una tappa e l'altra: un cerchio che si chiude e si riapre ---------- */

  function disegnaSipario() {
    var sp = fx.sipario;
    if (!sp) return;
    var W = canvas.width, H = canvas.height;
    var f = sp.t / sp.durata, aperto;
    if (sp.fase === "chiude") aperto = 1 - f * f;
    else if (sp.fase === "pausa") aperto = 0;
    else aperto = 1 - Math.pow(1 - f, 3);
    var raggio = Math.hypot(W, H) * 0.6 * aperto;
    var cx = sp.x !== undefined ? (sp.x - camera.x) * scala : W / 2, cy = (sp.y !== undefined ? sp.y : 600) * scala;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#0d1020";
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(cx, cy, Math.max(0, raggio), 0, Math.PI * 2, true);
    ctx.fill("evenodd");
    if (sp.titolo && (sp.fase === "pausa" || (sp.fase === "chiude" && f > 0.6) || (sp.fase === "apre" && f < 0.4))) {
      var a = sp.fase === "pausa" ? 1 : sp.fase === "chiude" ? (f - 0.6) / 0.4 : 1 - f / 0.4;
      var tp = sp.fase === "pausa" ? sp.t / sp.durata : 0;
      ctx.setTransform(scala, 0, 0, scala, 0, 0);
      ctx.globalAlpha = Math.max(0, a);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffd27a";
      ctx.font = "900 150px 'Trebuchet MS', sans-serif";
      ctx.fillText(sp.numero || "", vw / 2, 400 - tp * 10);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 64px 'Trebuchet MS', sans-serif";
      ctx.fillText(sp.titolo, vw / 2, 560 - tp * 10);
      ctx.globalAlpha = 1;
    }
  }

  function aggiornaEffetti(dt) {
    /* scossa che si smorza */
    if (fx.scossa > 0) {
      fx.scossa = Math.max(0, fx.scossa - dt);
      var forza = fx.scossaMax * (fx.scossa / (fx.scossaDurata || 0.3));
      fx.sx = (Math.random() - 0.5) * 2 * forza;
      fx.sy = (Math.random() - 0.5) * 2 * forza;
    } else { fx.sx = fx.sy = 0; }
    /* zoom: va verso il valore voluto, poi torna a 1 */
    if (fx.zoomT > 0) fx.zoomT -= dt; else fx.zoomA = 1;
    fx.zoom += (fx.zoomA - fx.zoom) * Math.min(1, dt * 7);
    /* rallentatore */
    if (fx.lentoT > 0) { fx.lentoT -= dt; if (fx.lentoT <= 0) fx.lento = 1; }
    fx.lampo = Math.max(0, fx.lampo - dt * 3.2);
    fx.scritte.forEach(function (s) { s.t += dt; });
    fx.scritte = fx.scritte.filter(function (s) { return s.t < s.vita; });
    fx.onde.forEach(function (o) { o.t += dt; });
    fx.onde = fx.onde.filter(function (o) { return o.t < o.vita; });
    var sp = fx.sipario;
    if (sp) {
      sp.t += dt;
      if (sp.t >= sp.durata) {
        sp.t = 0;
        if (sp.fase === "chiude") {
          sp.fase = "pausa"; sp.durata = sp.pausa;
          if (sp.alBuio) sp.alBuio();
          /* attendi: il sipario resta chiuso finché la Promise non si risolve (per esempio il capitolo) */
          if (sp.attendi) {
            sp.durata = Infinity;
            sp.attendi().then(function () { sp.t = 0; sp.fase = "apre"; sp.durata = 0.7; });
          }
        }
        else if (sp.fase === "pausa") { sp.fase = "apre"; sp.durata = 0.7; }
        else { var fatto = sp.fatto; fx.sipario = null; if (fatto) fatto(); }
      }
    }
  }

  function regolaQualita(dt) {
    misuraQ.t += dt; misuraQ.n++;
    if (misuraQ.t < 2) return;
    var fps = misuraQ.n / misuraQ.t;
    misuraQ.t = 0; misuraQ.n = 0;
    var prima = qualita;
    if (fps < 40 && qualita > 0.4) qualita = Math.max(0.4, qualita - (fps < 25 ? 0.3 : 0.15));
    else if (fps > 56) { misuraQ.buoni++; if (misuraQ.buoni >= 3 && qualita < 1) { qualita = Math.min(1, qualita + 0.1); misuraQ.buoni = 0; } }
    else misuraQ.buoni = 0;
    if (qualita !== prima) {
      ridimensiona();
      try { localStorage.setItem("respira.qualita", qualita.toFixed(2)); } catch (e) { /* niente */ }
    }
  }

  /* il mondo fermo del tutto mentre chi prova il gioco scrive un appunto */
  var inPausa = false;

  function ciclo(adesso) {
    if (inPausa) { ultimo = adesso; window.requestAnimationFrame(ciclo); return; }
    var dtReale = (adesso - (ultimo || adesso)) / 1000;
    if (dtReale > 0 && dtReale < 1) regolaQualita(dtReale);
    var dtVero = Math.min(0.05, (adesso - (ultimo || adesso)) / 1000);
    ultimo = adesso;
    aggiornaEffetti(dtVero);
    var dt = dtVero * fx.lento;
    tempo += dt;

    if (ora.t < 1) {
      ora.t = Math.min(1, ora.t + dt / ora.durata);
      var e = ora.t * ora.t * (3 - 2 * ora.t);
      ora.valore = ora.da + (ora.a - ora.da) * e;
    }
    termica.mix += ((termica.attiva ? 1 : 0) - termica.mix) * Math.min(1, dt * 5);

    window.Battito.passo(dt, adesso);
    if (scena) {
      if (scena.aggiorna) scena.aggiorna(dt, tempo);
      if (attivita && attivita.aggiorna) attivita.aggiorna(dt, tempo);
      aggiornaParticelle(dt);
      aggiornaRazzi(dt);
      /* durante i fuochi il cielo si scurisce un po', come di sera: così le scintille si vedono */
      festa = Math.max(0, festa - dtVero);
      veloFesta += ((festa > 0 ? 0.42 * luceGiorno + 0.12 : 0) - veloFesta) * Math.min(1, dtVero * 2.5);
      aggiornaVolanti(dtVero);
      /* pulviscolo nella luce: pochi granelli che galleggiano */
      if (luceGiorno > 0.3 && qualita > 0.5 && !calmo() && particelle.length < 220 && Math.random() < dt * 5) {
        emetti("pulviscolo", camera.x + Math.random() * vw, 150 + Math.random() * 650, 1, { dispersione: 10, vy: -6 });
      }
      aggiornaCamera(dt);
      disegna();
    }
    window.requestAnimationFrame(ciclo);
  }

  /* ---------- la mano che guida ----------
   * Un'attività può avere guida(): restituisce { x, y } nel mondo (oppure { sx, sy } sullo schermo,
   * oppure { el } per un bottone), il gesto ("tocca", "tieni", "trascina" con a: { x, y }, "lascia")
   * e un'etichetta facoltativa. La mano compare subito, sparisce mentre si tocca
   * e torna dopo qualche secondo se non si fa niente.
   */
  var guida = { att: null, inizio: 0, ultimo: -99, toccato: false, alfa: 0 };
  function puntoGuida(g) {
    if (g.el) {
      var r = g.el.getBoundingClientRect(), rc = canvas.getBoundingClientRect();
      if (!r.width) return null;
      var k = vw / rc.width;
      return { x: (r.left + r.width / 2 - rc.left) * k, y: (r.top + r.height / 2 - rc.top) * k };
    }
    if (g.sx !== undefined) return { x: g.sx, y: g.sy };
    var q = window.Mondo.aSchermo(g.x, g.y), k2 = dpr / scala;
    return { x: q.x * k2, y: q.y * k2 };
  }
  function mano(c, x, y, s, premuto) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.35);
    c.scale(s, s);
    c.translate(0, premuto ? 6 : 0);
    c.lineJoin = "round";
    c.lineWidth = 6;
    c.strokeStyle = "#2a2420";
    c.fillStyle = "#fffaf0";
    c.shadowColor = "rgba(0,0,0,0.35)";
    c.shadowBlur = 14;
    c.shadowOffsetY = 6;
    c.beginPath();
    /* indice teso: la punta è il punto da toccare */
    c.moveTo(-13, 14);
    c.lineTo(-13, 70);
    c.lineTo(-40, 62);
    c.quadraticCurveTo(-56, 62, -52, 78);
    c.lineTo(-24, 128);
    c.quadraticCurveTo(-12, 150, 14, 150);
    c.lineTo(42, 150);
    c.quadraticCurveTo(66, 148, 66, 120);
    c.lineTo(66, 88);
    c.quadraticCurveTo(66, 74, 54, 74);
    c.quadraticCurveTo(44, 74, 42, 84);
    c.quadraticCurveTo(42, 66, 28, 66);
    c.quadraticCurveTo(15, 66, 14, 78);
    c.lineTo(14, 14);
    c.arc(0, 14, 13.5, 0, Math.PI, true);
    c.closePath();
    c.fill();
    c.shadowColor = "transparent";
    c.stroke();
    c.restore();
  }
  function disegnaGuida(c) {
    var a = attivita;
    if (a !== guida.att) { guida.att = a; guida.inizio = tempo; guida.toccato = false; guida.alfa = 0; }
    var g = a && a.guida ? (typeof a.guida === "function" ? a.guida() : a.guida) : null;
    var pausa = guida.toccato ? 3.2 : 0.4;
    /* "lascia" si mostra proprio mentre il dito è giù; gli altri gesti quando il dito è fermo da un po' */
    var vuole = g && !fx.sipario && (g.gesto === "lascia" || (!tocchi.giu && tempo - Math.max(guida.inizio, guida.ultimo) > pausa));
    guida.alfa += ((vuole ? 1 : 0) - guida.alfa) * 0.18;
    if (!g) return;
    var p = puntoGuida(g);
    if (!p) return;
    /* sempre, anche senza mano: un alone dorato che respira sul bersaglio */
    if (!g.el && g.alone !== false && !fx.sipario) {
      var pulsa = 0.5 + 0.5 * Math.sin(tempo * 4);
      var ga = c.createRadialGradient(p.x, p.y, 10, p.x, p.y, 90);
      ga.addColorStop(0, "rgba(255,214,90," + (0.28 + 0.14 * pulsa) + ")");
      ga.addColorStop(1, "rgba(255,214,90,0)");
      c.fillStyle = ga;
      c.beginPath(); c.arc(p.x, p.y, 90, 0, Math.PI * 2); c.fill();
    }
    if (guida.alfa < 0.02) return;
    var t = tempo - guida.inizio, gesto = g.gesto || "tocca";
    var colore = g.colore || [255, 214, 90];
    c.save();
    c.globalAlpha = guida.alfa;
    var giro = (t % 1.3) / 1.3;
    var mx = p.x, my = p.y, premuto = false;
    if (gesto === "trascina" && g.a) {
      var q = puntoGuida(g.a.el || g.a.sx !== undefined ? g.a : { x: g.a.x, y: g.a.y });
      if (q) {
        /* scia tratteggiata e freccia verso la meta */
        c.setLineDash([18, 16]);
        c.lineDashOffset = -t * 60;
        c.strokeStyle = A.rgba(colore, 0.9);
        c.lineWidth = 8;
        c.lineCap = "round";
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke();
        c.setLineDash([]);
        var ang = Math.atan2(q.y - p.y, q.x - p.x);
        c.fillStyle = A.rgba(colore, 0.95);
        c.beginPath();
        c.moveTo(q.x, q.y);
        c.lineTo(q.x - Math.cos(ang - 0.5) * 40, q.y - Math.sin(ang - 0.5) * 40);
        c.lineTo(q.x - Math.cos(ang + 0.5) * 40, q.y - Math.sin(ang + 0.5) * 40);
        c.fill();
        c.strokeStyle = A.rgba(colore, 0.8);
        c.lineWidth = 6;
        c.beginPath(); c.arc(q.x, q.y, 60, 0, Math.PI * 2); c.stroke();
        var f = Math.min(1, Math.max(0, (giro - 0.15) / 0.7)), e = f * f * (3 - 2 * f);
        mx = p.x + (q.x - p.x) * e; my = p.y + (q.y - p.y) * e;
        premuto = giro > 0.1 && giro < 0.9;
      }
    } else if (gesto === "tieni") {
      premuto = true;
      c.strokeStyle = A.rgba(colore, 0.35);
      c.lineWidth = 14;
      c.beginPath(); c.arc(p.x, p.y, 62, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = A.rgba(colore, 1);
      c.beginPath(); c.arc(p.x, p.y, 62, -Math.PI / 2, -Math.PI / 2 + giro * Math.PI * 2); c.stroke();
    } else if (gesto === "gira") {
      /* la mano fa il giro intorno al punto */
      premuto = true;
      c.setLineDash([14, 12]);
      c.strokeStyle = A.rgba(colore, 0.9);
      c.lineWidth = 7;
      c.beginPath(); c.arc(p.x, p.y, 95, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
      var ag = giro * Math.PI * 2 - Math.PI / 2;
      mx = p.x + Math.cos(ag) * 95; my = p.y + Math.sin(ag) * 95;
      c.fillStyle = A.rgba(colore, 1);
      c.beginPath();
      c.moveTo(p.x + 95 + 20, p.y - 10); c.lineTo(p.x + 95, p.y + 22); c.lineTo(p.x + 95 - 20, p.y - 10);
      c.fill();
    } else if (gesto === "lascia") {
      my = p.y - 40 * giro;
      c.strokeStyle = A.rgba(colore, 1 - giro);
      c.lineWidth = 10;
      c.beginPath(); c.arc(p.x, p.y, 30 + giro * 70, 0, Math.PI * 2); c.stroke();
    } else {
      /* tocca: anelli che si allargano a ogni tocco */
      premuto = giro < 0.25;
      for (var i = 0; i < 2; i++) {
        var f2 = (giro + i * 0.5) % 1;
        c.strokeStyle = A.rgba(colore, (1 - f2) * 0.95);
        c.lineWidth = 10 * (1 - f2) + 2;
        c.beginPath(); c.arc(p.x, p.y, 26 + f2 * 80, 0, Math.PI * 2); c.stroke();
      }
    }
    /* la punta del dito tocca il bordo del bersaglio: così il bersaglio resta visibile */
    var spost = gesto === "trascina" || gesto === "gira" ? 0 : 34;
    mx += spost; my += spost;
    mano(c, mx, my + (premuto ? 0 : 10 + Math.sin(t * 6) * 4), 0.9, premuto);
    var etichetta = g.etichetta || (window.TESTI && window.TESTI.gioco.gesti ? window.TESTI.gioco.gesti[gesto] : "");
    if (etichetta) {
      c.font = "900 34px 'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      var lx = Math.max(110, Math.min(vw - 110, mx + 20)), ly = my + 175;
      if (ly > ALTEZZA - 40) ly = p.y - 110;
      var w = c.measureText(etichetta).width + 36;
      c.fillStyle = "rgba(30,24,20,0.82)";
      c.beginPath();
      if (c.roundRect) c.roundRect(lx - w / 2, ly - 26, w, 52, 26); else c.rect(lx - w / 2, ly - 26, w, 52);
      c.fill();
      c.fillStyle = A.rgba(colore, 1);
      c.fillText(etichetta, lx, ly + 2);
    }
    c.restore();
  }

  /* ---------- tocchi ---------- */

  function coordinate(e) {
    var r = canvas.getBoundingClientRect();
    var px = (e.clientX - r.left) * dpr, py = (e.clientY - r.top) * dpr;
    var sx = px / scala, sy = py / scala;
    /* togli zoom e scossa per sapere dove si è toccato nel mondo */
    var z = fx.zoom, W = canvas.width, H = canvas.height;
    var fxp = fx.fuoco ? (fx.fuoco.x - camera.x) * scala : W / 2, fyp = fx.fuoco ? fx.fuoco.y * scala : H * 0.6;
    var mx = (px - fxp * (1 - z) - fx.sx * dpr) / (scala * z), my = (py - fyp * (1 - z) - fx.sy * dpr) / (scala * z);
    return { sx: sx, sy: sy, wx: mx + camera.x, wy: my };
  }

  function giu(e) {
    if (window.Pannello.aperto()) return;
    window.Suoni.sblocca();
    tocchi.giu = true;
    try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* niente */ }
    var c = coordinate(e);
    tocchi.t0 = performance.now(); tocchi.x0 = c.sx; tocchi.y0 = c.sy; tocchi.via = 0; tocchi.att = attivita;
    guida.ultimo = tempo; guida.toccato = true;
    if (window.Metriche && attivita && attivita.gesto) window.Metriche.gesto(attivita.gesto, attivita.nome || "");
    onda(c.sx, c.sy, { r: 70, vita: 0.45, colore: [255, 255, 255], spessore: 6 });
    /* le cose del paesaggio rispondono sempre al tocco (solo effetti: non cambiano l'attività) */
    if (scena && scena.tocca) scena.tocca(c.wx, c.wy);
    if (attivita && attivita.giu) attivita.giu(c.wx, c.wy, c.sx, c.sy);
  }
  function muovi(e) {
    if (!tocchi.giu) return;
    var c = coordinate(e);
    tocchi.via = Math.max(tocchi.via || 0, Math.hypot(c.sx - tocchi.x0, c.sy - tocchi.y0));
    if (attivita && attivita.muovi) attivita.muovi(c.wx, c.wy, c.sx, c.sy);
  }
  function su(e) {
    if (!tocchi.giu) return;
    tocchi.giu = false;
    guida.ultimo = tempo;
    var c = coordinate(e);
    /* per il collaudo: che gesto era? (tocco, tieni premuto, trascina) */
    var att = tocchi.att || attivita;
    if (window.Metriche && att && !att.gesto) {
      var lungo = performance.now() - tocchi.t0;
      window.Metriche.gesto(att.gesto || (tocchi.via > 40 ? "trascina" : lungo > 450 ? "tieni" : "tocca"), att.nome || "");
    }
    tocchi.att = null;
    if (attivita && attivita.su) attivita.su(c.wx, c.wy, c.sx, c.sy);
  }

  function onda(x, y, o) {
    o = o || {};
    fx.onde.push({ x: x, y: y, t: 0, vita: o.vita || 0.6, r: o.r || 120, r0: o.r0 || 6, colore: o.colore || [255, 240, 200], spessore: o.spessore || 10 });
  }

  window.Mondo = {
    SUOLO: 790,
    prepara: function () {
      canvas = document.getElementById("mondo");
      cw = ctx = canvas.getContext("2d");
      telaColore = document.getElementById("colore");
      cc = telaColore.getContext("2d");
      preparaContorno(cw);
      /* fogli su cui preparare una volta le cose pesanti (le chiome delle palme), con lo stesso contorno a inchiostro */
      cw.contornoAttivo = function () { return contorno; };
      cw.nuovoFoglio = function (w, h) {
        var f = document.createElement("canvas");
        f.width = w; f.height = h;
        preparaContorno(f.getContext("2d"));
        return f;
      };
      buio = document.createElement("canvas");
      bctx = buio.getContext("2d");
      carta = preparaCarta();
      ridimensiona();
      window.addEventListener("resize", ridimensiona);
      canvas.addEventListener("pointerdown", giu);
      canvas.addEventListener("pointermove", muovi);
      canvas.addEventListener("pointerup", su);
      canvas.addEventListener("pointercancel", su);
      /* si passa a un'altra app con il dito premuto: il dito non c'è più */
      document.addEventListener("visibilitychange", function () { if (document.hidden && tocchi.giu) su({ clientX: 0, clientY: 0 }); });
      window.requestAnimationFrame(ciclo);
    },
    caricaScena: function (s) { scena = s; ridimensiona(); },
    attivita: function (a) { attivita = a; },
    /* restituisce com'era prima, così chi ferma il mondo sopra un'altra pausa la può rimettere */
    pausa: function (si) { var prima = inPausa; inPausa = !!si; return prima; },
    camera: camera,
    vista: function () { return vw; },
    tempo: function () { return tempo; },
    /* porta l'ora del giorno a un valore (0 alba, 1 giorno, 2 tramonto, 3 notte) */
    ora: function (valore, durata) {
      if (!durata) { ora.valore = ora.a = ora.da = valore; ora.t = 1; return; }
      ora.da = ora.valore; ora.a = valore; ora.t = 0; ora.durata = durata;
    },
    oraAttuale: function () { return ora.t < 1 ? ora.a : ora.valore; },
    termica: function (si) { termica.attiva = !!si; },
    /* stile: "inchiostro" (bianco e nero su carta, colore solo dove conta) oppure "colori" */
    stile: function (nome) {
      inchiostro = nome !== "colori";
      A.inchiostro = inchiostro;
      document.body.classList.toggle("stile-inchiostro", inchiostro);
    },
    inchiostro: function () { return inchiostro; },
    emetti: emetti,
    quanteParticelle: function () { return particelle.length; },
    qualita: function () { return qualita; },
    tempi: function (avvia) { if (avvia) tempi = {}; return tempi; },
    /* per il collaudo: tocca il paesaggio in un punto del mondo, senza passare dall'attività */
    sonda: function (wx, wy) { if (scena && scena.tocca) scena.tocca(wx, wy); },

    /* --- effetti --- */
    scuoti: function (forza, durata) {
      if (calmo()) forza *= 0.25;
      if (forza < fx.scossaMax * (fx.scossa / (fx.scossaDurata || 0.3))) return;
      fx.scossaMax = forza; fx.scossa = fx.scossaDurata = durata || 0.3;
    },
    zoom: function (fattore, durata, fuoco) {
      fattore = Math.max(1, fattore); /* sotto 1 si vedrebbero i bordi del mondo */
      if (calmo()) fattore = 1 + (fattore - 1) * 0.3;
      fx.zoomA = fattore; fx.zoomT = durata || 0.4; fx.fuoco = fuoco || null;
    },
    rallenta: function (fattore, durata) { fx.lento = fattore; fx.lentoT = durata; },
    lampo: function (colore, forza) { fx.lampoCol = colore || [255, 255, 255]; fx.lampo = calmo() ? 0.25 : (forza || 0.8); },
    /* scritta grande nel mondo che salta fuori e sale */
    scritta: function (testo, x, y, o) {
      o = o || {};
      /* la stessa scritta nello stesso posto, o dello stesso tipo (chiave), prende il posto di quella di prima: non si ammucchiano */
      fx.scritte = fx.scritte.filter(function (s) { return o.chiave ? s.chiave !== o.chiave : !(s.testo === testo && Math.abs(s.x - x) < 200 && Math.abs(s.y - y) < 160); });
      /* se sotto c'è già una frase ancora fresca, la nuova va un gradino più su */
      var libera = function () { return !fx.scritte.some(function (s) { return s.testo.charAt(0) !== "+" && s.t < s.vita * 0.75 && Math.abs(s.x - x) < 300 && Math.abs(s.y - y) < 52; }); };
      if (!o.chiave && String(testo).charAt(0) !== "+") for (var giro = 0; giro < 4 && !libera(); giro++) y -= 56;
      fx.scritte.push({ testo: String(testo), chiave: o.chiave, x: x, y: y, t: 0, vita: o.vita || 1.3, dim: o.dim || 64, colore: o.colore || "#ffd27a",
        sale: o.sale === undefined ? 60 : o.sale, ruota: (Math.random() - 0.5) * 0.5 });
    },
    /* onda in coordinate del mondo */
    onda: function (wx, wy, o) { onda(wx - camera.x, wy, o); },
    coriandoli: function (x, y, n) {
      emetti("coriandolo", x, y, n || 60, { vy: -700, dispersione: 900, spazio: 40,
        colori: [[255, 210, 90], [255, 120, 140], [120, 210, 255], [150, 230, 140], [200, 160, 255]] });
    },
    /* sipario: si chiude (con titolo grande al buio) e si riapre. alBuio: cosa fare quando è chiuso */
    sipario: function (o) {
      o = o || {};
      return new Promise(function (r) {
        fx.sipario = { fase: "chiude", t: 0, durata: 0.6, pausa: o.pausa || 1.1, titolo: o.titolo, numero: o.numero,
          x: o.x, y: o.y, alBuio: o.alBuio, attendi: o.attendi, fatto: r };
      });
    },
    /* un tocco fatto altrove (un bottone): la mano si fa da parte */
    toccatoFuori: function () { guida.ultimo = tempo; guida.toccato = true; },
    /* fuochi d'artificio: n razzi, uno ogni o.ogni secondi */
    fuochi: function (n, o) {
      o = o || {};
      if (calmo()) n = Math.min(n, 2);
      for (var i = 0; i < n; i++) setTimeout(function () { lanciaRazzo(o); }, i * (o.ogni || 0.32) * 1000);
    },
    /* un lampo morbido di luce in un punto del mondo */
    bagliore: function (wx, wy, colore, grande) {
      if (calmo()) return;
      emetti("bagliore", wx, wy, 1, { spazio: 0, dispersione: 0, colori: [colore || [255, 236, 190]] });
      if (grande) particelle[particelle.length - 1].d *= grande;
    },
    /* luci che volano da un punto del mondo a un elemento della pagina (il contatore dei punti) */
    volaVerso: function (wx, wy, el, n, colore, arrivo) {
      var q = window.Mondo.aSchermo(wx, wy), k = dpr / scala;
      var r = el.getBoundingClientRect(), rc = canvas.getBoundingClientRect(), kk = vw / rc.width;
      if (!r.width) { if (arrivo) arrivo(); return; }
      var x1 = (r.left + r.width * 0.3 - rc.left) * kk, y1 = (r.top + r.height / 2 - rc.top) * kk;
      for (var i = 0; i < n; i++) {
        var x0 = q.x * k, y0 = q.y * k;
        volanti.push({ x0: x0, y0: y0, x1: x1, y1: y1, cx: x0 + (Math.random() - 0.5) * 500, cy: y0 - 150 - Math.random() * 250,
          t: -i * 0.06, durata: 0.75 + Math.random() * 0.2, col: colore || [255, 214, 90], arrivo: i === n - 1 ? arrivo : null });
      }
    },
    /* per il collaudo: dove indica la mano adesso (in pixel della pagina), o null */
    guidaOra: function () {
      var g = attivita && attivita.guida ? (typeof attivita.guida === "function" ? attivita.guida() : attivita.guida) : null;
      if (!g) return null;
      var q = puntoGuida(g), rc = canvas.getBoundingClientRect(), k = rc.width / vw;
      var qa = g.a ? puntoGuida(g.a.el || g.a.sx !== undefined ? g.a : { x: g.a.x, y: g.a.y }) : null;
      return q ? { x: rc.left + q.x * k, y: rc.top + q.y * k, gesto: g.gesto || "tocca", visibile: guida.alfa > 0.5,
        a: qa ? { x: rc.left + qa.x * k, y: rc.top + qa.y * k } : null } : null;
    },
    aSchermo: function (wx, wy) {
      var z = fx.zoom, W = canvas.width, H = canvas.height;
      var fxp = fx.fuoco ? (fx.fuoco.x - camera.x) * scala : W / 2, fyp = fx.fuoco ? fx.fuoco.y * scala : H * 0.6;
      return { x: (fxp * (1 - z) + fx.sx * dpr + (wx - camera.x) * scala * z) / dpr, y: (fyp * (1 - z) + fx.sy * dpr + wy * scala * z) / dpr };
    }
  };
})();
