"""Disegna le mappe dei testi in testi/mappe/*.svg, nello stile delle mappe della presentazione su Hayy.
Coste: Natural Earth 1:50m e 1:10m (pubblico dominio), dal pacchetto npm world-atlas.
Uso: python3 testi/comune/mappe.py cartella/di/world-atlas"""
import json, math, sys
from pathlib import Path
DEST = Path(__file__).resolve().parent.parent / "mappe"
C, B, V = "#8A3324", "#3d5a9a", "#2F8F86"

def anelli(f):
    t = json.loads(Path(f).read_text()); sx, sy = t["transform"]["scale"]; tx, ty = t["transform"]["translate"]
    archi = []
    for a in t["arcs"]:
        x = y = 0; pts = []
        for dx, dy in a:
            x += dx; y += dy; pts.append((x * sx + tx, y * sy + ty))
        archi.append(pts)
    def anello(idx):
        r = []
        for i in idx:
            a = archi[i] if i >= 0 else archi[~i][::-1]
            r += a[1:] if r else a
        return r
    out = []
    for g in t["objects"]["land"]["geometries"]:
        for pol in (g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]):
            out.append([anello(r) for r in pol])
    return out

def morsa(p, W, H):
    return min(max(p[0], -W * .05), W * 1.05), min(max(p[1], -H * .05), H * 1.05)

def traccia(pts, s):
    "Toglie i punti più vicini di un pixel e mezzo: file leggeri, stesso aspetto."
    r = pts[:1]
    for p in pts[1:]:
        if abs(p[0] - r[-1][0]) + abs(p[1] - r[-1][1]) > 1.5 * s: r.append(p)
    return "M" + "L".join("%.1f,%.1f" % p for p in r) + "Z" if len(r) > 2 else ""

def mappa(nome, coste, vista, punti=(), rotte=(), etichette=(), fiumi=(), ratio=None):
    l0, a1, l1, a0 = vista
    # correzione della larghezza alla latitudine media
    k = math.cos(math.radians((a0 + a1) / 2))
    def Q(lon, lat): return (lon - l0) * k * 100, (a1 - lat) * 100
    W, H = Q(l1, a0); s = W / 1600
    r = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H:.0f}" width="1600" height="{1600*H/W:.0f}">',
         '<defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe3ea"/><stop offset="1" stop-color="#b5d2dd"/></linearGradient></defs>',
         f'<rect width="{W:.0f}" height="{H:.0f}" fill="url(#m)"/>', f'<g fill="#f3ead6" stroke="#4a3f33" stroke-width="{2*s:.2f}" stroke-linejoin="round" fill-rule="evenodd">']
    for pol in coste:
        for off in (0, 360):
            e = pol[0]
            if len(e) < 400 and max(p[0] for p in e) - min(p[0] for p in e) > 300: continue  # isole a cavallo del 180° meridiano
            if max(p[0] for p in e) + off < l0 - 2 or min(p[0] for p in e) + off > l1 + 2: continue
            if max(p[1] for p in e) < a0 - 2 or min(p[1] for p in e) > a1 + 2: continue
            r.append('<path d="' + "".join(traccia([morsa(Q(x + off, y), W, H) for x, y in an], s) for an in pol) + '"/>')
    r.append("</g>")
    for f in fiumi:
        r.append('<path d="M' + "L".join("%.1f,%.1f" % Q(*q) for q in f) + f'" fill="none" stroke="#7fb0c4" stroke-width="{5*s:.2f}" stroke-linejoin="round" stroke-linecap="round"/>')
    for lon, lat, t, dim, mare in etichette:
        x, y = Q(lon, lat)
        r.append(f'<text x="{x:.0f}" y="{y:.0f}" font-size="{dim*1.2*s:.1f}" text-anchor="middle" fill="{"#3d6d80" if mare else "#7a6a55"}" font-style="italic" font-family="Georgia, Liberation Serif, serif" letter-spacing="{2*s:.1f}">{t}</text>')
    for t in rotte:
        r.append('<path d="M' + "L".join("%.1f,%.1f" % Q(*q) for q in t) + f'" fill="none" stroke="{C}" stroke-width="{4*s:.2f}" stroke-dasharray="{12*s:.1f} {9*s:.1f}" stroke-linecap="round" stroke-linejoin="round"/>')
    for q in punti:
        lon, lat, n, sotto, pos, gr, col = (list(q) + [None] * 7)[:7]
        x, y = Q(lon, lat); R = (13 if gr else 9) * s; col = col or C
        r.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{2*R:.1f}" fill="{col}" opacity="0.18"/><circle cx="{x:.1f}" cy="{y:.1f}" r="{R:.1f}" fill="{col}" stroke="#fffaf0" stroke-width="{3*s:.1f}"/>')
        pos = pos or "d"
        dx, dy, an = {"d": (24, 0, "start"), "s": (-24, 0, "end"), "su": (0, -66 if sotto else -28, "middle"), "giu": (0, 54, "middle")}[pos]
        if pos in "ds": dy = 0 if sotto else 14
        tx, ty = x + dx * s, y + dy * s
        r.append(f'<text x="{tx:.0f}" y="{ty:.0f}" font-size="{44*s:.1f}" font-weight="700" text-anchor="{an}" fill="#1E2633" stroke="#fffaf0" stroke-width="{6*s:.1f}" paint-order="stroke" font-family="Arial, Liberation Sans, sans-serif">{n}</text>')
        if sotto:
            r.append(f'<text x="{tx:.0f}" y="{ty+36*s:.0f}" font-size="{33*s:.1f}" text-anchor="{an}" fill="#4a4f5a" stroke="#fffaf0" stroke-width="{5*s:.1f}" paint-order="stroke" font-family="Arial, Liberation Sans, sans-serif">{sotto}</text>')
    r.append("</svg>")
    (DEST / f"{nome}.svg").write_text("\n".join(r))

if __name__ == "__main__":
    base = Path(sys.argv[1]); G, F = anelli(base / "land-50m.json"), anelli(base / "land-10m.json")
    DEST.mkdir(exist_ok=True)
    mappa("odissea-grecia", F, (18.5, 41.6, 30, 35.3), [
        (20.7, 38.4, "Itaca", "la patria di Ulisse", "s", 1), (26.24, 39.96, "Troia", "", "d", 1), (26.14, 38.37, "Chio", "", "s", 0, B),
        (27.14, 38.42, "Smirne", "", "d", 0, B), (23.73, 37.98, "Atene", "", "su"), (22.75, 37.73, "Micene", "", "giu")],
        etichette=[(25, 39.1, "Mar Egeo", 32, 1), (19.6, 37, "Mar Ionio", 32, 1), (22, 39.7, "GRECIA", 34, 0), (28.6, 39.2, "ASIA MINORE", 30, 0)])
    mappa("odissea-viaggio", F, (7.5, 42.3, 28.5, 32.6), [
        (26.24, 39.96, "Troia", "la partenza", "su", 1), (10.85, 33.8, "Lotofagi", "Gerba?", "su"), (15.1, 37.6, "Ciclopi", "Sicilia?", "s"),
        (14.95, 38.5, "Eolo", "isole Eolie?", "s", 1, V), (13.05, 41.23, "Circe", "Circeo?", "su"), (15.65, 38.23, "Scilla e Cariddi", "stretto di Messina?", "d"),
        (19.8, 39.6, "Feaci", "Corfù?", "su"), (20.7, 38.4, "Itaca", "l'arrivo", "d", 1)],
        etichette=[(19, 35.2, "Mar Mediterraneo", 34, 1), (16.3, 40.7, "ITALIA", 28, 0)])
    nilo = [(31.1, 31.45), (30.95, 30.6), (31.2, 30.1), (31.25, 29.4), (30.8, 28.4), (30.8, 27.7), (31.2, 27.2), (31.8, 26.5), (32.3, 26.1), (32.75, 26.1), (32.65, 25.7), (32.5, 25.3), (32.9, 24.8), (32.9, 24.05)]
    mappa("sinuhe-viaggio", F, (25, 34.9, 39.5, 28.3), [
        (31.22, 29.57, "Itj-tawy", "la capitale", "d", 1), (32.4, 30.33, "Laghi Amari", "la sete", "d"),
        (35.65, 34.12, "Biblo", "", "s"), (28.6, 30.6, "L'accampamento", "la notizia", "su", 0, B)],
        rotte=[[(28.6, 30.6), (30.4, 30.1), (31.2, 29.95), (32.4, 30.33), (33.6, 31), (34.7, 31.9), (35.4, 33.2), (35.65, 34.12), (36.3, 33.6)]],
        etichette=[(28.4, 33.2, "Mar Mediterraneo", 32, 1), (26.4, 29.4, "LIBIA", 34, 0), (29, 28.8, "EGITTO", 38, 0), (37.6, 33, "RETJENU", 34, 0), (33.8, 29.4, "Sinai", 26, 0)], fiumi=[nilo])
    mappa("popol-guatemala", F, (-95.5, 18.4, -86.5, 13), [
        (-91.17, 15.02, "Q'umarkaj", "la capitale k'iche'", "s", 1), (-91.11, 14.94, "Chichicastenango", "qui Ximénez copia il libro", "d", 1, B),
        (-90.52, 14.63, "Città del Guatemala", "", "giu"), (-89.62, 17.22, "Tikal", "città maya antica", "su", 0, V)],
        etichette=[(-90.6, 15.9, "GUATEMALA", 34, 0), (-93.4, 17.1, "MESSICO", 32, 0), (-93.6, 14.1, "Oceano Pacifico", 32, 1), (-87, 17.6, "Mar dei", 26, 1), (-87, 17.2, "Caraibi", 26, 1)])
    mappa("popol-manoscritto", G, (-112, 60, 24, 0), [
        (-91.1, 14.94, "Chichicastenango", "inizio del Settecento", "giu", 1), (2.35, 48.85, "Parigi", "edizione del 1861", "su", 1), (16.37, 48.2, "Vienna", "1857", "giu", 0, B),
        (-87.63, 41.88, "Chicago", "Newberry Library, oggi", "su", 1)],
        rotte=[[(-91.1, 14.94), (-88, 15.8), (-84, 21.5), (-79, 26), (-55, 38), (-25, 46), (-6, 48.8), (2.35, 48.85)], [(2.35, 48.85), (-10, 50.5), (-40, 48), (-62, 42.5), (-73, 40.7), (-87.63, 41.88)]],
        etichette=[(-40, 30, "Oceano Atlantico", 34, 1)])
    mappa("maui-pacifico", G, (155, 27, 238, -46), [
        (203.5, 20.8, "Hawaii", "Māui rallenta il sole sul vulcano", "giu", 1), (175.5, -39, "Aotearoa (Nuova Zelanda)", "l'isola pescata", "d", 1), (210.5, -17.6, "Tahiti", "", "d"),
        (184.8, -21.2, "Tonga", "", "giu"), (188, -13.8, "Samoa", "", "su"), (200.2, -21.2, "Isole Hervey", "oggi Isole Cook", "giu")],
        etichette=[(200, 3, "Oceano Pacifico", 50, 1), (178, 1.5, "equatore", 28, 1)], rotte=[[(160, 0), (232, 0)]])
    mappa("maui-isola", F, (-157.05, 21.32, -155.75, 20.42), [
        (-156.25, 20.71, "Haleakalā", "la casa del sole", "su", 1), (-156.13, 20.64, "Kaupō", "l'albero e la nonna", "giu"), (-156.55, 20.88, "Valle di ʻĪao", "da qui Māui osserva il sole", "su", 0, B)],
        etichette=[(-156.36, 21.12, "Oceano Pacifico", 34, 1), (-156.86, 20.68, "Lānaʻi", 26, 1), (-156.93, 21.22, "Molokaʻi", 26, 0), (-156.64, 20.47, "Kahoʻolawe", 26, 1)])
    mappa("urashima-giappone", F, (131.5, 38.2, 142, 32.8), [
        (135.25, 35.75, "Tango", "la patria della leggenda", "su", 1), (135.83, 34.68, "Nara", "capitale dal 710", "d", 1, B), (135.77, 35.01, "Kyoto", "", "s", 0, B), (139.64, 35.44, "Yokohama", "", "giu")],
        etichette=[(134.4, 37.1, "Mar del Giappone", 34, 1), (137.6, 33.4, "Oceano Pacifico", 34, 1), (138, 36.3, "HONSHŪ", 32, 0)])
    niger = [(-10.7, 9.2), (-10.2, 10.2), (-9.3, 11.2), (-8.6, 11.8), (-8, 12.65), (-7.2, 13.1), (-6.2, 13.4), (-5, 14), (-4.2, 14.6), (-4, 15.9), (-3.3, 16.7), (-1.5, 16.95), (0, 16.3), (0.8, 15), (2.1, 13.5), (3.4, 11.9)]
    mappa("sundiata-mappa", F, (-19, 19.5, 5, 3.6), [
        (-8.38, 11.38, "Niani", "la corte del Mandé", "giu", 1), (-7.6, 12.95, "Kirina", "la battaglia", "d", 1), (-8.42, 11.93, "Kouroukan Fouga", "l'assemblea", "s", 0, V),
        (-7.9, 14, "Sosso", "il regno di Soumaoro", "s", 0, B), (-5.5, 15.3, "Mema", "l'esilio", "su", 1, V), (-7.97, 15.77, "Ghana", "Koumbi Saleh", "s", 0, B), (-3, 16.77, "Timbuctù", "", "su", 0, B)],
        etichette=[(-6, 18.7, "SAHARA", 38, 0), (-14.5, 5.8, "Oceano Atlantico", 34, 1), (-1.9, 14.3, "Niger", 28, 1), (-4.5, 8.3, "foreste", 28, 0)], fiumi=[niger])
    print("fatto")
