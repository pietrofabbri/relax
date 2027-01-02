/*
 * Spettacolo: punti, serie (combo), stelle di fine tappa, "Indovina!" e sipario.
 * Serve a tutti i livelli: ogni gesto riuscito deve fare festa, ogni scoperta deve avere un premio.
 *
 *   S.premio(10, x, y)          punti con scritta che salta fuori nel mondo
 *   S.serie() / S.rompi()       la serie cresce a ogni colpo riuscito; i punti si moltiplicano
 *   S.tappa("corsa", 300)       comincia a contare i punti della tappa (300 = punteggio pieno)
 *   S.stelle()                  fine tappa: da 1 a 3 stelle, con fanfara (Promise)
 *   S.indovina(domanda, opz, i) prima dell'esperimento si scommette su cosa succederà (Promise<bool>)
 *   S.sipario(n, titolo, fai)   cambio di scena con il numero e il nome della tappa (Promise)
 */
(function () {
  "use strict";

  var M = window.Mondo;
  var stato = { totale: 0, serie: 0, tappa: null, max: 1, presi: 0, stelleTot: 0, stelleMax: 0, errori: 0, scoperte: {} };
  var archivio = null;   /* i progressi del livello: ci si salvano anche gli obiettivi raggiunti */
  var hud, numero, salva = function () {};

  /*
   * Le stelle di un capitolo valgono una volta sola: se lo si rigioca resta il risultato migliore.
   * vecchie: le stelle prese prima che si tenesse il conto per capitolo.
   */
  function contaStelle(n) {
    if (!archivio || !stato.tappa) { stato.stelleTot += n; stato.stelleMax += 3; return; }
    if (!archivio.stelleCapitoli) { archivio.stelleCapitoli = {}; archivio.vecchie = [stato.stelleTot, stato.stelleMax]; }
    var per = archivio.stelleCapitoli, prima = per[stato.tappa], v = archivio.vecchie || [0, 0], quanti = archivio.obiettivi || {};
    /* un capitolo già finito prima del conto: le sue stelle sono già tra le vecchie */
    if (prima === undefined && v[1] && quanti[stato.tappa]) { v[0] -= Math.round(v[0] * 3 / v[1]); v[1] -= 3; }
    per[stato.tappa] = Math.max(prima || 0, n);
    archivio.vecchie = v;
    stato.stelleTot = v[0]; stato.stelleMax = v[1];
    Object.keys(per).forEach(function (k) { stato.stelleTot += per[k]; stato.stelleMax += 3; });
  }

  function aggiornaHud(salta) {
    numero.textContent = stato.totale;
    if (salta) {
      hud.classList.remove("salta");
      void hud.offsetWidth;
      hud.classList.add("salta");
    }
  }

  window.Spettacolo = {
    prepara: function (salvataggio) {
      hud = document.getElementById("punti");
      numero = document.getElementById("punti-numero");
      archivio = salvataggio || null;
      if (salvataggio) {
        stato.totale = salvataggio.punti || 0;
        stato.stelleTot = salvataggio.stelle || 0;
        stato.stelleMax = salvataggio.stelleMax || 0;
        salva = function () {
          salvataggio.punti = stato.totale;
          salvataggio.stelle = stato.stelleTot;
          salvataggio.stelleMax = stato.stelleMax;
          window.Salvataggio.salvaProgressi();
        };
      }
      aggiornaHud(false);
    },

    mostra: function () { hud.classList.remove("nascosto"); },

    /* punti con festa. testo facoltativo ("PERFETTO!"), altrimenti "+n" */
    premio: function (n, x, y, testo, o) {
      o = o || {};
      var molt = o.serie ? Math.max(1, stato.serie) : 1;
      var tot = n * molt;
      stato.totale += tot;
      stato.presi += tot;
      if (x !== undefined) {
        M.scritta(testo || ("+" + tot), x, y, { chiave: o.chiave, dim: o.dim || (testo ? 80 : 54), colore: o.colore || "#ffd27a" });
        if (testo && tot) M.scritta("+" + tot, x + 10, y + 70, { chiave: o.chiave && o.chiave + "+", dim: 40, colore: "#ffffff", vita: 1.1 });
        M.emetti("stella", x, y + 20, o.scintille || 12, { dispersione: 380 });
        if (tot >= 40) M.bagliore(x, y, null, Math.min(2, tot / 60));
      }
      window.Suoni.ding(o.nota !== undefined ? o.nota : stato.serie);
      salva();
      /* le luci volano nel contatore: il numero sale quando arrivano */
      if (x !== undefined && tot > 0 && !hud.classList.contains("nascosto")) {
        var c = o.colore && o.colore.charAt(0) === "#" ? [parseInt(o.colore.substr(1, 2), 16), parseInt(o.colore.substr(3, 2), 16), parseInt(o.colore.substr(5, 2), 16)] : null;
        M.volaVerso(x, y, hud, Math.min(7, 2 + Math.floor(tot / 15)), c, function () { aggiornaHud(true); window.Suoni.stella(0); });
      } else aggiornaHud(true);
      return tot;
    },

    serie: function () { stato.serie++; return stato.serie; },
    rompi: function () { stato.serie = 0; stato.errori++; },
    /* errore senza serie da rompere (risposta sbagliata, sconfitta) */
    errore: function () {
      stato.errori++;
      /* una piccola vibrazione (solo Android, se attiva nelle impostazioni) */
      if (navigator.vibrate && window.Salvataggio.impostazioni().vibrazione) { try { navigator.vibrate([40, 60, 40]); } catch (e) { /* niente */ } }
    },
    /* una cosa del paesaggio scoperta in questa tappa */
    scoperta: function (k) { stato.scoperte[k] = true; },
    valoreSerie: function () { return stato.serie; },

    tappa: function (nome, max) { stato.tappa = nome; stato.max = max || 1; stato.presi = 0; stato.serie = 0; stato.errori = 0; stato.scoperte = {}; },

    /* i tre obiettivi di ogni capitolo: finirlo, senza errori, scoprendo almeno 3 cose del paesaggio */
    obiettivi: function () {
      var o = [true, stato.errori === 0, Object.keys(stato.scoperte).length >= 3];
      if (archivio && stato.tappa) {
        archivio.obiettivi = archivio.obiettivi || {};
        var prima = archivio.obiettivi[stato.tappa] || [false, false, false];
        archivio.obiettivi[stato.tappa] = o.map(function (v, i) { return v || prima[i]; });
        window.Salvataggio.salvaProgressi();
      }
      return o;
    },

    /* fine tappa: stelle che arrivano una alla volta */
    stelle: function () {
      var r = stato.presi / stato.max;
      var n = r >= 0.8 ? 3 : r >= 0.45 ? 2 : 1;
      contaStelle(n);
      salva();
      var box = document.getElementById("stelle");
      var figli = box.querySelectorAll(".stella");
      var ob = this.obiettivi(), T = window.TESTI.gioco;
      var riga = box.querySelector(".obiettivi") || box.appendChild(document.createElement("div"));
      riga.className = "obiettivi";
      riga.innerHTML = [T.obFatto, T.obSenzaErrori, T.obScoperte].map(function (t, i) {
        return '<span class="' + (ob[i] ? "si" : "no") + '">' + (ob[i] ? "✓ " : "○ ") + t + "</span>";
      }).join("");
      figli.forEach(function (s) { s.classList.remove("piena", "accesa"); });
      box.classList.remove("nascosto");
      box.classList.add("visibile");
      return new Promise(function (fatto) {
        var i = 0;
        function prossima() {
          if (i < 3) {
            figli[i].classList.add("accesa");
            if (i < n) {
              figli[i].classList.add("piena"); window.Suoni.stella(i); M.scuoti(6, 0.15);
              /* ogni stella che si accende fa una piccola esplosione di luce */
              var r = figli[i].getBoundingClientRect(), k = M.vista() / window.innerWidth;
              M.bagliore(M.camera.x + (r.left + r.width / 2) * k, (r.top + r.height / 2) * (1000 / window.innerHeight), [255, 220, 120], 1.2);
            }
            i++;
            setTimeout(prossima, 260);
          } else {
            window.Suoni.fanfara(n);
            if (n === 3) M.coriandoli(M.camera.x + M.vista() / 2, 300, 70);
            /* i fuochi d'artificio: tanti quante le stelle (con tre stelle, una vera festa) */
            M.fuochi(n === 3 ? 6 : n, {});
            /* si va avanti con un tocco, quando si vuole */
            setTimeout(function () {
              var avanti = box.querySelector(".tocca-avanti") || box.appendChild(document.createElement("div"));
              avanti.className = "tocca-avanti";
              avanti.textContent = window.TESTI.gioco.tocchi;
              box.classList.add("aspetta");
              function chiudi(e) {
                if (e) e.stopPropagation();
                box.removeEventListener("pointerdown", chiudi);
                box.classList.remove("visibile", "aspetta");
                window.Suoni.pop();
                setTimeout(function () { box.classList.add("nascosto"); fatto(n); }, 300);
              }
              box.addEventListener("pointerdown", chiudi);
            }, 700);
          }
        }
        setTimeout(prossima, 250);
      });
    },

    riepilogo: function () { return { punti: stato.totale, stelle: stato.stelleTot, max: stato.stelleMax }; },

    /* "Indovina!": prima dell'esperimento si sceglie cosa succederà. opzioni: [{ icona, testo }] */
    indovina: function (domanda, opzioni, giusta) {
      var box = document.getElementById("indovina");
      var titolo = box.querySelector(".domanda");
      var scelte = box.querySelector(".scelte");
      titolo.textContent = domanda;
      scelte.innerHTML = "";
      box.classList.remove("nascosto");
      /* la domanda e le due risposte, se la lettura ad alta voce è accesa */
      window.Voce.seAttiva([domanda].concat(opzioni.map(function (op) { return op.testo; })));
      return new Promise(function (fatto) {
        opzioni.forEach(function (op, i) {
          var b = document.createElement("button");
          b.className = "scelta";
          b.innerHTML = '<span class="icona"></span><span class="testo"></span>';
          b.querySelector(".icona").textContent = op.icona;
          b.querySelector(".testo").textContent = op.testo;
          b.addEventListener("click", function (e) {
            e.stopPropagation();
            window.Suoni.sblocca();
            window.Voce.zitto();
            var giusto = i === giusta;
            scelte.querySelectorAll(".scelta").forEach(function (x, k) {
              x.disabled = true;
              if (k === giusta) x.classList.add("giusta");
            });
            if (!giusto) b.classList.add("sbagliata");
            if (giusto) {
              window.Suoni.fanfara(2);
              window.Spettacolo.premio(50, undefined, undefined);
            } else {
              window.Suoni.ops();
            }
            setTimeout(function () { box.classList.add("nascosto"); fatto(giusto); }, giusto ? 900 : 1300);
          });
          scelte.appendChild(b);
        });
      });
    },

    /* cambio di scena: il cerchio si chiude, compare la tappa, si riapre */
    sipario: function (numero, titolo, alBuio, x, y, attendi) {
      window.Suoni.whoosh();
      return M.sipario({ numero: numero ? String(numero) : "", titolo: titolo, alBuio: alBuio, x: x, y: y, pausa: 0.4, attendi: attendi });
    },

    /* inventario: gli oggetti di Hayy in alto, con un salto quando arrivano */
    oggetto: function (nome, si) {
      var el = document.querySelector('#inventario [data-oggetto="' + nome + '"]');
      if (!el) return;
      var prima = el.classList.contains("preso");
      el.classList.toggle("preso", !!si);
      if (si && !prima) {
        el.classList.remove("arriva");
        void el.offsetWidth;
        el.classList.add("arriva");
      }
    },
    mostraInventario: function () { document.getElementById("inventario").classList.remove("nascosto"); }
  };
})();
