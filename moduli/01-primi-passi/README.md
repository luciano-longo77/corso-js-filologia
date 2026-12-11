# Settimana 1 · Primi passi

La prima settimana del corso JavaScript, per chi parte da zero. Il giorno 1 prepara gli
strumenti una volta per tutte: la console di Edge, i riquadri **▶ Esegui** delle lezioni,
VS Code, il server locale e la pagina di verifica, fino al primo esercizio che diventa ✓. Dal
giorno 2 si impara la lingua: valori, variabili, stringhe, decisioni, funzioni, array e cicli.
Tutti gli esempi lavorano sul materiale dell'edizione: sigle delle fasi, puntatori di `@wit`,
mani, carte, versi. Il giorno 5 mette insieme i pezzi in un mini-progetto: dai puntatori di un
`<rdg>` alle sigle delle fasi in cui compare.

**Alla fine della settimana saprai:**
- usare la console di Edge e i riquadri Esegui per provare il codice, e leggere i messaggi
  d'errore del browser (`SyntaxError`, `ReferenceError`, `TypeError`);
- accendere il server locale, verificare gli esercizi e capire che cosa vogliono dire ✓, ✗ e ○;
- lavorare con numeri, stringhe, booleani, `null` e `undefined`, dichiarare variabili con
  `const` e `let`, comporre testi con i template literal;
- smontare e rimontare le stringhe di un file TEI (`slice`, `trim`, `split`, `replace`,
  `startsWith`, `padStart`…);
- far decidere il codice con `===`, `if`/`else`, `&&`, `||`, `!`, e fermarlo con un errore
  chiaro (`throw new Error(...)`);
- scrivere funzioni con valori predefiniti, leggere le funzioni freccia e i commenti JSDoc;
- usare gli array e i cicli (`for...of`, `for`, `while`) per costruire risultati, e
  trasformare le stringhe in numeri (`Number`, `parseInt`, `Number.isNaN`);
- risolvere i puntatori di un `@wit` nelle sigle delle fasi, secondo le convenzioni
  dell'edizione.

## Le lezioni

| Giorno | Lezione | Esercizi |
|---|---|---|
| 1 | [JavaScript, il browser e i tuoi strumenti](giorno-1.md) | `saluto`, `puntatore`, `carta` |
| 2 | [Valori, variabili e stringhe](giorno-2.md) | `senzaCancelletto`, `normalizzaSigla`, `idDaNomeFile`, `nomeFacsimile` |
| 3 | [Confronti, decisioni e funzioni](giorno-3.md) | `eCritico`, `tipoDiStrumento`, `quante`, `etichettaVerso` |
| 4 | [Array e cicli](giorno-4.md) | `versiDa`, `quanteVolte`, `elencoLeggibile`, `numeroVerso` |
| 5 | [Mini-progetto: le sigle delle fasi](giorno-5.md) | `idDaWit`, `siglaDaWitness`, `tipoDiFase`, `sigleDelLuogo` |

Il giorno 1 è più lungo degli altri, perché c'è da installare e provare: se ti serve, finisci
la parte sul server il giorno dopo.

## I file

| File | Che cos'è |
|---|---|
| [`esercizi.js`](esercizi.js) | il file in cui lavori: una funzione per esercizio, con la consegna nel commento che la precede |
| [`soluzioni.js`](soluzioni.js) | le soluzioni di riferimento |
| [`test_esercizi.js`](test_esercizi.js) | i test che la pagina di verifica esegue sui tuoi esercizi |

Questa settimana non ci sono file di dati: gli esercizi lavorano su stringhe e array scritti
nei test. Le lezioni citano [`esempio.xml`](../../dati/esempio.xml) e gli specimen pubblici
in [`dati/`](../../dati/), che userai dalla settimana 4.

## Come si lavora

1. **Accendi il server**, dalla cartella del corso (`corso-js-filologia`), nel terminale
   di VS Code:

   ```bash
   python3 strumenti/server.py
   ```

   Su Windows il comando può essere `python` o `py` invece di `python3`. Si apre la pagina
   di verifica, `http://localhost:8000/verifica.html`. Lascia il server acceso
   finché lavori; lo spegni con Ctrl+C. Se dice che la porta 8000 è occupata, è già acceso
   in un altro terminale (oppure aggiungi `8001` in fondo al comando). Tutti i dettagli, e i
   problemi frequenti, nel [giorno 1](giorno-1.md).
2. **Leggi la lezione** del giorno dalla pagina del corso, **eseguendo i riquadri** ▶ Esegui:
   modificali, rieseguili, rompili apposta. È il modo principale di imparare.
3. **Scrivi gli esercizi** in [`esercizi.js`](esercizi.js), con VS Code, al posto delle
   righe `throw new Error("tocca a te");`. Le funzioni dei giorni successivi usano quelle dei
   giorni precedenti (per esempio `siglaDaWitness` usa `normalizzaSigla`): procedi in ordine.
4. **Salva e verifica.** Nella pagina di verifica scegli «Settimana 1 · Primi passi» e il
   giorno, e premi **Verifica**: ✓ superato, ✗ fallito (con «atteso» e «ottenuto»), ○ da
   fare. Se compare il riquadro rosso «Non riesco a caricare esercizi.js», c'è un errore di
   sintassi nel file: VS Code lo sottolinea in rosso.
5. Ogni esercizio ha **suggerimenti nascosti** nella lezione: aprili solo se sei bloccato. Le
   soluzioni complete sono in [`soluzioni.js`](soluzioni.js), da guardare dopo aver finito o
   dopo 20 minuti bloccato.
6. Scrivi una riga in [`DIARIO.md`](../../DIARIO.md).

> **Non rigenerare `esercizi.js`.** Il file è stato creato dalle soluzioni con uno strumento
> del corso (`strumenti/genera-esercizi.mjs`); rigenerarlo cancellerebbe il tuo lavoro.
