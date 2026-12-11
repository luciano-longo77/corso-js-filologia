# Settimana 7 · Giorno 2 · Le scale: dai dati ai pixel

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- che cos'è una **scala** e perché ogni grafico ne ha almeno due;
- scrivere una scala lineare con una proporzione, e capovolgerla per l'asse verticale;
- scrivere una **funzione che restituisce una funzione**, e che cosa «ricorda» la funzione restituita;
- dividere lo spazio in bande uguali per dati a categorie (file, fasi, mani);
- usare `Math.max`, `Math.min`, `Math.ceil` e `Math.round`, anche su un array con lo spread;
- disegnare un asse con le sue tacche, e lasciare i margini per le etichette.

Ieri hai disegnato con numeri scelti da te: la casella a 10, la linea a 80. Nei grafici
veri i numeri vengono dai dati: AuIn5 ha 62 interventi, AuIn1 ne ha 7; il corpus va dal
1930 al 1932. Nessuno di questi numeri è una coordinata. Oggi costruiamo il ponte fra i
due mondi: le **scale**. È la lezione più «matematica» della settimana, ma la matematica
è una sola: la proporzione delle medie.

---

## 1. Il problema: i dati non sono pixel

Vogliamo un grafico a barre degli interventi (aggiunte più cassature) dei sei specimen.
I valori, presi dal catalogo, sono:

| File | AuIn1 | AuIn2 | AuIn2_2 | AuIn3 | AuIn4 | AuIn5 |
|---|---:|---:|---:|---:|---:|---:|
| Interventi | 7 | 9 | 7 | 12 | 7 | 62 |

Il grafico è alto 200 unità. Quanto deve essere alta la barra di AuIn3? Non 12: con 12
unità sarebbe un francobollo, e AuIn5, con 62, sarebbe a un terzo dell'altezza. Quello
che vogliamo è che **la barra più alta occupi tutto lo spazio**, e le altre in
proporzione. Se 62 corrisponde a 200, 12 corrisponde a 12 × 200 / 62, cioè circa 38,7.

Hai appena fatto una scala. Una scala è una funzione che prende un valore dei **dati**
(il *dominio*: qui da 0 a 62) e restituisce un valore del **disegno** (l'*intervallo*,
in inglese *range*: qui da 0 a 200 unità). Ogni grafico ne ha almeno due: una per
l'asse orizzontale, una per quello verticale.

```js prova
const massimo = 62;
const altezza = 200;
for (const valore of [7, 9, 7, 12, 7, 62]) {
  console.log(valore, "→", valore * altezza / massimo);
}
```

```text
7 → 22.580645161290324
9 → 29.032258064516128
7 → 22.580645161290324
12 → 38.70967741935484
7 → 22.580645161290324
62 → 200
```

I numeri con tanti decimali non sono un problema: SVG accetta coordinate con la virgola
(il punto, in JavaScript), e il browser li disegna con precisione. Arrotondare serve
solo quando i numeri vanno letti da una persona.

## 2. La proporzione generale

Il caso di prima era semplice perché dominio e intervallo partivano entrambi da 0. In
generale il dominio va da `d0` a `d1` e l'intervallo da `r0` a `r1`. Per esempio, una
linea del tempo: il dominio va dal 1930 al 1933, e l'intervallo dal pixel 70 (dopo le
etichette) al pixel 370. Dove va il 1931?

Il ragionamento è in due passi.

1. **Quanto sta avanti il valore nel dominio, in proporzione?** Il 1931 è a 1 anno da
   1930 su 3: `(valore - d0) / (d1 - d0)` = 1/3. È un numero fra 0 (all'inizio) e 1
   (alla fine).
2. **Lo stesso cammino nell'intervallo.** L'intervallo è lungo `r1 - r0` = 300; un terzo
   è 100; partendo da `r0` = 70 si arriva a 170.

Tutto insieme:

```text
r0 + (valore - d0) / (d1 - d0) * (r1 - r0)
```

```js prova
const [d0, d1] = [1930, 1933];
const [r0, r1] = [70, 370];
for (const anno of [1930, 1931, 1932, 1933]) {
  console.log(anno, r0 + (anno - d0) / (d1 - d0) * (r1 - r0));
}
```

```text
1930 70
1931 170
1932 270
1933 370
```

La prima riga usa la destrutturazione della settimana 2 per dare due nomi in un colpo
solo: `const [d0, d1] = [1930, 1933]` vuol dire «`d0` è il primo elemento, `d1` il
secondo».

## 3. Capovolgere l'asse verticale

Ieri: in SVG la `y` cresce **verso il basso**. In un grafico a barre, invece, lo zero
sta in basso e i valori grandi in alto. Bisogna capovolgere. Con la formula generale
non serve nessun trucco: basta dare l'intervallo **al contrario**, `r0` = 200 (il fondo
del grafico, dove va lo 0) e `r1` = 0 (la cima, dove va il massimo).

```js prova
const [d0, d1] = [0, 62];
const [r0, r1] = [200, 0];
for (const valore of [0, 31, 62]) {
  console.log(valore, r0 + (valore - d0) / (d1 - d0) * (r1 - r0));
}
```

```text
0 200
31 100
62 0
```

Lo 0 va a 200 (in fondo), il massimo a 0 (in cima), la metà a metà. Questo numero è
la `y` del **lato superiore** della barra. E l'altezza della barra? È la distanza fra
il lato superiore e il fondo: `y(0) - y(valore)`. Per 31: 200 − 100 = 100.

Disegniamolo, con tre barre:

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
function creaElemento(nome, attributi = {}, testo) {
  const el = document.createElementNS(SVG_NS, nome);
  for (const [chiave, valore] of Object.entries(attributi)) el.setAttribute(chiave, valore);
  if (testo !== undefined) el.textContent = testo;
  return el;
}

const y = valore => 200 + (valore - 0) / (62 - 0) * (0 - 200);
const svg = creaElemento("svg", { viewBox: "0 0 200 210", width: 200, height: 210 });
const valori = [12, 31, 62];
for (let i = 0; i < valori.length; i++) {
  svg.append(creaElemento("rect", {
    x: 20 + i * 60, y: y(valori[i]), width: 40, height: y(0) - y(valori[i]), fill: "#3f6fb0",
  }));
}
svg.append(creaElemento("line", { x1: 10, y1: 200, x2: 190, y2: 200, stroke: "currentColor" }));
palco.append(svg);
console.log(valori.map(v => y(v)));
```

```text
[161.29032258064515, 100, 0]
```

Tre barre che poggiano sulla stessa linea di fondo, la terza alta quanto tutto il
grafico. Nota la prima riga dopo `creaElemento`: ho scritto la scala come una funzione
freccia, `y`, che riceve un valore e restituisce la coordinata. È comodo: `y(valori[i])`
si legge «la y del valore». Ma i numeri 0, 62, 200 e 0 sono scritti dentro la funzione:
per un altro grafico andrebbe riscritta. Il prossimo passo è farla costruire da
un'altra funzione.

**Prova tu.** Cambia l'ultimo valore da 62 a 40 ed esegui: la terza barra non arriva più
in cima, perché la scala è ancora tarata su 62. Domani il massimo lo calcoleremo dai dati.

## 4. Una funzione che restituisce una funzione

Ecco la scala lineare scritta una volta per tutte:

```js prova
function scalaLineare([d0, d1], [r0, r1]) {
  return valore => r0 + (valore - d0) / (d1 - d0) * (r1 - r0);
}

const y = scalaLineare([0, 62], [200, 0]);
const x = scalaLineare([1930, 1933], [70, 370]);
console.log(y(31), y(62));
console.log(x(1931), x(1932.5));
console.log(typeof y);
```

```text
100 0
170 320
function
```

Leggila con calma, perché qui c'è un'idea nuova.

- I parametri sono scritti **fra quadre**: `scalaLineare([d0, d1], [r0, r1])`. È la
  destrutturazione dentro i parametri. Chi chiama passa due array, `[0, 62]` e
  `[200, 0]`, e la funzione li apre subito in quattro nomi.
- La funzione **non calcola niente**. Restituisce un'altra funzione, la freccia
  `valore => ...`. Infatti `typeof y` è `"function"`.
- Quando poi chiami `y(31)`, gira la funzione freccia. E dentro usa `d0`, `d1`, `r0`,
  `r1`... che non sono suoi parametri. Da dove li prende?

Li **ricorda**. Una funzione creata dentro un'altra funzione si porta dietro le variabili
che c'erano intorno a lei nel momento in cui è nata. `y` è nata quando `d0` valeva 0 e
`r0` valeva 200, e quei valori restano suoi; `x` è nata in un'altra chiamata, con
`d0` = 1930 e `r0` = 70, e ricorda quelli. Due scale indipendenti, prodotte dalla stessa
fabbrica. Questo meccanismo si chiama **chiusura** (in inglese *closure*): la funzione
interna «chiude dentro di sé» il suo ambiente.

Perché complicarsi la vita così, invece di scrivere una funzione con sei parametri,
`scala(valore, d0, d1, r0, r1)`? Perché un grafico chiama la scala decine di volte
(una per barra, una per tacca, una per etichetta), e ogni volta con lo stesso dominio e
lo stesso intervallo. Con la fabbrica li scrivi **una volta**, quando costruisci la
scala, e poi chiami `y(valore)`: corto, leggibile, impossibile da sbagliare.

### Un caso al bordo: il dominio di un solo valore

Che cosa succede se tutti i valori sono 0? Il dominio è `[0, 0]`, e la formula divide
per `d1 - d0`, cioè per zero.

```js prova
function scalaLineare([d0, d1], [r0, r1]) {
  return valore => r0 + (valore - d0) / (d1 - d0) * (r1 - r0);
}
const y = scalaLineare([0, 0], [200, 0]);
console.log(y(0));
```

```text
NaN
```

`0 / 0` in JavaScript non dà un errore: dà `NaN` (*Not a Number*, «non è un numero»,
settimana 1). E un `NaN` in un attributo SVG non dà errori nemmeno lui: il rettangolo
semplicemente non viene disegnato, oppure il browser scrive un avviso nella console che
nessuno legge. È il tipo di errore più subdolo: tutto «funziona» e il grafico è vuoto.
Per questo la scala dell'esercizio ha una regola in più: **se `d0` e `d1` sono uguali,
restituisce sempre `r0`**. Un file senza interventi avrà barre alte zero, non barre
fantasma.

> **Se vieni da Python.** In Python questo meccanismo esiste identico: una funzione
> definita con `def` dentro un'altra può usare le variabili di quella esterna, e
> ricordarle dopo che è finita. Le funzioni come valori le hai viste nella
> [settimana 2, giorno 4](https://luciano-longo77.github.io/corso-python-filologia/#01-fondamenti/giorno-4) (funzioni che
> chiamano funzioni). Con matplotlib, poi, le scale non le scrivi mai: le calcola lui
> quando chiami `plt.bar(...)`. Qui le scriviamo a mano perché nel browser non c'è
> matplotlib, e perché sapere che cosa fanno ti permette di leggere qualunque libreria.

## 5. La scala a bande: lo spazio per le categorie

L'asse verticale di un grafico a barre è numerico: si misura con una scala lineare.
L'asse orizzontale no: porta **categorie**, i nomi dei file (AuIn1, AuIn2...) o delle
mani (pen1, pen2). Non ha senso dire che AuIn3 «vale» più di AuIn2. Quello che serve è
dividere lo spazio in **bande** uguali, una per categoria, e mettere una barra in ogni
banda, con un po' di vuoto intorno per non farle toccare.

Il conto, per quattro categorie in uno spazio da 0 a 400:

- il **passo** (la larghezza di una banda) è (400 − 0) / 4 = 100;
- la barra occupa una parte della banda: con uno **spazio** del 20% (0.2), la barra è
  larga 100 × (1 − 0.2) = 80, e restano 20 unità di vuoto, 10 per lato;
- la barra della categoria in posizione `i` comincia a
  `r0 + i * passo + (passo - larghezza) / 2`: l'inizio della sua banda più metà del vuoto.

Disegniamo le bande (in grigio tratteggiato) e le barre dentro:

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
function creaElemento(nome, attributi = {}, testo) {
  const el = document.createElementNS(SVG_NS, nome);
  for (const [chiave, valore] of Object.entries(attributi)) el.setAttribute(chiave, valore);
  if (testo !== undefined) el.textContent = testo;
  return el;
}

const chiavi = ["AuIn1", "AuIn2", "AuIn3", "AuIn4"];
const [r0, r1] = [0, 400];
const spazio = 0.2;
const passo = (r1 - r0) / chiavi.length;
const larghezza = passo * (1 - spazio);

const svg = creaElemento("svg", { viewBox: "0 0 400 70", width: 400, height: 70 });
for (let i = 0; i < chiavi.length; i++) {
  const inizioBanda = r0 + i * passo;
  const x = inizioBanda + (passo - larghezza) / 2;
  svg.append(
    creaElemento("rect", { x: inizioBanda, y: 5, width: passo, height: 40, fill: "none",
                           stroke: "#8c8c8c", "stroke-dasharray": "3 3" }),
    creaElemento("rect", { x, y: 15, width: larghezza, height: 30, fill: "#3f6fb0" }),
    creaElemento("text", { x: x + larghezza / 2, y: 62, "text-anchor": "middle", fill: "currentColor",
                           "font-size": 12 }, chiavi[i]),
  );
  console.log(chiavi[i], x);
}
palco.append(svg);
```

```text
AuIn1 10
AuIn2 110
AuIn3 210
AuIn4 310
```

Nota `{ x, y: 15, ... }`: quando una proprietà si chiama come la variabile che contiene
il valore, basta scriverla una volta. `{ x }` vuol dire `{ x: x }`. È una scorciatoia che
incontrerai spesso.

Il centro di ogni barra, dove mettere l'etichetta, è `x + larghezza / 2`.

**Prova tu.** Metti `spazio = 0` e riesegui: le barre riempiono le bande e si toccano.
Con `spazio = 0.5` diventano stecchini. Un valore fra 0.1 e 0.3 è quello che si vede di
solito.

Negli esercizi la scala a bande è una funzione, `scalaBande(chiavi, [r0, r1], spazio)`,
che restituisce **un oggetto** con due cose: il numero `larghezza` e la funzione
`posizione(chiave)`, che cerca la chiave con `indexOf` e restituisce il bordo sinistro
della sua barra (o `null` se la chiave non c'è). Anche qui una chiusura: `posizione`
ricorda `chiavi`, `passo` e `larghezza`.

```js prova
function scalaBande(chiavi, [r0, r1], spazio = 0.2) {
  const passo = (r1 - r0) / chiavi.length;
  const larghezza = passo * (1 - spazio);
  return {
    larghezza,
    posizione: chiave => {
      const indice = chiavi.indexOf(chiave);
      if (indice === -1) return null;
      return r0 + indice * passo + (passo - larghezza) / 2;
    },
  };
}

const x = scalaBande(["pen1", "pen2"], [40, 470]);
console.log(x.larghezza, x.posizione("pen1"), x.posizione("pen2"), x.posizione("pen3"));
```

```text
172 61.5 276.5 null
```

## 6. `Math`: massimi, minimi, arrotondamenti

Per costruire la scala verticale serve il **valore massimo** dei dati. JavaScript ha una
raccolta di funzioni matematiche già pronte, tutte dentro l'oggetto `Math`:

```js prova
console.log(Math.max(7, 9, 62, 12));
console.log(Math.min(7, 9, 62, 12));
console.log(Math.ceil(12.4), Math.floor(12.4), Math.round(12.4), Math.round(12.5));
const interventi = [7, 9, 7, 12, 7, 62];
console.log(Math.max(...interventi));
```

```text
62
7
13 12 12 13
62
```

- `Math.max` e `Math.min` ricevono **tanti numeri separati da virgole**, non un array.
  Per passargli un array si usa lo **spread** della settimana 2: `Math.max(...interventi)`
  «sparpaglia» l'array in argomenti separati, come se avessi scritto
  `Math.max(7, 9, 7, 12, 7, 62)`.
- `Math.ceil` arrotonda **per eccesso** (*ceiling*, soffitto), `Math.floor` **per
  difetto** (*floor*, pavimento), `Math.round` al più vicino (e 12.5 va su).

Un errore tipico: dimenticare i tre puntini.

```js prova
const interventi = [7, 9, 7, 12, 7, 62];
console.log(Math.max(interventi));
console.log(Math.max(...[]));
```

```text
NaN
-Infinity
```

Senza spread, `Math.max` riceve **un** argomento, l'array intero, che non è un numero:
risultato `NaN`, senza errore. E con un array vuoto il massimo è `-Infinity`, «meno
infinito»: un valore legittimo per la matematica, disastroso per un grafico. Per questo
negli esercizi scriveremo `Math.max(0, ...valori)`: con lo 0 davanti, il massimo di
niente è 0, e il massimo di valori positivi resta quello di sempre.

## 7. Le tacche: numeri tondi per l'asse

Un asse ha delle **tacche**, piccoli segni con un numero accanto, per leggere i valori.
Non ha senso mettere le tacche a 0, 12.4, 24.8...: le persone leggono numeri tondi.
L'idea, semplice ma efficace:

1. si decide **quante** tacche si vogliono, circa (diciamo 5);
2. il **passo** fra una tacca e l'altra è `Math.ceil(massimo / quante)`: un intero,
   arrotondato per eccesso; almeno 1;
3. si parte da 0 e si aggiunge il passo finché non si **raggiunge o supera** il massimo.

```js prova
function tacche(massimo, quante = 5) {
  const passo = Math.max(1, Math.ceil(massimo / quante));
  const valori = [0];
  while (valori.at(-1) < massimo) {
    valori.push(valori.at(-1) + passo);
  }
  return valori;
}

console.log(tacche(10));
console.log(tacche(7));
console.log(tacche(62));
console.log(tacche(3));
console.log(tacche(0));
```

```text
[0, 2, 4, 6, 8, 10]
[0, 2, 4, 6, 8]
[0, 13, 26, 39, 52, 65]
[0, 1, 2, 3]
[0]
```

Il ciclo `while` (settimana 1) continua finché la condizione è vera: «finché l'ultima
tacca, `valori.at(-1)`, è minore del massimo, aggiungi una tacca». Per 7 il passo è
`Math.ceil(7 / 5)` = 2, e l'ultima tacca è 8, che supera 7. Va bene così: la scala
verticale arriverà fino all'**ultima tacca**, non al massimo dei dati, così la cima
dell'asse ha sempre un numero. Per i 62 interventi di AuIn5 l'asse andrà fino a 65.

Il `Math.max(1, ...)` sul passo evita due guai: con massimo 3, `Math.ceil(3 / 5)` è 1 e
va bene; ma con massimo 0, `Math.ceil(0 / 5)` è 0, e un passo 0 non farebbe mai
crescere le tacche (il `while` non finirebbe: per 0 non entra nemmeno, perché 0 non è
minore di 0, ma meglio non dipendere da questo).

> **Un ciclo che non finisce.** Se sbagli la condizione di un `while` (per esempio un
> passo che vale 0 con un massimo positivo), il ciclo gira per sempre e la pagina si
> blocca: Edge, dopo qualche secondo, propone di chiuderla. Non hai rotto niente:
> chiudi la scheda, correggi e ricarica.

## 8. L'asse: linee e numeri

Ora abbiamo la scala e le tacche: disegniamo l'asse verticale. È un gruppo `<g>` con:

- una linea verticale, dalla prima all'ultima tacca;
- per ogni tacca, un trattino orizzontale di 4 unità, a sinistra dell'asse;
- per ogni tacca, il numero, a sinistra del trattino, allineato a destra.

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
function creaElemento(nome, attributi = {}, testo) {
  const el = document.createElementNS(SVG_NS, nome);
  for (const [chiave, valore] of Object.entries(attributi)) el.setAttribute(chiave, valore);
  if (testo !== undefined) el.textContent = testo;
  return el;
}
function scalaLineare([d0, d1], [r0, r1]) {
  return valore => d0 === d1 ? r0 : r0 + (valore - d0) / (d1 - d0) * (r1 - r0);
}

const valori = [0, 13, 26, 39, 52, 65];
const y = scalaLineare([0, 65], [190, 10]);
const x = 40;
const asse = creaElemento("g", { class: "asse" });
asse.append(creaElemento("line", { x1: x, y1: y(0), x2: x, y2: y(65), stroke: "currentColor" }));
for (const v of valori) {
  asse.append(
    creaElemento("line", { x1: x - 4, y1: y(v), x2: x, y2: y(v), stroke: "currentColor" }),
    creaElemento("text", { x: x - 6, y: y(v), "text-anchor": "end", "dominant-baseline": "middle",
                           fill: "currentColor", "font-size": 11 }, String(v)),
  );
}
const svg = creaElemento("svg", { viewBox: "0 0 200 200", width: 200, height: 200 });
svg.append(asse, creaElemento("rect", { x: 60, y: y(62), width: 30, height: y(0) - y(62), fill: "#3f6fb0" }));
palco.append(svg);
console.log(asse.querySelectorAll("text").length);
```

```text
6
```

Due attributi nuovi per il testo:

- `text-anchor="end"`: il testo **finisce** nel punto `x` invece di cominciare lì. Così
  i numeri, di lunghezza diversa («0», «13»), sono allineati a destra contro le tacche.
  I tre valori possibili sono `start` (il normale), `middle` (centrato), `end`.
- `dominant-baseline="middle"`: centra il testo **in verticale** sulla `y`. Senza, la `y`
  è la linea su cui poggiano le lettere, e il numero starebbe un po' più in alto della
  sua tacca.

`String(v)` trasforma il numero in testo: `textContent` accetterebbe anche un numero,
ma è meglio essere espliciti (e il test dell'esercizio controlla il testo).

Accanto all'asse ho messo la barra di AuIn5, 62: la sua cima sta un po' sotto la tacca
del 65, come deve.

## 9. I margini

Hai notato che nel disegno di prima l'asse non sta sul bordo sinistro ma a `x = 40`, e
la scala va da 190 a 10, non da 200 a 0? Lo spazio intorno all'area delle barre serve
per le **etichette**: i numeri dell'asse a sinistra, i nomi dei file sotto, il valore
sopra la barra più alta. Se la scala usasse tutto il disegno, i numeri finirebbero
fuori, tagliati dal bordo.

La convenzione, che troverai identica in D3 e in quasi tutti i grafici fatti a mano, è
un oggetto con quattro margini:

```js
export const MARGINI = { alto: 20, destra: 10, basso: 30, sinistra: 40 };
```

e le scale costruite **dentro** i margini:

```js
const y = scalaLineare([0, ultimaTacca], [altezza - MARGINI.basso, MARGINI.alto]);
const x = scalaBande(etichette, [MARGINI.sinistra, larghezza - MARGINI.destra]);
```

Domani `MARGINI` lo trovi già scritto in `esercizi.js`, e il grafico a barre lo userà
così. Oggi tienilo a mente come idea: **prima** si decide dove sta l'area dei dati,
**poi** si costruiscono le scale su quell'area.

## 10. Nel tuo codice

Nel rapporto di `manink` c'è una piccola visualizzazione che non usa SVG ma è fatta di
scale lo stesso: le «pile», barre orizzontali che mostrano quanta parte di una carta è
scritta con ciascun inchiostro.
[rapporto.html](https://github.com/luciano-longo77/manink-manoscritti/blob/main/src/manink/modelli/rapporto.html#L170-L171),
righe 170–171:

```js
  const pila = (quote, colori) => `<div class="pila">${Object.entries(quote).map(([k, v]) =>
    `<span title="${esc(k)} ${(v*100).toFixed(1)}%" style="width:${v*100}%;background:${colori[k] || "#999"}"></span>`).join("")}</div>`;
```

e il CSS alla riga 43: `.pila { display:flex; height:14px; width:180px; ... }`.

- `quote` è un oggetto come `{ "nero": 0.7, "blu": 0.3 }`: per ogni inchiostro, la quota
  della carta (fra 0 e 1).
- Ogni quota diventa uno `<span>` largo `v*100` **per cento**. Questa è una scala lineare
  con dominio [0, 1] e intervallo [0%, 100%]: la formula del paragrafo 2 con `d0` = 0,
  `d1` = 1, `r0` = 0, `r1` = 100. Poi è il CSS a trasformare le percentuali in pixel
  della pila, larga 180: una seconda scala, fatta dal browser.
- `display:flex` mette gli `<span>` uno dopo l'altro: la «posizione» di ciascuno è la
  somma delle larghezze di quelli prima. Il browser fa da solo un conto che in SVG
  faresti tu (con `x` crescente).
- `(v*100).toFixed(1)` scrive la percentuale con un decimale, per il `title` al
  passaggio del mouse: `toFixed` è il modo di **arrotondare per leggere** di cui parlavo
  al paragrafo 1.

È una soluzione furba e leggera: per una barra di proporzioni, l'HTML con il CSS basta.
Quando però servono assi, tacche, etichette nel disegno, o un file da esportare, si
passa a SVG e le scale si scrivono come oggi. (Il resto della riga è il solito
`innerHTML` con `esc` sulla chiave: i colori, `colori[k]`, vengono dalla configurazione
di `manink`, non da un file esterno.)

## 11. Gli esercizi di oggi

Sezione `G2` di [`esercizi.js`](esercizi.js). Le funzioni di ieri (`creaSvg`,
`creaElemento`) servono all'ultimo esercizio.

### Esercizio 1 · `scalaLineare`

La fabbrica del paragrafo 4, con la regola del caso al bordo: se `d0 === d1`, la
funzione restituita dà sempre `r0`.

```js
export function scalaLineare([d0, d1], [r0, r1]) {
  return valore => {
    if (___) return r0;
    return ___;
  };
}
```

<details>
<summary>Suggerimento 1</summary>

La condizione è `d0 === d1`. La formula è quella del paragrafo 2.
</details>

<details>
<summary>Suggerimento 2</summary>

`return r0 + (valore - d0) / (d1 - d0) * (r1 - r0);`
</details>

### Esercizio 2 · `scalaBande`

Il riquadro alla fine del paragrafo 5. Un test controlla che una chiave sconosciuta dia
`null`, e un altro prova `spazio = 0`.

<details>
<summary>Suggerimento</summary>

Ricopia il riquadro, con `export` davanti alla funzione (nella firma c'è già). Se il
test dice che `x.larghezza` è `undefined`, hai dimenticato di mettere `larghezza`
nell'oggetto restituito.
</details>

### Esercizio 3 · `tacche`

Il riquadro del paragrafo 7. Un test prova `tacche(33, 3)`, che deve dare
`[0, 11, 22, 33]`: il secondo argomento cambia il numero di tacche desiderato.

<details>
<summary>Suggerimento</summary>

Se il test resta in attesa senza risposta e la pagina si blocca, il `while` non finisce:
controlla di aggiungere a ogni giro `valori.at(-1) + passo`, e che il passo sia almeno 1.
</details>

### Esercizio 4 · `asseY`

Riceve una scala (una funzione), l'array delle tacche e la `x` dell'asse; restituisce un
`<g class="asse">` con: la linea verticale da `scala(primo valore)` a `scala(ultimo
valore)`; per ogni valore la tacca da `x - 4` a `x` e il `<text>` (x = `x - 6`,
`text-anchor` = `"end"`, `dominant-baseline` = `"middle"`, `fill` = `"currentColor"`,
il valore come stringa). Tutte le linee hanno `stroke: "currentColor"`. È il riquadro
del paragrafo 8 senza `font-size` (la dimensione del carattere la decideremo con il CSS).

```js
export function asseY(scala, valori, x) {
  const g = creaElemento("g", { class: "asse" });
  g.append(creaElemento("line", { x1: x, y1: ___, x2: x, y2: ___, stroke: "currentColor" }));
  for (const v of valori) {
    const y = scala(v);
    g.append(
      creaElemento("line", { ___ }),
      creaElemento("text", { ___ }, String(v)),
    );
  }
  return g;
}
```

<details>
<summary>Suggerimento 1</summary>

Il primo valore è `valori[0]`, l'ultimo `valori.at(-1)`. Quindi `y1: scala(valori[0])` e
`y2: scala(valori.at(-1))`.
</details>

<details>
<summary>Suggerimento 2</summary>

La tacca: `{ x1: x - 4, y1: y, x2: x, y2: y, stroke: "currentColor" }`. Il testo:
`{ x: x - 6, y, "text-anchor": "end", "dominant-baseline": "middle", fill: "currentColor" }`.
L'ordine dei controlli conta: il test si aspetta per prima la linea verticale, poi tacca
e testo per ogni valore.
</details>

Verifica: [pagina di verifica](../../verifica.html), «Settimana 7», «giorno 2».

## 12. Verifica e diario

1. Una scala ha dominio [0, 50] e intervallo [200, 0]. Dove va il valore 10?
2. Che cosa restituisce `scalaLineare([0, 10], [0, 100])`? Un numero?
3. Perché `Math.max(valori)` dà `NaN` e `Math.max(...valori)` no?
4. Con quattro categorie, intervallo [40, 440] e spazio 0.2, quanto è larga una barra?

<details>
<summary>Risposte</summary>

1. 200 + (10 − 0) / (50 − 0) × (0 − 200) = 200 − 40 = 160.
2. No: una funzione. Si ottiene un numero chiamandola, per esempio `scalaLineare([0, 10], [0, 100])(5)`, che dà 50.
3. `Math.max` vuole numeri separati; senza spread riceve un array, che non è un numero.
   Lo spread lo trasforma in argomenti separati.
4. Il passo è 400 / 4 = 100; la barra è 100 × 0.8 = 80.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 7 · G2».
