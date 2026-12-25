/*
 * Parti comuni ai livelli in cui si respira (2 e 3): il gioco del respiro con il dito o con il microfono,
 * la richiesta e la prova del microfono, le prove a piattaforme con il loro riepilogo.
 *
 *   var C = Comune.crea({ eroe, mondo, testi, avventure, progressi(), scena(), attivita(def) })
 *   C.respira(opz), C.preparaSoffio(), C.prova(nome, oro, dopo, cuoriInPiu)
 *
 * testi: TESTI.livelloN; le frasi del respiro che un livello non riscrive sono quelle del livello 2.
 */
(function () {
  "use strict";

  var M = window.Mondo, Did = window.Didascalia, P = window.Pannello, Q = window.Quaderno, S = window.Spettacolo;
  var SUOLO = 790;
  function limita(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function Mt(n) { if (window.Metriche) window.Metriche.azione(n); }

  window.Comune = { crea: function (cose) {
  var eroe = cose.eroe, mondo = cose.mondo, progressi = cose.progressi, attivita = cose.attivita, T = cose.testi;
  var D = Object.assign({}, window.TESTI.livello2.d, T.d), OB = Object.assign({}, window.TESTI.livello2.obiettivi, T.obiettivi);

  /* ================= IL RESPIRO ================= */

  /*
   * Tieni premuto = inspira (l'aria entra), lascia = espira (l'aria esce).
   * I primi respiri misurano il ritmo di chi gioca; poi il cerchio guida un ritmo un po' più lento,
   * con l'aria che esce più piano di come entra. Mai trattenere a lungo: dopo 5 secondi il gioco dice di lasciare.
   * o: { respiri, calibra, obiettivo, durante(dt, fase, frazione), respiro(qualita, dentro, fuori) -> true per finire,
   *      continua: finisce solo quando respiro() dice true, fatti(): quanti respiri mostrare nel conto }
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
    var meta = o.meta || progressi().ritmo || { dentro: 2.4, fuori: 3.6 };
    var calibra = o.meta ? 0 : o.calibra === undefined ? (progressi().ritmo ? 0 : 2) : o.calibra;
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
        M.onda(eroe.x, SUOLO - 160, { r: 160, colore: [170, 225, 255], vita: 0.9 });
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
              if (st.forte > 0.5 && !st.avvisoForte) { st.avvisoForte = true; M.scritta(D.piuPiano, eroe.x, SUOLO - 420, { dim: 50, colore: "#ffe08a", vita: 1.4 }); }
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
          M.scritta(D.lascia, eroe.x, SUOLO - 420, { dim: 52, colore: "#ffe08a", vita: 1.8 });
          st.dentro = 5; st.fase = "fuori"; st.t = 0; st.forzato = true;
        }
        if (st.fase === "fuori" && st.t > meta.fuori + 2.5) valuta(this);
        if (st.fase === "pronto") { st.fermo += dt; if (st.fermo > 7) { st.fermo = 0; M.scritta(D.tocca, M.camera.x + M.vista() / 2, 520, { dim: 54, colore: "#fff", vita: 1.4 }); } }
        else st.fermo = 0;
        if (o.durante) o.durante(dt, st.fase, st.fase === "dentro" ? st.t / meta.dentro : st.fase === "fuori" ? st.t / meta.fuori : 0);
        /* polmoni e cuore di Ulisse seguono il respiro */
        eroe.respiro = st.fase === "dentro" ? 3 : 1.2;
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
        ctx.fillText(Math.min(o.fatti ? o.fatti() : st.n, o.respiri) + " / " + o.respiri, cx, cy - max - 44);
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
          if (!o.meta) progressi().ritmo = meta;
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
    var def = cose.avventure[nome], TA = window.TESTI.avventura;
    def.nome = nome;
    if (cuoriInPiu) { def = Object.assign({}, def); def.cuori0 = (def.cuori0 || 3) + cuoriInPiu; }
    /* chi riprova torna a com'era prima del primo tentativo: ora del giorno e oggetti */
    var prima = comeEra || { ora: M.oraAttuale(), equip: eroe.equip, bordo: eroe.aBordo };
    Did.obiettivo(null);
    return S.sipario(null, TA.nomi[nome], function () {
      window.EroeAvventura = eroe;
      eroe.equip = { bastone: true };
      M.caricaScena(window.Avventura.scena(def));
      if (def.ora !== undefined) M.ora(def.ora);
      eroe.x = def.inizio; eroe.inCorsa = true; eroe.aBordo = false;
      M.camera.segui = eroe;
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
        M.caricaScena(cose.scena());
        M.ora(prima.ora);
        eroe.inCorsa = false; eroe.y = SUOLO; eroe.salto = 0; eroe.posa = "fermo"; eroe.verso = 1;
        eroe.equip = prima.equip || {};
        if (dopo) dopo();
        M.camera.segui = eroe;
        M.camera.x = Math.max(0, eroe.x - M.vista() * 0.38);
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

  return { respira: respira, preparaSoffio: preparaSoffio, prova: prova };
  } };
})();
