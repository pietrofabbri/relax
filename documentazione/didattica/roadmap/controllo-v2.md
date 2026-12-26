# Controllo della roadmap disciplinare v2 (B06)

Controllo del 22 dicembre 2026 su [roadmap-disciplinare-v2.md](roadmap-disciplinare-v2.md), passo per passo. Lavoro fatto in automatico da Claude, da rivedere con un docente di scienze come già previsto dalla roadmap (sezione 9.6).

## In breve

**Aggiornamento del 23/12/2026:** Pietro ha approvato tutte le 16 correzioni e sono applicate nella versione 2.1 della roadmap. Questo documento descrive la versione 2, cioè com'era prima.

La roadmap regge: su 144 passi 128 erano corretti e 16 da correggere. Nessun errore grave: le correzioni sono precisazioni scientifiche (9), prerequisiti mancanti (4), sicurezza o regole della scuola (2) e linguaggio (1). Nessuna citazione testuale.

**Deciso da Pietro il 22/12/2026:** la Convenzione ONU sui diritti dell'infanzia **resta** nella roadmap (M2.6 e M4.5). Resta fuori solo dalla presentazione su Ḥayy.

**Da decidere:**

1. **Docente revisore:** i punti da manuale, non riaperti online; nella roadmap sono segnati **[da confermare]** (B3.2, B3.5, R1.4, M2.2).
2. **Pietro:** se riscrivere le catene della sezione 10 che non tornano (proposte in fondo). Non fanno parte delle 16 correzioni: sono rimaste com'erano. Le tre risolte aggiungendo un prerequisito sono già a posto.

## Sintesi

- **Passi controllati:** 144 su 144 (6 filoni × 4 mondi × 6 passi), tutti letti uno per uno; 25 passi dati per ok sono stati riletti una seconda volta a campione, senza trovare altro (B1.1, B1.5, B2.2, B2.6, B3.6, R1.2, R1.5, R2.5, R3.5, R4.3, A1.3, A2.6, A3.5, A4.2, E1.4, E2.5, E3.5, S1.4, S2.1, S3.2, S4.4, M1.6, M3.1, M4.1, M4.4).
- **Ok:** 128 (di cui 12 con una nota facoltativa: igiene, gradualità, numeri da aggiungere).
- **Da correggere:** 16: B3.2, B3.5, R1.4, R1.6, R3.1, A2.1, A2.2, E2.1, E3.1, E3.3, E3.4, S2.3, S2.6, M1.3, M2.2, M2.4.
- **Da verificare:** nessuno (M2.6 e M4.5 confermati da Pietro il 22/12/2026).
- **Prerequisiti:** tutti i codici esistono, nessun ciclo, nessun passo richiede un mondo successivo, nello stesso filone l'ordine è sempre crescente. Un passo [ponte] (E2.1) non ha prerequisiti del mondo precedente. Le catene della sezione 10 non corrispondono in 10 punti alle tabelle (vedi sotto).
- **Citazioni testuali:** nessuna. Le frasi tra virgolette sono miti da correggere o formulazioni proposte; l'attività di M1.6 (leggere l'articolo 24 e riscriverlo) riguarda la classe, non i testi del gioco.
- **Sicurezza:** la sezione 9.2 copre bene respiro, battito e movimento. Da sistemare: A2.2 (prova con il cibo), M2.4 (cellulare in classe); note su igiene e taglio in R1.1, R2.1, R2.4.
- **Linguaggio (mondi 1 e 2):** comprensibile; da correggere "scala logaritmica" (M2.2), da spiegare "ossigeno" e "anidride carbonica" prima di usarli (R1.4) e "jet lag" (S2.6). Il linguaggio dei mondi 3 e 4 non è stato controllato: è il lavoro già previsto per la versione 3 (README della roadmap).
- **Correzioni fatte direttamente nella roadmap:** solo un errore evidente, il link della fonte sull'intestino tenue (sezione 11) che puntava a un sito copia non ufficiale: ora punta a PubMed. Le altre 16 correzioni, qui sotto, sono state applicate il 23/12 nella versione 2.1.

**Come leggere le fonti.** *V* = trovata e controllata online il 22/12/2026; *R* = riferimento bibliografico noto, non riaperto online: link e pagine *da verificare*. I punti scritti come conoscenza da manuale vanno confermati dal docente revisore, come dice la sezione 11 della roadmap.

**Criteri:** (a) correttezza scientifica; (b) linguaggio per 12 anni nei mondi 1-2; (c) nessuna citazione testuale; (d) sicurezza degli esperimenti; (e) coerenza dei prerequisiti. Il controllo dei prerequisiti si rifà con `python3 strumenti/controlla_roadmap.py`.

## Filone B: Basi comuni

| Codice | Esito | Problema | Correzione proposta | Fonte |
| --- | --- | --- | --- | --- |
| B1.1 | ok | — | — | — |
| B1.2 | ok | — | — | — |
| B1.3 | ok | — | — | — |
| B1.4 | ok | — | — | — |
| B1.5 | ok | — | — | — |
| B1.6 | ok | — | — | — |
| B2.1 | ok | — | — | — |
| B2.2 | ok | — | — | — |
| B2.3 | ok | — | — | — |
| B2.4 | ok | Nota: esistono anche sinapsi elettriche, più rare. | Aggiungere tra le criticità che quasi tutte le sinapsi sono chimiche, ma non tutte. | Manuale di neuroscienze (per esempio Kandel, *Principi di neuroscienze*): sinapsi elettriche (giunzioni comunicanti), più rare di quelle chimiche (R) |
| B2.5 | ok | Nota di gradualità: il passo contiene due idee (centrale/periferico e volontario/automatico). | Se in classe non basta un quarto d'ora, dividere in due momenti; la seconda idea è quella che serve a R2.5. | Principio 1 della roadmap |
| B2.6 | ok | — | — | — |
| B3.1 | ok | — | — | — |
| B3.2 | **corretto nella 2.1** | Mettere la pompa sodio-potassio nell'elenco delle cause del potenziale d'azione fa credere che lo produca. La pompa mantiene le differenze di concentrazione nel tempo; il potenziale d'azione nasce dall'apertura dei canali del sodio e poi del potassio. Il passo contiene inoltre tre idee. | "Potenziale d'azione: tutto o niente; si apre il canale del sodio, poi quello del potassio". La pompa va in B3.1 (chi mantiene le cariche separate) o in criticità: "la pompa ricarica la pila, non fa partire il segnale". | Manuale di fisiologia: la pompa sodio-potassio mantiene i gradienti; il potenziale d'azione è dovuto ai canali (R) |
| B3.3 | ok | — | — | — |
| B3.4 | ok | — | — | — |
| B3.5 | **corretto nella 2.1** | L'esempio dell'esperienza (adrenalina contro cortisolo) non corrisponde al passo: l'adrenalina non è un ormone peptidico ma amminico (deriva da un amminoacido). Agisce però, come i peptidici, su recettori della membrana: l'esempio dei tempi resta valido. | "Ormoni che agiscono sulla membrana (peptidici come l'insulina, amminici come l'adrenalina) e ormoni steroidei che entrano nella cellula (cortisolo)"; esperienza invariata. | Manuale di fisiologia (per esempio Silverthorn, *Fisiologia umana*): classificazione degli ormoni in peptidici, amminici e steroidei (R) |
| B3.6 | ok | — | — | — |
| B4.1 | ok | — | — | — |
| B4.2 | ok | — | — | — |
| B4.3 | ok | — | — | — |
| B4.4 | ok | — | — | — |
| B4.5 | ok | — | — | — |
| B4.6 | ok | — | — | — |

## Filone R: Respiro e cuore

| Codice | Esito | Problema | Correzione proposta | Fonte |
| --- | --- | --- | --- | --- |
| R1.1 | ok | Nota di igiene: lo stetoscopio fatto in casa passa di orecchio in orecchio. | Un imbuto per ciascuno, o pulirlo tra un uso e l'altro. | — |
| R1.2 | ok | — | — | — |
| R1.3 | ok | — | — | — |
| R1.4 | **corretto nella 2.1** | (1) L'esperienza "alitare su uno specchio" fa vedere il vapore acqueo, non l'anidride carbonica: senza una spiegazione rinforza l'idea che quello che si vede sullo specchio sia l'aria "usata". (2) Linguaggio del Mondo 1: "ossigeno" e "anidride carbonica" sono parole tecniche (principio in 9.3). | Tenere lo specchio ma dire che cosa mostra: "Il fiato che esce porta anche acqua: è per questo che lo specchio si appanna" (collega ad A1.3). Introdurre le due parole dopo il concetto, come fa il gioco: prima "la parte dell'aria che serve al corpo" e "l'aria già usata", poi i nomi. | Fisica di base: l'appannamento è condensazione del vapore acqueo dell'aria espirata (conoscenza da manuale) |
| R1.5 | ok | — | — | — |
| R1.6 | **corretto nella 2.1** | L'esempio "3 secondi dentro e 4-5 fuori" fa 7-8 secondi per respiro, cioè circa 8 respiri al minuto. A riposo tra i 6 e i 12 anni si respira circa 20 volte al minuto (valore mediano): l'esempio porta a meno della metà del ritmo naturale e contraddice la correzione della sezione 0 ("un po' più lento del solito"). | "Per esempio 2 secondi dentro e 2-3 fuori, oppure seguire la guida del gioco che parte dal tuo ritmo"; tenere la regola di stop. | Fleming S. et al. (2011), *Normal ranges of heart rate and respiratory rate in children*, The Lancet 377: 1011-1018, https://pubmed.ncbi.nlm.nih.gov/21411136/ (V: mediane di 21 respiri al minuto tra 6 e 8 anni e di 19 tra 8 e 12 anni, lette nella tabella 4 dell'appendice riprodotta in un protocollo clinico; da confermare sull'appendice originale) |
| R2.1 | ok | Nota di sicurezza: il modello con la bottiglia richiede di tagliare la plastica. | Il taglio lo fa un adulto prima dell'attività. | — |
| R2.2 | ok | — | — | — |
| R2.3 | ok | — | — | — |
| R2.4 | ok | Nota di sicurezza: il cuore animale crudo richiede igiene. | Aggiungere guanti e lavaggio delle mani; alternativa con modello o video per chi non vuole. | Sezione 9.2 |
| R2.5 | ok | — | — | — |
| R2.6 | ok | Nota: il video di un cuore che batte fuori dal corpo può impressionare. | Scegliere prima il video (meglio un'animazione o un cuore di laboratorio senza sangue) e avvisare la classe. | — |
| R3.1 | **corretto nella 2.1** | Prerequisito mancante: la catena 1 della sezione 10 passa da R2.5 (il respiro tra automatico e volontario) a R3.1, ma R3.1 non richiede R2.5, né direttamente né indirettamente. | Aggiungere R2.5 ai prerequisiti di R3.1 (B2.5, R2.6, R2.5). | Controllo automatico `strumenti/controlla_roadmap.py` |
| R3.2 | ok | Nota: il simpatico usa l'acetilcolina sulle ghiandole del sudore. | Facoltativo: aggiungerlo come eccezione nella criticità. | Manuale di fisiologia (per esempio Silverthorn, *Fisiologia umana*): le fibre simpatiche dirette alle ghiandole sudoripare liberano acetilcolina (R) |
| R3.3 | ok | — | — | — |
| R3.4 | ok | — | — | — |
| R3.5 | ok | — | — | — |
| R3.6 | ok | — | — | — |
| R4.1 | ok | — | — | — |
| R4.2 | ok | — | — | — |
| R4.3 | ok | — | — | — |
| R4.4 | ok | — | — | — |
| R4.5 | ok | — | — | — |
| R4.6 | ok | Le critiche 2023 e 2026 esistono; manca il riferimento preciso alla critica del 2026 nella sezione 11. | Aggiungere alla sezione 11 la critica di Grossman e coautori (2026). | Grossman P. e 38 coautori (2026), *Why the Polyvagal Theory Is Untenable*, Clinical Neuropsychiatry 23(1): 100-112; risposta di Porges nella stessa rivista (V: trovati riassunti e risposte, testo integrale non letto) |

## Filone A: Alimentazione ed energia

| Codice | Esito | Problema | Correzione proposta | Fonte |
| --- | --- | --- | --- | --- |
| A1.1 | ok | — | — | — |
| A1.2 | ok | — | — | — |
| A1.3 | ok | Nota: con il caldo e durante lo sport conviene bere anche prima di avere molta sete. | Aggiungerlo alla criticità, senza tornare al mito. | — |
| A1.4 | ok | — | — | — |
| A1.5 | ok | — | — | — |
| A1.6 | ok | — | — | — |
| A2.1 | **corretto nella 2.1** | "In media circa 5 m in una persona viva" viene da un solo studio (Teitelbaum, media circa 5,1 m); altri studi su persone vive danno medie tra circa 4,6 e 6,3 m. Il link della fonte nella sezione 11 puntava a un sito copia non ufficiale (corretto direttamente, vedi sotto). | "Uno spago lungo circa 5-6 metri: nelle persone vive l'intestino tenue misura più o meno questo, con grandi differenze da persona a persona". | Teitelbaum E. N. et al. (2013), *Intraoperative small bowel length measurements*, Clinical Anatomy 26(7): 827-832, https://pubmed.ncbi.nlm.nih.gov/23519889/ (V); altri studi su persone vive danno medie tra circa 4,6 e 6,3 m, per esempio Bekheit et al. (2019), Obesity Surgery, https://link.springer.com/10.1007/s11695-019-04238-z (V) |
| A2.2 | **corretto nella 2.1** | Sicurezza: masticare un cracker in classe è una prova con il cibo, che la sezione 9.2 esclude salvo autorizzazione scritta (allergie, celiachia). | Aggiungere alla criticità "solo con autorizzazione e allergie verificate (glutine)"; alternativa senza cibo: amido e tintura di iodio in provetta con l'enzima già pronto, mostrata dal docente o in video. | Sezione 9.2 della roadmap |
| A2.3 | ok | Nota di gradualità: sette categorie in un passo; fibre e acqua non sono sempre contate tra i nutrienti. | Facoltativo: dividere in nutrienti che danno energia e nutrienti che servono ad altro. | — |
| A2.4 | ok | — | — | — |
| A2.5 | ok | — | — | — |
| A2.6 | ok | — | — | — |
| A3.1 | ok | — | — | — |
| A3.2 | ok | — | — | — |
| A3.3 | ok | — | — | — |
| A3.4 | ok | — | — | — |
| A3.5 | ok | — | — | — |
| A3.6 | ok | — | — | — |
| A4.1 | ok | — | — | — |
| A4.2 | ok | — | — | — |
| A4.3 | ok | — | — | — |
| A4.4 | ok | — | — | — |
| A4.5 | ok | — | — | — |
| A4.6 | ok | — | — | — |

## Filone E: Emozioni e stress

| Codice | Esito | Problema | Correzione proposta | Fonte |
| --- | --- | --- | --- | --- |
| E1.1 | ok | — | — | — |
| E1.2 | ok | — | — | — |
| E1.3 | ok | — | — | — |
| E1.4 | ok | — | — | — |
| E1.5 | ok | — | — | — |
| E1.6 | ok | — | — | — |
| E2.1 | **corretto nella 2.1** | Passo [ponte] senza prerequisiti del Mondo 1 del suo filone (ha solo B2.5): il ponte dalle emozioni sentite nel corpo al cervello non è esplicito. Inoltre tre parole nuove in un passo, e "sistema limbico" è un concetto oggi discusso. | Aggiungere E1.2 ai prerequisiti (B2.5, E1.2). Nella criticità: "anche 'sistema limbico' è un'etichetta comoda, non una parte con confini netti". | Controllo automatico; principio 6 della roadmap |
| E2.2 | ok | — | — | — |
| E2.3 | ok | — | — | — |
| E2.4 | ok | — | — | — |
| E2.5 | ok | — | — | — |
| E2.6 | ok | — | — | — |
| E3.1 | **corretto nella 2.1** | Prerequisito mancante: la catena 3 della sezione 10 passa da E2.4 (combattere o scappare) a E3.1, che però non lo richiede. | Aggiungere E2.4 ai prerequisiti di E3.1 (R3.2, B2.6, E2.4). | Controllo automatico |
| E3.2 | ok | — | — | — |
| E3.3 | **corretto nella 2.1** | "Picco al risveglio" è impreciso: il cortisolo sale nei 30-45 minuti dopo il risveglio (risposta al risveglio) e poi scende nel resto della giornata. | "Picco nella prima ora dopo il risveglio". | Fries E., Dettenborn L., Kirschbaum C. (2009), *The cortisol awakening response (CAR): facts and future directions*, International Journal of Psychophysiology 72: 67-73, https://pubmed.ncbi.nlm.nih.gov/18854200/ (V: riassunto e studi che lo citano; il cortisolo sale nei 30-45 minuti dopo il risveglio) |
| E3.4 | **corretto nella 2.1** | "Sotto forte stress si ricorda peggio" è vero solo in parte: lo stress peggiora il recupero dei ricordi, ma gli eventi emotivi vissuti sotto stress spesso si fissano meglio. Detto così, S4.2 dovrà dire "in realtà" (principio 2). | Esperienza: "Perché in una verifica stressante non viene in mente una cosa che sai, mentre ricordi benissimo uno spavento?". Verifica: distingue l'effetto dello stress sul ricordare da quello sul memorizzare. | Schwabe L. et al. (2012), *Stress effects on memory: an update and integration*, Neuroscience & Biobehavioral Reviews 36: 1740-1749; de Quervain D. et al. (2017), *Stress, glucocorticoids and memory*, Nature Reviews Neuroscience 18: 7-19 (V: punti chiave della rassegna: lo stress aiuta a fissare i ricordi nuovi e peggiora il recupero di quelli vecchi; testo integrale non letto) |
| E3.5 | ok | — | — | — |
| E3.6 | ok | — | — | — |
| E4.1 | ok | — | — | — |
| E4.2 | ok | — | — | — |
| E4.3 | ok | — | — | — |
| E4.4 | ok | — | — | — |
| E4.5 | ok | — | — | — |
| E4.6 | ok | — | — | — |

## Filone S: Sonno e ritmi

| Codice | Esito | Problema | Correzione proposta | Fonte |
| --- | --- | --- | --- | --- |
| S1.1 | ok | — | — | — |
| S1.2 | ok | — | — | — |
| S1.3 | ok | — | — | — |
| S1.4 | ok | — | — | — |
| S1.5 | ok | — | — | — |
| S1.6 | ok | — | — | — |
| S2.1 | ok | — | — | — |
| S2.2 | ok | — | — | — |
| S2.3 | **corretto nella 2.1** | Prerequisito mancante: la catena 5 della sezione 10 passa da S1.2 (il buio e la luce dicono l'ora) a S2.3 (l'ormone del buio), che non lo richiede. | Aggiungere S1.2 ai prerequisiti di S2.3 (S2.1, B2.6, S1.2). | Controllo automatico |
| S2.4 | ok | — | — | — |
| S2.5 | ok | — | — | — |
| S2.6 | **corretto nella 2.1** | Il "jet lag sociale" non è la differenza tra gli orari feriali e festivi in generale, ma tra il punto a metà del sonno nei giorni liberi e in quelli di scuola. Il calcolo della verifica dipende da questa definizione. Inoltre "jet lag" è una parola inglese da spiegare. | "Il fuso orario sociale: di quanto si sposta la metà del tuo sonno tra i giorni di scuola e quelli liberi"; calcolo con l'esempio guidato. | Wittmann M. et al. (2006), *Social jetlag: misalignment of biological and social time*, Chronobiology International 23: 497-509, https://pubmed.ncbi.nlm.nih.gov/16687322/ (V: riassunto; il calcolo usa la metà del sonno nei giorni di lavoro e in quelli liberi) |
| S3.1 | ok | — | — | — |
| S3.2 | ok | — | — | — |
| S3.3 | ok | — | — | — |
| S3.4 | ok | — | — | — |
| S3.5 | ok | — | — | — |
| S3.6 | ok | — | — | — |
| S4.1 | ok | — | — | — |
| S4.2 | ok | — | — | — |
| S4.3 | ok | — | — | — |
| S4.4 | ok | — | — | — |
| S4.5 | ok | — | — | — |
| S4.6 | ok | — | — | — |

## Filone M: Mondo esterno, relazioni e diritti

| Codice | Esito | Problema | Correzione proposta | Fonte |
| --- | --- | --- | --- | --- |
| M1.1 | ok | — | — | — |
| M1.2 | ok | — | — | — |
| M1.3 | **corretto nella 2.1** | "Scaricare la tensione" richiama l'idea della pentola a pressione (sfogarsi fa passare la rabbia), che una meta-analisi del 2024 non conferma: le attività che agitano, come correre, non riducono la rabbia, mentre i giochi con la palla e le attività che calmano sì. | "Muoversi e giocare insieme fanno stare meglio"; nella criticità: "sfogarsi non spegne la rabbia: dopo il gioco, un momento di calma" (collega a R1.6). | Kjærvik S. L., Bushman B. J. (2024), *A meta-analytic review of anger management activities that increase or decrease arousal*, Clinical Psychology Review, https://pubmed.ncbi.nlm.nih.gov/38518585/ (V, letto il riassunto: le attività che calmano riducono la rabbia; la corsa da sola no, i giochi con la palla sì) |
| M1.4 | ok | — | — | — |
| M1.5 | ok | — | — | — |
| M1.6 | ok | — | — | — |
| M2.1 | ok | — | — | — |
| M2.2 | **corretto nella 2.1** | Linguaggio: "scala logaritmica" non è comprensibile a 12 anni (i logaritmi si studiano alle superiori). | "Il rumore si misura in decibel: ogni 10 decibel in più il suono porta 10 volte più energia, e all'orecchio sembra circa il doppio più forte". | Programmi della scuola secondaria (conoscenza da manuale) |
| M2.3 | ok | Nota: manca il numero della raccomandazione. | "Almeno 60 minuti al giorno, in media". | OMS (2020), *Guidelines on physical activity and sedentary behaviour*: per 5-17 anni in media almeno 60 minuti al giorno di attività moderata o intensa (R) |
| M2.4 | **corretto nella 2.1** | Fattibilità e regole: contare le notifiche in un'ora richiede il cellulare acceso; alle medie il cellulare in classe è vietato anche per uso didattico. | Farlo a casa con un adulto (facoltativo) oppure su un diario di notifiche inventato preparato dal docente. | Circolare del Ministero dell'istruzione n. 5274 dell'11 luglio 2024 (divieto del cellulare in classe, anche per uso didattico, nel primo ciclo; esteso alle superiori nel 2025), https://www.orizzontescuola.it/stop-agli-smartphone-in-classe-anche-per-uso-didattico-se-previsti-da-pei-o-pdp-saranno-consentiti-circolare/ (V, fonte di stampa scolastica; il testo della circolare non è stato aperto) |
| M2.5 | ok | — | — | — |
| M2.6 | ok | Nota: cita la Convenzione ONU sui diritti dell'infanzia, tolta solo dalla presentazione su Ḥayy. | Nessuna: resta così. | Decisione di Pietro, 22/12/2026 |
| M3.1 | ok | Nota: "le ricompense imprevedibili sono le più potenti" è una semplificazione accettabile nel Mondo 3. | Facoltativo: "incerte" invece di "imprevedibili". | — |
| M3.2 | ok | — | — | — |
| M3.3 | ok | — | — | — |
| M3.4 | ok | — | — | — |
| M3.5 | ok | — | — | — |
| M3.6 | ok | — | — | — |
| M4.1 | ok | — | — | — |
| M4.2 | ok | — | — | — |
| M4.3 | ok | — | — | — |
| M4.4 | ok | — | — | — |
| M4.5 | ok | Nota: cita la Convenzione ONU sui diritti dell'infanzia, tolta solo dalla presentazione su Ḥayy. | Nessuna: resta così. | Decisione di Pietro, 22/12/2026 |
| M4.6 | ok | — | — | — |

## Catene della sezione 10 e prerequisiti

Il controllo automatico confronta ogni catena con le tabelle: un anello è coerente se il passo dopo richiede quello prima, anche passando per altri passi. Dove l'anello manca, o si aggiunge il prerequisito (proposto sopra quando ha senso didattico) o si riscrive la catena.

| Catena | Anello che non torna | Proposta |
| --- | --- | --- |
| 1. Dal respiro alla risonanza | R1.6 → R2.5: R2.5 richiede R1.5, non R1.6 | Riscrivere: R1.4 → R1.5 → R2.5 (R1.6 è un ramo laterale) |
| 1. Dal respiro alla risonanza | R2.5 → R3.1 | Aggiungere R2.5 ai prerequisiti di R3.1 (vedi R3.1) |
| 2. Dal cibo all'asse intestino-cervello | A3.5 → A3.6: il sistema nervoso enterico non richiede la serotonina | Riscrivere come due rami: A2.3 → A3.5 → A4.2 e A2.1 → A3.6 → A4.1 → A4.3 |
| 2. Dal cibo all'asse intestino-cervello | A4.2 → A4.3: A4.3 richiede A4.1, non A4.2 | Come sopra |
| 3. Dalla paura allo stress cronico | E2.4 → E3.1 | Aggiungere E2.4 ai prerequisiti di E3.1 (vedi E3.1) |
| 4. Dall'equilibrio all'allostasi | M4.2 → M4.3: M4.3 richiede B4.2 e M4.1, non M4.2 | Riscrivere: B4.2 → M4.2 e B4.2 → M4.3 (due rami) |
| 5. Dal buio al sonno e alle emozioni | S1.2 → S2.3 | Aggiungere S1.2 ai prerequisiti di S2.3 (vedi S2.3) |
| 5. Dal buio al sonno e alle emozioni | S3.2 → S3.3: S3.3 richiede S3.1 e A3.4 | Riscrivere: S2.3 → S3.2 e S3.1 → S3.3 (due rami) |
| 5. Dal buio al sonno e alle emozioni | S3.3 → S3.5: S3.5 richiede S2.2 e B3.2 | Riscrivere: S2.2 → S3.5 → S4.1 |
| 6. Dai diritti alle politiche | M2.6 → M4.3: M4.3 non richiede M2.6 | Riscrivere: M1.6 → M2.6 → M4.5, con M4.3 → M4.5 |

**Versione 2.2, proposta il 25 dicembre 2026 e approvata il 26.** Le correzioni 1, 3 e 5 sui prerequisiti erano già nella versione 2.1. Restavano sette anelli. Sono risolti riscrivendo le catene con i rami, senza toccare i 144 passi né i prerequisiti. Tre scelte da guardare:

- la catena 5 ora segue il sonno (S2.1, S2.2, S3.5), perché S4.1 dipende da lì. La luce e l'orologio diventano due rami;
- R1.6, la tecnica del respiro, resta come ramo della pratica: serve al gioco, ma non è un prerequisito della teoria;
- la catena 4 arriva anche alle condizioni di vita (M4.3), che poi si incontrano con i diritti nella catena 6.

Il controllo automatico ora legge anche i rami e non trova errori.

**Avvisi senza errore** (dal controllo automatico, da guardare a mano):

- 28 prerequisiti rimandano a un passo dello stesso mondo di un altro filone con numero più alto (per esempio R2.1 richiede B2.2). Non è un problema: i filoni corrono in parallelo e un ordine valido esiste perché non ci sono cicli; in classe B va affrontato prima degli altri filoni nello stesso mondo.
- 21 passi dei mondi 1-3 non sono richiesti da nessun passo successivo (per esempio A1.3, A1.4, M1.3, R3.6, S1.5): nessun errore, ma conviene che ognuno sia ripreso da un passo del mondo dopo, come chiede il principio 6.

