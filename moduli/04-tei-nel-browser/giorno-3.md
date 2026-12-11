# Settimana 4 · Giorno 3 · Il testo: nodi di testo e `textContent`

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- dove mette il DOM il testo di un elemento a contenuto misto: i **nodi di testo**;
- la differenza fra `children` e `childNodes`, e riconoscere un nodo dal suo `nodeType`;
- perché fra un tag e l'altro compaiono nodi di testo fatti solo di spazi;
- che cosa dà `textContent` su un verso con apparato, e come **normalizzare gli spazi**;
- prendere solo il testo diretto di un elemento, oppure tutto il testo tranne le note,
  lavorando su una copia (`cloneNode`, `remove`);
- perché in JavaScript non esiste il `.tail` di lxml, e che cosa cambia.

Oggi è il giorno più importante della settimana. Finora abbiamo guardato gli elementi,
le caselle del disegno. Ma un file TEI è fatto soprattutto di **testo**, mescolato agli
elementi: il verso, la lezione cassata, la nota del curatore. Dove sta, quel testo,
nell'albero? La risposta del browser è diversa da quella di lxml, e (buona notizia) più
semplice.

---

## 1. La domanda: dove va a finire il testo?

Prendi il v. 2 di `esempio.xml`, accorciato a due lezioni:

```xml
<l n="2">e <app><rdg wit="#txt-c">il pioppo</rdg><rdg wit="#txt-1">l'albero</rdg></app> nudo tace nella sera;</l>
```

Gli elementi sono quattro: `l`, `app` e i due `rdg`. Ma il testo, `e `, `il pioppo`,
`l'albero`, ` nudo tace nella sera;`, dove sta? Il DOM risponde nel modo più diretto:
il testo ha **caselle sue**. Ogni tratto di testo fra un tag e l'altro diventa un **nodo
di testo**, una casella dell'albero come gli elementi, messa al suo posto fra i fratelli.

```text
l
├── #testo "e "
├── app
│   ├── rdg
│   │   └── #testo "il pioppo"
│   └── rdg
│       └── #testo "l'albero"
└── #testo " nudo tace nella sera;"
```

Leggilo così: il `<l>` ha **tre** figli, nell'ordine in cui li incontri leggendo il file:
un testo, l'`app`, un altro testo. Il testo «nudo tace nella sera;» sta dentro il `<l>`,
dopo l'`app`, ed è proprio lì nel disegno: figlio del `<l>`, fratello dell'`app`. Ogni
`<rdg>` ha un figlio, il suo testo.

La parola generale per una casella dell'albero, elemento o testo che sia, è **nodo**.
Gli elementi sono un tipo di nodo; i testi un altro; più avanti incontreremo i commenti e
il documento stesso.

## 2. `children` e `childNodes`

Lunedì hai usato `children`: contiene **solo i figli elemento**. Per vedere tutti i figli,
testo compreso, c'è `childNodes`:

```js prova
const doc = new DOMParser().parseFromString(`<l n="2">e <app><rdg wit="#txt-c">il pioppo</rdg><rdg wit="#txt-1">l'albero</rdg></app> nudo tace nella sera;</l>`, "application/xml");
const l = doc.documentElement;
console.log(l.children.length);
console.log(l.childNodes.length);
console.log(l.childNodes);
```

```text
1
3
NodeList(3) [
  #testo "e ",
  <app><rdg wit="#txt-c">il pioppo</rdg><rdg wit="#txt-1">l'albero</rdg></app>,
  #testo " nudo tace nella sera;"
]
```

Un figlio elemento, tre figli nodo. La pagina del corso stampa un nodo di testo come
`#testo "..."`, con il testo fra virgolette, così vedi anche gli spazi all'inizio e alla
fine; la console di Edge lo mostra come `"e "` o `#text`.

### Riconoscere un nodo: `nodeType`

Quando scorri `childNodes` devi sapere, per ogni nodo, che tipo è. Lo dice `nodeType`, un
numero:

| `nodeType` | Costante | Che cosa è | `nodeName` |
|---|---|---|---|
| 1 | `Node.ELEMENT_NODE` | un elemento | il nome del tag, `"app"` |
| 3 | `Node.TEXT_NODE` | un nodo di testo | `"#text"` |
| 8 | `Node.COMMENT_NODE` | un commento `<!-- ... -->` | `"#comment"` |
| 9 | `Node.DOCUMENT_NODE` | il documento | `"#document"` |

Le costanti sono nomi già pronti per quei numeri: `Node.TEXT_NODE` vale 3. Scrivere
`nodo.nodeType === Node.TEXT_NODE` invece di `nodo.nodeType === 3` è più lungo ma si
legge da solo. Il testo di un nodo di testo sta nella proprietà `data` (oppure
`nodeValue`, o `textContent`: per un nodo di testo sono la stessa cosa).

```js prova
const doc = new DOMParser().parseFromString(`<l n="2">e <app><rdg>il pioppo</rdg></app> nudo tace nella sera;</l>`, "application/xml");
for (const nodo of doc.documentElement.childNodes) {
  if (nodo.nodeType === Node.TEXT_NODE) {
    console.log("testo:", JSON.stringify(nodo.data));
  } else if (nodo.nodeType === Node.ELEMENT_NODE) {
    console.log("elemento:", nodo.localName);
  }
}
console.log(Node.ELEMENT_NODE, Node.TEXT_NODE, Node.COMMENT_NODE, Node.DOCUMENT_NODE);
```

```text
testo: "e "
elemento: app
testo: " nudo tace nella sera;"
1 3 8 9
```

`JSON.stringify` qui serve solo a vedere le virgolette, e quindi gli spazi: «e » finisce
con uno spazio, « nudo» comincia con uno.

> **Se vieni da Python.** Questo è il punto in cui il DOM e lxml si separano davvero. In
> lxml il testo **non ha caselle sue**: è appeso agli elementi, in due posti, `.text` e
> `.tail` ([settimana 5, giorno 3](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-3)). Lo
> stesso v. 2, in lxml, è:
>
> ```text
> l       .text = "e "
> └── app     .text = None     .tail = " nudo tace nella sera;"
>     ├── rdg   .text = "il pioppo"   .tail = None
>     └── rdg   .text = "l'albero"    .tail = None
> ```
>
> «nudo tace nella sera;» in lxml **appartiene all'`<app>`**: è la sua coda. Nel DOM
> appartiene al `<l>`, dove sta davvero, come nodo a sé. La regola «guarda il tag a
> sinistra» del corso Python, che ti serviva per sapere a chi appartiene un pezzo di
> testo, qui non serve: il testo è figlio dell'elemento dentro cui si trova, punto. E non
> esistono né `.text` né `.tail`: c'è un nodo di testo **prima** del primo figlio (il
> `.text` di lxml) e un nodo di testo **dopo** ogni figlio (la sua `.tail`). Il DOM, su
> questo, ragiona come XPath, XSLT e oXygen.

## 3. Gli spazi fra i tag sono testo

Un file TEI vero non è scritto su una riga: è rientrato, con un elemento per riga. E
quegli a capo e quegli spazi di rientro, per il parser, sono testo come gli altri. Ecco il
`<listWit>` di `esempio.xml`, così com'è nel file:

```js prova
const doc = new DOMParser().parseFromString(`<listWit>
   <witness xml:id="txt-c">Tc, testo critico</witness>
   <witness xml:id="txt-1">Tb0, prima stesura</witness>
</listWit>`, "application/xml");
const lw = doc.documentElement;
console.log(lw.children.length, lw.childNodes.length);
console.log(lw.childNodes);
console.log(lw.firstChild);
console.log(lw.firstElementChild.textContent);
```

```text
2 5
NodeList(5) [
  #testo "\n   ",
  <witness xml:id="txt-c">Tc, testo critico</witness>,
  #testo "\n   ",
  <witness xml:id="txt-1">Tb0, prima stesura</witness>,
  #testo "\n"
]
#testo "\n   "
Tc, testo critico
```

Due testimoni, ma cinque figli nodo: prima, fra e dopo i `<witness>` ci sono nodi di testo
fatti solo di un a capo (`\n`) e di spazi. Il nome tecnico è **spazio bianco**
(*whitespace*): spazi, a capo, tabulazioni.

Ecco la prima conseguenza pratica: `firstChild` e `firstElementChild` non sono la stessa
cosa. `firstChild` è il primo figlio **nodo**, quindi qui il testo `"\n   "`;
`firstElementChild` salta il testo e dà il primo `<witness>`. Lo stesso vale per
`lastChild` e `lastElementChild`, e domani per `nextSibling` e `nextElementSibling`. Le
versioni con *Element* nel nome sono quasi sempre quelle che vuoi.

Anche i commenti sono nodi, figli dell'elemento in cui stanno:

```js prova
const doc = new DOMParser().parseFromString(`<l>silenzi<!-- lettura incerta -->o</l>`, "application/xml");
console.log(doc.documentElement.childNodes);
console.log(doc.documentElement.textContent);
```

```text
NodeList(3) [#testo "silenzi", <!-- lettura incerta -->, #testo "o"]
silenzio
```

Il commento spezza il testo in due nodi, ma, come vedi nella seconda riga, non fa parte
del testo dell'elemento.

> **Se vieni da Python.** In lxml gli spazi di rientro non creano niente di nuovo: finiscono
> nel `.text` del genitore e nelle `.tail` dei figli, e `len(listWit)` dà 2. Nel DOM
> `childNodes.length` dà 5. I commenti invece in lxml **sono** figli (ricordi i sei figli
> del `<p>`?), e qui pure, ma solo in `childNodes`, mai in `children`.

## 4. Tutto il testo: `textContent`

`textContent` di un elemento è il testo di **tutti i suoi nodi di testo discendenti**,
incollati nell'ordine del file. Niente di più, niente di meno: è comodo, ma bisogna
sapere che cosa contiene. Ecco il v. 3 di `esempio.xml`, con il suo apparato così come
è rientrato nel file:

```js prova
const doc = new DOMParser().parseFromString(`<l n="3">dalla cascina un lume <app>
      <rdg wit="#txt-c">si rivela</rdg>
      <rdg wit="#txt-1 #txt-2" varSeq="1">si dichiara</rdg>
      <rdg wit="#txt-3" varSeq="2"><subst><del hand="#pen2">si dichiara</del><add hand="#pen2">si rivela</add></subst></rdg>
   </app></l>`, "application/xml");
const testo = doc.documentElement.textContent;
console.log(JSON.stringify(testo));
```

```text
"dalla cascina un lume \n      si rivela\n      si dichiara\n      si dichiarasi rivela\n   "
```

Ci sono tre cose, e tutte e tre contano:

1. **Tutte le lezioni**, una dopo l'altra: «si rivela» (Tc), «si dichiara» (Tb0 e Tb1),
   poi «si dichiara» e «si rivela» della correzione a matita (T1). `textContent` non sa
   niente di fasi: prende tutto il testo che c'è.
2. **Gli spazi di rientro** dell'`<app>`, con i loro a capo.
3. Parole **attaccate**: «si dichiarasi rivela», perché nel file `</del><add>` sono
   attaccati, e fra «dichiara» e «si» non c'è nessun nodo di testo.

Il punto 1 è il lavoro della settimana 6: costruire il testo **di una fase**, scegliendo
il `<rdg>` giusto. Il punto 3 è giusto così: in una sostituzione `del` e `add` sono
alternative, non parole in fila. Il punto 2 si risolve oggi.

`textContent` **non** contiene i commenti (l'hai visto con «silenzio»), e contiene invece
il testo delle `<note>`: una nota del curatore dentro un verso finisce nel testo del verso.
Anche questo lo sistemiamo oggi.

> **Attenzione.** Nella settimana 3 forse hai incontrato anche `innerText`. Con i documenti
> XML **non** usarlo: è una proprietà dei soli elementi HTML, perché dipende da come la
> pagina è impaginata sullo schermo, e un elemento TEI costruito con `DOMParser` non ce
> l'ha proprio (`l.innerText` dà `undefined`). Per il TEI si usa sempre `textContent`.

> **Se vieni da Python.** `el.textContent` è `"".join(el.itertext())` di lxml: tutto il
> testo contenuto, nell'ordine, senza i commenti. E come `itertext`, non comprende la coda
> dell'elemento (che nel DOM, del resto, è un nodo fratello, non suo).

## 5. Normalizzare gli spazi

Il testo che arriva da un file rientrato va quasi sempre **normalizzato**: ogni gruppo di
spazi bianchi (spazi, a capo, tabulazioni) diventa un solo spazio, e si tolgono gli spazi
all'inizio e alla fine. È quello che fa il browser quando mostra il testo in una pagina, ed
è quello che fa il catalogo dell'edizione quando legge il titolo di un file.

Il modo più breve di farlo in JavaScript usa una **espressione regolare**: un piccolo
modello che descrive dei pezzi di testo. Non serve impararle tutte; questa la userai
centinaia di volte, ed è bene capirla pezzo per pezzo:

```js prova
const grezzo = "  dalla cascina un lume \n      si rivela\n   ";
console.log(JSON.stringify(grezzo.replace(/\s+/g, " ")));
console.log(JSON.stringify(grezzo.replace(/\s+/g, " ").trim()));
```

```text
" dalla cascina un lume si rivela "
"dalla cascina un lume si rivela"
```

- `/\s+/g` è l'espressione regolare: si scrive fra due barre `/.../`, senza virgolette.
- `\s` vuol dire «uno spazio bianco qualsiasi»: spazio, a capo, tabulazione.
- `+` vuol dire «uno o più di fila». Quindi `\s+` è «un gruppo di spazi bianchi, lungo
  quanto è lungo».
- `g` dopo la seconda barra (*global*) vuol dire «tutte le volte che lo trovi», non solo
  la prima.
- `replace(/\s+/g, " ")` quindi sostituisce **ogni** gruppo di spazi bianchi con **uno**
  spazio. È il `replace` della settimana 1, con un modello al posto di una stringa fissa.
- `trim()` (settimana 1) toglie gli spazi rimasti all'inizio e alla fine.

Stasera la metterai in una funzione, `normalizzaSpazi`, e da domani la userai ovunque.

> **Se vieni da Python.** In Python lo stesso risultato si ottiene con
> `" ".join(testo.split())`: `split()` senza argomenti taglia a ogni gruppo di spazi
> bianchi e ignora quelli all'inizio e alla fine. Oppure, con le espressioni regolari,
> `re.sub(r"\s+", " ", testo).strip()`, che è la stessa riga di JavaScript: lo usa
> `catalogo.py` dell'edizione, lo vedremo venerdì.

## 6. Il testo diretto di un elemento

A volte non vuoi tutto il testo, ma solo quello che sta **direttamente** dentro un
elemento, senza scendere nei figli. Per il v. 2 sarebbe il testo comune a tutte le
fasi, «e ... nudo tace nella sera;», senza le lezioni dell'apparato. Con i nodi di testo è
facile: si scorrono i `childNodes` e si prendono solo quelli di tipo testo.

```js prova
const doc = new DOMParser().parseFromString(`<l n="2">e <app>
   <rdg wit="#txt-c">il pioppo</rdg>
   <rdg wit="#txt-1">l'albero</rdg>
</app> nudo tace nella sera;</l>`, "application/xml");
let diretto = "";
for (const nodo of doc.documentElement.childNodes) {
  if (nodo.nodeType === Node.TEXT_NODE) {
    diretto += nodo.data;
  }
}
console.log(JSON.stringify(diretto));
console.log(diretto.replace(/\s+/g, " ").trim());
```

```text
"e  nudo tace nella sera;"
e nudo tace nella sera;
```

`+=` aggiunge in fondo alla stringa (è `diretto = diretto + nodo.data`, scritto corto). Il
doppio spazio dove stava l'`<app>` lo sistema la normalizzazione. Il testo dei `<rdg>`
non c'è, perché sta nei nodi di testo **figli dei `<rdg>`**, non del `<l>`. È la funzione
`testoDiretto` di stasera.

## 7. Tutto il testo tranne le note: lavorare su una copia

Il v. 11 di `esempio.xml` ha una nota del curatore dentro il verso:

```xml
<l n="11">ma questa sera è tutta del silenzi<retrace rend="overwritten" hand="#pen1">o</retrace>
   <note type="physical">La -o- finale è ripassata con lo stesso inchiostro.</note></l>
```

Il suo `textContent` contiene anche la nota. Per avere il verso senza la nota, un modo
semplice è: fare una **copia** del verso, togliere dalla copia gli elementi `<note>`, e
prendere il `textContent` della copia.

```js prova
const doc = new DOMParser().parseFromString(`<l xmlns="http://www.tei-c.org/ns/1.0" n="11">ma questa sera è tutta del silenzi<retrace rend="overwritten" hand="#pen1">o</retrace>
   <note type="physical">La -o- finale è ripassata con lo stesso inchiostro.</note></l>`, "application/xml");
const verso = doc.documentElement;
console.log(verso.textContent.replace(/\s+/g, " ").trim());
const copia = verso.cloneNode(true);
for (const nota of Array.from(copia.getElementsByTagNameNS("http://www.tei-c.org/ns/1.0", "note"))) {
  nota.remove();
}
console.log(copia.textContent.replace(/\s+/g, " ").trim());
console.log(verso.getElementsByTagNameNS("http://www.tei-c.org/ns/1.0", "note").length);
```

```text
ma questa sera è tutta del silenzio La -o- finale è ripassata con lo stesso inchiostro.
ma questa sera è tutta del silenzio
1
```

Riga per riga:

- `verso.cloneNode(true)` fa una copia dell'elemento. Con `true` la copia è **profonda**:
  comprende tutti i discendenti, testo compreso. Con `false` (o senza argomento) copierebbe
  solo l'elemento vuoto, con i suoi attributi.
- `nota.remove()` toglie un nodo dall'albero in cui sta. Qui lo togliamo dalla **copia**:
  l'ultima riga dell'uscita conferma che il verso originale ha ancora la sua nota.
- Perché `Array.from` intorno alla ricerca? Perché la collezione di
  `getElementsByTagNameNS` è **viva**: si aggiorna da sola quando l'albero cambia. Se togli
  elementi mentre la scorri, la collezione si accorcia sotto i tuoi piedi e il ciclo ne
  salta qualcuno. `Array.from` ne fa prima una fotografia, e si scorre quella. (La
  collezione di `querySelectorAll` invece è già una fotografia; ma la regola «prima copia
  in un array, poi togli» vale sempre.)

Perché lavorare su una copia? Perché il documento serve ancora: domani, o tra un attimo,
un'altra funzione vorrà leggere le note. Una funzione che legge un testo e intanto
**distrugge** il documento che ha ricevuto è una trappola per chi la usa.

E guarda «silenzio»: la `o` sta dentro il `<retrace>`, eppure la parola esce intera.
`textContent` incolla i nodi di testo nell'ordine, e fra «silenzi» e «o» non c'è nessuno
spazio nel file.

> **Se vieni da Python.** In lxml togliere un elemento era pericoloso: la sua coda se ne va
> con lui, e insieme a un `<pb/>` sparisce mezza frase
> ([settimana 5, giorno 4](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-4), paragrafo 4). Nel
> DOM questo problema **non esiste**: il testo che segue un elemento è un nodo fratello, e
> resta al suo posto quando l'elemento viene tolto. Prova con il riquadro qui sotto.

```js prova
const doc = new DOMParser().parseFromString(`<l>questa vita, che <pb n="1v"/>non combatta</l>`, "application/xml");
doc.documentElement.firstElementChild.remove();
console.log(doc.documentElement.textContent);
```

```text
questa vita, che non combatta
```

## 8. Nel tuo codice

**Il testo normalizzato.** In castello-anima-TEI-IA, lo strumento
[3-visualizzatore-indice.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L175)
mette nella tabella il testo di ogni `<seg>` (riga 175):

```js
    rows.push({id,text:seg?seg.textContent.trim().replace(/\s+/g," "):"",op,F,
```

Adesso la leggi: se il `<seg>` c'è (`seg ? ... : ""`), prendi il suo `textContent`, togli
gli spazi all'inizio e alla fine, e sostituisci ogni gruppo di spazi bianchi con uno
spazio. È il paragrafo 5, con `trim` e `replace` nell'ordine inverso: il risultato è lo
stesso. Ricorda però il paragrafo 4: se il `<seg>` contiene un `<app>` o un `<subst>`, in
quella colonna compaiono **tutte** le lezioni attaccate. Per una tabella di controllo va
bene; per un testo da leggere no (settimana 6).

Nello stesso file c'è un dettaglio che riguarda la settimana 3. La tabella è costruita
come una lunga stringa HTML e poi inserita con `innerHTML`, e quasi ogni valore che viene
dal file passa prima per la funzione `esc`, che trasforma `<`, `>`, `&` e `"` in testo
innocuo: è la precauzione giusta. Tre valori però entrano senza `esc`
([righe 219–222](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L219-L222)):
le bande `N_band` e `A_band` lette da `<symbol value="...">` e la classe d'impatto letta da
`@ana`. Se un file contenesse in uno di quegli attributi un pezzo di markup, il browser lo
eseguirebbe come HTML. Con i tuoi file il rischio è minimo, ma la correzione è semplice e
vale come abitudine: `${esc(r.symN||r.nb||"—")}`, e lo stesso per gli altri due. O,
meglio ancora, costruire le celle con `createElement` e `textContent`, come nella pagina
`scheda.html` di venerdì.

**Il testo diretto.** In castello-dell-anima-edizione,
[textmodel_viewer.html](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/tei-model/text/output/textmodel_viewer.html#L268)
disegna l'albero di un file TEI, e accanto a ogni elemento mostra il suo testo (riga 268):

```js
    let dt='';node.childNodes.forEach(n=>{if(n.nodeType===3&&n.textContent.trim())dt+=n.textContent.trim()+' ';});
```

È il paragrafo 6 in una riga: per ogni nodo figlio (`childNodes.forEach`), se è un nodo di
testo (`nodeType===3`) e non è fatto solo di spazi (`textContent.trim()` non vuoto: la
stringa vuota in un `if` vale come falso), aggiungilo, ripulito, seguito da uno spazio.
Saltare i nodi di soli spazi è proprio quello che serve per i rientri del paragrafo 3. Una
cosa da sapere: il `trim` su ogni pezzo e lo spazio aggiunto **dopo** ogni pezzo possono
staccare o attaccare parole. In un `<l>` come `fer<supplied>me</supplied>.` (il v. 8 di
`esempio.xml`) il testo diretto diventerebbe «fer .», con uno spazio che nel file non c'è.
Per uno strumento che mostra la struttura è un dettaglio; incollare prima e normalizzare
dopo, come nella nostra `testoDiretto`, lo evita.

## 9. Gli esercizi di oggi

Sezione G3 di `esercizi.js`.

### Esercizio 1 · `normalizzaSpazi`

Riceve una stringa e restituisce la stessa stringa con ogni gruppo di spazi bianchi
ridotto a uno spazio, e senza spazi all'inizio e alla fine. Una riga: il paragrafo 5.

<details>
<summary>Suggerimento</summary>

```js
  return testo.replace(/\s+/g, " ").trim();
```

Se ottieni ancora spazi doppi, controlla la `g` dopo la seconda barra: senza, si
sostituisce solo il primo gruppo.
</details>

### Esercizio 2 · `tipiDeiFigli`

Riceve un elemento e restituisce un array che descrive **tutti** i suoi nodi figli, in
ordine: per un elemento il suo nome locale, per un nodo di testo `"#testo"`, per un
commento `"#commento"`.

```js
tipiDeiFigli(v2)   // → ["#testo", "app", "#testo"]
```

Un test lo prova sul `<listWit>` di `esempio.xml`: prima di rispondere, prova a prevedere
quanti `"#testo"` ci saranno (paragrafo 3).

```js
export function tipiDeiFigli(el) {
  const tipi = [];
  for (const nodo of ___) {
    if (nodo.nodeType === Node.ELEMENT_NODE) {
      tipi.push(___);
    } else if (___) {
      tipi.push("#testo");
    } else if (___) {
      tipi.push("#commento");
    }
  }
  return tipi;
}
```

<details>
<summary>Suggerimento 1</summary>

Si scorrono i `childNodes`, non i `children`: i `children` non contengono né testo né
commenti. Le costanti per i tipi sono nella tabella del paragrafo 2.
</details>

<details>
<summary>Suggerimento 2</summary>

I quattro buchi sono: `el.childNodes`, `nodo.localName`,
`nodo.nodeType === Node.TEXT_NODE`, `nodo.nodeType === Node.COMMENT_NODE`.
</details>

### Esercizio 3 · `testoDiretto`

Il testo dei soli nodi di testo figli diretti dell'elemento, incollati e normalizzati con
la tua `normalizzaSpazi`. Per il v. 2: `"e nudo tace nella sera;"`; per l'`<app>` del v. 2,
che contiene solo `<rdg>` e a capo: `""`.

<details>
<summary>Suggerimento 1</summary>

È il riquadro del paragrafo 6, messo in una funzione: una variabile con `let` che parte
da `""`, un ciclo sui `childNodes`, un `if` sul tipo, `+=`. Alla fine, invece del
`replace` e del `trim`, chiama la tua funzione dell'esercizio 1.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  let testo = "";
  for (const nodo of el.childNodes) {
    if (nodo.nodeType === Node.TEXT_NODE) {
      testo += nodo.data;
    }
  }
  return normalizzaSpazi(testo);
```
</details>

### Esercizio 4 · `testoSenzaNote`

Il testo dell'elemento senza le `<note>` TEI che contiene, normalizzato. L'elemento
originale **non** deve cambiare: un test controlla che la nota sia ancora lì dopo la
chiamata. Per il v. 11: `"ma questa sera è tutta del silenzio"`.

<details>
<summary>Suggerimento 1</summary>

Paragrafo 7: `cloneNode(true)`, poi un ciclo sulle note **della copia** (cercate con
`getElementsByTagNameNS(TEI_NS, "note")` e trasformate in array), `remove()` su ciascuna,
infine `normalizzaSpazi` del `textContent` della copia.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  const copia = el.cloneNode(true);
  for (const nota of Array.from(copia.getElementsByTagNameNS(TEI_NS, "note"))) {
    nota.remove();
  }
  return normalizzaSpazi(copia.textContent);
```

Se il test dice che la nota è sparita dall'originale, controlla di aver cercato le note
in `copia` e non in `el`.
</details>

Verifica nella pagina [Verifica degli esercizi](../../verifica.html): «Settimana 4 · Il TEI
nel browser», «giorno 3».

## 10. Verifica e diario

1. Nel v. 2, `<l n="2">e <app>...</app> nudo tace nella sera;</l>`, a chi appartiene
   « nudo tace nella sera;» nel DOM? E in lxml?
2. Perché un `<listWit>` con due `<witness>`, rientrato su più righe, ha cinque
   `childNodes`?
3. Che cosa contiene il `textContent` di un verso con un `<app>` di tre lezioni e una
   `<note>`?
4. Perché per togliere le note si lavora su una copia, e perché si fa `Array.from` prima
   di toglierle?

<details>
<summary>Risposte</summary>

1. Nel DOM è un nodo di testo **figlio del `<l>`**, fratello dell'`<app>`. In lxml è la
   coda (`.tail`) dell'`<app>`.
2. Perché gli a capo e gli spazi di rientro prima, fra e dopo i due `<witness>` sono
   testo: tre nodi di testo di soli spazi, più i due elementi.
3. Il testo di tutte e tre le lezioni, una dopo l'altra, quello della nota, e tutti gli
   spazi di rientro. Niente commenti.
4. Su una copia per non cambiare il documento, che altre funzioni useranno ancora.
   `Array.from` perché la collezione di `getElementsByTagNameNS` è viva: togliendo
   elementi mentre la si scorre, il ciclo ne salterebbe qualcuno.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 4 · G3». Sul disegno
dell'albero, aggiungi sotto il v. 2 i suoi tre figli, con i due nodi di testo: è il
disegno che userai nella settimana 6.
