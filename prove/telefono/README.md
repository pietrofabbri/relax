# Prove al posto del telefono

Provano con programmi ciò che di solito si prova con il telefono in mano: soffio nel microfono, voce dall'altoparlante, schermi piccoli, telefonate, memoria piena, giocatori diversi.

**Che cosa non dicono.** Tutto l'audio è **sintetico**: soffi, brusio, voci (espeak-ng) e colpi sono costruiti da `genera_suoni.py`, non registrati. Chromium imita schermo e tocco dell'iPhone, non Safari. WebKitGTK è della famiglia di Safari, ma **non è l'iPhone**. Per il microfono di un telefono vero e per l'aula vera serve ancora una prova.

## Rilanciare

Servono Google Chrome, `pip install playwright numpy scipy`, `ffmpeg`, `espeak-ng` e, per l'ultima, `webkit2gtk-driver` e `xvfb`.

| Prova | Comando |
| --- | --- |
| Suoni finti (una volta) | `python3 prove/telefono/genera_suoni.py` |
| Soffio | `node prove/telefono/banco_soffio.js` |
| Voce dall'altoparlante | `python3 prove/telefono/livello_voce.py` |
| iPhone e Android finti | `python3 prove/telefono/emula_telefoni.py` |
| Cinque giocatori simulati | `python3 prove/telefono/simula_giocatori.py` |
| Capitoli, ritorno alla mappa, stelle, conferma prima di cancellare | `python3 prove/telefono/capitoli.py` |
| Dopo «Riprova» il mondo torna com'era | `python3 prove/telefono/riprova.py` |
| Tavolo di progetto dei livelli 5, 6 e 7 | `python3 prove/telefono/progetta.py` |
| Livelli 3 e 4 con ogni coppia di risposte del ragazzo | `python3 prove/telefono/simula_giocatori.py --scelte coppie --tipi attento` |
| WebKitGTK | `xvfb-run -a -s "-screen 0 1000x900x24" python3 prove/telefono/webkit.py` |

Gli esiti sono in `risultati/`, le schermate in `/tmp/relax/foto`.

## Il microfono, prima e dopo (25/12/2026, audio sintetico)

*Prima* è la versione 22, *dopo* la 23. Ogni caso: 4 partite, 16 soffi da 4 secondi. Un **falso lungo** è un rumore scambiato per un soffio per almeno 0,8 secondi: il gioco lo conterebbe come un respiro.
La colonna del rumore dice di quanto il soffio è più forte: 12 dB vuol dire quattro volte più ampio, 0 dB vuol dire uguali.

**Rumore già presente** (media dei sette rumori)

| Soffio più forte del rumore di | Soffi riconosciuti, prima → dopo | Falsi allarmi al minuto, prima → dopo | Falsi lunghi al minuto, prima → dopo |
| --- | --- | --- | --- |
| 24 dB | 100% → 100% | 0 → 0 | 0 → 0 |
| 18 dB | 100% → 100% | 10,1 → 0 | 0 → 0 |
| 12 dB | 100% → 100% | 17,5 → 0,2 | 0 → 0 |
| 6 dB | 97% → 98% | 17,4 → 0,5 | 0,3 → 0,1 |
| 3 dB | 35% → 88% | 17,4 → 1 | 0,3 → 0,4 |
| 0 dB | 16% → 84% | 17,5 → 2,8 | 0,3 → 2 |

**Rumore arrivato dopo** (media dei sette rumori)

| Soffio più forte del rumore di | Soffi riconosciuti, prima → dopo | Falsi allarmi al minuto, prima → dopo | Falsi lunghi al minuto, prima → dopo |
| --- | --- | --- | --- |
| 24 dB | 100% → 100% | 0 → 0 | 0 → 0 |
| 18 dB | 100% → 100% | 11,9 → 0 | 0 → 0 |
| 12 dB | 100% → 100% | 26,1 → 0,2 | 7,4 → 0 |
| 6 dB | 100% → 100% | 16,5 → 2,9 | 9,8 → 2,2 |
| 3 dB | 100% → 91% | 14,8 → 5,3 | 9,1 → 4,2 |
| 0 dB | 100% → 72% | 14,4 → 6,9 | 8,8 → 4,7 |

**Rumore per rumore, a 6 dB** (soffio due volte più ampio)

| Rumore | Già presente: riconosciuti | Già presente: falsi al minuto | Arrivato dopo: riconosciuti | Arrivato dopo: falsi al minuto |
| --- | --- | --- | --- | --- |
| ventola | 100% → 100% | 0 → 0 | 100% → 100% | 8,4 → 2,5 |
| classe che parla | 94% → 100% | 0 → 0 | 100% → 100% | 8,4 → 1,7 |
| gruppo vicino | 88% → 100% | 8,4 → 1,7 | 100% → 100% | 16,3 → 3,8 |
| una voce vicina | 100% → 94% | 52 → 1,7 | 100% → 100% | 21,8 → 11,3 |
| applausi | 100% → 100% | 0 → 0 | 100% → 100% | 8,4 → 0,4 |
| colpi sul banco | 100% → 94% | 37,3 → 0 | 100% → 100% | 36,9 → 0 |
| il gioco stesso, dall'altoparlante | 100% → 100% | 24,3 → 0,4 | 100% → 100% | 15,5 → 0,4 |

In una stanza silenziosa, con soffi di quattro forze e di quattro tipi, i riconosciuti passano dall'86% al 100%, senza falsi allarmi: prima si perdevano il fruscio molto debole e il respiro leggerissimo dal naso.

**Dove è peggiorato.** Con un rumore già presente e forte come il soffio (0 dB) i falsi lunghi salgono da 0,3 a 2 al minuto: è il prezzo per sentire l'84% dei soffi invece del 16%. Se il rumore arriva *dopo* la prova del soffio ed è forte quasi quanto il soffio, i riconosciuti scendono sotto il 100% di prima. Quel 100% però ingannava: a 0 dB il vecchio programma credeva per lo più che qualcuno soffiasse. Anche i colpi sul banco, se ci sono già durante la prova, nascondono più soffi (63% a 0 e 3 dB, prima 100%), ma non danno più falsi allarmi.
**Dove resta debole.** Una voce vicina al telefono, forte come il soffio, inganna ancora. Per questo il dito comanda sempre, anche con il microfono acceso.

## La voce dall'altoparlante

Filtro da altoparlante piccolo (300-8000 Hz), 40 frasi di Nicola: la voce sta 23-24 dB sopra musica e mare (traguardo: 20), 11 dB sopra gli effetti più forti, tuono e fanfara (traguardo: 10). Quando la voce parla, il resto si abbassa a un quarto (prima a un terzo circa: 3 dB di differenza). Il volume della voce, e quello della musica quando nessuno parla, non sono cambiati.

## Trovato il 25/12/2026

Su 105 partite simulate una si è fermata: dopo «Riprova» alla fine di una prova a piattaforme la gazzella restava lontana, fuori dallo schermo, e il capitolo dopo non poteva finire. Nel livello 2, nello stesso caso, Ulisse teneva in mano il bastone della prova. Corretti tutti e due; li controlla `riprova.py`.
