# Respira: verifica scientifica, didattica e narrativa

15 dicembre 2026 · copia del [documento su claude.ai](https://claude.ai/artifact/K6KVbmjJLiB7toPzoo4SCz), aggiornata alla versione 18 del gioco

## In breve

Il gioco tiene. La scienza è corretta quasi ovunque, le storie seguono i libri e i testi sono facili da leggere. La verifica ha trovato un errore nella storia, sei punti di scienza da correggere, domande che si indovinavano dalla posizione e un linguaggio troppo urlato: tutto corretto nella versione 16. Nella versione 17 il gioco controlla meglio che cosa resta: spiega il perché dopo ogni risposta, ripassa nel livello 2 i concetti del livello 1 e conta le risposte giuste al primo colpo. Resta da sapere se i ragazzi imparano davvero: nessuno l'ha ancora provato.

| Domanda | Risposta breve |
| --- | --- |
| La scienza tiene? | Sì. Su 24 affermazioni, 1 era sbagliata e 5 imprecise: ora sono corrette. |
| È graduale? | Quasi. Il capitolo dei cocchi del livello 1 introduce circa 8 concetti insieme. |
| È accessibile? | Sì per bottoni e alternative al microfono. Contrasto e misura del testo ora sono a norma. Manca un'opzione «più tempo». |
| Si impara abbastanza? | Non si sa ancora. Serve una prova con una classe. |
| La storia tiene? | Sì. Il fulmine non c'era nel libro ed è stato tolto. Dove il gioco cambia il libro, ora lo dice. |
| Il linguaggio è semplice? | Ora sì: da 101 a 1 punto esclamativo, niente scritte urlate. |

Le tre cose più utili da fare adesso:

1. Provare il gioco con una classe, con le 6 domande prima e dopo del kit.
2. Provarlo su telefoni veri, anche vecchi, con la lettura ad alta voce.
3. Guardare con i ragazzi se le spiegazioni dopo le risposte si leggono o si saltano.

Nella versione 17 sono già fatte: spiegazione dopo ogni risposta, ripasso del livello 1 nel livello 2, capitolo dei cocchi più leggero, opzione «più tempo», conteggio delle risposte giuste al primo colpo.

## Come è stata fatta la verifica

Ogni affermazione del gioco è stata confrontata con fonti esterne, e i testi sono stati misurati con quattro strumenti scritti apposta. Gli strumenti sono nel repository: chi lavora al gioco può rilanciarli dopo ogni modifica.

| Strumento | Che cosa fa | Dove |
| --- | --- | --- |
| Estrazione dei testi | Raccoglie in un unico elenco tutte le 983 frasi del gioco | `strumenti/estrai_testi.js` |
| Analisi didattica | Leggibilità (indice Gulpease), parole e schermate per capitolo, posizione della risposta giusta, concetti per capitolo | `strumenti/analisi_didattica.py` |
| Accessibilità | Sul gioco vero, su due telefoni piccoli: misura dei bottoni, misura minima del testo, contrasto | `strumenti/accessibilita.py` |
| Linguaggio | Cerca esclamazioni, parole tutte maiuscole, parole enfatiche, superlativi, formule tipiche dei testi generati, frasi lunghe | `strumenti/linguaggio.py` |
| Collaudo | Un giocatore automatico gioca i due livelli e salva ogni schermata nell'ordine in cui compare | `strumenti/collaudo.py` |

I risultati completi sono in `documentazione/verifica/` (file `analisi.md`, `linguaggio.md`, `accessibilita.json`).

Limiti di questa verifica:

- Nessun ragazzo vero ha ancora giocato. Che cosa si impara davvero lo dirà la prova con il kit in `documentazione/prova-ragazzi/`.
- L'indice Gulpease è pensato per testi di almeno 100 parole. Sulle frasi brevi del gioco è solo un'indicazione.
- Il contrasto si misura solo sul testo delle pagine. Le scritte disegnate dentro la scena (per esempio i nomi dei venti) sono state controllate guardando le schermate.

## Scienza

La scienza del gioco tiene. Su 24 affermazioni controllate, 18 erano corrette, 5 imprecise e 1 sbagliata. Tutte quelle imprecise o sbagliate sono state corrette nel gioco (versione 16). Il punto più delicato, cioè «espirare piano calma il cuore», è sostenuto dalla ricerca ma con un effetto piccolo, e il gioco lo dice già.

| Affermazione nel gioco | Esito | Che cosa dicono le fonti | Intervento |
| --- | --- | --- | --- |
| Il segnale nei nervi corre «fino a 100 m/s» | Corretta | Le fibre con mielina arrivano a circa 120 m/s ([Wikipedia](https://en.wikipedia.org/wiki/Nerve_conduction_velocity)) | Tolto il punto esclamativo |
| Occhio, cervello, mano: «circa 200 ms» | Imprecisa | 200 ms vale per un adulto; nei ragazzi i tempi calano molto fino a 9-10 anni e restano più lunghi ([studio su 114 ragazzi](https://pmc.ncbi.nlm.nih.gov/articles/PMC8443039)) | Ora «200-300 ms» |
| Il tempo più lungo è quello del cervello che decide | Corretta | Come sopra | Nessuno |
| Gli ormoni «restano per minuti»; la paura non passa subito | Corretta | L'adrenalina nel sangue si dimezza in circa 2-3 minuti ([RxReasoner](https://www.rxreasoner.com/substances/epinephrine/pharmacology)) | Nessuno |
| L'aria che espiri contiene ancora ossigeno | Corretta | Circa 16-17% di ossigeno e 4% di anidride carbonica ([LibreTexts](<https://med.libretexts.org/Courses/Las_Positas_College/BIO_50%3A_Anatomy_and_Physiology_(Zingg)/11%3A_Respiratory_Systems/11.04%3A_A_Closer_Look_at_the_Air_We_Breathe>)) | Nessuno |
| «100.000 battiti al giorno» | Imprecisa | Vale per un adulto a 70 battiti al minuto; tra 8 e 12 anni il cuore a riposo batte 67-103 volte al minuto ([tabella per età](https://tuasaude.com/en/normal-heart-rate-for-kids)) | Ora «più di 100.000» e «più di 350 milioni» in 10 anni |
| Il polso si conta 30 secondi per 2 | Corretta | È il metodo usato nelle indagini sanitarie ([CDC](https://Www.Cdc.Gov/nchs/data/nhsr/nhsr041.pdf)) | Nessuno |
| Di notte il cuore batte più piano | Corretta | Nei ragazzi il battito è più basso nel sonno ([Sleep Foundation](https://www.sleepfoundation.org/physical-health/sleeping-heart-rate/embed)); negli adulti circa il 20-30% in meno ([Cleveland Clinic](https://health.clevelandclinic.org/sleeping-heart-rate)) | Nessuno |
| Il corpo «è a 37 gradi» | Imprecisa | Nei bambini il normale va da 36,3 a 37,6 gradi ([Alberta Health](https://myhealth.alberta.ca/Health/Pages/conditions.aspx?hwid=abo2987)) | Ora «circa 37 gradi» |
| La capra è a 39 gradi | Corretta | Capra adulta: 38,5-39,7 gradi ([MSD Veterinary Manual](https://www.msdvetmanual.com/multimedia/table/normal-rectal-temperature-ranges)) | Nessuno |
| «Gli animali vivi restano caldi» | Sbagliata | Vale per mammiferi e uccelli; nella scena c'è una tartaruga, che prende il calore dall'ambiente | Ora «La capra resta calda anche all'ombra. Il sasso no.» |
| Espirando il cuore rallenta | Corretta | Il battito sale quando inspiri e scende quando espiri ([Wikipedia](https://en.wikipedia.org/wiki/Sinus_arrhythmia)) | Nessuno |
| Respirare lento aiuta a calmarsi | Corretta, effetto piccolo | Una rassegna di 15 studi trova più calma e cuore più regolare ([Zaccaro 2018](https://pubmed.ncbi.nlm.nih.gov/30245619/)) | Nessuno: il gioco dice già «un po'» e «non per tutti» |
| Buttare fuori l'aria più piano di come la prendi | Imprecisa | Le prove sono discordi: quattro studi a favore, tre senza differenze, uno contrario ([Meehan e Shaffer 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11310264)) | Il punto principale ora è «respirare lento» |
| 4 secondi dentro e 6 fuori (sfida di classe) | Corretta | Sono 6 respiri al minuto, il ritmo studiato di più ([Springer 2023](https://link.springer.com/article/10.1007/s12671-023-02294-2)) | Nessuno |
| Una persona di fiducia aiuta la paura a scendere | Corretta | Nei bambini di 9-10 anni la vicinanza di un genitore riduce la risposta allo stress ([Hostinar e altri 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4270957)) | Nessuno |
| «Quale soffio spinge più lontano una vela? Lungo e lento» | Imprecisa | Un soffio breve e forte spinge di più; quello lungo dura di più | Ora «Quale soffio tiene la vela gonfia più a lungo?» |
| Dopo giorni di poco sonno i riflessi rallentano | Corretta | Il gioco chiedeva «nove giorni senza dormire», che nella realtà non è possibile | Ora «Ulisse dorme poco da tanti giorni» |

Altre affermazioni corrette, che non hanno richiesto interventi: le cellule «come mattoncini», cuore e polmoni che accelerano insieme, il sudore che evapora e porta via calore, il fuoco e le cellule che usano ossigeno, il polso dal lato del pollice, i 37 gradi di Hayy.

## Gradualità e accessibilità

Il gioco è facile da leggere ed è comodo da usare con il dito. Ha però un capitolo troppo carico (i cocchi del livello 1), alcune scritte piccole o poco contrastate, già corrette, e manca un'opzione per avere più tempo.

### Leggibilità

Il Gulpease è un indice di leggibilità per l'italiano che va da 0 a 100. Sotto 80 un testo è difficile per chi ha solo la licenza elementare ([Polidoro, Università di Torino](https://www.cs.unito.it/~polidoro/lezioni/ludo/lezione3.pdf)). Le frasi del gioco hanno in media circa 96, quindi sono facili.

|  | Livello 1 | Livello 2 |
| --- | --- | --- |
| Frasi misurate | 144 | 133 |
| Gulpease medio | 96,3 | 96,0 |
| Frasi sotto 80 | 26 | 19 |
| Frasi sotto 60 | 2 | 0 |

Le due frasi più difficili sono «Se i polmoni respirassero veloci…» e la carta delle cellule. Vanno spezzate in frasi più brevi.

### Quanto pesa ogni capitolo

Nel livello 1 il capitolo dei cocchi ha 617 parole in 23 schermate e introduce circa 8 concetti nuovi: cellule, neuroni, segnale elettrico, sinapsi, millesimi di secondo, riflesso, tempo di reazione e media. Gli altri capitoli ne introducono 2 o 3. È il punto in cui un ragazzo di 10 anni rischia di perdersi. Conviene spostare sinapsi e media in un altro capitolo, o farle diventare carte facoltative del quaderno.

Il livello 2 è più regolare: il capitolo più lungo, quello del battito, ha 365 parole.

### Uso con il dito e lettura

Lo strumento ha misurato il gioco vero su due telefoni piccoli (667×375 e 844×390 punti).

- **Bottoni:** sono tutti grandi almeno 48 punti, la misura consigliata per il dito. Bene.
- **Contrasto:** cinque scritte erano sotto 4,5:1, il minimo delle linee guida WCAG ([W3C](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)): «Sei qui» (3,9), «Capitolo 3 / 9» (3,9), «Nel libro» (4,3) e le note delle impostazioni (4,3). Nella versione 16 i colori sono più scuri.
- **Misura del testo:** la scritta più piccola era 11,8 punti («simulato» sotto il battito). Ora il minimo è 13.
- **Tempo:** tre giochi chiedono di essere veloci (orme, cocchi, ritmo). C'è l'opzione «movimento ridotto», ma non un'opzione «più tempo». Va aggiunta per chi ha difficoltà motorie o di attenzione.
- **Alternative:** microfono e fotocamera hanno sempre l'alternativa con il dito.

### Linguaggio

Lo strumento ha controllato 887 testi. Prima della revisione c'erano 101 punti esclamativi e molte scritte tutte maiuscole («SUPER!», «FULMINE!», «VIA DI QUI!»). Ora i punti esclamativi sono 1, e le scritte dicono che cosa è successo («Molto veloce», «Troppo presto», «Andate via.») invece di urlare un voto. Restano 11 puntini di sospensione, quasi tutti nelle frasi lasciate in sospeso dai personaggi, dove sono voluti.

## Si impara abbastanza?

Il gioco spiega bene una cosa alla volta, ma controlla poco che cosa resta. Le domande erano facili da indovinare, e il livello 2 non riprende i concetti del livello 1. Prima di dire che si impara abbastanza serve una prova con ragazzi veri.

### Che cosa funziona

- Ogni concetto si prova con il corpo prima di leggerlo: si conta il proprio battito, si misura il proprio tempo di reazione, si soffia piano per far planare Hayy.
- Le carte del quaderno raccolgono quello che si è visto, con una frase e un disegno.
- Le spiegazioni sono collegate al libro: prima la scena del libro, poi che cosa succede nel corpo.

### Che cosa non funzionava

- **La risposta giusta si indovinava dalla posizione.** Nel livello 2 era sempre la prima, in 17 domande su 17. Nel livello 1 era quasi sempre la seconda. Nella versione 16 l'ordine delle risposte cambia ogni volta.
- **Si va avanti per tentativi.** Si procede solo con la risposta giusta, quindi chi sbaglia prova le altre due. Va bene per non bloccare nessuno, ma non dice se il ragazzo ha capito. Una soluzione semplice: contare quante risposte sono giuste al primo colpo e mostrarlo alla fine del livello, come già si fa con la scritta «Giusta al primo colpo».
- **Dopo la risposta giusta manca il perché.** Il gioco spiega solo dopo un errore. Una riga di spiegazione anche dopo la risposta giusta aiuta a fissare il concetto.
- **Il ripasso è poco.** Uno strumento ha contato in quali capitoli compare ogni concetto. Nel livello 2 non tornano mai circolazione e sangue, cellule, nervi e ormoni, che sono il centro del livello 1. Riprendere un concetto a distanza di tempo aiuta a ricordarlo: si chiama ripetizione distanziata. Basta una domanda di ripasso all'inizio di qualche capitolo del livello 2.

### Come saperlo davvero

Il kit per la prova con i ragazzi (`documentazione/prova-ragazzi/`) ha già 3 domande uguali prima e dopo il gioco. Conviene usarlo con una classe e portare le domande a 5, una per ogni idea principale del livello. Senza questa prova, tutto quello che si può dire è che il gioco **spiega** in modo corretto e chiaro, non che i ragazzi **imparano**.

## La storia tiene?

Le due storie seguono i libri da vicino e tengono. C'era un errore vero, il fulmine che accende le canne, che nel libro non c'è: ora è corretto. In tre punti il gioco cambia il libro senza dirlo; ora lo dice o li ha tolti.

### Livello 1: Hayy, di Ibn Tufayl

Ibn Tufayl era un medico di al-Andalus; il libro è del XII secolo e l'autore morì in Marocco nel 1185 ([traduzione Brönnle, Project Gutenberg](https://gutenberg.org/files/34572/34572-h/34572-h.htm)). Questi punti del gioco corrispondono al libro:

- l'isola nell'Oceano Indiano e la gazzella che allatta Hayy;
- la gazzella che muore di vecchiaia;
- Hayy che cerca la causa e trova vuota una cavità del cuore. Il gioco ne fa la scena del cuore e del respiro, ed è una scelta che il libro sostiene bene.

**Errore corretto:** nel gioco un fulmine incendiava le canne. Nel libro il fuoco nasce dallo sfregamento delle canne: l'indice della stessa traduzione ha il capitolo «Hayy scopre il fuoco acceso dallo sfregamento delle canne». Ora la scena mostra il vento, poi fumo, scintille e fiamma, e il testo dice: «Il vento sfrega le canne secche. Prendono fuoco.»

### Livello 2: Ulisse ed Eolo, Odissea libro X

Questi fatti del gioco corrispondono al libro ([traduzione di Butler, Project Gutenberg](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm)):

- l'isola galleggiante di Eolo;
- il mese di ospitalità;
- l'otre dei venti, chiuso con un filo d'argento, con fuori solo Zefiro;
- nove giorni di viaggio con Ulisse sempre al timone;
- i fuochi di Itaca in vista, il sonno, i compagni che credono che nell'otre ci sia oro e argento;
- il ritorno da Eolo, che li caccia.

Nel testo greco Ulisse tiene la scotta, cioè la corda della vela. Le traduzioni più diffuse dicono «timone», quindi il gioco può tenerlo.

**Data corretta:** il gioco diceva «quasi 3000 anni fa». L'Odissea è dell'VIII secolo a.C. ([World History Encyclopedia](https://www.worldhistory.org/Odyssey/)). Ora dice «circa 2700 anni fa».

### Dove il gioco cambia il libro

| Punto | Nel libro | Nel gioco prima | Ora |
| --- | --- | --- | --- |
| Domanda su Eolo | Ulisse racconta per un mese la guerra di Troia | «Perché Ulisse si calma?», come se fosse un fatto del libro | «Per un mese Ulisse racconta a Eolo il suo viaggio. Come si sente dopo?»: è una domanda su chi si confida, non un fatto del libro |
| Riposo al timone | Ulisse non lascia mai il timone | Si poteva far guidare Euriloco senza dirlo | La prima volta il gioco dice: «Nel libro Ulisse non riposa mai. Qui invece guida Euriloco per un po'.» |
| «Nove giorni senza dormire» | Ulisse veglia nove giorni e poi crolla | La domanda faceva pensare che sia una cosa normale | La domanda ora dice «dorme poco da tanti giorni» |

Questi cambiamenti vanno bene perché servono a insegnare a riposare. Basta dirlo, come ora fa il gioco, così il ragazzo sa distinguere il libro dal gioco.

### Diritti umani

I collegamenti con la Dichiarazione universale dei diritti umani sono corretti ([testo ufficiale in italiano](https://www.ohchr.org/en/human-rights/universal-declaration/translations/italian)): articolo 26 (istruzione) per Hayy che impara da solo; articolo 13 (tornare nel proprio paese) e articolo 24 (riposo) per Ulisse.

## Cosa migliorare

Le correzioni di scienza, storia e linguaggio sono già nel gioco (versione 16). Restano da fare soprattutto cose che riguardano l'apprendimento e la prova con i ragazzi.

### Fatto nella versione 16

- Fuoco acceso dalle canne sfregate dal vento, come nel libro, invece del fulmine.
- Sette affermazioni scientifiche rese più precise (tempi di reazione, battiti, temperatura, animali caldi, vela, sonno, espirazione).
- Data dell'Odissea corretta.
- Domanda su Eolo riscritta. Il gioco dice quando Euriloco prende il timone al posto di Ulisse, cosa che nel libro non succede.
- Le risposte alle domande cambiano ordine ogni volta.
- Linguaggio: da 101 a 1 punto esclamativo; niente più scritte urlate in maiuscolo; le scritte dicono che cosa è successo.
- Le due frasi più difficili spezzate in frasi brevi.
- Contrasto e misura minima del testo portati ai valori consigliati.

### Da fare, in ordine di importanza

| # | Che cosa | Perché | Stato |
| --- | --- | --- | --- |
| 1 | Prova con una classe, con il kit e domande prima e dopo | È l'unico modo per sapere se si impara | Da fare. Il kit ora ha 6 domande, una per ogni idea principale, con le risposte per chi osserva |
| 2 | Una riga di spiegazione anche dopo la risposta giusta | Fissa il concetto, non solo l'errore | Fatto (versione 17): ogni domanda ha il suo «Perché», e si va avanti con il dito |
| 3 | Alleggerire il capitolo dei cocchi | Era il punto più carico del gioco | Fatto: la sinapsi resta solo nella carta del quaderno; la media si spiega prima di misurare il battito |
| 4 | Ripasso del livello 1 dentro il livello 2 | Cuore, nervi e ormoni non tornavano mai | Fatto: 4 domande di ripasso, all'inizio di 4 capitoli (nervi, sangue, cellule, adrenalina) |
| 5 | Opzione «più tempo» | Chi è più lento non deve restare indietro | Fatto: nelle impostazioni. Le orme restano più a lungo, i cocchi cadono più piano, il ritmo del cuore lascia più margine. La guida del respiro non cambia |
| 6 | Contare le risposte giuste al primo colpo | Si vede se si va avanti per tentativi | Fatto: alla fine del livello, «Domande giuste al primo colpo: X su Y» |
| 7 | Lettura ad alta voce di tutti i testi | Aiuta chi legge con fatica | Da provare su più telefoni |
| 8 | Prova su telefoni veri, anche vecchi | Il collaudo automatico non basta | Da fare |

## Simulazioni delle migliorie

Ogni miglioria è stata provata con un programma che simula ragazzi che giocano. Le simulazioni hanno trovato tre problemi, ora corretti (versione 18). I programmi sono in `strumenti/` e si possono rilanciare dopo ogni modifica.

### Domande (`simula_domande.py`)

Due ragazzi simulati rispondono a tutte le 37 domande nell'interfaccia vera: uno sa le risposte, l'altro tira a indovinare.

- **Ordine casuale:** su 3700 estrazioni la risposta giusta è stata in prima, seconda e terza posizione 1225, 1242 e 1233 volte. È quello che ci si aspetta dal caso.
- **Perché, aiuto e ripasso:** il perché compare sempre, con il suo testo; il gioco aspetta il tocco su Avanti; l'aiuto dopo un errore sparisce quando arriva il perché; il ripasso arriva prima della domanda del capitolo. Tutto resta dentro lo schermo anche su un telefono piccolo (667×375).
- **Problema trovato e corretto:** il conteggio finale delle risposte giuste al primo colpo non contava le 4 domande di ripasso. Ora le conta: chi tira a indovinare ne indovina 10 su 37 al primo colpo, e il gioco dice esattamente lo stesso.

### Giochi veloci per età (`simula_tempo.py`)

Ragazzi simulati di 6, 8, 10 e 12 anni, adulti, e ragazzi di 10 anni con difficoltà di coordinazione o di attenzione giocano 3000 partite ciascuno a orme, cocchi e ritmo, con e senza «più tempo». Le regole dei giochi sono lette dal codice. I tempi di reazione dei ragazzi sono stime: calano molto fino a 9-10 anni ([PMC8443039](https://pmc.ncbi.nlm.nih.gov/articles/PMC8443039)), e a 8 anni sono circa il doppio di quelli di un adulto ([PMC8416250](https://pmc.ncbi.nlm.nih.gov/articles/PMC8416250)). Poi gli stessi ragazzi giocano nel gioco vero, per controllare che il modello lo descriva bene.

| Ragazzo | Cocchi a terra, normale | Cocchi a terra, più tempo | Orme svanite per partita, normale | Orme svanite, più tempo |
| --- | --- | --- | --- | --- |
| 6 anni | 19% | 9% | 0,5 | 0,17 |
| 8 anni | 7% | 4% | 0,32 | 0,09 |
| 10 anni | 3% | 2% | 0,20 | 0,05 |
| 10 anni con difficoltà | 16% | 9% | 0,67 | 0,18 |

«Più tempo» funziona: con l'opzione tutti restano sotto il 10% di cocchi persi. Senza, i più piccoli e chi ha difficoltà ne perdono quasi uno su cinque.

Problemi trovati e corretti:

- **Il ritmo mostrava 15 battiti ma ne contava 14.** Chi toccava a tempo sull'ultimo non riceveva risposta. Ora i battiti che si vedono sono gli stessi che contano.
- **I giudizi dei cocchi erano pensati per gli adulti.** «Un po' lento» toccava al 55% delle prese dei ragazzi di 8 anni e al 75% di quelli di 6, anche se per la loro età è normale. Ora le soglie sono 300, 400 e 600 ms, l'ultimo giudizio è «Con calma», e il gioco spiega: «Alla tua età di solito si sta tra 300 e 600 ms. Crescendo si diventa più veloci.» A 8 anni «con calma» ora tocca al 15% delle prese.

### Prova in classe (`analizza_prova.py` e `simula_classe.py`)

Un nuovo programma legge i risultati del kit, ricopiati in un foglio `risultati.csv`, e dice se dopo il gioco si risponde meglio. Per provarlo sono state simulate migliaia di classi.

- I conti sono giusti su un esempio scritto a mano.
- Se il gioco non insegna niente, il programma dice «miglioramento chiaro» al massimo 2 volte su 100.
- Se il gioco insegna davvero, il programma se ne accorge 2 volte su 10 con 6 ragazzi, 9 volte su 10 con 12 ragazzi e quasi sempre con 24.
- Per il punteggio totale il test di Wilcoxon si accorge di un effetto vero più spesso del test del segno (89% contro 75% con 12 ragazzi), con gli stessi falsi allarmi: il programma ora usa Wilcoxon.

Conseguenza per la prova: 5-8 ragazzi bastano per vedere come giocano e che cosa non capiscono. Per dire se si impara servono almeno 12 ragazzi, meglio una classe intera.

## Fonti

**Corpo e respiro**

- Velocità nei nervi: [Wikipedia, Nerve conduction velocity](https://en.wikipedia.org/wiki/Nerve_conduction_velocity)
- Tempi di reazione nei ragazzi: [PMC8443039](https://pmc.ncbi.nlm.nih.gov/articles/PMC8443039)
- Battito per età: [Cleveland Clinic](https://my.clevelandclinic.org/health/diagnostics/heart-rate); [NCBI Bookshelf NBK593193](https://www.ncbi.nlm.nih.gov/books/NBK593193/)
- Battito nel sonno: [Cleveland Clinic](https://health.clevelandclinic.org/sleeping-heart-rate); [PMC2823275](https://pmc.ncbi.nlm.nih.gov/articles/PMC2823275)
- Aria espirata: [LibreTexts](<https://med.libretexts.org/Courses/Las_Positas_College/BIO_50%3A_Anatomy_and_Physiology_(Zingg)/11%3A_Respiratory_Systems/11.04%3A_A_Closer_Look_at_the_Air_We_Breathe>)
- Adrenalina: [NCBI Bookshelf NBK482160](https://www.ncbi.nlm.nih.gov/books/NBK482160/)
- Temperatura della capra: [MSD Veterinary Manual](https://www.msdvetmanual.com/multimedia/table/normal-rectal-temperature-ranges)
- Il battito sale inspirando e scende espirando: [Wikipedia, Sinus arrhythmia](https://en.wikipedia.org/wiki/Sinus_arrhythmia); [Chest 2004](https://pubmed.ncbi.nlm.nih.gov/14769752/)
- Respiro lento: [Zaccaro e altri 2018](https://pubmed.ncbi.nlm.nih.gov/30245619/); [meta-analisi, Mindfulness 2023](https://link.springer.com/article/10.1007/s12671-023-02294-2)
- Espirazione più lunga, prove discordi: [Meehan e Shaffer 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11310264)
- Genitori e stress nei bambini: [Hostinar e altri 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4270957); [PMC5445937](https://pmc.ncbi.nlm.nih.gov/articles/PMC5445937)

**Libri**

- Ibn Tufayl, traduzione Brönnle: [Project Gutenberg](https://gutenberg.org/files/34572/34572-h/34572-h.htm)
- Odissea, traduzione Butler: [Project Gutenberg](https://www.gutenberg.org/files/1727/1727-h/1727-h.htm)
- Data dell'Odissea: [World History Encyclopedia](https://www.worldhistory.org/Odyssey/)
- Dichiarazione universale dei diritti umani: [OHCHR](https://www.ohchr.org/en/human-rights/universal-declaration/translations/italian)

**Leggibilità e accessibilità**

- Indice Gulpease: [Polidoro, Università di Torino](https://www.cs.unito.it/~polidoro/lezioni/ludo/lezione3.pdf). Le soglie 80 e 60 sono di Lucisano e Piemontese (1988).
- Contrasto minimo: [W3C, WCAG 2.1](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)
