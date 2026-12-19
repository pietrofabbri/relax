/*
 * La voce che legge il gioco.
 *
 * Per ogni frase cerca, in quest'ordine:
 *   1. una registrazione fatta da voi con registra.html (resta sul telefono, in IndexedDB);
 *   2. il file audio della voce del gioco scelta nelle impostazioni (voce/voci.json elenca le voci;
 *      voce/<cartella>/indice.json le frasi di ognuna; voce/<cartella>/<chiave>.m4a i file),
 *      generati prima con una voce neurale (strumenti/voci.py);
 *   3. per le frasi con un numero dentro («72 battiti al minuto»): i pezzi fissi e il numero, uno dopo l'altro;
 *   4. se manca qualcosa, la sintesi vocale del telefono, scegliendo la voce italiana migliore che c'è.
 *
 * Ogni frase si riconosce dalla sua «chiave»: l'hash FNV-1a del testo senza formattazione.
 * La stessa funzione è in strumenti/voce_testi.py, che prepara i file.
 *
 * Mentre la voce parla, musica ed effetti si abbassano (Suoni.abbassa).
 */
(function () {
  "use strict";

  /*
   * Aperto da una chiavetta (file://) il browser non lascia leggere i file con fetch:
   * l'indice si carica come script (voce/indice.js) e i file si suonano con <audio>.
   */
  var LOCALE = window.location.protocol === "file:";
  var NATIVA = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
  var indice = null, caricaIndice = null;
  var buffer = {};          // chiave → Promise di AudioBuffer
  var mie = {};             // chiavi registrate da voi → { inizio, fine, guadagno }
  var turno = 0;            // ogni nuova lettura ferma la precedente
  var fonti = [];           // i suoni che stanno parlando adesso
  var abbassato = false;
  var modelli = null;       // frasi con segnaposto, lette da TESTI

  /* ------------------------------------------------------------- chiave */

  function pulisci(t) { return String(t || "").replace(/\*/g, "").replace(/\s+/g, " ").trim(); }

  function chiave(t) {
    var b = new TextEncoder().encode(pulisci(t)), h = 0x811c9dc5;
    for (var i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
    return ("0000000" + h.toString(16)).slice(-8);
  }

  /* ------------------------------------------------------------- dove sono i file */

  /* un file .json, oppure da chiavetta lo stesso contenuto come script (che mette i dati in window[globale]) */
  function carica(percorso, globale, chiaveGlobale) {
    if (!LOCALE) return fetch(percorso).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return new Promise(function (ok) {
      var s = document.createElement("script");
      s.src = percorso.replace(/\.json$/, ".js");
      s.onload = function () { var g = window[globale]; ok(g ? (chiaveGlobale ? g[chiaveGlobale] : g) || null : null); };
      s.onerror = function () { ok(null); };
      document.head.appendChild(s);
    });
  }

  var elenco = null;
  function prendiElenco() {
    if (elenco) return elenco;
    elenco = carica("voce/voci.json", "RESPIRA_VOCI_ELENCO").then(function (e) { return e && e.voci ? e : { predefinita: null, voci: [] }; });
    return elenco;
  }

  /* la voce scelta nelle impostazioni, se c'è ancora; altrimenti la predefinita */
  function cartellaScelta(e) {
    var scelta = window.Salvataggio.impostazioni().voceGioco;
    return e.voci.some(function (v) { return v.cartella === scelta; }) ? scelta : e.predefinita;
  }

  function prendiIndice() {
    if (caricaIndice) return caricaIndice;
    caricaIndice = prendiElenco().then(function (e) {
      var c = cartellaScelta(e);
      return c ? carica("voce/" + c + "/indice.json", "RESPIRA_VOCI", c) : null;
    }).then(function (j) { indice = j && j.frasi ? j : { frasi: {} }; return indice; });
    return caricaIndice;
  }

  /* ------------------------------------------------------------- le vostre registrazioni (IndexedDB) */

  var DB = null;
  function apriDB() {
    if (DB) return DB;
    DB = new Promise(function (ok) {
      if (!window.indexedDB) { ok(null); return; }
      var r;
      try { r = indexedDB.open("respira-voci", 1); } catch (e) { ok(null); return; }
      r.onupgradeneeded = function () { r.result.createObjectStore("clip", { keyPath: "k" }); };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { ok(null); };
    });
    return DB;
  }
  function transazione(modo, fai) {
    return apriDB().then(function (db) {
      if (!db) return null;
      return new Promise(function (ok, no) {
        var t = db.transaction("clip", modo), s = t.objectStore("clip"), esito = fai(s);
        t.oncomplete = function () { ok(esito && esito.result !== undefined ? esito.result : null); };
        t.onerror = function () { no(t.error); };
      });
    });
  }
  function aggiornaMie() {
    return transazione("readonly", function (s) { return s.getAll(); }).then(function (tutte) {
      mie = {};
      (tutte || []).forEach(function (x) { mie[x.k] = { inizio: x.inizio || 0, fine: x.fine || 0, guadagno: x.guadagno || 1 }; delete buffer["mia:" + x.k]; });
      return mie;
    }).catch(function () { return mie; });
  }

  /* ------------------------------------------------------------- caricare un suono */

  function decodifica(dati) {
    var c = window.Suoni.contesto();
    if (!c) return Promise.reject(new Error("audio non disponibile"));
    return new Promise(function (ok, no) {
      /* Safari vecchi vogliono la forma con le funzioni */
      var p = c.decodeAudioData(dati, ok, no);
      if (p && p.then) p.then(ok, no);
    });
  }

  function suono(k) {
    var usaMie = window.Salvataggio.impostazioni().nostreVoci !== false;
    if (usaMie && mie[k]) {
      var km = "mia:" + k;
      if (!buffer[km]) {
        buffer[km] = transazione("readonly", function (s) { return s.get(k); })
          .then(function (x) { return x.blob.arrayBuffer(); }).then(decodifica)
          .catch(function (e) { delete buffer[km]; throw e; });
      }
      return buffer[km].then(function (b) { return { b: b, inizio: mie[k].inizio, fine: mie[k].fine, guadagno: mie[k].guadagno }; });
    }
    var f = indice && indice.frasi[k];
    if (!f) return null;
    var url = "voce/" + indice.cartella + "/" + k + indice.estensione, kv = indice.cartella + ":" + k;
    if (LOCALE) return Promise.resolve({ url: url });
    if (!buffer[kv]) {
      buffer[kv] = fetch(url)
        .then(function (r) { if (!r.ok) throw new Error("manca " + k); return r.arrayBuffer(); })
        .then(decodifica)
        .catch(function (e) { delete buffer[kv]; throw e; });
    }
    return buffer[kv].then(function (b) { return { b: b, inizio: 0, fine: 0, guadagno: 1 }; });
  }

  /* ------------------------------------------------------------- frasi con numeri */

  function leggiModelli() {
    if (modelli) return modelli;
    modelli = [];
    (function giro(o) {
      if (typeof o === "string") {
        var t = pulisci(o);
        if (/\{\w+\}/.test(t)) {
          var pezzi = t.split(/(\{\w+\})/).map(function (p) { return p.trim(); }).filter(Boolean);
          var rx = "^" + pezzi.map(function (p) {
            return /^\{\w+\}$/.test(p) ? "(.+?)" : p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          }).join("\\s*") + "$";
          modelli.push({ pezzi: pezzi, rx: new RegExp(rx) });
        }
      } else if (o && typeof o === "object") {
        for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) giro(o[k]);
      }
    })(window.TESTI);
    return modelli;
  }

  /* le chiavi da dire, in fila; null se manca qualcosa */
  function piano(testo) {
    var t = pulisci(testo), k = chiave(t);
    if (mie[k] || (indice && indice.frasi[k])) return [k];
    var M = leggiModelli();
    for (var i = 0; i < M.length; i++) {
      var m = t.match(M[i].rx);
      if (!m) continue;
      var out = [], j = 1, ok = true;
      M[i].pezzi.forEach(function (p) {
        /* un pezzo fatto solo di punteggiatura (il punto finale) non si dice */
        if (!/[A-Za-zÀ-ù0-9]/.test(p)) return;
        var testoPezzo = /^\{\w+\}$/.test(p) ? m[j++] : p;
        var kp = chiave(testoPezzo);
        if (mie[kp] || (indice && indice.frasi[kp])) out.push(kp); else ok = false;
      });
      if (ok) return out;
    }
    return null;
  }

  /* ------------------------------------------------------------- la voce del telefono, la migliore che c'è */

  function punteggio(v) {
    var n = (v.name || "") + " " + (v.voiceURI || ""), p = 0;
    if (!/^it/i.test(v.lang || "")) return -99;
    if (/it[-_]IT/i.test(v.lang)) p += 1;
    if (/natural|neural|online/i.test(n)) p += 6;      // Edge: «Microsoft Elsa Online (Natural)»
    if (/premium|enhanced|siri/i.test(n)) p += 5;       // iPhone: «Alice (Enhanced)», «Federica (Premium)»
    if (/google/i.test(n)) p += 3;                      // Chrome: «Google italiano»
    if (/compact|espeak|pico/i.test(n)) p -= 5;
    if (v.localService === false) p += 1;
    return p;
  }
  function vocePiuBella() {
    if (!NATIVA) return null;
    var voci = (window.speechSynthesis.getVoices() || []).slice().sort(function (a, b) { return punteggio(b) - punteggio(a); });
    return voci.length && punteggio(voci[0]) > -99 ? voci[0] : null;
  }
  if (NATIVA && window.speechSynthesis.addEventListener) {
    try { window.speechSynthesis.addEventListener("voiceschanged", vocePiuBella); } catch (e) { /* niente */ }
  }

  function parlaNativa(testo, mio) {
    return new Promise(function (fine) {
      if (!NATIVA || mio !== turno) { fine(); return; }
      try {
        var u = new window.SpeechSynthesisUtterance(pulisci(testo));
        u.lang = "it-IT";
        u.rate = 0.92;
        var v = vocePiuBella();
        if (v) u.voice = v;
        u.onend = u.onerror = function () { fine(); };
        window.speechSynthesis.speak(u);
      } catch (e) { fine(); }
    });
  }

  /* ------------------------------------------------------------- suonare in fila */

  /* da chiavetta: i file con <audio>, uno dopo l'altro (fuori dal mixer, ma la musica si abbassa lo stesso) */
  function suonaElementi(pezzi, mio) {
    return pezzi.reduce(function (pr, p) {
      return pr.then(function () {
        if (mio !== turno) return null;
        if (!p.url) return suonaInFila([p], mio);
        return new Promise(function (fine) {
          var a = new Audio(p.url);
          var finto = { stop: function () { a.pause(); fine(); }, onended: null };
          fonti.push(finto);
          a.onended = a.onerror = function () { fine(); };
          var r = a.play();
          if (r && r.catch) r.catch(function () { fine(); });
        });
      });
    }, Promise.resolve());
  }

  function suonaInFila(pezzi, mio) {
    var c = window.Suoni.contesto(), uscita = window.Suoni.uscita("voce");
    if (pezzi.some(function (p) { return p.url; })) return suonaElementi(pezzi, mio);
    return new Promise(function (fine) {
      if (!c || mio !== turno) { fine(); return; }
      var t = c.currentTime + 0.05, ultimo = null;
      pezzi.forEach(function (p, i) {
        var s = c.createBufferSource(), g = c.createGain();
        var durata = (p.fine || p.b.duration) - (p.inizio || 0);
        s.buffer = p.b; g.gain.value = p.guadagno || 1;
        s.connect(g); g.connect(uscita);
        s.start(t, p.inizio || 0, Math.max(0.05, durata));
        fonti.push(s);
        t += durata + (i < pezzi.length - 1 ? 0.06 : 0);
        ultimo = s;
      });
      if (!ultimo) { fine(); return; }
      ultimo.onended = function () { fine(); };
      /* se il telefono blocca il suono, non si resta appesi */
      setTimeout(fine, (t - c.currentTime) * 1000 + 1500);
    });
  }

  function abbassa(si) {
    if (si === abbassato || !window.Suoni.abbassa) return;
    abbassato = si;
    window.Suoni.abbassa(si);
  }

  /*
   * Legge un testo o una lista di testi, uno dopo l'altro.
   * Restituisce una Promise che si risolve alla fine, o quando un'altra lettura la interrompe.
   */
  var ultima = Promise.resolve();
  function leggi(testi) {
    ultima = leggiOra(testi);
    return ultima;
  }
  /* dopo la frase che sta parlando (per esempio la domanda dopo il racconto del capitolo); un tocco la annulla */
  function accoda(testi) {
    var mio = turno;
    ultima = ultima.then(function () { return mio === turno ? leggiOra(testi) : null; });
    return ultima;
  }
  function leggiOra(testi) {
    var lista = (Array.isArray(testi) ? testi : [testi]).map(pulisci).filter(function (t) { return /[A-Za-zÀ-ù0-9]/.test(t); });
    zitto();
    var mio = turno;
    if (!lista.length) return Promise.resolve();
    window.Suoni.sblocca();
    abbassa(true);
    return prendiIndice().then(function () {
      return lista.reduce(function (pr, testo, i) {
        return pr.then(function () {
          if (mio !== turno) return null;
          var pausa = i > 0 ? new Promise(function (ok) { setTimeout(ok, 280); }) : Promise.resolve();
          var p = piano(testo);
          if (!p) return pausa.then(function () { return parlaNativa(testo, mio); });
          return Promise.all(p.map(suono)).then(function (pezzi) {
            return pausa.then(function () { return suonaInFila(pezzi, mio); });
          }, function () {
            return pausa.then(function () { return parlaNativa(testo, mio); });
          });
        });
      }, Promise.resolve());
    }).then(function () { if (mio === turno) abbassa(false); });
  }

  function zitto() {
    turno++;
    fonti.forEach(function (s) { try { s.onended = null; s.stop(); } catch (e) { /* già finito */ } });
    fonti = [];
    if (NATIVA) { try { window.speechSynthesis.cancel(); } catch (e) { /* niente */ } }
    abbassa(false);
  }

  /* da qualche secondo dopo l'avvio: l'indice e le vostre registrazioni pronte prima della prima frase */
  setTimeout(function () { prendiIndice(); aggiornaMie(); }, 1500);

  window.Voce = {
    /* c'è sempre almeno una strada: file, registrazioni o voce del telefono */
    disponibile: true,
    chiave: chiave,
    pulisci: pulisci,
    leggi: leggi,
    zitto: zitto,
    /* legge solo se la lettura ad alta voce è accesa nelle impostazioni */
    seAttiva: function (testi, o) {
      if (!window.Salvataggio.impostazioni().voce) return Promise.resolve();
      return o && o.dopo ? accoda(testi) : leggi(testi);
    },
    parlando: function () { return fonti.length > 0 || (NATIVA && window.speechSynthesis.speaking); },
    /* che cosa userebbe per questa frase: "mia", "gioco", "pezzi", "telefono" (per le prove e per registra.html) */
    fonte: function (testo) {
      return prendiIndice().then(function () {
        var k = chiave(testo), p = piano(testo);
        if (!p) return "telefono";
        if (p.length > 1) return "pezzi";
        return mie[k] && window.Salvataggio.impostazioni().nostreVoci !== false ? "mia" : "gioco";
      });
    },
    vocePiuBella: function () { var v = vocePiuBella(); return v ? v.name : null; },
    /* le voci del gioco tra cui scegliere: { predefinita, voci: [{ cartella, nome, descrizione, prova }] } */
    elenco: prendiElenco,
    /* la voce in uso adesso (cartella) */
    inUso: function () { return prendiElenco().then(cartellaScelta); },
    /* dopo aver cambiato voce nelle impostazioni: si ricarica l'indice della voce nuova */
    cambia: function () { zitto(); caricaIndice = null; indice = null; return prendiIndice(); },
    /* le vostre registrazioni, usate da registra.html */
    registrazioni: {
      tutte: function () { return transazione("readonly", function (s) { return s.getAll(); }).then(function (x) { return x || []; }); },
      salva: function (rec) { return transazione("readwrite", function (s) { return s.put(rec); }).then(aggiornaMie); },
      cancella: function (k) { return transazione("readwrite", function (s) { return s.delete(k); }).then(aggiornaMie); },
      aggiorna: aggiornaMie
    }
  };
})();
