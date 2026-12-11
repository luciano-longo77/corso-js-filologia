# Settimana 3 · La pagina web e il DOM

Nelle prime due settimane il JavaScript è rimasto nella console. Questa settimana entra
nella **pagina**: quella che il lettore della tua edizione ha davanti. Impari com'è
fatto un documento HTML e come lo vede il browser (un albero, il DOM, parente stretto
dell'albero TEI), come si porta il JavaScript in una pagina con i moduli, come si
creano elementi a partire dai dati senza aprire la porta all'iniezione di codice, e come
si fa rispondere la pagina ai clic e alla scrittura. Alla fine hai una pagina vera, un
**catalogo degli autografi con una casella di ricerca**, costruita con le tue funzioni.

**Alla fine della settimana saprai:**
- leggere un documento HTML e un foglio di stile CSS, e trovare gli elementi con i
  selettori (`querySelector`, `querySelectorAll`);
- leggere testo e attributi di un elemento, e difenderti dal `null` di un selettore che
  non trova niente;
- caricare il JavaScript in una pagina con `<script type="module">`, dividere il codice
  in file con `export` e `import`, e leggere un percorso relativo come lo legge il browser;
- perché le pagine del corso vanno aperte con il server, e riconoscere in console gli
  errori di caricamento;
- creare elementi (`createElement`, `append`, `setAttribute`, `classList`) e la regola
  del corso: i dati entrano solo con `textContent`, mai con `innerHTML`;
- reagire agli eventi `click`, `input` e `change`, usare `dataset`, `classList.toggle`
  e la delega degli eventi;
- lo schema di ogni pagina interattiva: dati → funzione che disegna → evento che
  ridisegna;
- leggere criticamente tre tuoi strumenti: il vocabolario SKOS del *Castello*, la pagina
  della cartulazione del Libro III e l'interfaccia web di `manink`.

## Le lezioni

| Giorno | Lezione | Esercizi |
|---|---|---|
| 1 | [La pagina, il CSS e l'albero del DOM](giorno-1.md) | `testoDi`, `contaSchede`, `titoli`, `idSchede` |
| 2 | [Il JavaScript nella pagina: script e moduli](giorno-2.md) | `risolvi`, `conta`, `etichetta`, `descrizione` |
| 3 | [Creare elementi: `textContent`, `innerHTML` e la sicurezza](giorno-3.md) | `creaElemento`, `fasiElemento`, `voceElenco`, `elencoCatalogo` |
| 4 | [Gli eventi: far rispondere la pagina](giorno-4.md) | `alterna`, `collegaCampo`, `mostraScelta`, `selezionaFase` |
| 5 | [Mini-progetto: il catalogo con la ricerca](giorno-5.md) | `corrisponde`, `filtraCatalogo`, `mostraVoci`, `avviaRicerca` |

## Le pagine di questa settimana

Nella cartella del modulo ci sono due pagine che usano le tue funzioni: man mano che
scrivi gli esercizi, si accendono.

| File | Che cos'è |
|---|---|
| [`scheda.html`](scheda.html) | la scheda di «Novembre», il componimento **inventato** di `dati/esempio.xml`: descrizione, pulsanti delle fasi, testo critico, note. Il giorno 1 la esplori dalla console; dal giorno 4 i pulsanti funzionano con le tue `selezionaFase` e `alterna` |
| [`catalogo.html`](catalogo.html) | il **catalogo degli autografi**: il riepilogo arriva con il giorno 2, le schede con il giorno 3, la «Vista compatta» con il giorno 4, la ricerca con il giorno 5 |
| [`stile.css`](stile.css) | il foglio di stile delle due pagine, commentato: lo leggi il giorno 1 |

Le pagine si aprono **con il server** (non con un doppio clic: il giorno 2 spiega
perché), a questi indirizzi:

```text
http://localhost:8000/moduli/03-la-pagina/scheda.html
http://localhost:8000/moduli/03-la-pagina/catalogo.html
```

I dati vengono da [`../../dati/catalogo.js`](../../dati/catalogo.js): i sei specimen
pubblici degli «Scartafacci» e il file didattico. Non modificarli. Per fare esperimenti
sulle pagine, copiale con un altro nome nella stessa cartella.

## Come si lavora

1. Leggi la lezione del giorno nella pagina del corso, **provando i riquadri ▶ Esegui**:
   modificali e rieseguili. Questa settimana molti riquadri mettono elementi veri nel
   palco sotto il pulsante: cliccali, scrivici dentro.
2. Accendi il server dalla cartella del corso:

   ```bash
   python3 strumenti/server.py
   ```

   (su Windows `python` o `py` al posto di `python3`). Si apre la pagina di verifica.
3. Scrivi gli esercizi in [`esercizi.js`](esercizi.js) con VS Code, al posto delle righe
   `throw new Error("tocca a te")`. Le funzioni dei giorni successivi usano quelle dei
   giorni precedenti (le schede del giorno 3 usano `descrizione` del giorno 2, la ricerca
   del giorno 5 usa le schede del giorno 3): procedi in ordine.
4. Salva, torna nella [pagina di verifica](../../verifica.html), scegli «Settimana 3 · La
   pagina web e il DOM» e il giorno, premi **Verifica**: ✓ superato, ✗ fallito (con
   «atteso» e «ottenuto»), ○ da fare. Poi ricarica `catalogo.html` o `scheda.html` e
   guarda che cosa è cambiato.
5. Ogni esercizio ha suggerimenti nascosti nella lezione: aprili solo se sei bloccato.
   Le soluzioni complete sono in [`soluzioni.js`](soluzioni.js), da guardare dopo aver
   finito o dopo 20 minuti bloccato.
6. Scrivi una riga in [`DIARIO.md`](../../DIARIO.md).

> **Se una pagina «non fa niente».** Apri la console (F12, scheda «Console»; oppure
> Ctrl+Maiusc+J, su Mac Cmd+Opzione+J). Il giorno 2 ha una tabella con i cinque errori di
> caricamento più frequenti e il loro rimedio.
