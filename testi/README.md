# Testi di approfondimento

Sette testi antichi riassunti in PDF, uno per ogni livello di Respira, tutti con la stessa struttura di quello su Ḥayy: introduzione, autore e tempo, opera, storia episodio per episodio, personaggi e luoghi, temi, viaggio del testo fino a noi, diritti umani, fonti. Il gioco compare solo nell'ultimo capitolo.

| Cartella | Testo | Pagine |
| --- | --- | --- |
| `hayy/` | Ḥayy ibn Yaqẓān | 11 |
| `odissea/` | Odissea | 10 |
| `sinuhe/` | Racconto di Sinuhe | 9 |
| `popol-vuh/` | Popol Vuh | 9 |
| `maui/` | Māui e il sole | 8 |
| `urashima/` | Urashima Tarō | 8 |
| `sundiata/` | Epopea di Sundiata | 10 |

## Come si rigenerano

Il testo su Ḥayy ha il suo generatore (`hayy/README.md`). Gli altri sei si scrivono in `contenuto.txt`, nella loro cartella:

```sh
python3 testi/comune/genera.py                 # tutti
python3 testi/comune/genera.py odissea maui    # solo alcuni
```

- `comune/diritti.py`: articoli della Dichiarazione universale e della Costituzione, note comuni.
- `comune/genera.py`: impaginazione in fogli A4 con le note a piè di pagina, poi stampa in PDF. Segnala le pagine che escono dal foglio.
- `comune/mappe.py`: ridisegna le mappe di `mappe/` dai dati Natural Earth (pacchetto npm `world-atlas@2`): `python3 testi/comune/mappe.py cartella_del_pacchetto`.

Servono Python 3 con Playwright, Google Chrome in `/usr/bin/google-chrome` e il carattere Lora in `/usr/share/fonts/truetype/google-fonts/`.

## Diritti umani

Si usano solo la Dichiarazione universale e la Costituzione italiana, come per Ḥayy. Ogni collegamento è dichiarato diretto, indiretto o di contesto, con la premessa che a quei tempi i diritti umani non esistevano.

- Dichiarazione universale: ogni articolo citato confrontato in automatico con il testo italiano del pacchetto npm `udhr@6.0.0`.
- Costituzione: articoli 3, 6, 10, 16, 32, 36 e 38 confrontati in automatico con una copia del 2019. Il terzo comma dell'articolo 9 (2022) è confermato sulla Gazzetta Ufficiale.

## Attendibilità

Il 27 dicembre 2026 tutti e sette i testi sono stati riletti: ciò che non trovava conferma in una fonte consultata è stato tolto o reso più prudente. Le fonti effettivamente lette sono nel capitolo 9 di ogni testo; le edizioni italiane sono indicate per chi vuole leggere l'opera e non sono state usate per il confronto.

Non riscontrati uno per uno: le righe di storia generale nelle tabelle «che cosa accadeva intanto» e i particolari dei libri 14-24 dell'Odissea, controllati solo su un riassunto.

## Verifiche

Le verifiche da cinque minuti (domande aperte di riflessione) e la guida per il docente **non stanno qui**, perché questa repository è pubblica.
