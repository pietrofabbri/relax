# Progettare i livelli 5, 6 e 7

Torna a: [indice dei livelli](README.md) · Schede: [livello 5](05-vulcano-maui.md) · [livello 6](06-palazzo-del-mare-urashima.md) · [livello 7](07-finale-sundiata.md)

*Preparato il 25 dicembre 2026. Serve al ragazzo per progettare gli ultimi tre livelli e a chi lo accompagna. Nessuna scelta è già presa.*

## La pagina

Si apre `prove/progetta.html`, anche dal pulsante "Progetta un livello" di `prova.html`. Funziona senza rete, sul telefono e sul computer. Quello che si scrive resta sul dispositivo.

| Passo | Che cosa decide il ragazzo |
| --- | --- |
| 1. Le scene | Quali parti della storia usare e in che ordine. Può aggiungerne di sue. Per ognuna sceglie un gesto |
| 2. L'idea sul corpo | La cosa da capire, l'esperimento da fare in classe, dove si vede nel livello |
| 3. La sfida finale | Che cosa succede, con quale gesto si vince, che cosa succede a chi sbaglia |
| 4. Il disegno e il nome | Lo sfondo, i suoni, il nome del livello |
| 5. Il diritto | Il momento in cui si capisce |
| 6. Le regole | Rilegge il progetto e spunta le regole rispettate |
| 7. Il progetto | Legge i consigli, poi copia, stampa o salva in un file |

- **I gesti si provano.** Ogni gesto porta a un pezzo del gioco che lo usa già. Così il ragazzo sceglie dopo aver giocato. "Un gesto nuovo" serve quando nessuno va bene.
- **La libertà cresce.** Il livello 5 ha qualche spunto, preso dalla sua scheda. Il 6 e il 7 hanno solo la storia.
- **I consigli non bloccano.** La pagina avvisa se mancano delle parti, se due scene vicine si giocano allo stesso modo o se non c'è un momento per respirare. Il ragazzo può non seguirli.
- **La stampa** dà il progetto e un foglio A4 con tre fasce leggere per il disegno.

## Come usarla in classe

È una proposta di tempi, da adattare.

1. **Prima volta, 45 minuti.** Si legge la storia nella pagina e si scelgono le scene. Poi si provano tre o quattro gesti.
2. **Seconda volta, 45 minuti.** Si sceglie l'idea sul corpo e si fa l'esperimento. Si scrive che cosa ci si aspetta prima di farlo.
3. **Terza volta, 45 minuti.** Si progetta la sfida finale e si controllano le regole. Il ragazzo racconta il livello a qualcuno che non lo conosce.

Per il disegno serve un momento a parte.

## Esperimenti in sicurezza

Le regole complete sono nella sezione 9.2 della [roadmap](../didattica/roadmap/roadmap-disciplinare-v2.md). In breve:

- ci si ferma subito se gira la testa, manca il fiato o si sta male. Lo si dice prima di cominciare;
- mai trattenere il fiato a lungo, mai respirare in fretta apposta;
- c'è sempre un modo per farlo da seduti;
- battito e ore di sonno non si confrontano tra compagni e non si scrivono con il nome;
- nessuno è obbligato a raccontare cose sue. Si usano esempi inventati.

## Dal progetto al gioco

1. Il ragazzo copia il progetto, oppure salva il file `respira-livello-5.json`.
2. Il testo va nella scheda del livello, al posto delle proposte.
3. Da lì si costruisce il livello, come per il 3 e il 4. I pezzi comuni stanno in `js/regia.js`, `js/comune.js` e `js/avventura.js`.

Le storie, le idee e i gesti della pagina stanno in `js/livelli/progetto.js`. Se cambia una scheda o la roadmap, va aggiornato anche quel file.
