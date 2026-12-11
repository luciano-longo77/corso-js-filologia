# Settimana 7 · Giorno 3 · Il grafico a barre: dati, colori, accessibilità

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- preparare i dati di un grafico dal catalogo: interventi per file e interventi per mano;
- montare un grafico a barre completo con le scale, l'asse e le etichette di ieri;
- passare le opzioni a una funzione con un oggetto e i valori predefiniti;
- colorare un grafico con le **classi CSS**, anche per il tema scuro;
- rendere un grafico **accessibile**: `<title>`, `role="img"`, `aria-label`;
- leggere un grafico con occhio critico: che cosa mostra davvero, e che cosa no.

Oggi nasce il primo grafico vero del corpus. Non c'è quasi niente di nuovo da imparare
sul disegno: i pezzi li hai tutti (`creaSvg`, `creaElemento`, le scale, l'asse). Si tratta
di montarli, e poi di curare le due cose che distinguono un grafico da un disegno: i
**colori** messi al posto giusto e la **descrizione** per chi il grafico non lo vede.

---

## 1. I dati del grafico: una forma sola

Un grafico a barre ha bisogno di pochissimo: per ogni barra, un'**etichetta** (che cosa
è) e un **valore** (quanto è alta). Decidiamo una forma unica per questi dati, un array
di oggetti:

```js
[{ etichetta: "AuIn1", valore: 7 }, { etichetta: "AuIn2", valore: 9 }, ...]
```

Avere una forma unica è una scelta di progetto importante. La funzione che disegna non
sa niente di file, mani o fasi: riceve etichette e valori. Le funzioni che **preparano**
i dati, invece, sanno tutto del catalogo e niente di SVG. Così la stessa funzione di
disegno servirà per gli interventi per file, per gli interventi per mano e, domani, per
i cambiamenti per fase.

Gli interventi per file si preparano con `filter` e `map` (settimana 2). Il file
didattico `esempio.xml` resta fuori: il suo testo è inventato, non fa parte del corpus.

```js prova
const catalogo = [
  { id: "AuIn1", interventi: { add: 3, del: 4 }, mani: { pen1: 7, pen2: 2 }, didattico: false },
  { id: "AuIn2", interventi: { add: 5, del: 4 }, mani: { pen2: 3, pen1: 6 }, didattico: false },
  { id: "AuIn5", interventi: { add: 29, del: 33 }, mani: {}, didattico: false },
  { id: "Esempio1", interventi: { add: 6, del: 5 }, mani: { pen2: 6, pen1: 6 }, didattico: true },
];

const dati = catalogo
  .filter(voce => !voce.didattico)
  .map(voce => ({ etichetta: voce.id, valore: (voce.interventi?.add ?? 0) + (voce.interventi?.del ?? 0) }));
console.log(dati);
```

```text
[
  { etichetta: "AuIn1", valore: 7 },
  { etichetta: "AuIn2", valore: 9 },
  { etichetta: "AuIn5", valore: 62 }
]
```

(Il catalogo dentro il riquadro è un estratto di quello vero, `dati/catalogo.js`, con i
soli campi che servono.) Nota le parentesi tonde intorno all'oggetto nella freccia:
`voce => ({ ... })`. Senza, JavaScript leggerebbe la graffa come l'inizio del corpo della
funzione, non come un oggetto. E `?.` con `??` (settimana 2) fanno valere 0 un numero
che manca.

### Gli interventi per mano: sommare per chiave

Le mani sono più interessanti. Ogni voce ha un oggetto come `{ pen1: 7, pen2: 2 }`, e
le chiavi non sono sempre nello stesso ordine (AuIn2 ha prima `pen2`); AuIn5 ha un
oggetto vuoto, perché il suo file non dichiara `@hand`. Vogliamo il totale per mano su
tutto il corpus. L'idea è un oggetto che fa da **contatore**:

```js prova
const catalogo = [
  { id: "AuIn1", mani: { pen1: 7, pen2: 2 }, didattico: false },
  { id: "AuIn2", mani: { pen2: 3, pen1: 6 }, didattico: false },
  { id: "AuIn5", mani: {}, didattico: false },
  { id: "Esempio1", mani: { pen2: 6, pen1: 6 }, didattico: true },
];

const totali = {};
for (const voce of catalogo) {
  if (voce.didattico) continue;
  for (const [mano, n] of Object.entries(voce.mani ?? {})) {
    totali[mano] = (totali[mano] ?? 0) + n;
  }
}
console.log(totali);
const dati = Object.keys(totali).toSorted().map(mano => ({ etichetta: mano, valore: totali[mano], classe: `mano-${mano}` }));
console.log(dati);
```

```text
{ pen1: 13, pen2: 5 }
[
  { etichetta: "pen1", valore: 13, classe: "mano-pen1" },
  { etichetta: "pen2", valore: 5, classe: "mano-pen2" }
]
```

- `continue` salta al giro successivo del ciclo: le voci didattiche non contano.
- `totali[mano] = (totali[mano] ?? 0) + n` è la riga del contatore: la prima volta che
  una mano compare, `totali[mano]` è `undefined`, e `?? 0` lo fa valere 0.
- Alla fine ordiniamo le mani per nome con `toSorted()` (pen1 prima di pen2), perché
  l'ordine delle barre non deve dipendere dall'ordine casuale delle chiavi nei file.
- Ogni dato ha anche una `classe`, `"mano-pen1"`: fra poco servirà a dare a ogni mano il
  suo colore.

> **Se vieni da Python.** È il `Counter` della
> [settimana 10, giorno 1](https://luciano-longo77.github.io/corso-python-filologia/#09-calcolo-e-immagini/giorno-1):
> `totali.update(voce["mani"])` per ogni voce. In JavaScript non c'è un `Counter` già
> pronto, e il contatore si scrive a mano con `?? 0`.

## 2. Montare il grafico

Ecco un grafico a barre completo, in un solo riquadro. È lungo perché deve contenere
tutte le funzioni dei giorni scorsi (un riquadro gira da solo e non può importarle), ma
la parte nuova è solo quella dopo il commento `// il grafico`.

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
function scalaBande(chiavi, [r0, r1], spazio = 0.2) {
  const passo = (r1 - r0) / chiavi.length, larghezza = passo * (1 - spazio);
  return { larghezza, posizione: k => r0 + chiavi.indexOf(k) * passo + (passo - larghezza) / 2 };
}
function tacche(massimo, quante = 5) {
  const passo = Math.max(1, Math.ceil(massimo / quante)), valori = [0];
  while (valori.at(-1) < massimo) valori.push(valori.at(-1) + passo);
  return valori;
}

// il grafico
const dati = [
  { etichetta: "AuIn1", valore: 7 }, { etichetta: "AuIn2", valore: 9 }, { etichetta: "AuIn2_2", valore: 7 },
  { etichetta: "AuIn3", valore: 12 }, { etichetta: "AuIn4", valore: 7 }, { etichetta: "AuIn5", valore: 62 },
];
const larghezza = 480, altezza = 240;
const MARGINI = { alto: 20, destra: 10, basso: 30, sinistra: 40 };

const valoriAsse = tacche(Math.max(0, ...dati.map(d => d.valore)));
const y = scalaLineare([0, valoriAsse.at(-1)], [altezza - MARGINI.basso, MARGINI.alto]);
const x = scalaBande(dati.map(d => d.etichetta), [MARGINI.sinistra, larghezza - MARGINI.destra]);

const svg = creaElemento("svg", { viewBox: `0 0 ${larghezza} ${altezza}`, width: larghezza, height: altezza });
const asse = creaElemento("g", { stroke: "currentColor", fill: "currentColor", "font-size": 11 });
for (const v of valoriAsse) {
  asse.append(
    creaElemento("line", { x1: MARGINI.sinistra - 4, y1: y(v), x2: MARGINI.sinistra, y2: y(v) }),
    creaElemento("text", { x: MARGINI.sinistra - 6, y: y(v), "text-anchor": "end", "dominant-baseline": "middle",
                           stroke: "none" }, String(v)),
  );
}
asse.append(creaElemento("line", { x1: MARGINI.sinistra, y1: y(0), x2: MARGINI.sinistra, y2: y(valoriAsse.at(-1)) }));
svg.append(asse);

for (const d of dati) {
  const sinistra = x.posizione(d.etichetta);
  const centro = sinistra + x.larghezza / 2;
  svg.append(
    creaElemento("rect", { x: sinistra, y: y(d.valore), width: x.larghezza, height: y(0) - y(d.valore), fill: "#3f6fb0" }),
    creaElemento("text", { x: centro, y: y(d.valore) - 4, "text-anchor": "middle", fill: "currentColor", "font-size": 11 }, String(d.valore)),
    creaElemento("text", { x: centro, y: altezza - MARGINI.basso + 16, "text-anchor": "middle", fill: "currentColor", "font-size": 12 }, d.etichetta),
  );
}
palco.append(svg);
console.log(valoriAsse, svg.querySelectorAll("rect").length);
```

```text
[0, 13, 26, 39, 52, 65] 6
```

Sei barre, l'asse da 0 a 65, il valore sopra ogni barra e il nome del file sotto.
Ripercorriamo l'ordine delle operazioni, che è sempre lo stesso in ogni grafico:

1. **i dati**: l'array di etichette e valori;
2. **le misure**: larghezza, altezza, margini;
3. **le scale**: dal massimo dei dati alle tacche, dalle tacche alla scala verticale;
   dalle etichette alla scala a bande;
4. **l'asse**;
5. **le barre e le etichette**, una per dato, con le scale.

Nel gruppo dell'asse ho messo `stroke` e `fill` sul `<g>`: valgono per tutti i figli.
Ma un testo con un contorno (`stroke`) diventa sbavato, quindi sui `<text>` lo tolgo con
`stroke: "none"`. È un esempio di come gli attributi si **ereditano** dal gruppo e si
possono ridefinire sul singolo elemento.

**Prova tu.** Cambia il valore di AuIn5 da 62 a 20 ed esegui: l'asse si ricalcola
(0, 4, 8, ... 20) e tutte le barre si allungano. È il vantaggio delle scale calcolate dai
dati: non c'è un numero da correggere a mano.

## 3. Le opzioni: un oggetto con i valori predefiniti

Nell'esercizio il grafico diventa una funzione. Quali argomenti deve ricevere? I dati,
certo. Poi la larghezza, l'altezza, il titolo... e domani magari il colore, il passo
delle tacche. Una funzione con sei argomenti in fila, `graficoBarre(dati, 480, 240,
"Titolo", ...)`, è illeggibile: chi legge la chiamata non sa che cosa sia `240`.

La soluzione abituale è un **oggetto di opzioni**, con la destrutturazione nei parametri
e un valore predefinito per ciascuna opzione:

```js prova
function graficoBarre(dati, { larghezza = 480, altezza = 240, titolo = "Grafico a barre" } = {}) {
  return `${titolo}: ${dati.length} barre in ${larghezza} × ${altezza}`;
}

console.log(graficoBarre([1, 2, 3]));
console.log(graficoBarre([1, 2, 3], { titolo: "Interventi per mano" }));
console.log(graficoBarre([1, 2, 3], { altezza: 300, larghezza: 600 }));
```

```text
Grafico a barre: 3 barre in 480 × 240
Interventi per mano: 3 barre in 480 × 240
Grafico a barre: 3 barre in 600 × 300
```

Leggiamo il secondo parametro a pezzi:

- `{ larghezza, altezza, titolo }` è una destrutturazione: «dall'oggetto che mi passi,
  prendi queste tre proprietà e chiamale così»;
- `larghezza = 480` dentro le graffe: se l'oggetto non ha `larghezza` (o vale
  `undefined`), usa 480;
- `= {}` alla fine: se non passi **nessun** oggetto, usa un oggetto vuoto (e quindi
  tutti i valori predefiniti). Senza questo, `graficoBarre(dati)` darebbe un errore,
  perché non si può destrutturare `undefined`:

```js prova errore
function graficoBarre(dati, { larghezza = 480 }) {
  return larghezza;
}
graficoBarre([1, 2, 3]);
```

```text
TypeError: Cannot read properties of undefined (reading 'larghezza')
```

Il messaggio dice: «non posso leggere la proprietà `larghezza` di `undefined`». Il
secondo argomento manca, quindi vale `undefined`, e JavaScript prova a prenderne la
`larghezza`. (Nella console di Edge il messaggio può dire anche *Cannot destructure
property 'larghezza'*: è lo stesso errore.) La cura è quel `= {}`.

Le opzioni si possono passare in qualunque ordine e solo quelle che servono: è il
motivo per cui quasi tutte le librerie di grafici funzionano così.

## 4. I colori nel CSS, non negli attributi

Fin qui abbiamo scritto i colori come attributi: `fill: "#3f6fb0"`. Funziona, ma ha tre
difetti.

1. **Sono sparsi.** Per cambiare il blu delle barre bisogna trovare ogni punto del codice
   in cui è scritto.
2. **Non seguono il tema.** Un colore scritto nell'attributo è quello, con il tema chiaro
   e con il tema scuro.
3. **Mescolano due mestieri.** La funzione che disegna decide anche l'aspetto: se un
   giorno vuoi un grafico in bianco e nero per la stampa, devi cambiare JavaScript.

La soluzione è quella che conosci dalla settimana 3 per l'HTML: il JavaScript mette le
**classi** (`class="barra mano-pen1"`), il **CSS** decide i colori. Per gli elementi SVG
le proprietà CSS hanno i nomi degli attributi: `fill`, `stroke`, `stroke-width`,
`font-size`. (Non `color` e `background`, che per SVG non colorano le forme: un errore
frequente.)

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
function creaElemento(nome, attributi = {}, testo) {
  const el = document.createElementNS(SVG_NS, nome);
  for (const [chiave, valore] of Object.entries(attributi)) el.setAttribute(chiave, valore);
  if (testo !== undefined) el.textContent = testo;
  return el;
}

const stile = document.createElement("style");
stile.textContent = `
  .grafico text { fill: currentColor; font: 12px system-ui, sans-serif; }
  .barra { fill: #8c8c8c; }
  .barra.mano-pen1 { fill: #3f6fb0; }
  .barra.mano-pen2 { fill: #b5475b; }
  .barra:hover { fill-opacity: 0.7; }
  @media (prefers-color-scheme: dark) {
    .barra.mano-pen1 { fill: #7ea6dd; }
    .barra.mano-pen2 { fill: #e48a9a; }
  }`;
document.head.append(stile);

const svg = creaElemento("svg", { viewBox: "0 0 260 90", width: 260, height: 90, class: "grafico" });
const dati = [{ etichetta: "pen1", valore: 31, classe: "mano-pen1" },
              { etichetta: "pen2", valore: 12, classe: "mano-pen2" },
              { etichetta: "pen3", valore: 5 }];
for (let i = 0; i < dati.length; i++) {
  const d = dati[i];
  svg.append(
    creaElemento("rect", { class: d.classe ? `barra ${d.classe}` : "barra", x: 50, y: 10 + i * 25,
                           width: d.valore * 6, height: 18 }),
    creaElemento("text", { x: 44, y: 23 + i * 25, "text-anchor": "end" }, d.etichetta),
  );
}
palco.append(svg);
console.log(svg.querySelector("rect").getAttribute("class"));
```

```text
barra mano-pen1
```

Tre barre orizzontali (questa volta la lunghezza è sulla `x`, per variare): pen1 blu,
pen2 rosso scuro, e una terza mano senza classe propria, grigia. Passa il mouse sopra
una barra: si schiarisce, grazie alla regola `:hover`. Se il tuo sistema usa il tema
scuro, i colori sono più chiari: li cambia la regola `@media (prefers-color-scheme:
dark)`, la stessa che usano la pagina del corso e la pagina di verifica.

Quattro cose da notare.

- **Un elemento, più classi.** `class="barra mano-pen1"` dà all'elemento due classi,
  separate da uno spazio. Il selettore `.barra.mano-pen1` (senza spazio fra i due punti)
  vuol dire «un elemento che ha **entrambe** le classi». La regola `.barra` vale per
  tutte le barre, e fa da colore di riserva per le mani che non hanno un colore loro.
- **Il CSS vince sugli attributi.** Se un `<rect>` ha `fill="black"` come attributo e il
  CSS dice `fill: #3f6fb0`, vince il CSS. Gli attributi come `fill` si chiamano
  «attributi di presentazione» e hanno la priorità più bassa: sono un'impostazione di
  base che qualunque foglio di stile può cambiare. Per questo ieri l'asse aveva
  `stroke="currentColor"` come attributo: va bene così, e una pagina che vuole un asse
  grigio lo può ottenere con una riga di CSS.
- **Il testo.** La regola `.grafico text { fill: currentColor; ... }` dà a tutti i testi
  del grafico il colore del testo della pagina e un carattere uniforme: nessun `<text>`
  ha più bisogno dei suoi attributi `fill` e `font-size`.
- **Lo `<style>`.** Nel riquadro creo l'elemento `<style>` e lo aggiungo all'`<head>`
  della pagina: è il modo di mettere del CSS da JavaScript. In una pagina vera il CSS sta
  nel file HTML o in un file `.css`, come nella pagina `grafici.html` di venerdì.

> **Scegliere i colori.** Due colori di mano devono essere distinguibili anche da chi
> non vede bene il rosso e il verde (circa un uomo su dodici): blu e rosso scuro vanno
> bene, rosso e verde no. E un colore non deve mai essere l'**unica** informazione: in un
> grafico a barre l'etichetta sotto la barra dice comunque di quale mano si tratta.

## 5. Accessibilità: il grafico per chi non lo vede

Un grafico è un'immagine. Chi usa un **lettore di schermo** (un programma che legge ad
alta voce la pagina: lo usano le persone cieche o ipovedenti, e la pagina del corso ne
ha uno semplice) cosa sente, arrivato al nostro SVG? Senza accorgimenti, una serie di
numeri e sigle sparse: «0, 13, 26, 39, 7, AuIn1, 9, AuIn2...». Inutile.

Tre accorgimenti, piccoli, risolvono il problema.

1. **`role="img"`** sull'`<svg>`: dice ai lettori di schermo «questo è un'immagine,
   trattala come un tutto», invece di leggerne i pezzi uno per uno.
2. **`aria-label`** sull'`<svg>`: il testo che il lettore di schermo legge al posto
   dell'immagine. Deve dire quello che il grafico mostra, con i numeri: «Interventi per
   mano. pen1: 31; pen2: 12.» È il testo alternativo, come l'`alt` di un'immagine.
3. **`<title>`** come **primo figlio** dell'`<svg>`: un titolo breve. Il browser lo mostra
   anche come suggerimento al passaggio del mouse sul grafico.

E un quarto, che aiuta tutti: un `<title>` **dentro ogni barra**, con etichetta e
valore. Al passaggio del mouse sulla barra compare il numero esatto: utile quando le
barre sono vicine e il valore stampato sopra non si legge.

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
function creaElemento(nome, attributi = {}, testo) {
  const el = document.createElementNS(SVG_NS, nome);
  for (const [chiave, valore] of Object.entries(attributi)) el.setAttribute(chiave, valore);
  if (testo !== undefined) el.textContent = testo;
  return el;
}
function descriviBarre(dati, titolo) {
  if (dati.length === 0) return `${titolo}. Nessun dato.`;
  return `${titolo}. ` + dati.map(d => `${d.etichetta}: ${d.valore}`).join("; ") + ".";
}

const dati = [{ etichetta: "pen1", valore: 31 }, { etichetta: "pen2", valore: 12 }];
const titolo = "Interventi per mano";
const svg = creaElemento("svg", { viewBox: "0 0 260 70", width: 260, height: 70,
                                  role: "img", "aria-label": descriviBarre(dati, titolo) });
svg.append(creaElemento("title", {}, titolo));
for (let i = 0; i < dati.length; i++) {
  const barra = creaElemento("rect", { x: 10, y: 10 + i * 30, width: dati[i].valore * 7, height: 22, fill: "#3f6fb0" });
  barra.append(creaElemento("title", {}, `${dati[i].etichetta}: ${dati[i].valore}`));
  svg.append(barra);
}
palco.append(svg);
console.log(svg.getAttribute("aria-label"));
console.log(svg.firstElementChild);
```

```text
Interventi per mano. pen1: 31; pen2: 12.
<title xmlns="http://www.w3.org/2000/svg">Interventi per mano</title>
```

Passa il mouse su una barra e aspetta un attimo: compare «pen1: 31». Sullo sfondo del
grafico, invece, compare il titolo.

`descriviBarre` è il terzo esercizio di oggi. Nota il caso «nessun dato»: un grafico
vuoto deve dirlo, non tacere.

> **`<title>` non è il `title` HTML.** In HTML, `title` è un **attributo**
> (`<span title="...">`), come nel codice di `manink` che hai visto ieri. In SVG è un
> **elemento** figlio. Un attributo `title` su un `<rect>` non fa niente.

Per i lettori di schermo esistono strumenti più ricchi (un `<desc>` con una descrizione
lunga, o una tabella HTML con gli stessi dati accanto al grafico, magari nascosta in un
`<details>`). Per il nostro uso, `role`, `aria-label` e `<title>` sono il minimo da non
dimenticare mai, ed è quello che controllano i test.

## 6. Leggere il grafico con occhio critico

Il grafico degli interventi per file dice una cosa sola, a gran voce: AuIn5 ha 62
interventi, gli altri fra 7 e 12. È vero, ma è tutta la verità? Tre domande da filologo.

1. **Quanto è lungo il testo?** AuIn5 ha 28 versi, AuIn4 ne ha 9. Più versi, più
   occasioni di correggere. Un confronto più giusto è il numero di interventi **per
   verso**: 62 / 28 ≈ 2,2 per AuIn5, 7 / 9 ≈ 0,8 per AuIn4. La differenza resta, ma è
   meno schiacciante.
2. **Che cosa si conta?** Il catalogo conta gli elementi `<add>` e `<del>`. Una
   sostituzione (`<subst>`) ne contiene uno per tipo, quindi conta due. Un verso cassato e
   riscritto nel margine conta due come la correzione di una lettera. Il numero misura la
   **codifica**, non la «fatica» dell'autore.
3. **Che cosa manca?** Nel grafico delle mani, AuIn5 non c'è: il suo file non dichiara
   `@hand`, e il suo oggetto `mani` è vuoto. Le sue 62 correzioni non sono attribuite a
   nessuna mano. Chi guarda il grafico «interventi per mano» deve saperlo, altrimenti
   crede che pen1 e pen2 siano tutto.

Nessuna di queste è un errore di programmazione. Sono scelte, e un grafico onesto le
dichiara: in un titolo («Interventi codificati, `add` + `del`»), in una nota sotto, nella
descrizione per i lettori di schermo.

**Prova tu.** Nel riquadro del paragrafo 2, aggiungi a ogni dato i versi (AuIn1 18,
AuIn2 18, AuIn2_2 48, AuIn3 20, AuIn4 9, AuIn5 28) e disegna `valore / versi` invece di
`valore`. Le tacche non saranno più intere (con il nostro `tacche` l'asse va da 0 a 3 a
passi di 1): per un grafico di rapporti servirebbe un passo con i decimali. Accorgersene
è già capire perché le librerie hanno funzioni di tacche molto più raffinate della nostra.

## 7. Un clic su una barra

Un grafico nel browser può rispondere. Il meccanismo è quello della settimana 3:
`addEventListener` su un elemento. Gli elementi SVG ricevono i clic come quelli HTML.

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
function creaElemento(nome, attributi = {}, testo) {
  const el = document.createElementNS(SVG_NS, nome);
  for (const [chiave, valore] of Object.entries(attributi)) el.setAttribute(chiave, valore);
  if (testo !== undefined) el.textContent = testo;
  return el;
}

const dati = [{ etichetta: "AuIn3", valore: 12 }, { etichetta: "AuIn4", valore: 7 }];
const svg = creaElemento("svg", { viewBox: "0 0 200 60", width: 200, height: 60 });
const scritta = document.createElement("p");
scritta.textContent = "Fai clic su una barra.";
for (let i = 0; i < dati.length; i++) {
  const barra = creaElemento("rect", { x: 10, y: 5 + i * 28, width: dati[i].valore * 12, height: 22,
                                       fill: "#3f6fb0", "data-etichetta": dati[i].etichetta, style: "cursor: pointer" });
  barra.addEventListener("click", evento => {
    scritta.textContent = `Hai scelto ${evento.currentTarget.dataset.etichetta}.`;
  });
  svg.append(barra);
}
palco.append(svg, scritta);
svg.querySelector("rect").dispatchEvent(new Event("click"));
console.log(scritta.textContent);
```

```text
Hai scelto AuIn3.
```

L'ultima riga prima del `console.log` simula un clic sulla prima barra (è lo stesso
trucco che usano i test): per questo la scritta dice già «AuIn3». Fai clic sulla seconda
barra e la scritta cambia. Gli attributi `data-...` e `dataset` funzionano anche sugli
elementi SVG. Nel visualizzatore della settimana 8, un clic su una barra aprirà il file
corrispondente.

## 8. Nel tuo codice

Torniamo al rapporto di `manink`, per vedere come colora i suoi riquadri.
[rapporto.html](https://github.com/luciano-longo77/manink-manoscritti/blob/main/src/manink/modelli/rapporto.html#L27-L29),
righe 27–29, nel CSS:

```css
  .vista svg { position:absolute; inset:0; width:100%; height:100%; }
  .vista rect { fill:transparent; stroke-width:3; vector-effect:non-scaling-stroke; cursor:pointer; }
  .vista rect.sel { fill:rgba(255,220,0,.25); stroke-width:5; }
```

- **Riga 27**: l'SVG è steso sopra la fotografia, alla stessa grandezza (`inset:0` vuol
  dire «attaccato ai quattro bordi»).
- **Riga 28**: tutti i riquadri sono trasparenti dentro (`fill:transparent`), hanno un
  contorno spesso 3, e la mano a forma di dito al passaggio (`cursor:pointer`).
  `vector-effect:non-scaling-stroke` è una finezza: l'SVG viene ingrandito o rimpicciolito
  per seguire la foto, e con lui lo spessore delle linee (lo hai visto lunedì, con il
  `viewBox`); questa proprietà dice di tenere il contorno sempre a 3 pixel dello schermo,
  qualunque sia lo zoom.
- **Riga 29**: il riquadro selezionato (con la classe `sel`) ha un fondo giallo
  trasparente e un contorno più spesso. È esattamente il metodo di oggi: lo stato
  («selezionato») è una **classe** messa da JavaScript, l'aspetto lo decide il CSS.

E il colore del contorno? Quello invece è un attributo, alla
[riga 144](https://github.com/luciano-longo77/manink-manoscritti/blob/main/src/manink/modelli/rapporto.html#L144):
`stroke="${C.coloriMani[s.mano]}"`. Qui la scelta è giusta: i colori delle mani li
decide la configurazione di `manink`, e cambiano da un manoscritto all'altro, quindi non
possono stare in un CSS scritto una volta per tutte. Una regola utile: **classi** quando
i valori sono pochi e noti in anticipo (pen1, pen2; cambia, uguale); **attributi** (o la
proprietà `style`) quando il colore viene dai dati.

Una cosa che manca, e che dopo oggi sapresti aggiungere: l'`<svg>` della pagina non ha
né `role` né `aria-label` (riga 80). Lì il disegno accompagna una tabella con gli
stessi dati, quindi il danno è piccolo; ma un `aria-label="Riquadri delle righe,
colorati per mano"` costerebbe una riga.

## 9. Gli esercizi di oggi

Sezione `G3` di [`esercizi.js`](esercizi.js). La costante `MARGINI` è già scritta.

### Esercizio 1 · `datiInterventi`

Dal catalogo, i dati del grafico «interventi per file»: le voci non didattiche,
nell'ordine del catalogo, come `{ etichetta: id, valore: add + del }`. È il primo
riquadro del paragrafo 1. Il test usa il catalogo vero: deve dare 6 voci, con i valori
7, 9, 7, 12, 7, 62.

<details>
<summary>Suggerimento</summary>

`return catalogo.filter(...).map(...);`: copia le due righe del riquadro. Attenzione alle
parentesi tonde intorno all'oggetto restituito dalla freccia.
</details>

### Esercizio 2 · `datiMani`

Il secondo riquadro del paragrafo 1, come funzione. Sul catalogo vero il risultato è
pen1: 31 e pen2: 12.

<details>
<summary>Suggerimento</summary>

Tre parti: l'oggetto `totali` vuoto; i due cicli annidati con `continue` per le voci
didattiche; alla fine `Object.keys(totali).toSorted().map(...)`. Se un test dice che
ottieni `NaN`, hai dimenticato `?? 0` nella riga del contatore.
</details>

### Esercizio 3 · `descriviBarre`

Il titolo, un punto, uno spazio, le coppie `etichetta: valore` separate da `"; "`, un
punto. Senza dati: `"Titolo. Nessun dato."`. È nel riquadro del paragrafo 5.

### Esercizio 4 · `graficoBarre`

Il grafico completo, come funzione. La consegna esatta è nel commento sopra la funzione
in `esercizi.js`: leggila tutta. Riassunto:

- un `<svg>` da `creaSvg(larghezza, altezza)` con `class="grafico barre"`, `role="img"`,
  `aria-label` da `descriviBarre`, e un `<title>` come primo figlio;
- le scale come nel paragrafo 2, con `tacche` e i `MARGINI`;
- l'asse con la tua `asseY` (ieri), alla `x` di `MARGINI.sinistra`;
- per ogni dato: un `<rect>` con la classe `"barra"` (più la classe del dato, se c'è) e
  dentro il suo `<title>`; un `<text class="valore">` sopra la barra; un
  `<text class="etichetta">` sotto.

**Niente colori negli attributi**: le barre hanno solo le classi. Nella pagina di
verifica non vedrai il grafico (i test guardano la struttura); lo vedrai venerdì, nella
pagina `grafici.html`, con il CSS.

Uno scheletro:

```js
export function graficoBarre(dati, { larghezza = 480, altezza = 240, titolo = "Grafico a barre" } = {}) {
  const svg = creaSvg(larghezza, altezza);
  svg.setAttribute("class", "grafico barre");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", ___);
  svg.append(creaElemento("title", {}, titolo));

  const valoriAsse = tacche(Math.max(0, ...dati.map(d => d.valore)));
  const y = scalaLineare([0, valoriAsse.at(-1)], [___, ___]);
  const x = scalaBande(dati.map(d => d.etichetta), [___, ___]);
  svg.append(asseY(___, ___, MARGINI.sinistra));

  for (const d of dati) {
    const sinistra = x.posizione(d.etichetta);
    const centro = sinistra + x.larghezza / 2;
    const barra = creaElemento("rect", {
      class: d.classe ? `barra ${d.classe}` : "barra",
      x: sinistra, y: ___, width: ___, height: ___,
    });
    barra.append(creaElemento("title", {}, ___));
    svg.append(
      barra,
      creaElemento("text", { class: "valore", x: centro, y: ___, "text-anchor": "middle" }, String(d.valore)),
      creaElemento("text", { class: "etichetta", x: centro, y: ___, "text-anchor": "middle" }, d.etichetta),
    );
  }
  return svg;
}
```

<details>
<summary>Suggerimento 1</summary>

L'`aria-label` è `descriviBarre(dati, titolo)`. La scala verticale va da
`altezza - MARGINI.basso` a `MARGINI.alto`; quella a bande da `MARGINI.sinistra` a
`larghezza - MARGINI.destra`. L'asse: `asseY(y, valoriAsse, MARGINI.sinistra)`.
</details>

<details>
<summary>Suggerimento 2</summary>

La barra: `y: y(d.valore)`, `width: x.larghezza`, `height: y(0) - y(d.valore)`. Il titolo
della barra: `` `${d.etichetta}: ${d.valore}` ``. Il valore va a `y(d.valore) - 4`,
l'etichetta a `altezza - MARGINI.basso + 16`.
</details>

<details>
<summary>Suggerimento 3</summary>

Se il test «valori a zero» dice `NaN`, la tua `scalaLineare` non gestisce il dominio
`[0, 0]`: torna all'esercizio 1 di ieri. Se il test dice che le barre non sono figli
diretti dell'`<svg>`, le hai messe in un `<g>`: aggiungile direttamente all'`<svg>`.
</details>

Verifica: [pagina di verifica](../../verifica.html), «Settimana 7», «giorno 3».

## 10. Verifica e diario

1. Perché la funzione che disegna riceve `{ etichetta, valore }` e non direttamente il
   catalogo?
2. Un `<rect>` ha l'attributo `fill="black"` e il CSS della pagina dice
   `.barra { fill: #3f6fb0 }`; il rettangolo ha `class="barra"`. Di che colore è?
3. A che cosa servono `role="img"` e `aria-label` su un `<svg>`?
4. Perché nella firma `graficoBarre(dati, { larghezza = 480 } = {})` serve l'ultimo `= {}`?

<details>
<summary>Risposte</summary>

1. Per separare i mestieri: la stessa funzione di disegno serve per file, mani, fasi;
   la preparazione dei dati sa del catalogo, il disegno no.
2. `#3f6fb0`: il CSS vince sugli attributi di presentazione.
3. A far sì che il lettore di schermo tratti il grafico come un'immagine unica e legga,
   al suo posto, la descrizione con i numeri.
4. Perché senza oggetto di opzioni il secondo argomento è `undefined`, e destrutturare
   `undefined` è un errore; con `= {}` si usano i valori predefiniti.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 7 · G3».
