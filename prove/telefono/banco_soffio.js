/*
 * Banco di prova del soffio: esegue il vero js/soffio.js con un orologio e un microfono finti, più veloci del vero.
 *
 * Uso:  python3 prove/telefono/genera_suoni.py            (una volta: crea i suoni)
 *       node prove/telefono/banco_soffio.js [--json file] [--file js/soffio.js] [--suoni cartella] [--giri 4]
 *
 * Ogni partita finta: 1,8 s di silenzio e 2,6 s di soffio di prova (la calibrazione vera), poi 4 soffi da 4 secondi
 * con pause di 3, poi 20 secondi senza soffiare. Sotto c'è un rumore a un certo rapporto segnale/rumore (SNR):
 * 12 dB vuol dire soffio quattro volte più ampio del rumore, 0 dB vuol dire uguali.
 *
 * Misure: soffi riconosciuti (coperti almeno per tre quarti e senza buchi oltre 0,45 s, la regola del gioco),
 * falsi allarmi al minuto quando nessuno soffia, falsi «lunghi» (0,8 s o più: il gioco li conterebbe come un respiro).
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const RADICE = path.join(__dirname, "..", "..");
const SUONI = arg("--suoni", "/tmp/relax/suoni"), GIRI = +arg("--giri", 4), FS = 48000;
const CODICE = fs.readFileSync(path.resolve(arg("--file", path.join(RADICE, "js", "soffio.js"))), "utf8");

const cache = {};
function suono(nome) {
  if (!cache[nome]) { const b = fs.readFileSync(path.join(SUONI, nome + ".f32")); cache[nome] = new Float32Array(b.buffer, b.byteOffset, b.length / 4); }
  return cache[nome];
}
const dB = x => Math.pow(10, x / 20);

/* ---- filtri uguali a quelli di Web Audio (formule della specifica) ---- */
function biquad(x, tipo, f, Q) {
  const w = 2 * Math.PI * f / FS, c = Math.cos(w), s = Math.sin(w);
  const a = tipo === "bandpass" ? s / (2 * Q) : s / (2 * Math.pow(10, Q / 20));
  let b0, b1, b2;
  if (tipo === "lowpass") { b1 = 1 - c; b0 = b2 = b1 / 2; }
  else if (tipo === "highpass") { b1 = -(1 + c); b0 = b2 = (1 + c) / 2; }
  else if (tipo === "bandpass") { b0 = a; b1 = 0; b2 = -a; }
  else throw new Error("filtro non previsto: " + tipo);
  const a0 = 1 + a, a1 = -2 * c, a2 = 1 - a, y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}

/* ---- lo spettro come lo dà AnalyserNode: finestra di Blackman, ampiezza / N, in decibel ---- */
const tav = {};
function spettro(y, da, N, out) {
  if (!tav[N]) {
    const w = new Float64Array(N), rev = new Uint32Array(N), c = new Float64Array(N / 2), s = new Float64Array(N / 2), bit = Math.log2(N);
    for (let i = 0; i < N; i++) { w[i] = 0.42 - 0.5 * Math.cos(2 * Math.PI * i / N) + 0.08 * Math.cos(4 * Math.PI * i / N); let r = 0; for (let b = 0; b < bit; b++) if (i >> b & 1) r |= 1 << (bit - 1 - b); rev[i] = r; }
    for (let i = 0; i < N / 2; i++) { c[i] = Math.cos(2 * Math.PI * i / N); s[i] = -Math.sin(2 * Math.PI * i / N); }
    tav[N] = { w, rev, c, s, re: new Float64Array(N), im: new Float64Array(N) };
  }
  const { w, rev, c, s, re, im } = tav[N];
  for (let i = 0; i < N; i++) { re[rev[i]] = (y[da + i] || 0) * w[i]; im[i] = 0; }
  for (let L = 2; L <= N; L <<= 1) for (let i = 0; i < N; i += L) for (let j = 0, h = L >> 1, k = N / L; j < h; j++) {
    const a = i + j, b = a + h, tr = re[b] * c[j * k] - im[b] * s[j * k], ti = re[b] * s[j * k] + im[b] * c[j * k];
    re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
  }
  for (let i = 0; i < out.length; i++) out[i] = 20 * Math.log10(Math.hypot(re[i], im[i]) / N + 1e-20);
}

/* ---- il telefono finto: orologio, timer, microfono ---- */
function telefono(segnale) {
  let ora = 0, id = 1;
  const code = [];
  const metti = (f, quando, ogni) => { const k = id++; code.push({ k, f, quando, ogni }); return k; };
  const togli = k => { const i = code.findIndex(x => x.k === k); if (i >= 0) code.splice(i, 1); };
  class Nodo {
    constructor(fa) { this.fa = fa; this.da = null; this.y = null; }
    connect(n) { n.da = this; return n; }
    disconnect() {}
    uscita() { if (!this.y) this.y = this.fa(this); return this.y; }
  }
  class Ctx {
    constructor() { this.state = "running"; this.sampleRate = FS; }
    get currentTime() { return ora / 1000; }
    createMediaStreamSource() { return new Nodo(() => segnale); }
    createBiquadFilter() { const n = new Nodo(m => biquad(m.da.uscita(), n.type, n.frequency.value, n.Q.value)); n.frequency = { value: 350 }; n.Q = { value: 1 }; n.type = "lowpass"; return n; }
    createGain() { const n = new Nodo(m => m.da.uscita().map(v => v * n.gain.value)); n.gain = { value: 1 }; return n; }
    createAnalyser() {
      const n = new Nodo(m => m.da.uscita()); n.fftSize = 2048;
      Object.defineProperty(n, "frequencyBinCount", { get: () => n.fftSize / 2 });
      n.getFloatFrequencyData = buf => { const y = n.uscita(), fine = Math.floor(ora / 1000 * FS); spettro(y, fine - n.fftSize, n.fftSize, buf); };
      n.getFloatTimeDomainData = buf => { const y = n.uscita(), fine = Math.floor(ora / 1000 * FS); for (let i = 0; i < buf.length; i++) buf[i] = y[fine - buf.length + i] || 0; };
      return n;
    }
    resume() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
    addEventListener() {}
  }
  const traccia = { stop() {}, addEventListener() {}, readyState: "live", enabled: true, muted: false };
  const w = {
    performance: { now: () => ora }, console, Math, Float32Array, Promise, isSecureContext: true, location: { protocol: "https:" },
    navigator: { mediaDevices: { getUserMedia: () => Promise.resolve({ getTracks: () => [traccia], getAudioTracks: () => [traccia] }) } },
    document: { hidden: false, visibilityState: "visible", addEventListener() {} },
    addEventListener() {}, AudioContext: Ctx,
    requestAnimationFrame: f => metti(() => f(ora), ora + 16.7), cancelAnimationFrame: togli,
    setInterval: (f, ms) => metti(f, ora + ms, ms), clearInterval: togli, setTimeout: (f, ms) => metti(f, ora + (ms || 0)), clearTimeout: togli
  };
  w.window = w;
  vm.createContext(w);
  vm.runInContext(CODICE, w);
  return {
    w,
    async fino(t, passo) {
      while (ora < t) {
        let p = null;
        for (const c of code) if (!p || c.quando < p.quando) p = c;
        if (!p || p.quando > t) { ora = t; break; }
        ora = Math.max(ora, p.quando);
        if (p.ogni) p.quando += p.ogni; else togli(p.k);
        p.f();
        await null; await null; await null;
        if (passo) passo(ora);
      }
    }
  };
}

const INIZIO = 5000, SOFFI = [0, 1, 2, 3].map(i => [INIZIO + 1500 + i * 7000, INIZIO + 5500 + i * 7000]), FINE = INIZIO + 1500 + 28000 + 20000;

/* o: { soffio, livello (dB), rumore, snr, dopo: il rumore arriva dopo la calibrazione, senza: nessun soffio di prova } */
async function partita(o, giro) {
  const n = Math.ceil(FINE / 1000 * FS), x = new Float32Array(n), amp = dB(o.livello);
  const base = suono("silenzio"), sf = suono(o.soffio), ru = o.rumore ? suono(o.rumore) : null;
  const s1 = giro * 7 * FS, s2 = giro * 8 * FS, L = base.length;
  const am = dB(-70), ar = ru ? amp * dB(-o.snr) : 0, da = o.dopo ? INIZIO / 1000 * FS : 0;
  for (let i = 0; i < n; i++) x[i] = am * base[(i + s1) % L] + (ru && i >= da ? ar * ru[(i + s2) % L] : 0);
  /* il soffio di prova: chi gioca parte con un piccolo ritardo dopo la scritta */
  const tratti = (o.senza ? [] : [[2300, 4500]]).concat(SOFFI);
  for (const [a, b] of tratti) for (let i = a * FS / 1000 | 0; i < b * FS / 1000; i++) {
    const t = i / FS * 1000, e = Math.min(1, (t - a) / 180, (b - t) / 300);
    x[i] += amp * e * sf[(i + s2) % sf.length];
  }
  for (let i = 0; i < n; i++) x[i] = Math.max(-1, Math.min(1, x[i]));
  const T = telefono(x), S = T.w.Soffio, serie = [];
  await S.accendi();
  let cal = null;
  S.calibra().then(r => { cal = r; });
  await T.fino(INIZIO);
  if (!cal) throw new Error("la calibrazione non è finita");
  await T.fino(FINE, t => { const u = serie[serie.length - 1]; if (!u || t - u[0] >= 10) serie.push([t, S.soffia(), S.troppoForte()]); });
  /* soffi riconosciuti */
  let ok = 0, forti = 0, nforti = 0;
  for (const [a, b] of SOFFI) {
    const dentro = serie.filter(s => s[0] >= a + 350 && s[0] <= b - 200);
    let buco = 0, max = 0, su = 0;
    dentro.forEach((s, i) => { const d = i ? s[0] - dentro[i - 1][0] : 0; if (s[1]) { buco = 0; su += d; } else { buco += d; max = Math.max(max, buco); } if (s[2]) forti++; nforti++; });
    if (su >= 0.75 * (b - a - 550) && max <= 450) ok++;
  }
  /* falsi allarmi: fuori dai soffi (con mezzo secondo di margine per la coda) */
  let falsi = 0, lunghi = 0, dal = null, tempo = 0, acceso = 0, prima = 0;
  for (const [t, si] of serie) {
    const d = t - prima; prima = t;
    if (SOFFI.some(([a, b]) => t > a - 100 && t < b + 600)) { if (dal !== null && t - dal >= 800) lunghi++; dal = null; continue; }
    tempo += d;
    if (si) { acceso += d; if (dal === null) { dal = t; falsi++; } }
    else if (dal !== null) { if (t - dal >= 800) lunghi++; dal = null; }
  }
  if (dal !== null && FINE - dal >= 800) lunghi++;
  return { ok, tot: SOFFI.length, falsi, lunghi, min: tempo / 60000, acceso: acceso / tempo, forte: forti / nforti, buona: cal.buona };
}

async function prova(o) {
  const r = [];
  for (let g = 0; g < GIRI; g++) r.push(await partita(o, g));
  const s = k => r.reduce((a, x) => a + x[k], 0);
  return Object.assign({}, o, { riconosciuti: Math.round(100 * s("ok") / s("tot")), falsiMin: +(s("falsi") / s("min")).toFixed(1), lunghiMin: +(s("lunghi") / s("min")).toFixed(1),
    acceso: Math.round(100 * s("acceso") / r.length), forte: Math.round(100 * s("forte") / r.length), buona: r.filter(x => x.buona).length + "/" + r.length });
}

(async () => {
  const L = -30, P = [];
  const R = "soffio_misto";
  for (const s of ["soffio_misto", "soffio_vento", "soffio_fruscio"]) for (const l of [-24, -30, -38, -46]) P.push({ gruppo: "stanza silenziosa", soffio: s, livello: l });
  P.push({ gruppo: "stanza silenziosa", soffio: "respiro", livello: -46 }, { gruppo: "stanza silenziosa", soffio: "respiro", livello: -54 });
  const rumori = ["ventola", "brusio_classe", "brusio_gruppo", "voce_vicina", "applausi", "colpi"];
  if (fs.existsSync(path.join(SUONI, "altoparlante.f32"))) rumori.push("altoparlante");
  for (const dopo of [false, true]) for (const r of rumori) for (const snr of [24, 18, 12, 6, 3, 0]) P.push({ gruppo: dopo ? "rumore arrivato dopo" : "rumore già presente", soffio: R, livello: L, rumore: r, snr, dopo });
  for (const s of ["soffio_vento", "soffio_fruscio"]) for (const snr of [12, 6, 0]) P.push({ gruppo: "altri soffi, classe", soffio: s, livello: L, rumore: "brusio_classe", snr });
  P.push({ gruppo: "nessun soffio di prova", soffio: R, livello: L, senza: true }, { gruppo: "nessun soffio di prova", soffio: R, livello: L, senza: true, rumore: "brusio_classe", snr: 12 });
  const out = [];
  let gr = "";
  const breve = process.argv.includes("--breve");
  /* le prove si dividono fra tre processi, per fare prima */
  const { Worker, isMainThread, parentPort, workerData } = require("worker_threads"), N = 3;
  if (!isMainThread) { for (let i = workerData; i < P.length; i += N) parentPort.postMessage([i, await prova(P[i])]); return; }
  const fatti = [];
  await Promise.all([0, 1, 2].map(k => new Promise((ok, no) => { const w = new Worker(__filename, { workerData: k, argv: process.argv.slice(2) }); w.on("message", m => { fatti[m[0]] = m[1]; }); w.on("error", no); w.on("exit", ok); })));
  for (let i = 0; i < P.length; i++) {
    const p = P[i], r = fatti[i]; out.push(r);
    if (breve) continue;
    if (gr !== p.gruppo) { gr = p.gruppo; console.log("\n" + gr + "\n  " + "soffio".padEnd(15) + "dB   rumore         SNR  ricon.%  falsi/min  lunghi/min  acceso%  forte%  prova"); }
    console.log("  " + p.soffio.padEnd(15) + String(p.livello).padEnd(5) + (p.rumore || "-").padEnd(15) + String(p.snr === undefined ? "-" : p.snr).padStart(3) + String(r.riconosciuti).padStart(8) + String(r.falsiMin).padStart(11) + String(r.lunghiMin).padStart(12) + String(r.acceso).padStart(9) + String(r.forte).padStart(8) + "  " + r.buona);
  }
  const med = f => { const v = out.filter(f); return [Math.round(v.reduce((a, x) => a + x.riconosciuti, 0) / v.length), +(v.reduce((a, x) => a + x.lunghiMin, 0) / v.length).toFixed(1)]; };
  console.log("\nPer rumore (riconosciuti % a 24/18/12/6/3/0 dB | falsi lunghi al minuto | falsi al minuto):");
  for (const d of [false, true]) for (const r of rumori) { const v = out.filter(x => x.rumore === r && x.soffio === R && !!x.dopo === d && !x.senza); console.log("  " + (d ? "dopo  " : "prima ") + r.padEnd(15) + v.map(x => String(x.riconosciuti).padStart(4)).join("") + " |" + v.map(x => String(x.lunghiMin).padStart(5)).join("") + " |" + v.map(x => String(x.falsiMin).padStart(5)).join("")); }
  const sil = out.filter(x => !x.rumore); console.log("  silenzio: " + sil.map(x => x.soffio.slice(-7) + (x.senza ? "*" : "") + x.livello + ":" + x.riconosciuti + "%/" + x.falsiMin).join("  "));
  console.log("  altri: " + out.filter(x => x.gruppo.startsWith("altri")).map(x => x.soffio.slice(7) + "@" + x.snr + ":" + x.riconosciuti + "%/" + x.lunghiMin).join("  "));
  console.log("\nIn breve (riconosciuti %, falsi lunghi al minuto):");
  for (const g of [...new Set(out.map(x => x.gruppo))]) console.log("  " + g + ": " + med(x => x.gruppo === g).join(", "));
  if (arg("--json")) fs.writeFileSync(arg("--json"), JSON.stringify(out, null, 1));
})();
