# Ripartire da qui

Questo file serve a riprendere il lavoro **da zero**, con un altro account o in una nuova conversazione con Claude, senza perdere nulla. Tutto ciò che è stato prodotto per il progetto è in questa repository.

**Come usarlo con Claude:** collega la repository `pietrofabbri/relax` alla nuova sessione e scrivi: *«Leggi RIPARTIRE.md e riprendi il progetto da dove è rimasto.»*

Aggiornato al 2 gennaio 2027 (versione 28: domande rifatte, capitoli da riaprire, carte intere, livello 3 più chiaro).

---

## 1. Il progetto in breve

- **Che cosa:** *Respira*, un gioco per smartphone (app web installabile) che insegna a rilassarsi e spiega perché funziona (corpo, nervi, cervello).
- **Per chi:** fino a 12 anni. Tutto deve essere comprensibile a un dodicenne.
- **Contesto:** progetto scolastico di 25 ore con uno studente di quinta (biotecnologie). In classe: storia e diritti umani (20 minuti), poi game design.
- **Struttura:** 7 livelli, ognuno nato da un testo antico di una cultura diversa, collegato a uno o più diritti umani. Sono **giocabili** il livello 1 (*L'isola*, Ḥayy ibn Yaqẓān) e il livello 2 (*Ulisse e i venti*, Odissea libro X); il livello 3 (*Sinuhe e le ombre*) e il livello 4 (*Il campo di mais*); gli altri sono progettati (`documentazione/livelli/`).
- **Gioco pubblicato:** https://pietrofabbri.github.io/relax/ (GitHub Pages dal ramo `main`).
- **Lingua:** italiano; traduzioni previste (tutti i testi del gioco stanno in `js/testi-it.js`).
- **Privacy:** il gioco non raccoglie dati. Non mettere mai dati personali nella repository.

## 2. Mappa della repository

| Percorso | Che cosa contiene | Documentazione |
| --- | --- | --- |
| `index.html`, `css/`, `js/`, `assets/`, `sw.js`, `manifest.webmanifest` | Il gioco | `documentazione/sviluppo.md` |
| `js/livello1.js` | Le tappe del livello 1 | `documentazione/livelli/01-isola-hayy.md` |
| `js/livello3.js`, `js/testi-livello3.js`, `js/arte-deserto.js`, `js/livelli/scelte-3.js`, `js/livelli/avventure-3.js` | Il livello 3: tappe, testi, disegni, le 18 scelte e le prove a piattaforme. `js/comune.js` ha il respiro e il microfono | `documentazione/livelli/03-sinuhe-scelte.md` |
| `js/livello4.js`, `js/testi-livello4.js`, `js/arte-campo.js`, `js/livelli/scelte-4.js`, `js/livelli/avventure-4.js` | Il livello 4: tappe, testi, disegni, le dieci scelte e le prove. `js/regia.js` ha i pezzi comuni che servono anche ai prossimi livelli (muovere i personaggi, pagine, prove, respiri) | `documentazione/livelli/04-popol-vuh-scelte.md` |
| `prove/progetta.html`, `js/livelli/progetto.js` | La pagina con cui il ragazzo progetta i livelli 5, 6 e 7 | `documentazione/livelli/progettare-un-livello.md` |
| `js/avventura.js`, `js/livelli/avventure-1.js` | Motore delle prove platform e le tre prove del livello 1 | sezione 4 qui sotto |
| `js/testi-it.js` | Tutti i testi del gioco (capitoli, domande, spiegazioni, parole nuove, carte) | — |
| `documentazione/didattica/` | Storie, diritti, **roadmap disciplinare v2.1** (144 passi) | `documentazione/didattica/README.md` |
| `documentazione/livelli/` | Schede dei 7 livelli | `documentazione/livelli/README.md` |
| `presentazioni/` | Le tre presentazioni: generatori, file pubblicati, immagini, PDF | `presentazioni/README.md` |
| `testi/hayy/` | Testo di approfondimento su Ḥayy (PDF 12 pagine) e generatore | `testi/hayy/README.md` |
| `strumenti/` | Test automatici, preparazione fondali, QR, ambiente | sezione 5 qui sotto |

## 3. Dove siamo arrivati

### Domande, capitoli, carte e scene (versione 28, 2 gennaio 2027)
Migliorie scelte da Claude guardando i livelli 3 e 4 scena per scena e con i giocatori simulati. Gli appunti di Pietro non erano ancora arrivati.
- **Domande.** In 59 domande su 74 la risposta giusta era la più lunga, e bastava guardare. Ne sono state riscritte 71. `node strumenti/lunghezza_risposte.js` si lamenta se succede di nuovo.
- **Capitoli** (`js/capitoli.js`). Toccando un livello già cominciato si sceglie il capitolo da rigiocare. Dal pannello della storia si torna alla mappa. Le stelle contano una volta sola per capitolo e vale il risultato migliore. «Cancella tutto» chiede conferma. Impostazioni, album e storia fermano il gioco.
- **Carte.** Sui telefoni bassi il testo di 28 carte su 51 era tagliato: in orizzontale ora la carta è larga.
- **Scene.** L'onda di sabbia del livello 3 spariva dopo il primo giro di respiri: ora torna ogni volta e resta in vista. Le scritte «Catena x3, x4…» si danno il cambio (opzione `chiave` di `Mondo.scritta`). Nella tempesta di sabbia la seconda raffica comincia dopo il muretto.
- Prova: `prove/telefono/capitoli.py`.

### Livelli 3 e 4 nella mappa, appunti di chi prova (versione 27)
Dal 26 dicembre 2026 il videogioco lo porta avanti Claude; Pietro ci gioca e dice che cosa migliorare. Le scelte aperte dei livelli 3 e 4 sono state decise (`js/livelli/scelte-3.js`, `scelte-4.js`) e i due livelli sono nella mappa. Le 746 frasi nuove hanno la voce registrata di Nicola.
**Appunti:** aprendo il gioco con `?appunti=1` compare una matita: si scrive che cosa migliorare e il gioco aggiunge da solo il punto (livello, capitolo, frase). «Copia tutti» li copia per incollarli in chat. Restano sul telefono; con `?appunti=0` la matita sparisce. Codice in `js/appunti.js`, prova in `prove/telefono/appunti.py`.

### Gioco: mappa dei livelli (versione 11)
Sulla schermata iniziale, dopo «Gioca», si sceglie l'isola: **livello 1** (Hayy) o **livello 2** (Ulisse). Ognuno salva i suoi progressi.

### Livello 2: Ulisse e i venti (versione 11)
- 10 capitoli dall'*Odissea* (libro X): Eolo, l'otre, il porto, la vela, il timone, il polso, il sonno, la tempesta, il rifiuto, il ritorno.
- **Meccanica nuova: il respiro** (tieni premuto = aria dentro, lascia = aria fuori), con ritmo che si adatta a chi gioca; nelle prove un tasto «respira».
- **Minigiochi:** persone di fiducia da toccare, venti da trascinare nell'otre (Zefiro no), nodo da tenere premuto, vela da gonfiare respirando, timone visto dall'alto con stanchezza e tasto RIPOSA (art. 24), polso contato toccando a ogni battito, ritmo del cuore che dorme, nave da tenere dritta nella tempesta, venti da calmare espirando piano fino a Itaca (art. 13).
- **Tre prove platform sul mare:** il porto, gli scogli, la tempesta (zattere, raffiche, ondate, gabbiani, meduse, otri-molla, reti, lanterne, lampi, pioggia, freddo).
- Scheda completa: `documentazione/livelli/02-mare-dei-venti-ulisse.md`, sezione 11.

### Piano per la svolta (14 dicembre 2026): applicato, versione 12
Indagine su grafica, gioco, testing, portabilità, innovazione e divertimento, con piano in 7 passi: `documentazione/piano-svolta.md`. Tutti i 7 passi sono nel gioco (riassunto in `documentazione/sviluppo.md`, sezione «La svolta»): qualità automatica e codice di salvataggio, soffio col microfono, planata e obiettivi, sfida di classe, stile greco e andaluso con musica, inclinazione nella tempesta, polso con la fotocamera. **Manca la prova vera con 5-8 ragazzi** (kit da stampare in `documentazione/prova-ragazzi/`) e la prova su telefoni veri (microfono in aula rumorosa, iPhone).

### Prova di un pezzo alla volta e testi riscritti (versione 13)
`prova.html` (anche su GitHub Pages) permette di giocare qualsiasi capitolo, prova a piattaforme o la sfida di classe, senza toccare i progressi veri. I testi dei due livelli sono stati riscritti in italiano più naturale, senza la formula «parola: spiegazione» (regole in `documentazione/sviluppo.md`, «Testi: come scriverli»).

### Gioco più chiaro (versione 14)
Mano che guida in ogni minigioco, testi che vanno avanti solo col dito, minigiochi meno banali (orme, festa di Eolo, venti con la rosa dei venti, nodo da girare): dettagli in `documentazione/sviluppo.md`, «Capire subito cosa fare».

### Festa, luce e sfida (versione 15)
Fuochi d'artificio veri, punti che volano nel contatore, raggi di sole e pulviscolo, eroe che si schiaccia e si allunga, catena di semi, cronometro e record per ogni prova: dettagli in `documentazione/sviluppo.md`, «Festa, luce e sfida».

### Verifica scientifica, didattica e narrativa (versione 16)
Controllo di scienza, storia, gradualità, accessibilità e linguaggio, con fonti: `documentazione/verifica/verifica.md` (stesso testo del documento «Respira: verifica scientifica, didattica e narrativa» su claude.ai). Corretti: fuoco dalle canne sfregate dal vento (non da un fulmine, come nel libro), 6 punti di scienza, data dell'Odissea, domanda su Eolo, Euriloco al timone dichiarato come scelta del gioco, risposte in ordine casuale, linguaggio senza esclamazioni e maiuscole urlate, contrasto e misura del testo. Strumenti nuovi: `estrai_testi.js`, `analisi_didattica.py`, `accessibilita.py`, `linguaggio.py`. 

### Migliorie dalla verifica (versione 17)
Ogni domanda ha un «Perché» dopo la risposta giusta (campo `perche`, si va avanti con il bottone Avanti). Il livello 2 ha 4 domande di ripasso del livello 1 (campo `ripasso` nei capitoli, mostrata prima della domanda del capitolo). Alla fine di ogni livello: «Domande giuste al primo colpo: X su Y» (salvato in `progressi.risposte`). Capitolo dei cocchi più leggero: la sinapsi resta solo nella carta, la spiegazione della media è passata all'inizio della misura del battito. Impostazione «Più tempo nei giochi veloci» (`piuTempo`): orme più lunghe, cocchi più lenti, finestra del ritmo più larga; la guida del respiro non cambia. Kit della prova con 6 domande prima e dopo. Da fare: prova con una classe; prova su telefoni veri; lettura ad alta voce.

### Simulatori (versione 18)
`strumenti/simula_domande.py` (ragazzi che sanno o tirano a indovinare, nell'interfaccia vera), `strumenti/simula_tempo.py` (ragazzi da 6 anni ad adulti nei giochi veloci, con e senza «più tempo»; `--modello` per il solo modello), `strumenti/analizza_prova.py` (analisi dei risultati del kit, `risultati.csv`) e `strumenti/simula_classe.py` (classi simulate per provarla). Risultati in `documentazione/verifica/simula_*.md`. Corretti grazie ai simulatori: il conteggio finale ora include le domande di ripasso; il ritmo mostrava 15 battiti e ne contava 14; i giudizi dei cocchi erano da adulti (ora 300/400/600 ms, «Con calma», e una frase sull'età). Per la prova servono almeno 12 ragazzi per dire se si impara. Parametro di prova `&salta=1`: salta le corse a piattaforme dentro una tappa.

### Prove al posto del telefono (versione 23, 25 dicembre)
Soffio riconosciuto anche con rumore, aiuti che arrivano solo dopo errori ripetuti, schermi bassi e verticali, telefonate e memoria piena. Provato solo con simulatori e audio sintetico: comandi, risultati e limiti in [prove/telefono/README.md](prove/telefono/README.md).

### Audio (versione 22)
Tutto in [documentazione/audio.md](documentazione/audio.md). Tre voci pre-generate, scelte in Impostazioni → «Voce del gioco»: **Nicola** (Kokoro, maschile, pronuncia corretta; predefinita, scelta dall'utente con la prova d'ascolto alla cieca), **Paola** (Piper, madrelingua) e **Sara** (Kokoro, leggero accento inglese). Elenco in `voce/voci.json`, file in `voce/<cartella>/` con il loro `indice.json` (+ `.js` per la chiavetta). Pulsante con l'altoparlante sempre in alto a destra (`#btn-voce`, sopra pannelli e prove): accende e spegne la voce. Rifare le voci: `strumenti/voci.py` (vedi audio.md; Paola 2 minuti, Sara circa 90). Controlli: `strumenti/prova_voci.py` (banco di prova), `strumenti/ascolta_voce.py --voce <cartella>` (Vosk), `strumenti/collaudo_audio.py`. Prova d'ascolto alla cieca: https://claude.ai/artifact/FKq8GZx96f7qgBRysn85aV. Registratore: `registra.html`.

### Collaudo automatico
`python3 strumenti/collaudo.py` gioca i livelli da solo, fotografa, misura 26 voci e scrive la pagella «livello 2 contro livello 1» in `collaudo/rapporto.md` (dettagli in `documentazione/sviluppo.md`). Correzioni al livello 1 trovate dal collaudo: carta «Neuroni e riflessi» che usciva dallo schermo, numeri del filo della storia a 10 px, avviso iniziale troppo piccolo.

### Gioco (livello 1, versione 7)
- 9 capitoli. Ognuno alterna: **capitolo** (due righe della storia + domanda di ragionamento con aiuto), **prova**, **schema** animato del corpo, **domanda**, **carta** dell'album.
- **Tre prove platform** (stile Super Mario), graduali: *il bosco* (facile, 5 cuori), *la scogliera* (media, 4 cuori), *la notte dei fuochi* (più difficile, con aiuti). Si può perdere e si riprova la prova.
- **Il corpo da controllare cresce di prova in prova:** fiato → fiato + calma (colpito ti agiti: fermati e respira) → fiato + calma + calore (lontano dai fuochi hai freddo).
- **Premi veri:** 3 pezzi di carta per prova aprono una carta d'oro; domanda giusta al primo colpo = 60 punti e bollino.
- **Parole nuove spiegate prima di usarle**, con disegno: cellula, zuccheri, ossigeno, evaporare, millesimo di secondo. Schema **cuore e polmoni** come unico giro.
- **Paesaggio da toccare** (animali, palme, grotta, sassi, cespugli, cielo).
- Stile a inchiostro (bianco e nero su carta, colore solo dove conta); fondale disegnabile dallo studente (striscia).
- Adattato agli smartphone piccoli (667×375): titolo su una riga, domande che stanno nello schermo.

### Presentazioni (artifact Slides su claude.ai)
| Presentazione | Slide | Link (account originale) |
| --- | --- | --- |
| Ḥayy ibn Yaqẓān: riferimenti letterari e diritti umani | 52 | https://claude.ai/artifact/MWjxVprbEfePH5ADPawYLu |
| Respira: organizzazione del lavoro | 20 | https://claude.ai/artifact/GbhX6y7dsoVYMNp3c4Ugen |
| Respira: roadmap disciplinare | 40 | https://claude.ai/artifact/TJCEYzrnxQ77RApr8YdHmv |

Elenco completo di tutti gli artifact del progetto (anche documenti e pagine): [documentazione/artefatti.md](documentazione/artefatti.md).

Gli artifact appartengono all'account originale: da un altro account **potrebbero non essere accessibili**. Per questo la repository contiene **tutti i file pubblicati** (`presentazioni/progetti/`), le immagini, i generatori e i **PDF** (`presentazioni/pdf/`). Come ricrearle in un nuovo account: `presentazioni/README.md`.

### Testo di approfondimento
`testi/hayy/Hayy ibn Yaqzan - la storia e i diritti umani.pdf`: storia, contesto, temi, fortuna del libro, diritti umani con testo integrale degli articoli, note a piè di pagina; il gioco solo nell'ultimo capitolo.

## 4. Preferenze e regole stabilite (rispettarle sempre)

### Presentazioni e testi
- **Toni neutri e formali**; non devono sembrare fatte da un'intelligenza artificiale: niente emoji, niente frecce decorative, niente punto centrale come separatore, niente frasi a effetto, niente slide «come leggere queste slide».
- **Non menzionare mai lo studente** nelle slide.
- **Testi leggibili:** grassetti, a capo, una idea per slide; un **glossario** (titolo «Glossario», forma «**Termine**. Definizione.») per le parole nuove.
- **Un elemento visivo per slide** (mappa, illustrazione, schermata); niente fotografie disponibili nell'ambiente di lavoro: mappe disegnate in codice e illustrazioni del gioco.
- **Niente colonne con disegni nelle tabelle** (richiesta esplicita).
- **Immagini con larghezza e altezza esplicite**, altrimenti nel visualizzatore Slides coprono il testo.
- **Diritti umani:** nella presentazione su Ḥayy si usano DUDU artt. 1, 26, 19, 27 e Costituzione artt. 3, 33. **Tolti su richiesta:** Convenzione ONU sui diritti dell'infanzia (artt. 28, 29, 12, 13, 31) e Costituzione art. 34. La Convenzione resta invece nella roadmap disciplinare (M2.6 e M4.5, decisione del 22/12/2026). Collegamento all'art. 27 formulato così: «Ḥayy arriva da solo a vere scoperte sulla natura. Sull'isola abitata prova a condividerle: il sapere e i suoi benefici diventano di tutti.»
- **Collegamenti «tematici»:** premettere sempre che nel XII secolo i diritti umani non esistevano (evitare l'anacronismo); etichette diretto / indiretto / contesto.
- Nel testo su Ḥayy: **prima la storia, il gioco tutto in fondo**.
- L'utente modifica a mano le slide nell'editor: **prima di ripubblicare, leggere sempre le sue modifiche** (vedi `presentazioni/README.md`) e riportarle nei generatori.

### Gioco
- Più gioco e meno testo; **più pirotecnia**; tutto **graduale**; ogni parola nuova spiegata **prima** di essere usata; domande di **ragionamento**, non mnemoniche.
- Si deve poter **perdere** (difficile ma possibile); i premi devono essere **guadagnati**.
- La gestione del corpo (e poi delle emozioni) si **arricchisce di livello in livello**: l'utente lo ha apprezzato, proseguire su questa linea nei livelli 2-7.
- Prove platform: già rese più facili una volta; mantenere la gradualità.
- Il gioco deve stare bene sugli smartphone (anche piccoli).

### Settimana di lavoro (come comunicato nelle slide)
Martedì sera esce la nuova versione → a casa si prova sul telefono e si disegna → in classe: prima si rivedono insieme le correzioni, poi 20 minuti di storia e diritti umani, poi game design (introdotto gradualmente).

### Git
- Commit in italiano; in coda ai messaggi le righe di attribuzione richieste dall'ambiente.
- Pubblicazione: `git push origin main` (GitHub Pages si aggiorna da solo). Dopo modifiche al gioco, alzare `VERSIONE` in `sw.js` (ora `respira-v11`).

## 5. Come lavorare (comandi)

```sh
sh strumenti/prepara_ambiente.sh          # una volta: collega i percorsi usati dagli script
python3 strumenti/collaudo.py              # gioca e misura i livelli 1 e 2 (~20 min, più gli altri schermi); rapporto in collaudo/
python3 strumenti/collaudo.py 2 --rapido   # solo il livello 2, solo il telefono principale (~10 min)
python3 strumenti/prestazioni.py 1 2       # fotogrammi con CPU 4 volte più lenta
python3 strumenti/kit_prova.py             # rigenera il kit per la prova con i ragazzi
python3 strumenti/test_livello1.py         # gioca tutto il livello 1 da solo (circa 1 minuto)
python3 strumenti/test_avventure.py        # prova le tre prove platform
# soffio, voce, telefoni finti, giocatori simulati, WebKitGTK: vedi prove/telefono/README.md
python3 strumenti/test_mobile.py           # schermate su 667x375, 844x390, 375x667
```
Servono Python 3 con Playwright e Google Chrome in `/usr/bin/google-chrome`.

## 6. Questioni aperte

- **Edizione italiana** di *Ḥayy ibn Yaqẓān*: da verificare in SBN (nelle slide e nel testo è citato solo il titolo *Il filosofo autodidatta*).
- **Traduzione olandese di Bouwmeester (1672)**: data non confermata da una fonte; nel testo è citata solo «una traduzione olandese».
- **Testi DUDU** nel PDF: confronto parola per parola con il sito del Senato consigliato prima della distribuzione.
- **Caratteri dei PDF**: generati con Lora e un carattere senza grazie di sistema (EB Garamond e Public Sans non scaricabili nell'ambiente); per i caratteri esatti esportare dagli artifact.
- **Roadmap disciplinare**: bozza da rivedere con un docente di scienze.
- **Da provare su telefoni veri:** soffio in aula rumorosa, inclinazione e permesso su iPhone, polso con la fotocamera (la torcia si accende solo su alcuni Android).
- **Livelli 3-7**: progettati sulla carta, da realizzare (il livello 2 è fatto); proseguire con prove platform graduali e controllo del corpo/emozioni sempre più ricco.
