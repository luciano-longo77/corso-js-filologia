# Settimana 1 · Giorno 3 · Confronti, decisioni e funzioni

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- confrontare due valori con `===`, `!==`, `<`, `>`, `<=`, `>=`, e perché in JavaScript non si
  usa `==`;
- far prendere al codice strade diverse con `if`, `else if`, `else`;
- combinare più condizioni con `&&` (e), `||` (o), `!` (non), e che cosa sono i valori
  «falsy»;
- scrivere funzioni più complete: valori predefiniti dei parametri, più `return`, funzioni
  freccia, la consegna in un commento JSDoc;
- fermare una funzione con un errore chiaro: `throw new Error(...)`.

Ieri hai imparato a smontare le stringhe. Oggi il codice comincia a **decidere**: se la sigla
comincia con «Tb» è una cosa, se comincia con «T» un'altra; se la mano non è dichiarata, si
dice «sconosciuta» invece di bloccarsi. È il passo che trasforma una sequenza di istruzioni in
un programma che reagisce ai dati, e i dati di un'edizione genetica sono pieni di casi
particolari.

---

## 1. Le domande: gli operatori di confronto

Un **confronto** è una domanda che ha per risposta un booleano, `true` o `false`:

```js prova
const versi = 18;
console.log(versi > 10);
console.log(versi < 10);
console.log(versi >= 18);
console.log(versi <= 17);
console.log(versi === 18);
console.log(versi !== 18);
```

```text
true
false
true
false
true
false
```

| Operatore | Domanda |
|---|---|
| `a === b` | `a` è uguale a `b`? |
| `a !== b` | `a` è diverso da `b`? |
| `a < b`, `a > b` | `a` è minore (maggiore) di `b`? |
| `a <= b`, `a >= b` | `a` è minore (maggiore) **o uguale** a `b`? |

L'uguaglianza si scrive con **tre** segni `=`. Ricorda: uno solo (`=`) è l'assegnazione, «da
adesso questo nome vale questo»; tre (`===`) sono la domanda «sono uguali?». Confonderli è uno
degli errori più comuni: `if (fase = "T1")` non chiede niente, *assegna* `"T1"` a `fase`.

I confronti funzionano anche fra stringhe. L'uguaglianza è **esatta**, carattere per carattere,
maiuscole comprese:

```js prova
console.log("Tb0" === "Tb0");
console.log("Tb0" === "tb0");
console.log("Tb0" === "Tb0 ");
```

```text
true
false
false
```

Le ultime due righe sono il motivo per cui ieri hai scritto `normalizzaSigla`: per JavaScript
`"tb0"` e `"Tb0 "` (con uno spazio in fondo) non sono `"Tb0"`. Prima di confrontare sigle che
vengono da un file, conviene pulirle.

`<` e `>` fra stringhe confrontano l'ordine dei caratteri, uno per uno da sinistra, un po' come
l'ordine alfabetico ma con due sorprese:

```js prova
console.log("Tb0" < "Tb1");
console.log("Tb0" < "tb0");
console.log("10" < "9");
console.log(10 < 9);
```

```text
true
true
true
false
```

Le maiuscole vengono **prima** di tutte le minuscole, e le cifre si confrontano come caratteri:
`"10"` viene prima di `"9"` perché il carattere `1` viene prima del carattere `9`, come
«abaco» viene prima di «bue». Per confrontare numeri, assicurati che siano **numeri**, non
stringhe di cifre. (Per ordinare parole italiane come in un dizionario c'è un metodo apposta,
`localeCompare`: settimana 2.)

## 2. Perché `===` e non `==`

In molto codice troverai anche `==` (due uguali) e `!=`. Esistono, ma **nel corso non si
usano**. Ecco perché:

```js prova
console.log("12" == 12);
console.log(0 == "");
console.log(null == undefined);
console.log("12" === 12);
console.log(0 === "");
```

```text
true
true
true
false
false
```

`==` prima di confrontare cerca di **convertire** i due valori allo stesso tipo, con regole
complicate: così la stringa `"12"` risulta uguale al numero 12, e zero risulta uguale alla
stringa vuota. `===` invece non converte niente: valori di tipo diverso sono sempre diversi.

Può sembrare che `==` sia più comodo. Non lo è: nasconde gli errori. Se il valore di `@n` di
un verso (che è la stringa `"12"`) ti risulta uguale al numero 12, non ti accorgi che stai
lavorando con una stringa, e il problema salta fuori più avanti, dove è più difficile da
trovare (per esempio, `"12" + 1` fa `"121"`). Con `===` te ne accorgi subito, perché il
confronto risponde `false`. Regola semplice: **sempre `===` e `!==`**.

> **Se vieni da Python.** Il `==` di Python si comporta come il `===` di JavaScript: in Python
> `"12" == 12` è `False`. Quindi, passando a JavaScript, aggiungi un `=`.

## 3. Decidere: `if`, `else if`, `else`

L'istruzione **`if`** («se») esegue un blocco di codice solo se una condizione è vera:

```js prova
const sigla = "T1";

if (sigla === "Tc") {
  console.log("è il testo critico");
} else {
  console.log("è una fase dell'autografo");
}
console.log("fine");
```

```text
è una fase dell'autografo
fine
```

La forma:

- `if`, poi la condizione **fra parentesi tonde**;
- il blocco da eseguire se è vera, **fra graffe**;
- facoltativo, `else` («altrimenti») con il blocco da eseguire se è falsa;
- dopo, il programma continua normalmente: `fine` si stampa in ogni caso.

Quando le strade sono più di due, si concatenano con **`else if`**:

```js prova
const sigla = "Tb1";

if (sigla === "Tc") {
  console.log("testo critico");
} else if (sigla.startsWith("Tb")) {
  console.log("stessa campagna della prima stesura");
} else if (sigla.startsWith("T")) {
  console.log("campagna distinta");
} else {
  console.log("sigla sconosciuta");
}
```

```text
stessa campagna della prima stesura
```

JavaScript prova le condizioni **in ordine, dall'alto**, ed esegue il blocco della **prima**
che risulta vera; tutte le altre le salta, anche se sarebbero vere. Qui conta: `"Tb1"` comincia
sia con `"Tb"` sia con `"T"`. Se le due condizioni fossero in ordine inverso, ogni `Tb…`
finirebbe fra le «campagne distinte». Regola: **i casi particolari prima di quelli generali**.

**Prova tu.** Cambia `sigla` in `"Tc"`, `"T2"`, `"X1"`, ed esegui ogni volta. Poi scambia di
posto i due `else if` e prova di nuovo con `"Tb1"`.

> **Le graffe.** Se il blocco ha una sola istruzione, JavaScript permette di omettere le graffe
> (`if (x) return y;`): lo vedrai nel codice degli altri, anche nel tuo. Nel corso le mettiamo
> sempre: un'istruzione aggiunta dopo, senza graffe, finirebbe fuori dall'`if` senza che te ne
> accorga.

## 4. Combinare condizioni: `&&`, `||`, `!`

Tre operatori **logici** combinano i booleani:

- `a && b` (si legge «e»): vero se **entrambi** sono veri;
- `a || b` (si legge «o»): vero se **almeno uno** è vero;
- `!a` (si legge «non»): rovescia: vero se `a` è falso, e viceversa.

```js prova
const anno = 1931;
console.log(anno >= 1930 && anno <= 1932);

const id = "#txt-c";
console.log(id === "txt-c" || id === "#txt-c");

const descrizione = "Tb1, correzioni nella stessa campagna";
console.log(!descrizione.includes("matita"));
```

```text
true
true
true
```

- La prima riga chiede: l'anno è fra il 1930 e il 1932, estremi compresi? Servono due
  confronti uniti da `&&`. (Non si può scrivere `1930 <= anno <= 1932` come in matematica: in
  JavaScript non fa quello che pensi.)
- La seconda: l'id è `txt-c` con o senza cancelletto?
- La terza: la descrizione **non** nomina la matita?

Un dettaglio che diventa importante: `&&` e `||` si fermano appena conoscono la risposta. In
`a && b`, se `a` è falso il risultato è comunque falso, e `b` **non viene nemmeno valutato**.
Questo permette di proteggersi dall'errore di ieri:

```js prova
const medium = undefined;
console.log(medium !== undefined && medium.startsWith("matita"));
```

```text
false
```

Poiché `medium !== undefined` è falso, JavaScript non esegue `medium.startsWith(...)`, che
avrebbe dato `TypeError: Cannot read properties of undefined`. È il primo modo per controllare
un valore prima di usarlo.

## 5. Vero e falso «per somiglianza»: i valori falsy

Nella condizione di un `if` puoi mettere qualsiasi valore, non solo un booleano. JavaScript lo
tratta come falso se è uno di questi sei, detti **falsy** («che sanno di falso»):

- `false`
- `0`
- `""` (la stringa vuota)
- `null`
- `undefined`
- `NaN`

Tutti gli altri valori sono trattati come veri (si dicono *truthy*): ogni numero diverso da
zero, ogni stringa non vuota (anche `"0"` e `" "`), e tutto il resto.

```js prova
function descriviMano(medium) {
  if (!medium) {
    return "mano non dichiarata";
  }
  return `mano a ${medium}`;
}

console.log(descriviMano("matita"));
console.log(descriviMano(""));
console.log(descriviMano(undefined));
console.log(descriviMano(null));
```

```text
mano a matita
mano non dichiarata
mano non dichiarata
mano non dichiarata
```

`if (!medium)` si legge «se `medium` non c'è»: in una riga sola copre la stringa vuota,
`undefined` e `null`. È il controllo più comune in JavaScript, e lo userai nell'esercizio
`tipoDiStrumento`. Una sola cautela: anche `0` è falsy. Se un valore può essere legittimamente
zero (zero varianti, zero cassature), non controllarlo con `if (!n)`, perché zero verrebbe
trattato come «mancante»: usa un confronto esplicito, come `n === undefined`.

## 6. Una forma breve: l'operatore `? :`

Per scegliere fra **due valori** c'è una forma compatta di `if`/`else`, l'operatore
**condizionale** (detto anche *ternario*, perché ha tre parti):

```js prova
const n = 1;
const parola = n === 1 ? "variante" : "varianti";
console.log(`${n} ${parola}`);
```

```text
1 variante
```

Si legge: «se `n === 1`, allora `"variante"`, altrimenti `"varianti"`». È la stessa cosa di:

```js
let parola;
if (n === 1) {
  parola = "variante";
} else {
  parola = "varianti";
}
```

È comodo per scelte brevi come questa. Per tutto il resto, `if` è più leggibile. Lo devi
saper **leggere**, perché il codice scritto dall'AI ne fa grande uso, anche a catena (lo vedrai
nel paragrafo 9).

## 7. Le funzioni, più a fondo

Dal giorno 1 scrivi funzioni con `function`, parametri e `return`. Oggi aggiungiamo quattro
cose.

### Più `return`, e il `return` anticipato

Una funzione può avere più `return`: il primo che viene eseguito la **chiude**, e le righe dopo
non vengono eseguite. Questo permette di trattare subito i casi particolari e lasciare il caso
normale in fondo:

```js prova
function etichettaFase(sigla) {
  if (sigla === "Tc") {
    return "testo critico";
  }
  if (sigla === "Tb0") {
    return "prima stesura";
  }
  return `fase ${sigla}`;
}

console.log(etichettaFase("Tc"));
console.log(etichettaFase("Tb0"));
console.log(etichettaFase("T1"));
```

```text
testo critico
prima stesura
fase T1
```

Dopo un `return` dentro un `if` non serve l'`else`: se la condizione era vera, la funzione è
già finita.

### Parametri mancanti e valori predefiniti

Se chiami una funzione con meno argomenti dei parametri, quelli mancanti valgono `undefined`.
Nessun errore, ed è proprio questo il pericolo:

```js prova
function etichettaVerso(n, prefisso) {
  return `${prefisso} ${n}`;
}
console.log(etichettaVerso(3, "vv."));
console.log(etichettaVerso(3));
```

```text
vv. 3
undefined 3
```

Per dare a un parametro un **valore predefinito**, cioè il valore da usare quando l'argomento
manca, lo scrivi nella firma con `=`:

```js prova
function etichettaVerso(n, prefisso = "v.") {
  return `${prefisso} ${n}`;
}
console.log(etichettaVerso(3));
console.log(etichettaVerso(3, "vv."));
```

```text
v. 3
vv. 3
```

È esattamente l'esercizio 4 di oggi.

### Le funzioni freccia

C'è un secondo modo di scrivere le funzioni, più breve, molto usato nel codice moderno e
dall'AI: la **funzione freccia** (*arrow function*), per via del segno `=>`.

```js prova
const raddoppia = (numero) => numero * 2;
const puntatore = (id) => "#" + id;
const sigla = (lettera, numero) => {
  const s = lettera + numero;
  return s;
};

console.log(raddoppia(21));
console.log(puntatore("txt-1"));
console.log(sigla("Tb", 1));
```

```text
42
#txt-1
Tb1
```

Si legge «la funzione che riceve `numero` e restituisce `numero * 2`». Le regole:

- a sinistra di `=>` i parametri fra parentesi (con un solo parametro le parentesi si possono
  omettere: `numero => numero * 2`, come in `cap=s=>...` che hai visto ieri);
- a destra, se c'è **una sola espressione**, quella è il valore restituito, **senza** scrivere
  `return`;
- se servono più istruzioni, si mettono le graffe, e allora il `return` torna obbligatorio;
- la funzione si salva in una variabile con `const`, e si chiama con il nome, come le altre.

Per gli esercizi usiamo sempre `function` (la pagina di verifica cerca le funzioni scritte
così). Le frecce le userai moltissimo dalla settimana 2, dove si passano funzioni brevi ad
altre funzioni; per ora ti basta riconoscerle.

### La consegna: i commenti JSDoc

Ogni funzione degli esercizi è preceduta da un commento che comincia con `/**` (due
asterischi). È un commento **JSDoc**, il formato standard per documentare una funzione in
JavaScript. Spesso contiene delle righe che cominciano con `@`:

```js
/**
 * Restituisce l'etichetta di un verso.
 *
 * @param {number} n          il numero del verso
 * @param {string} prefisso   il prefisso, "v." se non viene dato
 * @returns {string}          per esempio "v. 3"
 */
function etichettaVerso(n, prefisso = "v.") {
  return `${prefisso} ${n}`;
}
```

- `@param {tipo} nome descrizione` descrive un parametro;
- `@returns {tipo}` descrive il valore restituito.

JavaScript lo ignora, come ogni commento; VS Code invece lo legge: se passi il mouse sul nome
della funzione, ovunque sia usata, ti mostra la descrizione. Quando scrivi funzioni tue,
documentale così: tra sei mesi sarai tu a ringraziarti.

> **Se vieni da Python.** JSDoc fa il lavoro delle docstring e delle annotazioni di tipo
> (`def f(n: int) -> str:`) insieme. Le funzioni freccia somigliano a `lambda`, ma possono
> contenere un blocco intero.

## 8. Fermarsi con un errore: `throw`

A volte una funzione riceve un valore con cui non può lavorare: una sigla che non esiste, un
numero negativo di versi. Che cosa deve fare? Restituire qualcosa a caso sarebbe la scelta
peggiore: il valore sbagliato prosegue nel programma e il problema compare altrove, magari come
una casella vuota in un grafico. Meglio **fermarsi subito, dicendo perché**:

```js prova errore
function quanteCarte(n) {
  if (n < 0) {
    throw new Error(`il numero di carte non può essere negativo: ${n}`);
  }
  return `${n} carte`;
}

console.log(quanteCarte(4));
console.log(quanteCarte(-1));
console.log("questa riga non viene eseguita");
```

```text
4 carte
✗ Error: il numero di carte non può essere negativo: -1
```

- `new Error("messaggio")` crea un **errore** con il tuo messaggio;
- `throw` lo **lancia**: la funzione si ferma immediatamente, e con lei tutto il codice che
  l'ha chiamata, fino a chi è in grado di gestire l'errore (lo impareremo nella settimana 5;
  per ora nessuno lo gestisce, e il programma si ferma);
- il messaggio compare dove compaiono gli errori: in rosso nel riquadro, nella console di Edge
  come `Uncaught Error: ...` (*uncaught*, «non catturato»), e nella pagina di verifica.

Scrivi messaggi che dicano **che cosa** non va e **con quale valore**: «il numero di carte non
può essere negativo: -1» è utile, «errore» no. Mettere il valore nel messaggio, con un template
literal, ti fa risparmiare molto tempo quando l'errore salta fuori da un file con trenta
luoghi varianti.

Lo conosci già: `throw new Error("tocca a te")` è il segnaposto degli esercizi. È un errore
lanciato apposta, che la pagina di verifica riconosce dal messaggio.

> **Se vieni da Python.** `throw new Error("...")` è il `raise ValueError("...")` di Python.
> Le guardie TEI del tuo codice Python fanno la stessa scelta: davanti a un dato che non
> torna, si fermano e lo dicono, invece di andare avanti in silenzio.

## 9. Nel tuo codice

Nel visualizzatore dell'indice d'impatto,
[`tools/3-visualizzatore-indice.html`](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L112-L114),
righe 112-114, tre funzioni trasformano un numero fra 0 e 1 in una fascia:

```js
const nBandOf=x=> x>=0.85?"critica": x>=0.65?"alta": x>=0.45?"media":"bassa";
const aBandOf=x=> x>=0.80?"alta": x>=0.55?"media":"bassa";
const impactBand=I=> I<0.50?"impact-low": I<0.66?"impact-medium": I<0.82?"impact-high":"impact-critical";
```

Adesso hai tutti i pezzi per leggerle. Sono funzioni freccia con un solo parametro (`x`, o `I`)
e una sola espressione: una **catena** di operatori `? :`. La prima, riscritta con `if`:

```js
function nBandOf(x) {
  if (x >= 0.85) {
    return "critica";
  } else if (x >= 0.65) {
    return "alta";
  } else if (x >= 0.45) {
    return "media";
  } else {
    return "bassa";
  }
}
```

Nota l'**ordine**: si parte dalla soglia più alta. Un valore di 0.9 è anche `>= 0.65` e
`>= 0.45`, ma la prima condizione vera vince: è la regola dei casi particolari prima di quelli
generali (paragrafo 3). Se le soglie fossero in ordine crescente, tutto ciò che supera 0.45
risulterebbe «media». La versione compatta è corretta ma difficile da controllare a colpo
d'occhio; quella con `if` è più lunga e si verifica riga per riga. Quando chiedi del codice
all'AI, puoi chiederle esplicitamente la seconda forma.

Nello stesso repository dell'edizione, il visualizzatore del modello del testo
[`tei-model/text/output/textmodel_viewer.html`](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/tei-model/text/output/textmodel_viewer.html#L376-L378),
righe 376-378, dopo aver preparato il termine di ricerca (l'hai visto ieri), fa:

```js
    if(!term)return;
```

«Se il termine non c'è, esci.» Dopo `trim()`, una casella che contiene solo spazi dà la
stringa vuota, che è falsy: la funzione si ferma prima di cercare il nulla in tutto il
documento. Un `return` anticipato con un controllo falsy, esattamente come nel paragrafo 5.

Infine, nel repository dell'edizione, lo script della cartulazione
[`Micro-commits/MC-1/output/cartulazione/script.js`](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/Micro-commits/MC-1/output/cartulazione/script.js#L93-L107),
righe 93-107, sceglie fra la vista dettagliata e quella compatta:

```js
        function setView(mode) {
            const container = document.getElementById('timeline');
            const detailBtn = document.getElementById('viewDetail');
            const compactBtn = document.getElementById('viewCompact');

            if (mode === 'compact') {
                container.classList.add('compact');
                compactBtn.classList.add('active');
                detailBtn.classList.remove('active');
            } else {
                container.classList.remove('compact');
                detailBtn.classList.add('active');
                compactBtn.classList.remove('active');
            }
        }
```

Le righe con `document` e `classList` sono della settimana 3. Ma la struttura la riconosci:
una funzione con un parametro, tre `const`, un `if` con `===` (tre uguali, bene) e un `else`.
Qui il codice è scritto largo, una cosa per riga: confrontalo con le righe 112-114 di prima
e chiediti quale dei due capiresti meglio fra un anno.

## 10. Gli esercizi di oggi

Nella sezione `G3` di `esercizi.js`.

### Esercizio 1 · `eCritico`

Restituisce `true` se l'id è quello del testo critico, `txt-c`, scritto con o senza `#`;
altrimenti `false`. Il confronto è esatto: `"TXT-C"` non va bene.

<details>
<summary>Suggerimento</summary>

Un confronto produce già `true` o `false`: non serve un `if`. Ti servono due confronti con
`===`, uniti dall'operatore «o». È la seconda riga del primo esempio del paragrafo 4.
</details>

### Esercizio 2 · `tipoDiStrumento`

Riceve il valore di `@medium` di una mano (`"inchiostro-nero"`, `"matita-grigia"`…) e
restituisce `"inchiostro"`, `"matita"`, `"dattiloscritto"` oppure `"sconosciuto"`. Leggi bene
la consegna: deve reggere anche quando il valore manca (`""`, `undefined`, `null`), come in
`AuIn5`, che non dichiara mani.

<details>
<summary>Suggerimento 1</summary>

Una catena `if` / `else if` / `else`. Il **primo** caso da controllare è il valore mancante:
se lo controlli dopo, `medium.startsWith(...)` su `undefined` ti dà l'errore del giorno 2.
Rileggi l'esempio `descriviMano` del paragrafo 5.
</details>

<details>
<summary>Suggerimento 2 (scheletro)</summary>

```js
  if (!medium) {
    return "sconosciuto";
  } else if (medium.startsWith(___)) {
    return "inchiostro";
  } else if (___) {
    return "matita";
  } else if (medium === ___) {
    return "dattiloscritto";
  } else {
    return ___;
  }
```
</details>

### Esercizio 3 · `quante`

`quante(7, "variante", "varianti")` restituisce `"7 varianti"`; con 1 usa la forma singolare
(`"1 variante"`); con 0 il plurale (`"0 luoghi"`). Con un numero negativo deve **lanciare un
errore** il cui messaggio contenga «non può essere negativo».

<details>
<summary>Suggerimento 1</summary>

Prima il caso d'errore, con `throw new Error(...)` (paragrafo 8). Poi il caso del singolare,
con un `return` anticipato. In fondo il caso generale.
</details>

<details>
<summary>Suggerimento 2 (scheletro)</summary>

```js
  if (n < 0) {
    throw new Error(`il numero non può essere negativo: ${n}`);
  }
  if (n === ___) {
    return `${n} ${___}`;
  }
  return ___;
```
</details>

### Esercizio 4 · `etichettaVerso`

`etichettaVerso(3)` → `"v. 3"`; `etichettaVerso(12, "vv.")` → `"vv. 12"`. La firma con il valore
predefinito è già scritta nel file: guarda la prima riga della funzione. Manca solo il corpo.

<details>
<summary>Suggerimento</summary>

Un template literal con il prefisso, uno spazio e il numero. È l'esempio del paragrafo 7.
</details>

**Come verificare:** pagina di verifica, «Settimana 1 · Primi passi», giorno 3. Per
`tipoDiStrumento` ci sono due test separati, uno per i valori normali e uno per i valori
mancanti: se il primo è ✓ e il secondo ✗ con *Cannot read properties of undefined*, il
controllo del valore mancante manca o è nel posto sbagliato.

## 11. Verifica e diario

1. Che cosa restituisce `"12" === 12`? E `"12" == 12`? Quale dei due operatori usi, e perché?
2. In una catena di `else if`, che cosa succede se due condizioni sono vere?
3. Quali di questi valori sono falsy: `0`, `"0"`, `""`, `" "`, `null`, `"false"`?
4. Che differenza c'è fra `return` e `throw new Error(...)`?

<details>
<summary>Risposte</summary>

1. `false` e `true`. Si usa `===`, che non converte i tipi: così ti accorgi subito quando un
   numero ti arriva come stringa.
2. Viene eseguito solo il blocco della **prima** condizione vera, dall'alto. Per questo i casi
   particolari vanno prima di quelli generali.
3. Solo `0`, `""` e `null`. `"0"`, `" "` e `"false"` sono stringhe non vuote, quindi truthy.
4. `return` chiude la funzione consegnando un risultato a chi l'ha chiamata; `throw` la chiude
   con un errore, che ferma anche chi l'ha chiamata e mostra il messaggio.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md), alla voce «Settimana 1 · G3».
