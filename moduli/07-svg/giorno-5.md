# Settimana 7 · Giorno 5 · La linea del tempo, esportare l'SVG e la pagina dei grafici

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 per gli esercizi e la pagina, 5 per il diario.

**Alla fine di oggi saprai:**
- interpretare le date italiane del catalogo («28 gennaio 1931», «fra il 1930 e il 1932»,
  «1931») come periodi, dichiarandone la precisione;
- trasformare una data ISO in un numero con `Date.parse`, e perché non basta `new Date(...)`;
- disegnare una linea del tempo in cui la **certezza** della data si vede: un punto per un
  giorno, una barra per un periodo;
- salvare un grafico come file `.svg` autonomo: `XMLSerializer`, `cloneNode`, `Blob`, un
  link di download;
- aprire e leggere `grafici.html`, la pagina che mette insieme i grafici della settimana;
- che cosa farebbe D3 al posto tuo, e quando conviene passarci.

Oggi chiudiamo la settimana con l'ultimo grafico, quello in cui il lavoro del filologo e
quello del programmatore si toccano di più: la **data**. Nei cataloghi, una data non è
quasi mai un giorno preciso. È un giorno, un mese, un anno, un «fra... e...», un «circa»,
una data ricavata dal contesto. Un grafico che disegnasse tutte queste date come punti
direbbe una cosa falsa: che sappiamo il giorno. Vedremo come dire il vero.

---

## 1. Le date del catalogo

Ecco le date dei sette file del catalogo, così come sono scritte:

| File | Data |
|---|---|
| AuIn1 | fra il 1930 e il 1932 |
| AuIn2 | 28 gennaio 1931 |
| AuIn2_2 | 28 gennaio 1931 |
| AuIn3 | 1931 |
| AuIn4 | 18 Ottobre 1931 |
| AuIn5 | 5 aprile 1932 |
| Esempio1 | 14 novembre 1932 |

Già sette righe mostrano quattro forme diverse: il giorno completo, il solo anno, un
intervallo di anni, e un mese con la maiuscola («Ottobre»), che è una grafia del file,
conservata dal catalogo. Per disegnarle serve una funzione che le **interpreti**: che da
ogni stringa ricavi un periodo, con un inizio e una fine.

Decidiamo la forma del risultato:

```js
{ inizio: "1931-01-28", fine: "1931-01-28", precisione: "giorno" }
{ inizio: "1930-01-01", fine: "1932-12-31", precisione: "intervallo" }
{ inizio: "1931-01-01", fine: "1931-12-31", precisione: "anno" }
```

- **`inizio` e `fine`** sono date nel formato **ISO**, `AAAA-MM-GG` (anno, mese, giorno,
  con gli zeri davanti). È lo standard internazionale delle date (lo stesso dell'attributo
  `@when` del TEI: `<date when="1932-11-14">`). Ha una proprietà preziosa: due date ISO si
  ordinano **come stringhe**, in ordine alfabetico, e l'ordine è giusto, perché le cifre
  più importanti vengono prima.
- **`precisione`** dice che cosa sappiamo: `"giorno"`, `"mese"`, `"anno"` o
  `"intervallo"`. Una data che non si riesce a interpretare (per esempio «s.d.», senza
  data) dà `null`.

> **Perché non tenere solo l'anno?** Lo script Python del catalogo dell'edizione lo fa
> (lo vediamo al paragrafo 8): per una tabella va benissimo. Ma su una linea del tempo
> due componimenti del 28 gennaio e del 18 ottobre 1931 starebbero nello stesso punto, e
> AuIn3, datato solo «1931», sembrerebbe datato con la stessa sicurezza degli altri.

## 2. Interpretare: parole, anni, mesi, giorni

Il procedimento, passo per passo, sulla data più complicata:

```js prova
const testo = "Parma, 18 Ottobre 1931.";
let pulito = testo.toLowerCase();
for (const segno of [",", ".", "-", "–"]) pulito = pulito.replaceAll(segno, " ");
const parole = pulito.split(" ").filter(p => p !== "");
console.log(parole);

const anni = parole.filter(p => p.length === 4 && !Number.isNaN(Number(p))).map(Number);
console.log(anni);

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
  "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const posMese = parole.findIndex(p => MESI.includes(p));
console.log(posMese, MESI.indexOf(parole[posMese]) + 1, Number(parole[posMese - 1]));
```

```text
["parma", "18", "ottobre", "1931"]
[1931]
2 10 18
```

1. **Pulire.** Tutto in minuscolo (così «Ottobre» e «ottobre» sono uguali), e la
   punteggiatura sostituita da spazi. I trattini, normale e lungo, diventano spazi anche
   loro: così «1930-1932» diventa due parole.
2. **Dividere** in parole con `split(" ")`. Due spazi di fila producono una parola vuota
   (`""`): il `filter` le toglie.
3. **Gli anni** sono le parole di quattro caratteri che sono numeri. `Number("1931")` è
   1931; `Number("ott.")` è `NaN`, e `Number.isNaN` lo riconosce (settimana 1). Alla fine
   `map(Number)` trasforma le stringhe in numeri: passiamo la funzione `Number` **senza
   parentesi**, come ieri `firmaVerso`.
4. **Il mese** è la parola che compare nell'elenco `MESI`. `findIndex` (cugina di `find`)
   restituisce la **posizione** della prima parola che soddisfa la condizione, o −1 se
   non ce n'è nessuna. Il numero del mese è la posizione nell'elenco più uno (gennaio è
   in posizione 0).
5. **Il giorno** è la parola **subito prima** del mese, se è un numero da 1 a 31.

Con questi pezzi le regole sono quattro:

- nessun anno → `null`;
- due o più anni → `"intervallo"`, dal 1° gennaio del più piccolo al 31 dicembre del più
  grande (`Math.min` e `Math.max` con lo spread);
- un anno e un mese: con il giorno → `"giorno"`; senza → `"mese"`, dal primo all'ultimo
  giorno del mese;
- solo un anno → `"anno"`.

Per scrivere le date ISO con gli zeri servono due piccoli aiuti, che trovi **già
scritti** in `esercizi.js` (non sono esercizi):

```js prova
function iso(anno, mese, giorno) {
  return `${anno}-${String(mese).padStart(2, "0")}-${String(giorno).padStart(2, "0")}`;
}
function giorniDelMese(anno, mese) {
  if (mese === 2) return (anno % 4 === 0 && anno % 100 !== 0) || anno % 400 === 0 ? 29 : 28;
  return [4, 6, 9, 11].includes(mese) ? 30 : 31;
}
console.log(iso(1932, 4, 5), iso(1931, 10, 18));
console.log(giorniDelMese(1932, 2), giorniDelMese(1931, 2), giorniDelMese(1931, 11));
```

```text
1932-04-05 1931-10-18
29 28 30
```

`padStart(2, "0")` (settimana 1) aggiunge uno zero davanti ai numeri di una cifra.
`giorniDelMese` conosce i mesi di 30 giorni e gli anni bisestili: il 1932 lo era, quindi
«febbraio 1932» finisce il 29. (Il simbolo `%` è il resto della divisione: `1932 % 4` è
0, cioè 1932 è divisibile per 4.)

> **Se vieni da Python.** Con le espressioni regolari della
> [settimana 3, giorno 4](https://luciano-longo77.github.io/corso-python-filologia/#02-testo-unicode/giorno-4) gli anni si
> trovano in una riga: `re.findall(r"\d{4}", data)`. Anche JavaScript ha le espressioni
> regolari (`data.match(/\d{4}/g)`), ma non sono nel programma di questo corso: con
> `split` e `filter` il ragionamento resta visibile, passo per passo. Se le conosci,
> usale pure.

## 3. Dalle date ai numeri: `Date.parse`

Per disegnare serve una **scala**, e una scala lavora con i numeri. Come si trasforma
«1931-01-28» in un numero? JavaScript ha un tipo apposito per le date, `Date`, e una
funzione che fa proprio questo: `Date.parse`. Prende una data ISO e restituisce il
numero di **millisecondi** passati dal 1° gennaio 1970 (una convenzione dei computer).

```js prova
console.log(Date.parse("1970-01-02"));
console.log(Date.parse("1931-01-28"));
console.log(Date.parse("1931-01-29") - Date.parse("1931-01-28"));
console.log(Date.parse("28 gennaio 1931"));
```

```text
86400000
-1228435200000
86400000
NaN
```

- Il 2 gennaio 1970 è un giorno dopo l'origine: 86.400.000 millisecondi
  (24 × 60 × 60 × 1000). Nel modulo questo numero ha un nome, `UN_GIORNO`.
- Il 1931 è **prima** del 1970: il numero è negativo. Non importa: per la scala conta
  solo che date più tarde diano numeri più grandi.
- La differenza fra due giorni consecutivi è proprio un giorno.
- **Una data in italiano non si interpreta**: `NaN`. `Date` conosce solo l'ISO (e qualche
  formato inglese, in modo diverso da un browser all'altro). Ecco perché la nostra
  `interpretaData` serve: traduce le date del filologo nella lingua del computer.

Un dettaglio che evita brutte sorprese: una data ISO **senza ora** («1931-01-28») è
letta come mezzanotte del tempo universale (UTC), uguale in tutto il mondo. Con l'ora
(«1931-01-28T00:00») sarebbe letta nel fuso orario del computer, e il numero
cambierebbe fra Parma e New York. Noi usiamo sempre la forma senza ora.

> **`new Date(...)`.** Esiste anche `new Date("1931-01-28")`, che crea un oggetto data
> con molti metodi (giorno della settimana, mese...). Per una scala ci basta il numero.
> Una data non valida, con `new Date`, non dà un errore: dà un oggetto che si stampa
> come «Invalid Date». Controlla sempre.

## 4. Disegnare il tempo: punti e barre

La scala orizzontale va dal 1° gennaio del primo anno al 1° gennaio dell'anno **dopo**
l'ultimo: così l'ultimo anno ha tutto il suo spazio. Per il catalogo: dal 1930 al 1933.

```js
const capodanno = anno => Date.parse(`${anno}-01-01`);
const x = scalaLineare([capodanno(1930), capodanno(1933)], [70, 548]);
```

Ogni voce ha la sua riga. Il segno dipende dalla precisione:

- **un giorno** è un **cerchio**, a `x(inizio)`;
- **un periodo** (mese, anno, intervallo) è una **barra** da `x(inizio)` a
  `x(fine + UN_GIORNO)`: la fine è inclusa («31 dicembre» vuol dire fino alla fine di quel
  giorno), quindi la barra arriva alla mezzanotte successiva.

La barra è semitrasparente, con il bordo: si capisce a colpo d'occhio che è un
**intervallo di incertezza**, non un evento lungo. È la scelta di rappresentazione più
importante del grafico: la forma dice quanto sappiamo.

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
function creaElemento(nome, attributi = {}, testo) {
  const el = document.createElementNS(SVG_NS, nome);
  for (const [chiave, valore] of Object.entries(attributi)) el.setAttribute(chiave, valore);
  if (testo !== undefined) el.textContent = testo;
  return el;
}
function scalaLineare([d0, d1], [r0, r1]) {
  return v => d0 === d1 ? r0 : r0 + (v - d0) / (d1 - d0) * (r1 - r0);
}
const UN_GIORNO = 24 * 60 * 60 * 1000;

const voci = [
  { etichetta: "AuIn1", periodo: { inizio: "1930-01-01", fine: "1932-12-31", precisione: "intervallo" } },
  { etichetta: "AuIn3", periodo: { inizio: "1931-01-01", fine: "1931-12-31", precisione: "anno" } },
  { etichetta: "AuIn2", periodo: { inizio: "1931-01-28", fine: "1931-01-28", precisione: "giorno" } },
  { etichetta: "AuIn4", periodo: { inizio: "1931-10-18", fine: "1931-10-18", precisione: "giorno" } },
  { etichetta: "AuIn5", periodo: { inizio: "1932-04-05", fine: "1932-04-05", precisione: "giorno" } },
];
const capodanno = anno => Date.parse(`${anno}-01-01`);
const x = scalaLineare([capodanno(1930), capodanno(1933)], [70, 548]);
const RIGA = 22, alto = 10, basso = 26;
const altezza = alto + voci.length * RIGA + basso;
const svg = creaElemento("svg", { viewBox: `0 0 560 ${altezza}`, width: 560, height: altezza });
const testo = { fill: "currentColor", "font-size": 12, "font-family": "system-ui, sans-serif" };

for (let anno = 1930; anno <= 1933; anno++) {
  svg.append(creaElemento("line", { x1: x(capodanno(anno)), y1: alto, x2: x(capodanno(anno)), y2: altezza - basso,
                                    stroke: "#8c8c8c", "stroke-opacity": 0.4 }));
  if (anno < 1933) {
    const meta = (x(capodanno(anno)) + x(capodanno(anno + 1))) / 2;
    svg.append(creaElemento("text", { ...testo, x: meta, y: altezza - basso + 16, "text-anchor": "middle" }, String(anno)));
  }
}
for (let i = 0; i < voci.length; i++) {
  const { etichetta, periodo } = voci[i];
  const cy = alto + i * RIGA + RIGA / 2;
  svg.append(creaElemento("text", { ...testo, x: 62, y: cy, "text-anchor": "end", "dominant-baseline": "middle" }, etichetta));
  const inizio = x(Date.parse(periodo.inizio));
  if (periodo.precisione === "giorno") {
    svg.append(creaElemento("circle", { cx: inizio, cy, r: 5, fill: "#3f6fb0" }));
  } else {
    svg.append(creaElemento("rect", { x: inizio, y: cy - 5, height: 10, rx: 3, fill: "#3f6fb0", "fill-opacity": 0.45,
                                      stroke: "#3f6fb0", width: x(Date.parse(periodo.fine) + UN_GIORNO) - inizio }));
  }
}
palco.append(svg);
console.log(Math.round(x(Date.parse("1931-01-28"))), Math.round(x(capodanno(1932))));
```

```text
241 388
```

Cinque righe: AuIn1 con una barra lunga tre anni, AuIn3 con una barra di un anno, gli
altri tre con un punto. Il 28 gennaio 1931 cade poco dopo la linea del 1931 (che è a
x ≈ 229: un terzo dello spazio fra 70 e 548): il suo punto è a 241, 27 giorni più a
destra. Il 1932 comincia a 388. (`Math.round` arrotonda solo per stamparli.)

Due cose nuove nel codice:

- `{ ...testo, x: meta, ... }`: lo spread di un **oggetto** (settimana 2) copia tutte le
  proprietà di `testo` (colore, dimensione, carattere) nel nuovo oggetto, e poi ne
  aggiunge altre. È un modo per avere uno «stile di base» per tutti i testi senza un
  foglio CSS.
- `const { etichetta, periodo } = voci[i];` prende due proprietà della voce in due
  variabili.

Le voci sono **ordinate per inizio**: la linea del tempo si legge dall'alto in basso come
si legge da sinistra a destra. Nell'esercizio l'ordinamento lo fai tu, con `toSorted` e
`localeCompare` sulle stringhe ISO (settimana 2): è proprio qui che l'ISO mostra il suo
vantaggio, perché l'ordine alfabetico è l'ordine cronologico.

**Prova tu.** Aggiungi in fondo la voce `{ etichetta: "Esempio1", periodo: { inizio:
"1932-11-01", fine: "1932-11-30", precisione: "mese" } }` (come se di `esempio.xml`
sapessimo solo «novembre 1932») ed esegui: compare una barretta corta, larga un mese, in
una riga nuova. Il disegno si è allungato da solo, perché `altezza` dipende da
`voci.length`: è il bello delle misure calcolate.

### Che cosa si vede

Sul catalogo intero, la linea del tempo mostra una cosa che la tabella nasconde: AuIn2 e
AuIn2_2 hanno la stessa data (sono due carte dello stesso autografo), e il loro punto
coincide. Due righe diverse lo rendono visibile. E la barra di AuIn1, lunga tre anni,
«copre» tutto il corpus: graficamente dice che AuIn1 potrebbe essere il primo o l'ultimo
dei componimenti. È un'informazione, non un difetto del grafico.

## 5. Salvare il grafico come file

Un grafico nel browser è utile; ma per un articolo, una presentazione o il sito
dell'edizione serve un **file**. Con SVG è facile: un SVG è XML, e un file SVG è quel
testo XML salvato con l'estensione `.svg`. I passi sono tre.

### Primo: dal DOM al testo

L'oggetto che trasforma un albero di elementi in testo si chiama `XMLSerializer`.
L'abbiamo usato senza nominarlo: è quello che `console.log` usa per stampare gli
elementi.

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
const svg = document.createElementNS(SVG_NS, "svg");
svg.setAttribute("viewBox", "0 0 100 20");
const r = document.createElementNS(SVG_NS, "rect");
r.setAttribute("class", "barra");
r.setAttribute("width", 60);
r.setAttribute("height", 20);
svg.append(r);

const testo = new XMLSerializer().serializeToString(svg);
console.log(testo);
console.log(typeof testo);
```

```text
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20"><rect class="barra" width="60" height="20"/></svg>
string
```

Il serializzatore aggiunge da solo `xmlns="http://www.w3.org/2000/svg"`: senza questa
dichiarazione, un file `.svg` aperto da solo non verrebbe disegnato (il programma che lo
apre non saprebbe che quei `<rect>` sono SVG; è il problema del giorno 1, visto dal
file). Davanti, per un file XML ben fatto, si mette la dichiarazione
`<?xml version="1.0" encoding="UTF-8"?>`.

### Secondo: i colori viaggiano con il file

Il rettangolo ha `class="barra"`, e il colore della classe sta nel CSS della **pagina**.
Nel file salvato la pagina non c'è più: il rettangolo sarebbe nero. La soluzione è
mettere il CSS **dentro** l'SVG, in un elemento `<style>`, come primo figlio. Ma non
vogliamo modificare il grafico che è sullo schermo: lavoriamo su una **copia**.

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
const svg = document.createElementNS(SVG_NS, "svg");
const r = document.createElementNS(SVG_NS, "rect");
r.setAttribute("class", "barra");
svg.append(r);

const copia = svg.cloneNode(true);
const stile = document.createElementNS(SVG_NS, "style");
stile.textContent = ".barra { fill: #3f6fb0; }";
copia.prepend(stile);

console.log(new XMLSerializer().serializeToString(copia));
console.log(svg.children.length, copia.children.length);
```

```text
<svg xmlns="http://www.w3.org/2000/svg"><style>.barra { fill: #3f6fb0; }</style><rect class="barra"/></svg>
1 2
```

- `cloneNode(true)` copia l'elemento **con tutti i discendenti** (il `true` vuol dire «in
  profondità»; con `false` copierebbe solo l'`<svg>` vuoto). La copia non è nella pagina,
  e modificarla non tocca l'originale: infatti l'originale ha ancora un figlio solo.
- `prepend` è il contrario di `append`: aggiunge **in testa**. Lo `<style>` deve venire
  prima degli elementi che colora? In realtà il CSS vale ovunque sia, ma metterlo in testa
  è la convenzione, ed è più leggibile.

Questo è l'esercizio `svgComeTesto(svg, css)`.

### Terzo: il download

Il testo c'è; ora va consegnato al browser come file da scaricare. Gli ingredienti sono
tre, e li trovi nella pagina `grafici.html`:

```js
function scarica(testo, nomeFile) {
  const blob = new Blob([testo], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeFile;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
```

- Un **`Blob`** (*binary large object*) è un «file in memoria»: un contenitore di dati con
  un tipo. Qui il dato è il nostro testo e il tipo è `image/svg+xml`, il tipo ufficiale
  dei file SVG. Il primo argomento è un array perché un Blob si può comporre di più pezzi.
- **`URL.createObjectURL(blob)`** dà al Blob un indirizzo temporaneo, che comincia con
  `blob:`, valido finché la pagina è aperta. Un link può puntare lì come a un file vero.
- Un link `<a>` con l'attributo **`download`** non apre l'indirizzo: lo **scarica**, con il
  nome indicato. Lo creiamo, lo aggiungiamo alla pagina, lo «clicchiamo» da JavaScript
  con `link.click()`, e lo togliamo. L'utente vede solo il file che arriva nella
  cartella Download.
- **`URL.revokeObjectURL(url)`** libera la memoria occupata dal Blob. Lo facciamo un
  secondo dopo, con `setTimeout` (settimana 5), per lasciare al browser il tempo di
  cominciare il download.

> **Perché nei riquadri non si può provare.** I riquadri «Esegui» girano in una cornice
> protetta (un `iframe` con `sandbox`) che, per sicurezza, non ha il permesso di scaricare
> file. Il download si prova nella pagina `grafici.html`, che è una pagina normale.

## 6. La pagina dei grafici

Nella cartella del modulo c'è [`grafici.html`](grafici.html): una pagina che importa il
**tuo** `esercizi.js` e disegna i grafici della settimana con le tue funzioni. Si apre
con il server acceso (dalla cartella del corso: `python3 strumenti/server.py`,
o `python`/`py` su Windows), all'indirizzo:

```text
http://localhost:8000/moduli/07-svg/grafici.html
```

Contiene quattro sezioni:

1. **Interventi per file**: `graficoBarre(datiInterventi(CATALOGO))`;
2. **Interventi per mano**: `graficoBarre(datiMani(CATALOGO))`, con pen1 e pen2 nei loro
   colori;
3. **La mappa dei versi**: un menu per scegliere il file; sopra la mappa, la tua
   `catenaFasi` con le fasi del file; sotto, il grafico «quanti versi cambia ogni fase»
   (`contaCambiamenti`). Per `esempio.xml` la mappa confronta i testi, per gli specimen
   usa `firmaVerso`;
4. **La linea del tempo** del catalogo.

Ogni grafico ha il suo pulsante **Scarica SVG**, che usa la tua `svgComeTesto`.

Finché un esercizio non è scritto, al posto del grafico compare un avviso: «Questo
grafico comparirà quando avrai scritto gli esercizi del giorno 3». Se un esercizio è
scritto ma sbagliato, compare il messaggio d'errore. Per vedere come deve venire,
aggiungi `?soluzioni` all'indirizzo: la pagina usa allora `soluzioni.js`.

### Leggere la pagina

Apri `grafici.html` in VS Code. Sono circa duecento righe: un `<style>`, un po' di HTML,
uno `<script type="module">`. Ormai le puoi leggere tutte; qui i passaggi principali.

**Il CSS con le variabili.** In cima, i colori sono dichiarati una volta, come
**variabili CSS** (le proprietà che cominciano con due trattini):

```css
:root { --barra:#6b7c93; --pen1:#3f6fb0; --pen2:#b5475b; --cambia:#d9822b; ... }
@media (prefers-color-scheme: dark) {
  :root { --barra:#8fa3bf; --pen1:#7ea6dd; --pen2:#e48a9a; --cambia:#f0a050; ... }
}
.barra.mano-pen1 { fill:var(--pen1); }
```

`var(--pen1)` vuol dire «il valore della variabile `--pen1`». Il tema scuro non riscrive
le regole dei grafici: cambia soltanto le variabili, e tutto segue. È lo stesso metodo
della pagina del corso e della pagina di verifica. In più:

```css
svg.grafico { max-width:100%; height:auto; color:var(--testo); }
.grafico text { fill:currentColor; font:12px system-ui, sans-serif; }
```

La prima regola rende i grafici elastici (il `viewBox` del giorno 1 al lavoro); la
seconda colora tutti i testi con il colore del testo della pagina.

**Quale `esercizi.js`.** Lo script decide che cosa importare guardando l'indirizzo:

```js
const conSoluzioni = new URLSearchParams(location.search).has("soluzioni");
const es = await import(conSoluzioni ? "./soluzioni.js" : "./esercizi.js");
```

`location.search` è la parte dell'indirizzo dopo il `?`; `URLSearchParams` la legge.
`import(...)` con le parentesi è l'**import dinamico**: invece di stare in cima al file,
carica un modulo quando serve, e restituisce una promessa (per questo `await`). Tutte le
tue funzioni sono allora in `es`: `es.graficoBarre(...)`, `es.mappaVersi(...)`.

**Un grafico che non si disegna non ferma gli altri.** Ogni grafico passa per una
funzione `mostra`:

```js
function mostra(id, giorno, disegna) {
  const contenitore = document.getElementById(id);
  ...
  try {
    const svg = disegna();
    contenitore.replaceChildren(svg);
    ...
  } catch (errore) {
    const p = document.createElement("p");
    p.className = "avviso";
    p.textContent = errore.message === "tocca a te"
      ? `Questo grafico comparirà quando avrai scritto gli esercizi del giorno ${giorno}.`
      : `Il grafico non si disegna: ${errore.name}: ${errore.message} (dettagli nella console, F12).`;
    ...
  }
}
mostra("barre-file", 3, () => es.graficoBarre(es.datiInterventi(CATALOGO), { titolo: "Interventi per file" }));
```

Il terzo argomento è una **funzione** che disegna (ieri hai passato `firmaVerso` a
`matriceVersi`: stessa idea). `mostra` la chiama dentro un `try`/`catch` (settimana 5):
se l'esercizio lancia «tocca a te», il messaggio è gentile; se lancia un altro errore, lo
mostra. `replaceChildren(svg)` sostituisce il contenuto del contenitore con il grafico.
Così ogni sezione è indipendente: il giorno 3 vedi già i grafici a barre, anche se la
mappa è ancora da fare.

**La mappa e il file scelto.** Quando cambi il file nel menu, `disegnaMappa` carica il
TEI con `caricaTEI` (da `aiuti.js`: è la funzione della settimana 5), poi:

```js
const confronto = voce.didattico ? undefined : firmaVerso;
...
matrice = es.matriceVersi(doc, confronto);
```

Per il file didattico passa `undefined`, e la tua `matriceVersi` usa il valore
predefinito, `testoVerso`: un argomento `undefined` fa scattare il valore predefinito
esattamente come un argomento mancante.

## 7. Il passo successivo: D3

Questa settimana hai scritto a mano, in circa duecento righe, quello che una libreria
come **D3** offre già pronto: `d3.scaleLinear()` e `d3.scaleBand()` sono le tue
`scalaLineare` e `scalaBande` (con molte opzioni in più); `d3.axisLeft(y)` è la tua
`asseY`, con tacche «belle» anche per i decimali; `d3.timeParse` e `d3.scaleTime`
lavorano con le date. E D3 ha un modo suo, molto potente, di collegare un array di dati
agli elementi SVG e di aggiornarli quando i dati cambiano, con animazioni.

Quando conviene passarci? Quando i grafici diventano molti e interattivi (zoom,
filtri, transizioni), o quando servono forme complesse (reti, alberi, mappe). Per i
quattro grafici di un'edizione, il codice di questa settimana basta ed è tutto tuo:
nessuna dipendenza da aggiornare, nessuna documentazione da inseguire. Se un giorno
aprirai D3, riconoscerai le idee: dominio, intervallo, margini, bande, `<g>` per gli
assi. Ne riparliamo alla fine della settimana 8.

## 8. Nel tuo codice

Due letture, una per ciascuna metà della lezione.

**Le date, in Python.** Lo script del catalogo dell'edizione ricava l'anno dalla data.
[catalogo.py](https://github.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/blob/main/build/catalogo.py#L30-L33)
(bertolucci-scartafacci-TEI-edition), righe 30–33:

```python
def anno_di(data):
    anni = re.findall(r"\d{4}", data or "")
    if not anni: return "/"
    return anni[0] if len(set(anni)) == 1 else f"{min(anni)}–{max(anni)}"
```

- **Riga 31**: tutti i gruppi di quattro cifre nella data (`data or ""` evita l'errore se
  la data manca). È il nostro filtro sulle parole di quattro caratteri, in una riga.
- **Riga 32**: nessun anno, una barra `/`. Noi restituiamo `null`: un valore che il codice
  può riconoscere, invece di un segno che bisogna ricordarsi di controllare.
- **Riga 33**: se gli anni sono tutti uguali (`set` toglie i doppioni), l'anno; altrimenti
  «minimo–massimo». È la nostra regola dell'«intervallo», ridotta agli anni.

C'è un dettaglio sottile: `min(anni)` e `max(anni)` confrontano **stringhe**, non numeri
(`findall` restituisce stringhe). Per anni di quattro cifre l'ordine alfabetico coincide
con quello numerico, quindi il risultato è giusto; ma è un caso fortunato, lo stesso su
cui contiamo per le date ISO. In `interpretaData` trasformiamo gli anni in numeri con
`map(Number)` prima di usare `Math.min` e `Math.max`, che con le stringhe
funzionerebbero comunque (le convertono), ma così l'intenzione è chiara.

La funzione Python è perfetta per il suo scopo, una colonna «Anno» in una tabella. La
nostra fa un lavoro diverso perché il grafico chiede di più: il giorno e il mese quando ci
sono, e la precisione.

**Il download, in JavaScript.** Il visualizzatore dell'indice d'impatto del Castello
esporta CSV e JSON con la stessa tecnica di oggi.
[3-visualizzatore-indice.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L248-L252)
(castello-anima-TEI-IA), righe 248–252:

```js
function download(name,text,type){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([text],{type}));
  a.download=name; a.click();
}
```

- **Riga 249**: il link.
- **Riga 250**: Blob e indirizzo temporaneo in una riga. `{type}` è la scorciatoia del
  giorno 2: vuol dire `{ type: type }`.
- **Riga 251**: nome del file e clic.

È la nostra `scarica`, più compatta. Due differenze, entrambe piccole. Il link non viene
aggiunto alla pagina prima del clic: i browser di oggi lo accettano (qualche browser
vecchio no, ed è il motivo per cui molti esempi in rete fanno `append` e `remove`).
E manca `URL.revokeObjectURL`: ogni esportazione lascia in memoria una copia del file
finché la pagina resta aperta. Per qualche CSV non se ne accorge nessuno; in una pagina
che esporta molti grafici grandi, conviene liberarla. Il codice, per il resto, è giusto
e chiaro: le funzioni `exportCSV` ed `exportJSON` che la chiamano (righe 253–265) sono un
buon esempio di come separare il «che cosa salvare» dal «come salvarlo», proprio come
`svgComeTesto` e `scarica`.

## 9. Gli esercizi di oggi

Sezione `G5` di [`esercizi.js`](esercizi.js). Le costanti `MESI`, `UN_GIORNO`,
`MARGINI_TEMPO`, `RIGA` e le funzioni `iso` e `giorniDelMese` sono già scritte.

### Esercizio 1 · `interpretaData`

Le regole del paragrafo 2. I test provano le date del catalogo, «febbraio 1932»
(bisestile), «1932-1930» (due anni con il trattino, in ordine inverso), «Parma, 3 marzo
1933.» e due date senza anno.

```js
export function interpretaData(testo) {
  let pulito = testo.toLowerCase();
  for (const segno of [",", ".", "-", "–"]) pulito = pulito.replaceAll(segno, " ");
  const parole = ___;
  const anni = ___;
  if (anni.length === 0) return null;
  if (anni.length >= 2) {
    return { inizio: iso(___, 1, 1), fine: iso(___, 12, 31), precisione: "intervallo" };
  }
  const anno = anni[0];
  const posMese = parole.findIndex(p => MESI.includes(p));
  if (posMese === -1) return { ___ };
  const mese = MESI.indexOf(parole[posMese]) + 1;
  const giorno = posMese > 0 ? Number(parole[posMese - 1]) : NaN;
  if (giorno >= 1 && giorno <= 31) {
    return { ___ };
  }
  return { inizio: iso(anno, mese, 1), fine: iso(anno, mese, giorniDelMese(anno, mese)), precisione: "mese" };
}
```

<details>
<summary>Suggerimento 1</summary>

Le parole e gli anni sono le due righe del primo riquadro del paragrafo 2. Per
l'intervallo: `Math.min(...anni)` e `Math.max(...anni)`.
</details>

<details>
<summary>Suggerimento 2</summary>

Solo l'anno: `{ inizio: iso(anno, 1, 1), fine: iso(anno, 12, 31), precisione: "anno" }`.
Il giorno: `{ inizio: iso(anno, mese, giorno), fine: iso(anno, mese, giorno), precisione: "giorno" }`.
Perché `giorno >= 1` funziona anche quando `giorno` è `NaN`? Perché ogni confronto con
`NaN` è falso.
</details>

### Esercizio 2 · `lineaDelTempo`

Il riquadro del paragrafo 4 come funzione, con l'interpretazione delle date dentro e le
classi al posto dei colori. Riceve `[{ etichetta, data }]` e un oggetto di opzioni con
`larghezza` (predefinita 560). La consegna completa è nel commento in `esercizi.js`. I
passi:

1. interpretare le date, togliere quelle `null`, ordinare per inizio:

   ```js
   const datate = voci
     .map(v => ({ ...v, periodo: interpretaData(v.data) }))
     .filter(v => v.periodo !== null)
     .toSorted((a, b) => a.periodo.inizio.localeCompare(b.periodo.inizio));
   ```

2. l'`<svg>` (`creaSvg`), con `class="grafico tempo"`, `role="img"`, l'`aria-label` e il
   `<title>`; se non resta nessuna voce, restituirlo subito con il solo `<title>`;
3. il primo e l'ultimo anno (`Number(inizio.slice(0, 4))`, e `Math.min`/`Math.max`), la
   scala;
4. le linee e le scritte degli anni (classe `anno`);
5. per ogni voce: l'etichetta (classe `etichetta`), e un `<circle class="evento giorno">`
   oppure un `<rect class="evento PRECISIONE">`, ciascuno con il suo `<title>`
   `"etichetta: data"` (la data così come è scritta nel catalogo).

<details>
<summary>Suggerimento 1</summary>

L'altezza è `MARGINI_TEMPO.alto + datate.length * RIGA + MARGINI_TEMPO.basso`. Il caso
vuoto va gestito **dopo** aver creato l'`<svg>` ma **prima** di calcolare gli anni:
`Math.min()` senza argomenti dà `Infinity`, e il ciclo degli anni non finirebbe bene.
</details>

<details>
<summary>Suggerimento 2</summary>

Il ciclo degli anni va da `primo` a `ultimo + 1` compreso (le linee), e la scritta solo
se `anno <= ultimo`. Il test conta 4 linee e 3 scritte per un periodo 1930–1932.
</details>

<details>
<summary>Suggerimento 3</summary>

Per la classe del rettangolo: `` `evento ${v.periodo.precisione}` ``. Il `<title>` va
**dentro** il cerchio o il rettangolo: crealo in una variabile, `segno.append(...)`, poi
`svg.append(segno)`.
</details>

### Esercizio 3 · `svgComeTesto`

Il paragrafo 5, primo e secondo passo: copia, `<style>` in testa se `css` non è vuoto,
dichiarazione XML, un a capo, serializzazione.

<details>
<summary>Suggerimento</summary>

```js
  const copia = svg.cloneNode(true);
  if (css !== "") copia.prepend(creaElemento("style", {}, css));
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(copia);
```

Le virgolette esterne sono semplici perché dentro ci sono le doppie.
</details>

Verifica: [pagina di verifica](../../verifica.html), «Settimana 7», «giorno 5». Poi apri
`grafici.html` (senza `?soluzioni`): se tutti i giorni hanno ✓, vedi tutti i grafici.
Prova un **Scarica SVG**, e apri il file scaricato con un doppio clic: si apre in Edge,
con i colori, perché il CSS è dentro il file. Puoi anche trascinarlo in un documento di
Word o in una presentazione.

## 10. Ripasso della settimana

Che cosa sai fare adesso, in ordine:

- **SVG è XML** (G1): elementi `<svg>`, `<rect>`, `<line>`, `<circle>`, `<text>`, `<path>`,
  `<g>`; coordinate con la `y` verso il basso; il `viewBox` come porzione del disegno; i
  colori con `fill`/`stroke`, e `currentColor` per seguire il tema.
- **Il namespace** (G1): ogni elemento SVG va creato con
  `createElementNS("http://www.w3.org/2000/svg", nome)`; gli attributi con `setAttribute`;
  il testo con `textContent`. La tua `creaElemento` fa tutto in una riga.
- **Le scale** (G2): una proporzione, scritta come funzione che restituisce una funzione;
  l'intervallo al contrario per capovolgere la `y`; le bande per le categorie; le tacche;
  l'asse; i margini.
- **Il grafico a barre** (G3): dati in forma `{ etichetta, valore }`, opzioni con valori
  predefiniti, colori nel CSS con le classi, accessibilità con `role="img"`,
  `aria-label` e `<title>`; e la lettura critica di quello che il grafico conta.
- **La mappa dei versi** (G4): una tabella prima del disegno; una funzione di confronto
  passata come argomento; la griglia con due cicli; che cosa la mappa rivela dei testi
  e della codifica.
- **Il tempo e l'esportazione** (G5): interpretare date incerte e dichiararne la
  precisione; `Date.parse`; punti e barre; `XMLSerializer`, `cloneNode`, `Blob`, il
  download.

La settimana prossima metterai tutto insieme in un **visualizzatore**: una pagina che
apre un file TEI (anche dal tuo computer, senza pubblicarlo), ne mostra il testo fase per
fase e accanto i grafici di questa settimana, collegati fra loro.

## 11. Verifica e diario

1. Perché «28 gennaio 1931» e «1931» non vanno disegnati allo stesso modo sulla linea del tempo?
2. Che cosa restituisce `Date.parse("28 gennaio 1931")`, e perché?
3. A che cosa serve `cloneNode(true)` in `svgComeTesto`?
4. Un file `.svg` salvato dal tuo grafico si apre tutto nero. Che cosa manca?

<details>
<summary>Risposte</summary>

1. Perché il primo è un giorno preciso (un punto), il secondo un periodo di un anno (una
   barra): disegnarli uguali direbbe che conosciamo il giorno anche del secondo.
2. `NaN`: `Date.parse` capisce le date ISO, non le date in italiano. Per questo serve
   `interpretaData`.
3. A lavorare su una copia: lo `<style>` aggiunto per il file non deve entrare nel
   grafico che è nella pagina.
4. Il CSS: le classi `barra`, `cella`... prendono i colori dal foglio di stile della
   pagina, che nel file non c'è. Va passato a `svgComeTesto` come secondo argomento,
   perché finisca in uno `<style>` dentro il file.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 7 · G5». È la
fine della settimana: aggiungi anche quale dei quattro grafici ti è sembrato più utile per
il tuo lavoro, e perché.
