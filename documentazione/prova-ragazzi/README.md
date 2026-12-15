# Kit per la prova del gioco con i ragazzi

Il kit da stampare è `kit-prova.pdf` (6 pagine). Per rigenerarlo: `python3 strumenti/kit_prova.py`.

Che cosa contiene:

1. **Modulo di consenso per i genitori.** In Italia, sotto i 14 anni il consenso lo danno i genitori. Il modulo spiega che non ci sono foto, video né registrazioni, e che il gioco non raccoglie dati.
2. **Istruzioni per chi osserva.** La prova dura circa 25 minuti per ragazzo: 3 prima, 15 di gioco, 7 dopo. Durante il gioco non si aiuta; le domande si fanno dopo.
3. **Foglio di osservazione.** Si segnano il minuto, la schermata e il tipo di reazione: esita, rilegge, ride, sbuffa, chiede aiuto, si arrende, gli gira la testa.
4. **Faccine prima e dopo.** Sono la scala Smileyometer del Fun Toolkit, a 5 faccine. Seguono 6 domande, uguali prima e dopo, una per ogni idea principale dei due livelli, per vedere che cosa si è imparato. Le risposte giuste sono nelle istruzioni per chi osserva.
5. **Tabella «Lo rifaresti?»**, una per livello: per ogni minigioco si risponde sì, forse o no.

## Dopo la prova: i risultati

Si ricopiano i fogli in `risultati.csv` (il modello vuoto è in questa cartella), una riga per ragazzo:

- `faccina_prima`, `faccina_dopo`: da 1 (bruttissimo) a 5 (bellissimo);
- `p1`…`p6` le domande prima, `d1`…`d6` le stesse dopo: 1 giusta, 0 sbagliata, vuoto se «non lo so»;
- `rifaresti_l1`, `rifaresti_l2`: si, forse, no.

Poi: `python3 strumenti/analizza_prova.py documentazione/prova-ragazzi/risultati.csv`. Il programma scrive accanto `risultati-analisi.md`: risposte giuste prima e dopo, domanda per domanda, e se il miglioramento è troppo grande per essere solo caso.

**Quanti ragazzi servono.** Il programma è stato provato su migliaia di classi simulate (`strumenti/simula_classe.py`, risultati in `documentazione/verifica/simula_classe.md`). Se il gioco insegna davvero, con 6 ragazzi l'analisi se ne accorge circa 2 volte su 10, con 12 ragazzi circa 9 volte su 10. Quindi: 5-8 ragazzi bastano per vedere come giocano e che cosa non capiscono; per dire se si impara servono almeno 12 ragazzi, meglio una classe intera. Senza una classe di confronto che non gioca, parte del miglioramento può venire dal rivedere le stesse domande.

Obiettivi del piano (documentazione/piano-svolta.md, passo 6):

- mediana delle faccine dopo il gioco almeno 4 su 5;
- più risposte giuste dopo il gioco che prima;
- i 5 problemi più frequenti corretti prima di un secondo giro con altri ragazzi.
