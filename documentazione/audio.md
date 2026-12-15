# L'audio del gioco

[← Documentazione](README.md) · [Sviluppo](sviluppo.md) · [Collaudo dell'audio](verifica/audio.md)

Il gioco ha tre parti audio: la **voce** che legge i testi, gli **effetti** (premi, salti, vento, fuoco) e la **musica** con il rumore del mare. Effetti e musica sono sintetizzati dal telefono mentre si gioca. La voce è fatta di file audio preparati prima, uno per frase.

## La voce

### Da dove viene

Per ogni frase il gioco (`js/voce.js`) cerca, in quest'ordine:

1. **la vostra voce**, se l'avete registrata con `registra.html`;
2. **la voce del gioco**: un file audio per frase, in `voce/it_IT-paola-medium/`;
3. per le frasi con un numero dentro («72 battiti al minuto»), **i pezzi**: la parte fissa e il numero, uno dopo l'altro (ci sono tutti i numeri da 0 a 1200);
4. se manca qualcosa, **la voce del telefono**, scegliendo la migliore italiana che c'è (prima quelle «naturali» o «migliorate», mai quelle compatte).

Ogni frase si riconosce dalla sua **chiave**: un'impronta (FNV-1a a 32 bit) del testo senza formattazione. La stessa funzione è in `js/voce.js` e in `strumenti/voce_testi.py`, e il collaudo controlla che diano lo stesso risultato per tutte le frasi.

Mentre la voce parla, musica ed effetti si abbassano di circa 7 dB. Un tocco per andare avanti ferma la voce.

**Da una chiavetta** (il gioco aperto come file, senza server) il browser non lascia leggere i file con `fetch`: l'indice si carica come script (`voce/indice.js`, scritto dal generatore insieme a `indice.json`) e le frasi si suonano con l'elemento `<audio>`. Funziona allo stesso modo; la voce passa fuori dal mixer, ma la musica si abbassa lo stesso.

### Che cosa viene letto

Con «Lettura ad alta voce» accesa nelle impostazioni vengono letti le didascalie, le pagine del pannello, il prologo, le schede dei capitoli (titolo, righe del libro, che cosa si fa), le spiegazioni e le parole nuove, le domande con le risposte nell'ordine in cui si vedono, gli aiuti e i perché. La domanda aspetta che finisca la lettura del capitolo.

Anche con la lettura spenta, l'**altoparlante** accanto a ogni didascalia la legge a richiesta: utile in classe, quando venti telefoni che parlano insieme sarebbero troppi.

### Come è fatta la voce del gioco

- **Motore:** [Piper](https://github.com/rhasspy/piper) (licenza MIT), una sintesi vocale neurale che funziona senza internet.
- **Voce:** «Paola» (`it_IT-paola-medium`). La sua autrice ha registrato la propria voce leggendo più di mille frasi e ha pubblicato il modello con licenza CC0 ([discussione](https://huggingface.co/rhasspy/piper-voices/discussions/14), [modello](https://huggingface.co/paolapersico1/Piper-TTS-Italian)). Il file del modello usato ha la stessa impronta SHA-256 di quello del catalogo ufficiale delle voci Piper (`6fc918b5…`).
- **Velocità:** un po' più lenta del normale (`--lento 1.2`, circa 14 caratteri al secondo), pensata per ragazzi.
- **Pronuncia:** prima della voce, `strumenti/voce_testi.py` scrive i numeri in lettere («100.000» → «centomila», «200-300 ms» → «tra duecento e trecento millisecondi») e corregge le parole che il fonetizzatore sbaglia: «Hayy» si legge «Hài», con l'h aspirata, perché scritto «Hai» si confonderebbe con il verbo; in «gazzella» la z è sonora, come in «azzurro» (correzione sui fonemi in `strumenti/voci.py`).
- **File:** AAC (`.m4a`, mono, 40 kbit/s), che si sente su tutti i telefoni, iPhone compresi. In tutto circa 2000 file, 53 minuti, 19 MB. Ogni file si scarica la prima volta che serve e poi resta nel telefono (una cache a parte, che non si svuota quando esce una versione nuova del gioco).

### Rifare la voce

Dopo aver cambiato dei testi:

```bash
pip install piper-tts num2words
python3 strumenti/voci.py --modello strumenti/modelli/it_IT-paola-medium.onnx
python3 strumenti/ascolta_voce.py        # controllo con il riconoscitore vocale
python3 strumenti/collaudo_audio.py      # collaudo nel browser
```

Il generatore rifà solo le frasi nuove o cambiate (tutte, se cambiano velocità o correzioni dei fonemi) e toglie i file delle frasi che non ci sono più. I modelli delle voci non stanno nel repository: si scaricano dal [catalogo delle voci Piper](https://huggingface.co/rhasspy/piper-voices/tree/main/it/it_IT) e si mettono in `strumenti/modelli/`.

### Come si controlla senza ascoltare 2000 frasi

`strumenti/ascolta_voce.py` fa trascrivere ogni frase da un riconoscitore vocale libero ([Vosk](https://alphacephei.com/vosk/), modello italiano piccolo, licenza Apache 2.0) e confronta la trascrizione con il testo. Il riconoscitore è piccolo e sbaglia anche con voci vere: serve a trovare le frasi **molto peggiori** delle altre. Così sono stati trovati i due errori di pronuncia corretti sopra. Risultati: [ascolto della voce](verifica/ascolto_voce.md).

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
