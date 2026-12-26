# Livello 3, Sinuhe: le scelte del ragazzo (semilavorato)

Torna a: [scheda del livello 3](03-deserto-sinuhe.md) · [indice dei livelli](README.md) · Storia: [vicende](../didattica/storie/03-sinuhe/vicende.md) · [diritti](../didattica/storie/03-sinuhe/diritti.md)

**Deciso il 26 dicembre 2026.** Le scelte non aspettano più il ragazzo: il gioco lo porta avanti Claude e Pietro dice che cosa migliorare giocando. Valgono tutte sì, tranne la 8 e la 12; il livello è nella mappa. Il resto della pagina racconta come ci si è arrivati; le domande restano utili per provare altre varianti.

*Proposta del 22 dicembre 2026, da rivedere con il ragazzo. Il livello 3 lo decide lui: qui ci sono solo le domande, e per ogni risposta che cosa cambia nel gioco. Nessuna scelta è già presa.*

**In breve.** Per partire col livello 3 servono tre cose: le 18 risposte sì/no del ragazzo (una ventina di minuti in classe), il via di Pietro alle dieci tappe proposte qui sotto, e un parere sul prototipo della meccanica centrale (nome dell'emozione e tre respiri lenti che allargano un cerchio di luce), che si gioca già aprendo `prove/sinuhe-meccanica.html`.

**Aggiornamento del 25 dicembre 2026.** Le dieci tappe si giocano tutte, dalla notizia all'onda. Le 18 domande sono interruttori: ogni risposta cambia davvero il gioco. Le risposte usate per ora sono provvisorie (tutte sì, tranne la 8 e la 12) e le decide il ragazzo. Finché non sono confermate il livello 3 non compare nella mappa dei livelli.

## Provare il livello 3

- **Rispondere e giocare:** aprire `prove/sinuhe-scelte.html`. Si risponde alle 18 domande, si può scrivere un'altra idea, si copiano le risposte e si gioca subito con quelle scelte.
- **Giocare una tappa alla volta:** aprire `prova.html` e scegliere il livello 3.
- **Confermare le risposte:** in `js/livelli/scelte-3.js` si scrivono le 18 risposte in `predefinite` e si mette `confermate = true`. Da quel momento il livello è nella mappa.
- **Collaudo:** `python3 prove/telefono/simula_giocatori.py --tappe 3:tutto --tipi attento --scelte SSSSSSSNSSSNSSSSSS` (una lettera per domanda, S o N). Il 25/12 sono arrivati in fondo tutti e cinque i giocatori simulati, tappa per tappa, e le partite intere con tutti sì, tutti no e le risposte provvisorie, senza errori.
- **Che cosa manca:** la prova su un telefono vero.

Le carte-emozione scelte dal giocatore restano solo nella memoria della partita e non si salvano.

## Come si usa

1. In classe si leggono le domande una alla volta (circa 20 minuti in tutto). Il ragazzo risponde sì o no; se ha un'idea diversa da tutte e due, la si scrive accanto alla risposta.
2. Le risposte si segnano nella sezione 10 della [scheda del livello](03-deserto-sinuhe.md), che oggi contiene le prime cinque domande.
3. Le risposte si riportano nel gioco (vedi sopra). Le idee nuove si aggiungono al livello: tappe in `js/livello3.js`, testi in `js/testi-livello3.js`, prove a piattaforme in `js/livelli/avventure-3.js`, disegni in un file d'arte del deserto.

La meccanica centrale si può già provare: [prototipo](#prototipo-della-meccanica-centrale) in fondo.

## Che cosa aggiunge il livello 3

Il corpo da controllare cresce di livello in livello (regola di `RIPARTIRE.md`): nel livello 1 fiato, calma e calore; nel livello 2 il respiro. Nel livello 3 entra **l'emozione**: quando scatta l'allarme si sceglie il nome di ciò che si prova e si fanno tre respiri lenti, e il cerchio di luce intorno a Sinuhe si allarga. Il tema è che la paura è un allarme utile, che a volte suona senza un pericolo vero.

I passi della roadmap sono quelli del Mondo 1 del filone E (E1.1-E1.6), con ripresa di R1.3 e R1.6 dal livello 2 e di A1.3 e M1.4. I prerequisiti tornano: E1.4 richiede R1.3 ed E1.6 richiede R1.6, che il livello 2 ha già insegnato.

## Le domande sì/no

Le prime cinque vengono dalla scheda del livello; le altre sono nuove.

| N. | Domanda | Se sì | Se no | Passi |
| --- | --- | --- | --- | --- |
| 1 | L'ombra più grande si rivela un animale? | Dal cespuglio esce una volpe del deserto, che poi segue Sinuhe e torna nelle tappe dopo come compagna di viaggio. | Tutte le ombre sono cose (cespugli, sassi, una tenda strappata): il falso allarme si vede in modo più netto. | E1.4 |
| 2 | Durante l'onda finale si sente il battito? | Il battito si sente e accelera quando l'onda si avvicina, poi rallenta con i respiri lenti; resta anche disegnato, per chi gioca senza suono. | Si vedono solo il cuore disegnato e il vento: la sfida è più tranquilla. | R1.3, E1.2 |
| 3 | Sinuhe può bere solo se chiede aiuto? | Nella tappa della sete l'acqua si ottiene solo scegliendo di chiedere ai pastori nomadi: senza chiedere non si va avanti. | L'acqua si trova anche da soli (un pozzo); i nomadi offrono il latte caldo come premio in più. | A1.3, M1.4 |
| 4 | Nel ritorno c'è una scena con i figli del re che cantano? | Scena musicale: un minigioco a tempo, come il ritmo del cuore del livello 2, in cui il canto calma Sinuhe. | I figli del re aiutano con le parole: il giocatore sceglie che cosa dire al re. | M1.4, E1.6 |
| 5 | Le carte-emozione sono più di sei? | Da 10 a 12 carte, con icona e parola (paura, sorpresa, nostalgia, vergogna, agitazione, sollievo…): è la scelta che segue la roadmap, che chiede un vocabolario ampio. | Sei carte, più semplici da leggere su un telefono piccolo, ma è proprio il modello che la roadmap sconsiglia. | E1.1 |
| 6 | Ogni nome scelto va bene? | Non c'è una risposta sbagliata: qualsiasi nome allarga la luce, perché ognuno sente a modo suo. | Alcune carte non c'entrano con la scena (per esempio "allegria" davanti a un rumore nel buio) e lì la luce non cresce: c'è più sfida, ma il gioco rischia di dire al ragazzo che sente nel modo sbagliato. | E1.1, E1.3 |
| 7 | Se si respira in fretta, il cerchio di luce si rimpicciolisce? | Respiri veloci fanno calare la luce e le ombre si avvicinano: si può perdere, come chiede la regola del gioco. | La luce cresce soltanto, più o meno in fretta: nessuno resta al buio. | E1.6, R1.6 |
| 8 | Se la luce si spegne del tutto, si ricomincia la tappa? | Sì: si riparte dall'inizio della fuga, con un consiglio. | La luce non scende mai sotto una misura minima: si continua sempre. | — |
| 9 | Sinuhe attraversa il fiume con la barca senza timone? | Breve minigioco con la barca, che riprende il timone del livello 2: un ripasso del respiro prima del deserto. | Si passa subito al deserto: il livello è più corto. | R1.6 (ripasso) |
| 10 | Nella scena dell'allarme è il giocatore a toccare sulla sagoma dove si sente la paura? | Il giocatore tocca le parti della sagoma (petto, pancia, gola, mani, gambe); si possono scegliere più parti e nessuna è sbagliata. | Il gioco mostra da solo dove si accende la paura in Sinuhe (il cuore, le braccia che tremano, come nel racconto). | E1.2 |
| 11 | Nei respiri si può soffiare nel microfono, come nel livello 2? | Il soffio vero, facoltativo, funziona anche qui; si chiede una volta e non registra niente. | Nel livello 3 solo il dito: niente microfono in aula. | R1.6 |
| 12 | Le ombre fanno dei rumori (fruscii, passi)? | Brevi fruscii quando un'ombra si muove: più tensione, sempre con tono da avventura. | Solo vento e silenzio: più tranquillo, adatto anche ai più piccoli. | E1.4 |
| 13 | La sfida con l'uomo forte è una gara di respiri lenti a due? | Sinuhe e l'avversario respirano insieme: vince chi tiene il ritmo lento più a lungo (l'avversario lo guida il gioco). | Prova da soli: tenere ferma una ciotola d'acqua mentre arriva una raffica di sabbia, respirando piano. | E1.3, R1.6 |
| 14 | Prima delle prove si fa la scommessa "Indovina!" su che cosa succede al corpo? | Prima di ogni prova si sceglie che cosa farà il cuore (o la luce); dopo si controlla, come nei livelli 1 e 2. | Nessuna scommessa: si entra subito nella prova. | R1.3 |
| 15 | Sinuhe scrive la lettera al re scegliendo le frasi? | Il giocatore compone la lettera tra alcune frasi proposte, dando un nome alla nostalgia. | La lettera è raccontata dal gioco in due righe. | E1.6 |
| 16 | Una volta accolto, Sinuhe accoglie a sua volta un viaggiatore? | Piccola scena in cui il giocatore offre acqua e riparo a chi arriva: l'accoglienza ricevuta diventa accoglienza data (art. 14). | La scena non c'è: il diritto si spiega solo nella pagina del quaderno. | M1.4 |
| 17 | Gli anni che passano nell'accoglienza si vedono come un'onda che scende? | Un'onda disegnata sopra le dune scende man mano che passano le stagioni: la paura passa col tempo. | Si passa con un salto di tempo raccontato ("passano molti anni"). | E1.5 |
| 18 | Le prove a piattaforme sono tre, come nei livelli 1 e 2? | Tre prove: le dune di notte, l'oasi, la tempesta di sabbia. | Due prove e una sfida finale più lunga: si fa prima a scriverlo. | — |

## Le tappe proposte

Dieci tappe, come nel livello 2. Le tappe tra parentesi quadre dipendono dalle risposte.

| N. | Tappa | Vicenda | Che cosa fa il giocatore | Passi della roadmap | Domande collegate |
| --- | --- | --- | --- | --- | --- |
| 1 | La notizia | 1 | Sente il messaggero; per la prima volta sceglie una carta-emozione: impara che le emozioni hanno un nome, e che sono tante. | E1.1 | 5, 6 |
| 2 | Il corpo in allarme | 2 | Il battito sale, lo schermo trema (si può ridurre): indica sulla sagoma dove sente la paura. | E1.2, R1.3 | 10 |
| 3 | [Il fiume] | 3 | Attraversa il fiume con la barca senza timone: ripasso del respiro lento. | R1.6 | 9 |
| 4 | La fuga nel buio | 3 | **Meccanica centrale**: tre allarmi nel buio; per ognuno nomina l'emozione e fa tre respiri lenti; la luce si allarga e l'ombra si rivela. Prima prova a piattaforme: le dune di notte. | E1.4, E1.6 | 1, 7, 8, 12 |
| 5 | La sete | 3 | La sete è un segnale del corpo: bere quando arriva. Chiede aiuto ai pastori nomadi. | A1.3, M1.4 | 3 |
| 6 | L'accoglienza | 4 | Un principe straniero lo accoglie; col passare degli anni l'onda della paura scende. | E1.5, M1.4 | 16, 17 |
| 7 | La sfida | 5 | Prova di calma, non di forza: la paura prepara. Seconda prova a piattaforme: l'oasi. | E1.3, R1.6 | 13, 14 |
| 8 | La lettera | 6 | Dà un nome alla nostalgia e la mette per iscritto; il re risponde che può tornare. | E1.6 | 15 |
| 9 | Il ritorno | 7 | Davanti al re la paura torna: questa volta qualcuno lo aiuta. Terza prova: la tempesta di sabbia. | E1.6, M1.4 | 4, 18 |
| 10 | L'onda dell'allarme (sfida finale) | — | Un'onda di sabbia avanza e fa salire il battito: ogni ciclo "nome e tre respiri" la fa arretrare. | E1.4, E1.5, E1.6, R1.6 | 2, 7 |

**Ripasso.** Come nel livello 2, alcune tappe cominciano con una domanda di ripasso dei livelli prima: il battito che sale e scende (R1.3), l'espirazione lenta come freno (R1.6), la sete come segnale (A1.3, che nel livello 1 non c'è: va introdotta qui con la sua parola nuova).

**Diritti.** Art. 14 (chi fugge ha diritto a essere accolto) nella tappa 6, art. 13 (tornare nel proprio paese) nelle tappe 8-9. Il gioco dice chiaramente che Sinuhe non era perseguitato: la sua fuga nasce da un falso allarme, mentre l'asilo riguarda chi corre un pericolo vero (vedi [diritti](../didattica/storie/03-sinuhe/diritti.md), "I limiti").

**Da rispettare in ogni tappa** (scheda, sezione 8): nessuna violenza, ombre da avventura e non da film dell'orrore, e la frase chiara che il gioco non sostituisce un aiuto: se una paura non passa, se ne parla con un adulto. Nessuna citazione testuale del racconto: le vicende sono riassunte con parole nostre.

## Prototipo della meccanica centrale

`prove/sinuhe-meccanica.html` fa provare solo la tappa 4, la fuga nel buio: tre allarmi, carte-emozione, tre respiri lenti, il cerchio di luce che si allarga e l'ombra che si rivela (un cespuglio, un sasso, una volpe).

**Come provarlo**
- Sul computer: aprire `prove/sinuhe-meccanica.html` nel browser, anche da una chiavetta (non serve un server). Si respira tenendo premuto il mouse, o la barra spaziatrice.
- Sul telefono: per ora solo copiando la cartella del gioco sul telefono o su una chiavetta, perché il sito pubblico si aggiorna solo da `main`; quando Pietro unirà il branch sarà su `…/relax/prove/sinuhe-meccanica.html`. Si respira tenendo premuto il dito in qualsiasi punto dello schermo.
- Parametri utili: `?calmo=1` toglie le scosse dello schermo; `?veloce=1` accorcia i tempi (per i test automatici).
- Collaudo automatico: `python3 strumenti/test_sinuhe.py [cartella] --schermo 390x844` gioca il prototipo da solo fino in fondo, controlla che non ci siano errori JavaScript e salva le foto. Provato il 22/12 su 390x844, 667x375, 844x390 e 1280x800: si arriva alla fine, nessun errore.

**Che cosa riusa e che cosa no.** Riusa lo stile (`css/stile.css`), i suoni (`js/suoni.js`) e la stessa regola del respiro del livello 2 (tieni premuto per l'aria che entra, lascia per l'aria che esce; mai più di 5 secondi dentro; respiro "lento" se l'aria esce più piano di come entra). Legge, senza modificarli, il ritmo misurato nel livello 2 e l'impostazione "Meno movimento sullo schermo". Non salva niente e non tocca i livelli 1 e 2. I testi stanno nella pagina perché è una prova: nel livello vero andranno in `js/testi-livello3.js`.

**Scelte provvisorie del prototipo** (da cambiare dopo le risposte): domanda 1 sì (la terza ombra è una volpe), domanda 5 sì (10 carte), domanda 6 sì (ogni nome va bene), domanda 7 no (i respiri veloci non contano ma non tolgono luce; è solo l'allarme a farla calare un po'), domanda 12 no (solo vento). Ogni respiro "lento" o "bene" allarga la luce; dopo ogni ombra rivelata la luce torna più piccola, ma un po' più grande della volta prima.
