# Settimana 8 · Il visualizzatore

È la settimana in cui i pezzi delle sette settimane precedenti diventano una sola
applicazione: un **visualizzatore** di edizioni genetiche che gira nel browser. Mostra il
catalogo degli specimen, apre un file, ti fa scegliere la fase e la leggi con le sue note
d'apparato, in modo di lettura o diplomatico; disegna un grafico; apre i file TEI **dal tuo
computer**, senza caricarli da nessuna parte; ricorda le tue preferenze; e si può
pubblicare su GitHub Pages. Ogni giorno accendi una parte del visualizzatore scrivendone i
pezzi negli esercizi: alla fine della settimana è tutto tuo.

**Alla fine della settimana saprai:**
- organizzare un'applicazione intorno a uno **stato** (un oggetto) e a una funzione che
  disegna la pagina a partire dallo stato;
- usare l'**hash** dell'indirizzo per dire «dove sono», con i link, il tasto «indietro» e
  gli indirizzi da salvare nei preferiti;
- aprire file dal computer con `<input type="file">` e con il trascinamento, leggerli con
  `await file.text()` e controllare che siano TEI ben formato;
- ricordare le preferenze con `localStorage` e JSON, difendendoti dai valori rovinati;
- pubblicare il visualizzatore con GitHub Pages, senza i file integrali;
- far girare i test nel terminale con Node e `npm test`, e leggere il workflow che controlla
  il corso a ogni `push`.

## Le lezioni

| Giorno | Lezione | Esercizi |
|---|---|---|
| 1 | [Progettare l'app: i pezzi e lo stato](giorno-1.md) | `statoIniziale`, `aggiorna`, `disegnaCatalogo`, `disegnaFasi` |
| 2 | [La navigazione con l'hash](giorno-2.md) | `leggiHash`, `scriviHash`, `scegliFase` |
| 3 | [Aprire un file dal computer](giorno-3.md) | `dimensioneLeggibile`, `leggiFileTEI`, `voceDaDocumento` |
| 4 | [Ricordare le preferenze e pubblicare](giorno-4.md) | `leggiPreferenze`, `salvaPreferenze`, `fileDaPubblicare` |
| 5 | [Il visualizzatore completo, Node e i passi successivi](giorno-5.md) | mini-progetto: `disegnaTesto`, `disegnaNote`, `disegnaGrafico` |

## I file del modulo

| File | Che cos'è |
|---|---|
| [`visualizzatore.html`](visualizzatore.html) | la pagina del visualizzatore; si apre con il server acceso |
| [`visualizzatore.css`](visualizzatore.css) | il suo aspetto, con il tema scuro |
| [`app.js`](app.js) | il programma che tiene insieme i pezzi: lo stato, gli eventi, il giro «evento → stato → disegno». Lo leggi il giorno 1; non devi modificarlo |
| [`tei.js`](tei.js) | le funzioni per il TEI (settimana 4): leggere un file, metadati, fasi, mani |
| [`fasi.js`](fasi.js) | il testo e le note di ogni fase, e il confronto fra le fasi (settimana 6) |
| [`grafici.js`](grafici.js) | il grafico a barre e la mappa dei versi in SVG (settimana 7) |
| [`esercizi.js`](esercizi.js) | dove scrivi tu |
| [`soluzioni.js`](soluzioni.js) | le soluzioni di riferimento |
| [`test_esercizi.js`](test_esercizi.js) | i test, gli stessi per la pagina di verifica e per `npm test` |
| [`dati/due-componimenti.xml`](dati/due-componimenti.xml) | un piccolo TEI **inventato** (non è Bertolucci) con due componimenti in un file, versi dentro i `<rdg>`, fasi in cui un verso manca: serve per provare l'apertura dal computer |

I moduli `tei.js`, `fasi.js` e `grafici.js` riscrivono in forma compatta quello che hai
costruito nelle settimane 4, 6 e 7, così il modulo sta in piedi da solo: leggerli è un
buon ripasso. Il visualizzatore usa anche `catalogo.json` e gli specimen della cartella
[`dati/`](../../dati/) del corso. Non modificare questi file: i test contano su di loro
così come sono.

## Come si lavora

1. Leggi la lezione del giorno nella pagina del corso, **eseguendo i riquadri**.
2. Scrivi gli esercizi in [`esercizi.js`](esercizi.js) con VS Code. Le funzioni dei giorni
   successivi usano quelle dei giorni precedenti: procedi in ordine.
3. Accendi il server dalla cartella del corso:

   ```bash
   python3 strumenti/server.py
   ```

   (su Windows `python` o `py` al posto di `python3`). Nella
   [pagina di verifica](../../verifica.html) scegli «Settimana 8 · Il visualizzatore» e il
   giorno, poi premi **Verifica**.
4. Apri il visualizzatore, con il server acceso:
   `http://localhost:8000/moduli/08-visualizzatore/visualizzatore.html`.
   Le parti che non hai ancora scritto mostrano un riquadro che dice quale funzione manca;
   l'elenco completo è nell'«Officina», in fondo alla pagina. Per vedere come sarà alla
   fine, aggiungi `?soluzioni` all'indirizzo: il visualizzatore usa allora
   `soluzioni.js` invece dei tuoi esercizi. Aperto con un doppio clic (indirizzo che
   comincia con `file://`) non funziona: il browser non lascia leggere i file del corso
   senza server, e la pagina te lo dice.
5. I suggerimenti sono nascosti nella lezione: aprili solo se sei bloccato. Le soluzioni
   complete sono in [`soluzioni.js`](soluzioni.js), da guardare dopo aver finito o dopo
   20 minuti bloccato.
6. Facoltativo, dal giorno 5: con Node installato, dalla cartella del corso,
   `npm install` una volta sola e poi `npm test -- 08-visualizzatore` esegue gli stessi
   test nel terminale.
7. Scrivi una riga in [`DIARIO.md`](../../DIARIO.md).

> **I file integrali restano sul tuo computer.** Quando apri un file con il pulsante
> «Apri un file TEI» o lo trascini sulla pagina, il browser lo legge e il visualizzatore lo
> mostra: il file non viene inviato a nessun server, né salvato. Ricaricando la pagina
> sparisce, e va riaperto. Per questo il giorno 4, quando pubblichi il visualizzatore,
> metti online solo gli specimen pubblici.
