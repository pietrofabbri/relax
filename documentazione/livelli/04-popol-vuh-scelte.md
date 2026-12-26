# Livello 4, il campo di mais: le scelte del ragazzo (semilavorato)

Torna a: [scheda del livello 4](04-campo-di-mais-popol-vuh.md) · [indice dei livelli](README.md) · Storia: [vicende](../didattica/storie/04-popol-vuh-persone-di-mais/vicende.md) · [diritti](../didattica/storie/04-popol-vuh-persone-di-mais/diritti.md)

**Deciso il 26 dicembre 2026.** Le scelte non aspettano più il ragazzo: il gioco lo porta avanti Claude e Pietro dice che cosa migliorare giocando. Vale sempre la prima variante, tranne la guida: è il pappagallo, perché la volpe accompagna già il livello 3 (`3111111111`). Il livello è nella mappa. Il resto della pagina racconta come ci si è arrivati.

*Proposta del 25 dicembre 2026, da rivedere con il ragazzo. Le otto tappe si giocano tutte, ma dieci cose le decide lui scegliendo tra varianti già pronte. Le risposte usate per ora sono provvisorie (sempre la prima). Finché non sono confermate il livello non compare nella mappa.*

## Provare il livello 4

- **Rispondere e giocare:** aprire `prove/popol-vuh-scelte.html`. Dopo le dieci risposte si gioca subito con quelle scelte. Le risposte si possono copiare.
- **Giocare una tappa alla volta:** aprire `prova.html` e scegliere il livello 4.
- **Confermare le risposte:** in `js/livelli/scelte-4.js` si scrivono le dieci cifre in `predefinite` e si mette `confermate = true`.
- **Collaudo:** `python3 prove/telefono/simula_giocatori.py --tappe 4:tutto --tipi attento --scelte 1111111111` (una cifra per domanda).
- **Che cosa manca:** la prova su un telefono vero.

## Le dieci domande

| N. | Domanda | 1 | 2 | 3 | 4 | Passi |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Quale animale ti fa da guida? | volpe | coyote | pappagallo | corvo | A1.4 |
| 2 | Qual è la sfida finale? | il villaggio affamato: trovare che cosa manca a ogni piatto | il viaggio del mais: una lunga prova a piattaforme | la macina della pazienza: nove giri lenti | | A1.1-A1.6 |
| 3 | Che cosa ricevi alla fine? | una ricetta | una creatura (la farfalla della pancia) | un potere (un cuore in più nelle prove) | | |
| 4 | Come si macina il mais? | con il respiro | con il dito | con la musica | | A1.6, R1.6 |
| 5 | Come si riempie lo zaino? | tre tasche: energia, costruire, proteggere | tre cibi a scelta, poi si vede quanto dura l'energia | | | A1.4 |
| 6 | Come si posano le farfalle nella pancia? | con il respiro | con il nome dell'emozione | con tutti e due | | A1.5, E1.1 |
| 7 | Di che colore è il mais? | giallo e bianco, come nel racconto | quattro colori, come nei campi di oggi | | | |
| 8 | Che cosa fai quando arriva la nebbia? | cerchi i messaggi vicini del corpo | la racconta il gioco | | | A1.2 |
| 9 | Quante prove di corsa e salti? | tre | due | una | | |
| 10 | Si può soffiare nel microfono? | sì, se si vuole | solo il dito | | | R1.6 |

Le prime tre vengono dalla scheda del livello, le altre sono nuove.

## Le otto tappe

| Tappa | Che cosa si fa | Passi |
| --- | --- | --- |
| 1. Il mondo vuoto | Si toccano le parole dei creatori e il mondo compare | introduzione |
| 2. Fango e legno | Si montano due persone. Il fango si scioglie, il legno non sente e non ricorda | A1.1 |
| 3. Gli animali guida | Si segue la guida (prova *Il sentiero della guida*) e si riempie lo zaino | A1.4 |
| 4. Fame e sazietà | Si risponde ai messaggi del corpo. Poi la scodella: la sazietà arriva in ritardo | A1.2 |
| 5. La pancia sente | Le farfalle prima di parlare a tutti (prova *Il bosco delle api*) | A1.5 |
| 6. La macina | Nove giri lenti con la nonna, poi l'acqua (prova *L'altopiano*) | A1.3, A1.6 |
| 7. Le persone di mais | Quattro figure prendono vita. Poi la nebbia davanti agli occhi | A1.1, articolo 1 |
| 8. Il pasto del villaggio | La sfida finale scelta e il diritto al cibo | ripasso, articolo 25 |

## Che cosa viene dal racconto e che cosa aggiunge il gioco

- **Dal racconto:** le parole che creano il mondo, le persone di fango e di legno, i quattro animali che indicano la montagna, il mais giallo e bianco macinato nove volte da Xmucane, le quattro prime persone, il ringraziamento, la nebbia sugli occhi.
- **Lo aggiunge il gioco, e lo dice:** fagioli, zucca, pomodori, patate dolci e uova nello zaino, il legame tra la nebbia e l'ascolto del corpo, il legame con i diritti. Sono aggiunte anche le farfalle nella pancia, la scodella, le api e gli armadilli delle prove.
- **Non si mostra:** la distruzione delle persone di legno. Si dice solo che non durano.
- **Disegni e musica:** la cornice è un motivo generico e la scala musicale è inventata. Nessuno dei due imita un tessuto o una musica maya precisa.

## Regole di cura rispettate

- Nessuna caloria, nessun cibo vietato, nessun obiettivo di mangiare meno, nessun premio per lo zucchero.
- Chi mangia troppo in fretta non perde: il gioco dice che succede e che passa.
- Le emozioni scelte non si salvano e nessuna è sbagliata.
- Per il mal di pancia che torna spesso il consiglio è parlarne con un adulto.
- Il battito mostrato è sempre indicato come simulato.
