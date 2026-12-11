# Settimana 7 · Giorno 4 · La mappa dei versi

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- costruire dai file TEI una **tabella versi × fasi** che dice, cella per cella, se una
  fase cambia un verso;
- passare una **funzione come argomento** per decidere che cosa vuol dire «cambia»
  (il testo, oppure la struttura dell'apparato);
- disegnare una griglia con due cicli annidati, con le etichette di righe e colonne e una legenda;
- usare le funzioni sulle fasi già pronte in `aiuti.js`;
- leggere la mappa di `esempio.xml` e quella degli specimen, riconoscendo dove il grafico
  dice la verità e dove ripete un'abitudine della codifica.

Il grafico a barre di ieri contava. Quello di oggi **mostra un processo**: per ogni
verso e ogni fase, una cella; la cella è colorata se in quella fase il verso cambia.
Si legge come uno spartito: le colonne sono i tempi della scrittura (la prima stesura,
le correzioni a inchiostro, la revisione a matita, il testo critico), le righe sono i
versi. A colpo d'occhio si vede quali versi hanno impegnato l'autore e in quale campagna
correttoria. È la prima visualizzazione propriamente **genetica** del corso.

---

## 1. L'idea: una tabella prima del disegno

Ogni visualizzazione seria nasce da una tabella. Prima di pensare a rettangoli e colori,
costruiamo i dati. Per `esempio.xml`, i dati sono questi (in breve: ogni riga un verso,
ogni colonna una fase, nella cella il testo del verso in quella fase):

| v. | Tb0 | Tb1 | T1 | Tc |
|---|---|---|---|---|
| 1 | La nebbia scende… | uguale | uguale | uguale |
| 2 | e **l'albero** nudo… | e **il pioppo** nudo… | uguale | uguale |
| 3 | …un lume **si dichiara** | uguale | …un lume **si rivela** | uguale |
| 10 | …sopra **la** colline | uguale | uguale | …sopra **le** colline |

Da una tabella così, la mappa è quasi ovvia: una cella per casella, colorata dove c'è
scritto qualcosa di diverso da «uguale».

Tre decisioni, prima di scrivere codice.

1. **L'ordine delle colonne.** In `<listWit>` il testo critico `txt-c` viene per primo.
   Ma il testo critico non è una fase della scrittura: è il punto d'arrivo dell'editore.
   Nella mappa le colonne seguono il tempo: prima le fasi genetiche (`txt-1`, `txt-2`...),
   nell'ordine del file, e **Tc in fondo**.
2. **Che cosa vuol dire «cambia».** Una cella dice se il verso in quella fase è diverso
   dal verso nella fase **precedente** (la colonna a sinistra). La prima colonna non ha
   una fase precedente: il suo stato è «base».
3. **Il confronto per Tc.** Tc si confronta con l'ultima fase genetica: se è diverso,
   vuol dire che l'editore è intervenuto (una correzione, un'integrazione). Nell'esempio
   succede al v. 10, dove il testo critico corregge l'accordo «la colline».

## 2. Gli aiuti già pronti

Per riempire la tabella servono le funzioni della settimana 6: le fasi del documento e
il testo di un verso in una fase. Le trovi già scritte in [`aiuti.js`](aiuti.js), nella
cartella del modulo; `esercizi.js` le importa in cima. Quelle che userai:

| Funzione | Che cosa fa |
|---|---|
| `fasi(doc)` | le fasi di `<listWit>`, nell'ordine del file: `[{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" }, ...]` |
| `versi(doc)` | gli elementi `<l>` del `<body>`, nell'ordine del file |
| `testoVerso(l, idFase)` | il testo di lettura di un verso in una fase: dentro ogni `<app>` sceglie il `<rdg>` della fase, salta le cassature e le note, tiene le aggiunte |
| `firmaVerso(l, idFase)` | la «firma» strutturale del verso in una fase (paragrafo 6) |

Vale la pena aprire `aiuti.js` e leggerlo: è un buon ripasso delle settimane 4 e 6, e
sono una cinquantina di righe commentate. Non devi modificarlo.

I riquadri «Esegui» non possono importare file, quindi qui sotto useremo un piccolo
TEI scritto dentro il codice (quattro versi presi da `esempio.xml`, testo inventato per
il corso) e una versione ridotta di `testoVerso`, che sa scegliere il `<rdg>` e saltare
i `<del>`. Basta per vedere l'idea.

```js prova
const tei = `<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><front><div><listWit>
  <witness xml:id="txt-c">Tc, testo critico</witness>
  <witness xml:id="txt-1">Tb0, prima stesura</witness>
  <witness xml:id="txt-2">Tb1, correzioni a inchiostro</witness>
  <witness xml:id="txt-3">T1, revisione a matita</witness>
</listWit></div></front><body><lg>
  <l n="1">La nebbia scende lenta sui fossati</l>
  <l n="2">e <app><rdg wit="#txt-c">il pioppo</rdg><rdg wit="#txt-1">l'albero</rdg>
    <rdg wit="#txt-2"><subst><del>l'albero</del><add>il pioppo</add></subst></rdg>
    <rdg wit="#txt-3">il pioppo</rdg></app> nudo tace nella sera;</l>
  <l n="3">dalla cascina un lume <app><rdg wit="#txt-c">si rivela</rdg><rdg wit="#txt-1 #txt-2">si dichiara</rdg>
    <rdg wit="#txt-3"><subst><del>si dichiara</del><add>si rivela</add></subst></rdg></app></l>
  <l n="4">come un pensiero che non trova voce.</l>
</lg></body></text></TEI>`;
const doc = new DOMParser().parseFromString(tei, "application/xml");

function testoVerso(nodo, idFase) {
  let testo = "";
  for (const figlio of nodo.childNodes) {
    if (figlio.nodeType === Node.TEXT_NODE) testo += figlio.data;
    else if (figlio.localName === "app") {
      const rdg = Array.from(figlio.children).find(r => r.getAttribute("wit").split(" ").includes(`#${idFase}`));
      if (rdg) testo += testoVerso(rdg, idFase);
    } else if (figlio.localName !== "del") testo += testoVerso(figlio, idFase);
  }
  return testo.replace(/\s+/g, " ").trim();
}

const fasi = Array.from(doc.querySelectorAll("witness"), w => ({
  id: w.getAttribute("xml:id"), sigla: w.textContent.split(",")[0],
}));
console.log(fasi.map(f => f.sigla));
const v2 = doc.querySelectorAll("l")[1];
for (const f of fasi) console.log(f.sigla, "·", testoVerso(v2, f.id));
```

```text
["Tc", "Tb0", "Tb1", "T1"]
Tc · e il pioppo nudo tace nella sera;
Tb0 · e l'albero nudo tace nella sera;
Tb1 · e il pioppo nudo tace nella sera;
T1 · e il pioppo nudo tace nella sera;
```

`testoVerso` è ricorsiva (settimana 4): per ogni figlio, se è testo lo aggiunge; se è un
`<app>` sceglie il `<rdg>` della fase e ci scende dentro; se è un `<del>` lo salta;
altrimenti scende dentro l'elemento (così un `<add>` dentro un `<subst>` viene letto).
L'ultima riga normalizza gli spazi. Per i `<witness>` uso `getAttribute("xml:id")`:
funziona perché il prefisso `xml:` è sempre dichiarato (settimana 4); `aiuti.js` usa la
forma più rigorosa con `getAttributeNS`.

## 3. Le colonne: Tc in fondo

Riordinare le fasi è un esercizio di `filter` e spread:

```js prova
function colonneMappa(fasi) {
  const genetiche = fasi.filter(f => f.id !== "txt-c");
  const critico = fasi.filter(f => f.id === "txt-c");
  return [...genetiche, ...critico];
}

const fasi = [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" },
              { id: "txt-2", sigla: "Tb1" }, { id: "txt-3", sigla: "T1" }];
console.log(colonneMappa(fasi).map(f => f.sigla));
console.log(fasi[0].sigla);
console.log(colonneMappa([{ id: "txt-1", sigla: "Tb0" }]));
```

```text
["Tb0", "Tb1", "T1", "Tc"]
Tc
[{ id: "txt-1", sigla: "Tb0" }]
```

Perché due `filter` invece di prendere Tc e toglierlo? Perché così la funzione funziona
anche quando Tc **non c'è** (il secondo `filter` dà un array vuoto, e lo spread di un
array vuoto non aggiunge niente), e **non modifica** l'array ricevuto: la seconda riga
stampata mostra che `fasi` comincia ancora con Tc. Una funzione che prepara dati non
deve mai cambiare i dati che riceve: chi l'ha chiamata potrebbe usarli ancora.

## 4. La matrice: due cicli e un confronto

Adesso la tabella. Per ogni verso (le righe) e per ogni colonna, calcoliamo il testo e
lo stato. Lo stato della colonna `j` si ottiene confrontando con la colonna `j - 1`.

```js prova
const tei = `<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><front><div><listWit>
  <witness xml:id="txt-c">Tc</witness><witness xml:id="txt-1">Tb0</witness>
  <witness xml:id="txt-2">Tb1</witness><witness xml:id="txt-3">T1</witness>
</listWit></div></front><body><lg>
  <l n="1">La nebbia scende lenta sui fossati</l>
  <l n="2">e <app><rdg wit="#txt-c">il pioppo</rdg><rdg wit="#txt-1">l'albero</rdg>
    <rdg wit="#txt-2"><subst><del>l'albero</del><add>il pioppo</add></subst></rdg>
    <rdg wit="#txt-3">il pioppo</rdg></app> nudo tace nella sera;</l>
  <l n="3">dalla cascina un lume <app><rdg wit="#txt-c">si rivela</rdg><rdg wit="#txt-1 #txt-2">si dichiara</rdg>
    <rdg wit="#txt-3"><subst><del>si dichiara</del><add>si rivela</add></subst></rdg></app></l>
  <l n="4">come un pensiero che non trova voce.</l>
</lg></body></text></TEI>`;
const doc = new DOMParser().parseFromString(tei, "application/xml");
function testoVerso(nodo, idFase) {
  let testo = "";
  for (const figlio of nodo.childNodes) {
    if (figlio.nodeType === Node.TEXT_NODE) testo += figlio.data;
    else if (figlio.localName === "app") {
      const rdg = Array.from(figlio.children).find(r => r.getAttribute("wit").split(" ").includes(`#${idFase}`));
      if (rdg) testo += testoVerso(rdg, idFase);
    } else if (figlio.localName !== "del") testo += testoVerso(figlio, idFase);
  }
  return testo.replace(/\s+/g, " ").trim();
}
const colonne = [{ id: "txt-1", sigla: "Tb0" }, { id: "txt-2", sigla: "Tb1" },
                 { id: "txt-3", sigla: "T1" }, { id: "txt-c", sigla: "Tc" }];

// la matrice
const righe = Array.from(doc.querySelectorAll("l"), l => {
  const testi = colonne.map(f => testoVerso(l, f.id));
  const stati = colonne.map((f, j) => {
    if (j === 0) return "base";
    return testoVerso(l, f.id) !== testoVerso(l, colonne[j - 1].id) ? "cambia" : "uguale";
  });
  return { n: l.getAttribute("n"), testi, stati };
});
for (const r of righe) console.log(r.n, r.stati.join(" "));
```

```text
1 base uguale uguale uguale
2 base cambia uguale uguale
3 base uguale cambia uguale
4 base uguale uguale uguale
```

Il v. 2 cambia in Tb1 (l'albero diventa il pioppo, a inchiostro, nella stessa campagna);
il v. 3 cambia in T1 (la matita sostituisce «si dichiara» con «si rivela»). I versi 1 e
4 non cambiano mai.

Due dettagli di sintassi.

- `Array.from(doc.querySelectorAll("l"), l => ...)` fa due cose in una: trasforma la
  `NodeList` in un array e, con il secondo argomento, applica una funzione a ogni
  elemento. È come `Array.from(...).map(l => ...)`, più corto.
- `colonne.map((f, j) => ...)`: la funzione passata a `map` riceve, oltre all'elemento,
  la sua **posizione** come secondo argomento. È il modo di sapere, dentro un `map`, se
  siamo alla prima colonna (`j === 0`) e qual è la colonna precedente
  (`colonne[j - 1]`).

### Il v. 2 in T1: uguale o diverso?

Guarda il v. 2 nel TEI. In Tb1 il `<rdg>` contiene un `<subst>`: «l'albero» cassato, «il
pioppo» aggiunto. In T1 c'è un altro `<rdg>`, con «il pioppo» e basta. I due `<rdg>` sono
**diversi** (uno porta la traccia della correzione, l'altro no), ma il **testo di
lettura** è lo stesso: «e il pioppo nudo tace nella sera;». Per la matrice, quindi, T1
è «uguale». È la risposta giusta? Dipende dalla domanda.

- Se la domanda è «**che cosa legge** chi segue il testo fase per fase?», sì: in T1 il
  lettore legge le stesse parole di Tb1.
- Se la domanda è «**dove l'editore ha distinto** una lezione nuova?», no: l'editore ha
  scritto un `<rdg>` a parte per T1, perché la pagina di T1 (la carta come appare dopo la
  revisione a matita) non mostra più la sostituzione come gesto in corso.

Una visualizzazione è sempre la risposta a una domanda. Il paragrafo 6 mostra come
lasciare la domanda a chi usa la funzione.

## 5. Dalla matrice alla griglia

Il disegno è una griglia: la cella della riga `i` e della colonna `j` sta a
`x = sinistra + j * larghezzaCella`, `y = alto + i * altezzaCella`. Due cicli annidati,
uno per le righe e uno per le colonne. Sopra le colonne le sigle, a sinistra delle righe
i numeri dei versi. Le misure stanno in due costanti, come i margini di ieri:

```js
export const CELLA = { larghezza: 48, altezza: 16, spazio: 2 };
export const MARGINI_MAPPA = { sinistra: 36, alto: 22, destra: 10, basso: 10 };
```

`spazio` è il vuoto fra una cella e l'altra: ogni rettangolo è largo
`CELLA.larghezza - CELLA.spazio`, così le celle non si toccano e la griglia si legge.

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
  .mappa text { fill: currentColor; font: 11px system-ui, sans-serif; }
  .cella.base { fill: #8c8c8c; fill-opacity: 0.35; }
  .cella.uguale { fill: #8c8c8c; fill-opacity: 0.12; }
  .cella.cambia { fill: #d9822b; }
  .cella:hover { stroke: currentColor; }`;
document.head.append(stile);

const CELLA = { larghezza: 48, altezza: 16, spazio: 2 };
const M = { sinistra: 36, alto: 22, destra: 10, basso: 10 };
const matrice = {
  fasi: [{ id: "txt-1", sigla: "Tb0" }, { id: "txt-2", sigla: "Tb1" }, { id: "txt-3", sigla: "T1" }, { id: "txt-c", sigla: "Tc" }],
  righe: [
    { n: "1", testi: ["La nebbia…", "La nebbia…", "La nebbia…", "La nebbia…"], stati: ["base", "uguale", "uguale", "uguale"] },
    { n: "2", testi: ["e l'albero…", "e il pioppo…", "e il pioppo…", "e il pioppo…"], stati: ["base", "cambia", "uguale", "uguale"] },
    { n: "3", testi: ["…si dichiara", "…si dichiara", "…si rivela", "…si rivela"], stati: ["base", "uguale", "cambia", "uguale"] },
    { n: "4", testi: ["come un…", "come un…", "come un…", "come un…"], stati: ["base", "uguale", "uguale", "uguale"] },
  ],
};

const { fasi, righe } = matrice;
const larghezza = M.sinistra + fasi.length * CELLA.larghezza + M.destra;
const altezza = M.alto + righe.length * CELLA.altezza + M.basso;
const svg = creaElemento("svg", { viewBox: `0 0 ${larghezza} ${altezza}`, width: larghezza * 1.5,
                                  height: altezza * 1.5, class: "mappa" });
for (let j = 0; j < fasi.length; j++) {
  svg.append(creaElemento("text", { x: M.sinistra + j * CELLA.larghezza + CELLA.larghezza / 2, y: M.alto - 8,
                                    "text-anchor": "middle" }, fasi[j].sigla));
}
for (let i = 0; i < righe.length; i++) {
  const y = M.alto + i * CELLA.altezza;
  svg.append(creaElemento("text", { x: M.sinistra - 6, y: y + CELLA.altezza / 2, "text-anchor": "end",
                                    "dominant-baseline": "middle" }, righe[i].n));
  for (let j = 0; j < fasi.length; j++) {
    const cella = creaElemento("rect", { class: `cella ${righe[i].stati[j]}`, x: M.sinistra + j * CELLA.larghezza, y,
                                         width: CELLA.larghezza - CELLA.spazio, height: CELLA.altezza - CELLA.spazio });
    cella.append(creaElemento("title", {}, `v. ${righe[i].n} · ${fasi[j].sigla} · ${righe[i].stati[j]}: ${righe[i].testi[j]}`));
    svg.append(cella);
  }
}
palco.append(svg);
console.log(larghezza, altezza, svg.querySelectorAll("rect.cambia").length);
```

```text
238 96 2
```

Una griglia di quattro righe per quattro colonne: la prima colonna in grigio medio (la
base), due celle arancioni (v. 2 in Tb1, v. 3 in T1), il resto grigio chiaro. Passa il
mouse su una cella: il bordo si accende e compare il `<title>`, per esempio
«v. 3 · T1 · cambia: …si rivela».

Qualche nota:

- `const { fasi, righe } = matrice;` è la destrutturazione di un oggetto: due variabili
  in un colpo solo.
- Ho dato all'`<svg>` `width` e `height` una volta e mezza il `viewBox`: il disegno è
  piccolo, e lo ingrandisco per leggerlo meglio. È il paragrafo 4 del giorno 1 al
  lavoro: le coordinate non cambiano.
- `svg.querySelectorAll("rect.cambia")` trova i rettangoli con la classe `cambia`: con
  le classi, il grafico si può anche **interrogare**.
- Le celle «uguale» sono quasi trasparenti (`fill-opacity: 0.12`): si vede la griglia,
  ma l'occhio va subito alle celle arancioni. In una mappa, il colore pieno va a ciò che
  conta.

### Una legenda

Un colore senza spiegazione è un indovinello. Una legenda è un piccolo gruppo con un
quadratino e una parola per ogni stato:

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
  .legenda text { fill: currentColor; font: 12px system-ui, sans-serif; }
  .cella.base { fill: #8c8c8c; fill-opacity: 0.35; }
  .cella.uguale { fill: #8c8c8c; fill-opacity: 0.12; }
  .cella.cambia { fill: #d9822b; }`;
document.head.append(stile);

const voci = [["base", "prima fase"], ["cambia", "la fase cambia il verso"], ["uguale", "nessun cambiamento"]];
const svg = creaElemento("svg", { viewBox: "0 0 420 24", width: 420, height: 24, class: "legenda" });
let x = 4;
for (const [stato, descrizione] of voci) {
  svg.append(
    creaElemento("rect", { class: `cella ${stato}`, x, y: 5, width: 14, height: 14 }),
    creaElemento("text", { x: x + 20, y: 12, "dominant-baseline": "middle" }, descrizione),
  );
  x += 30 + descrizione.length * 6.5;
}
palco.append(svg);
```

La legenda usa le **stesse classi** delle celle: se domani cambi l'arancione nel CSS,
cambia anche nella legenda. La posizione di ogni voce si calcola stimando la lunghezza
del testo (6,5 unità per carattere, a occhio): in SVG il testo non va a capo e non
«spinge» gli elementi vicini come in HTML. Si potrebbe misurare il testo vero con
`getBBox()`, ma quella funzione ha bisogno che il disegno sia già sullo schermo; una
stima basta. (Nella pagina di venerdì la legenda è scritta in HTML sotto la mappa: è
un'alternativa altrettanto buona.)

## 6. Una funzione come argomento: che cosa vuol dire «cambia»

Ora gli specimen. Il loro testo è oscurato: ogni lettura è `▒▒▒`. Proviamo a confrontare
i testi:

```js prova
const tei = `<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><body>
  <l n="2">▒▒▒ <app><rdg wit="#txt-1 #txt-2">▒▒▒</rdg><rdg wit="#txt-3"><del>▒▒▒</del></rdg></app> ▒▒▒</l>
</body></text></TEI>`;
const doc = new DOMParser().parseFromString(tei, "application/xml");
function testoVerso(nodo, idFase) {
  let testo = "";
  for (const figlio of nodo.childNodes) {
    if (figlio.nodeType === Node.TEXT_NODE) testo += figlio.data;
    else if (figlio.localName === "app") {
      const rdg = Array.from(figlio.children).find(r => r.getAttribute("wit").split(" ").includes(`#${idFase}`));
      if (rdg) testo += testoVerso(rdg, idFase);
    } else if (figlio.localName !== "del") testo += testoVerso(figlio, idFase);
  }
  return testo.replace(/\s+/g, " ").trim();
}
const l = doc.querySelector("l");
for (const id of ["txt-1", "txt-2", "txt-3"]) console.log(id, testoVerso(l, id));
```

```text
txt-1 ▒▒▒ ▒▒▒ ▒▒▒
txt-2 ▒▒▒ ▒▒▒ ▒▒▒
txt-3 ▒▒▒ ▒▒▒
```

(Il verso è ricostruito sul modello del v. 2 di AuIn4, dove T1 cassa a matita un
aggettivo.) Qui il confronto dei testi se la cava per caso: la cassatura toglie un
blocco `▒▒▒`, e il testo di T1 è più corto. Ma una **sostituzione** (`▒▒▒` cassato,
`▒▒▒` aggiunto) darebbe lo stesso testo prima e dopo, e la mappa direbbe «uguale» dove
l'autore ha corretto. Sugli specimen il testo non è un buon testimone del cambiamento.

C'è però un'altra informazione, che l'oscuramento non tocca: **la struttura
dell'apparato**. Se in due fasi un verso usa lo stesso `<rdg>` in ogni `<app>`, per
l'editore il verso è lo stesso; se in una fase almeno un `<app>` passa a un altro
`<rdg>`, l'editore ha registrato un cambiamento. `aiuti.js` ha una funzione che
riassume questa struttura in una stringa, la **firma**: per ogni `<app>` del verso, la
posizione del `<rdg>` scelto (0, 1, 2...), uniti da punti. Nel v. 2 di `esempio.xml` la
firma è `"1"` in Tb0, `"2"` in Tb1, `"3"` in T1, `"0"` in Tc.

Come far usare alla matrice ora il testo, ora la firma? Passandole la funzione di
confronto **come argomento**. Hai già passato funzioni ad altre funzioni molte volte:
a `map`, a `filter`, a `addEventListener`. Ora lo fai con una funzione tua.

```js
export function matriceVersi(doc, confronta = testoVerso) {
  ...
      return confronta(l, f.id) !== confronta(l, colonne[j - 1].id) ? "cambia" : "uguale";
  ...
}
```

- `confronta` è un parametro come gli altri, solo che il suo valore è una funzione;
- `= testoVerso` è il valore predefinito: se non passi niente, si confrontano i testi;
- dentro, `confronta(l, f.id)` chiama la funzione ricevuta, qualunque sia.

Chi usa la funzione sceglie la domanda:

```js
matriceVersi(esempio);                // che cosa legge il lettore, fase per fase
matriceVersi(specimen, firmaVerso);   // dove l'editore ha distinto una lezione
```

Attenzione a una cosa: si passa `firmaVerso`, **senza parentesi**. Con le parentesi,
`firmaVerso()`, la chiameresti subito (senza argomenti) e passeresti il suo risultato,
non la funzione. È l'errore più comune quando si comincia a passare funzioni:

```js prova errore
function matrice(confronta) {
  return confronta("v. 2", "txt-1");
}
function firma(verso, fase) {
  return `${verso}/${fase}`;
}
console.log(matrice(firma));
console.log(matrice(firma()));
```

```text
v. 2/txt-1
TypeError: confronta is not a function
```

La prima chiamata funziona. Nella seconda, `firma()` è stata eseguita subito e ha dato
la stringa `"undefined/undefined"`; `matrice` ha provato a chiamare una stringa come se
fosse una funzione, e JavaScript protesta: «`confronta` non è una funzione».

I testi della matrice, invece, vengono **sempre** da `testoVerso`, qualunque sia il
confronto: servono per i `<title>` delle celle, e per gli specimen saranno `▒▒▒`.

> **Se vieni da Python.** In Python passare una funzione come argomento è identico:
> `sorted(voci, key=len)` passa la funzione `len` senza parentesi. La regola «senza
> parentesi si passa la funzione, con le parentesi si passa il risultato» vale uguale.

## 7. Leggere la mappa

Con le soluzioni, la mappa di `esempio.xml` (confronto dei testi) ha sei celle
arancioni:

- **Tb1** cambia i versi 2, 6 e 7: sono le correzioni a inchiostro, nella stessa campagna
  della prima stesura («l'albero» → «il pioppo»; lo spazio bianco colmato con «buono»;
  «i campi e i campi» → «il campo e il campo»);
- **T1** cambia i versi 3 e 12: la revisione a matita («si dichiara» → «si rivela»; il
  verso finale cassato e riscritto nel margine);
- **Tc** cambia il v. 10: la correzione dell'editore («la colline» → «le colline»).

Già questo è un piccolo risultato critico: le due campagne correttorie toccano versi
**diversi**, e nessun verso è corretto due volte. La quarta funzione di oggi,
`contaCambiamenti`, riduce la mappa a una riga per fase (Tb1: 3, T1: 2, Tc: 1), e quei
dati hanno la forma `{ etichetta, valore }` di ieri: si disegnano con `graficoBarre`,
senza scrivere una riga di disegno in più. È il vantaggio della forma unica dei dati.

Sugli specimen (con `firmaVerso`) la mappa mostra cose interessanti, e qualche
sorpresa da verificare sul file.

- **AuIn5** ha cambiamenti in tutte le fasi, e soprattutto in T2 (17 versi su 28): la
  revisione più pesante del corpus, coerente con i suoi 62 interventi.
- **AuIn4, v. 2**: la mappa segna «cambia» anche nella colonna Tc. Andando a vedere il
  file, l'`<app>` del v. 2 ha un `<rdg>` per `#txt-1 #txt-2` e uno per `#txt-3`, ma
  **nessun `<rdg>` nomina `#txt-c`**. Per la firma, Tc «non ha lettura» in quel punto, ed
  è diverso da T1. È un caso da segnalare all'editore (cioè a te): o il testo critico
  coincide con T1 e manca `#txt-c` nel `@wit`, o la lacuna è voluta e va documentata. Un
  grafico fatto bene serve anche a questo: a **trovare i buchi della codifica**.
- **AuIn2_2** è codificato in un altro modo: i suoi `<app>` contengono **versi interi**
  (`<rdg wit="#txt-1"><l n="1">…</l></rdg>`), perché la numerazione dei versi cambia fra
  la stesura e il testo critico. La mappa allora ha una riga per ogni `<l>`, cioè 48
  righe per un testo che ne ha 22 nel testo critico, e i numeri si ripetono. Per non
  dire il falso, `aiuti.js` tratta un verso che sta dentro un `<rdg>` come «presente»
  solo nelle fasi di quel `<rdg>` (la funzione `versoPresente`): le celle delle altre
  fasi hanno la firma `"assente"`. La mappa resta leggibile, ma per un file così la
  visualizzazione giusta sarebbe un'altra (un allineamento dei versi fra le fasi). Non
  esiste un grafico che va bene per ogni codifica: esistono domande, e codifiche che le
  rendono facili o difficili.

## 8. Nel tuo codice

Lo script che genera il catalogo degli autografi dell'edizione fa, in Python, due conti
che oggi hai fatto in JavaScript.
[catalogo.py](https://github.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/blob/main/build/catalogo.py#L49-L52)
(bertolucci-scartafacci-TEI-edition), righe 49–52:

```python
    ns = [int(m.group()) for l in r.iter(T + "l")
          for m in [re.fullmatch(r"\d+", (l.get("n") or "").strip())] if m]
    versi = max(ns) if ns else "—"
    stratigrafie = sum(1 for w in r.iter(T + "witness") if (w.get(XML_ID) or "") != "txt-c")
```

- **Righe 49–50**: per ogni `<l>` del file prende `@n`, tiene solo i numeri interi
  (`re.fullmatch(r"\d+", ...)` controlla che sia fatto solo di cifre) e li mette nella
  lista `ns`. La forma `for m in [...] if m` è un trucco delle comprehension per dare un
  nome a un risultato intermedio: si legge «per ogni `l`, sia `m` il confronto; se c'è».
- **Riga 51**: i versi sono il **numero più alto** di `@n`, non il numero degli `<l>`.
  `max(ns)` in Python è il `Math.max(...ns)` di martedì.
- **Riga 52**: le «stratigrafie» sono i `<witness>` diversi da `txt-c`: le fasi genetiche,
  le colonne della nostra mappa tranne l'ultima. È `colonneMappa` senza Tc, contato.

Il confronto con AuIn2_2 è istruttivo. Contando il massimo di `@n`, lo script trova 22
versi (è il numero nel catalogo in Markdown dell'edizione); il `catalogo.json` del corso
dice invece 48, cioè il numero degli elementi `<l>`, che in AuIn2_2 sono ripetuti in più
`<rdg>`. Nessuno dei due è «sbagliato»: contano cose diverse. Ma se un giorno un grafico
mostrasse «versi per componimento», bisognerebbe sapere quale dei due numeri usa. È lo
stesso problema del paragrafo 7: la codifica di AuIn2_2 chiede un'attenzione speciale a
ogni strumento che la legge.

> **Se vieni da Python.** `sum(1 for w in ... if ...)` conta gli elementi che
> soddisfano una condizione. In JavaScript: `Array.from(...).filter(...).length`, come in
> `contaCambiamenti`.

## 9. Gli esercizi di oggi

Sezione `G4` di [`esercizi.js`](esercizi.js). In cima al file c'è la riga
`import { fasi, testoVerso, versi } from "./aiuti.js";`: queste tre funzioni sono già
disponibili. Le costanti `CELLA` e `MARGINI_MAPPA` sono già scritte.

### Esercizio 1 · `colonneMappa`

Il riquadro del paragrafo 3. I test controllano anche che l'array ricevuto non cambi, e
il caso senza Tc.

### Esercizio 2 · `matriceVersi`

Riceve un documento TEI e, facoltativa, la funzione di confronto (predefinita:
`testoVerso`). Restituisce `{ fasi, righe }`, dove `fasi` sono le colonne
(`colonneMappa(fasi(doc))`) e `righe` ha un oggetto `{ n, testi, stati }` per ogni verso
di `versi(doc)`.

```js
export function matriceVersi(doc, confronta = testoVerso) {
  const colonne = colonneMappa(___);
  const righe = versi(doc).map(l => {
    const testi = colonne.map(f => ___);
    const stati = colonne.map((f, j) => {
      if (j === 0) return "base";
      return ___ !== ___ ? "cambia" : "uguale";
    });
    return { n: l.getAttribute("n"), testi, stati };
  });
  return { fasi: colonne, righe };
}
```

<details>
<summary>Suggerimento 1</summary>

Il primo buco è `fasi(doc)`: la funzione di `aiuti.js`. I testi: `testoVerso(l, f.id)`
(sempre `testoVerso`, non `confronta`).
</details>

<details>
<summary>Suggerimento 2</summary>

Il confronto: `confronta(l, f.id) !== confronta(l, colonne[j - 1].id)`. Se il test con
`firmaVerso` fallisce e quello con il testo no, probabilmente hai scritto `testoVerso`
al posto di `confronta` nel confronto.
</details>

### Esercizio 3 · `contaCambiamenti`

Per ogni colonna tranne la prima, `{ etichetta: sigla, valore: quante righe hanno
"cambia" in quella colonna }`.

<details>
<summary>Suggerimento 1</summary>

`matrice.fasi.slice(1)` dà le colonne dalla seconda in poi. Attenzione all'indice: nel
`map` su `slice(1)`, la posizione `k` corrisponde alla colonna `k + 1` della matrice.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  return matrice.fasi.slice(1).map((f, k) => ({
    etichetta: f.sigla,
    valore: matrice.righe.filter(r => r.stati[k + 1] === "cambia").length,
  }));
```
</details>

### Esercizio 4 · `mappaVersi`

La griglia del paragrafo 5, come funzione che riceve la matrice e restituisce l'`<svg>`.
La consegna completa è nel commento in `esercizi.js`. In più rispetto al riquadro:

- l'`<svg>` si crea con `creaSvg` (senza l'ingrandimento di una volta e mezza) e ha
  `class="grafico mappa"`, `role="img"` e un `aria-label` come
  `"Mappa dei versi: 12 versi, 4 fasi, 6 celle in cui la fase cambia il verso."`;
- il primo figlio è un `<title>` `"Mappa dei versi"`;
- le sigle hanno `class="sigla"`, i numeri dei versi `class="numero"`;
- niente `<style>` e niente legenda: i colori sono nel CSS della pagina.

<details>
<summary>Suggerimento 1</summary>

Per l'`aria-label` serve il numero di celle «cambia». Un modo: una variabile `cambi = 0`
e, per ogni riga, `cambi += riga.stati.filter(s => s === "cambia").length`.
</details>

<details>
<summary>Suggerimento 2</summary>

L'ordine degli elementi che i test si aspettano: `<title>`, poi tutte le sigle, poi, riga
per riga, il numero del verso seguito dalle celle di quella riga. È l'ordine del
riquadro del paragrafo 5. Le celle sono figlie dirette dell'`<svg>`.
</details>

Verifica: [pagina di verifica](../../verifica.html), «Settimana 7», «giorno 4».

## 10. Verifica e diario

1. Perché nella mappa Tc sta nell'ultima colonna, mentre in `<listWit>` sta nella prima?
2. Nel v. 2 di `esempio.xml`, T1 è «uguale» con il confronto dei testi e «cambia» con
   la firma. Quale delle due risposte è giusta?
3. Che differenza c'è fra `matriceVersi(doc, firmaVerso)` e `matriceVersi(doc, firmaVerso())`?
4. Che cosa ti ha fatto scoprire la mappa di AuIn4 al v. 2?

<details>
<summary>Risposte</summary>

1. Perché le colonne seguono il tempo della scrittura, e il testo critico è il punto
   d'arrivo dell'editore, non una fase: si confronta con l'ultima fase genetica.
2. Tutte e due, per domande diverse: il testo letto è lo stesso; ma l'editore ha
   registrato un `<rdg>` distinto (in Tb1 c'è la sostituzione in corso, in T1 no).
3. La prima passa la funzione, che la matrice chiamerà per ogni verso e fase; la seconda
   chiama `firmaVerso` subito, senza argomenti, e passa il suo risultato (o si ferma con
   un errore).
4. Che nell'`<app>` del v. 2 nessun `<rdg>` nomina `#txt-c`: o manca un puntatore nel
   `@wit`, o la lacuna va documentata.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 7 · G4».
