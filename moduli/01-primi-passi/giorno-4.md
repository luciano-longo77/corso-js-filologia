# Settimana 1 · Giorno 4 · Array e cicli

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- creare un **array**, leggerne la lunghezza e gli elementi, aggiungere elementi con `push`;
- cercare in un array con `includes` e `indexOf`, prenderne un pezzo con `slice`, unirlo in
  una stringa con `join`;
- ripetere un lavoro per ogni elemento con `for...of`, e contare con il `for` classico e con
  `while`;
- costruire un risultato dentro un ciclo: un contatore, un nuovo array, una stringa;
- trasformare una stringa in numero con `Number` e `parseInt`, e riconoscere quando non è un
  numero con `Number.isNaN`.

Finora ogni funzione lavorava su **un** valore: una sigla, un id, un numero. Ma un file TEI è
fatto di **elenchi**: le fasi di `listWit`, i `<rdg>` di un `<app>`, i puntatori di un `@wit`,
i versi di una strofa, le mani di tutte le cassature. Oggi impari a tenere insieme molti
valori e a fare lo stesso lavoro su ciascuno. È l'ultimo mattone prima del mini-progetto di
domani.

---

## 1. Gli array

Un **array** è un elenco ordinato di valori. Si scrive fra **parentesi quadre**, con i valori
separati da virgole:

```js prova
const fasi = ["txt-c", "txt-1", "txt-2", "txt-3"];
console.log(fasi);
console.log(fasi.length);
console.log(fasi[0]);
console.log(fasi[3]);
console.log(fasi.at(-1));
console.log(fasi[4]);
```

```text
["txt-c", "txt-1", "txt-2", "txt-3"]
4
txt-c
txt-3
txt-3
undefined
```

Funziona tutto come per le stringhe del giorno 2, perché anche una stringa è, in un certo
senso, un elenco (di caratteri):

- `.length` è il numero di elementi;
- `[0]` è il primo elemento, `[1]` il secondo: **si conta da 0**, e l'ultimo ha indice
  `length - 1`;
- `.at(-1)` è l'ultimo;
- un indice che non esiste dà `undefined`, non un errore.

Ogni elemento è chiamato anche *voce*. Un array può contenere valori di qualsiasi tipo:
numeri (`[1, 2, 3, 4]`), booleani, perfino altri array. Di solito, però, conviene che gli
elementi di un array siano dello stesso genere: tutte sigle, tutti numeri di verso. L'array
vuoto si scrive `[]` e ha lunghezza 0.

Nel riquadro, gli array si stampano su una riga con le stringhe fra virgolette doppie. Nella
console di Edge lo stesso array appare come `(4) ['txt-c', 'txt-1', 'txt-2', 'txt-3']`: il
numero fra parentesi è la lunghezza, e un clic sul triangolino accanto mostra gli elementi uno
per riga, con il loro indice.

> **Se vieni da Python.** Un array è una lista: `["txt-c", "txt-1"]` si scrive uguale, e
> `fasi[0]` funziona uguale. Ma `fasi[-1]` in JavaScript **non** dà l'ultimo elemento (dà
> `undefined`): per contare dalla fine si usa `fasi.at(-1)`. E la lunghezza è `fasi.length`,
> non `len(fasi)`.

## 2. Modificare un array

```js prova
const sigle = ["Tc", "Tb0"];
sigle.push("Tb1");
sigle.push("T1");
console.log(sigle);
console.log(sigle.length);

sigle[1] = "tb0";
console.log(sigle);
```

```text
["Tc", "Tb0", "Tb1", "T1"]
4
["Tc", "tb0", "Tb1", "T1"]
```

- `push(valore)` **aggiunge** un elemento in fondo all'array;
- `sigle[1] = "tb0"` **sostituisce** l'elemento in posizione 1.

Qui c'è una differenza importante con le stringhe: i metodi delle stringhe non modificano mai
la stringa, mentre `push` **modifica l'array stesso**. E forse ti chiedi: come mai si può
modificare un array dichiarato con `const`? Perché `const` vuol dire che il **nome** `sigle`
indicherà sempre **lo stesso array**: non si può scrivere `sigle = [...]` per dargli un altro
array. Ma il contenuto di quell'array si può cambiare. Pensa a una busta d'archivio con la sua
segnatura: la segnatura non cambia, le carte dentro sì.

## 3. Cercare in un array: `includes` e `indexOf`

```js prova
const fasi = ["txt-c", "txt-1", "txt-2", "txt-3"];
console.log(fasi.includes("txt-2"));
console.log(fasi.includes("txt-9"));
console.log(fasi.indexOf("txt-2"));
console.log(fasi.indexOf("txt-9"));
```

```text
true
false
2
-1
```

- `includes(valore)`: l'array contiene quel valore? Risponde `true` o `false`;
- `indexOf(valore)`: in quale **posizione** si trova? Restituisce l'indice della prima volta
  che lo trova, oppure **`-1`** se non c'è.

Il `-1` è un segnale convenzionale: non può essere un indice vero (gli indici partono da 0),
quindi vuol dire «non trovato». Il controllo tipico è `if (posizione === -1) { ... }`. Il
confronto è esatto, con `===`: `fasi.includes("TXT-2")` è falso, e così `[1, 2].includes("1")`,
perché la stringa `"1"` non è il numero 1.

`indexOf` serve quando di un valore ti interessa la posizione, per esempio per trovare
l'elemento corrispondente in **un altro array**:

```js prova
const ids = ["txt-c", "txt-1", "txt-2", "txt-3"];
const sigle = ["Tc", "Tb0", "Tb1", "T1"];

const posizione = ids.indexOf("txt-2");
console.log(posizione);
console.log(sigle[posizione]);
```

```text
2
Tb1
```

Due array **paralleli**: nella stessa posizione, l'id e la sigla della stessa fase. Trovi la
posizione dell'id nel primo, e nella stessa posizione del secondo c'è la sigla. È un modo un
po' primitivo di tenere insieme dati collegati (nella settimana 2 imparerai gli *oggetti*, che
lo fanno meglio), ma funziona, e lo userai domani.

## 4. Pezzi e unioni: `slice` e `join`

`slice` funziona sugli array come sulle stringhe: restituisce un **nuovo** array con un pezzo
dell'originale, che resta com'è.

```js prova
const sigle = ["Tc", "Tb0", "Tb1", "T1"];
console.log(sigle.slice(1));
console.log(sigle.slice(0, 2));
console.log(sigle.slice(0, -1));
console.log(sigle);
```

```text
["Tb0", "Tb1", "T1"]
["Tc", "Tb0"]
["Tc", "Tb0", "Tb1"]
["Tc", "Tb0", "Tb1", "T1"]
```

`slice(0, -1)` vuol dire «dall'inizio fino all'ultimo escluso»: tutti tranne l'ultimo. Ti
servirà nell'esercizio `elencoLeggibile`.

`join(separatore)` fa il contrario di `split`: unisce gli elementi in **una stringa**,
mettendo il separatore fra l'uno e l'altro (non prima del primo, non dopo l'ultimo):

```js prova
const sigle = ["Tc", "Tb0", "Tb1", "T1"];
console.log(sigle.join(", "));
console.log(sigle.join(" → "));
console.log(sigle.join(""));
console.log(["T1"].join(", "));
console.log([].join(", "));
```

```text
Tc, Tb0, Tb1, T1
Tc → Tb0 → Tb1 → T1
TcTb0Tb1T1
T1

```

Con un solo elemento, `join` restituisce quell'elemento senza separatori; con l'array vuoto,
la stringa vuota (l'ultima riga stampata è vuota). E `split` e `join` sono uno il rovescio
dell'altro:

```js prova
const wit = "#txt-1 #txt-2 #txt-3";
const pezzi = wit.split(" ");
console.log(pezzi.join(" ") === wit);
console.log(pezzi.join(", "));
```

```text
true
#txt-1, #txt-2, #txt-3
```

## 5. Ripetere: il ciclo `for...of`

Un **ciclo** ripete un blocco di codice più volte. Il più utile è **`for...of`**, che esegue
il blocco **una volta per ogni elemento** di un array:

```js prova
const sigle = ["Tc", "Tb0", "Tb1", "T1"];

for (const sigla of sigle) {
  console.log(`fase ${sigla}`);
}
console.log("fine");
```

```text
fase Tc
fase Tb0
fase Tb1
fase T1
fine
```

Si legge: «per ogni `sigla` di `sigle`, esegui il blocco». A ogni giro il nome `sigla` indica
l'elemento successivo: al primo giro `"Tc"`, al secondo `"Tb0"`, e così via. Quando gli
elementi finiscono, il programma prosegue dopo la graffa di chiusura. Il nome della variabile
lo scegli tu: di solito il singolare del nome dell'array (`sigla` di `sigle`, `fase` di `fasi`,
`voce` di `voci`). Si dichiara con `const` perché, dentro un singolo giro, non cambia.

`for...of` funziona anche sulle stringhe, carattere per carattere:

```js prova
for (const carattere of "Tb0") {
  console.log(carattere);
}
```

```text
T
b
0
```

### Costruire un risultato in un ciclo

Stampare non basta: di solito un ciclo serve a **calcolare** qualcosa. Lo schema è sempre lo
stesso, in tre tempi: **prima** del ciclo prepari un contenitore vuoto, **dentro** il ciclo lo
aggiorni, **dopo** il ciclo lo usi (o lo restituisci). Il contenitore si chiama
*accumulatore*. Ecco i tre accumulatori più comuni.

Un **contatore**, che parte da 0 e cresce:

```js prova
const mani = ["#pen1", "#pen1", "#pen2", "#pen1", "#pen2"];
let aMatita = 0;
for (const mano of mani) {
  if (mano === "#pen2") {
    aMatita++;
  }
}
console.log(`interventi a matita: ${aMatita}`);
```

```text
interventi a matita: 2
```

Il contatore si dichiara con `let`, perché cambia; `aMatita++` aggiunge 1 (giorno 2). È lo
schema dell'esercizio `quanteVolte`.

Un **nuovo array**, che parte vuoto e si riempie con `push`:

```js prova
const sigle = ["Tc", "tb0", "tb1", "T1"];
const pulite = [];
for (const sigla of sigle) {
  pulite.push(sigla.slice(0, 1).toUpperCase() + sigla.slice(1));
}
console.log(pulite);
```

```text
["Tc", "Tb0", "Tb1", "T1"]
```

E una **stringa**, che parte vuota e si allunga con `+=`:

```js prova
const versi = [1, 2, 3, 4];
let riga = "";
for (const n of versi) {
  riga += `[v. ${n}] `;
}
console.log(riga.trim());
```

```text
[v. 1] [v. 2] [v. 3] [v. 4]
```

Un errore frequente è mettere l'accumulatore **dentro** il ciclo: `let aMatita = 0;` scritto
dentro le graffe verrebbe rimesso a zero a ogni giro. L'accumulatore va sempre prima.

**Prova tu.** Nel primo riquadro di questo paragrafo, conta gli interventi di `#pen1` invece
che di `#pen2`. Poi conta **tutti** gli interventi che **non** sono di `#pen2` (ti serve
`!==`).

> **Se vieni da Python.** `for (const sigla of sigle) { ... }` è il `for sigla in sigle:` di
> Python. Attenzione a una parola: in JavaScript esiste anche `for...in`, che **non** fa la
> stessa cosa (percorre i nomi delle proprietà di un oggetto, e sugli array dà gli indici come
> stringhe). Per gli array usa sempre `for...of`.

## 6. Il ciclo `for` classico

A volte non devi percorrere un array, ma **contare**: dal verso 5 al verso 8, da 0 a 9. Per
questo c'è il `for` classico, con tre parti fra parentesi separate da punti e virgola:

```js prova
for (let n = 5; n <= 8; n++) {
  console.log(`v. ${n}`);
}
```

```text
v. 5
v. 6
v. 7
v. 8
```

Le tre parti:

1. `let n = 5`: **prima di tutto**, crea il contatore `n` e gli dà il valore iniziale;
2. `n <= 8`: **prima di ogni giro**, controlla la condizione; se è falsa, il ciclo finisce;
3. `n++`: **alla fine di ogni giro**, aggiorna il contatore.

Qui il contatore si dichiara con `let`, perché cambia a ogni giro. Se la condizione è falsa
già all'inizio (per esempio `let n = 9; n <= 2`), il blocco non viene eseguito neanche una
volta: è proprio quello che serve all'esercizio `versiDa` quando il primo verso viene dopo
l'ultimo.

Il `for` classico serve anche quando di un array ti interessa l'**indice** oltre
all'elemento, come con due array paralleli:

```js prova
const ids = ["txt-c", "txt-1", "txt-2"];
const sigle = ["Tc", "tb0", "T1"];
for (let i = 0; i < ids.length; i++) {
  console.log(`${ids[i]} = ${sigle[i]}`);
}
```

```text
txt-c = Tc
txt-1 = tb0
txt-2 = T1
```

`i` (da *indice*) va da 0 a `ids.length - 1`: la condizione è `i < ids.length`, con il «minore»
stretto. Scrivere `i <= ids.length` è un errore classico: l'ultimo giro chiederebbe `ids[3]`,
che non esiste, e otterresti `undefined`. Quando non ti serve l'indice, preferisci `for...of`:
è più corto e non puoi sbagliare i limiti.

## 7. Il ciclo `while`

Il terzo ciclo, `while` («finché»), ripete il blocco **finché** una condizione è vera. Non ha
un contatore suo: sei tu a dover far cambiare qualcosa nel blocco, perché prima o poi la
condizione diventi falsa.

```js prova
let carta = 1;
while (carta <= 3) {
  console.log(`c. ${carta}r`);
  carta++;
}
```

```text
c. 1r
c. 2r
c. 3r
```

Si usa quando non sai in anticipo quanti giri serviranno: per esempio, «risali di genitore in
genitore nel file TEI finché non trovi un `<app>`» (settimana 4). Per percorrere un array o
contare da un numero a un altro, `for...of` e `for` sono più chiari.

> **Attenzione: il ciclo infinito.** Se dimentichi `carta++`, la condizione resta vera per
> sempre e il ciclo non finisce mai. La pagina (o il riquadro) **si blocca**: non risponde ai
> clic, e dopo un po' Edge propone di chiuderla. Chiudi la scheda o la finestra, correggi il
> codice e riapri. Non è grave, ma è il motivo per cui, quando puoi, conviene `for...of`.

## 8. Dalle stringhe ai numeri

Gli attributi XML sono sempre stringhe: in `<l n="12">`, il valore di `n` è `"12"`. Per fare
conti, confronti di grandezza o cicli serve un numero. Ci sono due strumenti, con
comportamenti diversi.

**`Number(testo)`** trasforma l'intera stringa in numero, oppure, se la stringa non è un numero
**tutta intera**, restituisce `NaN`:

```js prova
console.log(Number("12"));
console.log(Number(" 7 "));
console.log(Number("2.5"));
console.log(Number("3b"));
console.log(Number("dodici"));
console.log(Number(""));
```

```text
12
7
2.5
NaN
NaN
0
```

Gli spazi intorno sono ignorati, i decimali accettati, tutto il resto dà `NaN`. Con una
eccezione insidiosa: la stringa vuota dà **0**, non `NaN`. Un `@n` vuoto diventerebbe il
verso zero, in silenzio.

**`parseInt(testo)`** («analizza un intero») legge le cifre **dall'inizio** della stringa e si
ferma al primo carattere che non è una cifra:

```js prova
console.log(parseInt("12"));
console.log(parseInt("3b"));
console.log(parseInt("2.5"));
console.log(parseInt("v. 12"));
console.log(parseInt(""));
```

```text
12
3
2
NaN
NaN
```

`parseInt("3b")` dà 3, ignorando la `b`; `parseInt("2.5")` dà 2, ignorando la parte decimale;
se la stringa non **comincia** con una cifra, dà `NaN`. È più tollerante di `Number`: utile
per leggere «12r» come 12, pericoloso se vuoi essere sicuro che il valore sia proprio un intero.

**Riconoscere `NaN`.** C'è un'ultima stranezza: `NaN` non è uguale a niente, **nemmeno a se
stesso**.

```js prova
const n = Number("dodici");
console.log(n === NaN);
console.log(Number.isNaN(n));
console.log(Number.isNaN(12));
```

```text
false
true
false
```

`n === NaN` è sempre falso: per sapere se un valore è `NaN` si usa **`Number.isNaN(valore)`**.

Mettendo insieme i pezzi: un numero di verso è valido se, dopo `trim()`, la stringa non è
vuota, `Number` non dà `NaN`, e il numero è intero, cioè `Number` e `parseInt` danno lo stesso
risultato (per `"2.5"` danno 2.5 e 2). È esattamente il controllo che ti chiede l'esercizio
`numeroVerso`.

> **Se vieni da Python.** `Number("12")` somiglia a `float("12")` e `parseInt` a `int(...)`,
> con una differenza di fondo: in Python `int("dodici")` lancia `ValueError`, in JavaScript
> `parseInt("dodici")` restituisce `NaN` senza protestare. Se vuoi un errore, lo devi lanciare
> tu, con `throw`.

## 9. Nel tuo codice

Nel repository dell'edizione del *Castello*, il file condiviso della piattaforma web
[`site/platform.js`](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/site/platform.js#L53-L60),
righe 53-60, contiene due piccole funzioni che lavorano sui percorsi dei file:

```js
function dirname(p){const i=p.lastIndexOf("/");return i<0?"":p.slice(0,i);}
function resolvePath(base,rel){ // base=dir repo-relative, rel=link relativo → path repo-relative normalizzato
  if(/^([a-z]+:)?\/\//i.test(rel)||rel.startsWith("#")||rel.startsWith("mailto:")) return null; // esterno/anchor
  const parts=(base?base.split("/"):[]).concat(rel.split("/"));
  const out=[];
  for(const p of parts){ if(p===""||p===".")continue; if(p===".."){out.pop();} else out.push(p); }
  return out.join("/");
}
```

Riga 53, `dirname`: dato un percorso come `"docs/schede/mani.md"`, restituisce la cartella,
`"docs/schede"`. `lastIndexOf("/")` è come `indexOf`, ma cerca l'**ultima** barra; se non ce
n'è nessuna dà `-1`, e allora (`i<0 ? "" : ...`) la funzione restituisce la stringa vuota;
altrimenti restituisce il pezzo dall'inizio fino alla barra esclusa, con `slice`.

Righe 54-60, `resolvePath`: unisce la cartella di partenza e un link relativo, e risolve i `..`
(«cartella superiore»). Riga per riga:

- riga 55: se il link è esterno (`https://...`), un'ancora (`#...`) o un indirizzo email,
  restituisce `null`, «niente da risolvere». La prima condizione è un'**espressione
  regolare** (il pezzo fra le barre `/.../`), un linguaggio per descrivere schemi di testo
  che non vediamo in questo corso; le altre due sono `startsWith` uniti da `||`;
- riga 56: spezza con `split("/")` sia la cartella sia il link e mette i pezzi in un unico
  array (`concat` attacca due array). Se `base` è vuota (falsy), usa l'array vuoto `[]`;
- riga 57: un **accumulatore**, l'array vuoto `out`;
- riga 58: un `for...of` sui pezzi. Se il pezzo è vuoto o `"."` lo salta (`continue` vuol dire
  «passa subito al giro dopo»); se è `".."` toglie l'ultimo elemento di `out` con `pop()`, il
  contrario di `push`; altrimenti lo aggiunge con `push`;
- riga 59: rimette insieme i pezzi con `join("/")`.

Prova a seguirla a mano con `base = "docs/schede"` e `rel = "../img/carta.png"`: i pezzi sono
`docs`, `schede`, `..`, `img`, `carta.png`; `out` diventa `[docs]`, `[docs, schede]`, `[docs]`,
`[docs, img]`, `[docs, img, carta.png]`; il risultato è `"docs/img/carta.png"`. È lo schema
«accumulatore + ciclo + join» di questa lezione, usato per un lavoro vero. L'unico appunto è
di forma: tutto su una riga, senza graffe dopo i due `if`, si legge a fatica. Sono le stesse
istruzioni che scriveresti tu, compresse.

## 10. Gli esercizi di oggi

Nella sezione `G4` di `esercizi.js`.

### Esercizio 1 · `versiDa`

`versiDa(5, 8)` restituisce `[5, 6, 7, 8]`: tutti i numeri di verso dal primo all'ultimo,
compresi. Se il primo è maggiore dell'ultimo, l'array vuoto.

<details>
<summary>Suggerimento 1</summary>

Un accumulatore array (vuoto prima del ciclo), un `for` classico che va da `primo` a `ultimo`
compreso (attenzione a `<` e `<=`), un `push` a ogni giro, `return` dopo il ciclo. Il caso
«primo maggiore di ultimo» non richiede un `if`: rileggi il paragrafo 6.
</details>

<details>
<summary>Suggerimento 2 (scheletro)</summary>

```js
  const versi = [];
  for (let n = ___; n ___ ultimo; n++) {
    versi.push(___);
  }
  return versi;
```
</details>

### Esercizio 2 · `quanteVolte`

`quanteVolte(["#pen1", "#pen2", "#pen1"], "#pen1")` restituisce 2: quante volte il valore
cercato compare nell'array. Il confronto è esatto.

<details>
<summary>Suggerimento</summary>

Un contatore con `let` che parte da 0, un `for...of` sulle voci, un `if` con `===` dentro il
ciclo, `return` del contatore dopo il ciclo. È il primo esempio di «costruire un risultato» nel
paragrafo 5.
</details>

### Esercizio 3 · `elencoLeggibile`

Unisce le voci in un elenco da leggere ad alta voce: `["Tc", "Tb0", "T1"]` → `"Tc, Tb0 e T1"`.
Le voci sono separate da virgole, tranne le ultime due, unite da « e ». Con una voce sola,
la voce; con nessuna, la stringa vuota.

<details>
<summary>Suggerimento 1</summary>

Prima i due casi particolari, con `return` anticipati: lunghezza 0 e lunghezza 1. Poi il caso
generale: tutte le voci tranne l'ultima, unite con `", "`, più `" e "`, più l'ultima voce.
Rileggi il paragrafo 4.
</details>

<details>
<summary>Suggerimento 2 (scheletro del caso generale)</summary>

```js
  const primeVoci = voci.slice(0, ___);
  return primeVoci.join(___) + " e " + voci.___;
```
</details>

### Esercizio 4 · `numeroVerso`

Riceve il valore di `@n` di un verso (una stringa) e restituisce il numero: `"12"` → `12`,
`" 7 "` → `7`. Se la stringa non è un numero intero (`""`, `"dodici"`, `"3b"`, `"2.5"`) lancia
un errore il cui messaggio contiene «numero di verso non valido».

<details>
<summary>Suggerimento 1</summary>

Rileggi la fine del paragrafo 8: tre controlli da unire con `||` in un solo `if`, che lancia
l'errore. Se nessuno scatta, restituisci il numero.
</details>

<details>
<summary>Suggerimento 2 (scheletro)</summary>

```js
  const testo = n.trim();
  const numero = Number(testo);
  if (testo === "" || Number.isNaN(___) || numero !== parseInt(___)) {
    throw new Error(`numero di verso non valido: "${n}"`);
  }
  return ___;
```
</details>

**Come verificare:** pagina di verifica, «Settimana 1 · Primi passi», giorno 4. Se la pagina
non risponde più dopo che hai premuto Verifica, probabilmente hai scritto un ciclo infinito
(in `versiDa`, controlla che il contatore cresca): chiudi la scheda, correggi, salva e riapri
l'indirizzo della verifica.

## 11. Verifica e diario

1. Che cosa restituisce `["Tc", "Tb0", "T1"].indexOf("Tb1")`? E perché proprio quel valore?
2. Come mai si può fare `push` su un array dichiarato con `const`?
3. Dove si dichiara l'accumulatore di un ciclo, e perché non dentro?
4. Che cosa danno `Number("12r")` e `parseInt("12r")`?

<details>
<summary>Risposte</summary>

1. `-1`: `"Tb1"` non c'è. Si usa `-1` perché non può essere un indice vero (gli indici partono
   da 0).
2. Perché `const` vieta di dare al nome un altro array, non di cambiare il contenuto
   dell'array.
3. Prima del ciclo: se fosse dentro, verrebbe rimesso al valore iniziale a ogni giro.
4. `NaN` (la stringa non è tutta un numero) e `12` (`parseInt` legge le cifre iniziali e si
   ferma alla `r`).
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md), alla voce «Settimana 1 · G4». Domani è il
giorno del mini-progetto: se qualcosa di oggi non ti è chiaro, annotalo, perché lo userai.
