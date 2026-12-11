# Settimana 6 · Giorno 3 · Il testo di lettura

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- perché `textContent` non è il testo di un verso, e che cosa ci finisce dentro;
- scrivere una **visita ricorsiva** che costruisce il testo di lettura di una fase: salta `<del>`, `<sic>` e `<note>`, tiene `<add>` e `<corr>`, mette `<supplied>` fra quadre, segnala `<space>` e `<gap>`;
- perché gli spazi si normalizzano **una volta sola, alla fine**, e non a ogni passo;
- trovare i versi di una fase anche quando i versi stessi stanno dentro i `<rdg>`, come in AuIn2_2;
- produrre l'elenco dei versi di una fase come `[{ n, testo }]`.

Ieri hai deciso quale lettura appartiene a una fase. Oggi la usi per costruire il testo:
il **testo di lettura** di ciascuna fase, cioè quello che c'era sul foglio in quel
momento, pulito dalle cassature e dalle note del curatore. È il cuore della settimana:
alla fine di oggi la tua funzione restituirà, per «Novembre», «e l'albero nudo tace nella
sera;» in Tb0 e «e il pioppo nudo tace nella sera;» in Tb1.

---

## 1. Perché `textContent` non basta

Il modo più rapido di avere il testo di un elemento è `textContent`, che hai usato fin
dalla settimana 3. Proviamolo sul verso 2 di «Novembre»:

```js prova
const testo = `<l xmlns="http://www.tei-c.org/ns/1.0" n="2">e <app>
      <rdg wit="#txt-c">il pioppo</rdg>
      <rdg wit="#txt-1" varSeq="1">l'albero</rdg>
      <rdg wit="#txt-2" varSeq="2"><subst><del hand="#pen1">l'albero</del><add hand="#pen1">il pioppo</add></subst></rdg>
      <rdg wit="#txt-3">il pioppo</rdg>
   </app> nudo tace nella sera;</l>`;
const l = new DOMParser().parseFromString(testo, "application/xml").documentElement;
console.log(l.textContent);
console.log(l.textContent.replace(/\s+/g, " ").trim());
```

```text
e 
      il pioppo
      l'albero
      l'alberoil pioppo
      il pioppo
    nudo tace nella sera;
e il pioppo l'albero l'alberoil pioppo il pioppo nudo tace nella sera;
```

`textContent` mette in fila **tutto** il testo che sta dentro l'elemento, a qualsiasi
profondità, compresi gli a capo e i rientri del file. Normalizzando gli spazi si vede
meglio il risultato: è un verso che non è mai esistito, con dentro tutte le letture di
tutte le fasi, una dopo l'altra, e perfino «l'alberoil pioppo», la cassatura attaccata
all'aggiunta. Con una `<note>` dentro il verso andrebbe peggio: il commento del curatore
finirebbe in mezzo al testo del poeta.

Per avere il testo di una fase bisogna fare quello che fa `textContent`, cioè percorrere
l'albero e raccogliere i nodi di testo, ma **decidendo a ogni elemento** che cosa
raccogliere. Serve una visita scritta da noi.

## 2. La visita ricorsiva, di nuovo

Nella settimana 4 hai percorso l'albero con una funzione **ricorsiva**, cioè una funzione
che chiama sé stessa sui figli. Ripassiamo l'idea con il compito più semplice: il testo di
un elemento **senza le note**.

```js prova
const testo = `<l xmlns="http://www.tei-c.org/ns/1.0" n="11">ma questa sera è tutta del silenzi<retrace hand="#pen1">o</retrace>
   <note type="physical">La -o- finale è ripassata con lo stesso inchiostro.</note></l>`;
const l = new DOMParser().parseFromString(testo, "application/xml").documentElement;

function visita(nodo) {
  if (nodo.nodeType === Node.TEXT_NODE) return nodo.data;
  if (nodo.nodeType !== Node.ELEMENT_NODE) return "";
  if (nodo.localName === "note") return "";
  let risultato = "";
  for (const figlio of nodo.childNodes) {
    risultato += visita(figlio);
  }
  return risultato;
}

console.log(JSON.stringify(l.textContent));
console.log(JSON.stringify(visita(l)));
console.log(visita(l).replace(/\s+/g, " ").trim());
```

```text
"ma questa sera è tutta del silenzio\n   La -o- finale è ripassata con lo stesso inchiostro."
"ma questa sera è tutta del silenzio\n   "
ma questa sera è tutta del silenzio
```

(Uso `JSON.stringify` per vedere le stringhe con le virgolette e gli a capo scritti `\n`:
così si vedono anche gli spazi che altrimenti sarebbero invisibili.)

La funzione `visita` ha tre casi, nell'ordine in cui li controlla.

1. **Un nodo di testo** (`nodeType` uguale a `Node.TEXT_NODE`, cioè 3): restituisce il
   suo contenuto, `nodo.data`. È il caso in cui la ricorsione si ferma: un nodo di testo
   non ha figli.
2. **Qualcosa che non è un elemento** (un commento XML, un'istruzione di elaborazione):
   restituisce la stringa vuota.
3. **Un elemento**: se è una `<note>`, restituisce la stringa vuota, e con questo salta la
   nota **e tutto quello che contiene**, perché non scende nei suoi figli. Altrimenti
   chiama sé stessa su ogni figlio e attacca i risultati.

Perché `childNodes` e non `children`? Perché `children` contiene solo gli elementi, e il
testo del verso («ma questa sera è tutta del silenzi») è un **nodo di testo**, non un
elemento: con `children` la visita non lo vedrebbe mai. È la differenza della settimana 4,
e qui è decisiva. Ricordi anche che in JavaScript non esiste il `.tail` di lxml: il testo
che segue un elemento è semplicemente il nodo di testo fratello successivo, e la visita
lo incontra al suo turno, nel ciclo sui figli del genitore.

> **Se vieni da Python.** In lxml il testo di un elemento è diviso fra `.text` (prima del
> primo figlio) e i `.tail` dei figli (dopo ciascuno). Nella
> [settimana 5, giorno 3](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-3) del corso Python
> il testo di lettura si costruisce proprio così, ed è facile dimenticare un `.tail`. Nel
> DOM del browser ogni pezzo di testo è un nodo a sé, e un unico ciclo su `childNodes` li
> vede tutti.

## 3. Le regole del testo di lettura

Ora la visita vera. Per ogni elemento che può comparire in un verso dell'edizione, bisogna
decidere che cosa diventa nel testo di lettura di una fase. Ecco le decisioni, con la
ragione filologica di ciascuna.

- **`<app>`**: si visita **solo** il `<rdg>` scelto da `rdgPerFase` (giorno 2); se il
  risultato è `null`, il luogo in quella fase non c'è e non produce testo.
- **`<del>`**: si salta, con il contenuto. Quello che in questa fase è cassato non fa più
  parte del testo. (Nella fase **precedente** la stessa parola, non ancora cassata, sta in
  un altro `<rdg>`, senza `<del>`: è proprio il modello a fasi che lo rende possibile.)
- **`<add>`**: si tiene il contenuto. Quello che in questa fase è aggiunto fa parte del
  testo.
- **`<subst>`**: niente di speciale; contiene un `<del>` e un `<add>`, e le due regole
  precedenti fanno il resto.
- **`<choice>`** con **`<sic>`** e **`<corr>`**: si salta `<sic>` e si tiene `<corr>`. Il
  testo di lettura è quello emendato. In «Novembre» succede solo nel testo critico, al
  v. 10: l'autografo ha «la colline», il curatore corregge in «le colline».
- **`<supplied>`**: il contenuto fra **quadre**, «fer[me]». È un'integrazione del
  curatore, e il lettore deve vederla: le quadre sono la convenzione più diffusa.
- **`<space>`**: tre trattini bassi, `___`. È uno spazio lasciato bianco dall'autore (in
  «Novembre», al v. 6 di Tb0, dove poi verrà «buono»): non è una lacuna, è un vuoto voluto,
  e il testo di lettura lo deve mostrare.
- **`<gap>`**: `[…]`. È una lacuna materiale (un foro, uno strappo), come in fondo ad AuIn1.
- **`<note>`** e **`<fw>`**: si saltano. Le note sono il commento del curatore; `<fw>` è la
  segnatura archivistica in alto a destra (il numero «2» negli specimen), che non fa parte
  del componimento.
- **Tutto il resto** (`<unclear>`, `<retrace>`, `<hi>`, `<lb>`, il `<rdg>` stesso, il
  `<l>`...): il testo dei figli. Una lettura incerta resta testo; una lettera ripassata
  resta la stessa lettera; `<lb/>` è vuoto e non produce niente.

Nella forma diplomatica di domani molte di queste cose avranno un aspetto particolare
(cassature visibili, lettura incerta sottolineata). Il testo di lettura invece è una
**stringa**: semplice da confrontare, da cercare, da contare.

## 4. Il testo di lettura in JavaScript

Mettiamo le regole nella visita. Il riquadro è lungo perché, per girare da solo, deve
ridefinire anche le funzioni di ieri; la parte nuova è `testoLettura`, in fondo.

```js prova
const testo = `<lg xmlns="http://www.tei-c.org/ns/1.0">
 <l n="2">e <app>
   <rdg wit="#txt-c">il pioppo</rdg>
   <rdg wit="#txt-1" varSeq="1">l'albero</rdg>
   <rdg wit="#txt-2" varSeq="2"><subst><del hand="#pen1">l'albero</del><add hand="#pen1">il pioppo</add></subst></rdg>
   <rdg wit="#txt-3">il pioppo</rdg>
 </app> nudo tace nella sera;</l>
 <l n="6">resta l'odore <app>
   <rdg wit="#txt-c">buono</rdg>
   <rdg wit="#txt-1" varSeq="1"><space unit="char" quantity="8"/></rdg>
   <rdg wit="#txt-2" varSeq="2"><add place="above" hand="#pen1">buono</add></rdg>
   <rdg wit="#txt-3">buono</rdg>
   <note type="critical">Nella prima stesura l'aggettivo manca.</note>
 </app> della legna:</l>
 <l n="8">il grigio lungo delle cose fer<supplied reason="damage">me</supplied>.</l>
</lg>`;
const doc = new DOMParser().parseFromString(testo, "application/xml");
const ordine = ["txt-1", "txt-2", "txt-3"];

function fasiNominate(rdg) {
  return (rdg.getAttribute("wit") ?? "").split(/\s+/).filter(p => p !== "").map(p => p.replace("#", ""));
}
function rdgDellaFase(app, fase) {
  for (const f of app.children) if (f.localName === "rdg" && fasiNominate(f).includes(fase)) return f;
  return null;
}
function rdgPerFase(app, fase, ordine) {
  if (rdgDellaFase(app, fase) !== null) return rdgDellaFase(app, fase);
  if (fase === "txt-c") return null;
  for (let i = ordine.indexOf(fase) - 1; i >= 0; i--) if (rdgDellaFase(app, ordine[i])) return rdgDellaFase(app, ordine[i]);
  return null;
}

function testoLettura(nodo, fase, ordine) {
  function visita(n) {
    if (n.nodeType === Node.TEXT_NODE) return n.data;
    if (n.nodeType !== Node.ELEMENT_NODE) return "";
    const nome = n.localName;
    if (nome === "app") {
      const rdg = rdgPerFase(n, fase, ordine);
      return rdg === null ? "" : visita(rdg);
    }
    if (["del", "sic", "note", "fw"].includes(nome)) return "";
    if (nome === "space") return "___";
    if (nome === "gap") return "[…]";
    let testo = "";
    for (const figlio of n.childNodes) testo += visita(figlio);
    return nome === "supplied" ? `[${testo}]` : testo;
  }
  return visita(nodo).replace(/\s+/g, " ").trim();
}

for (const l of doc.querySelectorAll("l")) {
  for (const fase of ["txt-1", "txt-2", "txt-c"]) {
    console.log(l.getAttribute("n"), fase, testoLettura(l, fase, ordine));
  }
}
```

```text
2 txt-1 e l'albero nudo tace nella sera;
2 txt-2 e il pioppo nudo tace nella sera;
2 txt-c e il pioppo nudo tace nella sera;
6 txt-1 resta l'odore ___ della legna:
6 txt-2 resta l'odore buono della legna:
6 txt-c resta l'odore buono della legna:
8 txt-1 il grigio lungo delle cose fer[me].
8 txt-2 il grigio lungo delle cose fer[me].
8 txt-c il grigio lungo delle cose fer[me].
```

Ecco i versi 2, 6 e 8 di «Novembre», ciascuno in tre fasi. Leggi la funzione con calma:
ogni regola del paragrafo 3 è una riga.

- Il caso `app` chiama `rdgPerFase` e poi **di nuovo `visita`** sul `<rdg>` scelto: è la
  ricorsione che entra nella lettura giusta e ignora le altre. Dentro il `<rdg>` di `txt-2`
  la visita incontra il `<subst>`, scende, salta il `<del>`, tiene l'`<add>`.
- `["del", "sic", "note", "fw"].includes(nome)` raggruppa in una riga tutti gli elementi da
  saltare: per aggiungerne uno, basta allungare l'array.
- `<space>` e `<gap>` restituiscono il loro segno senza guardare i figli (non ne hanno).
- Il caso generale costruisce il testo dei figli; se l'elemento è `<supplied>`, lo mette
  fra quadre con un template literal.
- Le note: quella del v. 6 sta dentro l'`<app>`, come figlia diretta, e la visita non la
  vede nemmeno, perché entra solo nel `<rdg>` scelto. Una nota dentro il verso o dentro un
  `<rdg>` invece la incontra, e la salta.

**Prova tu.** Aggiungi `"txt-3"` all'elenco delle fasi del ciclo finale. Poi togli dal v. 2
il `<rdg wit="#txt-3">`: per la regola dell'eredità, che cosa legge T1? (La lettura di Tb1,
«il pioppo»: il risultato non cambia, ma adesso viene da un altro `<rdg>`.)

## 5. Normalizzare una volta sola

Nota un dettaglio della struttura: dentro `testoLettura` c'è una **funzione interna**,
`visita`, che fa tutto il lavoro e restituisce il testo **grezzo**, con tutti gli spazi e
gli a capo del file. Solo alla fine, una volta, `testoLettura` normalizza. Perché non far
chiamare a `testoLettura` sé stessa, normalizzando a ogni passo? Perché normalizzare
**taglia gli spazi ai bordi**, e certi spazi ai bordi sono parole che si separano. In
AuIn5 trovi letture come questa (la forma, non il testo: il testo è oscurato):

```xml
<rdg wit="#txt-2"><del>▒▒▒</del><add> ▒▒▒</add></rdg>
```

L'aggiunta comincia con uno spazio: il poeta ha aggiunto una parola **nuova**, non un
pezzo della parola precedente. Vediamo la differenza con parole inventate:

```js prova
const testo = `<l xmlns="http://www.tei-c.org/ns/1.0">pri<del>ma</del><add> dopo</add></l>`;
const l = new DOMParser().parseFromString(testo, "application/xml").documentElement;
const normalizza = s => s.replace(/\s+/g, " ").trim();

function visitaGrezza(n) {
  if (n.nodeType === Node.TEXT_NODE) return n.data;
  if (n.localName === "del") return "";
  let t = "";
  for (const f of n.childNodes) t += visitaGrezza(f);
  return t;
}
function visitaCheTaglia(n) {
  if (n.nodeType === Node.TEXT_NODE) return n.data;
  if (n.localName === "del") return "";
  let t = "";
  for (const f of n.childNodes) t += visitaCheTaglia(f);
  return normalizza(t);
}
console.log(normalizza(visitaGrezza(l)));
console.log(visitaCheTaglia(l));
```

```text
pri dopo
pridopo
```

La seconda versione normalizza a ogni livello: quando chiude l'`<add>`, il suo testo
« dopo» diventa «dopo», e lo spazio che separava le due parole sparisce. La prima
normalizza solo alla fine, quando il testo è completo, e lo spazio resta. La regola
generale: **gli spazi si sistemano quando il testo è intero**, non a pezzi.

## 6. Quali sono i versi di una fase?

Abbiamo il testo di un verso. Per avere tutti i versi di una fase, la prima idea è
prendere tutti i `<l>` del file con `querySelectorAll("l")`. In `esempio.xml` funziona:
dodici `<l>`, dodici versi in ogni fase. Ma apri `AuIn2_2.public.xml` e guarda il corpo: i
luoghi variante non stanno **dentro** i versi, stanno **sopra**, e ogni `<rdg>` contiene un
verso intero.

```xml
<app>
   <rdg wit="#txt-1 #txt-2"><l n="3">▒▒▒</l></rdg>
   <rdg wit="#txt-c"><l n="1">▒▒▒</l></rdg>
</app>
```

È un caso vero e filologicamente interessante: Bertolucci ha cassato i due versi iniziali,
e nel testo critico la numerazione riparte, per cui il v. 3 di Tb0 è il v. 1 del testo
critico. Nel file ci sono **48** elementi `<l>`, ma nessuna fase ha 48 versi: Tb0 e T1 ne
hanno 22, il testo critico 20. Anche il catalogo del corso (`catalogo.json`) ci è caduto:
alla voce AuIn2_2 dice `"versi": 48`, perché conta gli elementi. (Il tuo
`build/catalogo.py` fa un'altra scelta, il numero più alto fra gli `@n`, e trova 22: più
vicino al vero, ma solo per le fasi di scrittura.)

La soluzione è la stessa idea della visita di prima: **percorrere l'albero seguendo la
strada di una fase**. Si parte dal `<body>` e si scende di elemento in elemento; a ogni
`<app>` si entra solo nel `<rdg>` della fase; ogni volta che si incontra un `<l>`, lo si
mette da parte (senza scendere dentro: il suo testo lo calcola `testoLettura`).

```js prova
const testo = `<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><body><div>
  <app><rdg wit="#txt-1"><l n="1">Primo verso, poi cassato</l></rdg></app>
  <app><rdg wit="#txt-1"><l n="2">Secondo verso</l></rdg><rdg wit="#txt-c"><l n="1">Secondo verso</l></rdg></app>
  <note>Una nota con un <l n="99">verso citato</l></note>
  <lg><l n="3">Terzo verso</l></lg>
</div></body></text></TEI>`;
const doc = new DOMParser().parseFromString(testo, "application/xml");

function rdgDellaFase(app, fase) {
  for (const f of app.children) {
    if (f.localName === "rdg" && (f.getAttribute("wit") ?? "").split(/\s+/).includes("#" + fase)) return f;
  }
  return null;
}

function elementiDellaFase(doc, fase) {
  const versi = [];
  function visita(el) {
    for (const figlio of el.children) {
      const nome = figlio.localName;
      if (nome === "l") versi.push(figlio);
      else if (nome === "app") {
        const rdg = rdgDellaFase(figlio, fase);
        if (rdg !== null) visita(rdg);
      } else if (nome !== "note") visita(figlio);
    }
  }
  visita(doc.querySelector("body"));
  return versi;
}

console.log(doc.querySelectorAll("l").length);
for (const fase of ["txt-1", "txt-c"]) {
  console.log(fase, elementiDellaFase(doc, fase).map(l => l.getAttribute("n")));
}
```

```text
5
txt-1 ["1", "2", "3"]
txt-c ["1", "3"]
```

Un piccolo AuIn2_2 inventato: cinque `<l>` nel file, tre versi in Tb0, due nel testo
critico (il primo verso è cassato, il secondo diventa il primo). Il `<l n="99">` dentro la
nota è una citazione e non conta, perché la visita non entra nelle note. Il terzo verso,
fuori da ogni `<app>`, vale per tutte le fasi.

Due differenze rispetto a `testoLettura`. Qui la visita lavora su `children`, non su
`childNodes`: cerchiamo elementi, e i nodi di testo non ci interessano. E non restituisce
una stringa, ma **riempie un array** dichiarato fuori, `versi`: la funzione interna lo vede
perché è definita dentro `elementiDellaFase` (una funzione interna «ricorda» le variabili
della funzione che la contiene). Nel riquadro, per brevità, `rdgDellaFase` è semplificata
e non c'è l'eredità; nell'esercizio userai `rdgPerFase`.

Infine, i versi di una fase come dati: un oggetto `{ n, testo }` per ogni `<l>`, con `map`.
`n` resta una **stringa** (è un attributo) o `null` se manca. Lo trasformeremo in numero
solo quando servirà fare dei conti, nella settimana 7.

## 7. Nel tuo codice

Una visita ricorsiva che salta le note l'hai già, in Python, nello script che produce gli
specimen pubblici. In
[`build/redact.py`](https://github.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/blob/main/build/redact.py#L43-L52)
(bertolucci-scartafacci-TEI-edition), righe 43–52:

```python
def processa(el, dentro):
    if ln(el) == "note":
        return                       # le note (commento) restano integre
    qui = dentro or (ln(el) in ZONE)
    if qui and el.text:
        el.text = oscura(el.text)
    for figlio in el:
        processa(figlio, qui)
        if qui and figlio.tail:
            figlio.tail = oscura(figlio.tail)
```

È lo stesso schema di `visita`:

- riga 43: la funzione riceve un elemento e un'informazione che si porta dietro scendendo
  (`dentro`: «sono già dentro un verso o una lettura?»);
- righe 44–45: **se è una nota, esce subito**, senza scendere: le note restano leggibili,
  esattamente come la nostra `visita` le salta;
- riga 46: `qui` diventa vero appena si entra in un `<l>`, `<rdg>`, `<lem>` o `<supplied>`
  (l'insieme `ZONE`, alla riga 33), e resta vero per tutti i discendenti;
- righe 47–48: il testo prima del primo figlio (`.text`) viene oscurato con `▒▒▒`;
- righe 49–52: la ricorsione sui figli, e dopo ciascun figlio il suo `.tail`, cioè il
  testo che lo segue. In JavaScript non serve: quel testo è un nodo a sé, e il ciclo lo
  incontra.

Il verso è lo stesso, ma la direzione è opposta. `redact.py` **toglie** il testo e lascia
la struttura: per questo gli specimen hanno `▒▒▒` dappertutto, ma `<app>`, `<rdg>`,
`<del>`, `<add>` intatti, ed è per questo che il nostro codice può lavorarci. La nostra
visita **ricostruisce** il testo seguendo la stessa struttura. E c'è un effetto che ora
sai leggere: ogni nodo di testo oscurato diventa un `▒▒▒` a sé, quindi «▒▒▒▒▒▒» nel testo
di una fase vuol dire «due pezzi di testo attaccati», cioè una correzione dentro una
parola.

Un contrasto, da un altro tuo strumento. In
[`tools/3-visualizzatore-indice.html`](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L175)
(castello-anima-TEI-IA), riga 175, il testo di un segmento si prende così:

```js
    rows.push({id,text:seg?seg.textContent.trim().replace(/\s+/g," "):"",op,F,
```

`seg.textContent`, normalizzato. Per l'uso di quella pagina (mostrare i primi 90 caratteri
di un segmento accanto al suo indice) va benissimo. Ma se il `<seg>` contenesse una `<note>`
o un `<del>`, il testo mostrato li includerebbe: è il problema del paragrafo 1. Quando il
testo deve essere quello **di lettura**, serve una visita.

## 8. Gli esercizi di oggi

Sezione `G3` di `esercizi.js`. `normalizza` è già pronta in cima al file; `rdgPerFase` è la
tua di ieri; `fasi` e `ordineGenetico` quelle di lunedì.

### Esercizio 1 · `testoSenzaNote(nodo)`

Il testo di un nodo senza le `<note>`, con gli spazi normalizzati. È il riquadro del
paragrafo 2: una funzione interna `visita`, poi `normalizza(visita(nodo))`. Il nodo può
essere anche un nodo di testo da solo.

<details><summary>Suggerimento</summary>

Tre casi in `visita`: nodo di testo (`n.data`), non elemento o `<note>` (`""`), elemento
(somma delle visite dei `childNodes`). Attenzione a `childNodes`, non `children`.
</details>

### Esercizio 2 · `testoLettura(nodo, fase, ordine)`

Il testo di lettura con tutte le regole del paragrafo 3. I test controllano i dodici versi
e il titolo di «Novembre» in tutte e quattro le fasi (la tabella è nel paragrafo 9), più
qualche caso costruito apposta e alcuni versi degli specimen.

<details><summary>Suggerimento 1</summary>

Parti dal riquadro del paragrafo 4. L'ordine dei controlli conta: prima il nodo di testo,
poi il non-elemento, poi `app`, poi gli elementi da saltare, poi `space` e `gap`, infine il
caso generale con `supplied`.
</details>

<details><summary>Suggerimento 2</summary>

Se un test fallisce su un solo verso, leggi il messaggio: dice fase e numero del verso
(«fase txt-c, v. 10»), e mostra atteso e ottenuto. Il v. 10 del testo critico controlla
`<sic>`/`<corr>`; il v. 6 di Tb0 controlla `<space>`; il v. 8 `<supplied>`.
</details>

### Esercizio 3 · `elementiDellaFase(doc, fase)`

Gli elementi `<l>` della fase, nell'ordine del file, con la visita del paragrafo 6 a
partire dal `<body>`. Questa volta usa `rdgPerFase`, con l'ordine genetico ricavato dal
documento.

```js
  const ordine = ordineGenetico(fasi(doc));
  const versi = [];
  function visita(el) {
    for (const figlio of el.children) {
      ___
    }
  }
  const body = elementi(doc, "body")[0];
  if (body) visita(body);
  return versi;
```

<details><summary>Suggerimento</summary>

Dentro il ciclo, i tre casi: `l` (si mette in `versi`), `app` (si visita il `<rdg>` di
`rdgPerFase(figlio, fase, ordine)`, se non è `null`), tutto il resto tranne `note` (si
visita). Su AuIn2_2 devi trovare 22 versi per Tb0 e 20 per il testo critico.
</details>

### Esercizio 4 · `versiDellaFase(doc, fase)`

I versi della fase come array di `{ n, testo }`: `n` è `@n` del `<l>` (o `null`), `testo`
è il testo di lettura. Tre righe: l'ordine genetico, `elementiDellaFase`, un `map`.

<details><summary>Suggerimento</summary>

```js
  const ordine = ordineGenetico(fasi(doc));
  return elementiDellaFase(doc, fase).map(l => ({ n: l.getAttribute("n"), testo: testoLettura(l, fase, ordine) }));
```

Le parentesi tonde attorno all'oggetto, dopo la freccia, servono: senza, JavaScript
prenderebbe le graffe per il corpo della funzione.
</details>

**Come verificare.** [Pagina di verifica](../../verifica.html), «Settimana 6», «giorno 3».
L'ultimo test fa girare `versiDellaFase` su tutte le fasi di tutti e sei gli specimen: se
passa, il tuo codice regge sui file veri.

## 9. Il testo delle fasi di «Novembre»

Per controllare a occhio, ecco i versi che cambiano (tutti gli altri sono uguali nelle
quattro fasi). È la tabella che usano i test, ricostruita a mano dalla codifica.

| v. | Tb0 | Tb1 | T1 | Tc |
|---|---|---|---|---|
| titolo | Nebbia | Nebbia | Novembre | Novembre |
| 2 | e l'albero nudo… | e il pioppo nudo… | e il pioppo nudo… | e il pioppo nudo… |
| 3 | …un lume si dichiara | …un lume si dichiara | …un lume si rivela | …un lume si rivela |
| 6 | resta l'odore ___ della legna: | …l'odore buono… | …l'odore buono… | …l'odore buono… |
| 7 | io guardo i campi e i campi… | …il campo e il campo… | …il campo e il campo… | …il campo e il campo… |
| 10 | …sopra la colline; | …sopra la colline; | …sopra la colline; | …sopra le colline; |
| 12 | e della mano che non sa scrivere. | e della mano che non sa scrivere. | e di una mano che non scrive più. | e di una mano che non scrive più. |

Si legge la storia del componimento: in Tb0 il titolo è «Nebbia» e al v. 6 c'è un vuoto;
nella stessa seduta, a inchiostro (Tb1), il poeta corregge i vv. 2 e 7 e colma il vuoto;
più tardi, a matita (T1), cambia il titolo, il v. 3 e riscrive il v. 12. Il testo critico
segue T1 e corregge soltanto l'accordo del v. 10.

## 10. Verifica e diario

1. Che cosa contiene `textContent` di un verso con un `<app>`?
2. Perché la visita del testo usa `childNodes` e quella dei versi `children`?
3. Perché `testoLettura` normalizza gli spazi una volta sola, alla fine?
4. Quanti versi ha AuIn2_2? (Attenzione alla domanda.)

<details><summary>Risposte</summary>

1. Il testo di tutte le letture di tutte le fasi, una dopo l'altra, più le note e gli
   spazi del file: un verso che non è mai esistito.
2. Il testo sta nei nodi di testo, che `children` non contiene; i versi sono elementi, e
   per trovarli bastano gli elementi.
3. Perché normalizzare taglia gli spazi ai bordi, e uno spazio all'inizio di un `<add>`
   può separare due parole: va tolto solo quando il testo è completo.
4. Dipende dalla fase: 22 in Tb0 e T1, 20 nel testo critico. I 48 `<l>` del file non sono
   48 versi.
</details>

Scrivi la tua riga nel [DIARIO.md](../../DIARIO.md) alla voce «Settimana 6 · G3».
