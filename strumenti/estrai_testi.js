/*
 * Estrae tutti i testi del gioco (js/testi-it.js e js/testi-livelloN.js) in un JSON piatto:
 * [{ chiave: "livello1.capitoli.corsa.domanda", testo: "..." }, ...]
 * Uso: node strumenti/estrai_testi.js > /tmp/testi.json
 */
const fs = require("fs"), path = require("path");
global.window = {};
for (const f of ["testi-it.js", "testi-livello2.js", "testi-livello3.js", "testi-livello4.js"]) eval(fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8"));
const out = [];
(function visita(o, k) {
  if (typeof o === "string") out.push({ chiave: k, testo: o });
  else if (Array.isArray(o)) o.forEach((v, i) => visita(v, k + "." + i));
  else if (o && typeof o === "object") for (const c of Object.keys(o)) visita(o[c], k ? k + "." + c : c);
})(window.TESTI, "");
process.stdout.write(JSON.stringify(out, null, 1));
