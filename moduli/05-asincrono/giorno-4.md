# Settimana 5 · Giorno 4 · Caricare il TEI, e tanti file insieme

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- caricare un file TEI e ottenere il documento, riconoscendo il file non ben formato;
- da dove il browser fa partire un indirizzo relativo, e perché nei moduli si usa `new URL(..., import.meta.url)`;
- la differenza di tempo fra caricare i file **uno dopo l'altro** e **tutti insieme**;
- caricare tutti i file di un corpus con `Promise.all`, e che cosa succede se uno manca;
- caricarli con `Promise.allSettled`, separando i file caricati da quelli falliti.

Ieri hai caricato un file alla volta, come testo. Oggi si fanno due passi verso il
visualizzatore: si carica un file TEI e lo si trasforma in documento, con il `DOMParser`
della settimana 4; e si caricano **tutti** i file del corpus, con le due funzioni che
JavaScript offre per aspettare molte promesse insieme. Alla fine avrai `caricaCorpus`,
che dato un elenco di indirizzi restituisce i documenti caricati e gli errori, senza
fermarsi al primo problema.

---

## 1. Dal file al documento TEI

Caricare un TEI vuol dire unire due cose che conosci già: `fetch` (ieri) e `DOMParser`
(settimana 4). Il riquadro carica lo specimen `AuIn2.public.xml`, controlla la risposta,
trasforma il testo in documento con `parseFromString`, e stampa l'`xml:id` della radice e
quante fasi sono dichiarate in `listWit`.

```js prova
const indirizzo = "https://raw.githubusercontent.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/main/specimen/AuIn2.public.xml";
const risposta = await fetch(indirizzo);
if (!risposta.ok) {
  throw new Error(`impossibile caricare ${indirizzo}: HTTP ${risposta.status}`);
}
const testo = await risposta.text();
const doc = new DOMParser().parseFromString(testo, "application/xml");
console.log(doc.documentElement.getAttribute("xml:id"));
console.log(doc.querySelectorAll("listWit witness").length, "fasi");
```

```text
AuIn2
5 fasi
```

Manca un controllo, e lo conosci dalla settimana 4: `DOMParser` **non lancia** se l'XML
non è ben formato. Restituisce comunque un documento, che contiene un elemento
`<parsererror>` con la descrizione del problema. Nel riquadro c'è un pezzo di TEI con lo
stesso errore di `esempio-rotto.xml`: un `<l>` chiuso da `</lg>`.

```js prova
const rotto = `<lg><l n="4">come un pensiero che non trova voce.</lg>`;
const doc = new DOMParser().parseFromString(rotto, "application/xml");
console.log(doc.querySelector("parsererror") !== null);
```

```text
true
```

Nessun errore lanciato: la prova del guasto è la presenza di `parsererror`. Quindi una
funzione che carica un TEI deve fare tre controlli, uno per ciascuna delle famiglie di
errori di ieri: l'errore di rete arriva da solo (lancia `fetch`), quello HTTP lo controlli
con `ok`, quello di contenuto con `parsererror`. È l'esercizio 1, `caricaTEI`: e siccome
i primi due controlli sono già in `caricaTesto`, ti resta solo il terzo.

> **L'`await` dimenticato, versione TEI.** Se scrivi `const doc = caricaTEI(url);` senza
> `await`, alla prima `doc.querySelector(...)` ottieni
> `TypeError: doc.querySelector is not a function`. Ormai sai perché: `doc` è una promessa.

## 2. Indirizzi relativi: rispetto a che cosa?

Nella settimana 3 hai visto come il browser completa un indirizzo relativo, con la
funzione `risolvi` e `new URL(percorso, pagina)`. Ripassiamo, perché oggi diventa
importante. `new URL(relativo, base)` costruisce l'indirizzo completo leggendo
`relativo` a partire da `base`, come fa il browser; `.href` lo dà come stringa. Il
riquadro risolve tre indirizzi a partire dalla pagina `corpus.html` del modulo.

```js prova
const pagina = "http://localhost:8000/moduli/05-asincrono/corpus.html";
console.log(new URL("../../dati/catalogo.json", pagina).href);
console.log(new URL("esercizi.js", pagina).href);
console.log(new URL("/dati/esempio.xml", pagina).href);
```

```text
http://localhost:8000/dati/catalogo.json
http://localhost:8000/moduli/05-asincrono/esercizi.js
http://localhost:8000/dati/esempio.xml
```

Un nome semplice (`esercizi.js`) sta nella stessa cartella della base; ogni `../` sale di
una cartella; un indirizzo che comincia con `/` riparte dalla radice del server.

Un dettaglio che fa perdere tempo: se la base è una **cartella**, deve finire con la
barra `/`. Senza barra, l'ultimo pezzo della base viene preso per il nome di un file, e
scartato. Nell'esempio la stessa cartella degli specimen è scritta con e senza la barra
finale.

```js prova
const conBarra = "https://esempio.org/edizione/specimen/";
const senzaBarra = "https://esempio.org/edizione/specimen";
console.log(new URL("AuIn1.public.xml", conBarra).href);
console.log(new URL("AuIn1.public.xml", senzaBarra).href);
```

```text
https://esempio.org/edizione/specimen/AuIn1.public.xml
https://esempio.org/edizione/AuIn1.public.xml
```

### La trappola dei moduli

Ora la domanda vera: quando dentro `esercizi.js` scrivi `fetch("../../dati/catalogo.json")`,
qual è la base? La risposta sorprende quasi tutti: **non** è il file `esercizi.js`, ma la
**pagina** che lo ha importato. Gli indirizzi dati a `fetch` si leggono sempre a partire
dall'indirizzo della pagina aperta nel browser.

E il tuo `esercizi.js` è importato da due pagine diverse, in due cartelle diverse: la
pagina di verifica, `verifica.html`, e venerdì `corpus.html`, nella cartella del
modulo. Lo stesso indirizzo relativo, letto dalle due pagine, porta in due posti diversi.

```js prova
const relativo = "../../dati/catalogo.json";
console.log(new URL(relativo, "http://localhost:8000/moduli/05-asincrono/corpus.html").href);
console.log(new URL(relativo, "http://localhost:8000/verifica.html").href);
```

```text
http://localhost:8000/dati/catalogo.json
http://localhost:8000/dati/catalogo.json
```

Da `corpus.html` funziona; dalla pagina di verifica lo stesso codice chiede un file che
non esiste, e riceve un 404. Un codice che funziona o no a seconda di chi lo importa è il
tipo di guasto più difficile da capire.

La soluzione è leggere l'indirizzo a partire dal **file del modulo stesso**. Dentro un
modulo, `import.meta.url` è l'indirizzo completo del file del modulo: in
`moduli/05-asincrono/esercizi.js` vale
`http://localhost:8000/moduli/05-asincrono/esercizi.js`, qualunque sia la pagina
che lo ha importato. Quindi:

```js
// dentro moduli/05-asincrono/esercizi.js
const DATI = new URL("../../dati/", import.meta.url);
const catalogo = await caricaJSON(new URL("catalogo.json", DATI));
```

Questo indirizzo è sempre `http://localhost:8000/dati/catalogo.json`, da
qualunque pagina. Lo trovi nei test del corso, che caricano i dati propri di un modulo
con `new URL("./dati/nome.xml", import.meta.url)`, e in `corpus.html`, dove la pagina
calcola la cartella dei dati a partire da sé stessa. (`import.meta` esiste solo nei
moduli: nei riquadri Esegui non c'è, per questo qui lo vedi in un blocco normale.)

Nei tuoi esercizi di oggi, invece, il problema non si pone: le funzioni **ricevono**
indirizzi completi, e `indirizziDelCorpus` riceve la base come argomento. È la scelta più
pulita: chi chiama sa dove sono i file, la funzione non lo deve indovinare.

> **Se vieni da Python.** `new URL("../../dati/", import.meta.url)` è l'equivalente di
> `Path(__file__).resolve().parent / "dati"`, che hai visto nella
> [settimana 4, giorno 1](https://luciano-longo77.github.io/corso-python-filologia/#03-file-e-dati/giorno-1): un percorso costruito a
> partire dal file del programma, e non dalla cartella da cui lo si lancia. In Python la
> cartella «di partenza» è quella del terminale; nel browser è la pagina. Il problema, e
> la soluzione, sono gli stessi.

## 3. Uno dopo l'altro, o tutti insieme?

Il corpus ha sette file. Il modo più ovvio di caricarli è un ciclo `for...of` con un
`await` dentro, come in `contaComponimenti` di martedì: carica il primo, aspetta, carica
il secondo, aspetta... Funziona, ma è lento senza motivo: mentre aspetti il primo file,
il server potrebbe già mandarti il secondo. In archivio non chiederesti sette buste una
alla volta, tornando al bancone ogni volta: compileresti sette moduli insieme.

Per vedere la differenza ci serve un caricamento finto che duri un tempo preciso: la
funzione `caricaFinto` restituisce una promessa che si mantiene dopo `ms` millisecondi con
una stringa. Il riquadro carica tre file da 100 millisecondi prima uno dopo l'altro, poi
tutti insieme con `Promise.all`, e misura il tempo arrotondato ai cento millisecondi.

```js prova
function caricaFinto(nome, ms) {
  return new Promise(risolvi => setTimeout(() => risolvi(`<TEI> di ${nome}`), ms));
}

let inizio = Date.now();
const a = await caricaFinto("AuIn1", 100);
const b = await caricaFinto("AuIn2", 100);
const c = await caricaFinto("AuIn3", 100);
console.log("uno dopo l'altro:", Math.round((Date.now() - inizio) / 100) * 100, "ms");

inizio = Date.now();
const tutti = await Promise.all([caricaFinto("AuIn1", 100), caricaFinto("AuIn2", 100), caricaFinto("AuIn3", 100)]);
console.log("tutti insieme:", Math.round((Date.now() - inizio) / 100) * 100, "ms");
console.log(tutti);
```

```text
uno dopo l'altro: 300 ms
tutti insieme: 100 ms
["<TEI> di AuIn1", "<TEI> di AuIn2", "<TEI> di AuIn3"]
```

Che cosa fa la seconda parte:

- le tre chiamate a `caricaFinto` dentro l'array partono **tutte subito**, una dopo
  l'altra, senza aspettare: ciascuna restituisce la sua promessa, e l'array contiene tre
  promesse in attesa;
- `Promise.all(array di promesse)` restituisce **una sola promessa**, che si mantiene
  quando **tutte** quelle dell'array sono mantenute; il suo valore è l'array dei
  risultati, **nello stesso ordine** delle promesse (non nell'ordine in cui sono
  arrivate);
- `await` aspetta quella promessa unica: il tempo totale è quello del caricamento più
  lungo, non la somma.

Il trucco, insomma, è questo: **prima fai partire tutto, poi aspetti tutto**.

### `Promise.all` con `map`

Con un corpus vero, l'array di promesse si costruisce con `map` (settimana 2): dall'array
dei nomi all'array delle promesse. Il riquadro definisce una funzione `async`,
`caricaDocumento`, che carica uno specimen e lo trasforma in documento; poi la applica con
`map` a tre nomi, aspetta tutto con `Promise.all`, e stampa id e titolo di ogni documento.

```js prova
const BASE = "https://raw.githubusercontent.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/main/specimen/";
async function caricaDocumento(nome) {
  const risposta = await fetch(BASE + nome);
  if (!risposta.ok) {
    throw new Error(`impossibile caricare ${nome}: HTTP ${risposta.status}`);
  }
  const testo = await risposta.text();
  return new DOMParser().parseFromString(testo, "application/xml");
}

const nomi = ["AuIn1.public.xml", "AuIn3.public.xml", "AuIn5.public.xml"];
const documenti = await Promise.all(nomi.map(nome => caricaDocumento(nome)));
for (const doc of documenti) {
  console.log(doc.documentElement.getAttribute("xml:id"), doc.querySelector("titleStmt title").textContent);
}
```

```text
AuIn1 Un triste canto, un dolce e triste canto
AuIn3 A una ballerina di tango
AuIn5 A una nuvola
```

`nomi.map(nome => caricaDocumento(nome))` è un array di tre promesse: la callback di `map`
chiama `caricaDocumento`, che essendo `async` restituisce subito una promessa. È la
forma che userai nell'esercizio 3, `caricaTutti`.

**Prova tu.** Apri la scheda Rete degli strumenti di Edge (F12) e premi di nuovo Esegui:
vedi le tre richieste a `raw.githubusercontent.com` partire insieme. Poi riscrivi il
caricamento con un ciclo `for...of` e un `await` dentro, ed esegui ancora: le barre del
tempo, nella colonna a destra, ora sono una dopo l'altra, a scala.

## 4. Se un file manca: `Promise.all` si ferma

`Promise.all` ha un carattere preciso: è «tutto o niente». Se **una** delle promesse
viene rifiutata, la promessa di `Promise.all` viene rifiutata subito, con quell'errore, e
i risultati degli altri file vanno persi (anche quelli già arrivati). Nel riquadro
`caricaFinto` rifiuta la promessa quando il nome è «AuIn9», con un errore che imita un 404.

```js prova
function caricaFinto(nome, ms) {
  return new Promise((risolvi, rifiuta) => {
    setTimeout(() => {
      if (nome === "AuIn9") {
        rifiuta(new Error(`impossibile caricare ${nome}: HTTP 404`));
      } else {
        risolvi(`<TEI> di ${nome}`);
      }
    }, ms);
  });
}

try {
  const tutti = await Promise.all([caricaFinto("AuIn1", 50), caricaFinto("AuIn9", 20), caricaFinto("AuIn3", 80)]);
  console.log(tutti);
} catch (errore) {
  console.log("Promise.all rifiutata:", errore.message);
}
```

```text
Promise.all rifiutata: impossibile caricare AuIn9: HTTP 404
```

A volte è proprio quello che vuoi: se il visualizzatore ha bisogno di **tutti** i file
per funzionare (per esempio un grafico che confronta il corpus intero), meglio fermarsi
subito con un messaggio chiaro che disegnare un grafico sbagliato. Altre volte no: se un
file del catalogo è rovinato, vuoi comunque vedere gli altri sei, con un avviso sul
settimo.

## 5. `Promise.allSettled`: ogni file con il suo esito

Per questo secondo caso c'è `Promise.allSettled` («tutte concluse»). Aspetta che **tutte**
le promesse siano concluse, mantenute o rifiutate, e non viene mai rifiutata: il suo
valore è un array di **esiti**, uno per promessa, sempre nello stesso ordine. Ogni esito
è un oggetto:

- per una promessa mantenuta: `{ status: "fulfilled", value: il valore }`;
- per una promessa rifiutata: `{ status: "rejected", reason: l'errore }`.

(`fulfilled` è «mantenuta», `rejected` «rifiutata», `reason` «motivo».) Lo stesso
caricamento di prima, con `allSettled`, stampando gli esiti:

```js prova
function caricaFinto(nome, ms) {
  return new Promise((risolvi, rifiuta) => {
    setTimeout(() => {
      if (nome === "AuIn9") {
        rifiuta(new Error(`impossibile caricare ${nome}: HTTP 404`));
      } else {
        risolvi(`<TEI> di ${nome}`);
      }
    }, ms);
  });
}

const esiti = await Promise.allSettled([caricaFinto("AuIn1", 50), caricaFinto("AuIn9", 20), caricaFinto("AuIn3", 80)]);
for (const esito of esiti) {
  console.log(esito);
}
```

```text
{ status: "fulfilled", value: "<TEI> di AuIn1" }
{ status: "rejected", reason: Error: impossibile caricare AuIn9: HTTP 404 }
{ status: "fulfilled", value: "<TEI> di AuIn3" }
```

Un esito però non dice **quale file** riguarda: lo sai solo dalla sua posizione,
perché l'esito numero `i` corrisponde al nome numero `i`. Per questo, quando si separano
i riusciti dai falliti, conviene un ciclo `for` classico con l'indice, che permette di
prendere insieme l'esito e il nome con lo stesso `i`.

```js prova
function caricaFinto(nome, ms) {
  return new Promise((risolvi, rifiuta) => {
    setTimeout(() => {
      if (nome === "AuIn9") {
        rifiuta(new Error(`impossibile caricare ${nome}: HTTP 404`));
      } else {
        risolvi(`<TEI> di ${nome}`);
      }
    }, ms);
  });
}

const nomi = ["AuIn1", "AuIn9", "AuIn3"];
const esiti = await Promise.allSettled(nomi.map(nome => caricaFinto(nome, 30)));
for (let i = 0; i < esiti.length; i++) {
  if (esiti[i].status === "fulfilled") {
    console.log(nomi[i], "caricato");
  } else {
    console.log(nomi[i], "non caricato:", esiti[i].reason.message);
  }
}
```

```text
AuIn1 caricato
AuIn9 non caricato: impossibile caricare AuIn9: HTTP 404
AuIn3 caricato
```

È lo schema dell'esercizio 4, `caricaCorpus`: invece di stampare, mette ogni file nel
suo elenco, quello dei caricati o quello degli errori.

> **Quanti file insieme?** Sette, venti, cinquanta file piccoli si possono chiedere tutti
> insieme senza pensarci: il browser li distribuisce da sé (ne scarica alcuni per volta
> dallo stesso server, e mette in fila gli altri). Con migliaia di file conviene
> raggrupparli, ma non è un problema del tuo corpus.

## 6. Nel tuo codice

Nel repository `manink-manoscritti`, la pagina web di `manink` fa girare Python nel
browser (con Pyodide) e, prima di partire, deve decidere da dove scaricare Pyodide: da
una copia accanto alla pagina, se c'è, altrimenti da Internet. Lo decide la funzione
`baseLocale`, alle
[righe 335–343 di web/index.html](https://github.com/luciano-longo77/manink-manoscritti/blob/main/web/index.html#L335-L343):

```js
async function baseLocale() {
  if (location.protocol === "file:") return CDN;   // file aperto con doppio clic: Pyodide dalla rete
  try {
    const u = new URL("pyodide/pyodide.mjs", location.href);
    const r = await fetch(u, { method: "HEAD" });
    if (r.ok) return new URL("pyodide/", location.href).href;
  } catch (e) {}
  return CDN;
}
```

Ora la sai leggere tutta:

- `async function`: restituisce una promessa (dell'indirizzo da usare).
- `location.protocol === "file:"`: se la pagina è stata aperta con un doppio clic, non
  prova nemmeno a fare `fetch` di un file locale, che fallirebbe per i motivi di ieri, e
  usa la copia su Internet (`CDN` è una costante con quell'indirizzo).
- `new URL("pyodide/pyodide.mjs", location.href)`: l'indirizzo di un file nella cartella
  `pyodide/` accanto alla pagina. `location.href` è l'indirizzo della pagina: qui è la
  base giusta, perché questo codice sta **dentro** la pagina, non in un modulo separato.
- `fetch(u, { method: "HEAD" })`: il secondo argomento di `fetch` è un oggetto di
  opzioni. `method: "HEAD"` chiede al server solo il codice di stato e le intestazioni,
  **senza il corpo**: il modo più leggero di chiedere «questo file c'è?», senza
  scaricare un file che può essere grosso.
- `if (r.ok) return ...`: se c'è, usa la copia locale.
- `catch (e) {}`: un `catch` vuoto. Martedì abbiamo detto che di solito è una cattiva
  idea; qui ha un buon motivo, perché c'è un piano B esplicito: qualunque cosa vada
  storta (rete, server), la funzione prosegue fino a `return CDN`. L'errore non serve a
  nessuno, il piano B sì.

E poco più sotto, alla
[riga 364](https://github.com/luciano-longo77/manink-manoscritti/blob/main/web/index.html#L364)
e alla [riga 375](https://github.com/luciano-longo77/manink-manoscritti/blob/main/web/index.html#L375):

```js
const leggiFile = f => f.arrayBuffer().then(dati => ({ nome: f.name, dati }));
```

```js
    const file = await Promise.all(carte.map(c => leggiFile(c.file)));
```

`leggiFile` legge un file scelto dal computer (le immagini delle carte) con
`arrayBuffer()`, che come `text()` restituisce una promessa, e con `then` trasforma il
risultato in un oggetto con il nome e i dati (le parentesi tonde intorno alle graffe
servono a dire che la funzione freccia restituisce un oggetto). La riga 375 è
esattamente lo schema del paragrafo 3: `map` costruisce un array di promesse, una per
carta, e `Promise.all` le aspetta tutte insieme. Se una carta non si legge, il caricamento
si ferma: per un'analisi che deve lavorare su tutte le carte scelte, «tutto o niente» è
la scelta giusta.

## 7. Gli esercizi di oggi

Sezione `G4` di `esercizi.js`. Gli esercizi usano quelli di ieri: `caricaTesto` deve
funzionare.

### Esercizio 1 · `caricaTEI`

Carica un file TEI con `caricaTesto`, lo trasforma in documento con `DOMParser`, e
restituisce il documento. Se il documento contiene un `parsererror`, lancia un `Error`
con il messaggio:

```text
<indirizzo>: XML non ben formato
```

per esempio `http://localhost:8000/dati/esempio-rotto.xml: XML non ben formato`.
I test usano `esempio.xml`, uno specimen, `esempio-rotto.xml` (il file della settimana 4
con il `</lg>` sbagliato) e un file mancante.

<details>
<summary>Suggerimento 1</summary>

Tre righe e un `if`: `await caricaTesto(url)`, poi `new DOMParser().parseFromString(...)`
con `"application/xml"`, poi il controllo del paragrafo 1, poi `return doc`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  const testo = await caricaTesto(url);
  const doc = new DOMParser().parseFromString(testo, "application/xml");
  if (doc.querySelector("parsererror") !== null) {
    throw new Error(`${url}: XML non ben formato`);
  }
  return doc;
```
</details>

### Esercizio 2 · `indirizziDelCorpus`

Non carica niente: dal catalogo (un array di voci, ciascuna con la proprietà `file`) e
dall'indirizzo della cartella che contiene i file, restituisce l'array degli indirizzi
completi, come stringhe. Una riga con `map` e `new URL(...)`; ricordati di `.href`, per
avere stringhe e non oggetti `URL`. I test passano una base che finisce con `/`.

<details>
<summary>Suggerimento</summary>

```js
  return catalogo.map(voce => new URL(voce.file, base).href);
```
</details>

### Esercizio 3 · `caricaTutti`

Carica insieme tutti gli indirizzi dell'array `urls` con `caricaTEI` e `Promise.all`, e
restituisce l'array dei documenti, nell'ordine degli indirizzi. Se un file non si carica,
la funzione deve fallire con l'errore di quel file: con `Promise.all` succede da solo.

<details>
<summary>Suggerimento</summary>

Il paragrafo 3, «`Promise.all` con `map`»:
`return await Promise.all(urls.map(url => caricaTEI(url)));`
</details>

### Esercizio 4 · `caricaCorpus`

Il caricamento robusto: tutti gli indirizzi insieme, con `caricaTEI` e
`Promise.allSettled`, e poi la separazione. Restituisce un oggetto con due array:

- `caricati`: un oggetto `{ url, doc }` per ogni file caricato;
- `errori`: un oggetto `{ url, messaggio }` per ogni file fallito, dove `messaggio` è il
  messaggio dell'errore (`reason.message`).

Tutti e due nell'ordine degli indirizzi. La funzione non lancia mai. Uno scheletro:

```js
export async function caricaCorpus(urls) {
  const esiti = await Promise.allSettled(___);
  const caricati = [];
  const errori = [];
  for (let i = 0; i < esiti.length; i++) {
    if (esiti[i].status === "fulfilled") {
      caricati.push(___);
    } else {
      errori.push(___);
    }
  }
  return { caricati, errori };
}
```

<details>
<summary>Suggerimento 1</summary>

L'argomento di `allSettled` è lo stesso array di promesse dell'esercizio 3. Nel ciclo,
l'indirizzo del file numero `i` è `urls[i]`, il documento è `esiti[i].value`, l'errore è
`esiti[i].reason`.
</details>

<details>
<summary>Suggerimento 2</summary>

`urls.map(url => caricaTEI(url))`, poi
`caricati.push({ url: urls[i], doc: esiti[i].value });` e
`errori.push({ url: urls[i], messaggio: esiti[i].reason.message });`
</details>

Verifica: [pagina di verifica](../../verifica.html), «Settimana 5», «giorno 4». Il test
di `caricaCorpus` carica i sette file del catalogo più un file mancante e
`esempio-rotto.xml`: deve trovare sette documenti e due errori.

## 8. Verifica e diario

1. `DOMParser` lancia un errore se l'XML non è ben formato?
2. Dentro `esercizi.js` scrivi `fetch("dati/x.xml")`. A partire da quale indirizzo il
   browser completa `dati/x.xml`?
3. Tre file da un secondo l'uno: quanto dura caricarli con un `await` per ciascuno, in
   un ciclo? E con `Promise.all`?
4. Che differenza c'è fra `Promise.all` e `Promise.allSettled` quando un file manca?

<details>
<summary>Risposte</summary>

1. No: restituisce un documento che contiene un elemento `parsererror`. Il controllo lo
   devi fare tu.
2. Dall'indirizzo della **pagina** che ha importato il modulo, non da quello di
   `esercizi.js`. Per partire dal modulo serve `new URL("dati/x.xml", import.meta.url)`.
3. Circa tre secondi in sequenza, circa uno insieme: con `Promise.all` il tempo è quello
   del file più lento.
4. `Promise.all` viene rifiutata con l'errore di quel file, e i risultati degli altri si
   perdono; `Promise.allSettled` aspetta tutti e restituisce un esito per ciascuno
   (`fulfilled` con `value`, `rejected` con `reason`), senza essere mai rifiutata.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 5 · G4».
