# Sviluppo: come è fatto il gioco

Torna a: [documentazione](README.md) · [presentazione del progetto](../README.md)

## Le scelte, e perché

| Scelta | Perché |
| --- | --- |
| HTML, CSS e JavaScript semplice, **nessuna libreria** | Niente da aggiornare, niente che si rompe tra qualche anno |
| **Script classici**, niente moduli e niente caricamenti di file | Il gioco funziona anche aprendo `index.html` da una chiavetta, senza server |
| Il mondo è disegnato su **Canvas 2D**; finestre, testi e pulsanti sono **HTML** | L'HTML si ingrandisce, si legge con la sintesi vocale ed è accessibile |
| **Suoni sintetizzati** con Web Audio | Nessun file audio da gestire |
| Tutti i **testi in un solo file** (`js/testi-it.js`) | Per correggere una frase o tradurre il gioco non si tocca il codice |
| Salvataggio solo sul dispositivo (`localStorage`) | Nessun dato raccolto; se non è disponibile il gioco funziona lo stesso |

## I file

| File | Cosa fa |
| --- | --- |
| `index.html` | La pagina: carica gli script in ordine |
| `css/stile.css` | Lo stile "carta e inchiostro" |
| `js/testi-it.js` | **Tutti i testi** in italiano (livello 1 e parti comuni) |
| `js/testi-livello2.js` | I testi del livello 2 (Ulisse e i venti) |
| `js/impostazioni.js` | Impostazioni e salvataggio |
| `js/voce.js` | Lettura ad alta voce (facoltativa) |
| `js/suoni.js` | Battito, suono di scoperta, tonfo |
| `js/battito.js` | Il battito **simulato** del personaggio: sale, poi torna da solo verso la base |
| `js/pannello.js` | Finestre di racconto e di scelta (restituiscono Promise, così le scene si scrivono in ordine) |
| `js/quaderno.js` | L'**album delle scoperte**: ogni scoperta è una carta da collezionare, con simbolo e codice della roadmap |
| `js/arte.js` | **Tutti i disegni**: cielo, mare, palme, grotta, animali, persone; colori che cambiano con l'ora del giorno |
| `js/mondo.js` | Il motore: telecamera, strati in parallasse, ora del giorno, buio e luci, vista del calore, particelle, tocchi |
| `js/fondale.js` | Il **fondale**: il disegno del ragazzo dietro al livello (da file o da foto del telefono) |
| `js/spettacolo.js` | **Punti, serie, stelle, "Indovina!", sipario** tra le tappe: valgono per tutti i livelli |
| `js/app.js` | L'app sul telefono: installazione, schermo intero, aggiornamenti da GitHub |
| `js/schemi.js` | Gli **schemi** delle spiegazioni (corpo, catena della corsa, riflesso, media, termostato…), a inchiostro con un colore d'accento |
| `js/storia.js` | **La storia sempre chiara**: prologo a immagini, capitolo a ogni tappa (cosa succede nel libro, cosa fai nel gioco), filo della storia con "Sei qui" |
| `js/cartina.js` | Cartina disegnata dal codice (Mediterraneo e Oceano Indiano), con spilli e rotte animate |
| `js/icone.js` | Le icone a colori (cuore, fuoco, gazzella, termometro…): simboli al posto delle frasi |
| `js/didascalia.js` | La riga di testo in basso e la frase fissa in alto ("cosa devo fare") |
| `js/livello1.js` | Il livello 1: oggetti, tappe, scene |
| `js/livello2.js` | Il livello 2: Eolo, l'otre, il respiro, il timone, il polso, il cuore che dorme, la tempesta |
| `js/arte-mare.js` | Disegni del livello 2: nave, mare vicino, isola di Eolo, venti, otre, delfini, gabbiani, meduse, Itaca |
| `js/livelli/avventure-2.js` | Le tre prove platform del livello 2 (porto, scogli, tempesta) |
| `js/soffio.js` | **Il soffio col microfono** (facoltativo): calibrazione con silenzio e soffio di prova, poi «sta soffiando?» e «troppo forte?». Non registra niente |
| `js/sensori.js` | **Inclinazione** del telefono (tempesta) e **polso con la fotocamera** (dito sulla fotocamera, onda e battiti al minuto). Facoltativi, non strumenti medici |
| `js/metriche.js` | Misure per il collaudo automatico (azioni, effetti, premi, fotogrammi): restano nella pagina |
| `prova.html` | **Pagina per provare il gioco**: si sceglie livello, capitolo o prova a piattaforme e si gioca solo quella parte |
| `js/main.js` | Avvio, schermata iniziale, impostazioni |
| `sw.js`, `manifest.webmanifest` | Installazione sul telefono e uso offline quando il gioco è online |
| `strumenti/prepara_fondale.py` | Dalla scansione o foto dei fogli al fondale (PNG con la carta trasparente) |
| `strumenti/guida_striscia.py` | Crea la **guida da stampare** per la striscia del fondale (`documentazione/fondali/livello1-guida.pdf`) |
| `strumenti/qr.py` | Crea il codice QR del gioco (`assets/qr-gioco.png`) |
| `strumenti/test_livello1.py` | Gioca il livello 1 dall'inizio alla fine e segnala errori |
| `strumenti/collaudo.py` | **Collaudo**: gioca i livelli da soli, fotografa, misura e confronta il livello 2 con il livello 1 |
| `strumenti/prestazioni.py` | Fotogrammi al secondo con la CPU 4 volte più lenta, scena per scena |
| `strumenti/kit_prova.py` | Crea il kit da stampare per la prova con i ragazzi (`documentazione/prova-ragazzi/kit-prova.pdf`) |
| `strumenti/lunghezza_risposte.js` | Controlla che la risposta giusta non si riconosca dalla lunghezza (`node strumenti/lunghezza_risposte.js`) |
| `js/capitoli.js` | La scelta dei capitoli dalla mappa, il ritorno ai livelli e le stelle contate una volta per capitolo |
| `strumenti/bot2.py` | Il giocatore automatico del livello 2 (usato da `collaudo.py`) |
| `strumenti/estrai_testi.js` | Scrive tutte le frasi del gioco in un unico elenco JSON (`node strumenti/estrai_testi.js > testi.json`) |
| `strumenti/analisi_didattica.py` | Leggibilità (Gulpease) per capitolo, parole e schermate, posizione della risposta giusta, concetti per capitolo → `documentazione/verifica/analisi.md` (usa `collaudo/risultati.json`) |
| `strumenti/accessibilita.py` | Sul gioco vero, su due telefoni piccoli: misura dei bottoni, testo più piccolo, contrasto WCAG → `documentazione/verifica/accessibilita.json` |
| `strumenti/linguaggio.py` | Cerca esclamazioni, maiuscole urlate, parole enfatiche, superlativi, formule da testo generato, frasi lunghe → `documentazione/verifica/linguaggio.md` |
| `strumenti/simula_domande.py` | Due ragazzi simulati (uno sa, uno tira a indovinare) rispondono a tutte le domande nell'interfaccia vera: ordine casuale (chi quadro su 3700 estrazioni), perché, aiuto, ripasso, conteggio finale → `documentazione/verifica/simula_domande.md` |
| `strumenti/simula_tempo.py` | Ragazzi da 6 anni ad adulti, e con difficoltà, nei giochi veloci (orme, cocchi, ritmo), con e senza «più tempo»: modello con le regole lette dal codice, più le stesse partite nel gioco vero → `documentazione/verifica/simula_tempo.md`. `--modello` per il solo modello |
| `strumenti/analizza_prova.py` | Analizza i risultati del kit della prova (`risultati.csv`): risposte giuste prima e dopo, test del segno per domanda, Wilcoxon sul totale |
| `strumenti/simula_classe.py` | Classi simulate per controllare `analizza_prova.py`: conti su un esempio noto, falsi allarmi, quanti ragazzi servono → `documentazione/verifica/simula_classe.md` |
| `strumenti/voce_testi.py` | Le frasi da dire: chiave (uguale a `js/voce.js`), numeri in lettere, pronunce → `voce/frasi.json` |
| `strumenti/voci.py` | Genera la voce del gioco con Kokoro (`--voce`) o Piper: un file `.m4a` per frase, volume uguagliato, `voce/indice.json`. `--prova` fa suoni finti per collaudare. Vedi [audio](audio.md) |
| `strumenti/fonemi.py` | Dal testo ai fonemi senza accento: dizionario di pronuncia (gruut) per le parole che ha, espeak-ng senza vocali ridotte per le altre; misure «suoni non italiani» e «accordo con il dizionario» |
| `strumenti/prova_voci.py` | Banco di prova: confronta voci e impostazioni sulle stesse 60 frasi (suoni non italiani, dizionario, parole capite, qualità DNSMOS) e prepara frasi d'esempio → `documentazione/verifica/prova_voci.md` |
| `strumenti/ascolta_voce.py` | Fa trascrivere ogni frase a un riconoscitore vocale (Vosk) e segnala quelle capite peggio → `documentazione/verifica/ascolto_voce.md` |
| `strumenti/collaudo_audio.py` | Nel browser: volume e picchi di ogni effetto e della musica, abbassamento sotto la voce, chiavi, copertura della voce, letture nel gioco, registratore con microfono finto → `documentazione/verifica/audio.md` |

## Il fondale: il disegno del ragazzo

**Un livello, un fondale, sempre lo stesso.** Come il fondale di un teatro: sta dietro a tutto il livello, dall'alba alla notte. Davanti, il codice disegna il sentiero, i personaggi, gli oggetti e il primo piano, così il gioco resta leggibile e i personaggi si possono animare.

```
cielo animato (sole, nuvole, stelle)      ← codice: si vede dove il foglio è bianco
FONDALE = il disegno del ragazzo          ← scorre piano, tinto dall'ora del giorno
sentiero, personaggi, oggetti, effetti    ← codice
primo piano (foglie scure)                ← codice
buio della notte, luci del fuoco           ← codice, sopra a tutto
```

**La striscia.** Il formato giusto è una striscia di **5 fogli A4 orizzontali in fila** (148,5 x 21 cm). Copre tutto il livello **alla stessa scala del gioco**: ciò che è disegnato a metà striscia compare a metà livello e scorre insieme al mondo. La **guida da stampare** ([`fondali/livello1-guida.pdf`](fondali/livello1-guida.pdf), creata da `strumenti/guida_striscia.py`) mette su ogni foglio, a matita leggera: il capitolo della storia e l'ora del giorno di quel tratto, la linea del terreno, e a tratteggio il posto degli oggetti che disegna il gioco (grotta, palme, animali), così il paesaggio si costruisce intorno a loro. Strisce più corte funzionano lo stesso (scorrono più piano); con un foglio solo il disegno si ripete a specchio.

**Bianco e nero va benissimo:** il mondo del gioco è a inchiostro, e il disegno a china ci sta dentro senza stonare.

Regole per chi disegna:
- **il cielo si lascia bianco**: diventa trasparente e lì si vede il cielo animato (niente sole né luna: li fa il gioco, e cambiano con l'ora);
- la **striscia bassa** del foglio (gli ultimi 2-3 cm) resta vuota o semplice: lì camminano i personaggi;
- contorni marcati, colori pieni (pennarelli, tempere), niente scritte.

**Due strade per metterlo nel gioco:**

1. **Dal telefono, in classe (subito):** Impostazioni → *Il tuo disegno come fondale* → *Scegli una foto* (si possono scegliere più fogli, da sinistra a destra). Il gioco toglie le ombre della foto, rende trasparente la carta, ravviva i colori e mette il disegno in scena. Le foto restano solo su quel telefono (IndexedDB): non vengono inviate a nessuno.
2. **Per tutti (definitivo):** `python3 strumenti/prepara_fondale.py foglio1.jpg foglio2.jpg foglio3.jpg assets/fondali/livello1.png`, poi in `js/fondale.js` scrivi il percorso in `FONDALI.livello1.file` e carica tutto su GitHub.

In `FONDALI` si regolano anche `alto` e `basso` (la fascia dello schermo occupata dal disegno) e `sostituisce` (quali strati del codice il disegno prende il posto di: isole lontane, mare, giungla).

## Lo spettacolo: punti, stelle, "Indovina!"

Regola: **ogni gesto riuscito fa festa, ogni scoperta ha un premio, ogni esperimento comincia con una scommessa.**

- **Punti e serie** (`Spettacolo.premio`, `serie`, `rompi`): i colpi riusciti di fila moltiplicano i punti e alzano la nota del suono.
- **Stelle** (da 1 a 3) alla fine di ogni tappa, in base ai punti presi rispetto al punteggio pieno (`MASSIMI` in `livello1.js`).
- **"Indovina!"** (`Spettacolo.indovina`): prima dell'esperimento si sceglie cosa succederà (il cuore accelera o rallenta? chi è più caldo?). È il metodo scientifico in piccolo: ipotesi, prova, confronto.
- **Effetti del motore** (`Mondo.scuoti`, `zoom`, `rallenta`, `lampo`, `scritta`, `onda`, `coriandoli`, `sipario`). Con "Meno movimento sullo schermo" scosse, zoom e lampi si riducono.
- **Semi di luce** lungo il sentiero: si raccolgono passandoci sopra.

## L'app sul telefono

`manifest.webmanifest` + `sw.js` + `js/app.js`. L'app installata punta a GitHub Pages; il service worker prende sempre prima la versione in rete e salva una copia per giocare offline. Quando si carica una versione nuova, **alza `VERSIONE` in `sw.js`**: l'app se ne accorge quando torna in primo piano e si aggiorna da sola sulla schermata iniziale.

## Leggere per andare avanti

Il gioco è pieno di stimoli; i momenti di lettura no. Regole:

- **Tempo di lettura:** ogni frase resta da sola il tempo di leggerla (circa 3 parole al secondo, una barra si riempie); solo dopo compare "Tocca per continuare".
- **Domanda di ragionamento:** dopo ogni capitolo e ogni spiegazione c'è una domanda che chiede di **usare** ciò che si è letto in una situazione nuova (non di ripeterlo). Si va avanti solo con la risposta giusta. Se si sbaglia compare un aiuto per ragionare (campo `aiuto`), e si riprova. Le risposte compaiono in ordine casuale. Dopo la risposta giusta compare il perché (campo `perche`) e si va avanti con Avanti. Nel livello 2 alcuni capitoli hanno prima una domanda di ripasso del livello 1 (campo `ripasso`). `Storia.conteggio(T)` dà le risposte giuste al primo colpo, mostrate alla fine del livello.
- **Spiegazioni a schede con schemi** (`Storia.spiega`): come il prologo, una frase per scheda e uno schema che si disegna a passi. Lo schema si costruisce scheda dopo scheda (campo `fino`: quanti pezzi mostrare). Alla fine la domanda. Poi, come premio, la carta dell'album.
- Durante la lettura: sfondo calmo, niente effetti, niente punti che saltano.

## Stile a inchiostro

Il mondo è disegnato su **due tele**:

- la tela del **mondo** (cielo, paesaggio, personaggi): nello stile "inchiostro" un filtro la rende bianco e nero, un velo color carta la scalda, e ogni forma riceve un **contorno nero** come un disegno a china (`preparaContorno` in `mondo.js`);
- la tela del **colore**, sopra: fuoco, cuore e organi, cose da toccare, fiori, semi di luce, effetti, scritte. Il colore indica dove guardare.

Così il disegno a matita o a china del ragazzo e il disegno del codice stanno bene insieme. Nelle impostazioni si può scegliere "Mondo a colori". In ogni livello: ciò che va a colori si disegna in `disegnaColore`, il resto in `disegna`.

## Le prove platform (livello 1, versioni 6 e 7)

- **Motore:** `js/avventura.js`. Comandi a schermo (◀ ▶, salto, bastone) e tastiera; fisica con salto variabile, tolleranza ai bordi, doppio salto con le piume; nemici (granchio, vespa, riccio), buche, piattaforme fisse, mobili e che crollano, muri, rovi, spine, foglie elastiche, cocchi che cadono, fuochi (punti di ripartenza).
- **Livelli:** `js/livelli/avventure-1.js` (bosco, scogliera, notte). Ogni prova dichiara `cuori0` e `corpo`: `["fiato"]`, poi `["fiato","calma"]`, poi `["fiato","calma","calore"]`.
- **Corpo:** il fiato cala correndo e torna fermandosi; un colpo alza l'agitazione (salti più deboli, Hayy trema) che scende se ci si ferma; lontano dai fuochi il calore cala (brividi, poi un cuore perso).
- **Premi e sconfitta:** 3 pezzi di carta per prova aprono una carta d'oro (`oroBosco`, `oroScogliera`, `oroNotte` in `testi-it.js`); senza cuori compare «Hai perso!» e si riprova la prova.
- **Nel livello:** `prova(nome, oro, xDopo)` in `js/livello1.js` cambia scena, gioca, mostra il risultato (con «Riprova la prova») e torna alla scena del livello.
- **Test:** `strumenti/test_avventure.py`; `strumenti/test_livello1.py` gioca anche le prove, fino al traguardo.

## Parole nuove e paesaggio da toccare

- Nelle spiegazioni una scheda `{ parola: "cellula" }` mostra la parola nuova con un disegno (`TESTI.paroleNuove`, schemi omonimi in `js/schemi.js`).
- `tocca(wx, wy)` in `js/livello1.js` fa reagire animali, palme, grotta, sassi, cespugli e cielo; la prima volta ogni cosa dà punti. Durante i giochi di precisione `mondo.noTocchi` lo spegne.

## Regole per i testi

- **Una idea per frase.** Frasi di 3-8 parole; due righe al massimo per volta.
- **Prima il simbolo, poi la parola:** ogni capitolo, carta e scelta ha un'icona.
- Le parole importanti tra `*asterischi*`: il gioco le colora.
- **Libro e gioco separati:** nei capitoli, "Nel libro" dice solo cose che il libro racconta davvero; ciò che è inventato per giocare sta nella riga verde (▶).
- Italiano corretto prima di tutto: accenti (è, perché, più), apostrofi (un'isola, un altro), maiuscole solo dove servono.

## Come tradurre il gioco

1. Copia `js/testi-it.js` in `js/testi-en.js`.
2. Traduci solo i testi tra virgolette, lasciando i nomi a sinistra dei due punti.
3. In `index.html`, carica `js/testi-en.js` al posto di `js/testi-it.js`. Un selettore della lingua si aggiungerà quando servirà.

## Come aggiungere un livello

Copia la struttura di `js/livello1.js`:

- `mondo`: dove stanno le cose (in coordinate del mondo: 1000 di altezza, il suolo a 790);
- le **tappe** (`tappaQualcosa`), scritte come catene di Promise: `Didascalia.mostra(...)`, poi `attivita({...})`, poi `pagina(...)`;
- `attivita` riceve i tocchi (`giu`, `muovi`, `su`), aggiorna ogni fotogramma (`aggiorna`) e può disegnare sopra (`disegnaMondo`, `disegnaSchermo`); finisce con `this.fine()`;
- `luci()` e `calore()` dicono al motore cosa illumina il buio e cosa è caldo.

Ogni livello salva la tappa raggiunta, così si può riprendere dopo aver chiuso il gioco.

## Il livello 2 e le novità del motore

- **Mappa dei livelli** sulla schermata iniziale (`main.js`): due isole da toccare; ogni livello salva i suoi progressi.
- **Sfondo "mare"** (`mondo.js`): una scena con `sfondo: "mare"` non disegna giungla, terreno e primo piano; disegna da sé il lontano (`disegnaLontano`), il fondo (`disegnaFondo`) e l'acqua davanti (`disegnaDavanti`).
- **Prove platform** (`avventura.js`): l'eroe può essere un altro personaggio (`window.EroeAvventura`); nuovi elementi: zattere che galleggiano e affondano un po', raffiche di vento con avviso, ondate da saltare, gabbiani che si tuffano, meduse (non ci si salta sopra), otri come molle, reti da tagliare, ricci di mare, lanterne, lampi che spaventano, pioggia.
- **Il respiro come comando**: nelle prove c'è un tasto in più; tenendolo premuto si espira piano, la calma torna e le raffiche spostano meno; troppa agitazione troppo a lungo fa perdere un cuore. Nei minigiochi del livello 2 il respiro si guida tenendo premuto (aria dentro) e lasciando (aria fuori): i primi respiri misurano il ritmo di chi gioca, poi il cerchio guida un ritmo un po' più lento con l'aria che esce più piano. Dopo 5 secondi di aria trattenuta il gioco dice di lasciare: non si chiede mai di trattenere il fiato a lungo.

## Il collaudo automatico

`python3 strumenti/collaudo.py` (livelli 1 e 2; `2` per uno solo; `--rapido` senza gli altri schermi). Per ogni livello:

1. un giocatore automatico gioca dall'inizio alla fine su un telefono simulato (844×390): risponde alle domande (tre volte sbaglia apposta), tocca, trascina, tiene premuto, salta, respira, guida, conta il polso;
2. a ogni tappa tocca tutto il paesaggio (una griglia di punti) per contare quante cose rispondono;
3. fotografa ogni schermata nuova e monta un **mosaico** (`collaudo/livelloN/mosaico.jpg`);
4. misura 26 voci: parole per schermata e nelle frasi di gioco, testo fuori dallo schermo, tagliato o sotto i 12 px, **parole difficili usate prima di spiegarle**, tipi di azioni, minigiochi diversi, cose del paesaggio che reagiscono, elementi e nemici delle prove, barre del corpo, domande, parole nuove, carte, premi, effetti, particelle, movimento dell'immagine, fotogrammi al secondo, errori JavaScript;
5. scrive `collaudo/rapporto.md` e `collaudo/rapporto.html` con la **pagella** "livello 2 contro livello 1" voce per voce.

Senza `--rapido` mostra anche tutte le schermate di testo su altri tre schermi (667×375, 740×360, 915×412) e ne controlla l'impaginazione.

## La svolta (versione 12, piano in `documentazione/piano-svolta.md`)

- **Misure più serie.** `?seme=N` rende ripetibile il caso; il collaudo misura i fotogrammi con la CPU 4 volte più lenta (soglia 30) e fa un mosaico in grigio sfocato per controllare la leggibilità; `--distratto` aggiunge pause a caso come un ragazzo che si distrae.
- **Fluido ovunque.** Qualità automatica (`Mondo.qualita()`, da 0,4 a 1, ricordata sul telefono): scende se i fotogrammi calano, risale piano. Il buio è disegnato a un quarto della risoluzione; grana della carta e vignetta sono strati CSS; il fondale è già ridotto alla misura dello schermo. Schermo sempre acceso durante il gioco. **Codice di salvataggio** nelle impostazioni per passare i progressi a un altro telefono.
- **Il soffio vero.** `Soffio` legge il microfono sul telefono, senza registrare: prima 2 secondi di silenzio, poi un soffio di prova, e la soglia si adatta al rumore dell'aula. Nel livello 2 il respiro, la vela, la sfida e il tasto «respira» delle prove accettano il soffio; il dito resta sempre possibile. Se si soffia troppo forte il gioco dice «più piano»: lento e leggero.
- **Più gioco.** Planata col respiro nelle prove, salto più facile (tocco anticipato e un attimo di grazia dopo il bordo), un cuore in più dopo due cadute. Tre obiettivi per tappa (finita, senza errori, 3 scoperte) mostrati sotto le stelle e contati sulla mappa. Riposare al timone dà un vantaggio nella tempesta. **Sfida di classe** dalla schermata iniziale: 8 respiri lenti tutti insieme.
- **Una cultura, uno stile.** Livello 1: cornice a stelle andaluse; livello 2: cornice a meandro greco, mondo color terracotta e figure nere con elmo crestato. Musica di sottofondo a tempo col battito: lira pentatonica (greca) o scala simile all'oud (andalusa).
- **Extra.** Nella tempesta si può anche inclinare il telefono (su iPhone il permesso si chiede col primo tocco). Al polso c'è il bottone «Con la fotocamera»: il dito sulla fotocamera posteriore mostra la propria onda e conta i battiti in 20 secondi (torcia accesa dove Android lo permette); se il segnale è debole si torna al polso.
- **Prova con i ragazzi.** Kit stampabile in `documentazione/prova-ragazzi/`.

## Provare un pezzo alla volta (versione 13)

`prova.html` apre il gioco con dei parametri: `index.html?livello=2&tappa=timone` gioca solo il capitolo del timone; `&prova=tempesta` solo la prova a piattaforme; `&sfida=1` la sfida di classe; `&tutto=1` continua fino alla fine del livello; `&salta=1` salta le prove a piattaforme dentro una tappa (lo usano i simulatori); senza `tappa` si parte dal prologo. In questa modalità `Salvataggio` usa una memoria a parte (`respira.prova`) che riparte da zero a ogni apertura e tiene solo le impostazioni vere. I livelli hanno `inizia({ solo: true })` e `provaSola(nome)`.

## Capire subito cosa fare (versione 14)

- **La mano che guida.** Ogni attività può avere `guida()`: restituisce il punto da toccare (nel mondo `{ x, y }`, sullo schermo `{ sx, sy }` oppure un bottone `{ el }`), il gesto (`tocca`, `tieni`, `trascina` con `a`, `lascia`, `gira`) e un'etichetta. `Mondo` disegna un alone dorato sempre acceso sul bersaglio e una mano animata con la scritta del gesto: compare subito, sparisce mentre si tocca e torna dopo 3 secondi senza fare niente. `Mondo.guidaOra()` dice dove indica (lo usano i test).
- **Il testo va avanti solo col dito.** Le frasi che fermano il gioco aspettano un tocco (sopra il fumetto c'è scritto «tocca per andare avanti»); restano automatiche solo le frasi brevi che compaiono mentre si sta già giocando. Anche le stelle a fine capitolo e la carta nuova restano finché non si tocca. Le istruzioni di una prova a piattaforme compaiono prima che la prova parta.
- **La riga del compito** in alto salta quando cambia.
- **Minigiochi rifatti perché fossero meno banali:** le orme della gazzella da toccare prima che spariscano (livello 1); alla festa di Eolo si tocca solo chi è libero e ti guarda; nell'otre si chiudono i venti che non vanno verso Itaca guardando le frecce e la rosa dei venti (non c'è più scritto «Zefiro no»); il nodo si fa girando il dito intorno al collo dell'otre.
- **Grafica:** gazzella sdraiata ridisegnata con contorno (prima spariva nella sabbia), timone con mare a sfumature, schiuma e rocce in luce, pulsante del respiro più grande, bersaglio fisso nel ritmo del cuore, lato da premere illuminato nella tempesta.

## Festa, luce e sfida (versione 15)

- **Fuochi d'artificio veri.** `Mondo.fuochi(n, { x, y, ogni, largo })` lancia razzi con la scia che scoppiano in quattro forme (sfera, anello, salice dorato, doppia corona), con un lampo di luce, l'onda e il botto. Mentre scoppiano il cielo si scurisce un po', come di sera, così le scintille si vedono anche di giorno. Si usano: tre stelle a fine capitolo (6 razzi; con 1 o 2 stelle, 1 o 2 razzi), traguardo delle prove, tutti i semi presi, nuovo record, sfida di classe, finale del livello. Con «movimento ridotto» al massimo 2 razzi e niente lampi.
- **I punti volano nel contatore.** `Mondo.volaVerso()`: dal punto del premio partono delle luci che volano in curva fino al contatore; il numero sale quando arrivano. Premi grandi: anche un lampo morbido (`Mondo.bagliore`). Ogni stella che si accende a fine capitolo fa un lampo.
- **Luce del giorno.** Raggi di sole che si muovono piano e pulviscolo dorato che galleggia (solo di giorno, con qualità alta, mai con movimento ridotto).
- **Prove a piattaforme più vive.** L'eroe si schiaccia quando atterra e si allunga quando salta; polvere quando corre e quando cade. **Catena di semi**: semi presi uno dopo l'altro (entro 1,3 s) valgono 10, 20, 30… fino a 60 punti; **tutti i semi** di una prova danno 100 punti e i fuochi. **Cronometro** in alto e **record** per ogni prova (memoria `respira.record`, vale anche nella pagina di prova): il risultato mostra il tempo, il record di prima o «NUOVO RECORD!».

## Testi: come scriverli

Frasi da dire ad alta voce a un ragazzo di 10-12 anni: soggetto, verbo, complemento. Evitare la formula «parola: spiegazione» con i due punti («Corna: per difendersi»), le coppie a effetto («non è X, è Y») e gli slogan: meglio «Le corna servono a difendersi». Una cosa per frase, ma la frase deve dire tutto quello che serve (chi, che cosa fare, come).

**Risposte delle domande.** Le tre risposte devono essere lunghe più o meno uguali, e quelle sbagliate devono essere credibili. Dopo ogni modifica: `node strumenti/lunghezza_risposte.js`.

## Come provare il gioco

- **A mano:** apri `index.html` in un browser. Per simulare un telefono, usa gli strumenti per sviluppatori del browser (modalità dispositivo, in orizzontale).
- **Collaudo completo:** `python3 strumenti/collaudo.py` (vedi sopra).
- **Test automatico del solo livello 1:** `python3 strumenti/test_livello1.py`. Richiede Python con Playwright e Chrome. Usa il giocatore simulato di `prove/telefono/`: gioca tutto il livello in circa un minuto e fallisce se compare un errore o se resta fermo. Il programma di prima è in `strumenti/superati/`.

- **Livello 3 e giocatori simulati:** `python3 prove/telefono/simula_giocatori.py --tappe 3:notizia,3:buio --tipi attento,lento` gioca le tappe indicate con un orologio accelerato. `--scelte` prende 18 lettere S o N per il livello 3 e dieci cifre per il livello 4. Se una partita si blocca dice in che punto della prova.

## Regole per chi scrive codice qui

- Nomi in italiano, commenti brevi che spiegano il **perché**.
- Nessuna libreria esterna e nessun servizio online.
- Nessuna raccolta di dati, nessuna notifica, nessuna ricompensa a sorpresa per trattenere il giocatore (vedi roadmap, passo M3.6).
- Il battito mostrato è sempre dichiarato **simulato**.
- Ogni nuova pagina del quaderno indica il passo della roadmap che insegna.
