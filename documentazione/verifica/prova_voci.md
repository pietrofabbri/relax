# Banco di prova della voce

Prodotto da `strumenti/prova_voci.py` il 2026-12-18 13:55, su 60 frasi del gioco scelte a caso (sempre le stesse).

| Versione | Fonemi non italiani | Accordo con il dizionario | Parole capite | Pulizia (SIG) | Fondo (BAK) | Complessivo (OVRL) |
| --- | --- | --- | --- | --- | --- | --- |
| Piper Paola, attuale | 164 | 84% | 87% | 3.55 | 4.04 | 3.27 |
| Piper Paola, dizionario e voce più ferma | 0 | 100% | 88% | 3.59 | 4.08 | 3.33 |
| Kokoro Sara, fonemi di espeak | 164 | 84% | 95% | 3.65 | 4.17 | 3.43 |
| Kokoro Sara, dizionario | 0 | 100% | 95% | 3.65 | 4.17 | 3.42 |
| Kokoro Nicola, dizionario | 0 | 100% | 95% | 3.62 | 4.12 | 3.38 |

SIG, BAK e OVRL vanno da 1 a 5 (DNSMOS). Le parole capite dipendono anche dal riconoscitore, che è piccolo.

Prova precedente, solo con Piper: correggere i fonemi porta i suoni non italiani da 164 a 0 e l'accordo con il dizionario dall'84% al 100%, ma la pulizia (SIG) resta circa 3,57 con qualsiasi variante: rumore della voce più basso, file senza compressione, filtri (passa-basso, riduzione del rumore, equalizzazione). Il limite era il modello: per questo la voce del gioco è passata a Kokoro.
Frasi d'esempio di ogni versione: `documentazione/verifica/ascolto/<numero della versione>/`.
