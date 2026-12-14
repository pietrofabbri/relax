"""Giocatore automatico del livello 2 (lo usa strumenti/collaudo.py).

Gioca come un ragazzo attento: tocca le persone di fiducia, trascina i venti nell'otre (non Zefiro),
respira tenendo premuto e lasciando con un ritmo lento, guida tra gli scogli e chiede il riposo
quando è stanco, conta il polso, batte il tempo del cuore, tiene dritta la nave nella tempesta.
"""
import time

STATO2 = """(() => {
  const d = Livello2.debug(), m = d.mondo, sch = (x, y) => d.aSchermo(x, y);
  const k = innerWidth / Mondo.vista();
  return {
    k, vw: Mondo.vista(),
    famiglia: d.famiglia.map(f => ({ fatto: !!f.fatto, libero: !!f.libero, s: sch(f.x, 690) })),
    venti: m.venti.map(w => ({ tipo: w.tipo, chiuso: !!w.chiuso, calmo: !!w.calmo, s: sch(w.x, w.y) })),
    otre: sch(d.otre.x, 700), collo: sch(d.otre.x, 615),
    respiro: m.respiro ? { fase: m.respiro.fase, t: m.respiro.t } : null,
    timone: m.timone ? { x: m.timone.x, fatica: m.timone.fatica, riposo: m.timone.riposo, scogli: m.timone.scogli.map(s => [s.x, s.y, s.r]) } : null,
    polso: m.polso ? { t: m.polso.t, n: m.polso.n } : null,
    ritmo: m.ritmo ? { t: m.ritmo.t } : null,
    equilibrio: m.equilibrio ? { a: m.equilibrio.a, va: m.equilibrio.va } : null
  };
})()"""


class Bot:
    stato_js = STATO2
    tieni_senza_obiettivo = ("respiro", "piano", "timone", "tempesta", "rifiuto")

    def __init__(self):
        self.ultimo_polso = 0
        self.lato = 0

    def finito(self, s):
        return s["pannello"] and "diritto al riposo" in s["testoPannello"]

    async def mossa(self, g, s):
        pg, m = g.pg, g.pg.mouse
        t, ob = s["tappa"], s["obiettivo"].lower()
        W, H = pg.viewport_size["width"], pg.viewport_size["height"]
        if s["respiro"]:
            r = s["respiro"]
            if r["fase"] == "dentro":
                if r["t"] >= 2.6:
                    await g.lascia()
            elif r["fase"] == "pronto" or (r["fase"] == "fuori" and r["t"] >= 4.3):
                await g.tieni(W / 2, H * 0.55)
            await pg.wait_for_timeout(40)
            return
        if s["timone"]:
            tm, k = s["timone"], s["k"]
            vw = s["vw"]
            if tm["fatica"] > 0.55 and tm["riposo"] <= 0:
                await g.lascia()
                await m.click((vw - 140) * k, (1000 - 155) * k)
                await pg.wait_for_timeout(80)
                return
            migliore, punti = tm["x"], -1e9
            x = 100
            while x <= vw - 100:
                v = -abs(x - tm["x"]) * 0.15
                for sx, sy, sr in tm["scogli"]:
                    if 150 < sy < 800:
                        v -= max(0, sr + 150 - abs(sx - x)) * (sy / 800) * 3
                if v > punti:
                    punti, migliore = v, x
                x += 30
            if not g.premuto:
                await m.move(migliore * k, H * 0.4)
                await m.down()
                g.premuto = True
            else:
                await m.move(migliore * k, H * 0.4)
            await pg.wait_for_timeout(40)
            return
        if s["polso"]:
            if time.time() - self.ultimo_polso > 0.8:
                self.ultimo_polso = time.time()
                await m.click(W / 2, H / 2)
            await pg.wait_for_timeout(30)
            return
        if s["ritmo"]:
            periodo = 60 / 54
            tt = s["ritmo"]["t"]
            if tt < 0:
                await pg.wait_for_timeout(40)
                return
            i = int(tt / periodo) + 1
            attesa = i * periodo - tt - 0.035
            if attesa < 0.5:
                await pg.wait_for_timeout(max(0, int(attesa * 1000)))
                await m.click(W / 2, H / 2)
            await pg.wait_for_timeout(30)
            return
        if s["equilibrio"]:
            e = s["equilibrio"]
            lato = -1 if e["a"] + e["va"] * 0.4 > 0 else 1
            x = W * (0.2 if lato < 0 else 0.8)
            if not g.premuto:
                await m.move(x, H * 0.85)
                await m.down()
                g.premuto = True
            elif lato != self.lato:
                await m.move(x, H * 0.85)
            self.lato = lato
            await pg.wait_for_timeout(40)
            return
        if t == "eolo":
            for f in s["famiglia"]:
                if not f["fatto"] and f.get("libero"):
                    await g.tocca(min(W - 5, max(5, f["s"]["x"])), f["s"]["y"])
                    await pg.wait_for_timeout(700)
                    break
        elif t == "otre":
            if "nodo" in ob:
                import math
                cx, cy, r = s["collo"]["x"], s["collo"]["y"], 45
                await m.move(cx + r, cy)
                await m.down()
                for k in range(1, 90):
                    a = k / 30 * 2 * math.pi
                    await m.move(cx + r * math.cos(a), cy + r * math.sin(a))
                    await pg.wait_for_timeout(15)
                await m.up()
                await pg.wait_for_timeout(600)
            else:
                for w in s["venti"]:
                    if not w["chiuso"] and w["tipo"] != "zefiro" and 0 < w["s"]["x"] < W:
                        await g.trascina(w["s"], s["otre"], passi=8)
                        await pg.wait_for_timeout(400)
                        break
        await pg.wait_for_timeout(120)
