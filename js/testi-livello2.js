/*
 * Testi del livello 2 — Il mare dei venti (storia: l'otre dei venti, Odissea, libro X).
 * Stesse regole del livello 1: frasi corte, *parole evidenziate*, parole difficili spiegate prima di usarle.
 * Il collegamento venti-respiro è una lettura del gioco, non del libro: il gioco lo dice.
 */
window.TESTI.livello2 = {
  nome: "Ulisse e i venti",

  prologo: [
    { immagine: "cartina-grecia", testo: "*Grecia*, circa 2700 anni fa." },
    { immagine: "libro", testo: "Il poeta *Omero* racconta\nil viaggio di *Ulisse* nell'*Odissea*." },
    { immagine: "cartina-rotta", testo: "Ulisse torna dalla guerra di *Troia*.\nCasa sua è l'isola di *Itaca*." },
    { immagine: "nave-venti", testo: "Il viaggio per mare è lungo\ne i venti sono forti." },
    { immagine: "ulisse", testo: "Ora Ulisse sei tu." }
  ],

  /* i capitoli: cosa succede nel libro, cosa si fa nel gioco, una domanda per ragionare */
  capitoli: {
    eolo: {
      icona: "corona", titolo: "L'isola di Eolo",
      libro: ["Un'isola galleggia sul mare.", "Il re *Eolo* comanda i venti."],
      gioco: "Tocca chi è libero e guarda Ulisse.",
      domanda: {
        testo: "Per un mese Ulisse racconta a Eolo il suo viaggio. Come si sente dopo?", perche: "Raccontare a qualcuno che ascolta aiuta molte persone a sentirsi meglio. Il libro non lo dice: è una nostra ipotesi.",
        opzioni: ["più tranquillo di prima", "più agitato, perché ricorda tutto", "uguale, perché parlare non serve"],
        giusta: 0, aiuto: "Che cosa ti aiuta, quando hai paura?"
      }
    },
    otre: {
      icona: "otre", titolo: "Il dono",
      libro: ["Eolo chiude i venti contrari in un *otre*,", "un sacco di pelle legato con un filo d'argento."],
      gioco: "Guarda le frecce e chiudi nell'otre i venti che non vanno verso Itaca.",
      domanda: {
        testo: "Fuori dall'otre resta solo *Zefiro*. Perché lui?", perche: "Zefiro è il vento che soffia da ovest, verso Itaca. Gli altri venti avrebbero portato la nave altrove.",
        opzioni: ["soffia verso Itaca", "è il vento più forte", "nell'otre non c'era posto"],
        giusta: 0, aiuto: "Dove deve andare Ulisse?"
      }
    },
    porto: {
      icona: "barca", titolo: "Al porto",
      libro: ["I compagni caricano la nave.", "Ulisse corre a bordo con l'otre."],
      gioco: "Corri sugli scogli fino alla nave.",
      domanda: {
        testo: "Una raffica ti spinge. Cosa ti tiene fermo?", perche: "Fermarsi e appoggiarsi bene dà più equilibrio. Anche quando sei agitato, fermarti aiuta.",
        opzioni: ["fermarsi con i piedi ben piantati", "saltare appena arriva il vento", "correre più forte contro il vento"],
        giusta: 0, aiuto: "Chi è fermo e ben appoggiato si sposta di meno."
      }
    },
    respiro: {
      icona: "vento", titolo: "La vela e il respiro",
      libro: ["Zefiro gonfia la vela.", "La nave parte verso Itaca."],
      gioco: "Tieni premuto per prendere aria, lascia per soffiare nella vela.",
      domanda: {
        testo: "Quale soffio tiene la vela gonfia più a lungo?", perche: "Un soffio lungo e lento spinge piano ma dura di più. È anche il respiro che aiuta a calmarsi.",
        opzioni: ["lungo e lento", "corto e forte", "tanti soffi veloci"],
        giusta: 0, aiuto: "Pensa a una candela. Con quale soffio la fiamma resta piegata più a lungo?"
      }
    },
    timone: {
      icona: "timone", titolo: "Nove giorni al timone",
      libro: ["Per nove giorni Ulisse guida la nave.", "Non lascia mai il *timone* a nessuno."],
      gioco: "Guida la nave tra gli scogli. Se sei stanco, riposa.",
      ripasso: { testo: "*Ripasso.* Come viaggiano i messaggi nei nervi?", opzioni: ["come segnali elettrici", "con il sangue, piano piano", "con l'aria che respiri"], giusta: 0, aiuto: "Ricordi i cocchi? Il segnale dall'occhio alla mano era molto veloce.", perche: "I nervi sono fatti di neuroni, cellule lunghe. Dentro corre un segnale elettrico, fino a 100 metri al secondo." },
      domanda: {
        testo: "Ulisse dorme poco da tanti giorni. Come sono i suoi riflessi?", perche: "Quando si dorme poco, il cervello decide più piano. Per questo stanchi si reagisce più lentamente.",
        opzioni: ["più lenti del solito", "più veloci del solito", "uguali a quando è riposato"],
        giusta: 0, aiuto: "Ricordi i cocchi? Il tempo più lungo era quello del cervello che decide."
      }
    },
    battito: {
      icona: "battito", titolo: "Il battito del timoniere",
      libro: ["Ulisse è stanchissimo", "e il cuore gli batte forte."],
      gioco: "Conta il tuo battito toccando a ogni colpo.",
      ripasso: { testo: "*Ripasso.* Che cosa porta il sangue ai muscoli?", opzioni: ["l'ossigeno preso dai polmoni", "l'aria fredda presa dal naso", "i messaggi mandati dal cervello"], giusta: 0, aiuto: "Ricordi la corsa di Hayy? Che cosa chiedevano i muscoli?", perche: "Il cuore spinge il sangue. Il sangue porta ai muscoli l'ossigeno preso dai polmoni." },
      domanda: {
        testo: "40 battiti in 30 secondi. Quanti in un minuto?", perche: "Un minuto sono due volte 30 secondi. Quindi 40 per 2 fa 80.",
        opzioni: ["80", "40", "120"],
        giusta: 0, aiuto: "Un minuto è fatto di due volte 30 secondi."
      }
    },
    sonno: {
      icona: "luna", titolo: "Itaca in vista",
      libro: ["Si vedono i fuochi di Itaca.", "Ma Ulisse, sfinito, si addormenta."],
      gioco: "Batti il tempo del cuore che dorme.",
      ripasso: { testo: "*Ripasso.* Di che cosa è fatto il corpo?", opzioni: ["di tante cellule", "solo di ossa e sangue", "solo di aria e acqua"], giusta: 0, aiuto: "Ricordi la parola nuova del livello 1, con i mattoncini?", perche: "Il corpo è fatto di cellule molto piccole. Anche di notte usano ossigeno, ma meno." },
      domanda: {
        testo: "Quando dormi il cuore batte lo stesso. Perché?", perche: "Il cuore è comandato da una parte del cervello che lavora da sola. Non devi pensarci.",
        opzioni: ["va da solo, senza che ci pensi", "batte solo quando fai un sogno", "lo comandi tu anche mentre dormi"],
        giusta: 0, aiuto: "Hai mai deciso tu di far battere il cuore?"
      }
    },
    tempesta: {
      icona: "fulmine", titolo: "L'otre aperto",
      libro: ["I compagni pensano che nell'otre ci sia oro.", "Lo aprono ed escono tutti i venti."],
      gioco: "Tieni dritta la nave premendo, o inclinando il telefono.",
      domanda: {
        testo: "Aprono l'otre di nascosto. Che cosa è mancato?", perche: "Avevano un dubbio, ma non hanno chiesto. Chiedere avrebbe evitato il disastro.",
        opzioni: ["chiedere a Ulisse", "avere più forza", "guardare il mare"],
        giusta: 0, aiuto: "Avevano un dubbio. A chi potevano chiedere?"
      }
    },
    rifiuto: {
      icona: "corona", titolo: "Di nuovo da Eolo",
      libro: ["La tempesta li riporta da Eolo.", "Questa volta Eolo dice di no."],
      gioco: "Torna alla nave tra gli scogli.",
      ripasso: { testo: "*Ripasso.* Dopo uno spavento il cuore corre ancora per un po'. Perché?", opzioni: ["l'adrenalina resta nel sangue", "il cuore non sa più fermarsi", "le gambe sono ancora stanche"], giusta: 0, aiuto: "Ricordi le due strade dei messaggi? Quale dura più a lungo?", perche: "L'adrenalina resta nel sangue per qualche minuto. Per questo la calma torna piano." },
      domanda: {
        testo: "Ulisse ha perso tutto. Che cosa fa per primo?", perche: "Con il cuore agitato si pensa male. Prima ci si calma, poi si decide.",
        opzioni: ["si calma, poi pensa", "decide subito, di corsa", "dà la colpa ai compagni"],
        giusta: 0, aiuto: "Con il cuore agitato si pensa bene o male?"
      }
    },
    piano: {
      icona: "casa", titolo: "Piano piano, verso casa",
      libro: ["Nel libro Ulisse arriva a Itaca", "solo dopo tanti anni."],
      gioco: "Qui invece calmi i venti con il respiro.",
      domanda: {
        testo: "Respiri piano e il battito scende poco. Perché?", perche: "Il respiro lento rallenta il cuore solo di poco, e in modo diverso da persona a persona. È normale.",
        opzioni: ["è normale, l'effetto è piccolo", "ho sbagliato a respirare", "il respiro non tocca il cuore"],
        giusta: 0, aiuto: "Il respiro rallenta il cuore solo un po'."
      }
    }
  },

  obiettivi: {
    fiducia: "Tocca chi ti guarda",
    venti: "Chiudi chi non va verso Itaca",
    lega: "Gira il dito intorno al nodo",
    respira: "Premi e prendi aria, lascia e soffia",
    respiraMic: "Annusa, poi soffia piano",
    timone: "Trascina la nave. Stanco? Riposa",
    polso: "Tocca a ogni battito",
    camera: "Dito fermo sulla fotocamera",
    ritmo: "Tocca quando il cerchio arriva",
    tempesta: "Premi dal lato che si alza",
    piano: "Soffia piano sui venti",
    treRespiri: "Prima tre respiri lenti",
    classe: "Seguite il cerchio tutti insieme"
  },

  /* frasi brevi durante il gioco */
  d: {
    arrivo: "Ulisse torna dalla guerra. Ha paura.",
    cuoreAlto: "Il cuore batte forte.",
    eoloNome: "Eolo", reginaNome: "la regina", figlioNome: "un figlio", figliaNome: "una figlia",
    calmo: "Calmo", festa: "Restano un mese, tra feste e racconti.",
    dono: "Eolo ha un dono.",
    chiuso: "Chiuso", zefiroNo: "Questo va verso Itaca. Lascialo fuori", zefiroVa: "ZEFIRO → ITACA",
    tuttiChiusi: "Tutti dentro. Ora lega l'otre.", legato: "Legato",
    aNave: "L'otre va sulla nave.",
    corri: "Presto, alla nave.",
    lettura: "Il respiro è un'idea del gioco.",
    comeSempre: "Annusa un fiore, soffia su una candela.",
    oraPiano: "Segui il cerchio, soffia piano.",
    lascia: "Ora lascia andare l'aria.",
    mai: "Non trattenere il fiato.\nLento e leggero.",
    lento: "Lento, bene", bene: "Bene", veloce: "Troppo veloce",
    salpati: "Mare aperto",
    giorno: "Giorno", riposa: "Riposa", euriloco: "Nel libro Ulisse non riposa mai.\nQui invece guida Euriloco per un po'.", eurilocoBreve: "Guida Euriloco.",
    riposato: "Riposo", addormentato: "Ulisse crolla dal sonno.", scoglio: "Scoglio", nave: "nave",
    affondata: "La nave si è rotta. Riprova.",
    noveGiorni: "Nove giorni di mare.",
    eroiRiposo: "Anche gli eroi riposano.",
    polso: "Due dita sul polso, lato pollice.\nLo senti?",
    via: "Via", salta: "Non lo sento",
    contato: "{n} battiti in 30 s.",
    perDue: "× 2 = *{bpm}* al minuto",
    strano: "Il numero sembra strano. Riprova con calma.",
    ulisseBpm: "Ulisse stanco ha *{bpm}* battiti.",
    itaca: "Ecco i fuochi di Itaca.",
    dorme: "Ulisse dorme, il cuore rallenta.",
    perfetto: "A tempo", bene2: "Bene", fuoriTempo: "Fuori tempo",
    compagni: "I compagni guardano l'otre…",
    indovinaOtre: "Che cosa c'è nell'otre?",
    oro: "oro", venti: "venti",
    escono: "Escono tutti i venti",
    rovescia: "Attento", ribaltata: "Si piega troppo",
    resistito: "Hai tenuto dritta la nave.", tieniDuro: "Tieni duro",
    indietro: "Di nuovo da Eolo.",
    no: "Andate via.", eoloNo: "Eolo non li aiuta più.",
    tristi: "Ulisse è triste.",
    indovinaCompagni: "«Scusa, Ulisse.» E lui…",
    arrabbia: "si arrabbia", parla: "respira e parla",
    alleNavi: "Torniamo alla nave.",
    altraStrada: "Nel gioco i venti sono qui.",
    calmaVento: "Soffia piano e un vento si calma.",
    calmato: "Vento calmo", scappato: "Troppo veloce",
    casa: "ITACA!", arrivati: "A casa, finalmente.",
    tocca: "Tocca",
    occupato: "È occupato, aspetta che ti guardi",
    puntiCardinali: ["N", "E", "S", "O"],
    itacaEst: "ITACA",
    gestoAnnusa: "Tieni e annusa", gestoSoffia: "Lascia e soffia",
    gestoRiposa: "Riposa", gestoBattito: "A ogni battito", gestoRitmo: "Quando il cerchio arriva",
    stanchezza: "stanchezza",
    ora: "Ora", qui: "Premi qui", sinistra: "sinistra", destra: "destra",
    fotocamera: "Con la fotocamera",
    camNo: "La fotocamera non va, usiamo il polso.",
    camAppoggia: "Appoggia il dito sulla fotocamera dietro",
    camFermo: "Resta fermo…",
    camDito: "Rimetti il dito.",
    camNota: "Non è uno strumento medico. Nessuna immagine viene salvata.",
    camDebole: "Non lo sento bene, proviamo con il polso.",
    camRisultato: "La fotocamera conta *{bpm}* battiti al minuto.",
    classe1: "Sfida di classe. Guidate la nave tutti insieme.",
    classe2: "Annusate un fiore per 4 secondi,\nsoffiate piano per 6.",
    classeFine: "La classe ha fatto {n} respiri lenti su {t}.",
    riposoPremio: "Hai riposato al timone,\nquindi hai un cuore in più.",
    micTitolo: "Vuoi usare il tuo respiro vero?",
    micTesto: "Il telefono può sentire il tuo soffio leggero.\nNon registra niente e non manda niente.\nSe preferisci, usi il dito.",
    micSi: "Sì, col soffio", micNo: "No, col dito",
    micNegato: "Niente microfono, usa il dito.",
    micSilenzio: "Silenzio…", micProva: "Soffia piano, come su una candela lontana", micPronto: "Pronto",
    micOk: "Ti sento. Soffia piano, a lungo.", micDebole: "Ti sento poco, avvicinati un po'.",
    piuPiano: "Più piano",
    leggero: "Respira lento e leggero, non più forte del solito."
  },

  /* spiegazioni a schede (con domanda che fa ragionare) */
  spiegazioni: {
    fiducia: {
      titolo: "Persone di fiducia",
      schede: [
        { schema: "fiducia", testo: "Quando hai paura, il cuore batte forte.", attesa: 2.8, fino: 1 },
        { schema: "fiducia", testo: "Stare con una *persona di fiducia*\naiuta la paura a scendere.", attesa: 3 }
      ],
      domanda: {
        testo: "Un amico trema prima di una gara. Come lo aiuti?", perche: "Avere vicino una persona di fiducia aiuta la paura a scendere. È quello che ha fatto Eolo.",
        opzioni: ["gli sto vicino", "gli dico che non deve tremare", "gli dico che vincerà di sicuro"],
        giusta: 0, aiuto: "Che cosa ha fatto Eolo con Ulisse?"
      }
    },
    scambio: {
      titolo: "Aria dentro, aria fuori",
      schede: [
        { parola: "ossigeno" },
        { parola: "inspirare" },
        { parola: "anidride" },
        { schema: "scambio", testo: "Quando *inspiri*, entra l'ossigeno.", attesa: 3, fino: 2 },
        { schema: "scambio", testo: "Quando *espiri* esce l'anidride carbonica,\nma anche ossigeno che il corpo non ha usato.", attesa: 3.6 }
      ],
      domanda: {
        testo: "Nel soccorso si soffia aria in bocca. Perché aiuta?", perche: "L'aria che espiri ha ancora molto ossigeno. Per questo può aiutare chi non respira.",
        opzioni: ["c'è ancora ossigeno", "c'è solo anidride carbonica", "serve soltanto a scaldare"],
        giusta: 0, aiuto: "Guarda lo schema. Che cosa c'è ancora nell'aria che esce?"
      }
    },
    comando: {
      titolo: "Che cosa comandi tu",
      schede: [
        { schema: "comando", testo: "Il *respiro* lo puoi cambiare quando vuoi.", attesa: 2.8, fino: 2 },
        { schema: "comando", testo: "Il *battito* non lo comandi direttamente.\nCambia con il movimento e le emozioni.", attesa: 3.4 }
      ],
      domanda: {
        testo: "Devi parlare in classe e il cuore corre. Che fai?", perche: "Il cuore non lo comandi. Il respiro sì, e respirare lento aiuta il cuore a rallentare un po'.",
        opzioni: ["butto fuori l'aria piano", "ordino al cuore di rallentare", "trattengo il fiato fino alla fine"],
        giusta: 0, aiuto: "Delle due cose, quale riesci a comandare?"
      }
    },
    cambia: {
      titolo: "Il battito cambia",
      schede: [
        { parola: "alMinuto" },
        { schema: "graficoBattito", testo: "Il battito *sale* quando ti muovi\no ti emozioni.", attesa: 3, fino: 2 },
        { schema: "graficoBattito", testo: "*Scende* quando riposi.", attesa: 2.6 }
      ],
      domanda: {
        testo: "Il battito di Ulisse fa 70, poi 130, poi 90. Che cosa ha fatto?", perche: "Lo sforzo fa salire il battito. Quando ci si riposa, scende piano piano.",
        opzioni: ["ha remato e poi si è riposato", "ha dormito per tutto il tempo", "ha remato sempre più forte"],
        giusta: 0, aiuto: "Che cosa fa salire il battito? Che cosa lo fa scendere?"
      }
    },
    conta: {
      titolo: "Contare il battito",
      schede: [
        { schema: "conta30", testo: "Il battito si sente al *polso*,\ndal lato del pollice.", attesa: 2.8, fino: 1 },
        { schema: "conta30", testo: "Conta per *30 secondi*, poi moltiplica per 2.", attesa: 2.8 }
      ],
      domanda: {
        testo: "Perché non contare 10 secondi, poi fare per 6?", perche: "Se sbagli di un battito su 10 secondi, moltiplicando per 6 sbagli di 6. Su 30 secondi sbagli solo di 2.",
        opzioni: ["anche l'errore diventa 6 volte più grande", "in 10 secondi il cuore batte troppo piano", "un minuto è fatto di 10 volte 10 secondi"],
        giusta: 0, aiuto: "Se sbagli di un battito, poi moltiplichi anche l'errore."
      }
    },
    sempre: {
      titolo: "Il cuore di notte",
      schede: [
        { schema: "battitoNotte", testo: "Il cuore batte *sempre*,\nanche quando dormi.", attesa: 2.8, fino: 2 },
        { schema: "battitoNotte", testo: "Di notte batte più *piano*\nperché il corpo riposa.", attesa: 2.8 }
      ],
      domanda: {
        testo: "Di notte il cuore rallenta. Perché può?", perche: "Di notte i muscoli sono fermi e usano poco ossigeno. Il cuore può andare più piano.",
        opzioni: ["i muscoli fermi usano poco ossigeno", "di notte nell'aria c'è meno ossigeno", "il cuore si addormenta insieme a te"],
        giusta: 0, aiuto: "Per chi lavora il cuore? Per i muscoli che si muovono…"
      }
    },
    freno: {
      titolo: "Il freno del respiro",
      schede: [
        { schema: "freno", testo: "Espirare piano è come un *freno* leggero\nper il cuore.", attesa: 3, fino: 2 },
        { schema: "freno", testo: "Prendi aria un po' più piano del solito.\nButtala fuori ancora *più piano*.", attesa: 3.2, fino: 3 },
        { schema: "freno", testo: "Non trattenere mai il fiato a lungo.\nSe gira la testa, fermati.", attesa: 3 }
      ],
      domanda: {
        testo: "Dopo un litigio, quale respiro ti calma?", perche: "Quando butti fuori l'aria il cuore rallenta un po'. Respirare lento lo aiuta.",
        opzioni: ["dentro piano, fuori più piano", "veloce, per buttare fuori la rabbia", "niente aria, finché passa tutto"],
        giusta: 0, aiuto: "Che cosa fa da freno, l'aria che entra o quella che esce piano?"
      }
    }
  },

  /* le carte dell'album */
  pagine: {
    fiducia: { titolo: "Persone di fiducia", testo: "Con chi ti vuole bene, la paura scende prima.", icona: "mano", roadmap: "M1.4" },
    scambio: { titolo: "Aria dentro, aria fuori", testo: "Entra ossigeno. Esce anidride carbonica, e anche un po' di ossigeno.", icona: "polmoni", roadmap: "R1.4" },
    comando: { titolo: "Il respiro lo guidi tu", testo: "Il respiro lo cambi quando vuoi. Il battito non lo comandi direttamente.", icona: "timone", roadmap: "R1.5" },
    cambia: { titolo: "Il battito cambia", testo: "Sale con il movimento e le emozioni, scende con il riposo.", icona: "battito", roadmap: "R1.3" },
    mioPolso: { titolo: "Il mio polso", testo: "{bpm} battiti al minuto, contati per 30 secondi × 2.", icona: "cuore", roadmap: "R1.2" },
    sempre: { titolo: "Batte anche di notte", testo: "Il cuore non si ferma mai. Di notte va più piano.", icona: "luna", roadmap: "R1.1" },
    freno: { titolo: "Il freno del respiro", testo: "Respirare lento, buttando fuori l'aria piano, aiuta il cuore a rallentare un po'. Non funziona uguale per tutti.", icona: "vento", roadmap: "R1.6" },
    riposo: { titolo: "Il riposo è un diritto", testo: "Anche gli eroi devono riposare. Dichiarazione universale, articolo 24.", icona: "luna", roadmap: "M1.6" },
    casa: { titolo: "Tornare a casa", testo: "Ognuno ha diritto di tornare nel proprio paese. Dichiarazione universale, articolo 13.", icona: "casa", roadmap: "D13" },
    oroPorto: { titolo: "Carta d'oro: il porto", testo: "Tre pezzi trovati tra zattere e raffiche.", icona: "barca", roadmap: "★4", oro: true },
    oroScogli: { titolo: "Carta d'oro: gli scogli", testo: "Tre pezzi trovati tra ondate e meduse.", icona: "onda", roadmap: "★5", oro: true },
    oroTempesta: { titolo: "Carta d'oro: la tempesta", testo: "Tre pezzi trovati sotto i lampi, respirando piano.", icona: "fulmine", roadmap: "★6", oro: true }
  },

  finale: {
    titolo: "Fine del capitolo",
    diritto: "Tutti hanno diritto al *riposo*.",
    fonte: "Dichiarazione universale dei diritti umani, articolo 24",
    diritto2: "Tutti hanno diritto di *tornare a casa*.",
    fonte2: "Dichiarazione universale dei diritti umani, articolo 13",
    domanda: "E se Ulisse avesse lasciato il timone a un compagno?",
    prossimo: "Prossima storia: in arrivo",
    torna: "Torna all'inizio",
    punti: "punti", stelle: "stelle", carte: "carte"
  }
};
