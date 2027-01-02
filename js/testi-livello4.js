/*
 * Testi del livello 4: le persone di mais (storia: Popol Vuh, testo sacro dei Maya K'iche', Guatemala).
 * Stesse regole degli altri livelli: frasi corte, *parole evidenziate*, parole difficili spiegate prima di usarle.
 * Nessuna citazione: le vicende sono riassunte con parole nostre. È il racconto sacro di un popolo che vive oggi.
 * Sul cibo: nessun conteggio, nessun cibo vietato o cattivo, mai l'invito a mangiare meno.
 */
window.TESTI.livello4 = {
  nome: "Il campo di mais",

  prologo: [
    { immagine: "mais", testo: "*Guatemala*, in America Centrale.\nQui vivono i *Maya K'iche'*." },
    { immagine: "libro", testo: "Il loro libro sacro si chiama *Popol Vuh*.\nRacconta come sono nate le persone." },
    { immagine: "mano", testo: "Ancora oggi molti Maya coltivano il mais\ne raccontano questa storia." },
    { immagine: "nonna", testo: "La nonna *Xmucane* è molto saggia.\nIl suo nome si legge Shmucané." },
    { immagine: "stella", testo: "Nel racconto tu non ci sei.\nNel gioco aiuti la nonna." }
  ],

  capitoli: {
    vuoto: {
      icona: "onda", titolo: "Il mondo vuoto",
      libro: ["All'inizio ci sono solo il cielo e il mare.", "I creatori parlano tra loro, e il mondo nasce."],
      gioco: "Tocca le parole e fai nascere il mondo.",
      domanda: {
        testo: "Una pianta, una volpe e una persona sono molto diverse. Di che cosa hanno bisogno tutte e tre?",
        perche: "Tutti gli esseri viventi hanno bisogno di acqua e di energia. Le piante prendono l'energia dalla luce, gli animali e le persone dal cibo.",
        opzioni: ["di acqua e di energia", "di terra e di una tana", "di dormire tutta la notte"],
        giusta: 0, aiuto: "Pensa a che cosa succede se una pianta resta al buio e senza acqua."
      }
    },
    prove: {
      icona: "mano", titolo: "Fango e legno",
      libro: ["I creatori provano a fare le persone con il fango.", "Poi provano con il legno."],
      gioco: "Costruisci le figure e guarda se funzionano.",
      ripasso: { testo: "*Ripasso.* Di che cosa sono fatti i muscoli, il cuore e la pelle?", opzioni: ["di cellule", "di sangue", "di ossa"], giusta: 0, aiuto: "Ricordi i mattoncini del corpo?", perche: "Tutto il corpo è fatto di cellule. Per farne di nuove servono i materiali del cibo." },
      domanda: {
        testo: "Le persone di legno camminano e parlano, ma non ricordano e non sentono niente. Che cosa manca?",
        perche: "Nel racconto non hanno cuore né memoria. Per i Maya K'iche' una persona sente, ricorda e rispetta gli altri.",
        opzioni: ["il cuore e la memoria", "le gambe e le braccia", "la bocca e le parole"],
        giusta: 0, aiuto: "Camminare lo sanno fare. Che cosa non sanno fare?"
      }
    },
    animali: {
      icona: "corsa", titolo: "Gli animali guida",
      libro: ["Quattro animali conoscono un posto pieno di cibo.", "Lì crescono il mais giallo e il mais bianco."],
      gioco: "Segui la tua guida e riempi lo zaino.",
      domanda: {
        testo: "Quattro animali diversi portano la stessa notizia. Che cosa cambia rispetto a uno solo?",
        perche: "Quando più voci dicono la stessa cosa è più facile fidarsi. E ognuno ha visto un pezzo di strada.",
        opzioni: ["è più facile fidarsi", "la strada diventa più corta", "la notizia diventa più vecchia"],
        giusta: 0, aiuto: "Se un solo amico ti dice una cosa strana ci credi subito? E se te la dicono in quattro?"
      }
    },
    fame: {
      icona: "cuore", titolo: "La fame e la sazietà",
      libro: ["Il viaggio è stato lungo.", "Questa scena l'ha inventata il gioco."],
      gioco: "Ascolta che cosa chiede il corpo.",
      ripasso: { testo: "*Ripasso.* Che cosa vuol dire quando hai sete?", opzioni: ["il corpo chiede acqua", "il corpo chiede cibo", "il corpo ha bevuto troppo"], giusta: 0, aiuto: "Pensa a quando giochi al sole.", perche: "La sete è un buon segnale. Quando arriva, bevi." },
      domanda: {
        testo: "Hai mangiato e la pancia è piena, ma nel piatto c'è ancora qualcosa. Che cosa ti dice il corpo?",
        perche: "La sazietà è il messaggio che per ora basta. Quello che avanza si può tenere per dopo.",
        opzioni: ["che per ora basta", "che il cibo è cattivo", "che devo finire tutto"],
        giusta: 0, aiuto: "Come ti senti quando la pancia è piena?"
      }
    },
    pancia: {
      icona: "fulmine", titolo: "Le farfalle nella pancia",
      libro: ["Domani parlerai davanti a tutto il villaggio.", "Anche questa scena l'ha inventata il gioco."],
      gioco: "Aiuta le farfalle a posarsi.",
      domanda: {
        testo: "Prima di uno spettacolo hai lo stomaco chiuso. Dopo ti torna l'appetito. Come mai?",
        perche: "L'emozione cambia quello che senti nella pancia. Quando l'emozione scende, la fame può tornare.",
        opzioni: ["la pancia sentiva l'emozione", "prima il cibo era meno buono", "la pancia era ancora piena"],
        giusta: 0, aiuto: "Che cosa è cambiato tra prima e dopo?"
      }
    },
    macina: {
      icona: "ingranaggi", titolo: "La nonna macina il mais",
      libro: ["La nonna Xmucane macina il mais nove volte.", "Con il mais e l'acqua si faranno le persone."],
      gioco: "Macina piano, con un ritmo che non cambia.",
      ripasso: { testo: "*Ripasso.* Quale respiro aiuta il cuore a rallentare un po'?", opzioni: ["quello con l'aria che esce piano", "quello veloce, come dopo la corsa", "quello che si ferma a metà"], giusta: 0, aiuto: "Ricordi il soffio che teneva gonfia la vela?", perche: "Quando l'aria esce piano il cuore rallenta un po'. L'effetto è piccolo e cambia da persona a persona." },
      domanda: {
        testo: "Mangi un panino di corsa, mentre guardi un video. Dopo ti accorgi di essere troppo pieno. Che cosa è successo?",
        perche: "La sazietà arriva con qualche minuto di ritardo. Se mangi con calma riesci a sentirla.",
        opzioni: ["non hai sentito il messaggio in tempo", "i panini riempiono più degli altri cibi", "la pancia si è ristretta per il video"],
        giusta: 0, aiuto: "Dove era la tua attenzione?"
      }
    },
    persone: {
      icona: "bimbo", titolo: "Le persone di mais",
      libro: ["Il mais diventa la carne delle prime quattro persone.", "L'acqua diventa il loro sangue."],
      gioco: "Dai forma alle quattro persone.",
      domanda: {
        testo: "Il racconto dice che siamo fatti di mais. La scienza che cosa dice?",
        perche: "Il corpo usa il cibo per crescere e per ripararsi. Il racconto lo dice con un'immagine.",
        opzioni: ["il cibo serve a costruire il corpo", "nel corpo ci sono davvero chicchi", "il cibo dà energia e nient'altro"],
        giusta: 0, aiuto: "Che cosa usa il corpo per fare cellule nuove?"
      }
    },
    pasto: {
      icona: "sole", titolo: "Il cibo per tutti",
      libro: ["Ora nel villaggio ci sono persone vere.", "La sfida finale è un'idea del gioco."],
      gioco: "Usa tutto quello che hai imparato.",
      domanda: {
        testo: "In un villaggio il cibo basta per tutti, ma alcuni non ne ricevono. Che cosa bisogna cambiare?",
        perche: "Il cibo è un diritto di ogni persona. Quando ce n'è abbastanza il problema è come si divide.",
        opzioni: ["il modo in cui si divide", "il numero delle persone", "la quantità di mais nei campi"],
        giusta: 0, aiuto: "Il cibo c'è. Allora che cosa non funziona?"
      }
    }
  },

  obiettivi: {
    parole: "Tocca le parole dei creatori",
    fango: "Metti il fango al suo posto",
    legno: "Metti il legno al suo posto",
    chiama: "Chiedi qualcosa alla persona di legno",
    tasche: "Metti ogni cibo nella sua tasca",
    libero: "Scegli tre cibi per il viaggio",
    messaggi: "Che cosa chiede il corpo?",
    scodella: "Mangia piano e fermati quando sei sazio",
    farfalle: "Respira e posa le farfalle",
    macinaRespiro: "Un respiro lento, un giro di macina",
    macinaDito: "Avanti e indietro, piano",
    macinaMusica: "Macina quando il cerchio arriva",
    versa: "Tieni premuto e versa l'acqua",
    forma: "Porta l'impasto sulle figure",
    vicino: "Cerca vicino a te i messaggi del corpo",
    villaggio: "Dai a ognuno quello che manca",
    pazienza: "Nove giri lenti di macina"
  },

  d: {
    /* il mondo vuoto */
    silenzio: "Il mare è fermo. Non c'è nessuno.",
    parole: ["terra", "monti", "piante", "animali"],
    nato: { terra: "La terra", monti: "I monti", piante: "Le piante", animali: "Gli animali" },
    manca: "Il mondo è bello, ma manca qualcuno\nche sappia parlare e ricordare.",
    nonnaArriva: "«Vieni, ho bisogno di aiuto.»",
    /* fango e legno */
    fango: "Prima prova. Una persona di fango.",
    pioggia: "Comincia a piovere.",
    sciolta: "Il fango è molle. Con l'acqua si scioglie.",
    legno: "Seconda prova. Una persona di legno.",
    cammina: "Cammina. E sa anche parlare.",
    domande: ["Come stai?", "Ti ricordi di me?", "Che cosa senti?"],
    risposte: ["Io cammino.", "Io parlo.", "Niente."],
    vuota: "Non ricorda e non sente. Non ha cuore.",
    nonDurano: "Le persone di legno non durarono.",
    servono: "Servono i materiali giusti.",
    /* gli animali */
    guida: { volpe: "Una volpe arriva di corsa.", coyote: "Un coyote arriva di corsa.", pappagallo: "Un pappagallo arriva in volo.", corvo: "Un corvo arriva in volo." },
    altri: "Con lei ci sono altri tre animali.\nTutti indicano la stessa montagna.",
    altriLui: "Con lui ci sono altri tre animali.\nTutti indicano la stessa montagna.",
    segui: "Seguiamo la guida.",
    campo: "Il campo è pieno di cose da mangiare.",
    aggiunta: "Nel racconto ci sono mais, frutti e miele.\nIl resto lo aggiunge il gioco.",
    tasche: ["energia", "costruire", "proteggere"],
    altraTasca: "Prova un'altra tasca",
    cibi: { mais: "mais", patata: "patata dolce", fagioli: "fagioli", uova: "uova", zucca: "zucca", pomodoro: "pomodori", miele: "miele", acqua: "acqua" },
    tuttoUtile: "Ogni cibo fa più di una cosa.\nLe tasche dicono quella che fa di più.",
    strada: "Ora si cammina. Quanto dura l'energia?",
    pocaVarieta: "La fame è tornata presto.\nProva cibi più diversi.",
    molta: "L'energia è durata fino a sera.",
    /* fame e sazietà */
    ascolta: "Il corpo manda messaggi. Rispondi tu.",
    messaggi: [
      { t: "La pancia brontola", r: "mangia" },
      { t: "La bocca è secca", r: "bevi" },
      { t: "La pancia è piena", r: "basta" },
      { t: "Dopo la corsa ho sete", r: "bevi" },
      { t: "Penso solo al pranzo", r: "mangia" }
    ],
    azioni: { mangia: "mangio", bevi: "bevo", basta: "mi fermo" },
    riascolta: "Riascolta il messaggio",
    ascoltato: "Il corpo ringrazia",
    scodella: "La nonna ti dà una scodella calda.",
    ritardo: "Il messaggio della sazietà arriva piano.\nTra un boccone e l'altro aspetta un po'.",
    scala: ["ho molta fame", "ho fame", "sto bene", "sono sazio", "sono troppo pieno"],
    boccone: "Un boccone", sazio: "Sono sazio",
    ancoraFame: "La pancia chiede ancora",
    troppoPieno: "Ora sei un po' troppo pieno.\nPassa da solo. Succede a tutti.",
    giusto: "Hai sentito il messaggio.",
    /* la pancia */
    domani: "Domani devi parlare davanti a tutti.",
    farfalle: "Nella pancia si muove qualcosa.\nSembrano farfalle.",
    chiedi: "Che cosa senti?",
    nessunaSbagliata: "Nessuna carta è sbagliata",
    emozioni: [["😨", "paura"], ["😬", "agitazione"], ["🤩", "entusiasmo"], ["😟", "preoccupazione"], ["😳", "vergogna"], ["🤔", "curiosità"]],
    nome: "Hai scelto *{e}*. Ora ha un nome.",
    posate: "Le farfalle si sono posate.\nQualcuna è rimasta, e va bene così.",
    posata: "Posata",
    adulto: "Se la pancia fa male spesso,\ndillo a un adulto.",
    bosco: "Per il villaggio si passa dal bosco delle api.",
    /* la macina */
    pietra: "Questa è la pietra per macinare.",
    piano: "«Piano. Il mais non ha fretta.»",
    giro: "giro", troppoSvelto: "Troppo svelto, il mais salta via",
    aTempo: "A tempo", quasi: "Quasi", fuoriTempo: "Fuori tempo",
    farina: "La farina è fine come polvere.",
    acqua: "Ora ci vuole l'acqua.",
    ancoraAcqua: "Ancora un po'", troppaAcqua: "Troppa. Aggiungiamo altra farina",
    impasto: "L'impasto è pronto.",
    altopiano: "Bisogna portarlo in cima all'altopiano.",
    /* le persone */
    forma: "Quattro figure aspettano l'impasto.",
    viva: "Eccomi",
    vive: "Le persone di mais parlano, ascoltano e ricordano.",
    grazie: "Per prima cosa dicono grazie.",
    lontano: "All'inizio vedono tutto, anche le cose più lontane.",
    nebbia: "Allora i creatori mettono un po' di nebbia\ndavanti ai loro occhi.",
    vicino: "Da quel giorno le persone vedono bene\nsolo quello che è vicino.",
    nostro: "Vicino a noi c'è anche il corpo.\nQuesto collegamento lo fa il gioco.",
    segnali: ["ho fame", "ho sete", "sono stanco"],
    /* la sfida finale */
    villaggio: "Il villaggio ha fame. A ogni piatto manca qualcosa.",
    mancaEnergia: "manca l'energia", mancaCostruire: "manca il cibo che costruisce", mancaProteggere: "manca il cibo che protegge", mancaAcqua: "manca l'acqua",
    completo: "Completo", nonManca: "Questo c'è già",
    viaggio: "Il villaggio ha bisogno di altro mais.\nLa strada è lunga.",
    pazienza: "Il villaggio aspetta la farina.\nLa macina vuole calma.",
    tutti: "Oggi mangiano tutti.",
    ricompensa: { ricetta: "La nonna ti insegna una ricetta.", creatura: "Una farfalla del campo resta con te.", potere: "La nonna ti insegna le mani calme.\nNelle prove avrai un cuore in più." },
    /* le scritte dei gesti */
    gestoVersa: "Tieni premuto", gestoBasta: "Lascia", gestoTrascina: "Trascina",
    lento: "Lento", bene: "Bene", veloce: "Più piano", tu: "TU"
  },

  spiegazioni: {
    cibo: {
      titolo: "A che cosa serve il cibo",
      schede: [
        { schema: "cibo", testo: "Il cibo ci dà *energia*.\nServe per muoversi, pensare e stare caldi.", attesa: 3, fino: 1 },
        { schema: "cibo", testo: "Il cibo ci dà anche i *materiali*\nper crescere e riparare il corpo.", attesa: 3 }
      ],
      domanda: {
        testo: "Ti sei sbucciato un ginocchio. Dopo qualche giorno la pelle è tornata. Con che cosa l'ha rifatta il corpo?",
        perche: "Il corpo ripara la pelle con i materiali che arrivano dal cibo.",
        opzioni: ["con i materiali del cibo", "con l'aria che la asciuga", "con il materiale del cerotto"],
        giusta: 0, aiuto: "Da dove prende i mattoni il corpo?"
      }
    },
    pasto: {
      titolo: "Un pasto completo",
      schede: [
        { schema: "pasto", testo: "In un *pasto completo* ci sono cibi diversi.\nInsieme danno energia che dura.", attesa: 3.2, fino: 1 },
        { schema: "pasto", testo: "Il miele e i dolci non sono cattivi.\nMa da soli non bastano a lungo.", attesa: 3.2 }
      ],
      domanda: {
        testo: "Hai una gita di tutta la mattina. Quale colazione ti accompagna più a lungo?",
        perche: "Pane, uova e frutta insieme danno energia che dura e materiali per il corpo.",
        opzioni: ["pane, uova e un frutto", "una bibita dolce e caramelle", "niente, così sei più leggero"],
        giusta: 0, aiuto: "Quale colazione ha cibi diversi?"
      }
    },
    fame: {
      titolo: "Fame e sazietà",
      schede: [
        { schema: "fameScala", testo: "La *fame* dice che serve cibo.\nLa *sazietà* dice che per ora basta.", attesa: 3.2, fino: 1 },
        { schema: "fameScala", testo: "La fame cambia ogni giorno.\nCresce se corri, se cresci, se fa freddo.", attesa: 3.2 }
      ],
      domanda: {
        testo: "Ieri hai corso tanto e oggi hai più fame del solito. Che cosa vuol dire?",
        perche: "Il corpo ha usato più energia e ne chiede altra. È un messaggio giusto da ascoltare.",
        opzioni: ["il corpo chiede altra energia", "ieri hai mangiato troppo", "è meglio resistere fino a domani"],
        giusta: 0, aiuto: "Che cosa hai usato correndo?"
      }
    },
    pancia: {
      titolo: "La pancia sente",
      schede: [
        { schema: "panciaTesta", testo: "La pancia e il cervello\nsi mandano messaggi tutto il giorno.", attesa: 3, fino: 1 },
        { schema: "panciaTesta", testo: "Per questo un'emozione si può sentire\ncome *farfalle* o come un nodo.", attesa: 3.2 }
      ],
      domanda: {
        testo: "Marta ha mal di pancia ogni lunedì prima di scuola. Che cosa conviene fare?",
        perche: "Può essere un'emozione oppure altro. Un adulto può aiutare a capirlo.",
        opzioni: ["parlarne con un adulto di cui si fida", "non dirlo a nessuno, tanto poi passa", "restare a casa tutti i lunedì"],
        giusta: 0, aiuto: "Succede spesso. Chi può aiutarla a capire?"
      }
    },
    acqua: {
      titolo: "L'acqua nel corpo",
      schede: [
        { schema: "acquaCorpo", testo: "Metà del corpo, o anche di più, è *acqua*.\nSta nel sangue e in tutte le cellule.", attesa: 3.2, fino: 1 },
        { schema: "acquaCorpo", testo: "Un po' ne esce con il sudore,\ncon la pipì e con il respiro.", attesa: 3 }
      ],
      domanda: {
        testo: "D'inverno non sudi, ma ogni tanto hai sete lo stesso. Perché?",
        perche: "Il corpo perde acqua anche con la pipì e con il respiro. La sete ti avvisa quando serve bere.",
        opzioni: ["l'acqua esce anche con il respiro", "la sete arriva a caso, senza motivo", "d'inverno il corpo usa più sale"],
        giusta: 0, aiuto: "Soffia su un vetro freddo. Che cosa ci resta sopra?"
      }
    },
    calma: {
      titolo: "Mangiare con calma",
      schede: [
        { schema: "calmaPasto", testo: "Se mangi piano senti meglio i *sapori*.", attesa: 2.8, fino: 1 },
        { schema: "calmaPasto", testo: "E hai il tempo di sentire\nquando la fame è passata.", attesa: 3 }
      ],
      domanda: {
        testo: "La mensa è rumorosa e hai solo dieci minuti. Quale cosa puoi provare?",
        perche: "Non sempre si può mangiare con calma. Anche solo i primi bocconi piano aiutano a sentire il corpo.",
        opzioni: ["mangiare piano i primi bocconi", "mangiare tutto nel primo minuto", "saltare il pranzo e uscire prima"],
        giusta: 0, aiuto: "Quale scelta ti lascia sentire la fame e la sazietà?"
      }
    }
  },

  pagine: {
    cibo: { titolo: "A che cosa serve il cibo", testo: "Il cibo dà energia e materiali per crescere e riparare il corpo.", icona: "mais", roadmap: "A1.1" },
    pasto: { titolo: "Un pasto completo", testo: "Cibi diversi insieme danno energia che dura. Nessun cibo è cattivo.", icona: "sole", roadmap: "A1.4" },
    fame: { titolo: "Fame e sazietà", testo: "Sono messaggi del corpo. La fame cambia ogni giorno.", icona: "cuore", roadmap: "A1.2" },
    pancia: { titolo: "La pancia sente", testo: "Le emozioni si sentono anche nella pancia. Se fa male spesso, dillo a un adulto.", icona: "fulmine", roadmap: "A1.5" },
    acqua: { titolo: "L'acqua nel corpo", testo: "Metà del corpo, o anche di più, è acqua. La sete ti avvisa quando bere.", icona: "goccia", roadmap: "A1.3" },
    calma: { titolo: "Mangiare con calma", testo: "Se mangi piano senti i sapori e senti quando sei sazio.", icona: "orologio", roadmap: "A1.6" },
    campo: { titolo: "Mais, fagioli e zucca", testo: "In America Centrale crescono insieme da migliaia di anni. Il fagiolo si arrampica sul mais e la zucca copre la terra.", icona: "foglia", roadmap: "A1.4" },
    diritto: { titolo: "Il cibo è un diritto", testo: "Ognuno ha diritto a quello che serve per vivere in salute, anche al cibo. Dichiarazione universale, articolo 25.", icona: "mano", roadmap: "D25" },
    ricetta: { titolo: "La ricetta della nonna", testo: "Farina di mais, acqua e un pizzico di sale. Si fanno dischi sottili e si cuociono su una piastra calda, insieme a un adulto. Sono le tortillas.", icona: "mais", roadmap: "★10" },
    creatura: { titolo: "La farfalla della pancia", testo: "Vola quando sei emozionato. Se respiri piano si posa.", icona: "stella", roadmap: "★10" },
    potere: { titolo: "Mani calme", testo: "Un ritmo lento e uguale. Nelle prove hai un cuore in più.", icona: "mano", roadmap: "★10" },
    oroSentiero: { titolo: "Carta d'oro: il sentiero", testo: "Tre pezzi trovati seguendo la guida.", icona: "corsa", roadmap: "★11", oro: true },
    oroApi: { titolo: "Carta d'oro: il bosco delle api", testo: "Tre pezzi trovati tra api e armadilli.", icona: "foglia", roadmap: "★12", oro: true },
    oroAltopiano: { titolo: "Carta d'oro: l'altopiano", testo: "Tre pezzi trovati dove l'aria è più sottile.", icona: "vento", roadmap: "★13", oro: true },
    oroViaggio: { titolo: "Carta d'oro: il luogo del mais", testo: "Tre pezzi trovati nell'ultimo viaggio.", icona: "mais", roadmap: "★14", oro: true }
  },

  finale: {
    titolo: "Fine del capitolo",
    diritto: "Ognuno ha diritto al *cibo* e a quello che serve per vivere in salute.",
    fonte: "Dichiarazione universale dei diritti umani, articolo 25",
    diritto2: "Tutte le persone hanno la stessa *dignità*.",
    fonte2: "Dichiarazione universale dei diritti umani, articolo 1",
    domanda: "Quante persone hanno lavorato per il tuo ultimo pranzo?",
    adulto: "Il Popol Vuh parla della nascita del mondo e non di diritti. Questo collegamento lo fa il gioco.",
    torna: "Torna all'inizio",
    punti: "punti", stelle: "stelle", carte: "carte"
  }
};

/* ciò che il livello 4 aggiunge ai testi comuni */
(function (T) {
  "use strict";
  Object.assign(T.avventura.nomi, { sentiero: "Il sentiero della guida", api: "Il bosco delle api", altopiano: "L'altopiano", viaggio: "Il luogo del mais" });
  Object.assign(T.avventura.intro, {
    sentiero: "Corri e salta.\nSe il *fiato* finisce, fermati.",
    api: "Le api difendono il miele.\nPassa sotto o salta.",
    altopiano: "In alto c'è vento.\nFermati e *respira*.",
    viaggio: "È la strada più lunga.\nUsa il fiato con calma."
  });
  T.avventura.piumePappagallo = "Ora salti due volte";
  Object.assign(T.paroleNuove, {
    altopiano: { parola: "altopiano", frase: "Un *altopiano* è una pianura in alto,\nin mezzo alle montagne." },
    macina: { parola: "macina", frase: "La *macina* è una pietra che schiaccia\ni chicchi. Così il mais diventa farina." }
  });
  Object.assign(T.schemi, {
    altopiano: { alto: "in alto", piatto: "piatto" },
    macina: { chicchi: "chicchi", farina: "farina" },
    cibo: { energia: "energia", materiali: "materiali", muovi: "muoversi", ripara: "riparare" },
    pasto: { insieme: "cibi diversi", solo: "solo miele", tempo: "tempo", energia: "energia" },
    fameScala: { fame: "fame", bene: "sto bene", sazio: "sazio", cambia: "cambia ogni giorno" },
    panciaTesta: { cervello: "cervello", pancia: "pancia", messaggi: "messaggi", farfalle: "farfalle", nodo: "un nodo" },
    acquaCorpo: { acqua: "acqua", sudore: "sudore", pipi: "pipì", respiro: "respiro" },
    calmaPasto: { sapore: "sapori", tempo: "tempo", sazio: "sono sazio" }
  });
})(window.TESTI);
