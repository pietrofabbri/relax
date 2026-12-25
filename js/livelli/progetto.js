/*
 * Dati del tavolo di progetto (prove/progetta.html): con questa pagina il ragazzo progetta i livelli 5, 6 e 7.
 * Qui ci sono solo la storia, le idee sul corpo, gli esperimenti e i gesti già pronti nel gioco. Le scelte sono sue.
 * Il livello 5 ha anche degli spunti (è guidato), il 6 e il 7 no (si parte da zero).
 *
 * Fonti: documentazione/didattica/storie/05…07 (vicende e diritti), roadmap-disciplinare-v2.md (Mondo 1 e sezione 9.2),
 * documentazione/livelli/05…07. Se cambiano quei file, si aggiorna anche questo.
 */
(function () {
  "use strict";

  window.PROGETTO = {

    /* I gesti che il gioco sa già fare. "prova" è il pezzo da giocare per capire com'è; "tipo" serve a non ripetere lo stesso gesto. */
    GESTI: {
      respiro: { nome: "Respirare piano", tipo: "respiro", testo: "Tieni premuto per prendere aria, lascia per soffiare.", prova: { livello: 2, tappa: "respiro" } },
      calmare: { nome: "Fermare un pericolo con il respiro", tipo: "respiro", testo: "Il pericolo si avvicina. Se respiri piano si ferma.", prova: { livello: 3, tappa: "onda" } },
      insieme: { nome: "Gara di respiri lenti", tipo: "respiro", testo: "Due personaggi respirano. Vince chi va più piano.", prova: { livello: 3, tappa: "sfida" } },
      alvolo: { nome: "Toccare al momento giusto", tipo: "tocco", testo: "Una cosa compare per poco. La tocchi prima che sparisca.", prova: { livello: 1, tappa: "segui" } },
      ritmo: { nome: "Seguire un ritmo", tipo: "tocco", testo: "Un cerchio si stringe. Tocchi quando arriva.", prova: { livello: 2, tappa: "sonno" } },
      cercare: { nome: "Cercare e guardare bene", tipo: "tocco", testo: "Tocchi un animale e lo guardi da vicino.", prova: { livello: 1, tappa: "animali" } },
      proteggere: { nome: "Proteggere qualcosa", tipo: "tieni", testo: "Tieni premuto quando arriva il vento.", prova: { livello: 1, tappa: "fuoco" } },
      costruire: { nome: "Costruire un pezzo alla volta", tipo: "trascina", testo: "Trascini i pezzi al loro posto.", prova: { livello: 4, tappa: "prove" } },
      ordinare: { nome: "Decidere chi va e chi resta", tipo: "tocco", testo: "Guardi le frecce e chiudi solo i venti sbagliati.", prova: { livello: 2, tappa: "otre" } },
      guidare: { nome: "Guidare e riposarsi", tipo: "trascina", testo: "Trascini la nave. Se sei stanco ti fermi.", prova: { livello: 2, tappa: "timone" } },
      equilibrio: { nome: "Tenere in equilibrio", tipo: "tieni", testo: "Premi dal lato che si alza.", prova: { livello: 2, tappa: "tempesta" } },
      emozione: { nome: "Dare un nome a quello che senti", tipo: "scelta", testo: "Scegli una carta. Nessuna è sbagliata.", prova: { livello: 3, tappa: "buio" } },
      ascoltare: { nome: "Ascoltare il corpo", tipo: "scelta", testo: "Il corpo manda un messaggio e tu rispondi.", prova: { livello: 4, tappa: "fame" } },
      parole: { nome: "Scegliere le parole", tipo: "scelta", testo: "Componi una lettera o una risposta.", prova: { livello: 3, tappa: "lettera" } },
      correre: { nome: "Correre e saltare", tipo: "corsa", testo: "Una prova con buche, ostacoli e fiato che finisce.", prova: { livello: 1, tappa: "corsa", prova: "bosco" } },
      nuovo: { nome: "Un gesto nuovo", tipo: "nuovo", testo: "Nel gioco non c'è ancora. Descrivilo qui sotto." }
    },

    /* Le idee sul corpo, con un esperimento da fare in classe. "cura" è la cosa a cui stare attenti. */
    IDEE: {
      "S1.1": { idea: "Il corpo ha momenti per stare sveglio e momenti per dormire.", prova: "Disegna la tua giornata su un orologio di 24 ore.", cura: "Nessuna giornata è sbagliata." },
      "S1.2": { idea: "Il buio e la luce dicono al corpo che ore sono.", prova: "Fai un elenco delle luci accese la sera.", cura: "Non si giudicano le abitudini delle famiglie." },
      "S1.3": { idea: "Mentre dormi il corpo cresce e si ripara. La mente mette in ordine i ricordi.", prova: "Ricorda come ti senti dopo una notte corta e dopo una notte lunga.", cura: "Si usano solo i ricordi. Nessuno deve dormire di meno per provare." },
      "S1.4": { idea: "Tra i 6 e i 12 anni servono dalle 9 alle 12 ore di sonno.", prova: "Stima quante ore dormi e confrontale con quelle che servono alla tua età.", cura: "Non è una gara. Le persone sono diverse." },
      "S1.5": { idea: "Gli schermi la sera possono rendere più difficile addormentarsi.", prova: "Scrivi che cosa fai nell'ultima mezz'ora prima di dormire.", cura: "I motivi sono tre, cioè la luce, le cose emozionanti e il tempo tolto al sonno. La luce da sola conta poco." },
      "S1.6": { idea: "Un'abitudine calma della sera aiuta ad addormentarsi.", prova: "Inventa una buonanotte di dieci minuti.", cura: "Deve andare bene anche a chi divide la stanza." },
      "M1.1": { idea: "I sensi portano il mondo dentro di noi.", prova: "Ascolta per un minuto e scrivi tutti i suoni.", cura: "Chi non vuole chiudere gli occhi li tiene aperti." },
      "M1.2": { idea: "Troppi stimoli insieme possono accendere l'allarme del corpo.", prova: "Confronta un momento rumoroso e uno silenzioso.", cura: "Volume moderato. C'è chi sente i rumori molto più forte." },
      "M1.3": { idea: "Muoversi e giocare insieme fanno stare meglio.", prova: "Segna umore e battito prima e dopo cinque minuti di gioco in movimento.", cura: "Serve sempre un modo per farlo da seduti. Ci si ferma se gira la testa." },
      "M1.4": { idea: "Le persone di fiducia aiutano a calmarsi.", prova: "Disegna le tue persone di fiducia.", cura: "Non tutti pensano alla famiglia, e il disegno si può tenere per sé." },
      "M1.5": { idea: "La natura e i posti tranquilli aiutano molte persone.", prova: "Disegna il tuo posto tranquillo, vero o inventato.", cura: "Non tutti hanno un parco vicino a casa." },
      "M1.6": { idea: "Il riposo è un diritto di tutti.", prova: "Leggi l'articolo 24 della Dichiarazione universale e riscrivilo con parole tue.", cura: "Il riposo non è un premio per chi ha finito tutto." },
      "B1.2": { idea: "Le parti del corpo lavorano insieme.", prova: "Fai 20 saltelli ed elenca che cosa è cambiato.", cura: "Serve un modo per farlo da seduti. Ci si ferma se manca il fiato." },
      "R1.3": { idea: "Il battito sale con lo sforzo e con le emozioni, poi scende con il riposo.", prova: "Conta il battito da seduto, dopo i saltelli e dopo due minuti di riposo.", cura: "I numeri non si confrontano con quelli dei compagni." },
      "R1.6": { idea: "Soffiare piano aiuta il cuore a rallentare.", prova: "Respira più piano del solito per due minuti. Conta il battito prima e dopo.", cura: "Mai trattenere il fiato a lungo. Ci si ferma se gira la testa." },
      "E1.1": { idea: "Le emozioni hanno un nome, e ne esistono tante.", prova: "Fai delle carte con almeno otto emozioni.", cura: "Nessuna emozione è sbagliata." },
      "E1.2": { idea: "Le emozioni si sentono nel corpo.", prova: "Colora su una sagoma dove si sente un'emozione.", cura: "Chi non vuole non lo fa. Nessuno deve raccontare cose sue." },
      "E1.4": { idea: "La paura è un allarme. A volte suona senza pericolo.", prova: "Inventa un rumore di notte che poi era il vento.", cura: "Si usano solo esempi inventati." },
      "A1.1": { idea: "Mangiamo per avere energia e per riparare il corpo.", prova: "Dividi una merenda tra cibi che danno energia e cibi che costruiscono.", cura: "Nessun cibo è cattivo. Molti fanno tutte e due le cose." }
    },

    /* Vale per ogni livello */
    SEMPRE: [
      "Si vince con la calma, non con la forza.",
      "Chi sbaglia può sempre riprovare e nessuno resta bloccato.",
      "Un ragazzo di 12 anni capisce che cosa fare in cinque secondi.",
      "I nemici sono situazioni, come una tempesta. Non sono parti del corpo e nemmeno persone.",
      "Il livello finisce da solo. Non usa trucchi per farti giocare ancora.",
      "Si gioca anche senza suono e senza distinguere i colori."
    ],

    LIVELLI: {
      5: {
        nome: "Il vulcano del sole", storia: "Māui rallenta il sole", luogo: "Polinesia, versione hawaiana", eroe: "Māui",
        modo: "Qui trovi qualche spunto. Puoi usarlo, cambiarlo o lasciarlo perdere.",
        scene: [
          { id: "corte", titolo: "Le giornate troppo corte", testo: "Il sole corre nel cielo. Hina, la madre di Māui, non riesce mai a far asciugare la sua stoffa.", spunto: "Il giorno e la notte passano troppo in fretta e il lavoro non finisce." },
          { id: "corde", titolo: "Le corde", testo: "Hina dà a Māui quindici corde e lo manda dalla nonna, in cima al vulcano.", spunto: "Si preparano le corde." },
          { id: "nonna", titolo: "La nonna e le banane", testo: "La nonna è cieca e cuoce le banane per il sole. Māui aspetta il gallo, poi le prende una alla volta finché lei lo riconosce.", spunto: "Si aspetta il segnale del mattino." },
          { id: "cattura", titolo: "Il sole catturato", testo: "All'alba Māui lega i raggi del sole a un albero, uno alla volta.", spunto: "Si prendono i raggi con il ritmo giusto." },
          { id: "patto", titolo: "Il patto", testo: "Il sole promette di andare piano d'estate e più veloce d'inverno.", spunto: "Si scelgono le giornate lunghe e quelle corte." },
          { id: "sera", titolo: "Il tempo per riposare", testo: "Hina finisce il lavoro con la luce e riposa quando arriva il buio. Questa scena l'ha aggiunta il gioco.", spunto: "Si prepara una sera calma per Hina." }
        ],
        idee: ["S1.1", "S1.2", "S1.3", "S1.4", "S1.5", "S1.6"],
        sfida: "Uno spunto. Il sole tira le corde. Se resti calmo smette di tirare e accetta di parlare.",
        fasce: ["Il cielo con il sole", "Il sentiero verso la cima del vulcano", "Il villaggio con la stoffa stesa ad asciugare"], colori: "viola e arancio dell'alba, rosso del vulcano",
        diritto: "Tutti hanno diritto al riposo e a orari di lavoro ragionevoli.", articolo: "Dichiarazione universale, articolo 24",
        cura: ["Māui non colpisce il sole. Lo trattiene finché accetta di parlare.", "Il racconto è vivo ancora oggi. Il livello non copia nessun film.", "Hina non è lenta. Sono le giornate a essere troppo corte.", "Nessuna famiglia è in colpa per gli schermi accesi la sera."],
        scheda: "05-vulcano-maui.md"
      },
      6: {
        nome: "Il palazzo sotto il mare", storia: "Urashima Tarō", luogo: "Giappone", eroe: "Urashima",
        modo: "Questo livello parte da zero. Della storia usi quello che ti serve.",
        scene: [
          { id: "tartaruga", titolo: "La tartaruga", testo: "Alcuni bambini tormentano una piccola tartaruga. Urashima li ferma e la rimette in mare." },
          { id: "viaggio", titolo: "Il viaggio sotto il mare", testo: "Una grande tartaruga porta Urashima sul dorso fino al Palazzo del Drago." },
          { id: "palazzo", titolo: "Il palazzo delle meraviglie", testo: "Musiche, danze, colori. Urashima è felice e perde il senso del tempo." },
          { id: "nostalgia", titolo: "La nostalgia", testo: "Urashima pensa ai genitori. La principessa gli dà una scatola e gli dice di non aprirla." },
          { id: "villaggio", titolo: "Il villaggio cambiato", testo: "A casa non lo conosce più nessuno. Sono passati trecento anni." },
          { id: "scatola", titolo: "La scatola", testo: "Urashima apre la scatola. Esce un fumo bianco e lui diventa vecchissimo." }
        ],
        idee: ["M1.1", "M1.2", "M1.3", "M1.4", "M1.5", "M1.6"],
        fasce: ["La superficie del mare", "Il sentiero sul fondale", "Coralli e alghe"], colori: "azzurro del mare e rosso corallo",
        diritto: "Ogni ragazzo ha diritto al riposo e al gioco.", articolo: "Convenzione sui diritti dell'infanzia, articolo 31",
        cura: ["Il finale non è una punizione. È una scelta.", "Divertirsi non è sbagliato. Uno svago buono ti riporta alla tua vita.", "Il livello parla di giochi che non ti lasciano andare. Quindi non deve farlo nemmeno lui.", "Suoni e luci forti si possono abbassare."],
        scheda: "06-palazzo-del-mare-urashima.md"
      },
      7: {
        nome: "Il villaggio del baobab", storia: "Sundiata", luogo: "Mali", eroe: "Sundiata, e alla fine tutti",
        modo: "È l'ultimo livello e parte da zero. Può usare tutto quello che si è imparato prima.",
        scene: [
          { id: "profezia", titolo: "La profezia", testo: "Un indovino dice al re che avrà un figlio da Sogolon e che diventerà un grande re." },
          { id: "bambino", titolo: "Il bambino che non cammina", testo: "A sette anni Sundiata non cammina. Sassouma, l'altra moglie del re, deride lui e sua madre." },
          { id: "foglie", titolo: "Le foglie di baobab", testo: "Sogolon chiede delle foglie per cucinare. Sassouma gliele dà, ma la umilia." },
          { id: "sbarra", titolo: "La sbarra di ferro", testo: "Sundiata chiede ai fabbri una sbarra pesantissima. Si aggrappa, trema e si tira su." },
          { id: "baobab", titolo: "Il baobab", testo: "Sundiata porta alla madre un baobab intero. Non dovrà più chiedere le foglie a nessuno." },
          { id: "esilio", titolo: "Esilio e ritorno", testo: "Sundiata deve partire. Altri re lo accolgono. Anni dopo torna e diventa re del Mali." },
          { id: "tutti", titolo: "Tutti insieme", testo: "Hayy, Ulisse, Sinuhe, la nonna, Māui, Urashima, Sundiata e Sogolon si ritrovano. Questa scena l'ha aggiunta il gioco." }
        ],
        idee: ["E1.1", "E1.2", "E1.4", "R1.3", "R1.6", "B1.2", "M1.3", "M1.4", "A1.1"],
        fasce: ["La chioma del baobab", "Il cortile del villaggio", "La terra rossa"], colori: "terra rossa e verde del baobab",
        diritto: "Tutte le persone hanno la stessa dignità. Non dipende da che cosa sa fare il corpo.", articolo: "Dichiarazione universale, articoli 1 e 2",
        cura: ["Sundiata valeva già prima di camminare. Chi lo derideva sbagliava.", "Non cammina perché si è impegnato di più degli altri. Il gioco non lo dice mai.", "La guerra e la magia cupa restano fuori.", "Può finirlo chiunque sia arrivato fin qui, anche chi non è veloce."],
        scheda: "07-finale-sundiata.md"
      }
    }
  };
})();
