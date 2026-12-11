# Settimana 4 · Giorno 1 · Dal testo all'albero: `DOMParser`

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- perché un file TEI, per JavaScript, all'inizio è solo una lunga stringa, e che cosa vuol
  dire trasformarlo in un **albero**;
- usare `DOMParser` e `parseFromString(testo, "application/xml")`, e perché non va usato
  `"text/html"`;
- distinguere il **documento** dalla sua **radice** (`documentElement`) e muoverti fra i
  figli di un elemento (`children`, `firstElementChild`, `nodeName`);
- trasformare una collezione di elementi in un array vero con `Array.from`;
- riconoscere un XML **non ben formato**: l'elemento `<parsererror>`, e perché il browser
  non ti avvisa da solo;
- scrivere `leggiXML`, la funzione con cui aprirai ogni file TEI da qui alla settimana 8.

Nelle prime tre settimane hai lavorato su dati già pronti: stringhe, array, il catalogo
come elenco di oggetti, una pagina HTML. Da oggi il materiale è quello vero, il file TEI.
Il TEI lo conosci meglio di chiunque scriva un programma per leggerlo; quello che manca
è il modo in cui il **browser** se lo rappresenta. Questa settimana costruiamo proprio
questa immagine, e alla fine (venerdì) la userai per rifare da solo, a partire dai file
TEI, il catalogo che usi dalla settimana 2.

---

## 1. Lo stesso file, visto in due modi

Apri in VS Code il file didattico del corso, `dati/esempio.xml`
([qui](../../dati/esempio.xml)). È un componimento **inventato** per il corso,
«Novembre», codificato con lo stesso modello dell'edizione degli «Scartafacci»: fasi in
`<listWit>`, apparato senza `<lem>`, mani in `<handNotes>`, cassature e aggiunte. Il
codice che funziona su questo file funziona anche sui file veri. Guardalo per un paio di
minuti: è il materiale di tutta la settimana.

Quando lo apri in un editor vedi **testo**: caratteri, parentesi angolari, rientri. Tu lo
leggi già come una struttura: sai che il `<witness>` sta dentro il `<listWit>`, che il
`<l>` sta dentro il `<lg>`, che `</lg>` chiude il `<lg>` aperto prima. Un programma, da
solo, non lo sa: per lui all'inizio il file è una sequenza di caratteri, una stringa
lunghissima. Per sapere che cosa sta dentro che cosa dovrebbe ricontare ogni volta le
parentesi.

Per questo il browser ha uno strumento che fa una cosa sola, all'inizio: **legge tutto
il testo e costruisce in memoria un albero**. Da quel momento non si lavora più sulla
stringa, ma sull'albero. Ecco l'albero di `esempio.xml`, disegnato fino alle strofe
(senza attributi e senza testo, per ora):

```text
TEI
├── teiHeader
│   ├── fileDesc
│   │   ├── titleStmt
│   │   ├── publicationStmt
│   │   └── sourceDesc
│   ├── encodingDesc
│   └── profileDesc
└── text
    ├── front
    │   └── div
    │       └── listWit
    │           ├── witness   (txt-c)
    │           ├── witness   (txt-1)
    │           ├── witness   (txt-2)
    │           └── witness   (txt-3)
    └── body
        └── div
            ├── head
            ├── lg
            ├── lg
            ├── lg
            └── ab
```

Ogni casella è un **elemento**: non un tag, ma tutto quello che va dal tag d'apertura a
quello di chiusura, contenuto compreso. Le parole per parlarne sono quelle di un albero
genealogico, e le userai di continuo:

| Parola | Significato | Nel disegno |
|---|---|---|
| **radice** | l'elemento che contiene tutti gli altri | `TEI` |
| **genitore** | l'elemento che ne contiene direttamente un altro | `listWit` è il genitore dei quattro `witness` |
| **figli** | gli elementi contenuti direttamente | i figli di `text` sono `front` e `body` |
| **fratelli** | elementi con lo stesso genitore | i tre `lg` |
| **discendenti** | figli, figli dei figli e così via | tutti i discendenti di `body` |
| **antenati** | genitore, genitore del genitore... | gli antenati di un `witness` sono `listWit`, `div`, `front`, `text`, `TEI` |

Una distinzione che conta: i figli sono solo quelli **diretti**. Un `<l>` è un
discendente del `<div>` del `body`, ma non un suo figlio: in mezzo c'è il `<lg>`.

> **Su carta.** Prendi un foglio e ricopia questo disegno, aggiungendo sotto il primo
> `lg` i suoi quattro `l`, e sotto il `head` l'`app` del titolo con i suoi tre `rdg` e la
> `note`. Ti servirà per tutta la settimana: giovedì ci aggiungeremo anche il testo.

> **Se vieni da Python.** È esattamente il disegno della
> [settimana 5, giorno 1](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-1) del corso Python,
> con le stesse parole. L'albero è lo stesso: cambia lo strumento che lo costruisce
> (`DOMParser` invece di `etree.parse`) e cambiano i nomi delle operazioni.

## 2. Il file come stringa

Prima di costruire l'albero, guarda il punto di partenza. Nei riquadri di questa
settimana il codice XML sta **dentro il codice**, in un template literal (la stringa fra
apici inversi della settimana 1), perché un riquadro non può aprire i file del tuo
computer. È un pezzo di `esempio.xml`, accorciato:

```js prova
const testo = `<TEI xmlns="http://www.tei-c.org/ns/1.0">
  <teiHeader><fileDesc><titleStmt><title>Novembre</title></titleStmt></fileDesc></teiHeader>
  <text><body><div type="poem">
    <lg n="1"><l n="1">La nebbia scende lenta sui fossati</l></lg>
  </div></body></text>
</TEI>`;
console.log(typeof testo);
console.log(testo.length);
console.log(testo.includes("<title>"));
console.log(testo.indexOf("Novembre"));
```

```text
string
263
true
83
```

Con le stringhe puoi fare solo domande da stringa: quanti caratteri, se un pezzo c'è, in
che posizione comincia. Ma nessuna di queste risponde alle domande che ti interessano:
quali sono i versi? Che cosa contiene il primo `<lg>`? Il titolo sta nel `<teiHeader>` o
nel `<body>`? Si potrebbero tentare con `split` e `indexOf`, ma basta un attributo in più,
un a capo dentro un tag o un commento per sbagliare. Serve l'albero.

## 3. `DOMParser`: dalla stringa all'albero

Lo strumento del browser si chiama `DOMParser`. *Parser* è «chi analizza»: legge il testo
contando le parentesi, una volta per tutte, e costruisce l'albero. *DOM* (*Document Object
Model*) lo conosci dalla settimana 3: è il nome dell'albero di oggetti con cui il browser
rappresenta una pagina. La buona notizia è che un file XML, una volta analizzato, diventa
lo **stesso tipo di albero** della pagina: tutto quello che hai imparato con
`querySelector`, `textContent`, `getAttribute` funziona anche sul TEI.

```js prova
const testo = `<TEI xmlns="http://www.tei-c.org/ns/1.0">
  <teiHeader><fileDesc><titleStmt><title>Novembre</title></titleStmt></fileDesc></teiHeader>
  <text><body><div type="poem">
    <lg n="1"><l n="1">La nebbia scende lenta sui fossati</l></lg>
  </div></body></text>
</TEI>`;
const parser = new DOMParser();
const doc = parser.parseFromString(testo, "application/xml");
console.log(doc);
console.log(doc.nodeName);
console.log(doc.documentElement.nodeName);
```

```text
#documento <TEI>
#document
TEI
```

Riga per riga:

- `new DOMParser()` crea un oggetto *parser*. La parola `new` l'hai già incontrata in
  `new Error(...)`, `new Map()` e `new Set()`: davanti al nome di un tipo di oggetto vuol
  dire «costruiscimene uno nuovo». Un nome che si usa con `new` si chiama
  **costruttore**, e per convenzione comincia con la maiuscola.
- `parser.parseFromString(testo, "application/xml")` fa il lavoro: riceve la stringa e il
  **tipo** di contenuto, e restituisce l'albero. Il secondo argomento è obbligatorio, e
  per i file TEI è sempre `"application/xml"` (il paragrafo 4 spiega perché).
- Il risultato non è ancora un elemento: è un **documento** (`Document`), cioè il
  contenitore di tutto l'albero. Il suo `nodeName` è `"#document"`, con il cancelletto,
  perché non corrisponde a nessun tag del file.
- `doc.documentElement` è la **radice**, l'elemento `<TEI>`. Il suo `nodeName` è il nome
  del tag, `"TEI"`.

Il riquadro stampa il documento come `#documento <TEI>`: è il modo in cui la pagina del
corso mostra un documento («un documento la cui radice è `<TEI>`»). La console di Edge
lo mostra come `#document`, con un triangolino per aprirlo e sfogliarlo.

Di solito le due righe si scrivono in una, senza dare un nome al parser:

```js
const doc = new DOMParser().parseFromString(testo, "application/xml");
```

Perché due livelli, documento e radice? Perché un file XML contiene qualcosa in più
della radice. Guarda le prime righe di `esempio.xml`: la dichiarazione
`<?xml version="1.0" encoding="UTF-8"?>` e un commento («FILE DIDATTICO...») stanno
**prima** di `<TEI>`, fuori dall'albero degli elementi. Gli specimen dell'edizione hanno
lì anche le istruzioni `<?xml-model ...?>` che collegano lo schema. Il documento tiene
tutto; la radice è l'albero vero e proprio. Quasi sempre si lavora sulla radice, ma le
ricerche (domani) si possono fare su tutti e due.

> **Se vieni da Python.** `DOMParser().parseFromString(testo, "application/xml")` è
> `etree.fromstring(testo)` di lxml; `doc` corrisponde al documento di `etree.parse` e
> `doc.documentElement` a `.getroot()`. C'è una differenza di partenza: lxml legge
> direttamente un **file** dal disco (`etree.parse("dati/capitolo.xml")`), mentre una
> pagina web non può aprire i file del tuo computer quando vuole. Il testo del file
> deve arrivare prima come stringa: lo farà `fetch` nella settimana 5, o la scelta di un
> file da parte tua nella settimana 8. Per questo **tutte** le funzioni di questa
> settimana ricevono una stringa o un documento già pronto.

## 4. Perché `"application/xml"` e non `"text/html"`

`parseFromString` conosce anche un altro tipo, `"text/html"`: è il parser delle pagine
web. Sembra lo stesso, ma è fatto per un'altra cosa: l'HTML è tollerante, corregge gli
errori da solo, non distingue maiuscole e minuscole nei nomi e conosce in anticipo i suoi
elementi. Sul TEI fa danni silenziosi:

```js prova
const testo = `<listWit><witness/>Tb0, prima stesura</listWit>`;
const comeHTML = new DOMParser().parseFromString(testo, "text/html");
const comeXML = new DOMParser().parseFromString(testo, "application/xml");
console.log(comeHTML.body.firstElementChild.nodeName);
console.log(comeXML.documentElement.nodeName);
console.log(comeHTML.body.innerHTML);
```

```text
LISTWIT
listWit
<listwit><witness>Tb0, prima stesura</witness></listwit>
```

Il parser HTML ha fatto tre cose: ha messo il frammento dentro un `<html><body>` inventato
da lui; ha perso le maiuscole di `listWit` (`nodeName` dà `LISTWIT` e il markup
`listwit`); e, soprattutto, non conosce gli elementi vuoti scritti con `/>` se non sono
quelli dell'HTML, quindi ha **aperto** un `<witness>` e ci ha messo dentro il testo che
nel tuo file sta fuori. Nessun errore, nessun avviso: un albero sbagliato. Con
`"application/xml"` il nome resta `listWit`, e `<witness/>` resta vuoto. Ricorda la
regola: **per il TEI, sempre `"application/xml"`**.

## 5. Muoversi fra i figli: `children`

Ogni elemento sa quali sono i suoi figli elemento: stanno in `children`.

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0">
  <teiHeader><fileDesc><titleStmt><title>Novembre</title></titleStmt></fileDesc></teiHeader>
  <text><front/><body/></text>
</TEI>`, "application/xml");
const radice = doc.documentElement;
console.log(radice.children.length);
console.log(radice.children[0].nodeName);
console.log(radice.children[1].nodeName);
console.log(radice.firstElementChild.nodeName, radice.lastElementChild.nodeName);
for (const figlio of radice.children) {
  console.log("figlio:", figlio.nodeName);
}
```

```text
2
teiHeader
text
teiHeader text
figlio: teiHeader
figlio: text
```

- `children.length` conta i figli; `children[0]` è il primo, come in un array.
- `firstElementChild` e `lastElementChild` danno direttamente il primo e l'ultimo figlio
  elemento (oppure `null` se non ce ne sono).
- `for...of` scorre i figli in ordine, come un array.
- I figli di `<TEI>` sono solo due. Tutto il resto (`fileDesc`, `body`...) è discendenza
  più lontana, e il ciclo non lo vede.

Per scendere, si concatenano i passi. Il primo figlio di `text` è `front`:

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0">
  <teiHeader/><text><front/><body/></text>
</TEI>`, "application/xml");
const text = doc.documentElement.children[1];
console.log(text.firstElementChild.nodeName);
console.log(text.firstElementChild.firstElementChild);
```

```text
front
null
```

`<front/>` è vuoto, quindi il suo `firstElementChild` è `null`: il «niente» della settimana
1. Tienilo a mente, perché fra poco ci cadremo sopra.

> **Attenzione.** Scendere con gli indici (`children[1]`) va bene per esplorare, ma è
> fragile: se un file ha un elemento in più nel punto sbagliato (un `<front>` che in un
> altro file manca, un `<encodingDesc>` prima del `<profileDesc>`), l'indice punta a un
> altro elemento, senza nessun errore. Stasera scriverai `percorso`, che scende **per
> nome**; domani impariamo a cercare gli elementi ovunque siano.

### `children` non è un array

`children` si scorre con `for...of` e ha `length` e gli indici, ma **non è un array**: è
una *collezione* del DOM (si chiama `HTMLCollection`, anche in un documento XML). Le
funzioni della settimana 2, `map`, `filter`, `find`, non ci sono:

```js prova errore
const doc = new DOMParser().parseFromString(`<text><front/><body/></text>`, "application/xml");
const nomi = doc.documentElement.children.map(figlio => figlio.nodeName);
console.log(nomi);
```

```text
✗ TypeError: doc.documentElement.children.map is not a function
```

«`map` non è una funzione»: la collezione non ce l'ha. La soluzione è trasformarla in un
array vero con `Array.from(...)`, oppure con lo spread della settimana 2, `[...collezione]`:

```js prova
const doc = new DOMParser().parseFromString(`<text><front/><body/></text>`, "application/xml");
const figli = Array.from(doc.documentElement.children);
console.log(figli.map(figlio => figlio.nodeName));
console.log([...doc.documentElement.children].length);
```

```text
["front", "body"]
2
```

`Array.from` lo userai continuamente: è il ponte fra il DOM e tutto quello che sai fare
con gli array.

> **Se vieni da Python.** In lxml l'elemento **è** la lista dei suoi figli: `len(radice)`,
> `radice[0]`, `for figlio in radice`. Nel DOM i figli stanno in una proprietà a parte,
> `children`. E c'è una differenza importante: nella lista di lxml compaiono anche i
> **commenti** (ricordi i sei figli del `<p>` nella
> [settimana 5, giorno 2](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-2)?), mentre
> `children` contiene **solo elementi**. Dove finiscono i commenti e il testo, nel DOM, lo
> vediamo giovedì.

**Prova tu.** Nel riquadro qui sopra aggiungi un terzo figlio a `<text>`, per esempio
`<back/>`, e rieseguilo. Poi prova `figli.length` e `figli.at(-1).nodeName`.

## 6. Il testo di un elemento, in breve

Il testo contenuto in un elemento si legge con `textContent`, come nella pagina HTML
della settimana 3:

```js prova
const doc = new DOMParser().parseFromString(`<titleStmt>
  <title>Novembre</title>
</titleStmt>`, "application/xml");
const titolo = doc.documentElement.firstElementChild;
console.log(titolo.textContent);
console.log(JSON.stringify(doc.documentElement.textContent));
```

```text
Novembre
"\n  Novembre\n"
```

Per un elemento che contiene solo testo, come `<title>`, è quello che ti aspetti. Per un
elemento che ne contiene altri, `textContent` raccoglie tutto il testo di tutti i
discendenti, **a capo e rientri compresi**: nella seconda riga `JSON.stringify` mostra gli
a capo come `\n`. Il testo nel DOM ha diverse sorprese, e ci dedichiamo tutto giovedì.

## 7. Quando il file è rotto: `<parsererror>`

Un file XML è **ben formato** quando rispetta le regole di base della sintassi: ogni tag
aperto è chiuso, nell'ordine giusto, gli attributi sono fra virgolette, c'è una sola
radice. Un file non ben formato non è XML, e non se ne può costruire l'albero.

Nella cartella dei dati c'è `esempio-rotto.xml`: è `esempio.xml` con un solo errore
voluto, annunciato da un commento in cima. Al v. 4 la chiusura `</l>` è diventata
`</lg>`. Proviamo un pezzo con lo stesso errore:

```js prova
const rotto = `<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><body><lg n="1">
  <l n="4">come un pensiero che non trova voce.</lg>
</body></text></TEI>`;
const doc = new DOMParser().parseFromString(rotto, "application/xml");
console.log("arrivato fin qui");
const errori = doc.getElementsByTagName("parsererror");
console.log(errori.length > 0);
```

```text
arrivato fin qui
true
```

Guarda la prima riga dell'uscita: **nessun errore**. `parseFromString` non si ferma e non
lancia niente: restituisce comunque un documento, e dentro ci mette un elemento speciale,
`<parsererror>`, con la descrizione del problema. È una scelta che viene dalla storia dei
browser: un file XML rotto aperto in una finestra deve mostrare *qualcosa* (una pagina
d'errore), non far fallire il programma. Per te vuol dire una cosa sola: **il controllo
lo devi fare tu**, ogni volta.

Il modo di farlo è cercare l'elemento `<parsererror>` con `getElementsByTagName`, che
cerca gli elementi con un certo nome in tutto il documento, a qualsiasi profondità (domani
lo vediamo bene; restituisce anche lui una collezione, con `length`). Se ce n'è almeno
uno, il file non è ben formato. È il controllo che scriverai stasera in `haErrori`.

Come è fatto il documento d'errore cambia da un browser all'altro, ed è proprio per
questo che si controlla soltanto se `<parsererror>` c'è:

- in **Edge** (e in Chrome) la radice resta `<TEI>`, l'albero contiene la parte del file
  letta **prima** dell'errore, e `<parsererror>` è aggiunto come primo figlio della
  radice. Il suo `textContent`, in inglese, dice dove: «This page contains the following
  errors: error on line 2 at column 52: Unexpected closing tag:
  `{http://www.tei-c.org/ns/1.0}lg != {http://www.tei-c.org/ns/1.0}l`», cioè «questa pagina
  contiene i seguenti errori: alla riga 2, colonna 52, tag di chiusura inatteso: `lg`
  invece di `l`» (i nomi sono scritti con il loro namespace fra graffe: domani capirai
  perché). Il testo esatto cambia con la versione del browser;
- in **Firefox**, e nel programma che esegue i test nel terminale (lo vedrai nella
  settimana 8), la radice stessa diventa `<parsererror>` e del file non resta niente.

Il primo comportamento è il più insidioso: in Edge un file rotto a metà sembra un file
**corto**. Il tuo programma trova il titolo, trova i primi versi, e semplicemente non
trova il resto. Ecco perché il controllo va fatto subito, prima di qualsiasi altra cosa.

> **Se vieni da Python.** lxml su un file rotto **lancia** un'eccezione,
> `XMLSyntaxError: Opening and ending tag mismatch...`, e il programma si ferma
> ([settimana 5, giorno 1](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-1), paragrafo 3).
> `DOMParser` no: restituisce un documento con dentro l'errore. La funzione `leggiXML` di
> stasera serve proprio a ottenere in JavaScript il comportamento di lxml: se il file è
> rotto, si lancia un errore.

### L'errore che vedrai più spesso

Che cosa succede se non controlli, e vai avanti su un albero che non è quello che
pensi? Prima o poi chiedi un elemento che non c'è, ottieni `null`, e chiedi qualcosa a
`null`:

```js prova errore
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"/>`, "application/xml");
const header = doc.documentElement.firstElementChild;
console.log(header.nodeName);
```

```text
✗ TypeError: Cannot read properties of null (reading 'nodeName')
```

«Non posso leggere le proprietà di `null` (cercavo `nodeName`)». Il `<TEI>` è vuoto, il suo
`firstElementChild` è `null`, e `null` non ha un `nodeName`. È l'errore più comune di
tutto il lavoro con il DOM, e il messaggio è utile se lo leggi da destra: fra parentesi
c'è la proprietà che hai chiesto (`nodeName`); il valore a cui l'hai chiesta, quello
**prima** del punto, era `null`. Quindi la domanda da farsi è: «perché l'elemento prima di
`.nodeName` non c'era?». Le risposte tipiche sono tre: il file era rotto, il percorso era
sbagliato, oppure (domani) il namespace.

## 8. Una funzione per aprire i file: `leggiXML`

Mettiamo insieme le due cose: costruire il documento e controllare che non ci siano
errori. Stasera scriverai due funzioni:

- `haErrori(doc)`, che dice se in un documento c'è un `<parsererror>`;
- `leggiXML(testo)`, che costruisce il documento e, se `haErrori` dice di sì, **lancia**
  un errore con `throw new Error("XML non ben formato")`, come hai imparato nella settimana
  1. Altrimenti restituisce il documento.

Perché lanciare un errore, invece di restituire `null` o mostrare un avviso? Perché un
file rotto non è un caso da gestire in silenzio: il programma non deve andare avanti
come se niente fosse. Un errore lanciato si vede nella console di Edge, in rosso, con il
messaggio che hai scelto tu. Nella settimana 5 imparerai a **raccoglierlo** (con
`try`/`catch`) per mostrare nella pagina un messaggio gentile, per esempio «AuIn3 non è
ben formato», continuando con gli altri file.

## 9. Nel tuo codice

Nel repository castello-anima-TEI-IA, lo strumento
[3-visualizzatore-indice.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L136-L138)
apre un `teiText.xml` scelto dal tuo computer e ne mostra l'indice d'impatto. Le righe
136–138 sono l'inizio della funzione che analizza il file:

```js
function parse(text){
  const doc=new DOMParser().parseFromString(text,"application/xml");
  if(doc.querySelector("parsererror")){alert("XML non valido o non ben formato.");return;}
```

Adesso puoi leggerle:

- Riga 136: una funzione `parse` che riceve il testo del file (`text`), cioè la stringa.
  Da dove arriva la stringa lo vedrai nella settimana 8 (riga 267 dello stesso file: un
  `FileReader` legge il file scelto con il pulsante «Apri»).
- Riga 137: esattamente la riga del paragrafo 3: `new DOMParser()`, `parseFromString`,
  `"application/xml"`. Corretto: con `"text/html"` i nomi come `standOff` e `fs`
  perderebbero le maiuscole.
- Riga 138: il controllo del paragrafo 7, scritto con `querySelector("parsererror")`
  invece di `getElementsByTagName`: funziona allo stesso modo (`querySelector` restituisce
  il primo elemento trovato, oppure `null`, e `null` in un `if` vale come falso). Se c'è
  un errore, la funzione mostra un avviso con `alert` e si ferma con `return`.

È scritto bene: il controllo c'è, ed è fatto subito. L'unica differenza rispetto alla
nostra `leggiXML` è il modo di segnalare il problema: `alert` apre una finestrella e poi
la funzione finisce senza restituire niente. Per uno strumento con un solo file va
benissimo; quando i file saranno sette (settimana 5), un errore lanciato è più comodo,
perché chi chiama la funzione può decidere che cosa fare. Nota anche che il messaggio
dice «non valido o non ben formato»: sono due cose diverse. **Ben formato** vuol dire
sintassi XML corretta, e lo controlla il parser; **valido** vuol dire conforme a uno
schema (il `bertolucci.rng` dell'edizione), e il browser non lo controlla affatto. Un file
che passa `leggiXML` può essere benissimo non valido.

## 10. Gli esercizi di oggi

Apri `moduli/04-tei-nel-browser/esercizi.js` in VS Code. In cima trovi due
costanti già pronte, `TEI_NS` e `XML_NS` (le usiamo da domani), poi la sezione G1 con
quattro funzioni. Ogni funzione ha sopra il suo commento con la consegna e gli esempi.
Il tuo compito è sostituire la riga `throw new Error("tocca a te");` con il codice giusto.

### Esercizio 1 · `haErrori`

Riceve un documento già costruito e restituisce `true` se contiene almeno un elemento
`<parsererror>`, altrimenti `false`. Una riga, rileggendo il paragrafo 7.

<details>
<summary>Suggerimento 1</summary>

`doc.getElementsByTagName("parsererror")` dà una collezione; conta i suoi elementi con
`length` e confronta con 0. Un confronto produce già `true` o `false`: non serve un `if`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  return doc.getElementsByTagName("parsererror").length > 0;
```
</details>

### Esercizio 2 · `leggiXML`

Riceve una stringa e restituisce il documento; se non è ben formato lancia un errore con
il messaggio `"XML non ben formato"`. Usa la tua `haErrori`.

```js
export function leggiXML(testo) {
  const doc = new DOMParser().parseFromString(___, ___);
  if (___) {
    throw new Error("XML non ben formato");
  }
  return ___;
}
```

<details>
<summary>Suggerimento 1</summary>

Il primo buco è la stringa ricevuta, il secondo il tipo di contenuto del paragrafo 4.
La condizione dell'`if` è una chiamata alla tua funzione dell'esercizio 1.
</details>

<details>
<summary>Suggerimento 2</summary>

I quattro buchi sono: `testo`, `"application/xml"`, `haErrori(doc)`, `doc`.
</details>

### Esercizio 3 · `nomiDeiFigli`

Riceve un elemento e restituisce l'array dei `nodeName` dei suoi figli elemento, in
ordine. Per la radice di `esempio.xml`: `["teiHeader", "text"]`; per un `<l>` che contiene
solo testo: `[]`.

<details>
<summary>Suggerimento 1</summary>

Due strade, tutte e due giuste: un array vuoto, un `for...of` su `el.children` e `push`;
oppure `Array.from(el.children)` e `map` (paragrafo 5).
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  return Array.from(el.children).map(figlio => figlio.nodeName);
```
</details>

### Esercizio 4 · `percorso`

Riceve un punto di partenza (il documento o un elemento) e un array di nomi, e scende un
passo per nome, prendendo ogni volta il **primo figlio** con quel `nodeName`. Restituisce
l'elemento d'arrivo, oppure `null` se a un certo passo il figlio non c'è. Con un array
vuoto restituisce la partenza stessa.

```js
percorso(doc, ["TEI", "teiHeader", "fileDesc", "titleStmt", "title"])   // → <title>Novembre</title>
percorso(doc, ["TEI", "teiHeader", "listWit"])                          // → null
```

Un dettaglio che ti serve: anche il **documento** ha `children`, e il suo unico figlio è la
radice. Per questo il primo nome del percorso, partendo da `doc`, è `"TEI"`.

Uno scheletro:

```js
export function percorso(partenza, nomi) {
  let corrente = partenza;
  for (const nome of nomi) {
    const trovato = Array.from(corrente.children).find(___);
    if (trovato === undefined) {
      return ___;
    }
    corrente = ___;
  }
  return corrente;
}
```

<details>
<summary>Suggerimento 1</summary>

`find` (settimana 2) restituisce il primo elemento dell'array per cui la funzione dà
`true`, oppure `undefined` se non ce n'è nessuno. La funzione da dargli confronta il
`nodeName` del figlio con `nome`.
</details>

<details>
<summary>Suggerimento 2</summary>

I tre buchi sono: `figlio => figlio.nodeName === nome`, `null`, `trovato`. Nota che
`corrente` è dichiarata con `let`, perché cambia a ogni giro: è il punto in cui sei
arrivato.
</details>

### Come verificare

Accendi il server dalla cartella del corso (`corso-js-filologia`):

```bash
python3 strumenti/server.py
```

(su Windows `python` o `py` invece di `python3`). Nella pagina
[Verifica degli esercizi](../../verifica.html) scegli «Settimana 4 · Il TEI nel browser»,
«giorno 1», e premi **Verifica**. Dopo ogni modifica: salva `esercizi.js` (Ctrl+S, su Mac
Cmd+S), torna nel browser, premi di nuovo **Verifica**.

Alcuni test usano i file veri della cartella `dati/`: `esempio.xml` ed `esempio-rotto.xml`.
Se un test dice «il tuo codice ha lanciato un errore» con un `TypeError` su `null`,
rileggi la fine del paragrafo 7.

## 11. Verifica e diario

1. Qual è la differenza fra `doc` e `doc.documentElement`?
2. Che cosa restituisce `parseFromString` se il testo non è ben formato? E lxml, nella
   stessa situazione?
3. Perché `el.children.map(...)` dà un errore, e come si rimedia?
4. Perché non usare `"text/html"` per un file TEI? Fai un esempio di danno.

<details>
<summary>Risposte</summary>

1. `doc` è il documento, il contenitore di tutto (anche di quello che sta fuori dalla
   radice, come il commento iniziale di `esempio.xml`); il suo `nodeName` è `#document`.
   `doc.documentElement` è la radice, l'elemento `<TEI>`.
2. Un documento comunque, con dentro un elemento `<parsererror>`: nessun errore viene
   lanciato, il controllo lo fai tu. lxml invece lancia `XMLSyntaxError` e si ferma.
3. Perché `children` è una collezione del DOM, non un array, e non ha `map`. Si
   trasforma in array con `Array.from(el.children)` (o `[...el.children]`).
4. Il parser HTML cambia i nomi in minuscolo (`listWit` diventa `listwit`) e non capisce
   gli elementi vuoti scritti `<witness/>`: li apre e ci mette dentro il testo che segue.
   L'albero è sbagliato, senza nessun avviso.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 4 · G1». Conserva il
disegno dell'albero: domani ci aggiungiamo i namespace, giovedì il testo.
