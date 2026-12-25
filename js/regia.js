/*
 * Regia: gli attrezzi con cui si scrive una tappa (camminare, aspettare, dare un compito, far scegliere una carta,
 * respirare, dare una pagina del quaderno). Nati con il livello 4, valgono per ogni livello con le tappe in fila.
 *
 *   var R = Regia.crea({ testi, eroe, avventure, scena(), progressi(), mondo(), respiro, soffio() })
 *
 * mondo(): l'oggetto con lo stato della scena; la regia usa noTocchi, scoperte, salti e anelli.
 */
(function () {
  "use strict";

  var M = window.Mondo, Did = window.Didascalia, Q = window.Quaderno, S = window.Spettacolo;
  var SUOLO = 790, FONT = "'Trebuchet MS', 'Arial Rounded MT Bold', sans-serif";

  function limita(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function riquadro(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
  function scrivi(ctx, t, x, y, dim, colore, largo) {
    ctx.font = "900 " + dim + "px " + FONT;
    /* con "largo" il testo si stringe finché ci sta */
    if (largo) { var w = ctx.measureText(t).width; if (w > largo) ctx.font = "900 " + (dim = Math.floor(dim * largo / w)) + "px " + FONT; }
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(5, dim * 0.16); ctx.strokeStyle = "rgba(29,24,21,0.9)";
    ctx.strokeText(t, x, y); ctx.fillStyle = colore || "#fff"; ctx.fillText(t, x, y);
  }

  window.Regia = {
    limita: limita, riquadro: riquadro, scrivi: scrivi, FONT: FONT,
    attendi: function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); },
    serie: function (lista, fa) { return lista.reduce(function (pr, x, i) { return pr.then(function () { return fa(x, i); }); }, Promise.resolve()); },
    /* frazione dello schermo → coordinata del mondo: le cose stanno nella vista anche col telefono dritto */
    sx: function (f) { return M.camera.x + M.vista() * f; },
    azione: function (n) { if (window.Metriche) window.Metriche.azione(n); },

    crea: function (o) {
      var T = o.testi, D = T.d, eroe = o.eroe, mondo = o.mondo, R = {};

      R.pagina = function (chiave) {
        var pg = T.pagine[chiave], sp = T.spiegazioni[chiave];
        return (sp ? window.Storia.spiega(sp) : Promise.resolve()).then(function () {
          return Q.aggiungi({ id: chiave, titolo: pg.titolo, testo: pg.testo, roadmap: pg.roadmap, icona: pg.icona, oro: pg.oro });
        });
      };
      R.parola = function (nome) { return window.Storia.spiega({ titolo: "", schede: [{ parola: nome }] }); };

      R.attivita = function (def) {
        return new Promise(function (r) {
          def.fine = function (v) { if (def.finita) return; def.finita = true; M.attivita(null); r(v); };
          if (!def.nome) def.nome = o.progressi().tappa || "";
          M.attivita(def);
        });
      };
      /* def.aspetta: secondi senza progressi prima che la mano mostri che cosa fare (nei giochi in cui si ragiona) */
      R.gioco = function (obiettivo, def) {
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
        mondo().noTocchi = true;
        return R.attivita(def).then(function (v) { mondo().noTocchi = false; Did.obiettivo(null); return v; });
      };

      R.vai = function (ent, x, vel) { return new Promise(function (r) { ent.dest = x; ent.vel = vel || 260; ent.arrivo = r; }); };
      /* un passo del cammino; da chiamare a ogni fotogramma. Vero se si sta muovendo */
      R.muovi = function (ent, dt) {
        if (ent.dest === undefined) return false;
        var diff = ent.dest - ent.x;
        if (Math.abs(diff) > 3) {
          ent.x += Math.sign(diff) * Math.min(Math.abs(diff), ent.vel * dt);
          ent.verso = Math.sign(diff); ent.passo += dt * (ent.vel > 400 ? 13 : 9);
          return true;
        }
        ent.x = ent.dest; ent.dest = undefined;
        if (ent.arrivo) { var a = ent.arrivo; ent.arrivo = null; a(); }
        return false;
      };

      /* il paesaggio risponde al tocco: la prima volta dà qualche punto */
      R.scopri = function (k, x, y) {
        S.scoperta(k.replace(/[0-9]+$/, ""));
        if (window.Metriche) window.Metriche.toccato(k);
        if (mondo().scoperte[k]) return;
        mondo().scoperte[k] = true;
        S.premio(15, x, y - 120, null, { colore: "#ffe27a", scintille: 16, dim: 48 });
      };
      R.festa = function (n, testo) {
        window.Suoni.fanfara(2);
        M.coriandoli(eroe.x, SUOLO - 420, 50);
        S.premio(n, eroe.x, SUOLO - 440, testo, { colore: "#9cf0b6", dim: 70 });
        return window.Regia.attendi(1100);
      };

      /* carte da scegliere. opzioni: [{ icona, testo }]; frasi: una sotto l'altra. Restituisce il numero scelto */
      R.scegli = function (titolo, opzioni, frasi, nota) {
        var box = document.getElementById("carte-emozione");
        if (!box) { box = document.createElement("div"); box.id = "carte-emozione"; box.setAttribute("role", "dialog"); document.body.appendChild(box); }
        box.className = frasi ? "frasi" : "";
        box.innerHTML = '<p class="ce-domanda"></p>' + (nota ? '<p class="ce-nota"></p>' : "") + '<div class="ce-carte"></div>';
        box.querySelector(".ce-domanda").textContent = titolo;
        if (nota) box.querySelector(".ce-nota").textContent = nota;
        window.Voce.seAttiva([titolo].concat(opzioni.map(function (q) { return q.testo; })));
        return new Promise(function (fatto) {
          opzioni.forEach(function (q, i) {
            var b = document.createElement("button");
            b.className = "ce-carta";
            b.innerHTML = (q.icona ? '<span class="ce-icona"></span>' : "") + '<span class="ce-nome"></span>';
            if (q.icona) b.querySelector(".ce-icona").textContent = q.icona;
            b.querySelector(".ce-nome").textContent = q.testo;
            b.addEventListener("click", function (e) {
              e.stopPropagation();
              if (box.classList.contains("scelta")) return;
              box.classList.add("scelta"); b.classList.add("presa");
              window.Suoni.sblocca(); window.Suoni.pop(); window.Voce.zitto();
              window.Regia.azione("sceglie-carta");
              setTimeout(function () { box.classList.add("nascosto"); fatto(i); }, 420);
            });
            box.querySelector(".ce-carte").appendChild(b);
          });
        });
      };

      var comune = window.Comune.crea({ eroe: eroe, mondo: o.respiro, testi: T, avventure: o.avventure, attivita: R.attivita, progressi: o.progressi, scena: o.scena });
      R.prova = comune.prova;
      R.preparaSoffio = function () { return o.soffio() ? comune.preparaSoffio() : Promise.resolve(false); };

      /*
       * n respiri buoni. q: { obiettivo, durante, buono(qualità, quanti), veloce() }
       * Un respiro veloce non conta; ma ogni tre si va avanti lo stesso, così nessuno resta bloccato.
       */
      R.respiri = function (n, q) {
        var buoni = 0, veloci = 0;
        return comune.respira({
          respiri: n, continua: true, obiettivo: q.obiettivo, durante: q.durante, fatti: function () { return buoni; },
          respiro: function (come) {
            var x = eroe.x, y = SUOLO - 430, contato = true;
            if (come === "misura") { S.premio(10, x, y, null, { dim: 40 }); return false; }
            if (come === "veloce") {
              S.rompi(); M.scritta(D.veloce, x, y, { dim: 50, colore: "#ffb0a0", vita: 1.4 });
              if (q.veloce) q.veloce();
              contato = ++veloci % 3 === 0;
            } else {
              S.serie();
              S.premio(come === "lento" ? 40 : 25, x, y, come === "lento" ? D.lento : D.bene, { serie: true, colore: come === "lento" ? "#7ff0b0" : "#ffd27a", dim: 62 });
              M.onda(x, SUOLO - 150, { r: 260, colore: [180, 255, 210], vita: 0.8 });
            }
            if (contato) { buoni++; eroe.cuoreMeta = Math.max(74, eroe.cuoreMeta - 7); if (q.buono) q.buono(come, buoni); }
            return buoni >= n;
          }
        });
      };
      return R;
    }
  };
})();
