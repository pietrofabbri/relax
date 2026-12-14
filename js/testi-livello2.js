/*
 * Testi del livello 2 — Il mare dei venti (storia: l'otre dei venti, Odissea, libro X).
 * Stesse regole del livello 1: frasi corte, *parole evidenziate*, parole difficili spiegate prima di usarle.
 * Il collegamento venti-respiro è una lettura del gioco, non del libro: il gioco lo dice.
 */
window.TESTI.livello2 = {
  nome: "Ulisse e i venti",

  prologo: [
    { immagine: "cartina-grecia", testo: "*Grecia*, quasi 3000 anni fa." },
    { immagine: "libro", testo: "Il poeta *Omero* canta\nil viaggio di *Ulisse*: l'*Odissea*." },
    { immagine: "cartina-rotta", testo: "Ulisse torna dalla guerra di *Troia*.\nCasa sua è l'isola di *Itaca*." },
    { immagine: "nave-venti", testo: "Il mare è lungo.\nI venti sono forti." },
    { immagine: "ulisse", testo: "Ora Ulisse sei tu!" }
  ],

  /* i capitoli: cosa succede nel libro, cosa si fa nel gioco, una domanda per ragionare */
  capitoli: {
    eolo: {
      icona: "corona", titolo: "L'isola di Eolo",
      libro: ["Un'isola galleggia sul mare.", "Il re *Eolo* comanda i venti."],
      gioco: "Calma Ulisse: tocca chi può aiutarlo.",
      domanda: {
        testo: "Eolo lo ascolta per un mese. Perché Ulisse si calma?",
        opzioni: ["si è confidato con qualcuno", "ha mangiato tanto", "il mare era calmo"],
        giusta: 0, aiuto: "Che cosa ti aiuta, quando hai paura?"
      }
    },
    otre: {
      icona: "otre", titolo: "Il dono",
      libro: ["Eolo chiude i venti contrari in un *otre*:", "un sacco di pelle, legato con un filo d'argento."],
      gioco: "Chiudi i venti nell'otre. Zefiro no!",
      domanda: {
        testo: "Fuori dall'otre resta solo *Zefiro*. Perché lui?",
        opzioni: ["soffia verso Itaca", "è il più forte", "non c'era posto"],
        giusta: 0, aiuto: "Dove deve andare Ulisse?"
      }
    },
    porto: {
      icona: "barca", titolo: "Al porto",
      libro: ["I compagni caricano la nave.", "Ulisse corre a bordo con l'otre."],
      gioco: "Corri sugli scogli fino alla nave.",
      domanda: {
        testo: "Una raffica ti spinge. Cosa ti tiene fermo?",
        opzioni: ["fermarti, ben piantato", "saltare in alto", "correre controvento"],
        giusta: 0, aiuto: "Chi è fermo e ben appoggiato si sposta di meno."
      }
    },
    respiro: {
      icona: "vento", titolo: "La vela e il respiro",
      libro: ["Zefiro gonfia la vela.", "La nave parte verso Itaca."],
      gioco: "Tieni premuto: prendi aria. Lascia: soffia nella vela.",
      domanda: {
        testo: "Quale soffio spinge più lontano una vela?",
        opzioni: ["lungo e lento", "corto e veloce", "nessuno: trattengo l'aria"],
        giusta: 0, aiuto: "Pensa a una candela: la fai piegare di più con un soffio lungo o a scatti?"
      }
    },
    timone: {
      icona: "timone", titolo: "Nove giorni al timone",
      libro: ["Per nove giorni Ulisse guida la nave.", "Non lascia mai il *timone* a nessuno."],
      gioco: "Guida la nave tra gli scogli. Se sei stanco, riposa.",
      domanda: {
        testo: "Nove giorni senza dormire. E i riflessi?",
        opzioni: ["più lenti", "più veloci", "uguali"],
        giusta: 0, aiuto: "Ricordi i cocchi? Il tempo più lungo era quello del cervello che decide."
      }
    },
    battito: {
      icona: "battito", titolo: "Il battito del timoniere",
      libro: ["Ulisse è stanchissimo.", "Cuore a mille!"],
      gioco: "Conta il tuo battito: tocca a ogni colpo.",
      domanda: {
        testo: "40 battiti in 30 secondi. Quanti in un minuto?",
        opzioni: ["80", "40", "120"],
        giusta: 0, aiuto: "Un minuto è fatto di due volte 30 secondi."
      }
    },
    sonno: {
      icona: "luna", titolo: "Itaca in vista",
      libro: ["Si vedono i fuochi di Itaca.", "Ma Ulisse, sfinito, si addormenta."],
      gioco: "Batti il tempo del cuore che dorme.",
      domanda: {
        testo: "Dormi, e il cuore batte lo stesso. Perché?",
        opzioni: ["va da solo, senza pensarci", "perché sogni", "non batte di notte"],
        giusta: 0, aiuto: "Hai mai deciso tu di far battere il cuore?"
      }
    },
    tempesta: {
      icona: "fulmine", titolo: "L'otre aperto",
      libro: ["I compagni pensano che nell'otre ci sia oro.", "Lo aprono: escono tutti i venti!"],
      gioco: "Tieni dritta la nave nella tempesta.",
      domanda: {
        testo: "Aprono l'otre di nascosto. Che cosa è mancato?",
        opzioni: ["chiedere a Ulisse", "la forza", "il cibo"],
        giusta: 0, aiuto: "Avevano un dubbio. A chi potevano chiedere?"
      }
    },
    rifiuto: {
      icona: "corona", titolo: "Di nuovo da Eolo",
      libro: ["La tempesta li riporta da Eolo.", "Questa volta Eolo dice di no."],
      gioco: "Torna alla nave tra gli scogli.",
      domanda: {
        testo: "Ulisse ha perso tutto. Che cosa fa per primo?",
        opzioni: ["si calma, poi pensa", "grida coi compagni", "rinuncia a tornare"],
        giusta: 0, aiuto: "Con il cuore agitato si pensa bene o male?"
      }
    },
    piano: {
      icona: "casa", titolo: "Piano piano, verso casa",
      libro: ["Nel libro Ulisse arriva a Itaca", "solo dopo tanti anni."],
      gioco: "Nel gioco: calma i venti con il respiro.",
      domanda: {
        testo: "Respiri piano e il battito scende poco. Perché?",
        opzioni: ["normale: l'effetto è piccolo", "ho sbagliato tutto", "il respiro non c'entra"],
        giusta: 0, aiuto: "Il respiro è un freno leggero, non un interruttore."
      }
    }
  },

  obiettivi: {
    fiducia: "Tocca chi lo aiuta",
    venti: "Venti nell'otre. Zefiro no!",
    lega: "Tieni premuto sul nodo",
    respira: "Tieni: aria dentro. Lascia: fuori",
    respiraMic: "Annusa, poi soffia piano",
    timone: "Trascina. Stanco? RIPOSA",
    polso: "Tocca a ogni battito",
    camera: "Dito fermo sulla fotocamera",
    ritmo: "Tocca quando il cerchio arriva",
    tempesta: "Premi il lato alto, o inclina",
    piano: "Espira piano: calma i venti",
    treRespiri: "Prima tre respiri lenti",
    classe: "Tutti insieme: seguite il cerchio"
  },

  /* frasi brevi durante il gioco */
  d: {
    arrivo: "Ulisse torna dalla guerra. Ha paura.",
    cuoreAlto: "Cuore a mille!",
    eoloNome: "EOLO", reginaNome: "LA REGINA", figlioNome: "UN FIGLIO", figliaNome: "UNA FIGLIA",
    calmo: "CALMO!", festa: "Un mese di feste!",
    dono: "Eolo ha un dono.",
    chiuso: "CHIUSO!", zefiroNo: "ZEFIRO NO! Porta a casa", zefiroVa: "ZEFIRO → ITACA",
    tuttiChiusi: "Tutti dentro! Lega l'otre.", legato: "LEGATO!",
    aNave: "L'otre va sulla nave.",
    corri: "Presto, alla nave!",
    lettura: "Vento come respiro:\nidea del gioco, non del libro.",
    comeSempre: "Annusa un fiore, spegni una candela.",
    oraPiano: "Segui il cerchio. Fuori piano.",
    lascia: "Lascia andare l'aria!",
    mai: "Mai trattenere il fiato a lungo.\nLento e leggero.",
    lento: "LENTO!", bene: "BENE!", veloce: "VELOCE…",
    salpati: "Mare aperto!",
    giorno: "Giorno", riposa: "RIPOSA", euriloco: "Euriloco guida un po'.",
    riposato: "RIPOSO!", addormentato: "Ulisse crolla dal sonno!", scoglio: "SCOGLIO!", nave: "nave",
    affondata: "Nave rotta. Riprova!",
    noveGiorni: "Nove giorni di mare.",
    eroiRiposo: "Anche gli eroi riposano.",
    polso: "Due dita sul polso, lato pollice.\nLo senti?",
    via: "Via", salta: "Non lo sento",
    contato: "{n} battiti in 30 s.",
    perDue: "× 2 = *{bpm}* al minuto",
    strano: "Mmm… Riprova con calma.",
    ulisseBpm: "Ulisse, stanco: *{bpm}*.",
    itaca: "Itaca! I fuochi di casa.",
    dorme: "Ulisse dorme. Cuore lento.",
    perfetto: "PERFETTO!", bene2: "BENE", fuoriTempo: "FUORI TEMPO",
    compagni: "I compagni guardano l'otre…",
    indovinaOtre: "Che cosa c'è nell'otre?",
    oro: "oro", venti: "venti",
    escono: "ESCONO TUTTI I VENTI!",
    rovescia: "ATTENTO!", ribaltata: "Si piega troppo!",
    resistito: "Hai tenuto la nave!", tieniDuro: "TIENI DURO!",
    indietro: "Di nuovo da Eolo.",
    no: "VIA DI QUI!", eoloNo: "Eolo non li aiuta più.",
    tristi: "Ulisse è triste.",
    indovinaCompagni: "Scusa, Ulisse! E lui…",
    arrabbia: "si arrabbia", parla: "respira e parla",
    alleNavi: "Torniamo alla nave.",
    altraStrada: "Nel gioco: i venti sono qui.",
    calmaVento: "Fuori piano: un vento si calma.",
    calmato: "VENTO CALMO!", scappato: "TROPPO VELOCE!",
    casa: "ITACA!", arrivati: "A casa, finalmente.",
    tocca: "Tocca!",
    fotocamera: "Con la fotocamera",
    camNo: "Niente fotocamera: usiamo il polso.",
    camAppoggia: "Appoggia il dito sulla fotocamera dietro",
    camFermo: "Resta fermo…",
    camDito: "Rimetti il dito!",
    camNota: "Non è uno strumento medico. Nessuna immagine viene salvata.",
    camDebole: "Non lo sento bene: proviamo con il polso.",
    camRisultato: "La fotocamera conta *{bpm}* battiti al minuto.",
    classe1: "Sfida di classe: tutti insieme, una nave sola.",
    classe2: "Annusate un fiore per 4 secondi,\nsoffiate piano per 6.",
    classeFine: "Brava classe! {n} respiri lenti su {t}.",
    riposoPremio: "Hai riposato:\nun cuore in più!",
    micTitolo: "Respirare davvero?",
    micTesto: "Il telefono può sentire il tuo soffio leggero.\nNon registra niente e non manda niente.\nSe preferisci, usi il dito.",
    micSi: "Sì, col soffio", micNo: "No, col dito",
    micNegato: "Niente microfono: col dito.",
    micSilenzio: "Silenzio…", micProva: "Soffia piano: spegni una candela lontana", micPronto: "Pronto!",
    micOk: "Ti sento! Soffia piano, a lungo.", micDebole: "Ti sento poco: avvicinati un po'.",
    piuPiano: "PIÙ PIANO!",
    leggero: "Lento e leggero: non più forte del solito."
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
        testo: "Un amico trema prima di una gara. Come lo aiuti?",
        opzioni: ["gli sto vicino", "gli dico «fifone»", "lo lascio solo"],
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
        { schema: "scambio", testo: "Quando *espiri*, esce l'anidride carbonica…\nma anche ossigeno che il corpo non ha usato!", attesa: 3.6 }
      ],
      domanda: {
        testo: "Nel soccorso si soffia aria in bocca. Perché aiuta?",
        opzioni: ["c'è ancora ossigeno", "c'è solo anidride carbonica", "scalda e basta"],
        giusta: 0, aiuto: "Guarda lo schema: che cosa c'è ancora nell'aria che esce?"
      }
    },
    comando: {
      titolo: "Che cosa comandi tu",
      schede: [
        { schema: "comando", testo: "Il *respiro* lo puoi cambiare quando vuoi.", attesa: 2.8, fino: 2 },
        { schema: "comando", testo: "Il *battito* no, non direttamente:\ncambia con il movimento e le emozioni.", attesa: 3.4 }
      ],
      domanda: {
        testo: "Devi parlare in classe e il cuore corre. Che fai?",
        opzioni: ["respiro, aria fuori piano", "ordino al cuore: fermo!", "trattengo il fiato"],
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
        testo: "Battito di Ulisse: 70, poi 130, poi 90. Cosa ha fatto?",
        opzioni: ["fermo, remato, riposato", "ha sempre dormito", "remato sempre di più"],
        giusta: 0, aiuto: "Che cosa fa salire il battito? Che cosa lo fa scendere?"
      }
    },
    conta: {
      titolo: "Contare il battito",
      schede: [
        { schema: "conta30", testo: "Il battito si sente al *polso*,\ndal lato del pollice.", attesa: 2.8, fino: 1 },
        { schema: "conta30", testo: "Conta per *30 secondi*. Poi fai per 2.", attesa: 2.8 }
      ],
      domanda: {
        testo: "Perché non contare 10 secondi, poi fare per 6?",
        opzioni: ["l'errore crescerebbe 6 volte", "10 secondi sono troppi", "in 10 secondi non batte"],
        giusta: 0, aiuto: "Se sbagli di un battito, poi moltiplichi anche l'errore."
      }
    },
    sempre: {
      titolo: "Il cuore di notte",
      schede: [
        { schema: "battitoNotte", testo: "Il cuore batte *sempre*,\nanche quando dormi.", attesa: 2.8, fino: 2 },
        { schema: "battitoNotte", testo: "Di notte batte più *piano*:\nil corpo riposa.", attesa: 2.8 }
      ],
      domanda: {
        testo: "Di notte il cuore rallenta. Perché può?",
        opzioni: ["muscoli fermi: meno ossigeno", "c'è meno aria", "il cuore dorme"],
        giusta: 0, aiuto: "Per chi lavora il cuore? Per i muscoli che si muovono…"
      }
    },
    freno: {
      titolo: "Il freno del respiro",
      schede: [
        { schema: "freno", testo: "Espirare piano è come un *freno* leggero\nper il cuore.", attesa: 3, fino: 2 },
        { schema: "freno", testo: "Dentro un po' più lento del solito.\nFuori ancora *più lento*.", attesa: 3.2, fino: 3 },
        { schema: "freno", testo: "Non trattenere mai il fiato a lungo.\nSe gira la testa, fermati.", attesa: 3 }
      ],
      domanda: {
        testo: "Dopo un litigio, quale respiro ti calma?",
        opzioni: ["dentro piano, fuori più piano", "veloce e veloce", "trattengo l'aria"],
        giusta: 0, aiuto: "Che cosa fa da freno: l'aria che entra o quella che esce piano?"
      }
    }
  },

  /* le carte dell'album */
  pagine: {
    fiducia: { titolo: "Persone di fiducia", testo: "Con chi ti vuole bene, la paura scende prima.", icona: "mano", roadmap: "M1.4" },
    scambio: { titolo: "Aria dentro, aria fuori", testo: "Entra ossigeno. Esce anidride carbonica, e anche un po' di ossigeno.", icona: "polmoni", roadmap: "R1.4" },
    comando: { titolo: "Il respiro lo guidi tu", testo: "Il respiro si cambia quando vuoi. Il battito no, non direttamente.", icona: "timone", roadmap: "R1.5" },
    cambia: { titolo: "Il battito cambia", testo: "Sale con il movimento e le emozioni, scende con il riposo.", icona: "battito", roadmap: "R1.3" },
    mioPolso: { titolo: "Il mio polso", testo: "{bpm} battiti al minuto, contati per 30 secondi × 2.", icona: "cuore", roadmap: "R1.2" },
    sempre: { titolo: "Batte anche di notte", testo: "Il cuore non si ferma mai: di notte va più piano.", icona: "luna", roadmap: "R1.1" },
    freno: { titolo: "Il freno del respiro", testo: "Espirare piano aiuta il cuore a rallentare. Un po', e non per tutti allo stesso modo.", icona: "vento", roadmap: "R1.6" },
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
