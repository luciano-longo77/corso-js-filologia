# Settimana 5 · Giorno 2 · Le promesse, `async` e `await`

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- che cos'è una **promessa** (`Promise`) e in quali tre stati può trovarsi;
- trasformare una funzione con callback in una funzione che restituisce una promessa;
- usare `then` e `catch`, e capire perché una catena di `then` resta dritta;
- scrivere funzioni `async` e aspettare con `await`, e che cosa restituisce davvero una funzione `async`;
- intercettare gli errori con `try`, `catch` e `finally`;
- riconoscere gli errori tipici: l'`await` dimenticato, l'`await` fuori posto, l'errore che nessuno raccoglie.

Ieri hai visto il problema: il risultato di un'attesa non si può restituire con
`return`, e le richieste in fila diventano una piramide di callback. Oggi vediamo la
soluzione che JavaScript usa da una decina d'anni e che troverai in tutto il codice
moderno, compreso `fetch` di domani. La soluzione ha due parti: un oggetto, la
**promessa**, e due parole chiave, `async` e `await`, che permettono di scrivere il
codice asincrono quasi come se fosse sincrono.

---

## 1. La ricevuta: che cos'è una promessa

Torniamo in archivio. Quando consegni il modulo di richiesta, l'archivista non ti dà il
fascicolo, ma ti dà subito una **ricevuta** con un numero. La ricevuta non è il
fascicolo: è un oggetto che tieni in mano e che rappresenta il fascicolo **che arriverà**.
Puoi metterla in tasca, puoi darla a un collega perché ritiri lui, puoi scriverci sopra
«quando arriva, portalo al tavolo 12».

Una **promessa** (in inglese *promise*, in JavaScript l'oggetto `Promise`) è questa
ricevuta. Una funzione asincrona, invece di chiedere una callback, restituisce **subito**
una promessa; il risultato vero arriverà dopo, dentro la promessa. È proprio quello che
ieri mancava: una funzione che restituisce qualcosa con `return`, adesso, anche se il
contenuto arriva più tardi.

Una promessa è sempre in uno di tre stati:

| Stato | In inglese | Che cosa vuol dire |
|---|---|---|
| **in attesa** | *pending* | il risultato non è ancora arrivato |
| **mantenuta** | *fulfilled* | il risultato è arrivato: la promessa contiene un **valore** |
| **rifiutata** | *rejected* | qualcosa è andato storto: la promessa contiene un **errore** |

Una promessa parte «in attesa» e passa una volta sola a «mantenuta» o «rifiutata»; da lì
non cambia più. Di una promessa mantenuta o rifiutata si dice anche che è **conclusa**
(*settled*).

## 2. Costruire una promessa

Quasi sempre le promesse le **ricevi** già fatte: `fetch`, che userai domani, restituisce
una promessa. Ma per capire come funzionano conviene costruirne una. Si scrive
`new Promise(...)` e le si consegna una funzione, che il costruttore chiama subito
passandole due strumenti: una funzione per **mantenere** la promessa (la chiamiamo
`risolvi`) e una per **rifiutarla** (`rifiuta`). Il nome dei due parametri lo scegli tu;
in inglese si usano `resolve` e `reject`.

Nel primo esempio la promessa viene mantenuta dopo 100 millisecondi con il valore «Tb0»:
la callback di `setTimeout` chiama `risolvi("Tb0")`. Subito dopo stampiamo la promessa.

```js prova
const promessa = new Promise(risolvi => {
  setTimeout(() => risolvi("Tb0"), 100);
});
console.log(promessa);
```

```text
Promise { … }
```

La stampa mostra solo che è una promessa: il valore non c'è ancora. (Nella console di
Edge vedresti `Promise {<pending>}`, cioè «in attesa».) Per avere il valore bisogna dire
alla promessa che cosa fare quando sarà mantenuta: ci sono due modi, `then` e `await`.

## 3. `then` e `catch`

Il primo modo è il metodo `then` («poi»): gli consegni una callback, e la promessa la
chiamerà con il valore quando sarà mantenuta. È la ricevuta con scritto sopra «quando
arriva, fai questo».

```js prova
const promessa = new Promise(risolvi => {
  setTimeout(() => risolvi("Tb0"), 100);
});
promessa.then(sigla => console.log("La promessa è mantenuta:", sigla));
console.log("Ho la ricevuta, intanto vado avanti");
```

```text
Ho la ricevuta, intanto vado avanti
La promessa è mantenuta: Tb0
```

Le callback non sono sparite: ci sono ancora, ma adesso si consegnano **alla promessa**,
non alla funzione che fa il lavoro. Il vantaggio si vede subito con gli errori e con le
richieste in fila.

### Dalla callback alla promessa

Ieri l'archivista `richiediFascicolo` usava una callback «prima l'errore». Il modo per
trasformare una funzione di questo tipo in una che restituisce una promessa è sempre lo
stesso, e conviene vederlo una volta con calma. Nel prossimo esempio c'è un archivista
più piccolo, `cercaSigla`, che dato l'id di una fase (`txt-1`) trova la sigla (`Tb0`)
dopo 20 millisecondi, con una callback «prima l'errore». Poi la funzione `sigla` lo
**avvolge**: costruisce una promessa, chiama `cercaSigla`, e nella callback, se c'è un
errore, rifiuta la promessa con quell'errore, altrimenti la mantiene con il risultato.

```js prova
const SIGLE = { "txt-c": "Tc", "txt-1": "Tb0", "txt-2": "Tb1", "txt-3": "T1" };
function cercaSigla(id, callback) {
  setTimeout(() => {
    if (SIGLE[id] === undefined) {
      callback(new Error(`fase sconosciuta: ${id}`), null);
    } else {
      callback(null, SIGLE[id]);
    }
  }, 20);
}

function sigla(id) {
  return new Promise((risolvi, rifiuta) => {
    cercaSigla(id, (errore, risultato) => {
      if (errore) {
        rifiuta(errore);
      } else {
        risolvi(risultato);
      }
    });
  });
}

sigla("txt-1")
  .then(s => console.log("txt-1 è", s))
  .catch(errore => console.log("Errore:", errore.message));
sigla("txt-9")
  .then(s => console.log("txt-9 è", s))
  .catch(errore => console.log("Errore:", errore.message));
```

```text
txt-1 è Tb0
Errore: fase sconosciuta: txt-9
```

Il metodo `catch` («cattura») è il gemello di `then`: la sua callback viene chiamata se
la promessa è **rifiutata**, e riceve l'errore. Per `txt-9` la callback di `then` viene
saltata e parte quella di `catch`. È lo stesso schema che ti servirà nell'esercizio 2, per
avvolgere `richiediFascicolo`.

### Le catene restano dritte

Il punto decisivo: `then` restituisce a sua volta **una nuova promessa**, che si mantiene
con quello che la callback restituisce. Se la callback restituisce un'altra promessa, la
catena aspetta anche quella. Così le richieste in fila si scrivono una sotto l'altra,
invece che una dentro l'altra. Per abbreviare, da qui in avanti `sigla` costruisce la
promessa direttamente con `setTimeout`, senza passare da `cercaSigla`: il comportamento è
lo stesso.

```js prova
const SIGLE = { "txt-c": "Tc", "txt-1": "Tb0", "txt-2": "Tb1", "txt-3": "T1" };
function sigla(id) {
  return new Promise((risolvi, rifiuta) => {
    setTimeout(() => {
      if (SIGLE[id] === undefined) {
        rifiuta(new Error(`fase sconosciuta: ${id}`));
      } else {
        risolvi(SIGLE[id]);
      }
    }, 20);
  });
}

sigla("txt-1")
  .then(prima => {
    console.log("prima:", prima);
    return sigla("txt-2");
  })
  .then(seconda => {
    console.log("seconda:", seconda);
    return sigla("txt-3");
  })
  .then(terza => console.log("terza:", terza))
  .catch(errore => console.log("Errore:", errore.message));
```

```text
prima: Tb0
seconda: Tb1
terza: T1
```

Confronta con la piramide di ieri: tre richieste in fila, nessun annidamento, e **un
solo** `catch` in fondo, che raccoglie l'errore di qualunque passaggio. Se una richiesta
fallisce, i `then` successivi vengono saltati e si arriva direttamente al `catch`.

**Prova tu.** Cambia `"txt-2"` in `"txt-7"`. Che cosa viene stampato? Quali righe
spariscono, e perché?

> **Attenzione al `return`.** Dentro un `then` con le graffe, se dimentichi il `return`
> la callback restituisce `undefined`, e il `then` successivo riceve `undefined` invece
> della sigla, senza nessun errore. È lo sbaglio più frequente con le catene di `then`.

## 4. `async` e `await`: il codice torna dritto

Le catene di `then` sono già molto meglio della piramide, ma restano un po' innaturali:
ogni passaggio è una callback. Nel 2017 JavaScript ha aggiunto due parole chiave che
permettono di scrivere lo stesso lavoro come codice normale, riga dopo riga.

- **`await`** («attendi») si mette davanti a una promessa: **sospende la funzione** in cui
  si trova finché la promessa non è conclusa, e poi vale il risultato. Se la promessa è
  mantenuta, `await promessa` è il suo valore; se è rifiutata, `await` **lancia** l'errore,
  come un `throw`.
- **`async`** si mette davanti a `function`, e dichiara una funzione asincrona: solo dentro
  una funzione `async` si può usare `await`.

Ecco le prime due richieste della catena di prima, dentro una funzione `async` chiamata
`dueSigle`: chiede la sigla di `txt-1`, aspetta, chiede quella di `txt-2`, aspetta, e
restituisce le due sigle in un array.

```js prova
const SIGLE = { "txt-c": "Tc", "txt-1": "Tb0", "txt-2": "Tb1", "txt-3": "T1" };
function sigla(id) {
  return new Promise((risolvi, rifiuta) => {
    setTimeout(() => {
      if (SIGLE[id] === undefined) {
        rifiuta(new Error(`fase sconosciuta: ${id}`));
      } else {
        risolvi(SIGLE[id]);
      }
    }, 20);
  });
}

async function dueSigle() {
  const prima = await sigla("txt-1");
  const seconda = await sigla("txt-2");
  return [prima, seconda];
}
const risultato = await dueSigle();
console.log(risultato);
```

```text
["Tb0", "Tb1"]
```

Si legge come codice sincrono: «la prima sigla è quello che arriva da `sigla("txt-1")`, la
seconda è quello che arriva da `sigla("txt-2")`, restituisci le due». Niente callback,
niente annidamento.

Una cosa va capita bene: `await` **non blocca il browser**. Sospende soltanto la
funzione `dueSigle`, che viene messa da parte e ripresa quando la promessa è conclusa,
esattamente come una callback in coda. Nel frattempo il lettore è libero: la pagina
risponde, altro codice può girare. È il ciclo `while` di ieri che bloccava tutto; `await`
no.

### Una funzione `async` restituisce sempre una promessa

C'è un prezzo da pagare, ed è logico: se `dueSigle` aspetta, chi la chiama non può avere
il risultato subito. Per questo una funzione `async` restituisce **sempre una promessa**,
anche se dentro scrivi `return` con un valore semplice. Il `return` mantiene la promessa
con quel valore; un `throw` la rifiuta con quell'errore. Lo si vede con una funzione
`async` che restituisce soltanto la stringa «Tc»: stampandone il risultato senza `await`
si ottiene una promessa, con `await` la stringa.

```js prova
async function siglaCritica() {
  return "Tc";
}
console.log(siglaCritica());
console.log(await siglaCritica());
```

```text
Promise { … }
Tc
```

Quindi chi chiama una funzione `async` deve a sua volta usare `await` (e quindi essere
`async`), oppure `then`. L'asincronia «risale» lungo le chiamate: è normale.

> **L'`await` al livello più esterno.** Negli ultimi riquadri c'è un `await` fuori da
> ogni funzione (`const risultato = await dueSigle();`). È permesso nei **moduli**, cioè
> nei file caricati con `<script type="module">` (settimana 3) e nei riquadri Esegui, che
> girano come moduli. In un file di esercizi, invece, gli `await` stanno sempre dentro
> funzioni `async`.

## 5. Gli errori: `try`, `catch`, `finally`

Con le callback l'errore arrivava come primo argomento; con `then` arrivava al `catch`
della catena. Con `await`, una promessa rifiutata **lancia** l'errore nel punto in cui
la aspetti. E un errore lanciato si intercetta con il blocco `try`/`catch`, che vale per
qualunque errore JavaScript, non solo per le promesse:

- dentro `try { ... }` («prova») metti il codice che potrebbe fallire;
- se una riga lancia un errore, il resto del `try` viene saltato e si passa a
  `catch (errore) { ... }`, che riceve l'errore;
- il blocco facoltativo `finally { ... }` («infine») viene eseguito **sempre**, alla fine,
  che ci sia stato un errore o no: serve per le operazioni di chiusura, come togliere la
  scritta «Caricamento…» da una pagina (lo farai venerdì).

Nell'esempio, la funzione `provaSigla` chiede una sigla dentro un `try`: se arriva la
stampa, se la promessa è rifiutata stampa il messaggio d'errore, e in ogni caso stampa
che la richiesta è conclusa. La chiamiamo con una fase che esiste e con una che non esiste.

```js prova
const SIGLE = { "txt-c": "Tc", "txt-1": "Tb0", "txt-2": "Tb1", "txt-3": "T1" };
function sigla(id) {
  return new Promise((risolvi, rifiuta) => {
    setTimeout(() => {
      if (SIGLE[id] === undefined) {
        rifiuta(new Error(`fase sconosciuta: ${id}`));
      } else {
        risolvi(SIGLE[id]);
      }
    }, 20);
  });
}

async function provaSigla(id) {
  try {
    const s = await sigla(id);
    console.log(id, "→", s);
  } catch (errore) {
    console.log("Non trovata:", errore.message);
  } finally {
    console.log("(richiesta per", id, "conclusa)");
  }
}
await provaSigla("txt-3");
await provaSigla("txt-7");
```

```text
txt-3 → T1
(richiesta per txt-3 conclusa)
Non trovata: fase sconosciuta: txt-7
(richiesta per txt-7 conclusa)
```

Nota che, dopo un errore intercettato, il programma **continua**: la seconda chiamata a
`provaSigla` è avvenuta, e il codice dopo il blocco `try`/`catch` prosegue normalmente.
Un errore intercettato è un errore gestito. È quello che ti serve nell'esercizio 4: un
fascicolo mancante non deve fermare il conto degli altri.

E se un errore lo lanci tu, con `throw` (settimana 1), dentro una funzione `async`? La
promessa che la funzione restituisce viene rifiutata, e chi aspetta con `await` dentro
un `try` lo intercetta come tutti gli altri:

```js prova
async function controllaSigla(s) {
  if (!s.startsWith("T")) {
    throw new Error(`sigla non valida: ${s}`);
  }
  return s;
}
try {
  await controllaSigla("xb0");
} catch (errore) {
  console.log("Intercettato:", errore.message);
}
```

```text
Intercettato: sigla non valida: xb0
```

> **Se vieni da Python.** `try`/`catch`/`finally` è il `try`/`except`/`finally` di Python
> (vedi [settimana 6, giorno 4](https://luciano-longo77.github.io/corso-python-filologia/#05-script-come-strumento/giorno-4)), e
> `throw new Error(...)` è `raise ValueError(...)`. Una differenza: in JavaScript c'è un
> solo `catch`, che riceve qualunque errore; per distinguere i tipi si guarda dentro
> (`errore instanceof TypeError`, oppure il messaggio). Lo farai domani, per separare gli
> errori di rete dagli altri.

### Intercettare con giudizio

Un `catch` che non fa niente, `catch (errore) {}`, fa sparire l'errore. A volte è
quello che vuoi (c'è un piano B, e l'errore non interessa), ma più spesso è il modo più
sicuro per non capire mai perché una pagina non funziona. Regola pratica: in ogni
`catch` o **gestisci** davvero l'errore (un messaggio a chi usa la pagina, un valore di
riserva sensato), oppure non intercettarlo e lascialo arrivare a chi chiama. Venerdì,
nella lettura di `manink`, vedrai un `catch` vuoto che ha un buon motivo di esserlo.

## 6. Gli errori tipici

### L'`await` dimenticato

È di gran lunga il più frequente. Se chiami una funzione che restituisce una promessa
senza `await`, non ottieni il valore ma la promessa, e i metodi della stringa (o del
documento, o dell'array) non ci sono. Il riquadro chiede la sigla di `txt-1`, dimentica
l'`await`, stampa quello che ha ricevuto e poi prova a metterlo in maiuscolo.

```js prova errore
const SIGLE = { "txt-c": "Tc", "txt-1": "Tb0", "txt-2": "Tb1", "txt-3": "T1" };
function sigla(id) {
  return new Promise(risolvi => {
    setTimeout(() => risolvi(SIGLE[id]), 20);
  });
}

const s = sigla("txt-1");
console.log(s);
console.log(s.toUpperCase());
```

```text
Promise { … }
✗ TypeError: s.toUpperCase is not a function
```

«`s.toUpperCase` non è una funzione»: certo, `s` è una promessa, e le promesse non hanno
`toUpperCase`. **Quando un messaggio dice che un metodo che conosci benissimo «is not a
function», o una proprietà vale `undefined` senza motivo, il primo sospetto è un `await`
mancante.** Con i documenti TEI di giovedì il messaggio sarà
`TypeError: doc.querySelector is not a function`: stessa causa.

### L'`await` fuori da una funzione `async`

Se usi `await` dentro una funzione che non è dichiarata `async`, il browser non riesce
nemmeno a leggere il file: è un errore di sintassi, segnalato prima di eseguire qualunque
riga.

```js prova errore
function dueSigle() {
  const prima = await Promise.resolve("Tb0");
  return prima;
}
```

```text
✗ SyntaxError: Unexpected reserved word
```

«Parola riservata inattesa»: nei moduli (e i riquadri, come i tuoi file di esercizi, sono
moduli) `await` è una **parola riservata**, che può comparire solo dentro una funzione
`async` o al livello più esterno; dentro una funzione normale il browser non sa che cosa
farne. Il messaggio è poco eloquente, ma la riga indicata è quella dell'`await`. In
altri ambienti (per esempio nel terminale, con Node) lo stesso errore ha un messaggio più
chiaro: `await is only valid in async functions and the top level bodies of modules`,
«`await` è valido solo nelle funzioni async e al livello più esterno dei moduli». La
correzione è aggiungere `async` davanti a `function`. (`Promise.resolve("Tb0")` costruisce
al volo una promessa già mantenuta con «Tb0»: è comodo per le prove.) In un file di
esercizi, questo errore impedisce di caricare l'intero file: la pagina di verifica ti
dirà che non riesce a caricare `esercizi.js`, e nella console di Edge (F12) trovi il
messaggio con il numero di riga.

### L'errore che nessuno raccoglie

Se una promessa viene rifiutata e nessuno la aspetta in un `try` né le ha attaccato un
`catch`, l'errore non ferma niente, ma compare in rosso nella console di Edge con la
dicitura `Uncaught (in promise)`, per esempio:

```text
Uncaught (in promise) Error: fase sconosciuta: txt-9
```

«Non intercettato (in una promessa)». Quando lo vedi, cerca la chiamata che ha prodotto
quella promessa: manca un `await` dentro un `try`, oppure un `catch`. Nei riquadri Esegui
lo stesso errore compare come riga rossa con la crocetta:

```js prova errore
const promessa = Promise.reject(new Error("fase sconosciuta: txt-9"));
await promessa;
```

```text
✗ Error: fase sconosciuta: txt-9
```

## 7. Nel tuo codice

Nel repository `castello-dell-anima-edizione`, la pagina del vocabolario controllato
carica il file Turtle del vocabolario con una catena di `then`. Sono le
[righe 80–82 di vocab/index.html](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/vocab/index.html#L80-L82)
(le stesse tre righe, con un altro nome di file, ci sono in `castello-anima-TEI-IA`, in
`vocab/site/index.html`, righe 79–81); qui le vado a capo, e accorcio il messaggio:

```js
fetch("./castello-edizione-vocab.ttl")
  .then(r => { if (!r.ok) throw 0; return r.text(); })
  .then(t => { D = parseTTL(t); route(); window.addEventListener("popstate", route); })
  .catch(() => { document.getElementById("out").innerHTML = '<p class="err">Impossibile caricare … Questo sito va servito via HTTP (GitHub Pages), non aperto da file://.</p>'; });
```

`fetch` lo vediamo domani: per ora ti basta sapere che chiede un file al server e
restituisce una promessa della risposta. Riga per riga:

- `fetch(...)` restituisce la promessa; il primo `then` riceve la risposta `r`.
- `if (!r.ok) throw 0;`: se la risposta non è buona (per esempio il file non c'è),
  lancia... il numero `0`. In JavaScript si può lanciare qualunque valore, non solo un
  `Error`: il `throw` fa comunque saltare la catena al `catch`. Ma uno `0` non porta con
  sé nessuna informazione: né il messaggio, né il codice di stato.
- `return r.text();` restituisce un'altra promessa, quella del contenuto: il `then`
  successivo la aspetta (le catene restano dritte).
- Il secondo `then` riceve il testo `t`, lo analizza con `parseTTL` e disegna la pagina.
- Il `catch` finale raccoglie **ogni** errore della catena e scrive un messaggio fisso.

Il messaggio dice sempre «questo sito va servito via HTTP, non aperto da file://». È
vero in un caso, ma il `catch` raccoglie anche gli altri: un file rinominato (404), la
rete assente, e persino un errore dentro `parseTTL` o `route`, cioè un errore di
programmazione nella pagina. In tutti questi casi il messaggio indicherebbe la causa
sbagliata, e la callback del `catch` non riceve nemmeno l'errore (non ha parametri),
quindi non può dire di più.

Con quello che sai da oggi, la stessa cosa si può scrivere così (con il `fetch` di
domani, e con `textContent` invece di `innerHTML`, come nella settimana 3):

```js
async function avvia() {
  const uscita = document.getElementById("out");
  try {
    const r = await fetch("./castello-edizione-vocab.ttl");
    if (!r.ok) throw new Error(`il server risponde ${r.status}`);
    D = parseTTL(await r.text());
  } catch (errore) {
    uscita.textContent = `Impossibile caricare il vocabolario: ${errore.message}.`;
    console.error(errore);
    return;
  }
  route();
  window.addEventListener("popstate", route);
}
avvia();
```

Due differenze sostanziali: l'errore lanciato è un `Error` con un messaggio che dice che
cosa è successo, e il `catch` lo mostra (e lo scrive nella console, con
`console.error`, per chi deve capire). Inoltre il `try` contiene solo il caricamento:
`route()` sta fuori, così un errore di programmazione nella pagina non viene scambiato per
un problema del file.

## 8. Gli esercizi di oggi

Sezione `G2` di `esercizi.js`. Si continua con l'archivio finto di ieri.

### Esercizio 1 · `aspetta`

Una funzione che restituisce una promessa mantenuta (senza valore) dopo `ms`
millisecondi. È lo strumento per aspettare dentro una funzione `async`:
`await aspetta(500)`. La userai venerdì per rallentare apposta la pagina del corpus.
Guarda il primo riquadro del paragrafo 2: cambia solo che cosa si passa a `setTimeout`.

<details>
<summary>Suggerimento 1</summary>

`return new Promise(risolvi => setTimeout(___, ms));`: che cosa deve chiamare
`setTimeout` allo scadere del tempo?
</details>

<details>
<summary>Suggerimento 2</summary>

Deve chiamare `risolvi`, e senza argomenti: quindi puoi consegnare direttamente
`risolvi` (senza parentesi!) come callback:
`return new Promise(risolvi => setTimeout(risolvi, ms));`
</details>

### Esercizio 2 · `chiediFascicolo`

La versione «a promessa» di `richiediFascicolo`: deve restituire una promessa che si
mantiene con il contenuto del fascicolo, o viene rifiutata con l'errore dell'archivio.
È lo schema di `sigla` del paragrafo 3, con `richiediFascicolo` al posto di `cercaSigla`.

```js
export function chiediFascicolo(collocazione) {
  return new Promise((risolvi, rifiuta) => {
    richiediFascicolo(collocazione, (errore, contenuto) => {
      ___
    });
  });
}
```

<details>
<summary>Suggerimento</summary>

```js
      if (errore) {
        rifiuta(errore);
      } else {
        risolvi(contenuto);
      }
```
</details>

### Esercizio 3 · `chiediDue`

Lo stesso lavoro di `richiediDue` di ieri, ma con `chiediFascicolo` e `await`: chiede il
primo fascicolo, poi il secondo, e restituisce l'array dei due contenuti. La firma è già
`export async function`. Se un fascicolo non esiste, non devi fare niente di speciale:
`await` lancia l'errore e la promessa di `chiediDue` viene rifiutata da sola. Confronta
la lunghezza della tua soluzione con quella di ieri.

<details>
<summary>Suggerimento</summary>

Tre righe: due `const ... = await chiediFascicolo(...)`, poi il `return` con l'array.
Rileggi `dueSigle` nel paragrafo 4.
</details>

### Esercizio 4 · `contaComponimenti`

Riceve un array di collocazioni e le chiede **una dopo l'altra**, con un ciclo
`for...of` e `await`. Conta quanti componimenti ci sono in tutto (la somma delle
lunghezze dei contenuti) e raccoglie in un array le collocazioni che non esistono.
Restituisce `{ componimenti, mancanti }`. Un fascicolo mancante non deve interrompere il
ciclo: l'`await` va dentro un `try`.

```js
export async function contaComponimenti(collocazioni) {
  let componimenti = 0;
  const mancanti = [];
  for (const collocazione of collocazioni) {
    try {
      ___
    } catch (errore) {
      ___
    }
  }
  return { componimenti, mancanti };
}
```

<details>
<summary>Suggerimento 1</summary>

Nel `try`: aspetta il contenuto con `chiediFascicolo(collocazione)` e aggiungi la sua
lunghezza al totale. Nel `catch`: aggiungi la collocazione all'elenco dei mancanti.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
      const contenuto = await chiediFascicolo(collocazione);
      componimenti += contenuto.length;
```

e nel `catch`: `mancanti.push(collocazione);`
</details>

Verifica: [pagina di verifica](../../verifica.html), «Settimana 5», «giorno 2». Se la
pagina dice che non riesce a caricare `esercizi.js`, quasi sempre è un `await` dentro una
funzione senza `async` (paragrafo 6).

## 9. Verifica e diario

1. In quali tre stati può essere una promessa?
2. Che cosa stampa `console.log(f())` se `f` è una funzione `async` che fa `return 42`?
3. Che cosa succede a una riga `const x = await p;` se la promessa `p` viene rifiutata?
4. Ricevi l'errore `TypeError: testo.split is not a function`, e `testo` dovrebbe arrivare
   da una funzione `async`. Qual è il primo sospetto?

<details>
<summary>Risposte</summary>

1. In attesa (*pending*), mantenuta (*fulfilled*, con un valore), rifiutata
   (*rejected*, con un errore).
2. Una promessa (`Promise { … }`), non 42: una funzione `async` restituisce sempre una
   promessa. Per avere 42 serve `await f()` oppure `f().then(...)`.
3. `await` lancia l'errore con cui la promessa è stata rifiutata: se la riga è dentro un
   `try`, si passa al `catch`; altrimenti l'errore risale a chi ha chiamato la funzione.
4. Un `await` dimenticato: `testo` è la promessa, non la stringa.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 5 · G2».
