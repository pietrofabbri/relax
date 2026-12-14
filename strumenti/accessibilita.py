#!/usr/bin/env python3
"""
Controllo di accessibilità di Respira, sul gioco vero (Chrome senza finestra).

Per varie schermate e due telefoni piccoli in orizzontale misura:
  - bersagli da toccare: lato minore di ogni bottone visibile (WCAG 2.5.8: almeno 24 px;
    WCAG 2.5.5 e linee guida Apple: almeno 44 px)
  - testo: dimensione minima dei caratteri visibili
  - contrasto: tra colore del testo e primo sfondo pieno dietro (WCAG 1.4.3: 4,5 a 1, 3 a 1 per testo grande)
    (gli sfondi a sfumatura o con immagine si segnano come "non misurabile")
Uso: python3 strumenti/accessibilita.py  →  documentazione/verifica/accessibilita.json
"""
import asyncio, json, os
from playwright.async_api import async_playwright

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "file://" + RADICE + "/"
USCITA = os.path.join(RADICE, "documentazione", "verifica", "accessibilita.json")

MISURA = r"""() => {
  const vis = e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && e.closest('.nascosto') === null; };
  const rgb = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const sfondo = e => { for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x);
      if (s.backgroundImage && s.backgroundImage !== 'none') return 'immagine';
      const c = rgb(s.backgroundColor); if (c && c.a > 0.85) return c; } return null; };
  const bottoni = [...document.querySelectorAll('button, [role=button], .dl-scelta, .cmd')].filter(vis).map(b => {
    const r = b.getBoundingClientRect();
    return { testo: (b.innerText || b.getAttribute('aria-label') || b.id || b.className).trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height),
             etichetta: !!((b.innerText || '').trim() || b.getAttribute('aria-label') || b.getAttribute('title')) };
  });
  const testi = [];
  document.querySelectorAll('body *').forEach(e => {
    if (!vis(e)) return;
    const proprio = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!proprio) return;
    const s = getComputedStyle(e), fs = parseFloat(s.fontSize), col = rgb(s.color), bg = sfondo(e);
    let contrasto = null;
    if (col && bg && bg !== 'immagine') { const a = lum(col), b = lum(bg); contrasto = Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 10) / 10; }
    const grande = fs >= 24 || (fs >= 18.66 && +s.fontWeight >= 700);
    testi.push({ testo: (e.innerText || e.textContent || '').trim().slice(0, 40), px: Math.round(fs * 10) / 10, contrasto, grande, sfondo: bg === 'immagine' ? 'immagine' : bg ? 'pieno' : 'tela del gioco' });
  });
  return { bottoni, testi };
}"""

AVANTI = """(()=>{const vis=e=>e&&e.offsetParent!==null;
  if(window.Avventura&&Avventura.attivo()){const s=Avventura.debug(); if(s&&s.p) s.p.x=s.fine+5; return 'avv';}
  const p=document.getElementById('pannello');
  if(!p.classList.contains('nascosto')){const b=[...document.querySelectorAll('#pannello-azioni button')]; if(b.length) b[b.length-1].click(); return 'pan';}
  if(!document.getElementById('cattura').classList.contains('nascosto')){document.getElementById('cattura').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return 'did';}
  const st=document.getElementById('stelle'); if(st.classList.contains('aspetta')){st.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return 'st';}
  const cn=document.getElementById('carta-nuova'); if(!cn.classList.contains('nascosto') && cn.onclick){cn.onclick(); return 'carta';}
  const v=[...document.querySelectorAll('.dl-scelta,.vai-avanti,#avv-risultato .bottone.principale,#indovina .scelta')].filter(e=>vis(e)&&!e.disabled); if(v[0]) {v[0].click(); return 'x';}
  for (const id of ['racconto','spiegazione']) { const e=document.getElementById(id); if(e && !e.classList.contains('nascosto')) { e.click(); return id; } }
  return '';})()"""


async def stato(pg, nome, viewport, risultati):
    m = await pg.evaluate(MISURA)
    risultati.append({"schermata": nome, "telefono": viewport, **m})


async def main():
    risultati = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for vp in [(667, 375), (844, 390)]:
            ctx = await b.new_context(viewport={"width": vp[0], "height": vp[1]}, has_touch=True, device_scale_factor=2)
            pg = await ctx.new_page()
            await pg.goto(BASE + "index.html"); await pg.wait_for_timeout(1200)
            await stato(pg, "titolo", vp, risultati)
            await pg.evaluate("[...document.querySelectorAll('#pannello-azioni button')].find(b=>/Impostazioni/.test(b.textContent)).click()")
            await pg.wait_for_timeout(600); await stato(pg, "impostazioni", vp, risultati)
            # un capitolo: scheda del capitolo, racconto, domanda, didascalia
            await pg.goto(BASE + "index.html?livello=1&tappa=corsa"); await pg.wait_for_timeout(900)
            await pg.evaluate("[...document.querySelectorAll('#pannello-azioni button')].pop().click()")
            visti = set()
            for i in range(220):
                for sel, nome in [("#capitolo", "scheda capitolo"), (".domanda-lettura", "domanda"), ("#didascalia", "fumetto"),
                                  ("#spiegazione", "spiegazione"), ("#avv-comandi", "comandi prova"), ("#suggerimento", "compito in alto")]:
                    if nome not in visti and await pg.evaluate("(()=>{const e=document.querySelector('%s'); if(!e) return false; const r=e.getBoundingClientRect(); return r.width>0 && r.height>0 && !e.closest('.nascosto') && getComputedStyle(e).visibility!=='hidden' && +getComputedStyle(e).opacity>0.05;})()" % sel):
                        visti.add(nome); await pg.wait_for_timeout(500); await stato(pg, nome, vp, risultati)
                if await pg.evaluate("document.querySelector('.dl-scelta:not([disabled])') !== null && document.querySelector('.dl-scelta').offsetParent !== null"):
                    if "domanda" not in visti:
                        visti.add("domanda"); await stato(pg, "domanda", vp, risultati)
                    await pg.evaluate("document.querySelector('.dl-scelta:not([disabled])').click()")
                if await pg.evaluate("window.Avventura && Avventura.attivo()"):
                    if "comandi prova" not in visti:
                        await pg.wait_for_timeout(800); visti.add("comandi prova"); await stato(pg, "comandi prova", vp, risultati)
                    await pg.evaluate("(()=>{const s=Avventura.debug(); s.p.x=s.fine+5;})()")
                await pg.evaluate(AVANTI); await pg.wait_for_timeout(400)
                if len(visti) >= 6:
                    break
            print("visti", visti)
            await ctx.close()
        await b.close()

    # sintesi
    sint = {"bottoni_sotto_44": [], "bottoni_sotto_24": [], "bottoni_senza_nome": [], "testo_min_px": None,
            "testi_sotto_12px": [], "contrasto_basso": [], "testi_misurati": 0, "testi_su_tela": 0}
    for r in risultati:
        for bt in r["bottoni"]:
            lato = min(bt["w"], bt["h"])
            voce = "%s · %s · %s (%dx%d)" % (r["telefono"], r["schermata"], bt["testo"], bt["w"], bt["h"])
            if lato < 24: sint["bottoni_sotto_24"].append(voce)
            elif lato < 44: sint["bottoni_sotto_44"].append(voce)
            if not bt["etichetta"]: sint["bottoni_senza_nome"].append(voce)
        for t in r["testi"]:
            sint["testi_misurati"] += 1
            if sint["testo_min_px"] is None or t["px"] < sint["testo_min_px"]: sint["testo_min_px"] = t["px"]
            if t["px"] < 12: sint["testi_sotto_12px"].append("%s · %s · «%s» %spx" % (r["telefono"], r["schermata"], t["testo"], t["px"]))
            if t["sfondo"] == "tela del gioco": sint["testi_su_tela"] += 1
            if t["contrasto"] is not None and t["contrasto"] < (3 if t["grande"] else 4.5):
                sint["contrasto_basso"].append("%s · %s · «%s» %s:1" % (r["telefono"], r["schermata"], t["testo"], t["contrasto"]))
    for k in ("bottoni_sotto_44", "bottoni_sotto_24", "bottoni_senza_nome", "testi_sotto_12px", "contrasto_basso"):
        sint[k] = sorted(set(sint[k]))
    json.dump({"sintesi": sint, "schermate": risultati}, open(USCITA, "w"), ensure_ascii=False, indent=1)
    print(json.dumps(sint, ensure_ascii=False, indent=1))


asyncio.run(main())
