# L'audio del gioco

[← Documentazione](README.md) · [Sviluppo](sviluppo.md) · [Collaudo dell'audio](verifica/audio.md)

Il gioco ha tre parti audio: la **voce** che legge i testi, gli **effetti** (premi, salti, vento, fuoco) e la **musica** con il rumore del mare. Effetti e musica sono sintetizzati dal telefono mentre si gioca. La voce è fatta di file audio preparati prima, uno per frase.

## La voce

### Da dove viene

Per ogni frase il gioco (`js/voce.js`) cerca, in quest'ordine:

1. **la vostra voce**, se l'avete registrata con `registra.html`;
2. **la voce del gioco** scelta nelle impostazioni: un file audio per frase, in `voce/<voce>/` (l'elenco delle voci è in `voce/voci.json`);
3. per le frasi con un numero dentro («72 battiti al minuto»), **i pezzi**: la parte fissa e il numero, uno dopo l'altro (ci sono tutti i numeri da 0 a 1200);
4. se manca qualcosa, **la voce del telefono**, scegliendo la migliore italiana che c'è (prima quelle «naturali» o «migliorate», mai quelle compatte).

Ogni frase si riconosce dalla sua **chiave**: un'impronta (FNV-1a a 32 bit) del testo senza formattazione. La stessa funzione è in `js/voce.js` e in `strumenti/voce_testi.py`, e il collaudo controlla che diano lo stesso risultato per tutte le frasi.

Mentre la voce parla, musica ed effetti si abbassano di circa 7 dB. Un tocco per andare avanti ferma la voce.

### Il pulsante della voce e le due voci

In alto a destra c'è sempre un **pulsante con l'altoparlante**: giallo quando la voce è accesa, barrato quando è spenta. Resta sopra a tutto, anche sopra pannelli, schede dei capitoli e prove, e spegnendolo la voce tace subito. È la stessa cosa di «Lettura ad alta voce» nelle impostazioni.

Nelle impostazioni, in «Voce del gioco», si sceglie tra tre voci (toccandole si sentono):

- **Nicola** (predefinita): voce maschile Kokoro, con la pronuncia corretta dal dizionario. Scelta con la prova d'ascolto alla cieca tra cinque versioni.
- **Paola**: voce Piper di una parlante italiana madrelingua, con la pronuncia corretta dal dizionario. Nessun accento straniero; un po' meno pulita.
- **Sara**: voce Kokoro femminile, pulita, ma con un leggero accento inglese (i modelli Kokoro sono addestrati soprattutto in inglese).

Si scarica solo la voce scelta.

**Da una chiavetta** (il gioco aperto come file, senza server) il browser non lascia leggere i file con `fetch`: l'indice si carica come script (`voce/indice.js`, scritto dal generatore insieme a `indice.json`) e le frasi si suonano con l'elemento `<audio>`. Funziona allo stesso modo; la voce passa fuori dal mixer, ma la musica si abbassa lo stesso.

### Che cosa viene letto

Con «Lettura ad alta voce» accesa nelle impostazioni vengono letti le didascalie, le pagine del pannello, il prologo, le schede dei capitoli (titolo, righe del libro, che cosa si fa), le spiegazioni e le parole nuove, le domande con le risposte nell'ordine in cui si vedono, gli aiuti e i perché. La domanda aspetta che finisca la lettura del capitolo.

Anche con la lettura spenta, l'**altoparlante** accanto a ogni didascalia la legge a richiesta: utile in classe, quando venti telefoni che parlano insieme sarebbero troppi.

### Come è fatta la voce del gioco

- **Motore:** [Kokoro-82M](https://github.com/hexgrad/kokoro) (licenza Apache 2.0), una sintesi vocale neurale che funziona senza internet. Si usa il modello ONNX quantizzato (q8, 92 MB), eseguito direttamente con onnxruntime.
- **Voce:** «Sara» (`if_sara`), una delle due voci italiane di Kokoro. L'altra è «Nicola» (`im_nicola`, maschile).
- **Da dove vengono i file:** il modello dal pacchetto npm `kokoro-q8-shards`, che è il `model_quantized.onnx` di onnx-community diviso in 6 pezzi; le voci dal pacchetto npm `kokoro-js` del progetto Kokoro. Le impronte SHA-256 coincidono con quelle dei file originali (`fbae9257…` il modello, `409b6924…` Sara).
- **Pronuncia:** `strumenti/fonemi.py`. Per ogni parola che sta nel dizionario di pronuncia italiano di [gruut](https://github.com/rhasspy/gruut) (circa 29.500 parole, licenza MIT) si usano il suo accento e le sue vocali aperte e chiuse (bène/sóle, nòtte/bócca). Per le altre parole si usa espeak-ng, ma senza le vocali ridotte [ɪ] [ʊ] che fanno sentire un accento del Sud («paˈʊra» diventa «paˈura»). Articoli e preposizioni restano senza accento. Prima di questa correzione la voce aveva 164 suoni non italiani su 60 frasi e solo l'84% delle parole pronunciate come nel dizionario; ora 0 e 100%.
- **Numeri e nomi:** `strumenti/voce_testi.py` scrive i numeri in lettere («100.000» → «centomila», «200-300 ms» → «tra duecento e trecento millisecondi»). «Hayy» si legge «Hài», con l'h aspirata (scritto «Hai» si confonderebbe con il verbo).
- **Velocità:** un po' più lenta del normale (`--lento 1.1`), pensata per ragazzi.
- **File:** AAC (`.m4a`, mono, 48 kbit/s), che si sente su tutti i telefoni, iPhone compresi. Ogni file si scarica la prima volta che serve e poi resta nel telefono (una cache a parte, che non si svuota quando esce una versione nuova del gioco).

### Il confronto tra le voci

La prima voce era Piper «Paola». Si sentiva «un po' sporca, con un leggero accento napoletano». Il banco di prova `strumenti/prova_voci.py` ha confrontato le versioni sulle stesse 60 frasi del gioco ([risultati](verifica/prova_voci.md)):

| Voce | Suoni non italiani | Pronuncia come il dizionario | Parole capite | Pulizia (DNSMOS) |
| --- | --- | --- | --- | --- |
| Piper Paola, com'era | 164 | 84% | 87% | 3,55 |
| Piper Paola, pronuncia corretta | 0 | 100% | 88% | 3,59 |
| Kokoro Sara, pronuncia corretta | 0 | 100% | 95% | 3,65 |
| Kokoro Nicola, pronuncia corretta | 0 | 100% | 95% | 3,62 |

L'accento veniva dai fonemi di espeak-ng, ed è stato corretto per qualsiasi voce. Lo «sporco» invece veniva dal modello di Piper: non cambiava né con meno variabilità della voce, né senza compressione dei file, né con filtri (passa-basso, riduzione del rumore, equalizzazione). Con Kokoro il riconoscitore vocale capisce il 95% delle parole invece dell'87%. Ascoltata, Sara ha un leggero accento inglese. Nella prova d'ascolto alla cieca (le cinque versioni con lettere mescolate) la preferita è stata Nicola, che è diventata la voce predefinita; Paola e Sara restano scegliabili.

### Rifare la voce

Dopo aver cambiato dei testi:

```bash
pip install piper-tts num2words gruut gruut-lang-it onnxruntime
python3 strumenti/voci.py --modello strumenti/modelli/it_IT-paola-medium.onnx --lento 1.2 --nome Paola --predefinita
python3 strumenti/voci.py --modello strumenti/modelli/kokoro-v1.0-q8.onnx --voce strumenti/modelli/if_sara.bin --nome Sara
python3 strumenti/voci.py --modello strumenti/modelli/kokoro-v1.0-q8.onnx --voce strumenti/modelli/im_nicola.bin --nome Nicola --predefinita
python3 strumenti/ascolta_voce.py        # controllo con il riconoscitore vocale
python3 strumenti/collaudo_audio.py      # collaudo nel browser
```

Il generatore rifà solo le frasi nuove o cambiate (tutte, se cambiano velocità o correzioni dei fonemi) e toglie i file delle frasi che non ci sono più. I modelli non stanno nel repository: vanno in `strumenti/modelli/`. Kokoro: unire i 6 pezzi del pacchetto npm `kokoro-q8-shards` in `kokoro-v1.0-q8.onnx` (`npm pack kokoro-q8-shards`, poi `cat kokoro-q8.part{0..5}.bin`), e copiare `voices/if_sara.bin` dal pacchetto npm `kokoro-js`. Su un computer con 2 core Paola richiede 2 minuti, Sara e Nicola circa un'ora e mezza ciascuna (la voce `im_nicola.bin` viene dallo stesso pacchetto `kokoro-js`). Piper Paola si scarica dal [catalogo delle voci Piper](https://huggingface.co/rhasspy/piper-voices/tree/main/it/it_IT/paola/medium).

### Come si controlla senza ascoltare 2000 frasi

`strumenti/ascolta_voce.py` fa trascrivere ogni frase da un riconoscitore vocale libero ([Vosk](https://alphacephei.com/vosk/), modello italiano piccolo, licenza Apache 2.0) e confronta la trascrizione con il testo. Il riconoscitore è piccolo e sbaglia anche con voci vere: serve a trovare le frasi **molto peggiori** delle altre. Così sono stati trovati «Hayy» letto come il verbo e la z di «gazzella».

`strumenti/prova_voci.py` confronta più voci o impostazioni sulle stesse frasi con quattro misure: suoni non italiani, accordo con il dizionario, parole capite, qualità DNSMOS (un modello di Microsoft che stima il giudizio di un ascoltatore, pacchetto `speechmos`). Prepara anche le frasi d'esempio da ascoltare. Risultati: [ascolto della voce](verifica/ascolto_voce.md).

## Le vostre voci (`registra.html`)

Ragazzi o insegnanti possono dare la propria voce al gioco, frase per frase. È un buon lavoro di classe: si legge ad alta voce, si ascolta, si rifà.

- Si sceglie una parte (livello 1, livello 2, tutto il gioco, numeri) e si preme «Registra in fila»: compare una frase grande; si tiene premuto il bottone mentre si legge e si lascia alla fine. La registrazione si riascolta subito e si passa alla frase dopo.
- Il gioco taglia il silenzio all'inizio e alla fine e uguaglia il volume.
- **Le registrazioni restano su quel telefono** (IndexedDB) e non vengono inviate a nessuno. Il microfono è acceso solo mentre si tiene premuto.
- «Salva in un file» crea `respira-voci.json`; «Carica da un file» lo porta su un altro telefono. Così una classe può registrare su un telefono e distribuire le voci a tutti.
- Le frasi registrate prendono il posto della voce del gioco; le altre restano con la voce del gioco.

## Effetti e musica (`js/suoni.js`)

Tutto è sintetizzato con Web Audio: nessun file da scaricare.

- **Mixer:** tre canali (effetti, musica e ambiente, voce) → compressore → limitatore. Il compressore tiene insieme i volumi, il limitatore impedisce che i suoni forti gracchino. Un riverbero generato (rumore che si spegne in 2 secondi) dà spazio a effetti e musica.
- **Musica:** una nota ogni due battiti del cuore, sulla scala della cultura del livello. Per Ulisse una lira (corda pizzicata, scala pentatonica), per Hayy un liuto con un tamburo a cornice leggero (scala con il secondo grado abbassato). Sotto, un bordone basso che «respira». Quando il battito rallenta, rallenta anche la musica.
- **Ambiente:** il mare, un'onda ogni 7 secondi circa, nei due livelli.
- **Effetti:** corde pizzicate per premi e scoperte, scoppiettii per il fuoco, vento con un fischio leggero, battito con la «pelle» del tamburo.
- **Impostazioni:** «Suoni» spegne tutto; «Musica e rumore del mare» spegne solo musica e mare.

Il collaudo misura ogni suono senza altoparlanti (in un `OfflineAudioContext`): nessun suono supera 0 dB, gli effetti stanno entro 18 dB l'uno dall'altro e la musica scende quando parla la voce. Risultati: [collaudo dell'audio](verifica/audio.md).

### Frasi dei livelli 3 e 4 (26 dicembre 2026)

Le 746 frasi nuove sono registrate con la voce predefinita, Nicola. Con Sara e Paola quelle frasi le legge la voce del telefono, finché non si rigenerano. Controllo con un riconoscitore vocale (Whisper small, in italiano): somiglianza media tra testo e trascrizione 97%; le differenze stanno quasi solo nelle parole isolate e corte, che il riconoscitore indovina male anche quando sono dette bene. Il controllo ha trovato due nomi maya letti male, corretti in `strumenti/voce_testi.py`: Xmucane e K'iche'.
