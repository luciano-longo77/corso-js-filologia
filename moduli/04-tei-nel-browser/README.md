# Settimana 4 · Il TEI nel browser

Da questa settimana il materiale è quello vero: il file TEI. Nelle prime tre settimane
hai lavorato su stringhe, array, il catalogo già pronto e una pagina HTML; ora impari
come il **browser** si rappresenta un file TEI, e come muoverti dentro di lui: gli
elementi, i namespace, gli attributi, i puntatori e soprattutto il testo, che nel DOM è
fatto di nodi. Il TEI lo conosci meglio di chiunque scriva i programmi che lo leggono;
questa settimana costruisci l'immagine dell'albero che manca, e venerdì la usi per
rifare da solo, a partire dai file, il catalogo che usi dalla settimana 2.

Se hai già fatto la settimana 5 del corso Python ([XML/TEI con
lxml](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml)), troverai molte idee note: i riquadri
«Se vieni da Python» dicono dove il DOM fa come lxml e dove no (il testo, soprattutto).
Non è necessario averla fatta.

**Alla fine della settimana saprai:**
- trasformare il testo di un file TEI in un documento con `DOMParser`, e riconoscere un
  XML non ben formato (`<parsererror>`) prima di usarlo;
- muoverti nell'albero in tutte le direzioni: figli (`children`), genitore
  (`parentElement`, `closest`), fratelli (`nextElementSibling`);
- gestire il namespace TEI (`namespaceURI`, `localName`, `getElementsByTagNameNS`) e
  sapere quando `querySelector` è affidabile e quando no;
- leggere attributi e `xml:id`, e risolvere i puntatori come `#txt-1 #txt-2`;
- dire dove sta ogni pezzo di testo (i **nodi di testo**: in JavaScript non c'è il
  `.tail` di lxml), usare `textContent` e normalizzare gli spazi;
- scrivere una funzione **ricorsiva** che visita un sotto-albero e ne raccoglie il testo;
- estrarre da un file dell'edizione titolo, data, segnatura, fasi, mani e interventi, e
  costruirne la scheda di catalogo.

## Le lezioni

| Giorno | Lezione | Esercizi |
|---|---|---|
| 1 | [Dal testo all'albero: `DOMParser`](giorno-1.md) | `haErrori`, `leggiXML`, `nomiDeiFigli`, `percorso` |
| 2 | [Namespace, ricerche e attributi](giorno-2.md) | `elementiTEI`, `xmlId`, `attributi`, `puntatori` |
| 3 | [Il testo: nodi di testo e `textContent`](giorno-3.md) | `normalizzaSpazi`, `tipiDeiFigli`, `testoDiretto`, `testoSenzaNote` |
| 4 | [Percorrere l'albero: salire, cercare, ricorrere](giorno-4.md) | `antenati`, `trovaPerId`, `risolvi`, `testoSenza` |
| 5 | [Mini-progetto: la scheda di un file TEI](giorno-5.md) | `fasi`, `maniDichiarate`, `interventi`, `perMano`, `schedaTEI` |

## I file di prova

Questa settimana non ha file suoi: usa quelli comuni del corso, nella cartella
[`dati/`](../../dati/).

| File | Che cosa ci fai |
|---|---|
| [`esempio.xml`](../../dati/esempio.xml) | il file didattico, con un testo **inventato** e leggibile («Novembre»): quasi tutti gli esempi e i test |
| [`esempio-rotto.xml`](../../dati/esempio-rotto.xml) | lo stesso file non ben formato (al v. 4 `</l>` è diventato `</lg>`): giorno 1 |
| `AuIn1.public.xml` … `AuIn5.public.xml` | gli specimen pubblici dell'edizione, con il testo oscurato: le mani (AuIn5 non ne dichiara), gli interventi, la scheda (giorno 5) |
| [`catalogo.js`](../../dati/catalogo.js) | il catalogo dei sette file: il test finale confronta la tua scheda con lui |

Non modificarli: i test contano su di loro così come sono. Nei riquadri «Esegui» delle
lezioni l'XML sta dentro il codice, in una stringa; il giorno 5 legge uno specimen
direttamente da GitHub.

Nella cartella del modulo c'è anche [`scheda.html`](scheda.html), una pagina che usa le
**tue** funzioni per mostrare la scheda di ciascuno dei sette file. Si apre con il server
acceso, all'indirizzo `http://localhost:8000/moduli/04-tei-nel-browser/scheda.html`
(con `?soluzioni` in fondo usa le soluzioni).

## Come si lavora

1. Leggi la lezione del giorno dalla pagina del corso, **provando i riquadri** con
   ▶ Esegui: modificali, rieseguili, guarda che cosa cambia.
2. Scrivi gli esercizi in [`esercizi.js`](esercizi.js) con VS Code, al posto delle righe
   `throw new Error("tocca a te");`. Le costanti `TEI_NS` e `XML_NS` sono già in cima al
   file. Le funzioni dei giorni successivi usano quelle dei giorni precedenti: procedi in
   ordine.
3. Accendi il server dalla cartella del corso (`corso-js-filologia`):

   ```bash
   python3 strumenti/server.py
   ```

   (su Windows `python` o `py` invece di `python3`). Nella pagina di
   [verifica](../../verifica.html) scegli «Settimana 4 · Il TEI nel browser» e il giorno,
   e premi **Verifica**: ✓ superato, ✗ fallito (con «atteso / ottenuto»), ○ da fare.
   Dopo ogni modifica: salva, torna nel browser, premi di nuovo **Verifica**.
4. Ogni esercizio ha suggerimenti nascosti nella lezione: aprili solo se sei bloccato.
   Le soluzioni complete sono in [`soluzioni.js`](soluzioni.js), da guardare dopo aver
   finito o dopo 20 minuti bloccato.
5. Scrivi una riga in [`DIARIO.md`](../../DIARIO.md).

Tutte le funzioni di questa settimana ricevono un documento già costruito, un elemento o
una stringa: i file li carica per te la pagina di verifica. Caricarli da solo, con `fetch`,
è il tema della [settimana 5](../05-asincrono/README.md). Le funzioni che scrivi qui
(`leggiXML`, `elementiTEI`, `xmlId`, `puntatori`, `normalizzaSpazi`, `risolvi`, la visita
ricorsiva) torneranno nelle settimane 6 e 8: conviene tenerle con questi nomi.
