# Settimana 6 · Giorno 4 · Il testo diplomatico e il confronto fra fasi

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- che cosa distingue la forma **diplomatica** di una fase dal testo di lettura, e quali elementi HTML usare per mostrarla (`<del>`, `<ins>`, classi, `data-mano`);
- costruire un pezzo di pagina **nodo per nodo** (`createElement`, `createTextNode`, `append`) invece che con una stringa di HTML, e perché è più sicuro;
- scrivere una visita ricorsiva che non restituisce una stringa, ma **riempie** un elemento;
- confrontare due fasi verso per verso con una `Map`, e sapere che cosa questo confronto non vede;
- ricostruire la **storia di un verso**: le sue lezioni nelle fasi, con le fasi uguali raggruppate.

Ieri il testo di lettura: una stringa pulita, in cui le cassature spariscono. È il testo
giusto per leggere e per confrontare, ma non mostra **come** si è arrivati lì. Il
filologo vuole vedere anche il lavoro sulla carta: che cosa è stato cassato, che cosa
aggiunto, con quale strumento. È la forma diplomatica. Oggi la costruisci, e poi metti le
fasi l'una accanto all'altra.

---

## 1. Lettura e diplomatico

Prendi il verso 2 di «Novembre» nella fase Tb1. Il testo di lettura, da ieri, è:

> e il pioppo nudo tace nella sera;

La forma diplomatica dice qualcosa in più: che in questa fase, con la penna dell'inchiostro
nero, «l'albero» è stato cassato e «il pioppo» scritto al suo posto. Sulla carta, il lettore
vedrebbe entrambe le parole, una barrata. Nella pagina web la vogliamo mostrare così:

> e ~~l'albero~~ il pioppo nudo tace nella sera;

con «il pioppo» marcato come aggiunta, e magari un colore diverso per la matita. La
differenza fra i due modi non è solo grafica: è la differenza fra **che cosa dice il
testo** in una fase (lettura) e **che cosa c'è sul foglio** in quella fase (diplomatico).
Sono due domande diverse, e la pagina di domani permetterà di passare dall'una all'altra.

Per il diplomatico le regole cambiano rispetto a ieri:

| TEI | Lettura (ieri) | Diplomatico (oggi) |
|---|---|---|
| `<del>` | si salta | si mostra, barrato: elemento HTML `<del>` |
| `<add>` | si tiene | si mostra, marcato: elemento HTML `<ins>` |
| `@hand="#pen2"` | (ignorato) | attributo `data-mano="pen2"` sull'elemento |
| `<app>` | il `<rdg>` della fase | lo stesso, dentro uno `<span class="luogo">` |
| `<supplied>` | `[me]` | `<span class="integrazione">[me]</span>` |
| `<unclear>` | il testo | `<span class="incerto">` |
| `<retrace>` | il testo | `<span class="ripasso">` |
| `<choice>` | `<corr>`, non `<sic>` | `<sic>` in `<span class="sic">`, non `<corr>` |
| `<space>` | `___` | `<span class="spazio">___</span>` |
| `<gap>` | `[…]` | `<span class="lacuna">[…]</span>` |
| `<note>`, `<fw>` | si saltano | si saltano |

Due scelte da notare. Lo `<span class="luogo">` attorno a ogni luogo variante serve alla
pagina: con una riga di CSS si sottolineano i punti in cui le fasi divergono, anche quando
in questa fase non c'è nessuna cassatura. E `<choice>` si comporta al contrario della
lettura: la forma diplomatica mostra quello che c'è sul foglio, cioè la forma `<sic>`
dell'autografo, marcata perché la pagina possa segnalarla; la correzione del curatore resta
al testo di lettura.

## 2. `<del>` e `<ins>` in HTML

HTML ha due elementi fatti apposta: **`<del>`** (*deleted*, testo tolto) e **`<ins>`**
(*inserted*, testo aggiunto). Il browser li mostra già in modo riconoscibile, barrato e
sottolineato, e soprattutto li **dichiara**: un lettore di schermo può annunciare
«cancellato» e «inserito». Il nome `<del>` è lo stesso del TEI, ma attenzione: sono due
elementi diversi, in due namespace diversi. Uno appartiene al file TEI, l'altro alla
pagina; la nostra funzione legge il primo e **crea** il secondo.

```js prova
const verso = document.createElement("p");
const cassato = document.createElement("del");
cassato.textContent = "l'albero";
cassato.dataset.mano = "pen1";
const aggiunto = document.createElement("ins");
aggiunto.textContent = "il pioppo";
verso.append("e ", cassato, aggiunto, " nudo tace nella sera;");
palco.append(verso);
console.log(verso.outerHTML);
console.log(verso.textContent);
```

```text
<p>e <del data-mano="pen1">l'albero</del><ins>il pioppo</ins> nudo tace nella sera;</p>
e l'alberoil pioppo nudo tace nella sera;
```

Nella pagina del corso, sotto il riquadro, vedi il verso con «l'albero» barrato. Ripassiamo
i pezzi, tutti della settimana 3:

- `document.createElement("del")` crea un elemento HTML nuovo, ancora fuori dalla pagina;
- `textContent = ...` ci mette dentro del testo, **come testo**;
- `dataset.mano = "pen1"` crea l'attributo `data-mano="pen1"`: gli attributi `data-`
  sono il posto giusto per i dati che servono alla pagina (qui: quale mano ha scritto);
- `append(...)` aggiunge in fondo, nell'ordine, sia elementi sia stringhe (le stringhe
  diventano nodi di testo).

L'ultima riga mostra di nuovo «l'alberoil pioppo»: nel `textContent` cassatura e aggiunta
sono attaccate, perché sul foglio sono una sopra l'altra. Nella pagina non è un problema:
un po' di CSS (un margine sull'`<ins>`, o l'aggiunta in apice) le separa a vista.

## 3. Nodo per nodo, non con una stringa

C'è un modo più corto di costruire lo stesso verso: scrivere l'HTML in una stringa e
assegnarlo a `innerHTML`. Molti visualizzatori, compresi alcuni dei tuoi, fanno così. Il
problema è che `innerHTML` **interpreta** la stringa: tutto quello che somiglia a un tag
diventa un tag. E il testo che viene da un file TEI può contenere i caratteri `<` e `>`:
nel file sono scritti `&lt;` e `&gt;`, ma `textContent` li restituisce come caratteri veri.

```js prova
const testo = `<note xmlns="http://www.tei-c.org/ns/1.0">Il poeta scrive &lt;b&gt;forse&lt;/b&gt; sopra il rigo</note>`;
const nota = new DOMParser().parseFromString(testo, "application/xml").documentElement;
console.log(nota.textContent);

const conStringa = document.createElement("p");
conStringa.innerHTML = "Nota: " + nota.textContent;
console.log(conStringa.querySelector("b"));

const conNodi = document.createElement("p");
conNodi.append("Nota: ", nota.textContent);
console.log(conNodi.querySelector("b"));
console.log(conNodi.innerHTML);
```

```text
Il poeta scrive <b>forse</b> sopra il rigo
<b>forse</b>
null
Nota: Il poeta scrive &lt;b&gt;forse&lt;/b&gt; sopra il rigo
```

Con la stringa, il `<b>` del testo è diventato un **elemento vero**, in grassetto: il testo
del file ha cambiato la struttura della pagina. Qui il danno è un grassetto; con un
`<img onerror="...">` sarebbe codice eseguito nella pagina, cioè un'**iniezione**. Con i
nodi, invece, il testo resta testo: il browser lo scrive con `&lt;` e `&gt;` e lo mostra
così com'è. I tuoi file TEI sono tuoi e non contengono trappole; ma un visualizzatore che
apre file scelti dall'utente (lo farai nella settimana 8) deve poter aprire anche il file
di qualcun altro. Per questo, in tutto il corso, il testo dei file entra nella pagina solo
con `textContent`, `append` o `createTextNode`.

## 4. Una visita che costruisce

La visita di ieri **restituiva** una stringa. Quella di oggi deve produrre elementi, e un
elemento va messo **dentro** un altro. Cambia quindi la forma: la funzione interna riceve
due argomenti, il nodo TEI da visitare e l'elemento HTML in cui mettere il risultato.

```js
function costruisci(n, dentro) {
  // n: il nodo TEI; dentro: l'elemento HTML da riempire
}
```

Per ogni nodo TEI:

- un **nodo di testo** diventa un nodo di testo HTML con lo stesso contenuto, aggiunto a
  `dentro` (`document.createTextNode(n.data)`);
- un elemento da **saltare** (`<note>`, `<fw>`, `<corr>`) non aggiunge niente;
- un elemento **con un corrispondente HTML** (`<del>` → `<del>`, `<add>` → `<ins>`,
  `<unclear>` → `<span class="incerto">`...) crea il nuovo elemento, ci costruisce dentro
  i figli (chiamando `costruisci(figlio, nuovo)`), e poi lo aggiunge a `dentro`;
- un elemento **senza corrispondente** (`<subst>`, `<choice>`, `<hi>`, `<rdg>`, `<l>`) non
  crea niente: costruisce i suoi figli direttamente in `dentro`.

Ecco una versione ridotta, con i casi di `<del>`, `<add>` e `<supplied>`, sul verso 8 e sul
verso 2 di Tb1 (per brevità il riquadro prende il `<rdg>` di Tb1 già scelto, senza `<app>`):

```js prova
const testo = `<lg xmlns="http://www.tei-c.org/ns/1.0">
  <l n="8">il grigio lungo delle cose fer<supplied reason="damage">me</supplied>.</l>
  <l n="2">e <rdg wit="#txt-2"><subst><del hand="#pen1">l'albero</del><add hand="#pen1">il pioppo</add></subst></rdg> nudo tace nella sera;</l>
</lg>`;
const doc = new DOMParser().parseFromString(testo, "application/xml");

function costruisci(n, dentro) {
  if (n.nodeType === Node.TEXT_NODE) {
    dentro.append(document.createTextNode(n.data));
    return;
  }
  if (n.nodeType !== Node.ELEMENT_NODE) return;
  let nuovo = null;
  if (n.localName === "del") nuovo = document.createElement("del");
  if (n.localName === "add") nuovo = document.createElement("ins");
  if (n.localName === "supplied") {
    nuovo = document.createElement("span");
    nuovo.className = "integrazione";
  }
  if (nuovo !== null && n.hasAttribute("hand")) nuovo.dataset.mano = n.getAttribute("hand").replace("#", "");
  const destinazione = nuovo ?? dentro;
  if (n.localName === "supplied") destinazione.append("[");
  for (const figlio of n.childNodes) costruisci(figlio, destinazione);
  if (n.localName === "supplied") destinazione.append("]");
  if (nuovo !== null) dentro.append(nuovo);
}

for (const l of doc.querySelectorAll("l")) {
  const span = document.createElement("span");
  costruisci(l, span);
  console.log(span.innerHTML);
  palco.append(span, document.createElement("br"));
}
```

```text
il grigio lungo delle cose fer<span class="integrazione">[me]</span>.
e <del data-mano="pen1">l'albero</del><ins data-mano="pen1">il pioppo</ins> nudo tace nella sera;
```

Il punto chiave è la variabile `destinazione`: `nuovo ?? dentro` vuol dire «il nuovo
elemento, se ne ho creato uno; altrimenti il contenitore che ho ricevuto». I figli vanno lì.
Così `<subst>` e `<rdg>`, che non creano niente, lasciano passare i loro figli direttamente
nello `<span>` esterno, mentre `<del>` li raccoglie dentro di sé. E solo **alla fine**, dopo
averlo riempito, il nuovo elemento viene appeso a `dentro`: l'ordine dei nodi nella pagina
è quello del file.

**Prova tu.** Aggiungi al riquadro il caso di `<unclear>`, che diventa
`<span class="incerto">`, e un verso `<l n="9">Domani <unclear cert="low">forse</unclear>
tornerà il sereno,</l>`. Basta un `if` in più, sul modello di `<supplied>`.

## 5. Gli spazi nel diplomatico

C'è un dettaglio che nel riquadro non si vede perché i versi sono scritti su una riga. Nel
file vero, come sai da ieri, gli elementi sono pieni di a capo e rientri: il v. 11 di
«Novembre» finisce con un a capo e tre spazi prima della `<note>`, e i `<rdg>` degli
specimen sono rientrati di molti spazi. Ieri, con le stringhe, bastava normalizzare alla
fine. Oggi il testo è sparso in tanti nodi di testo, dentro elementi diversi, e va
sistemato **nodo per nodo**, facendo attenzione a non lasciare due spazi di fila a cavallo
fra un nodo e l'altro, né spazi all'inizio e alla fine del verso.

È un lavoro noioso e senza filologia, e per questo è già fatto: in cima a `esercizi.js`
c'è la funzione **`ripulisciSpazi(el)`**, non esportata. Raccoglie tutti i nodi di testo
dentro `el`, nell'ordine, e li sistema; dopo, `el.textContent` è uguale al testo
normalizzato. Nella tua `diplomatico` la chiamerai una volta sola, alla fine, sullo
`<span>` esterno: è la stessa idea di ieri, «gli spazi si sistemano quando il testo è
intero».

## 6. Confrontare due fasi

Con `versiDellaFase` (ieri) ogni fase è un array di `{ n, testo }`. Confrontare due fasi
verso per verso vuol dire: per ogni verso della prima, trovare il verso con lo stesso `n`
nella seconda e vedere se il testo è uguale. «Trovare il verso con lo stesso `n`» è il
lavoro giusto per una **`Map`** (settimana 2): un dizionario che associa a ogni `n` il suo
testo, e risponde in un passo.

```js prova
const tb1 = [
  { n: "2", testo: "e il pioppo nudo tace nella sera;" },
  { n: "3", testo: "dalla cascina un lume si dichiara" },
  { n: "12", testo: "e della mano che non sa scrivere." },
];
const t1 = [
  { n: "2", testo: "e il pioppo nudo tace nella sera;" },
  { n: "3", testo: "dalla cascina un lume si rivela" },
  { n: "12", testo: "e di una mano che non scrive più." },
];
const testoT1 = new Map(t1.map(v => [v.n, v.testo]));
console.log(testoT1.get("3"));
console.log(testoT1.has("13"), testoT1.get("13"));

const differenze = [];
for (const v of tb1) {
  const altro = testoT1.has(v.n) ? testoT1.get(v.n) : null;
  if (altro !== v.testo) differenze.push({ n: v.n, a: v.testo, b: altro });
}
console.log(differenze);
```

```text
dalla cascina un lume si rivela
false undefined
[
  {
    n: "3",
    a: "dalla cascina un lume si dichiara",
    b: "dalla cascina un lume si rivela"
  },
  {
    n: "12",
    a: "e della mano che non sa scrivere.",
    b: "e di una mano che non scrive più."
  }
]
```

(Gli oggetti lunghi la pagina li stampa su più righe, una proprietà per riga.)
`new Map(array di coppie)` costruisce la mappa: ogni coppia `[chiave, valore]` è un verso,
con `n` come chiave. `get` restituisce il valore, o `undefined` se la chiave non c'è; per
questo, quando un verso manca nella seconda fase, usiamo `has` e mettiamo esplicitamente
`null`, che vuol dire «il verso non c'è» ed è più chiaro di `undefined`.

**Prova tu.** Aggiungi a `tb1` un verso `{ n: "13", testo: "un verso in più" }`: compare
fra le differenze con `b: null`. Nell'esercizio dovrai gestire anche il caso opposto, un
verso che c'è solo nella seconda fase.

> **Che cosa questo confronto non vede.** Abbinare i versi per `n` presuppone che lo
> stesso numero indichi lo stesso verso in tutte le fasi. Di solito è vero, ma non sempre:
> in AuIn2_2 il testo critico rinumera i versi (il v. 3 di Tb0 è il v. 1 del testo
> critico), e il confronto per `n` metterebbe a fianco versi diversi. Il codice non lo può
> sapere: nel file non c'è nessun legame fra `<l n="3">` di Tb0 e `<l n="1">` di Tc, se non
> il fatto che stanno nello stesso `<app>`. Un confronto vero fra redazioni diverse è un
> problema di **allineamento** (lo fanno strumenti come CollateX); per le fasi di un
> autografo, dove la numerazione di solito regge, il confronto per `n` è uno strumento
> onesto, purché se ne conosca il limite.

## 7. La storia di un verso

L'ultimo strumento di oggi guarda un verso solo, attraverso tutte le fasi: è la domanda
«come è cambiato questo verso?». Si prendono le fasi in ordine genetico e poi il testo
critico, e per ciascuna il testo del verso. Le fasi **consecutive** con lo stesso testo si
raggruppano, perché a chi legge interessano i cambiamenti, non le ripetizioni.

```js prova
const tappe = [
  { sigla: "Tb0", testo: "e della mano che non sa scrivere." },
  { sigla: "Tb1", testo: "e della mano che non sa scrivere." },
  { sigla: "T1", testo: "e di una mano che non scrive più." },
  { sigla: "Tc", testo: "e di una mano che non scrive più." },
];
const storia = [];
for (const tappa of tappe) {
  const ultimo = storia.at(-1);
  if (ultimo && ultimo.testo === tappa.testo) ultimo.fasi.push(tappa.sigla);
  else storia.push({ fasi: [tappa.sigla], testo: tappa.testo });
}
console.log(storia);
```

```text
[
  { fasi: ["Tb0", "Tb1"], testo: "e della mano che non sa scrivere." },
  { fasi: ["T1", "Tc"], testo: "e di una mano che non scrive più." }
]
```

`storia.at(-1)` è l'ultimo gruppo (settimana 1: `at` con un numero negativo conta dalla
fine); all'inizio la storia è vuota e `at(-1)` dà `undefined`, per cui la condizione
`ultimo && ...` è falsa e si crea il primo gruppo. Se il testo è uguale a quello
dell'ultimo gruppo, si aggiunge la sigla a quel gruppo; altrimenti si apre un gruppo nuovo.
Il v. 12 di «Novembre» ha due tappe: la lezione delle fasi a inchiostro e quella della
revisione a matita, che il testo critico accoglie.

Nota «consecutive»: se una lezione tornasse identica dopo un cambiamento (A, B, A), avresti
tre gruppi, non due. È giusto così: è una storia, e un ritorno a una lezione precedente è un
fatto da vedere.

## 8. Nel tuo codice

Torniamo al visualizzatore dell'indice d'impatto,
[`tools/3-visualizzatore-indice.html`](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L214-L222)
(castello-anima-TEI-IA). La tabella dei segmenti è costruita come stringa di HTML,
righe 214–222:

```js
  const rowsHTML=view.map(r=>`<tr>
    <td class="mono">${esc(r.id)}</td>
    <td class="seg-text">${esc(r.text.slice(0,90))}${r.text.length>90?"…":""}</td>
    <td>${esc(cap(r.op)||"—")}</td>
    <td class="mono" style="text-align:center">${r.F??"—"}</td>
    <td class="band">${r.symN||r.nb||"—"} <b>${r.N!=null?r.N.toFixed(2):"—"}</b></td>
    <td class="band">${r.symA||r.ab||"—"} <b>${r.A!=null?r.A.toFixed(3):"—"}</b></td>
    <td class="mono"><b>${r.I!=null?r.I.toFixed(3):"—"}</b></td>
    <td>${r.declClass?`<span class="badge ${CLASS_CSS[r.declClass]}">${r.declClass}</span>`:"—"}</td>
```

e poi messa nella pagina con `content.innerHTML` (riga 226). Riga per riga:

- riga 214: per ogni riga di dati `r`, un template literal che produce un `<tr>`;
- righe 215–217: l'id, il testo e l'operazione passano per **`esc(...)`**, una funzione
  definita alla [riga 116](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L116)
  che sostituisce `&`, `<`, `>` e `"` con le loro forme sicure (`&amp;`, `&lt;`...). È
  esattamente la protezione che serve quando si usa `innerHTML`, ed è un'ottima abitudine;
- righe 218, 221: numeri calcolati dal programma, senza rischi;
- righe 219–220: `r.symN` e `r.symA` **non** passano per `esc`. Vengono dall'attributo
  `@value` di un `<symbol>` del file TEI (lo legge `fVals`, alla riga 131);
- riga 222: `r.declClass` viene da un valore di `@ana` del `<seg>` (quello che comincia
  con `impact-`), e finisce due volte nell'HTML senza `esc`.

Con i tuoi file non succede niente: i valori sono quelli del tuo vocabolario. Ma lo
strumento apre **qualsiasi** file scelto dal computer, e un `@value` scritto apposta (per
esempio `<img src=x onerror=...>`) diventerebbe codice nella pagina. La correzione è
piccola: passare per `esc` anche quei tre valori, o, meglio, costruire le celle con
`createElement` e `textContent`, come fa la nostra `diplomatico`. Il fatto che metà della
riga sia già protetta dice che il rischio era noto: è la metà che manca a fare la
differenza.

## 9. Gli esercizi di oggi

Sezione `G4` di `esercizi.js`. Ti servono `rdgPerFase` (giorno 2) e `versiDellaFase`
(giorno 3); `ripulisciSpazi` è già pronta.

### Esercizio 1 · `diplomatico(nodo, fase, ordine)`

Restituisce un elemento HTML `<span>` nuovo con la forma diplomatica del nodo nella fase,
secondo la tabella del paragrafo 1 (la consegna completa è nel commento sopra la funzione).
Per il v. 2 in Tb1 l'`innerHTML` del risultato deve essere esattamente:

```html
e <span class="luogo"><del data-mano="pen1">l'albero</del><ins data-mano="pen1">il pioppo</ins></span> nudo tace nella sera;
```

Uno scheletro, da completare con i casi che mancano:

```js
  function costruisci(n, dentro) {
    if (n.nodeType === Node.TEXT_NODE) {
      dentro.append(document.createTextNode(n.data));
      return;
    }
    if (n.nodeType !== Node.ELEMENT_NODE) return;
    const nome = n.localName;
    if (["note", "fw", "corr"].includes(nome)) return;
    let nuovo = null;        // l'elemento HTML da creare, se serve
    let figliDa = n;         // di chi costruire i figli (per <app>: il rdg scelto)
    if (nome === "app") {
      nuovo = document.createElement("span");
      nuovo.className = "luogo";
      figliDa = rdgPerFase(n, fase, ordine);
    } else if (___) {
      // <del> e <add>, con data-mano
    } else if (___) {
      // <space> e <gap>: testo fisso, niente figli (figliDa = null)
    } else if (___) {
      // <unclear>, <retrace>, <sic>, <supplied>: uno span con la classe giusta
    }
    const destinazione = nuovo ?? dentro;
    if (nome === "supplied") destinazione.append("[");
    if (figliDa !== null) {
      for (const figlio of figliDa.childNodes) costruisci(figlio, destinazione);
    }
    if (nome === "supplied") destinazione.append("]");
    if (nuovo !== null) dentro.append(nuovo);
  }
  const span = document.createElement("span");
  costruisci(nodo, span);
  return ripulisciSpazi(span);
```

<details><summary>Suggerimento 1</summary>

Per `<del>` e `<add>`: `document.createElement(nome === "del" ? "del" : "ins")`; poi, se
`n.getAttribute("hand")` non è `null`, `nuovo.dataset.mano = mano.replace("#", "")`.
</details>

<details><summary>Suggerimento 2</summary>

Per le quattro classi semplici conviene un oggetto che fa da tabella:
`const CLASSI = { unclear: "incerto", retrace: "ripasso", sic: "sic", supplied: "integrazione" };`
e la condizione `nome in CLASSI` (vero se l'oggetto ha quella chiave). Poi
`nuovo.className = CLASSI[nome]`. Per `<space>`: classe `"spazio"`, `textContent` `"___"`;
per `<gap>`: classe `"lacuna"`, `textContent` `"[…]"`; in entrambi i casi `figliDa = null`.
</details>

<details><summary>Suggerimento 3</summary>

Se il `<rdg>` scelto per un `<app>` è `null`, `figliDa` diventa `null`, e lo `<span
class="luogo">` resta vuoto: è il comportamento richiesto, e il controllo
`if (figliDa !== null)` dello scheletro lo gestisce già.
</details>

### Esercizio 2 · `confronta(doc, faseA, faseB)`

I versi in cui le due fasi hanno un testo diverso, come `{ n, a, b }`, abbinati per `n`; un
verso che manca in una fase ha testo `null`. Prima i versi di `faseA` (nel loro ordine), poi
quelli che esistono solo in `faseB`. Per Tb0 e T1 di «Novembre» i versi diversi sono 2, 3,
6, 7 e 12.

<details><summary>Suggerimento 1</summary>

Due `Map`, una per fase (`new Map(versi.map(v => [v.n, v.testo]))`), e due cicli: il primo
sui versi di A (come nel paragrafo 6), il secondo sui versi di B, per aggiungere solo quelli
che **non** sono nella mappa di A, con `a: null`.
</details>

<details><summary>Suggerimento 2</summary>

Attenzione al confronto: `altro !== v.testo`. Se il verso manca in B, `altro` è `null`, e
`null !== "un testo"` è vero, quindi il verso entra fra le differenze: giusto. Se in
entrambe le fasi il testo è `""` (un verso vuoto, come il v. 11 di AuIn1 in Tb0 e Tb1),
`"" !== ""` è falso: nessuna differenza, giusto anche questo.
</details>

### Esercizio 3 · `storiaDelVerso(doc, n)`

La storia del verso con `@n` uguale a `n`: per ogni fase dell'ordine genetico, e poi per il
testo critico se è dichiarato, il testo del verso (o `null` se in quella fase il verso non
c'è); le fasi consecutive con lo stesso testo raggruppate in `{ fasi, testo }`, con le
**sigle** delle fasi.

```js
  const elenco = fasi(doc);
  const sequenza = ordineGenetico(elenco);
  if (elenco.some(f => f.id === TESTO_CRITICO)) sequenza.push(TESTO_CRITICO);
  const storia = [];
  for (const id of sequenza) {
    const verso = versiDellaFase(doc, id).find(___);
    const testo = verso ? verso.testo : null;
    const sigla = ___;
    ___
  }
  return storia;
```

<details><summary>Suggerimento</summary>

`find(v => v.n === n)` trova il verso; la sigla è `elenco.find(f => f.id === id).sigla`;
l'ultimo buco è il raggruppamento del paragrafo 7, con `storia.at(-1)`.
</details>

**Come verificare.** [Pagina di verifica](../../verifica.html), «Settimana 6», «giorno 4».
Un test controlla una proprietà generale: se dalla forma diplomatica togli tutti i `<del>`,
quello che resta deve essere il testo di lettura. Se fallisce su un verso, confronta le due
funzioni proprio su quel verso.

## 10. Verifica e diario

1. Che differenza c'è fra il `<del>` di un file TEI e il `<del>` di una pagina HTML?
2. Perché non costruiamo il verso diplomatico con una stringa e `innerHTML`?
3. Nella funzione `costruisci`, a che cosa serve `nuovo ?? dentro`?
4. Perché il confronto per `n` può ingannare in AuIn2_2?

<details><summary>Risposte</summary>

1. Hanno lo stesso nome ma appartengono a due vocabolari diversi (due namespace): il
   primo descrive una cassatura sul manoscritto, il secondo è un elemento della pagina che
   il browser mostra barrato. La funzione legge il primo e crea il secondo.
2. Perché `innerHTML` interpreta come markup tutto quello che somiglia a un tag, anche se
   viene dal testo del file: con i nodi (`append`, `textContent`) il testo resta testo.
3. Dice dove mettere i figli: nel nuovo elemento HTML, se il nodo TEI ne ha creato uno,
   altrimenti direttamente nel contenitore ricevuto.
4. Perché il testo critico rinumera i versi dopo aver tolto i primi due: lo stesso numero
   indica versi diversi nelle due fasi.
</details>

Scrivi la tua riga nel [DIARIO.md](../../DIARIO.md) alla voce «Settimana 6 · G4».
