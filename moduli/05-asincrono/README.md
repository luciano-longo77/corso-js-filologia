# Settimana 5 · Caricare i file: fetch e async

Fino a questa settimana i dati arrivavano ai tuoi esercizi già pronti: il catalogo era un
modulo JavaScript, i documenti TEI li caricavano i test. Da qui in avanti i file li vai a
prendere tu, dal server, come farà il tuo visualizzatore. Prendere un file richiede tempo
e può fallire, e questo cambia il modo di scrivere il codice: la settimana parte
dall'idea di attesa (con un archivio finto, in cui si chiedono i fascicoli delle buste
Bertolucci), passa per le promesse e `async`/`await`, arriva a `fetch` e ai tre modi in
cui un caricamento può andare storto, e chiude con una pagina che carica tutto il corpus
e lo confronta con il catalogo.

**Alla fine della settimana saprai:**
- perché il codice nel browser non si ferma ad aspettare, e prevedere l'ordine in cui
  vengono eseguite le callback (`setTimeout`, la coda);
- usare le promesse con `then`/`catch` e, soprattutto, con `async`/`await`;
  trasformare una funzione a callback in una funzione che restituisce una promessa;
- intercettare gli errori con `try`/`catch`/`finally`, e riconoscere l'`await` dimenticato;
- caricare file di testo, JSON e TEI con `fetch`, controllando `response.ok` e `status`;
- distinguere gli errori di rete, gli errori HTTP (404) e gli errori di contenuto
  (JSON non valido, XML non ben formato);
- spiegare perché le pagine del corso vanno aperte con il server, e che cosa sono
  l'origine e CORS;
- costruire gli indirizzi con `new URL(..., import.meta.url)`;
- caricare molti file insieme con `Promise.all` e `Promise.allSettled`;
- mostrare in una pagina lo stato di un caricamento, anche per i lettori di schermo;
- leggere il codice asincrono dei tuoi repository: il `FileReader` del visualizzatore
  dell'indice, le pagine della piattaforma del *Castello*, il pulsante «Analizza» di
  `manink`.

## Le lezioni

| Giorno | Lezione | Esercizi |
|---|---|---|
| 1 | [Il codice che aspetta: `setTimeout` e le callback](giorno-1.md) | `ordineDelleStampe`, `riproduciFasi`, `richiediDue` |
| 2 | [Le promesse, `async` e `await`](giorno-2.md) | `aspetta`, `chiediFascicolo`, `chiediDue`, `contaComponimenti` |
| 3 | [`fetch`: chiedere un file al server](giorno-3.md) | `caricaTesto`, `caricaJSON`, `diagnosi` |
| 4 | [Caricare il TEI, e tanti file insieme](giorno-4.md) | `caricaTEI`, `indirizziDelCorpus`, `caricaTutti`, `caricaCorpus` |
| 5 | [Mini-progetto: la pagina del corpus](giorno-5.md) | `riassumiTEI`, `caricaConStato`, `schedeDelCorpus`; la pagina `corpus.html` |

## I file del modulo

| File | Che cos'è |
|---|---|
| [`esercizi.js`](esercizi.js) | i tuoi esercizi: in cima, già pronti, l'archivio finto (`ARCHIVIO` e `richiediFascicolo`) dei giorni 1 e 2 |
| [`soluzioni.js`](soluzioni.js) | le soluzioni di riferimento |
| [`test_esercizi.js`](test_esercizi.js) | i test che usa la pagina di verifica: non modificarli |
| [`corpus.html`](corpus.html) | la pagina del giorno 5: carica `catalogo.json` e i file TEI con le tue funzioni e li confronta con il catalogo. Si apre con il server; con `?soluzioni` in fondo all'indirizzo usa le soluzioni |

I file caricati dagli esercizi sono quelli condivisi del corso, in
[`../../dati/`](../../dati/): `catalogo.json`, gli specimen `AuIn*.public.xml`,
`esempio.xml` ed `esempio-rotto.xml`. I test chiedono apposta anche un file che non
esiste, per provare il 404.

## Come si lavora

1. Leggi la lezione del giorno nella pagina del corso, **provando i riquadri** con il
   pulsante Esegui. Molti riquadri di questa settimana caricano file veri dal repository
   GitHub dell'edizione: serve la connessione a Internet.
2. Scrivi gli esercizi in `moduli/05-asincrono/esercizi.js` con VS Code, al
   posto delle righe `throw new Error("tocca a te");`. Le funzioni dei giorni successivi
   usano quelle dei giorni precedenti (per esempio `caricaTEI` usa `caricaTesto`):
   procedi in ordine.
3. Accendi il server dalla cartella del corso:

   ```bash
   python3 strumenti/server.py
   ```

   (su Windows `python` o `py` al posto di `python3`). Si apre la
   [pagina di verifica](../../verifica.html): scegli «Settimana 5», il giorno, e premi
   **Verifica**. Questa settimana i test caricano davvero dei file e aspettano delle
   callback: la verifica dura un secondo o due invece che un istante.
4. Ogni esercizio ha suggerimenti nascosti nella lezione: aprili solo se sei bloccato.
   Le soluzioni complete sono in `soluzioni.js`, da guardare dopo aver finito o dopo 20
   minuti bloccato.
5. Il giorno 5, a esercizi finiti, apri
   `http://localhost:8000/moduli/05-asincrono/corpus.html` e prova la pagina.
6. Scrivi una riga in [DIARIO.md](../../DIARIO.md).

> **Uno strumento nuovo.** Questa settimana usa spesso la scheda **Rete** degli strumenti
> di Edge (F12): mostra ogni file che la pagina chiede, con il suo codice di stato. È il
> primo posto dove guardare quando un caricamento non funziona.
