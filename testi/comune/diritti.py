"""Testo integrale degli articoli citati nei PDF e parti comuni a tutti i testi.
DUDU: traduzione italiana diffusa da UNRIC. Costituzione: testo vigente.
{chiave|testo} = parola spiegata in nota (dizionario NOTE)."""

NOTE = {
 "anacronismo": ("anacronismo", "errore che consiste nell'attribuire a un'epoca idee, oggetti o fatti che appartengono a un'epoca successiva."),
 "onu": ("Nazioni Unite (ONU)", "organizzazione internazionale fondata nel 1945, alla fine della Seconda guerra mondiale, per mantenere la pace e la cooperazione tra gli Stati."),
 "assemblea": ("Assemblea generale", "l'organo dell'ONU in cui sono rappresentati tutti gli Stati membri, ciascuno con un voto."),
 "dichiarazione": ("dichiarazione", "testo con cui si affermano solennemente dei principi; la Dichiarazione universale non è di per sé una legge vincolante, ma ha ispirato trattati e costituzioni."),
 "costituzione": ("Costituzione", "la legge fondamentale dello Stato, che stabilisce i diritti dei cittadini e l'organizzazione dei poteri pubblici. Tutte le altre leggi devono rispettarla."),
 "dignita": ("dignità", "il valore che ogni persona ha per il solo fatto di esistere, e che va sempre rispettato."),
 "coscienza": ("coscienza", "la capacità di capire che cosa è giusto e che cosa è sbagliato, e di riconoscersi responsabili delle proprie azioni."),
 "comma": ("comma", "ciascuna delle parti, separate da un a capo, in cui è diviso un articolo di legge."),
 "svago": ("svago", "ciò che si fa nel tempo libero per riposare la mente e divertirsi."),
 "ferie": ("ferie periodiche retribuite", "giorni di vacanza che tornano ogni anno e durante i quali il lavoratore continua a essere pagato."),
 "residenza": ("residenza", "il luogo in cui una persona abita abitualmente."),
 "asilo": ("asilo", "la protezione che uno Stato offre a una persona straniera in pericolo nel proprio paese."),
 "persecuzioni": ("persecuzioni", "violenze, minacce o privazioni gravi subite per la propria origine, religione, opinione o condizione."),
 "invocato": ("invocato", "chiesto, fatto valere."),
 "servitu": ("servitù", "condizione di chi è costretto a lavorare per un altro senza poter andarsene."),
 "tratta": ("tratta degli schiavi", "il commercio di esseri umani."),
 "statuto": ("statuto politico, giuridico o internazionale", "la condizione di un territorio: per esempio Stato indipendente, oppure territorio governato da un altro Stato."),
 "amministrazione": ("amministrazione fiduciaria", "governo di un territorio affidato temporaneamente dall'ONU a un altro Stato."),
 "tenore": ("tenore di vita", "l'insieme delle condizioni materiali in cui vive una persona."),
 "invalidita": ("invalidità", "riduzione, per malattia o infortunio, della capacità di lavorare."),
 "sussistenza": ("mezzi di sussistenza", "ciò che serve per vivere: denaro, cibo, casa."),
 "interessi": ("interessi morali e materiali", "il diritto di essere riconosciuti come autori di un'opera (interesse morale) e di ricavarne un guadagno (interesse materiale)."),
 "rimunerazione": ("rimunerazione", "pagamento per un lavoro svolto; si dice anche retribuzione."),
 "sindacati": ("sindacati", "associazioni di lavoratori che difendono insieme i propri diritti."),
 "discriminazione": ("discriminazione", "trattamento peggiore riservato a una persona o a un gruppo senza una ragione giusta."),
 "retribuzione": ("retribuzione", "il pagamento che un lavoratore riceve; deve essere proporzionata, cioè adeguata a quanto e a come si lavora."),
 "rinunziarvi": ("rinunziarvi", "forma antica di «rinunciarvi»: il lavoratore non può cedere questi riposi, nemmeno in cambio di denaro."),
 "estradizione": ("estradizione", "consegna di una persona a un altro Stato che vuole processarla o farle scontare una pena."),
 "minoranze": ("minoranze linguistiche", "gruppi di cittadini che parlano una lingua diversa da quella della maggioranza; in Italia, per esempio, il tedesco, lo sloveno, il sardo, il friulano, l'albanese."),
 "indigenti": ("indigenti", "persone molto povere."),
 "trattamento": ("trattamento sanitario", "cura, visita o intervento medico."),
 "biodiversita": ("biodiversità", "la varietà delle specie viventi presenti in un ambiente."),
 "paridignita": ("pari dignità sociale", "uguale rispetto e uguale valore nella società, qualunque sia la condizione della persona."),
 "repubblica": ("Repubblica", "forma di Stato in cui il capo dello Stato non è un re ma è eletto; nella Costituzione la parola indica lo Stato e tutti gli enti pubblici."),
 "inabile": ("inabile al lavoro", "che non può lavorare a causa delle proprie condizioni fisiche o mentali."),
 "minorati": ("minorati", "parola usata in passato per le persone con disabilità; oggi è considerata offensiva e si dice «persone con disabilità»."),
 "avviamento": ("avviamento professionale", "preparazione a un lavoro."),
}

DUDU = {
 1: ("dignità e uguaglianza", ["Tutti gli esseri umani nascono liberi ed eguali in {dignita|dignità} e diritti. Essi sono dotati di ragione e di {coscienza} e devono agire gli uni verso gli altri in spirito di fratellanza."]),
 2: ("nessuna distinzione", ["Ad ogni individuo spettano tutti i diritti e tutte le libertà enunciate nella presente Dichiarazione, senza distinzione alcuna, per ragioni di razza, di colore, di sesso, di lingua, di religione, di opinione politica o di altro genere, di origine nazionale o sociale, di ricchezza, di nascita o di altra condizione.",
   "Nessuna distinzione sarà inoltre stabilita sulla base dello {statuto} del paese o del territorio cui una persona appartiene, sia indipendente, o sottoposto ad {amministrazione} o non autonomo, o soggetto a qualsiasi limitazione di sovranità."]),
 3: ("vita, libertà, sicurezza", ["Ogni individuo ha diritto alla vita, alla libertà ed alla sicurezza della propria persona."]),
 4: ("divieto di schiavitù", ["Nessun individuo potrà essere tenuto in stato di schiavitù o di {servitu|servitù}; la schiavitù e la {tratta} saranno proibite sotto qualsiasi forma."]),
 13: ("libertà di movimento", ["Ogni individuo ha diritto alla libertà di movimento e di {residenza} entro i confini di ogni Stato.",
   "Ogni individuo ha diritto di lasciare qualsiasi paese, incluso il proprio, e di ritornare nel proprio paese."]),
 14: ("asilo", ["Ogni individuo ha il diritto di cercare e di godere in altri paesi {asilo} dalle {persecuzioni}.",
   "Questo diritto non potrà essere {invocato} qualora l'individuo sia realmente ricercato per reati non politici o per azioni contrarie ai fini e ai principi delle Nazioni Unite."]),
 23: ("lavoro", ["Ogni individuo ha diritto al lavoro, alla libera scelta dell'impiego, a giuste e soddisfacenti condizioni di lavoro ed alla protezione contro la disoccupazione.",
   "Ogni individuo, senza {discriminazione}, ha diritto ad eguale retribuzione per eguale lavoro.",
   "Ogni individuo che lavora ha diritto ad una {rimunerazione} equa e soddisfacente che assicuri a lui stesso e alla sua famiglia una esistenza conforme alla dignità umana ed integrata, se necessario, da altri mezzi di protezione sociale.",
   "Ogni individuo ha diritto di fondare dei {sindacati} e di aderirvi per la difesa dei propri interessi."]),
 24: ("riposo e svago", ["Ogni individuo ha diritto al riposo ed allo {svago}, comprendendo in ciò una ragionevole limitazione delle ore di lavoro e {ferie}."]),
 25: ("cibo, casa, salute", ["Ogni individuo ha diritto ad un {tenore} sufficiente a garantire la salute e il benessere proprio e della sua famiglia, con particolare riguardo all'alimentazione, al vestiario, all'abitazione, e alle cure mediche e ai servizi sociali necessari; ed ha diritto alla sicurezza in caso di disoccupazione, malattia, {invalidita|invalidità}, vedovanza, vecchiaia o in altro caso di perdita di {sussistenza} per circostanze indipendenti dalla sua volontà.",
   "La maternità e l'infanzia hanno diritto a speciali cure ed assistenza. Tutti i bambini, nati nel matrimonio o fuori di esso, devono godere della stessa protezione sociale."]),
 27: ("cultura e scienza", ["Ogni individuo ha diritto di prendere parte liberamente alla vita culturale della comunità, di godere delle arti e di partecipare al progresso scientifico ed ai suoi benefici.",
   "Ogni individuo ha diritto alla protezione degli {interessi} derivanti da ogni produzione scientifica, letteraria e artistica di cui egli sia autore."]),
 29: ("doveri verso la comunità", ["Ogni individuo ha dei doveri verso la comunità, nella quale soltanto è possibile il libero e pieno sviluppo della sua personalità.",
   "Nell'esercizio dei suoi diritti e delle sue libertà, ognuno deve essere sottoposto soltanto a quelle limitazioni che sono stabilite dalla legge per assicurare il riconoscimento e il rispetto dei diritti e delle libertà degli altri e per soddisfare le giuste esigenze della morale, dell'ordine pubblico e del benessere generale in una società democratica.",
   "Questi diritti e queste libertà non possono in nessun caso essere esercitati in contrasto con i fini e principi delle Nazioni Unite."]),
}

COST = {
 3: ("uguaglianza", ["Tutti i cittadini hanno {paridignita|pari dignità sociale} e sono eguali davanti alla legge, senza distinzione di sesso, di razza, di lingua, di religione, di opinioni politiche, di condizioni personali e sociali.",
   "È compito della {repubblica|Repubblica} rimuovere gli ostacoli di ordine economico e sociale, che, limitando di fatto la libertà e l'eguaglianza dei cittadini, impediscono il pieno sviluppo della persona umana e l'effettiva partecipazione di tutti i lavoratori all'organizzazione politica, economica e sociale del Paese."]),
 6: ("lingue e minoranze", ["La Repubblica tutela con apposite norme le {minoranze}."]),
 9: ("cultura, ambiente, animali", ["La Repubblica promuove lo sviluppo della cultura e la ricerca scientifica e tecnica.",
   "Tutela il paesaggio e il patrimonio storico e artistico della Nazione.",
   "Tutela l'ambiente, la {biodiversita|biodiversità} e gli ecosistemi, anche nell'interesse delle future generazioni. La legge dello Stato disciplina i modi e le forme di tutela degli animali."]),
 10: ("lo straniero e l'asilo", ["L'ordinamento giuridico italiano si conforma alle norme del diritto internazionale generalmente riconosciute.",
   "La condizione giuridica dello straniero è regolata dalla legge in conformità delle norme e dei trattati internazionali.",
   "Lo straniero, al quale sia impedito nel suo paese l'effettivo esercizio delle libertà democratiche garantite dalla Costituzione italiana, ha diritto d'asilo nel territorio della Repubblica secondo le condizioni stabilite dalla legge.",
   "Non è ammessa l'{estradizione} dello straniero per reati politici."]),
 16: ("libertà di circolazione", ["Ogni cittadino può circolare e soggiornare liberamente in qualsiasi parte del territorio nazionale, salvo le limitazioni che la legge stabilisce in via generale per motivi di sanità o di sicurezza. Nessuna restrizione può essere determinata da ragioni politiche.",
   "Ogni cittadino è libero di uscire dal territorio della Repubblica e di rientrarvi, salvo gli obblighi di legge."]),
 32: ("salute", ["La Repubblica tutela la salute come fondamentale diritto dell'individuo e interesse della collettività, e garantisce cure gratuite agli {indigenti}.",
   "Nessuno può essere obbligato a un determinato {trattamento} se non per disposizione di legge. La legge non può in nessun caso violare i limiti imposti dal rispetto della persona umana."]),
 36: ("lavoro e riposo", ["Il lavoratore ha diritto ad una {retribuzione} proporzionata alla quantità e qualità del suo lavoro e in ogni caso sufficiente ad assicurare a sé e alla famiglia un'esistenza libera e dignitosa.",
   "La durata massima della giornata lavorativa è stabilita dalla legge.",
   "Il lavoratore ha diritto al riposo settimanale e a ferie annuali retribuite, e non può {rinunziarvi}."]),
 38: ("assistenza e disabilità", ["Ogni cittadino {inabile} e sprovvisto dei mezzi necessari per vivere ha diritto al mantenimento e all'assistenza sociale.",
   "I lavoratori hanno diritto che siano preveduti ed assicurati mezzi adeguati alle loro esigenze di vita in caso di infortunio, malattia, invalidità e vecchiaia, disoccupazione involontaria.",
   "Gli inabili ed i {minorati} hanno diritto all'educazione e all'{avviamento}.",
   "Ai compiti previsti in questo articolo provvedono organi ed istituti predisposti o integrati dallo Stato.",
   "L'assistenza privata è libera."]),
}

PREMESSA = """## Una premessa di metodo
{dove} l'idea di diritti umani universali, nel senso moderno, non esisteva: attribuirla {chi} sarebbe un anacronismo. Il collegamento proposto è quindi **tematico**: alcuni episodi della storia mostrano bisogni umani che i testi giuridici di oggi riconoscono e proteggono. Ogni collegamento è indicato come **diretto** (l'episodio illustra proprio quel principio) oppure **di contesto** (aiuta a comprendere, senza un legame forte).
## I due testi di riferimento
La **Dichiarazione universale dei diritti umani** fu approvata dall'{{assemblea}} delle {{onu}} a Parigi il **10 dicembre 1948**, all'indomani della Seconda guerra mondiale. È composta da un preambolo e da trenta articoli. Come ogni {{dichiarazione}}, non è di per sé un trattato vincolante, ma è il testo di riferimento a cui si ispirano trattati internazionali e costituzioni. Nel testo che segue è abbreviata in **DUDU**; gli articoli sono citati nella traduzione italiana diffusa dal Centro regionale di informazione delle Nazioni Unite (UNRIC).
La **{{costituzione}} della Repubblica italiana** fu approvata dall'Assemblea costituente il 22 dicembre 1947 ed è entrata in vigore il **1° gennaio 1948**. A differenza della Dichiarazione, è legge: tutte le altre leggi dello Stato devono rispettarla. Ogni articolo è diviso in {{comma|commi}}."""

FONTIDUDU = "Dichiarazione universale dei diritti umani, traduzione italiana (UNRIC; OHCHR)."
