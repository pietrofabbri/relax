# Simulazione dei giochi veloci

Prodotto da `strumenti/simula_tempo.py` il 2026-12-15 09:27. 3000 partite simulate per ogni ragazzo e impostazione.

Regole lette dal codice: orme 3.4 s (−0.3 s per orma, ×1.6 con «più tempo»); cocchi gravità 1500 (con «più tempo» 850); ritmo 54 battiti al minuto, finestra ±0.13 s (con «più tempo» ±0.20 s).

| Ragazzo | Impostazione | Orme svanite (media) | Cocchi a terra | Tempo tipico | Giudizio «lento» | Ritmo a tempo | Ritmo fuori tempo | Battiti che non contano |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 6 anni | normale | 0.50 | 19% | 537 ms | 31% | 68% | 3% | 0.0 |
| 6 anni | più tempo | 0.17 | 9% | 555 ms | 39% | 87% | 0% | 0.0 |
| 8 anni | normale | 0.32 | 7% | 473 ms | 15% | 80% | 1% | 0.0 |
| 8 anni | più tempo | 0.09 | 4% | 474 ms | 18% | 95% | 0% | 0.0 |
| 10 anni | normale | 0.19 | 3% | 396 ms | 4% | 88% | 0% | 0.0 |
| 10 anni | più tempo | 0.05 | 2% | 394 ms | 4% | 98% | 0% | 0.0 |
| 12 anni | normale | 0.15 | 2% | 349 ms | 1% | 93% | 0% | 0.0 |
| 12 anni | più tempo | 0.03 | 2% | 350 ms | 1% | 100% | 0% | 0.0 |
| adulto | normale | 0.11 | 2% | 295 ms | 0% | 97% | 0% | 0.0 |
| adulto | più tempo | 0.02 | 1% | 294 ms | 0% | 100% | 0% | 0.0 |
| 10 anni con difficoltà | normale | 0.64 | 17% | 511 ms | 25% | 64% | 5% | 0.0 |
| 10 anni con difficoltà | più tempo | 0.17 | 9% | 518 ms | 31% | 84% | 0% | 0.0 |

## Gli stessi ragazzi nel gioco vero

| Gioco | Ragazzo | Impostazione | Orme svanite | Cocchi a terra | Troppo presto | A tempo / bene / fuori / non contano | Finito |
| --- | --- | --- | --- | --- | --- | --- | --- |
| orme | 6 anni | normale | 0 |  |  |  | sì |
| orme | 6 anni | più tempo | 0 |  |  |  | sì |
| orme | 10 anni | normale | 0 |  |  |  | sì |
| orme | 10 anni con difficoltà | più tempo | 0 |  |  |  | sì |
| cocchi | 6 anni | normale |  | 0 | 0 |  | sì |
| cocchi | 6 anni | più tempo |  | 0 | 0 |  | sì |
| cocchi | 10 anni | normale |  | 0 | 0 |  | sì |
| cocchi | 10 anni con difficoltà | più tempo |  | 0 | 0 |  | sì |
| ritmo | 6 anni | normale |  |  |  | 10 / 4 / 0 / 0 | sì |
| ritmo | 6 anni | più tempo |  |  |  | 10 / 3 / 0 / 0 | sì |
| ritmo | 10 anni | normale |  |  |  | 12 / 2 / 0 / 0 | sì |
| ritmo | 10 anni con difficoltà | più tempo |  |  |  | 9 / 3 / 0 / 0 | sì |

## Criteri

- Orme: al massimo 1.0 orme svanite per partita, in media.
- Cocchi: al massimo il 10% dei cocchi arriva a terra.
- Cocchi: a 8 e 10 anni, al massimo il 30% delle prese è giudicato «lento» (per l'età è normale).
- Ritmo: al massimo il 25% dei tocchi fuori tempo; nessun battito che si vede ma non conta.
- Senza «più tempo» devono farcela i ragazzi da 8 anni in su; con «più tempo» tutti.

## Problemi

Nessuno.
