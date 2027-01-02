/*
 * La risposta giusta non deve riconoscersi dalla lunghezza: se è sempre la più lunga, si indovina senza leggere.
 * Uso: node strumenti/lunghezza_risposte.js          esce con 1 se uno scarto è troppo netto
 * Regola: la risposta giusta non supera la più lunga delle altre di oltre il 35% (e di almeno 10 lettere),
 * e in tutto il gioco non è la più lunga, né la più corta, in più di metà delle domande.
 */
global.window = {};
const fs = require("fs"), path = require("path");
["testi-it", "testi-livello2", "testi-livello3", "testi-livello4"].forEach(function (f) {
  (0, eval)(fs.readFileSync(path.join(__dirname, "..", "js", f + ".js"), "utf8"));
});
const viste = new Set(), domande = [];
(function cerca(o, dove) {
  if (!o || typeof o !== "object" || viste.has(o)) return;
  viste.add(o);
  if (Array.isArray(o.opzioni) && typeof o.giusta === "number") domande.push({ dove: dove.replace(/^TESTI\./, ""), o: o });
  Object.keys(o).forEach(function (k) { cerca(o[k], dove ? dove + "." + k : k); });
})(global.window, "");
let lunghe = 0, corte = 0, netti = 0;
domande.forEach(function (d) {
  const l = d.o.opzioni.map(function (x) { return x.length; }), g = l[d.o.giusta];
  const altre = Math.max.apply(null, l.filter(function (_, i) { return i !== d.o.giusta; }));
  if (g > altre) lunghe++;
  if (g < Math.min.apply(null, l.filter(function (_, i) { return i !== d.o.giusta; }))) corte++;
  if (g - altre >= 10 && g > altre * 1.35) {
    netti++;
    console.log(d.dove + "  giusta " + g + ", altre al massimo " + altre + "\n   " + d.o.testo + "\n   " + d.o.opzioni.map(function (x, i) { return (i === d.o.giusta ? "[" + x + "]" : x); }).join(" | "));
  }
});
console.log(domande.length + " domande; la giusta è la più lunga in " + lunghe + ", la più corta in " + corte + "; scarti netti " + netti);
process.exit(netti || lunghe > domande.length / 2 || corte > domande.length / 2 ? 1 : 0);
