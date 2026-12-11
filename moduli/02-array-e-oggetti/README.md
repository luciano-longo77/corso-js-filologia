# Settimana 2 · Array e oggetti

Una visualizzazione, prima di disegnare, fa delle domande ai dati: quali componimenti
hanno una fase T2? Quanti interventi ha fatto la seconda mano in tutto il corpus? Quali
carte stanno nello stesso manoscritto? Questa settimana impari a farle in JavaScript.
Il materiale è il **catalogo** degli autografi
([`dati/catalogo.js`](../../dati/catalogo.js)): un elenco di oggetti, uno per file TEI,
con titolo, data, collocazione, fasi, mani e numero di varianti. È lo stesso tipo di
tavola che il tuo script `build/catalogo.py` ricava dai file dell'edizione, e venerdì la
ricostruisci in JavaScript.

**Alla fine della settimana saprai:**
- scrivere e leggere **oggetti**, anche annidati, con il punto e con le quadre, e
  difenderti dai campi che mancano con `?.` e `??`;
- percorrere un oggetto con `Object.keys`, `Object.values` e `Object.entries`;
- spacchettare con la **destrutturazione** e copiare con lo **spread** `...`, sapendo
  quando due nomi indicano la stessa scheda;
- interrogare un elenco di oggetti con `map`, `filter`, `find`, `some`, `every` e
  `reduce`, scegliendo il metodo dalla forma della risposta;
- ordinare con una funzione di confronto, in ordine alfabetico italiano
  (`localeCompare`), senza modificare i dati originali (`toSorted`);
- togliere i doppioni con un `Set` e raggruppare con una `Map`;
- trasformare dati in testo e testo in dati con `JSON.stringify` e `JSON.parse`;
- leggere criticamente gli ordinamenti, i filtri e gli indici nelle pagine HTML dei tuoi
  repository, e `build/catalogo.py` accanto alla sua versione JavaScript.

## Le lezioni

| Giorno | Lezione | Esercizi |
|---|---|---|
| 1 | [Gli oggetti: una scheda per ogni autografo](giorno-1.md) | `descrizione`, `totaleInterventi`, `siglaDi`, `manoPrevalente` |
| 2 | [Spacchettare, copiare, trasformare: `map` e `filter`](giorno-2.md) | `titoli`, `soloSpecimen`, `piuLunghi`, `conTotale` |
| 3 | [Cercare e riassumere: `find`, `some`, `every`, `reduce`](giorno-3.md) | `trova`, `conSigla`, `totaleVersi`, `interventiPerMano` |
| 4 | [Ordinare, e due strutture nuove: `Set` e `Map`](giorno-4.md) | `perVersi`, `perTitolo`, `sigleDistinte`, `perCollocazione` |
| 5 | [JSON, e il catalogo in tabella](giorno-5.md) | `leggiCatalogo`; mini-progetto `rigaTabella`, `tabellaMarkdown`, `riepilogo` |

## I dati

Questo modulo non ha file di prova suoi: lavora sul catalogo condiviso del corso.

| File | Che cos'è |
|---|---|
| [`dati/catalogo.js`](../../dati/catalogo.js) | il catalogo come modulo JavaScript (`export const CATALOGO = [...]`): sette voci, i sei specimen dell'edizione e il file didattico `esempio.xml`. I test lo importano e lo passano alle tue funzioni |
| [`dati/catalogo.json`](../../dati/catalogo.json) | gli stessi dati in formato JSON (giorno 5) |

Ogni voce ha questi campi: `id`, `file`, `titolo`, `incipit`, `explicit`, `data` (così
com'è scritta nel file TEI: «28 gennaio 1931», «fra il 1930 e il 1932»...),
`collocazione`, `versi`, `luoghi` (il numero dei luoghi d'apparato, cioè degli `<app>`),
`fasi` (un array di `{ id, sigla }`, nell'ordine della `<listWit>`), `interventi`
(`{ add, del }`), `mani` (`{ pen1: 7, pen2: 2 }`; vuoto per AuIn5, che non attribuisce
gli interventi a una mano) e `didattico` (vero solo per il file inventato). Non
modificare questi file: i test contano su di loro così come sono.

Negli esempi delle lezioni, i riquadri **▶ Esegui** non possono importare il catalogo:
ogni riquadro ne ridichiara un piccolo pezzo dentro il codice.

## Come si lavora

1. Leggi la lezione del giorno nella pagina del corso, **provando i riquadri ▶ Esegui**:
   modificali e rieseguili, soprattutto dove trovi «Prova tu».
2. Scrivi gli esercizi in [`esercizi.js`](esercizi.js), con VS Code, al posto delle righe
   `throw new Error("tocca a te")`. Il commento in cima al file descrive com'è fatta una
   voce del catalogo; il commento sopra ogni funzione è la consegna. Le funzioni dei
   giorni successivi usano quelle dei giorni precedenti: procedi in ordine.
3. Accendi il server dalla cartella del corso (`corso-js-filologia`):

   ```bash
   python3 strumenti/server.py
   ```

   (su Windows `python` o `py` al posto di `python3`). Nella pagina di
   [verifica](../../verifica.html) scegli **Settimana 2 · Array e oggetti** e il giorno,
   poi premi **Verifica**: ✓ superato, ✗ fallito (con «atteso / ottenuto»), ○ da fare.
   Dopo ogni modifica: salva, torna nel browser, premi di nuovo **Verifica**.
4. Ogni esercizio ha suggerimenti nascosti nella lezione: aprili solo se sei bloccato. Le
   soluzioni complete sono in [`soluzioni.js`](soluzioni.js), da guardare dopo aver
   finito o dopo 20 minuti bloccato.
5. Scrivi una riga in [DIARIO.md](../../DIARIO.md).
