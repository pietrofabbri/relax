/*
 * Altri sensori del telefono, tutti facoltativi (il dito resta sempre un'alternativa):
 *
 *  Inclinazione  inclinare il telefono a destra o a sinistra (nella tempesta, per tenere dritta la nave).
 *                Su iPhone serve un permesso, chiesto con un tocco.
 *  PolsoCamera   il dito sulla fotocamera posteriore (con la torcia, dove il browser la permette):
 *                a ogni battito il dito diventa un po' più scuro, e si contano i battiti.
 *                NON è uno strumento medico. Le immagini non vengono salvate né inviate:
 *                si legge solo quanto è rossa la zona al centro, poi si butta via.
 */
(function () {
  "use strict";

  /* ---------- inclinazione ---------- */
  var incl = { attiva: false, valore: 0 };
  function suOrientamento(e) {
    var angolo = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    /* in orizzontale l'inclinazione destra-sinistra è l'asse beta (segno secondo il verso del telefono) */
    var v = angolo === 90 ? e.beta : angolo === -90 || angolo === 270 ? -e.beta : e.gamma;
    if (typeof v === "number") { incl.valore = v; incl.attiva = true; }
  }

  window.Inclinazione = {
    /* da chiamare dentro un tocco (su iPhone il permesso lo richiede) */
    accendi: function () {
      try {
        if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") {
          /* su iPhone serve il sì; altri browser hanno la stessa funzione ma mandano gli eventi comunque */
          var ascolta = function () { window.addEventListener("deviceorientation", suOrientamento); };
          DeviceOrientationEvent.requestPermission().then(ascolta, ascolta);
        } else if (window.DeviceOrientationEvent) {
          window.addEventListener("deviceorientation", suOrientamento);
        }
      } catch (e) { /* niente */ }
    },
    spegni: function () { window.removeEventListener("deviceorientation", suOrientamento); incl.attiva = false; },
    attiva: function () { return incl.attiva; },
    /* gradi: positivo = telefono inclinato verso destra */
    gradi: function () { return incl.valore; }
  };

  /* ---------- polso con la fotocamera ---------- */
  var pc = { flusso: null, video: null, tela: null, g: null, campioni: [], timer: null, torcia: false };

  function leggiRosso() {
    if (!pc.video || pc.video.readyState < 2) return;
    pc.g.drawImage(pc.video, pc.video.videoWidth / 2 - 40, pc.video.videoHeight / 2 - 40, 80, 80, 0, 0, 20, 20);
    var d = pc.g.getImageData(0, 0, 20, 20).data, r = 0, gg = 0;
    for (var i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; }
    var n = d.length / 4;
    pc.campioni.push([performance.now(), r / n, gg / n]);
    if (pc.campioni.length > 900) pc.campioni.shift();
  }

  window.PolsoCamera = {
    disponibile: function () {
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && (window.isSecureContext || location.protocol === "file:");
    },
    accendi: function () {
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: 320, height: 240 }, audio: false }).then(function (flusso) {
        pc.flusso = flusso;
        pc.video = document.createElement("video");
        pc.video.muted = true; pc.video.playsInline = true; pc.video.setAttribute("playsinline", "");
        pc.video.srcObject = flusso;
        pc.tela = document.createElement("canvas"); pc.tela.width = pc.tela.height = 20;
        pc.g = pc.tela.getContext("2d", { willReadFrequently: true });
        pc.campioni = [];
        /* la torcia aiuta molto; dal browser si accende solo su alcuni telefoni Android */
        var traccia = flusso.getVideoTracks()[0];
        try {
          var cap = traccia.getCapabilities ? traccia.getCapabilities() : {};
          if (cap.torch) traccia.applyConstraints({ advanced: [{ torch: true }] }).then(function () { pc.torcia = true; }, function () {});
        } catch (e) { /* niente */ }
        return pc.video.play().then(function () {
          pc.timer = setInterval(leggiRosso, 33);
          return true;
        });
      }, function () { return false; });
    },
    spegni: function () {
      clearInterval(pc.timer);
      try { pc.flusso.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* niente */ }
      pc.flusso = pc.video = null;
    },
    torcia: function () { return pc.torcia; },
    /* il dito copre la fotocamera? (immagine rossa e uniforme) */
    ditoSopra: function () {
      var u = pc.campioni.slice(-10);
      if (u.length < 5) return false;
      var r = u.reduce(function (a, c) { return a + c[1]; }, 0) / u.length;
      var g = u.reduce(function (a, c) { return a + c[2]; }, 0) / u.length;
      return r > 60 && r > g * 1.6;
    },
    /* gli ultimi secondi di segnale, già "puliti" (per disegnare l'onda del polso) */
    onda: function (secondi) {
      var t0 = performance.now() - (secondi || 5) * 1000;
      var s = pc.campioni.filter(function (c) { return c[0] >= t0; });
      if (s.length < 10) return [];
      var media = s.reduce(function (a, c) { return a + c[1]; }, 0) / s.length;
      /* più sangue = più scuro: si rovescia il segno, così il battito è un picco */
      return s.map(function (c, i) {
        var a = Math.max(0, i - 4), b = Math.min(s.length, i + 5), m = 0;
        for (var k = a; k < b; k++) m += s[k][1];
        return [c[0], media - m / (b - a)];
      });
    },
    /* battiti al minuto dagli ultimi secondi: si contano i picchi distanti almeno 0,33 s (max 180 al minuto) */
    bpm: function (secondi) {
      var o = this.onda(secondi || 10);
      if (o.length < 60) return 0;
      var valori = o.map(function (x) { return x[1]; });
      var max = Math.max.apply(null, valori), min = Math.min.apply(null, valori);
      var soglia = min + (max - min) * 0.6, picchi = [];
      for (var i = 2; i < o.length - 2; i++) {
        var v = o[i][1];
        if (v > soglia && v >= o[i - 1][1] && v >= o[i + 1][1] && v >= o[i - 2][1] && v >= o[i + 2][1]) {
          if (!picchi.length || o[i][0] - picchi[picchi.length - 1] > 330) picchi.push(o[i][0]);
        }
      }
      if (picchi.length < 4) return 0;
      var durata = (picchi[picchi.length - 1] - picchi[0]) / 1000;
      return Math.round((picchi.length - 1) / durata * 60);
    }
  };
})();
