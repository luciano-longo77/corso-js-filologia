# Settimana 8 · Giorno 2 · La navigazione con l'hash

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- scomporre un indirizzo web nelle sue parti con `new URL(...)`: protocollo, host, percorso, `?`, `#`;
- perché la parte dopo il `#` (l'**hash**) è il posto giusto per dire «quale file, quale fase»;
- leggere e scrivere un hash come `#AuIn2/txt-3`, anche con spazi e lettere accentate
  (`encodeURIComponent`, `decodeURIComponent`, e l'errore `URIError`);
- far seguire alla pagina l'indirizzo con l'evento `hashchange`, e quindi far funzionare
  il tasto «indietro» e i link;
- scegliere una fase sensata quando l'indirizzo non la dice, o ne dice una che non c'è.

Ieri hai dato al visualizzatore uno stato e una funzione che disegna. Ma lo stato vive
solo nella memoria della pagina: ricarichi, e torni al punto di partenza. Non puoi
mandare a un collega un link che apra «Amore, fase T2». Il tasto «indietro» del browser
ti porta fuori dalla pagina invece che alla fase di prima. Oggi mettiamo una parte dello
stato **nell'indirizzo**, e tutti e tre i problemi si risolvono insieme.

---

## 1. Le parti di un indirizzo

Un indirizzo web (un **URL**) non è un testo qualsiasi: ha una struttura, con parti che
il browser tratta in modo diverso. JavaScript sa scomporlo con `new URL(...)`, che hai
già usato nella settimana 5 per costruire indirizzi relativi:

```js prova
const u = new URL("http://localhost:8000/moduli/08-visualizzatore/visualizzatore.html?soluzioni#AuIn2/txt-3");
console.log(u.protocol);
console.log(u.host);
console.log(u.pathname);
console.log(u.search);
console.log(u.hash);
```

```text
http:
localhost:8000
/moduli/08-visualizzatore/visualizzatore.html
?soluzioni
#AuIn2/txt-3
```

- **`protocol`**: come si parla con il server (`http:`, `https:`, oppure `file:` per un
  file aperto dal disco);
- **`host`**: quale computer, e su quale porta (`localhost` è il tuo computer, `8000` la
  porta del server del corso);
- **`pathname`**: quale file, nelle cartelle del server;
- **`search`**: la parte che comincia con `?`, detta *query string* (stringa di
  interrogazione): parametri per la pagina;
- **`hash`**: la parte che comincia con `#`, detta anche *frammento*.

La pagina in cui gira il codice ha il suo indirizzo in `location` (proprio così, senza
`new`): `location.pathname`, `location.search`, `location.hash` sono le stesse parti,
lette dalla barra degli indirizzi.

## 2. Perché proprio l'hash

Fra `search` e `hash` c'è una differenza decisiva. Se cambi la parte `?`, il browser
**ricarica la pagina**: chiede di nuovo il file al server, rifà tutto da capo, e nel
visualizzatore questo vorrebbe dire ricaricare il catalogo e il file XML a ogni clic.
Se cambi la parte `#`, invece:

- la pagina **non** si ricarica e nessuna richiesta parte verso il server (l'hash non
  viene nemmeno spedito: resta nel browser);
- il browser **aggiunge un passo alla cronologia**, e quindi il tasto «indietro» torna
  all'hash di prima;
- la pagina riceve un **evento**, `hashchange`, e può reagire.

L'hash è nato per i segnalibri interni: un link `<a href="#capitolo-3">` porta
all'elemento con `id="capitolo-3"` della stessa pagina. Le applicazioni web l'hanno
adottato per un uso più generale: scrivere lì dentro **dove si trova** l'utente
nell'applicazione. È esattamente quello che serve a noi.

Per il visualizzatore scegliamo questa forma:

```text
#AuIn2/txt-3
 └─┬─┘ └─┬─┘
  file   fase
```

Prima la sigla del file (l'`id` del catalogo, che è l'`xml:id` del `<TEI>`), poi una
barra, poi l'`xml:id` della fase. Si usano gli **identificatori**, non le sigle: la
sigla «T1» non è unica (molti file hanno una fase T1, e potrebbe cambiare se il curatore
rivede la cronologia), mentre `txt-3` è un nome tecnico stabile dentro il file. È la
stessa distinzione dell'edizione: «`xml:id` e sigla sono indipendenti».

Lo stato del visualizzatore ha cinque chiavi; nell'hash ne mettiamo solo due, `id` e
`fase`. Il modo di lettura e il grafico sono **preferenze** personali, non un «dove sono»:
se mandi un link a un collega, deve aprirgli il file e la fase, non imporgli il tuo
grafico preferito. Le preferenze avranno un posto loro giovedì.

## 3. Leggere l'hash

`location.hash` è una stringa che comincia con `#` (oppure è vuota, se l'indirizzo non
ha hash). Leggerla vuol dire:

1. togliere il `#` iniziale;
2. dividere alla barra con `split("/")` (settimana 1);
3. trasformare i pezzi mancanti o vuoti in `null`.

```js prova
const hash = "#AuIn2/txt-3";
const pulito = hash.startsWith("#") ? hash.slice(1) : hash;
console.log(pulito);
console.log(pulito.split("/"));
console.log("AuIn2".split("/"));
console.log("".split("/"));
```

```text
AuIn2/txt-3
["AuIn2", "txt-3"]
["AuIn2"]
[""]
```

Guarda gli ultimi due casi: senza barra, `split` dà un array con **un** elemento solo;
con la stringa vuota, un array con una stringa vuota. In tutti e due i casi il secondo
elemento **non esiste**. Per prendere i due pezzi in un colpo, con un valore di riserva
quando mancano, c'è la destrutturazione con i valori predefiniti (settimana 2):

```js prova
const [id = "", fase = ""] = "AuIn2".split("/");
console.log(`id: "${id}", fase: "${fase}"`);
console.log(id || null, fase || null);
```

```text
id: "AuIn2", fase: ""
AuIn2 null
```

`const [id = "", fase = ""] = ...` vuol dire: il primo elemento dell'array va in `id`,
il secondo in `fase`, e se un elemento manca si usa `""`. Poi `fase || null`: se `fase`
è una stringa vuota (un valore «falsy», settimana 1), l'espressione vale `null`. Così un
hash come `#AuIn2/`, con la barra ma senza fase, dà anche lui `fase: null`.

> **Perché `null` e non la stringa vuota?** Perché nello stato del visualizzatore «nessun
> file» e «nessuna fase» si scrivono `null`, fin da `statoIniziale`. Se `leggiHash`
> restituisse `""`, ci sarebbero due modi di dire «niente», e prima o poi un `if` ne
> controllerebbe uno solo.

## 4. Spazi, accenti e caratteri speciali

Un indirizzo può contenere solo un insieme ristretto di caratteri: lettere inglesi,
cifre e pochi segni. Tutto il resto (uno spazio, una lettera accentata, un `#` o una `/`
dentro un nome) va **codificato** con il segno `%` seguito dal codice del carattere in
esadecimale. È la *percent-encoding*. Lo spazio diventa `%20`, la `à` diventa `%C3%A0`
(due byte in UTF-8, la codifica della [settimana 3 del corso Python](https://luciano-longo77.github.io/corso-python-filologia/#02-testo-unicode/giorno-2)).

Ti capiterà con i file aperti dal computer (domani): il loro id nel visualizzatore è
`"locale-"` più il nome del file, e i nomi dei file contengono spesso spazi. JavaScript
ha due funzioni, una per andata e una per ritorno:

```js prova
const id = "locale-Amore integrale città.xml";
const codificato = encodeURIComponent(id);
console.log(codificato);
console.log(decodeURIComponent(codificato));
console.log(encodeURIComponent("AuIn2_2"), encodeURIComponent("txt-3"));
console.log(encodeURIComponent("a/b"));
```

```text
locale-Amore%20integrale%20citt%C3%A0.xml
locale-Amore integrale città.xml
AuIn2_2 txt-3
a%2Fb
```

Le sigle normali (`AuIn2_2`, `txt-3`) non cambiano: lettere, cifre, `-` e `_` sono già
ammessi. L'ultima riga mostra perché la codifica va fatta **pezzo per pezzo**: una `/`
dentro un nome diventa `%2F`, e non si confonde più con la barra che separa file e fase.

Anche se tu non codificassi niente, ci penserebbe il browser: se un link ha
`href="#locale-a b.xml"`, la barra degli indirizzi mostra `#locale-a%20b.xml`, e
`location.hash` restituisce la forma codificata.

```js prova
console.log(new URL("http://localhost:8000/v.html#locale-a b.xml").hash);
```

```text
#locale-a%20b.xml
```

Quindi `leggiHash` deve **sempre** decodificare. E qui c'è una trappola. Se qualcuno
scrive a mano un indirizzo con un `%` sbagliato (o lo copia tagliato a metà),
`decodeURIComponent` non sa che cosa farne, e lancia un errore:

```js prova errore
console.log(decodeURIComponent("%E0%A4%A"));
```

```text
✗ URIError: URI malformed
```

`URIError` è il tipo dell'errore, «URI malformed» il messaggio: «indirizzo mal
formato». In Edge compare come `Uncaught URIError: URI malformed`. Se `leggiHash` non
gestisce questo caso, un indirizzo rovinato blocca l'intera pagina. La soluzione è il
`try`/`catch` della settimana 5: si prova a decodificare, e se non riesce si tiene il
pezzo così com'è.

```js prova
function decodifica(pezzo) {
  try {
    return decodeURIComponent(pezzo);
  } catch {
    return pezzo;
  }
}
console.log(decodifica("locale-a%20b.xml"));
console.log(decodifica("%E0%A4%A"));
```

```text
locale-a b.xml
%E0%A4%A
```

Nota `catch {` senza parentesi: se l'errore non ti serve, puoi non dargli un nome. Nel
visualizzatore il pezzo non decodificato finirà come id di un file che non esiste, e la
pagina dirà «Nel catalogo non c'è un file con la sigla…»: un messaggio chiaro, invece di
una pagina bianca.

> **Se vieni da Python.** Le due funzioni corrispondono a `urllib.parse.quote(s, safe="")`
> e `urllib.parse.unquote(s)`. Con una differenza: `unquote` di Python non lancia mai
> errori (sostituisce i byte sbagliati con un carattere di rimpiazzo), mentre
> `decodeURIComponent` sì. Per questo in JavaScript serve il `try`.

## 5. Scrivere l'hash, e l'evento `hashchange`

L'operazione inversa, `scriviHash(id, fase)`, è quasi una riga: `"#"`, l'id codificato,
e se c'è una fase, `"/"` e la fase codificata. Quando non c'è nessun file, l'hash è la
stringa vuota.

Che cosa succede quando si assegna un hash alla pagina?

```js
location.hash = "#AuIn2/txt-3";
```

Il browser cambia la barra degli indirizzi, **aggiunge un passo alla cronologia** e
manda alla pagina l'evento `hashchange`. Lo stesso evento arriva quando fai clic su un
link `<a href="#AuIn2">`, quando premi «indietro» o «avanti», e quando scrivi a mano
un hash nella barra e premi Invio. Quattro gesti diversi, **un solo evento**: è questo
che rende l'hash così comodo. Il visualizzatore lo ascolta una volta sola, nell'ultima
parte di `app.js`:

```js
window.addEventListener("hashchange", seguiHash);
```

e `seguiHash` fa il giro di ieri, con il tuo `leggiHash` al centro:

```js
function seguiHash() {
  const letto = usa("leggiHash", location.hash);
  if (letto === SPENTO) { ... return; }
  cambia({ id: letto.id, fase: letto.fase, errore: null });
}
```

(Ho abbreviato con `...` la parte che mostra l'avviso quando `leggiHash` non è ancora
scritto.) Legge l'hash, lo trasforma in `{ id, fase }`, e chiama `cambia`, che aggiorna
lo stato e ridisegna. `errore: null` toglie un eventuale messaggio d'errore rimasto
dalla navigazione precedente.

E i pulsanti delle fasi? Ieri abbiamo visto che `app.js` ascolta i clic sul loro
contenitore e chiama `vaiA(stato.id, fase)`. Ecco `vaiA`:

```js
function vaiA(id, fase) {
  const hash = usa("scriviHash", id, fase);
  if (hash === SPENTO) { cambia({ id, fase, errore: null }); return; }
  if (location.hash === hash) cambia({ id, fase, errore: null });
  else location.hash = hash;
}
```

Il punto importante è l'ultima riga: il pulsante **non** cambia lo stato. Cambia
l'indirizzo, e lascia che sia `hashchange` a cambiare lo stato. Così c'è una strada sola
per arrivare a una fase, e la cronologia del browser registra ogni passo. La riga prima
gestisce un caso particolare: se l'hash è già quello (premi la fase in cui sei già), il
browser non manda `hashchange`, e quindi si chiama `cambia` direttamente.

> **Prova nella console.** Apri il visualizzatore con `?soluzioni`, apri la console di
> Edge (F12, oppure Ctrl+Maiusc+J; su Mac Cmd+Opzione+J), scrivi
> `location.hash = "#AuIn3/txt-2"` e premi Invio: la pagina apre «A una ballerina di
> tango» alla fase tb1. Poi premi «indietro» nel browser. Poi scrivi `location.hash`
> da solo e premi Invio: la console ti mostra l'hash attuale, fra apici.

### Quando l'indirizzo va corretto senza fare un passo

C'è un caso in cui la pagina deve cambiare l'indirizzo **senza** aggiungere un passo alla
cronologia. Se apri `#AuIn2` (senza fase), il visualizzatore sceglie la fase da mostrare
(fra poco vediamo come) e vuole che l'indirizzo lo dica: `#AuIn2/txt-c`. Ma se lo
facesse con `location.hash = ...`, il tasto «indietro» ti riporterebbe a `#AuIn2`, che
riporterebbe a `#AuIn2/txt-c`: saresti intrappolato. Per questo `disegna` usa:

```js
history.replaceState(null, "", hash);
```

`history` è la cronologia della scheda; `replaceState` **sostituisce** l'indirizzo
corrente invece di aggiungerne uno nuovo, e non fa partire `hashchange`. I primi due
argomenti non ci servono (si passano `null` e `""`); il terzo è il nuovo indirizzo.

## 6. Scegliere una fase sensata

L'hash può arrivare in tanti modi: scritto a mano, da un link vecchio, da un collega. La
fase che chiede può non esserci (`#AuIn2_2/txt-4`: quel file ha solo tre fasi), o può
mancare del tutto (`#AuIn2`). Il visualizzatore deve comunque mostrare qualcosa di
sensato. È il lavoro di `scegliFase(fasi, richiesta)`, con una regola in tre gradini:

1. se la fase richiesta è una delle fasi del file, quella;
2. altrimenti il **testo critico**, `txt-c`, se il file ce l'ha: è la lezione che il
   curatore propone al lettore, il punto di partenza naturale;
3. altrimenti la prima fase dell'elenco;
4. e se il file non ha fasi (un TEI senza `<listWit>`, come una trascrizione appena
   cominciata), `null`.

Il terzo e il quarto gradino non sono casi di scuola. I tuoi file integrali, mentre li
lavori, possono non avere ancora il `txt-c`; un file di un altro progetto può non avere
`<listWit>`. Il visualizzatore non deve rompersi su questi file, e il modo di non
rompersi è prevederli **qui**, in un posto solo.

Per controllare se un array di oggetti contiene un oggetto con un certo `id` c'è `some`
(settimana 2):

```js prova
const fasi = [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" }, { id: "txt-2", sigla: "T1" }];
console.log(fasi.some(f => f.id === "txt-2"));
console.log(fasi.some(f => f.id === "txt-4"));
console.log(fasi.some(f => f.id === null));
console.log([].some(f => f.id === "txt-1"));
```

```text
true
false
false
false
```

Su un array vuoto `some` dà sempre `false`, e con `richiesta` uguale a `null` nessuna
fase corrisponde (nessun `id` è `null`): i due casi limite si sistemano da soli.

**Prova tu.** Scrivi nel riquadro una funzione `scegli(fasi, richiesta)` con i primi
due gradini, e provala con `"txt-2"`, `"txt-4"` e `null`. Poi aggiungi il terzo.

## 7. E il `?soluzioni`?

L'altra parte dell'indirizzo, la `search`, il visualizzatore la usa per una cosa sola:
sapere se deve caricare le soluzioni invece dei tuoi esercizi. In cima ad `app.js`:

```js
const parametri = new URLSearchParams(location.search);
const usaSoluzioni = parametri.has("soluzioni");
```

`URLSearchParams` scompone la query string in coppie nome-valore:

```js prova
const p = new URLSearchParams("?soluzioni&modulo=08-visualizzatore&giorno=g2");
console.log(p.has("soluzioni"), p.get("modulo"), p.get("giorno"), p.get("assente"));
```

```text
true 08-visualizzatore g2 null
```

È giusto che `?soluzioni` stia nella query string e non nell'hash: cambiarlo **deve**
ricaricare la pagina, perché bisogna importare un altro file di funzioni. La pagina di
verifica del corso fa lo stesso: `verifica.html?modulo=08-visualizzatore&giorno=g2`.

La regola pratica: **`?` per le cose che richiedono di ricaricare** (quale versione del
codice, quale insieme di dati), **`#` per gli spostamenti dentro la pagina** (quale file,
quale fase).

## 8. Nel tuo codice

Il sito del vocabolario SKOS del Castello
([`vocab/site/index.html`](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/vocab/site/index.html#L42),
castello-anima-TEI-IA) naviga fra i concetti proprio con l'indirizzo, ma con la query
string. Riga 42:

```js
function link(id){return `<a href="?c=${encodeURIComponent(id)}">${esc(id)}</a>`}
```

E righe 75-80:

```js
function route(){
  const p=new URLSearchParams(location.search); const c=p.get("c");
  if(c) renderConcept(c); else renderIndex("");
}
fetch("../castello-anima-vocab.ttl").then(r=>{if(!r.ok)throw 0;return r.text()})
  .then(t=>{D=parseTTL(t);route();window.addEventListener("popstate",route);})
```

- Riga 42: ogni link a un concetto è `?c=` più l'id **codificato** con
  `encodeURIComponent`, e il testo del link passa per `esc`. Tutte e due le cose sono
  giuste.
- Righe 75-78: `route` legge il parametro `c` con `URLSearchParams` e decide che cosa
  disegnare: è il nostro `seguiHash`, con la query string al posto dell'hash.
- Riga 79-80: il file Turtle del vocabolario si scarica con `fetch`, si analizza con
  `parseTTL`, poi si chiama `route` e si ascolta `popstate`.

La conseguenza del `?` si vede quando si naviga: ogni clic su un concetto è un link
`?c=...`, quindi il browser **ricarica la pagina**, scarica di nuovo il file `.ttl`, lo
riesamina da capo e solo allora disegna il concetto. Con un vocabolario piccolo non te ne
accorgi; con uno grande sì. E l'ascoltatore `popstate` (l'evento che arriva quando ci si
muove nella cronologia senza ricaricare) in pratica non scatta quasi mai, perché ogni
passo è già un caricamento intero. Con link `#c=...` e `hashchange` (o `popstate`, che
scatta anche per gli hash) il file si scaricherebbe una volta sola. Non è un errore: è la
scelta fra le due parti dell'indirizzo, vista dal lato dei costi.

## 9. Gli esercizi di oggi

Sezione `G2` di `esercizi.js`.

### Esercizio 1 · `leggiHash`

Dall'hash a `{ id, fase }`, con i pezzi vuoti o mancanti a `null`, il `#` iniziale
facoltativo, la decodifica e la sua rete di sicurezza. Uno scheletro:

```js
  const pulito = ___;
  const [id = "", fase = ""] = pulito.split("/");
  const decodifica = pezzo => {
    try {
      return ___;
    } catch {
      return pezzo;
    }
  };
  return { id: decodifica(id) || null, fase: ___ };
```

<details>
<summary>Suggerimento 1</summary>

`decodifica` qui è una funzione freccia scritta **dentro** `leggiHash`: esiste solo lì,
ed è giusto così, perché non serve a nessun altro. Il primo buco è l'espressione del
paragrafo 3 con `startsWith` e `slice`.
</details>

<details>
<summary>Suggerimento 2</summary>

I tre buchi: `hash.startsWith("#") ? hash.slice(1) : hash`,
`decodeURIComponent(pezzo)` e `decodifica(fase) || null`.
</details>

### Esercizio 2 · `scriviHash`

L'inverso: `scriviHash("AuIn2", "txt-3")` dà `"#AuIn2/txt-3"`, `scriviHash("AuIn2", null)`
dà `"#AuIn2"`, e senza id dà `""`. Ogni pezzo passa per `encodeURIComponent`. Un test
controlla che `leggiHash(scriviHash(id, fase))` restituisca proprio `{ id, fase }`, anche
con spazi e accenti.

<details>
<summary>Suggerimento</summary>

```js
  if (!id) return "";
  return "#" + encodeURIComponent(id) + (fase ? "/" + encodeURIComponent(fase) : "");
```
</details>

### Esercizio 3 · `scegliFase`

I tre gradini del paragrafo 6, più il caso dell'array vuoto.

<details>
<summary>Suggerimento 1</summary>

Tre `if` uno dopo l'altro, ognuno con un `return`. Per il primo e il secondo, `some`.
Per il terzo, `fasi.length ? fasi[0].id : null`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  if (fasi.some(f => f.id === richiesta)) return richiesta;
  if (fasi.some(f => f.id === "txt-c")) return "txt-c";
  return fasi.length ? fasi[0].id : null;
```
</details>

**Come verificare.** Pagina di verifica, «Settimana 8», «giorno 2». Poi il
visualizzatore, senza `?soluzioni`: adesso i titoli del catalogo aprono i file, i
pulsanti delle fasi funzionano, l'indirizzo cambia e il tasto «indietro» torna alla fase
precedente. Il testo, le note e il grafico restano spenti fino a venerdì; la scheda con i
metadati invece c'è già, perché la disegna `app.js`. Prova anche un indirizzo rovinato
apposta, come `visualizzatore.html#%E0%A4%A`: la pagina deve dire che il file non c'è,
non diventare bianca.

## 10. Verifica e diario

1. Che differenza c'è, per il browser, fra cambiare la parte `?` e cambiare la parte `#`
   di un indirizzo?
2. Perché nell'hash ci sono `id` e `fase`, e non il modo di lettura?
3. Che cosa fa `decodeURIComponent("%E0%A4%A")`, e come se ne difende `leggiHash`?
4. Perché i pulsanti delle fasi cambiano l'hash invece di chiamare direttamente
   `cambia`?

<details>
<summary>Risposte</summary>

1. Cambiare la `?` ricarica la pagina (nuova richiesta al server, tutto da capo); cambiare
   il `#` no: aggiunge un passo alla cronologia e manda l'evento `hashchange`.
2. Perché l'hash dice **dove** si è (quale file, quale fase) ed è fatto per essere
   condiviso con un link; il modo di lettura e il grafico sono preferenze personali, che
   si salvano a parte (giorno 4).
3. Lancia `URIError: URI malformed`. `leggiHash` chiama `decodeURIComponent` dentro un
   `try`, e nel `catch` tiene il pezzo così com'è.
4. Perché così la strada per cambiare fase è una sola (hash → `hashchange` → `cambia`), e
   ogni cambio di fase entra nella cronologia: il tasto «indietro» funziona e l'indirizzo
   si può copiare e condividere.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 8 · G2».
