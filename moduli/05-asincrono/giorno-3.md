# Settimana 5 · Giorno 3 · `fetch`: chiedere un file al server

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- che cosa succede fra il browser e il server quando una pagina chiede un file: richiesta, risposta, codice di stato;
- caricare un file con `fetch` e leggerne il contenuto con `.text()` e `.json()`;
- perché un file mancante **non** fa lanciare errori a `fetch`, e come accorgertene con `risposta.ok` e `risposta.status`;
- distinguere tre famiglie di errori: di rete, HTTP, di contenuto;
- perché le pagine del corso vanno aperte con il server, e non con un doppio clic;
- osservare le richieste di una pagina nella scheda «Rete» degli strumenti di Edge.

Oggi si caricano file veri. Tutto quello che hai visto in questi due giorni (l'attesa,
le promesse, `await`, `try`/`catch`) serve adesso, perché `fetch`, la funzione del
browser che chiede un file a un server, restituisce una promessa. Alla fine scriverai
`caricaTesto` e `caricaJSON`, le due funzioni con cui da qui alla settimana 8 caricherai
tutto: il catalogo, i file TEI, i dati dei grafici.

---

## 1. Che cosa succede quando una pagina chiede un file

Quando apri `http://localhost:8000/verifica.html`, il browser fa una cosa molto
semplice: manda al server una **richiesta** («dammi il file `/verifica.html`») e
riceve una **risposta**. Il server, in questo caso, è il programma Python che hai acceso
dal terminale; per un sito pubblicato è un computer di GitHub, o di un'università. Il
linguaggio in cui browser e server si parlano si chiama **HTTP** (è la parte iniziale
`http://` degli indirizzi; `https://` è la sua versione cifrata).

Una risposta HTTP ha tre parti:

1. un **codice di stato** (*status code*), un numero di tre cifre che dice com'è andata;
2. le **intestazioni** (*headers*), informazioni sulla risposta: per esempio il tipo di
   contenuto (`Content-Type`: XML, JSON, testo, immagine);
3. il **corpo** (*body*): il contenuto vero, cioè il file.

I codici di stato che incontrerai:

| Codice | Nome | Significato |
|---|---|---|
| **200** | OK | tutto bene: il corpo contiene il file |
| **304** | Not Modified | il file non è cambiato, il browser usa la copia che ha già |
| **403** | Forbidden | il file esiste ma non hai il permesso di vederlo |
| **404** | Not Found | il file non esiste a quell'indirizzo |
| **500** | Internal Server Error | il server ha avuto un problema suo |

La regola generale: i codici che cominciano con **2** sono successi, con **4** sono errori
di chi chiede (indirizzo sbagliato, permessi), con **5** sono errori del server. Il
famoso «404» lo hai visto mille volte nelle pagine web: adesso sai che è un codice di stato.

Ogni volta che una pagina carica qualcosa (il proprio HTML, un foglio di stile, un modulo
JavaScript, un'immagine, un file XML) succede una richiesta come questa. Il server del
corso, quando non trova un file, lo scrive nel terminale: «non trovato: /dati/...».

## 2. `fetch` in tre passi

`fetch` («vai a prendere») è la funzione del browser che fa una richiesta HTTP da
JavaScript. Riceve un indirizzo e restituisce una **promessa della risposta**. Il primo
esempio carica uno degli specimen pubblici dell'edizione, `AuIn2.public.xml`, dal
repository GitHub dell'edizione (i riquadri Esegui possono caricare solo da indirizzi
completi, come questo). Poi stampa se la risposta è buona e il suo codice di stato, il
tipo di contenuto dichiarato dal server, quanti caratteri ha il testo e i primi 38
caratteri.

```js prova
const indirizzo = "https://raw.githubusercontent.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/main/specimen/AuIn2.public.xml";
const risposta = await fetch(indirizzo);
console.log(risposta.ok, risposta.status);
console.log(risposta.headers.get("Content-Type"));
const testo = await risposta.text();
console.log(testo.length);
console.log(testo.slice(0, 38));
```

```text
true 200
text/plain; charset=utf-8
17181
<?xml version="1.0" encoding="UTF-8"?>
```

I tre passi, che ripeterai sempre uguali:

1. **`const risposta = await fetch(indirizzo);`** Si aspetta la risposta. Quando la
   promessa è mantenuta sono arrivati il codice di stato e le intestazioni, non
   necessariamente tutto il corpo: un file grande può essere ancora in viaggio.
2. **Si controlla la risposta.** `risposta.ok` è `true` se il codice è fra 200 e 299, cioè
   se è un successo; `risposta.status` è il codice stesso. `risposta.headers.get(...)`
   legge un'intestazione: qui GitHub dichiara il file come testo semplice (`text/plain`)
   codificato in UTF-8, anche se è XML.
3. **`const testo = await risposta.text();`** Si legge il corpo come stringa. Anche questo
   richiede un `await`: `text()` restituisce una promessa, perché deve aspettare che tutto
   il corpo sia arrivato.

Due `await` per un file sembrano tanti, ma hanno un senso: fra il primo e il secondo puoi
decidere, guardando il codice di stato, se vale la pena leggere il corpo.

**Prova tu.** Sostituisci `AuIn2` con `AuIn5` nell'indirizzo: quanti caratteri ha
`AuIn5.public.xml`?

### Il corpo si legge una volta sola

Il corpo di una risposta è un flusso che si consuma leggendolo: una volta letto con
`text()`, non lo si può rileggere. Se ci provi, il browser protesta. Il riquadro legge il
corpo due volte.

```js prova errore
const indirizzo = "https://raw.githubusercontent.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/main/specimen/AuIn2.public.xml";
const risposta = await fetch(indirizzo);
const testo = await risposta.text();
const ancora = await risposta.text();
```

```text
✗ TypeError: Failed to execute 'text' on 'Response': body stream already read
```

«Impossibile eseguire `text` sulla risposta: il flusso del corpo è già stato letto.» (Così
lo scrive Edge; nel terminale, con Node, le parole sono diverse ma il senso è lo stesso.)
La soluzione è ovvia: leggi una volta, metti il testo in una variabile, e usa quella.

## 3. Un file mancante non è un errore (per `fetch`)

Questo è il punto più importante di oggi, e la causa di molte pagine che «non funzionano
senza dire niente». Proviamo a chiedere uno specimen che non esiste, `AuIn9.public.xml`, e
stampiamo `ok`, lo stato e il corpo della risposta.

```js prova
const indirizzo = "https://raw.githubusercontent.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/main/specimen/AuIn9.public.xml";
const risposta = await fetch(indirizzo);
console.log(risposta.ok, risposta.status);
console.log(await risposta.text());
```

```text
false 404
404: Not Found
```

Nessun errore: `fetch` ha mantenuto la sua promessa. Dal suo punto di vista è andato tutto
bene: ha chiesto, e il server ha **risposto**. Che la risposta sia «non c'è» non è affar
suo. Il corpo, poi, non è vuoto: contiene una pagina d'errore del server (qui, la scritta
«404: Not Found»; il server del corso manda una pagina HTML). Se il tuo codice non
controlla `ok`, prende quella pagina d'errore per il file, la passa a `DOMParser`, e
l'errore salta fuori tre funzioni più in là, con un messaggio che non c'entra niente.

Quindi la regola: **dopo ogni `fetch`, controlla `risposta.ok`, e se è `false` lancia tu
un errore che dica che cosa è successo**. Il riquadro chiede due file, uno che esiste e
uno no; per ciascuno, se la risposta non è buona lancia un `Error` con il nome del file e
il codice di stato, altrimenti legge il testo e ne stampa la lunghezza. Un `try`/`catch`
intorno raccoglie l'errore e lo stampa, e il ciclo passa al file successivo.

```js prova
const BASE = "https://raw.githubusercontent.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/main/specimen/";
for (const nome of ["AuIn9.public.xml", "AuIn2.public.xml"]) {
  try {
    const risposta = await fetch(BASE + nome);
    if (!risposta.ok) {
      throw new Error(`impossibile caricare ${nome}: HTTP ${risposta.status}`);
    }
    const testo = await risposta.text();
    console.log(nome, "caricato:", testo.length, "caratteri");
  } catch (errore) {
    console.log("Errore:", errore.message);
  }
}
```

```text
Errore: impossibile caricare AuIn9.public.xml: HTTP 404
AuIn2.public.xml caricato: 17181 caratteri
```

È esattamente lo schema dell'esercizio 1, `caricaTesto`, che lo racchiude in una funzione
da usare ovunque.

## 4. Quando `fetch` lancia davvero: gli errori di rete

`fetch` rifiuta la sua promessa (e quindi `await fetch(...)` lancia) solo quando **non
arriva nessuna risposta**: la connessione a Internet manca, l'indirizzo punta a un
server che non esiste o è spento, oppure il browser stesso blocca la richiesta per
motivi di sicurezza (paragrafo 6). Proviamo con un indirizzo che non può esistere: il
dominio `.invalid` è riservato proprio per gli esempi, e nessun server lo usa.

```js prova
try {
  await fetch("https://archivio.invalid/AuIn2.public.xml");
  console.log("è arrivata una risposta");
} catch (errore) {
  console.log("fetch ha lanciato un", errore.name);
}
```

```text
fetch ha lanciato un TypeError
```

`errore.name` è il tipo dell'errore. In Edge il messaggio completo è
`TypeError: Failed to fetch` («impossibile andare a prendere»), ed è volutamente vago: per
sicurezza, il browser non dice a JavaScript **perché** la richiesta è fallita (server
inesistente, rete assente, richiesta bloccata). Il motivo preciso lo trovi nella console,
in una riga rossa scritta dal browser stesso, per esempio
`net::ERR_NAME_NOT_RESOLVED` («nome non risolto»: il dominio non esiste) o
`net::ERR_INTERNET_DISCONNECTED`.

## 5. Tre famiglie di errori

Mettiamo in ordine. Quando carichi un file, le cose possono andare storte in tre modi
diversi, che si riconoscono in punti diversi del codice:

| Famiglia | Esempi | Come si manifesta |
|---|---|---|
| **errore di rete** | niente connessione, server spento, indirizzo inesistente, richiesta bloccata | `await fetch(...)` **lancia** un `TypeError` |
| **errore HTTP** | file mancante (404), permesso negato (403), errore del server (500) | `fetch` **non** lancia: `risposta.ok` è `false`, `risposta.status` dice il codice |
| **errore di contenuto** | il file c'è ma non è JSON valido, o non è XML ben formato | `JSON.parse` / `.json()` lanciano un `SyntaxError`; `DOMParser` **non** lancia, ma produce un `parsererror` (settimana 4) |

Distinguerle serve a dire a chi usa la pagina la cosa giusta: «controlla la connessione»,
«il file non esiste a questo indirizzo», «il file è rovinato». L'esercizio 3, `diagnosi`,
fa proprio questo per le prime due famiglie; la terza, per il TEI, la affronti domani.

## 6. JSON: `.json()`

Per i file JSON la risposta ha un secondo metodo, `json()`, che legge il corpo e lo
trasforma subito in valori JavaScript: fa insieme `text()` e `JSON.parse(...)`, che
conosci dalla settimana 2. Un JSON vero, nei tuoi repository, è il file `.zenodo.json` di
`castello-dell-anima-edizione`: i metadati che Zenodo usa per pubblicare la release. Il
riquadro lo carica e ne stampa la versione, la licenza, il primo autore e le parole
chiave.

```js prova
const indirizzo = "https://raw.githubusercontent.com/luciano-longo77/castello-dell-anima-edizione/main/.zenodo.json";
const risposta = await fetch(indirizzo);
const dati = await risposta.json();
console.log(dati.version, dati.license);
console.log(dati.creators[0].name);
console.log(dati.keywords.length, "parole chiave; la prima:", dati.keywords[0]);
```

```text
MC-1 cc-by-4.0
Longo, Luciano
10 parole chiave; la prima: Castello dell'anima
```

(Se nel frattempo hai pubblicato una nuova versione, i valori possono essere diversi.)
`dati` è un oggetto normale, come quelli della settimana 2: si naviga con il punto e con
gli indici.

Se il contenuto non è JSON, `json()` lancia un `SyntaxError`, proprio come `JSON.parse`.
Il riquadro chiede ancora lo specimen XML e prova a leggerlo come JSON.

```js prova
const indirizzo = "https://raw.githubusercontent.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/main/specimen/AuIn2.public.xml";
const risposta = await fetch(indirizzo);
try {
  await risposta.json();
} catch (errore) {
  console.log(errore.name);
  console.log(errore.message);
}
```

```text
SyntaxError
Unexpected token '<', "<?xml vers"... is not valid JSON
```

«Carattere inatteso `<`: quello che comincia con `<?xml vers...` non è JSON valido.» Un
JSON comincia con `[` o `{`; il primo carattere del file è il `<` della dichiarazione XML.
Quando vedi questo messaggio con un `<` all'inizio, di solito hai caricato il file
sbagliato, oppure, molto spesso, **la pagina d'errore HTML di un 404** al posto del file
che volevi: un altro motivo per controllare `ok` prima di leggere il corpo.

> **Se vieni da Python.** `await risposta.text()` corrisponde a `Path(...).read_text()`
> (vedi [settimana 4, giorno 2](https://luciano-longo77.github.io/corso-python-filologia/#03-file-e-dati/giorno-2)), e
> `await risposta.json()` a `json.loads(Path(...).read_text())`
> ([settimana 4, giorno 4](https://luciano-longo77.github.io/corso-python-filologia/#03-file-e-dati/giorno-4)). Due differenze:
> in JavaScript serve `await`, e il file mancante in Python lancia subito
> `FileNotFoundError`, mentre con `fetch` sei tu a dover controllare `ok`.

## 7. Perché serve il server

Dalla settimana 3 accendi il server del corso per aprire le pagine. Adesso puoi capire
fino in fondo perché.

Una pagina aperta con un doppio clic ha un indirizzo che comincia con `file://`, per
esempio `file:///C:/Users/.../corpus.html`. Immagina che da una pagina così si potesse
fare `fetch` di qualunque file del computer: una pagina scaricata da Internet, aperta per
curiosità, potrebbe leggere i tuoi documenti e spedirli altrove con un'altra `fetch`. Per
questo i browser trattano le pagine `file://` con il massimo sospetto: non le lasciano
caricare né altri file del disco con `fetch`, né moduli JavaScript con `import`.

Il principio generale si chiama **politica della stessa origine**. L'**origine** di una
pagina è la combinazione di protocollo, nome del server e porta: `http://localhost:8000`
è un'origine, `https://raw.githubusercontent.com` un'altra. Una pagina può leggere
liberamente i file della **sua** origine; per leggere quelli di un'altra origine serve che
**quel** server lo permetta esplicitamente, con un'intestazione della risposta
(`Access-Control-Allow-Origin`). Questo meccanismo si chiama **CORS** (*Cross-Origin
Resource Sharing*, «condivisione fra origini diverse»). GitHub, per i file grezzi dei
repository pubblici, lo permette a tutti: per questo i riquadri Esegui di questa lezione
possono caricare gli specimen. Molti altri siti no. Le pagine `file://`, infine, non
hanno un'origine vera, e i browser negano loro quasi tutto.

Il server locale risolve il problema in modo semplice: la pagina, i moduli e i dati
arrivano tutti da `http://localhost:8000`, la stessa origine, e il browser li tratta come
un sito qualsiasi.

**Prova tu.** Nella cartella del modulo c'è `corpus.html`, la pagina che finirai venerdì.
Aprila con un doppio clic dalla cartella (non dal server): compare un avviso giallo.
Premi F12 e guarda la scheda «Console»: trovi una riga rossa che comincia con
`Access to script at 'file:///...' from origin 'null' has been blocked by CORS policy`,
«l'accesso allo script... dall'origine "null" è stato bloccato dalla politica CORS». Ora
sai leggerla: la pagina non ha un'origine (`null`), e il browser le ha negato
`esercizi.js`.

### La scheda «Rete» di Edge

Gli strumenti per sviluppatori di Edge (F12) hanno una scheda **Rete** (in inglese
*Network*) che mostra ogni richiesta della pagina: indirizzo, codice di stato, tipo,
dimensione, tempo. Aprila, poi ricarica la pagina di verifica: vedrai passare
`verifica.html`, i moduli JavaScript, e, quando premi «Verifica» sul giorno 3, i file dei
dati. Le richieste fallite sono in rosso, con il loro 404. Quando una pagina non carica
qualcosa, è il primo posto dove guardare. Nella stessa scheda c'è un menu (di solito
indica «Nessuna limitazione», *No throttling*) che rallenta apposta la rete, per esempio
a «3G lenta»: utile per vedere che cosa vede chi ha una connessione cattiva. Lo userai
venerdì.

## 8. Nel tuo codice

Nel repository `castello-dell-anima-edizione`, la pagina `site/docs.html` della
piattaforma mostra i documenti Markdown del repository: carica il file scelto e lo
trasforma in HTML. La funzione che carica è alle
[righe 62–71 di site/docs.html](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/site/docs.html#L62-L71);
qui la riscrivo andando a capo, e accorcio il messaggio finale:

```js
function load() {
  const f = currentF(); markActive(f);
  const doc = document.getElementById("doc"), crumb = document.getElementById("crumb");
  crumb.textContent = f;
  doc.textContent = "Caricamento…";
  fetch("../" + f)
    .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
    .then(t => {
      doc.innerHTML = Platform.mdToHtml(t, f);
      if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
    })
    .catch(e => { doc.innerHTML = '<p class="err">Impossibile caricare <code>' + f + '</code> (' + e.message + '). La piattaforma va servita via HTTP (GitHub Pages), non aperta da file://.</p>'; });
}
```

Molte cose qui sono fatte bene, e ora sai riconoscerle:

- `doc.textContent = "Caricamento…"`: prima di chiedere il file, la pagina mostra che sta
  caricando. È uno **stato di caricamento**, l'argomento di venerdì.
- `fetch("../" + f)`: un indirizzo **relativo**, che il browser completa a partire
  dall'indirizzo della pagina (domani vediamo come).
- `if (!r.ok) throw new Error("HTTP " + r.status)`: il controllo di `ok` del paragrafo 3,
  con un vero `Error` che porta il codice di stato. Confronta con il `throw 0` di ieri.
- `.catch(e => ...)` riceve l'errore e ne mostra il messaggio (`e.message`).

Due osservazioni critiche:

1. Il messaggio d'errore aggiunge sempre «La piattaforma va servita via HTTP, non aperta
   da file://». Per un errore di rete aperto da `file://` è il consiglio giusto; per un
   404 (un documento rinominato) è fuorviante: chi legge «HTTP 404... va servita via
   HTTP» non capisce. Con quello che sai da oggi si possono separare i casi:
   `e.message` comincia con «HTTP» per gli errori HTTP; per gli altri si può controllare
   `location.protocol === "file:"` e dare il consiglio solo allora.
2. `innerHTML` con dentro `f` ed `e.message`: nella settimana 3 hai visto che inserire
   testo in `innerHTML` è rischioso, perché se contiene markup il browser lo interpreta.
   Qui il rischio è basso, perché `currentF()` (righe 53–56) accetta come `f` solo i nomi
   presenti nel menu laterale, e il Markdown viene dal tuo stesso repository. Ma è una
   protezione che dipende da un'altra funzione: se un giorno `currentF` cambiasse, il
   parametro `?f=` dell'indirizzo finirebbe dritto nell'HTML. Per il messaggio d'errore,
   costruire il paragrafo con `createElement` e `textContent` toglie il problema alla
   radice.

## 9. Gli esercizi di oggi

Sezione `G3` di `esercizi.js`. I test caricano i file della cartella `dati/`
attraverso il server, quindi la pagina di verifica deve essere aperta con il server
acceso (come sempre).

### Esercizio 1 · `caricaTesto`

La funzione base di tutta la settimana: riceve un indirizzo, lo carica con `fetch`, e
restituisce il contenuto come stringa. Se la risposta non è buona, lancia un `Error` con
questo messaggio esatto nella forma (l'indirizzo e il codice di stato sono quelli veri):

```text
impossibile caricare http://localhost:8000/dati/non-esiste.xml: HTTP 404
```

Gli errori di rete non li devi intercettare: se `fetch` lancia, l'errore passa da solo a
chi ha chiamato `caricaTesto`. I test provano anche a passarle un oggetto `URL` invece
di una stringa: `fetch` accetta entrambi, e dentro un template literal un `URL` diventa
il suo indirizzo, quindi non devi fare niente di speciale.

<details>
<summary>Suggerimento 1</summary>

Tre passi del paragrafo 2: `await fetch(url)`, controllo di `risposta.ok` (con il
`throw` del paragrafo 3), `await risposta.text()`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  const risposta = await fetch(url);
  if (!risposta.ok) {
    throw new Error(`impossibile caricare ${url}: HTTP ${risposta.status}`);
  }
  return await risposta.text();
```
</details>

### Esercizio 2 · `caricaJSON`

Come `caricaTesto`, ma restituisce i dati del JSON. I test caricano `catalogo.json`,
che contiene gli stessi dati di `catalogo.js` (le sette voci del catalogo). Il modo più
breve è **riusare** `caricaTesto`, che fa già il controllo di `ok`, e trasformare il
testo con `JSON.parse`. Se il file non è JSON valido, non intercettare l'errore: i test
vogliono che il `SyntaxError` arrivi a chi chiama.

<details>
<summary>Suggerimento</summary>

```js
  const testo = await caricaTesto(url);
  return JSON.parse(testo);
```

(Funzionerebbe anche ripetere i tre passi con `risposta.json()` al posto di
`risposta.text()`; riusare `caricaTesto` evita di scrivere due volte il controllo.)
</details>

### Esercizio 3 · `diagnosi`

Una funzione che **non lancia mai**, e dice com'è andato il caricamento: restituisce
sempre un oggetto con tre proprietà, `esito`, `status` e `testo`, secondo la tabella del
commento in `esercizi.js`:

- caricato: `{ esito: "caricato", status: 200, testo: "...il contenuto..." }`;
- errore HTTP: `{ esito: "errore-http", status: 404, testo: null }`;
- errore di rete: `{ esito: "errore-rete", status: null, testo: null }`.

Per l'errore di rete i test usano l'indirizzo `http://localhost:1/esempio.xml`: la
porta 1 del tuo computer, dove nessun server risponde (e che i browser, per prudenza, non
contattano nemmeno), quindi `fetch` lancia un `TypeError`. Qui non puoi usare
`caricaTesto`, perché devi sapere **dove** si è fermato il caricamento: metti nel `try`
solo la riga del `fetch`.

```js
export async function diagnosi(url) {
  let risposta;
  try {
    risposta = await fetch(url);
  } catch (errore) {
    return ___;
  }
  if (!risposta.ok) {
    return ___;
  }
  return ___;
}
```

<details>
<summary>Suggerimento 1</summary>

`risposta` è dichiarata con `let` **fuori** dal `try`, così si può usare anche dopo: una
variabile dichiarata con `const` dentro il `try` esisterebbe solo lì dentro.
</details>

<details>
<summary>Suggerimento 2</summary>

I tre `return`:
`{ esito: "errore-rete", status: null, testo: null }`,
`{ esito: "errore-http", status: risposta.status, testo: null }`,
`{ esito: "caricato", status: risposta.status, testo: await risposta.text() }`.
</details>

Verifica: [pagina di verifica](../../verifica.html), «Settimana 5», «giorno 3». Con la
scheda Rete aperta vedrai passare le richieste dei test, compresi i 404 voluti.

## 10. Verifica e diario

1. Chiedi con `fetch` un file che non esiste. `await fetch(...)` lancia un errore?
2. Che cosa vuol dire `risposta.ok === true`?
3. Hai un `SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON` mentre
   carichi un file JSON. Che cosa è probabilmente successo?
4. Perché una pagina aperta con un doppio clic non può caricare `esercizi.js`?

<details>
<summary>Risposte</summary>

1. No: il server ha risposto (con 404), quindi la promessa di `fetch` è mantenuta. Te ne
   accorgi da `risposta.ok`, che è `false`, e da `risposta.status`, che è 404.
2. Che il codice di stato è un successo, fra 200 e 299.
3. Al posto del JSON è arrivata una pagina HTML (che comincia con `<!DOCTYPE html>`):
   quasi sempre la pagina d'errore di un 404, perché l'indirizzo è sbagliato e il codice
   non ha controllato `ok` prima di leggere il corpo.
4. Perché ha un indirizzo `file://` e nessuna origine: per sicurezza i browser non
   lasciano a una pagina così caricare altri file del disco. Con il server, pagina e
   file hanno la stessa origine (`http://localhost:8000`).
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 5 · G3».
