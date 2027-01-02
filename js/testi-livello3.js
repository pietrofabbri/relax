/*
 * Testi del livello 3: Sinuhe e le ombre (storia: il Racconto di Sinuhe, Egitto, circa 3900 anni fa).
 * Stesse regole degli altri livelli: frasi corte, *parole evidenziate*, parole difficili spiegate prima di usarle.
 * Nessuna citazione dal racconto: le vicende sono riassunte con parole nostre.
 * Le emozioni non hanno risposte sbagliate. Il gioco non sostituisce un aiuto, e lo dice.
 */
window.TESTI.livello3 = {
  nome: "Sinuhe e le ombre",

  prologo: [
    { immagine: "cartina-egitto", testo: "*Egitto*, circa 3900 anni fa." },
    { immagine: "libro", testo: "Un racconto molto antico\nparla di un uomo di nome *Sinuhe*." },
    { immagine: "corona", testo: "Sinuhe lavora nel palazzo del re.\nOra è in viaggio con il principe." },
    { immagine: "luna", testo: "È notte. L'accampamento dorme." },
    { immagine: "sinuhe", testo: "Ora Sinuhe sei tu." }
  ],

  capitoli: {
    notizia: {
      icona: "parola", titolo: "La notizia",
      libro: ["Di notte arriva un messaggero.", "Dice al principe che il vecchio re è morto."],
      gioco: "Prendi le parole che escono dalla tenda.",
      domanda: {
        testo: "Due amici sentono la stessa notizia. Uno ha paura, l'altro è solo sorpreso. Chi sbaglia?",
        perche: "Davanti alla stessa cosa ognuno può sentire un'emozione diversa. Nessuna è sbagliata.",
        opzioni: ["nessuno dei due", "chi ha paura", "chi è solo sorpreso"],
        giusta: 0, aiuto: "Ti è mai capitato di sentire una cosa diversa da un tuo amico?"
      }
    },
    allarme: {
      icona: "battito", titolo: "Il corpo in allarme",
      libro: ["Sinuhe trema e il cuore gli batte forte.", "Si nasconde tra i cespugli."],
      gioco: "Cerca nel corpo la paura, poi resta nascosto.",
      ripasso: { testo: "*Ripasso.* Che cosa fa salire il battito?", opzioni: ["il movimento e le emozioni", "solo il movimento, mai le emozioni", "solo le emozioni, mai il movimento"], giusta: 0, aiuto: "Ricordi Ulisse nella tempesta? Il suo cuore correva anche da fermo.", perche: "Il battito sale quando ti muovi e quando ti emozioni. Poi scende con il riposo." },
      domanda: {
        testo: "Sinuhe è fermo, eppure il cuore corre. Perché?",
        perche: "La paura avvisa tutto il corpo. Il cuore accelera per essere pronto, anche se non ti muovi ancora.",
        opzioni: ["la paura prepara il corpo", "ha corso fino a un momento fa", "si è ammalato per il freddo"],
        giusta: 0, aiuto: "Che cosa ha appena sentito Sinuhe?"
      }
    },
    fiume: {
      icona: "barca", titolo: "Il fiume",
      libro: ["Sinuhe scappa e arriva a un grande fiume.", "Trova una barca senza *timone*."],
      gioco: "Con respiri lenti la barca resta dritta.",
      domanda: {
        testo: "Prima di attraversare Sinuhe respira piano. A che cosa gli serve?",
        perche: "Quando butti fuori l'aria piano, il cuore rallenta un po'. L'effetto è piccolo e non è uguale per tutti.",
        opzioni: ["aiuta il cuore a rallentare", "fa sparire del tutto la paura", "fa passare prima la notte"],
        giusta: 0, aiuto: "Ricordi il freno del respiro, nel mare dei venti?"
      }
    },
    buio: {
      icona: "luna", titolo: "La fuga nel buio",
      libro: ["Sinuhe cammina di notte nel deserto.", "Ha paura che qualcuno lo segua."],
      gioco: "Dai un nome a ciò che senti e respira piano. La luce cresce.",
      ripasso: { testo: "*Ripasso.* Quale respiro fa da freno al cuore?", opzioni: ["dentro piano, fuori più piano", "corto e veloce, senza pause", "forte, con la bocca aperta"], giusta: 0, aiuto: "Ricordi la vela di Ulisse? Quale soffio la teneva gonfia più a lungo?", perche: "Quando butti fuori l'aria il cuore rallenta un po'. Se lo fai piano, lo aiuti." },
      domanda: {
        testo: "Nessuno sta cercando Sinuhe, ma lui non lo sa. La sua paura è vera?",
        perche: "Il pericolo non c'è, ma la paura si sente davvero. Non serve vergognarsi.",
        opzioni: ["sì, la sente davvero", "no, perché non c'è pericolo", "no, perché lui è coraggioso"],
        giusta: 0, aiuto: "Una cosa è il pericolo, un'altra è quello che senti."
      }
    },
    sete: {
      icona: "goccia", titolo: "La sete",
      libro: ["Nel deserto Sinuhe ha tanta sete.", "Lo aiutano dei *pastori* che vivono lì."],
      gioco: "Trova l'acqua vera e bevi a piccoli sorsi.",
      domanda: {
        testo: "Sinuhe è forte, ma chiede aiuto a chi non conosce. Che cosa ha capito?",
        perche: "Da solo non trovava l'acqua. Chiedere aiuto è un modo per risolvere un problema.",
        opzioni: ["che chiedere aiuto risolve un problema", "che chi chiede aiuto è una persona debole", "che degli sconosciuti ci si fida sempre"],
        giusta: 0, aiuto: "Che cosa sarebbe successo senza chiedere?"
      }
    },
    accoglienza: {
      icona: "casa", titolo: "Accolto da straniero",
      libro: ["Un principe di un altro paese lo accoglie.", "Gli chiede perché è scappato. Sinuhe non lo sa."],
      gioco: "Monta la tua tenda. Poi guarda passare gli anni.",
      domanda: {
        testo: "Il principe chiede «perché sei scappato?». Sinuhe risponde «non lo so». È possibile?",
        perche: "A volte la paura arriva prima del ragionamento. Il corpo scappa e il perché si capisce dopo.",
        opzioni: ["sì, a volte si scappa senza pensare", "no, sta di sicuro dicendo una bugia", "no, chi scappa sa sempre il perché"],
        giusta: 0, aiuto: "Sinuhe quella notte ha pensato, o è corso via subito?"
      }
    },
    sfida: {
      icona: "scudo", titolo: "La sfida",
      libro: ["Un uomo molto forte sfida Sinuhe.", "Prima della prova Sinuhe si prepara con calma."],
      gioco: "Qui la sfida si vince con la calma.",
      ripasso: { testo: "*Ripasso.* Con la paura arriva l'adrenalina nel sangue. Quanto dura?", opzioni: ["qualche minuto", "un secondo", "molti giorni"], giusta: 0, aiuto: "Ricordi i messaggi lenti, quelli che viaggiano nel sangue?", perche: "Gli ormoni come l'adrenalina restano nel sangue per minuti. Per questo la calma torna piano." },
      domanda: {
        testo: "Prima di una gara ti tremano un po' le gambe. Che cosa vuol dire?",
        perche: "Il corpo manda più sangue ai muscoli. Un po' di paura prima di una prova è normale e ti prepara.",
        opzioni: ["il corpo si sta preparando", "non sei bravo abbastanza", "è meglio non fare la gara"],
        giusta: 0, aiuto: "A che cosa serve un corpo sveglio e pronto?"
      }
    },
    lettera: {
      icona: "libro", titolo: "La lettera",
      libro: ["Sinuhe è vecchio e pensa sempre a casa.", "Scrive al nuovo re."],
      gioco: "Dai un nome a quello che senti e mandalo al re.",
      domanda: {
        testo: "Sinuhe sta bene, ha una famiglia e degli amici. Eppure gli manca casa. Come mai?",
        perche: "Si possono sentire due emozioni insieme. Si può essere contenti e avere nostalgia.",
        opzioni: ["si possono sentire due cose insieme", "chi ha nostalgia non è mai contento", "ha scelto gli amici sbagliati"],
        giusta: 0, aiuto: "Hai mai sentito due emozioni nello stesso momento?"
      }
    },
    ritorno: {
      icona: "corona", titolo: "Il ritorno",
      libro: ["Il re risponde che può tornare.", "Davanti a lui Sinuhe trema di nuovo."],
      gioco: "Questa volta i figli del re ti aiutano.",
      domanda: {
        testo: "Dopo tanti anni la paura torna. Che cosa è cambiato?",
        perche: "La paura può tornare anche dopo molto tempo. Con qualcuno vicino è più facile farla scendere.",
        opzioni: ["ora Sinuhe non è solo", "ora Sinuhe corre più forte", "ora la paura non conta più"],
        giusta: 0, aiuto: "Chi c'era nel deserto? E chi c'è adesso?"
      }
    },
    onda: {
      icona: "onda", titolo: "L'onda di sabbia",
      libro: ["Qui finisce il racconto antico.", "L'ultima sfida è un'idea del gioco."],
      gioco: "Usa tutto quello che hai imparato per fermare l'onda.",
      domanda: {
        testo: "L'onda si avvicina e il cuore corre. Che cosa fai per primo?",
        perche: "Prima capisci che cosa senti. Poi respiri piano. Poi decidi che cosa fare.",
        opzioni: ["do un nome a ciò che sento", "corro via senza guardare", "faccio finta di stare bene"],
        giusta: 0, aiuto: "Che cosa faceva crescere la luce nel deserto?"
      }
    }
  },

  obiettivi: {
    parole: "Prendi le parole della notizia",
    carta: "Scegli la carta di ciò che senti",
    sagoma: "Tocca dove si sente la paura",
    nascosto: "Tieni premuto quando arriva la luce",
    fiume: "Respira piano, la barca va dritta",
    luce: "Tre respiri lenti",
    miraggi: "Guarda bene. Quale acqua è vera?",
    corda: "Tira giù la corda",
    bevi: "Tieni premuto poco, a piccoli sorsi",
    corde: "Tira le corde fino ai paletti",
    anni: "Segui l'onda con il dito",
    ospite: "Dagli quello che gli serve",
    gara: "Respira più piano di lui",
    ciotola: "Respira piano, l'acqua resta ferma",
    arrotola: "Arrotola il papiro",
    canto: "Tocca quando il cerchio arriva",
    insieme: "Respira con i figli del re",
    onda: "Respira piano, l'onda si ferma"
  },

  /* le carte-emozione. "poche": quelle che restano se si scelgono sei carte */
  emozioni: [
    { id: "paura", icona: "😨", nome: "paura", poche: true },
    { id: "sorpresa", icona: "😲", nome: "sorpresa", poche: true },
    { id: "preoccupazione", icona: "😟", nome: "preoccupazione" },
    { id: "agitazione", icona: "😬", nome: "agitazione" },
    { id: "rabbia", icona: "😠", nome: "rabbia", poche: true },
    { id: "tristezza", icona: "😢", nome: "tristezza", poche: true },
    { id: "nostalgia", icona: "🏠", nome: "nostalgia", poche: true },
    { id: "vergogna", icona: "😳", nome: "vergogna" },
    { id: "curiosita", icona: "🤔", nome: "curiosità" },
    { id: "solitudine", icona: "🌑", nome: "solitudine" },
    { id: "sollievo", icona: "😌", nome: "sollievo", poche: true },
    { id: "allegria", icona: "😄", nome: "allegria" }
  ],

  d: {
    /* la notizia */
    campo: "Una voce parla piano nella tenda.",
    parole: ["il vecchio re", "è morto", "questa notte", "non dirlo"],
    rumori: ["fruscio", "vento"],
    sentito: "Il re è morto. Sinuhe ha sentito tutto.",
    chiedi: "Che cosa senti?",
    nessunaSbagliata: "Nessuna carta è sbagliata",
    nome: "Hai scelto *{e}*. Ora ha un nome.",
    nomeNo: "Con questo nome la luce non cresce.\nProva con un'altra carta.",
    /* l'allarme */
    corpo: "Il corpo di Sinuhe è in allarme.",
    corpoTu: "E tu dove senti la paura?\nPuoi toccare più punti.",
    fatto: "Fatto",
    parti: {
      testa: "la testa pensa in fretta", gola: "la gola si chiude", petto: "il cuore corre",
      pancia: "la pancia si stringe", mani: "le mani tremano e sudano", gambe: "le gambe sono pronte a correre"
    },
    ognuno: "Ognuno la sente in punti diversi.",
    cuoreScommessa: "Sinuhe resta fermo e nascosto. Il cuore…",
    corre: "corre lo stesso", fermo: "si calma subito",
    arrivaLuce: "Il messaggero passa con la lanterna.",
    giu: "Nascosto", visto: "Ti ha quasi visto. Torna indietro", passo: "Un pezzo di strada",
    andato: "Il messaggero non cercava nessuno.",
    scappa: "Ma Sinuhe non lo sa, e scappa.",
    /* il fiume */
    fiume: "La barca non ha il timone.\nLa guida il tuo respiro.",
    storta: "La barca gira",
    riva: "L'altra riva",
    fiumeBreve: "Sinuhe attraversa il fiume ed entra nel deserto.",
    /* il buio */
    buio: "La luce è grande quanto la calma.",
    allarmi: ["Un fruscio dietro la duna.", "Qualcosa si muove.", "Due punti brillano nel buio."],
    allarmeTre: "L'ombra più grande di tutte.",
    treRespiri: "Ora tre respiri lenti.",
    svela: { cespuglio: "Era un cespuglio mosso dal vento.", sasso: "Era solo un sasso.", volpe: "Era una volpe del deserto.\nE ora ti segue.", tenda: "Era una tenda strappata." },
    falso: "Un *falso allarme*. Ti ha fatto controllare, e va bene così.",
    luceBassa: "La luce si è spenta. Ricominciamo.\nQuesta volta soffia più piano.",
    luceMinima: "La luce è piccola, ma resta accesa.",
    dune: "Ora attraversa le dune.",
    /* la sete */
    sete: "Il sole è alto. Sinuhe ha la bocca secca.",
    acquaVera: "Acqua vera", miraggio: "Era un miraggio",
    acquaIndizio: "Dove c'è acqua ci sono animali e piante.",
    nomadi: "Arrivano dei pastori con le capre.",
    chiediAiuto: "Che cosa fai?",
    chiedo: "chiedo aiuto", daSolo: "vado avanti da solo",
    ancoraSete: "Da solo non trovi il pozzo. La gola è sempre più secca.",
    aiuto: "«Vieni, il pozzo è qui.»",
    pozzo: "Un pozzo. Bisogna tirare la corda.",
    corda: "Su",
    sorso: "Un sorso", troppo: "Troppo in fretta, tossisci", pocoSorso: "Ancora un po'",
    bevuto: "Il corpo sta meglio.",
    latte: "I pastori offrono anche latte caldo.",
    /* l'accoglienza */
    principe: "«Resta con noi. Qui sei al sicuro.»",
    perche: "«Perché sei scappato?»", nonSo: "«Non lo so.»",
    tesa: "Tesa", tenda: "Ora hai un posto dove stare.",
    primoAnno: "Il primo anno la paura è alta.",
    stagioni: ["primo anno", "dopo due anni", "dopo cinque anni", "dopo dieci anni", "dopo tanti anni"],
    altezza: "paura",
    scesa: "La paura è scesa. A volte ne arriva una piccola, poi passa.",
    anni: "Passano molti anni.\nLa paura scende, piano.",
    viaggiatore: "Arriva un viaggiatore stanco.",
    bisogni: { acqua: "ho sete", pane: "ho fame", riparo: "ho freddo" },
    dato: "Grazie", nonOra: "Non è quello che gli serve",
    ricevuto: "Quello che hai ricevuto, ora lo dai tu.",
    /* la sfida */
    forte: "È molto forte. Anche Sinuhe sente la paura.",
    gambeScommessa: "Prima della prova il corpo di Sinuhe…",
    prepara: "si prepara", spegne: "si spegne",
    regola: "Vince chi respira più piano.",
    regolaCiotola: "Arriva il vento. Tieni ferma l'acqua nella ciotola.",
    tu: "tu", lui: "lui",
    puntoTuo: "Più lento di lui", puntoSuo: "Lui è stato più lento", pari: "Pari",
    versata: "Un po' d'acqua è caduta", ferma: "Acqua ferma",
    finita: "L'acqua è finita. Riempi la ciotola e riprova.",
    vinta: "La sfida è vinta. L'altro sorride.",
    persa: "Vince lui. Ridono tutti e due, poi riprovano.",
    alleOasi: "Ora raggiungi l'oasi.",
    /* la lettera */
    vecchio: "I capelli di Sinuhe sono diventati bianchi.",
    pensaCasa: "Guarda sempre verso l'Egitto.",
    scriviA: "Come cominci?", scriviB: "Che cosa senti?", scriviC: "Che cosa chiedi?",
    frasiA: ["Al re, da uno che è partito tanto tempo fa", "Al re, da Sinuhe", "Al re, scusami se scrivo"],
    frasiB: ["Mi manca casa", "Sto bene qui, ma ho nostalgia", "Ho ancora un po' paura"],
    frasiC: ["Posso tornare?", "Mi vuoi ancora?", "Aiutami a tornare"],
    letta: "Hai detto quello che senti.",
    letteraBreve: "Sinuhe scrive che ha nostalgia di casa\ne chiede di tornare.",
    parti2: "La lettera parte.",
    risposta: "Il re risponde. «Non hai niente da temere. Torna.»",
    /* il ritorno */
    viaggio: "La strada passa in mezzo alla sabbia.",
    palazzo: "Il palazzo è grande. Il cuore corre di nuovo.",
    figli: "I figli del re gli vanno vicino.",
    cantano: "I figli del re cantano piano.",
    aTempo: "A tempo", quasi: "Quasi", fuoriTempo: "Fuori tempo",
    aiutaA: "Che cosa dici al re?", aiutaB: "E poi?",
    paroleA: ["Ho paura, ma sono qui", "Sono contento di tornare", "Mi serve un momento"],
    paroleB: ["Grazie della tua lettera", "Resto vicino ai tuoi figli", "Ho fatto tanta strada"],
    ascolta: "Il re ascolta. I suoi figli restano accanto a Sinuhe.",
    casa: "Il re gli dona una casa.",
    /* l'onda */
    onda: "Un'onda di sabbia copre il sole.",
    cresce: "L'onda si avvicina.",
    indietro: "Indietro", avanza: "Troppo veloce, l'onda avanza",
    presa: "La sabbia copre tutto. Ricominciamo con calma.",
    vicinissima: "È vicina, ma tu sei ancora in piedi.",
    calma: "Il vento cala.",
    ferma: "L'onda si posa. Era sabbia.",
    adulto: "Se una paura dura molti giorni,\nparlane con un adulto di cui ti fidi.",
    /* le scritte dei gesti */
    gestoNascondi: "Tieni premuto", gestoVai: "Lascia e vai", gestoLascia: "Lascia", gestoBevi: "Tieni poco", gestoCorda: "Trascina giù", gestoSegui: "Trascina",
    lento: "Lento", bene: "Bene", veloce: "Più piano",
    sinuhe: "SINUHE"
  },

  spiegazioni: {
    nomi: {
      titolo: "Dare un nome",
      schede: [
        { schema: "nomi", testo: "Le emozioni sono tante.\nOgnuna ha un *nome*.", attesa: 3, fino: 1 },
        { schema: "nomi", testo: "Trovare il nome giusto per te\naiuta a capire che cosa succede.", attesa: 3 }
      ],
      domanda: {
        testo: "Un amico dice solo «sto male». Quale domanda lo aiuta a capirsi?",
        perche: "«Sto male» può voler dire tante cose. Cercare un nome più preciso aiuta a capire che cosa serve.",
        opzioni: ["«È più paura o più tristezza?»", "«Perché non smetti di pensarci?»", "«Lo sai che c'è chi sta peggio?»"],
        giusta: 0, aiuto: "Quale domanda lo aiuta a cercare un nome?"
      }
    },
    corpo: {
      titolo: "La paura nel corpo",
      schede: [
        { schema: "corpoPaura", testo: "La paura si sente anche nel *corpo*.", attesa: 2.8, fino: 2 },
        { schema: "corpoPaura", testo: "Il cuore corre, le mani sudano,\nla pancia si stringe.", attesa: 3.2 }
      ],
      domanda: {
        testo: "Prima di un'interrogazione hai mal di pancia, ma non sei malato. Che cosa può essere?",
        perche: "Le emozioni si sentono anche nella pancia. Se il dolore continua, però, bisogna dirlo a un adulto.",
        opzioni: ["forse è la paura, che si sente lì", "è di sicuro una malattia nascosta", "niente, la pancia non sente la paura"],
        giusta: 0, aiuto: "Guarda lo schema. Dove arriva la paura?"
      }
    },
    falso: {
      titolo: "L'allarme",
      schede: [
        { schema: "allarme", testo: "La paura è come un *allarme*.\nAvvisa quando c'è un pericolo.", attesa: 3, fino: 1 },
        { schema: "allarme", testo: "A volte suona anche senza pericolo.\nÈ un *falso allarme*.", attesa: 3, fino: 2 },
        { schema: "allarme", testo: "Prima controlla se il pericolo c'è.\nSe c'è, allontanati e chiama aiuto.", attesa: 3.2 }
      ],
      domanda: {
        testo: "Di notte senti un rumore in cucina. Accendi la luce. È il frigorifero. La paura è servita a qualcosa?",
        perche: "Un allarme che suona per niente è normale. Meglio controllare una volta in più che non accorgersi di un pericolo.",
        opzioni: ["sì, ti ha fatto controllare", "no, la paura è sempre inutile", "no, hai sbagliato ad accendere"],
        giusta: 0, aiuto: "Che cosa hai fatto grazie a quella paura?"
      }
    },
    sete: {
      titolo: "La sete",
      schede: [
        { schema: "sete", testo: "Con il caldo il corpo perde acqua\ncon il *sudore*.", attesa: 3, fino: 1 },
        { schema: "sete", testo: "Allora arriva la *sete*.\nÈ il corpo che chiede acqua.", attesa: 3 }
      ],
      domanda: {
        testo: "Giochi al sole da un'ora e hai sete. Che cosa fai?",
        perche: "La sete è un segnale utile. Si beve quando arriva, e con il caldo si beve più spesso.",
        opzioni: ["mi fermo e bevo", "aspetto di finire la partita", "mi metto al sole a riposare"],
        giusta: 0, aiuto: "Che cosa sta chiedendo il corpo?"
      }
    },
    onda: {
      titolo: "Le emozioni passano",
      schede: [
        { schema: "ondaEmozione", testo: "Un'emozione è come un'*onda*.\nSale, arriva in alto, poi scende.", attesa: 3.2, fino: 2 },
        { schema: "ondaEmozione", testo: "Può durare pochi minuti o di più.\nPoi un'altra onda può tornare.", attesa: 3.2 }
      ],
      domanda: {
        testo: "Sei arrabbiato con un amico e vuoi scrivergli una cosa brutta. Che cosa conviene fare?",
        perche: "Quando l'onda è in alto si decide male. Se aspetti che scenda, scegli meglio le parole.",
        opzioni: ["aspetto un po', poi scrivo", "scrivo subito, così mi sfogo", "non gli parlo mai più"],
        giusta: 0, aiuto: "A che punto dell'onda sei? Che cosa succede dopo?"
      }
    },
    prepara: {
      titolo: "La paura prepara",
      schede: [
        { schema: "prepara", testo: "Con la paura il cuore manda più sangue ai *muscoli*.", attesa: 3, fino: 2 },
        { schema: "prepara", testo: "Un po' di paura ti tiene *attento*.\nTroppa invece ti blocca.", attesa: 3.2 }
      ],
      domanda: {
        testo: "Prima di salire sul palco il cuore corre. Quale pensiero ti aiuta?",
        perche: "Il cuore che corre non vuol dire che andrà male. Vuol dire che il corpo si sta preparando.",
        opzioni: ["«il mio corpo si prepara»", "«allora andrà di sicuro male»", "«devo far sparire la paura»"],
        giusta: 0, aiuto: "A che cosa serve il sangue che arriva ai muscoli?"
      }
    },
    dire: {
      titolo: "Che cosa aiuta",
      schede: [
        { schema: "dire", testo: "Dire a qualcuno quello che senti\naiuta molte persone.", attesa: 3, fino: 1 },
        { schema: "dire", testo: "Puoi anche scriverlo, disegnarlo\no fare qualche respiro lento.", attesa: 3 }
      ],
      domanda: {
        testo: "Sei triste ma non riesci a parlarne. Che cosa puoi provare?",
        perche: "Non c'è un solo modo. Se le parole non escono, si può scrivere o disegnare. Oppure si chiede a qualcuno di stare vicino.",
        opzioni: ["scriverlo o disegnarlo", "tenermi tutto dentro per sempre", "dire a tutti che va tutto bene"],
        giusta: 0, aiuto: "Che cosa ha fatto Sinuhe quando aveva nostalgia?"
      }
    }
  },

  pagine: {
    nomi: { titolo: "Dare un nome", testo: "Le emozioni sono tante. Dare un nome a quello che senti aiuta a capirlo.", icona: "parola", roadmap: "E1.1" },
    corpo: { titolo: "La paura nel corpo", testo: "Cuore, mani, pancia, gambe. Ognuno la sente in punti diversi.", icona: "battito", roadmap: "E1.2" },
    falso: { titolo: "Il falso allarme", testo: "La paura è un allarme utile. A volte suona anche quando il pericolo non c'è.", icona: "fulmine", roadmap: "E1.4" },
    sete: { titolo: "La sete è un segnale", testo: "Il corpo chiede acqua. Bevi quando hai sete.", icona: "goccia", roadmap: "A1.3" },
    aiuto: { titolo: "Chiedere aiuto", testo: "Anche chi è forte ha bisogno degli altri.", icona: "mano", roadmap: "M1.4" },
    onda: { titolo: "Le emozioni passano", testo: "Salgono, arrivano in alto e poi scendono, come un'onda.", icona: "onda", roadmap: "E1.5" },
    asilo: { titolo: "Un posto sicuro", testo: "Chi scappa da un pericolo vero ha diritto di chiedere protezione in un altro paese. Dichiarazione universale, articolo 14. Sinuhe non era in pericolo, ma non lo sapeva.", icona: "casa", roadmap: "D14" },
    prepara: { titolo: "La paura prepara", testo: "Il cuore corre e i muscoli sono pronti. Un po' di paura aiuta.", icona: "corsa", roadmap: "E1.3" },
    dire: { titolo: "Dirlo a qualcuno", testo: "Parlare, scrivere o respirare piano può aiutare. Non funziona uguale per tutti.", icona: "libro", roadmap: "E1.6" },
    ritorno: { titolo: "Tornare nel proprio paese", testo: "Ognuno ha diritto di lasciare un paese e di tornare nel proprio. Dichiarazione universale, articolo 13.", icona: "barca", roadmap: "D13" },
    oroDune: { titolo: "Carta d'oro: le dune", testo: "Tre pezzi trovati di notte, tra ombre e scorpioni.", icona: "luna", roadmap: "★7", oro: true },
    oroOasi: { titolo: "Carta d'oro: l'oasi", testo: "Tre pezzi trovati tra acqua, palme e falchi.", icona: "sole", roadmap: "★8", oro: true },
    oroSabbia: { titolo: "Carta d'oro: la tempesta di sabbia", testo: "Tre pezzi trovati nel vento, respirando piano.", icona: "vento", roadmap: "★9", oro: true }
  },

  finale: {
    titolo: "Fine del capitolo",
    diritto: "Chi scappa da un pericolo ha diritto di chiedere *protezione*.",
    fonte: "Dichiarazione universale dei diritti umani, articolo 14",
    diritto2: "Tutti hanno diritto di *tornare nel proprio paese*.",
    fonte2: "Dichiarazione universale dei diritti umani, articolo 13",
    domanda: "E se quella notte Sinuhe avesse parlato con il principe?",
    adulto: "Se una paura dura molti giorni, parlane con un adulto di cui ti fidi.",
    torna: "Torna all'inizio",
    punti: "punti", stelle: "stelle", carte: "carte"
  }
};

/* ciò che il livello 3 aggiunge ai testi comuni */
(function (T) {
  "use strict";
  Object.assign(T.avventura.nomi, { dune: "Le dune di notte", oasi: "L'oasi", sabbia: "La tempesta di sabbia" });
  Object.assign(T.avventura.intro, {
    dune: "Se ti agiti la luce si stringe.\nVicino alle *ombre* fermati e *respira*.",
    oasi: "Attento ai *falchi*.\nSalta sugli scorpioni.",
    sabbia: "Nel vento fermati e *respira*.\nSalta le onde di sabbia."
  });
  T.avventura.ombra = "Che cos'è? Fermati e respira";
  T.avventura.svelate = { cespuglio: "Un cespuglio", sasso: "Un sasso", tenda: "Una tenda strappata", palma: "Una palma", volpe: "Una volpe" };
  T.avventura.salvatoLanterna = "Lanterna accesa";
  T.avventura.piumeFalco = "Con le piume di falco salti due volte";
  Object.assign(T.paroleNuove, {
    papiro: { parola: "papiro", frase: "Il *papiro* è una pianta che cresce nell'acqua.\nGli Egizi ne facevano fogli per scrivere." },
    miraggio: { parola: "miraggio", frase: "Con il caldo l'aria può ingannare gli occhi.\nVedi acqua dove non c'è. È un *miraggio*." },
    nomadi: { parola: "nomadi", frase: "I *nomadi* non vivono sempre nello stesso posto.\nSi spostano con le tende e gli animali." }
  });
  Object.assign(T.schemi, {
    papiro: { pianta: "la pianta", foglio: "il foglio" },
    miraggio: { sembra: "sembra acqua", aria: "è aria calda" },
    nomadi: { estate: "un posto", inverno: "un altro posto" },
    nomi: { male: "sto male", nomi: ["paura", "tristezza", "nostalgia", "rabbia", "vergogna"] },
    corpoPaura: { cuore: "il cuore corre", mani: "le mani sudano", pancia: "la pancia si stringe", gambe: "le gambe sono pronte" },
    allarme: { vero: "pericolo vero", falso: "falso allarme", controlla: "controlla" },
    sete: { sudore: "acqua che esce", sete: "il corpo chiede acqua" },
    ondaEmozione: { sale: "sale", alto: "in alto", scende: "scende", tempo: "tempo" },
    prepara: { cuore: "cuore", muscoli: "muscoli", poca: "un po' aiuta", troppa: "troppa blocca" },
    dire: { parla: "dirlo", scrivi: "scriverlo", respira: "respirare piano" }
  });
})(window.TESTI);
