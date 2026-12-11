# Settimana 4 · Giorno 2 · Namespace, ricerche e attributi

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- che cos'è il namespace del TEI per il browser, e leggerlo con `namespaceURI`;
- la differenza fra `localName`, `nodeName` e `tagName`, e perché conviene `localName`;
- cercare elementi in tutto l'albero con `getElementsByTagNameNS`, e con `querySelector`
  e `querySelectorAll` sapendo dove possono sbagliare;
- leggere gli attributi (`getAttribute`, `hasAttribute`, `attributes`) e perché i loro
  valori sono sempre stringhe;
- leggere `xml:id` nel modo sicuro, e perché qui `getAttribute("xml:id")` funziona mentre
  in lxml no;
- trasformare un puntatore come `"#txt-1 #txt-2"` nell'elenco degli identificatori.

Ieri hai costruito l'albero e ti sei mosso un passo alla volta, di figlio in figlio. Oggi
impariamo a **cercare**: «dammi tutti i `<witness>`», «dammi l'`<idno>` della
segnatura», ovunque stiano. Prima però bisogna capire una cosa che in un file TEI c'è
sempre, e che è la causa di metà degli errori nei programmi che lo leggono: il namespace.

---

## 1. Il namespace, visto dal browser

Guarda la radice di qualsiasi file dell'edizione:

```xml
<TEI xmlns="http://www.tei-c.org/ns/1.0" xml:id="AuIn2" xml:lang="it">
```

`xmlns="..."` dichiara il **namespace predefinito**: da quel punto in giù, ogni elemento
senza prefisso appartiene al namespace `http://www.tei-c.org/ns/1.0`. Il `<l>` del tuo
file, quindi, non è un `l` qualunque: è il `l` **del TEI**.

A che cosa serve? Pensa ai nomi degli elementi come a nomi propri: «Luciano» da solo è
ambiguo, con il cognome non lo è più. Il namespace è il cognome degli elementi. Esistono
molti vocabolari XML, e alcuni nomi si ripetono: c'è un `<title>` in TEI e uno in HTML e
in SVG (lo userai nella settimana 7), un `<l>` in TEI e magari uno in un formato inventato
da qualcun altro. Il namespace li distingue. L'indirizzo sembra un sito, ma **nessuno lo
visita**: è solo un nome lungo e unico, scelto dal TEI Consortium.

Nel DOM ogni elemento porta il suo namespace nella proprietà `namespaceURI`:

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0">
  <text><body><lg n="1"><l n="1">La nebbia scende lenta sui fossati</l></lg></body></text>
</TEI>`, "application/xml");
const radice = doc.documentElement;
console.log(radice.namespaceURI);
const l = radice.firstElementChild.firstElementChild.firstElementChild.firstElementChild;
console.log(l.nodeName, l.namespaceURI);
const senza = new DOMParser().parseFromString(`<lg><l n="1">a</l></lg>`, "application/xml");
console.log(senza.documentElement.namespaceURI);
```

```text
http://www.tei-c.org/ns/1.0
l http://www.tei-c.org/ns/1.0
null
```

Il `<l>` non ha nessun `xmlns` suo, eppure il suo namespace è quello del TEI: lo eredita
dalla radice. Un file senza dichiarazione, come il terzo, ha elementi con namespace
`null`. Ricorda la costante: è già in cima al tuo `esercizi.js`, con il nome `TEI_NS`.

```js
export const TEI_NS = "http://www.tei-c.org/ns/1.0";
```

> **Se vieni da Python.** lxml scrive namespace e nome **attaccati**, nella notazione di
> Clark: `{http://www.tei-c.org/ns/1.0}l`. Il DOM li tiene **separati**, in due
> proprietà: `namespaceURI` (`"http://www.tei-c.org/ns/1.0"`) e `localName` (`"l"`). Per
> questo in JavaScript non ti servono le funzioni `q` e `ln` della
> [settimana 5, giorno 1](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-1): il nome locale è
> già lì, e quando serve il namespace lo si passa a parte.

## 2. I nomi di un elemento: `localName`, `nodeName`, `tagName`

Un elemento ha tre proprietà che sembrano dire la stessa cosa. Con un file normale
dell'edizione, infatti, la dicono:

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><listWit/></TEI>`, "application/xml");
const lw = doc.documentElement.firstElementChild;
console.log(lw.localName, lw.nodeName, lw.tagName, lw.prefix);
```

```text
listWit listWit listWit null
```

La differenza compare quando il file usa un **prefisso**. Il namespace TEI si può anche
dichiarare così, `xmlns:tei="..."`, e allora i tag si scrivono `<tei:l>`. Capita con file
prodotti da altri programmi o da trasformazioni XSLT:

```js prova
const doc = new DOMParser().parseFromString(`<tei:TEI xmlns:tei="http://www.tei-c.org/ns/1.0">
  <tei:l n="1">uno</tei:l>
</tei:TEI>`, "application/xml");
const l = doc.documentElement.firstElementChild;
console.log(l.localName);
console.log(l.nodeName, l.tagName);
console.log(l.prefix, l.namespaceURI);
```

```text
l
tei:l tei:l
tei http://www.tei-c.org/ns/1.0
```

- `localName` è il **nome locale**, senza prefisso: `l`. È sempre lo stesso, comunque sia
  scritto il file.
- `nodeName` e `tagName` sono il nome **così come è scritto** nel tag, prefisso compreso:
  `tei:l`. (In un documento HTML `tagName` è in maiuscolo, `DIV`; in un documento XML
  rispetta le maiuscole del file.)
- `prefix` è il prefisso (`tei`, oppure `null`); `namespaceURI` è lo stesso di prima. Il
  prefisso è solo un'abbreviazione valida dentro quel file: quello che conta è
  l'indirizzo a cui rimanda.

La regola che ne viene: **per sapere che elemento è, usa `localName`** (e, se vuoi essere
sicuro che sia TEI, `namespaceURI`). Ieri abbiamo usato `nodeName` perché non sapevi
ancora dei prefissi; da oggi, nel codice nuovo, `localName`.

## 3. Cercare in tutto l'albero: `getElementsByTagName` e `getElementsByTagNameNS`

Ieri sei sceso di figlio in figlio. Il modo normale di lavorare, però, è **cercare**: «tutti
gli elementi con questo nome, a qualsiasi profondità, nell'ordine del file». Lo strumento
di base l'hai già incontrato per `<parsererror>`:

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><text>
  <front><div><listWit>
    <witness xml:id="txt-c">Tc, testo critico</witness>
    <witness xml:id="txt-1">Tb0, prima stesura</witness>
  </listWit></div></front>
  <body><div><lg n="1"><l n="1">La nebbia</l><l n="2">e il pioppo</l></lg></div></body>
</text></TEI>`, "application/xml");
const testimoni = doc.getElementsByTagName("witness");
console.log(testimoni.length);
console.log(testimoni[1].textContent);
const body = doc.getElementsByTagName("body")[0];
console.log(body.getElementsByTagName("l").length);
console.log(body.getElementsByTagName("witness").length);
```

```text
2
Tb0, prima stesura
2
0
```

`getElementsByTagName(nome)` restituisce una collezione con tutti i discendenti che hanno
quel nome. Si può chiamare sul documento (cerca dappertutto) o su un elemento (cerca solo
**dentro** di lui): l'ultima riga dà 0 perché nel `<body>` non ci sono testimoni. Con
`"*"` al posto del nome restituisce **tutti** gli elementi.

Ma c'è un problema. `getElementsByTagName` confronta il nome **così come è scritto**, cioè
il `nodeName`. Sul file con il prefisso non trova niente:

```js prova
const doc = new DOMParser().parseFromString(`<tei:TEI xmlns:tei="http://www.tei-c.org/ns/1.0">
  <tei:l n="1">uno</tei:l><tei:l n="2">due</tei:l>
</tei:TEI>`, "application/xml");
console.log(doc.getElementsByTagName("l").length);
console.log(doc.getElementsByTagName("tei:l").length);
console.log(doc.getElementsByTagNameNS("http://www.tei-c.org/ns/1.0", "l").length);
```

```text
0
2
2
```

Zero, senza errori: un programma che conta i versi direbbe che il file non ne ha. La
versione giusta è la terza, `getElementsByTagNameNS(namespace, nomeLocale)`: *NS* sta per
*namespace*. Riceve il namespace e il nome locale, e trova esattamente gli elementi TEI
con quel nome, comunque sia scritto il file. E ha un altro pregio: **non** trova gli
elementi di altri vocabolari che per caso hanno lo stesso nome.

```js prova
const TEI_NS = "http://www.tei-c.org/ns/1.0";
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0" xmlns:x="urn:altro">
  <l n="1">uno</l><x:l>intruso</x:l><l n="2">due</l>
</TEI>`, "application/xml");
const versi = doc.getElementsByTagNameNS(TEI_NS, "l");
console.log(versi);
console.log(Array.from(versi).map(l => l.getAttribute("n")));
console.log(doc.getElementsByTagNameNS(TEI_NS, "*").length);
```

```text
NodeList(2) [<l n="1">uno</l>, <l n="2">due</l>]
["1", "2"]
3
```

Il `<x:l>` ha nome locale `l`, ma namespace `urn:altro`: non è un verso TEI, e non viene
trovato. Con `"*"` si chiedono tutti gli elementi TEI (qui la radice e i due versi).
Come `children`, anche questa collezione non è un array: per `map` e `filter` serve
`Array.from`. (La pagina del corso la stampa come `NodeList(2) [...]`; la console di Edge
come `HTMLCollection(2)`: per te sono la stessa cosa, una collezione.)

> **Se vieni da Python.** `getElementsByTagNameNS(TEI_NS, "l")` è `radice.iter(q("l"))`
> di lxml: tutti i discendenti con quel nome completo, nell'ordine del file. E l'errore
> di `getElementsByTagName("l")` sul file con prefisso è lo stesso di `iter("l")` senza
> namespace: nessun errore, nessun risultato
> ([settimana 5, giorno 1](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-1), paragrafi 6 e 9).

## 4. `querySelector` e `querySelectorAll` sui file TEI

Nella settimana 3 hai cercato nella pagina con `querySelector` e i selettori CSS. Sul
documento TEI funzionano anche loro, e sono comodissimi:

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><text>
  <front><div><listWit>
    <witness xml:id="txt-c">Tc, testo critico</witness>
    <witness xml:id="txt-1">Tb0, prima stesura</witness>
  </listWit></div></front>
  <body><div><lg n="1">
    <l n="1">La nebbia scende</l>
    <l n="2">e <app><rdg wit="#txt-c">il pioppo</rdg><rdg wit="#txt-1" varSeq="1">l'albero</rdg></app> nudo</l>
  </lg></div></body>
</text></TEI>`, "application/xml");
console.log(doc.querySelector("l").textContent);
console.log(doc.querySelectorAll("listWit witness").length);
console.log(doc.querySelector('l[n="2"]').textContent);
console.log(doc.querySelectorAll("rdg[varSeq]").length);
console.log(doc.querySelector('rdg[wit="#txt-1"]').textContent);
```

```text
La nebbia scende
2
e il pioppol'albero nudo
1
l'albero
```

Ripassiamo i selettori, con qualche novità:

- `"l"`: un elemento per nome. `querySelector` restituisce il **primo** trovato (o `null`),
  `querySelectorAll` **tutti** (una collezione, che si scorre con `for...of` e ha `forEach`;
  per `map` serve di nuovo `Array.from`).
- `"listWit witness"`: con uno spazio in mezzo, un `witness` che sta **dentro** un
  `listWit`, a qualsiasi profondità.
- `'l[n="2"]'`: fra quadre, una condizione su un attributo. `l[n="2"]` è «un `<l>` il cui
  `@n` vale `"2"`»; `rdg[varSeq]`, senza valore, è «un `<rdg>` che **ha** l'attributo
  `varSeq`». Nota le virgolette: il selettore è una stringa fra apici semplici, il valore
  dentro fra virgolette doppie.
- Il `textContent` del v. 2 incolla le due lezioni, «il pioppol'albero»: è normale, giovedì
  vediamo perché e come rimediare.

E un selettore nuovo, molto utile per i figli diretti: `>`.

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><msIdentifier>
  <settlement>Parma</settlement>
  <idno>Busta II, fascicolo 4,2</idno>
  <altIdentifier><idno>AuIn2</idno></altIdentifier>
</msIdentifier></TEI>`, "application/xml");
console.log(doc.querySelectorAll("msIdentifier idno").length);
console.log(doc.querySelectorAll("msIdentifier > idno").length);
console.log(doc.querySelector("msIdentifier > idno").textContent);
```

```text
2
1
Busta II, fascicolo 4,2
```

È la struttura vera della segnatura di AuIn2: dentro `<msIdentifier>` ci sono due `<idno>`,
la segnatura d'archivio (figlio diretto) e la sigla `AuIn2` (dentro `<altIdentifier>`).
`msIdentifier idno` li prende tutti e due; `msIdentifier > idno`, con il `>`, solo i figli
**diretti**: la segnatura. Venerdì ti servirà, e per una ragione in più: in AuIn5 il primo
`<idno>` del file non sta nemmeno nella descrizione del manoscritto, ma in una nota. Un
`querySelector("idno")` prenderebbe quello.

### Dove `querySelector` può sbagliare

I selettori CSS sono nati per l'HTML, e con i namespace hanno due limiti che devi
conoscere:

1. **Le maiuscole contano.** In un documento XML `querySelector("listwit")` non trova
   `<listWit>`: i nomi vanno scritti esattamente come nel file. Attenzione ai nomi TEI con
   la maiuscola in mezzo: `listWit`, `handNote`, `msDesc`, `titleStmt`, `varSeq`.
2. **Il namespace non viene controllato, e il prefisso non viene capito sempre.** In Edge
   `querySelectorAll("l")` trova i `<l>` di **qualsiasi** namespace (anche l'intruso
   `<x:l>` del paragrafo 3) e anche i `<tei:l>` con prefisso; altri ambienti, come il
   programma che esegue i test nel terminale, i `<tei:l>` invece **non** li trovano. Due
   risposte diverse alla stessa domanda: non ci si può contare.

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><listWit><witness/></listWit></TEI>`, "application/xml");
console.log(doc.querySelectorAll("listwit").length);
console.log(doc.querySelectorAll("listWit").length);
```

```text
0
1
```

Quindi, una regola pratica. Sui file dell'edizione, che usano tutti il namespace
predefinito senza prefisso e non mescolano altri vocabolari, `querySelector` e
`querySelectorAll` sono comodi e affidabili: usali per le ricerche con struttura (`>`,
attributi). Quando scrivi una funzione che deve funzionare su **qualsiasi** file TEI, e
contare giusto, usa `getElementsByTagNameNS(TEI_NS, ...)`. È quello che faranno gli
esercizi di stasera.

## 5. Gli attributi

Gli attributi si leggono con `getAttribute(nome)`, come nella pagina HTML:

```js prova
const doc = new DOMParser().parseFromString(`<rdg xmlns="http://www.tei-c.org/ns/1.0" wit="#txt-1 #txt-2" varSeq="1">Nebbia</rdg>`, "application/xml");
const rdg = doc.documentElement;
console.log(rdg.getAttribute("wit"));
console.log(rdg.getAttribute("varSeq"));
console.log(typeof rdg.getAttribute("varSeq"));
console.log(rdg.getAttribute("hand"));
console.log(rdg.hasAttribute("varSeq"), rdg.hasAttribute("hand"));
console.log(Number(rdg.getAttribute("varSeq")) + 1);
```

```text
#txt-1 #txt-2
1
string
null
true false
2
```

- Se l'attributo c'è, `getAttribute` restituisce il suo valore, **sempre come stringa**:
  `varSeq="1"` dà `"1"`, non il numero 1. Per fare conti serve `Number(...)` (settimana 1).
  È importante quando ordinerai le fasi per `varSeq` (settimana 6): come stringhe, `"10"`
  viene prima di `"2"`.
- Se l'attributo non c'è, restituisce `null`, senza errori. Attenzione a quello che fai
  dopo: `rdg.getAttribute("hand").slice(1)` su un `<rdg>` senza `@hand` dà il `TypeError`
  su `null` di ieri. Con `?.` e `??` della settimana 2 si scrive in sicurezza:
  `rdg.getAttribute("hand") ?? ""`.
- `hasAttribute(nome)` risponde solo sì o no.

`setAttribute(nome, valore)`, che conosci dalla settimana 3, funziona anche qui, ma
cambia **solo l'albero in memoria**: il file sul disco resta com'era. Il browser non
può scrivere sui tuoi file: in questo corso leggiamo, non modifichiamo.

Tutti gli attributi insieme stanno in `attributes`, un'altra collezione. Ogni elemento
della collezione è un oggetto attributo, con `name` e `value`:

```js prova
const doc = new DOMParser().parseFromString(`<handNote xmlns="http://www.tei-c.org/ns/1.0" xml:id="pen2" medium="matita" scribe="autore">revisione</handNote>`, "application/xml");
for (const attr of doc.documentElement.attributes) {
  console.log(attr.name, "=", attr.value);
}
console.log(doc.documentElement.attributes.length);
```

```text
xmlns = http://www.tei-c.org/ns/1.0
xml:id = pen2
medium = matita
scribe = autore
4
```

Due cose da notare. La prima: anche la **dichiarazione del namespace**, `xmlns="..."`,
per il DOM è un attributo, e compare nella collezione dell'elemento che la scrive (di
solito solo la radice `<TEI>`; qui il `<handNote>` è la radice del pezzo). Gli altri
elementi il namespace lo ereditano, ma non hanno l'attributo `xmlns`. La seconda: il nome
del secondo attributo è `xml:id`, con il prefisso, come è scritto. Un attributo ha anche
`localName` (`id`), `prefix` (`xml`) e `namespaceURI`, proprio come un elemento. Stasera
trasformerai questa collezione in un oggetto `{ "xml:id": "pen2", medium: "matita", ...
}`.

> **Se vieni da Python.** `getAttribute` è `el.get` di lxml; la differenza è che il valore
> mancante è `null` invece di `None`, e che non esiste il secondo argomento di riserva
> (`el.get("n", "nessuno")`): lo si scrive con `??`, `el.getAttribute("n") ?? "nessuno"`.
> `attributes` corrisponde a `el.attrib`, con una differenza: in lxml le dichiarazioni
> `xmlns` non stanno in `attrib` (stanno in `el.nsmap`), nel DOM sì.

## 6. `xml:id`: qui va meglio che in Python

Il prefisso `xml:` non si dichiara mai: è riservato dallo standard XML ed è legato per
sempre al namespace `http://www.w3.org/XML/1998/namespace`. Per questo `xml:id` e
`xml:lang` funzionano in ogni file senza nessun `xmlns`. Anche questa costante è già in
`esercizi.js`, con il nome `XML_NS`.

Ci sono due modi di leggere `xml:id`, e funzionano tutti e due:

```js prova
const XML_NS = "http://www.w3.org/XML/1998/namespace";
const doc = new DOMParser().parseFromString(`<witness xmlns="http://www.tei-c.org/ns/1.0" xml:id="txt-1">Tb0, prima stesura</witness>`, "application/xml");
const w = doc.documentElement;
console.log(w.getAttribute("xml:id"));
console.log(w.getAttributeNS(XML_NS, "id"));
console.log(w.getAttribute("id"));
console.log(JSON.stringify(w.id));
console.log(doc.getElementById("txt-1"));
```

```text
txt-1
txt-1
null
""
null
```

- `getAttribute("xml:id")` funziona: `getAttribute` confronta il nome **così come è
  scritto** nel file, e `xml:id` si scrive sempre così, perché il prefisso `xml` non può
  cambiare.
- `getAttributeNS(XML_NS, "id")` è la forma precisa, sullo stesso modello di
  `getElementsByTagNameNS`: namespace e nome locale. È quella che usiamo nelle soluzioni.
- `getAttribute("id")` dà `null`: `id` senza prefisso è un altro attributo, che nei tuoi
  file non c'è.
- `w.id` (la proprietà che nella pagina HTML della settimana 3 dava l'`id` di un
  elemento) e `doc.getElementById("txt-1")` **non** vedono `xml:id`: la prima dà la stringa
  vuota, il secondo `null`. Giovedì scriveremo una funzione che cerca un elemento per
  `xml:id`.

> **Se vieni da Python.** Questo è uno dei punti in cui il DOM è più comodo di lxml. In
> lxml `el.get("xml:id")` restituisce `None` anche se l'attributo c'è, ed è l'errore
> silenzioso più insidioso della
> [settimana 5, giorno 1](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-1) (paragrafo 7):
> bisogna scrivere `el.get("{http://www.w3.org/XML/1998/namespace}id")`. Nel DOM
> `getAttribute("xml:id")` restituisce il valore. Restano però due trappole sorelle:
> `el.id` e `getElementById`, che sembrano fatti apposta e non funzionano.

> **Avvertenza.** In un selettore CSS l'attributo `xml:id` non si può usare in modo
> affidabile: `querySelector('[xml\\:id="txt-1"]')` trova l'elemento in alcuni ambienti e
> non in altri (in Edge no). Per cercare per `xml:id`, niente selettori: si legge
> l'attributo.

## 7. I puntatori: da `"#txt-1 #txt-2"` all'elenco

Molti attributi del modello dell'edizione sono **puntatori**: il valore rimanda, con un
`#`, all'`xml:id` di un altro elemento dello stesso file. `@wit="#txt-1"` rimanda al
`<witness xml:id="txt-1">` del `<listWit>`; `@hand="#pen2"` al `<handNote xml:id="pen2">`
dell'header; `@resp="#LL"` al curatore. E alcuni ammettono **più** puntatori, separati da
spazi: nel modello dell'edizione le lezioni identiche si accorpano in un solo `<rdg>`,
`wit="#txt-1 #txt-2"`.

Per lavorarci, il valore va separato in pezzi e ripulito del `#`. Con gli strumenti della
settimana 1 e 2:

```js prova
const wit = "#txt-1 #txt-2 #txt-3";
const pezzi = wit.split(" ");
console.log(pezzi);
console.log(pezzi.map(p => p.slice(1)));
```

```text
["#txt-1", "#txt-2", "#txt-3"]
["txt-1", "txt-2", "txt-3"]
```

`split(" ")` taglia agli spazi; `slice(1)` toglie il primo carattere, il `#`. Ma un valore
scritto a mano può avere spazi in più, e allora `split` produce dei pezzi vuoti:

```js prova
const wit = " #txt-1  #txt-3";
console.log(wit.split(" "));
console.log(wit.split(" ").filter(p => p.startsWith("#")).map(p => p.slice(1)));
```

```text
["", "#txt-1", "", "#txt-3"]
["txt-1", "txt-3"]
```

Con `filter` si tengono solo i pezzi che cominciano con `#`: spariscono i pezzi vuoti, e
anche gli eventuali pezzi senza `#` (un `wit="txt-1"` scritto per errore, oppure un
riferimento a un altro file), che non sono puntatori interni al documento. È quello che
farà la funzione `puntatori` di stasera.

(Gli a capo dentro il valore di un attributo non sono un problema: il parser XML,
leggendo il file, trasforma a capo e tabulazioni negli attributi in spazi semplici.)

> **Se vieni da Python.** È lo stesso procedimento della
> [settimana 5, giorno 5](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-5), paragrafo 1:
> separare agli spazi, tenere i pezzi con `#`, togliere il `#`. In Python
> `" #txt-1  #txt-3".split()` senza argomenti ignora da solo gli spazi in più; in
> JavaScript `split(" ")` no, e per questo serve il `filter`.

## 8. Nel tuo codice

I tuoi strumenti fanno già tutto questo, ciascuno a modo suo. Ne guardiamo tre.

**Le funzioni di comodo.** In castello-dell-anima-edizione,
[textmodel_viewer.html](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/tei-model/text/output/textmodel_viewer.html#L237-L249)
(righe 237, 245–246 e 249; i commenti `// ...` segnano le righe saltate):

```js
  const NS='http://www.tei-c.org/ns/1.0';
  // ...
  const ln=e=>e.localName;
  const all=(p,name)=>p?Array.from(p.getElementsByTagNameNS(NS,name)):[];
  // ...
  const attr=(e,n)=>e.getAttribute(n);
```

- Riga 237: la costante del namespace, la nostra `TEI_NS`.
- Riga 245: `ln`, una funzione freccia che restituisce il `localName`: lo stesso nome della
  `ln` di Python, ma qui è una riga sola, perché il nome locale nel DOM è già pronto.
- Riga 246: `all(p, name)` è esattamente la funzione `elementiTEI` che scrivi stasera:
  `getElementsByTagNameNS` con il namespace TEI e `Array.from` per avere un array. In più
  controlla che `p` esista (`p ? ... : []`, l'operatore ternario: «se `p` c'è, cerca,
  altrimenti restituisci un array vuoto»), così non cade nel `TypeError` su `null`.
- Riga 249: `attr`, un nome più corto per `getAttribute`.

È codice scritto bene: preciso sul namespace, e difeso dai `null`.

**`xml:id` in due modi.** Nel repository castello-anima-TEI-IA, il visualizzatore
[viewer-text-ex.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tei/taxonomy/esempio/viewer-text-ex.html#L726)
legge l'identificatore di un `<seg>` alla riga 726:

```js
const xmlId = node.getAttribute('xml:id') || `seg-${segmentCounter}`;
```

Per quanto hai visto nel paragrafo 6, funziona: nel DOM `getAttribute('xml:id')` trova
l'attributo. La stessa riga tradotta in Python con `get("xml:id")` darebbe sempre la
riserva `seg-1`, `seg-2`... Lo strumento
[3-visualizzatore-indice.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L140-L141)
usa invece la forma precisa (righe 140–141):

```js
  doc.querySelectorAll("*").forEach(e=>{const i=e.getAttributeNS(XML,"id"); if(i) ids.add(i);});
  const segEls=[...doc.querySelectorAll("seg")].filter(s=>s.getAttributeNS(XML,"id"));
```

Riga 140: per ogni elemento del documento (`"*"`) legge `xml:id` con `getAttributeNS` e,
se c'è, lo mette in un `Set` (settimana 2): è l'elenco di tutti gli identificatori, per
controllare poi i puntatori. Riga 141: tutti i `<seg>` con `querySelectorAll`, trasformati
in array con lo spread `[...]` e filtrati, tenendo solo quelli che hanno un `xml:id`. Qui
`querySelectorAll("seg")` va bene, per la regola del paragrafo 4: il `teiText.xml` usa il
namespace predefinito.

**I puntatori.** Nello stesso file, riga 120:

```js
function anaTokens(el){return (el.getAttribute("ana")||"").split(/\s+/).map(t=>t.replace(/^#/,"")).filter(Boolean);}
```

È la tua `puntatori`, per `@ana`, scritta con due **espressioni regolari** (i pezzi fra
barre, `/\s+/` e `/^#/`: le vedremo giovedì). Si legge così: prendi `@ana`, o la stringa
vuota se manca (`|| ""`); taglia a ogni gruppo di spazi; togli il `#` iniziale da ogni
pezzo; tieni solo i pezzi non vuoti (`filter(Boolean)` scarta le stringhe vuote). Una
differenza con la nostra: un pezzo **senza** `#` viene tenuto così com'è. Per `@ana` è una
scelta ragionevole; per un controllo dei puntatori vorrebbe dire non accorgersi di un
`wit="txt-1"` scritto senza `#`.

## 9. Gli esercizi di oggi

Sezione G2 di `esercizi.js`. Le costanti `TEI_NS` e `XML_NS` sono già in cima al file:
usale.

### Esercizio 1 · `elementiTEI`

Riceve una radice (documento o elemento) e un nome locale, e restituisce l'**array** di
tutti gli elementi TEI con quel nome che le stanno dentro. Deve funzionare anche su un
file con il prefisso `tei:`, e non deve trovare gli elementi di altri namespace.

<details>
<summary>Suggerimento 1</summary>

Rileggi il paragrafo 3: quale metodo prende il namespace e il nome locale? Poi ricordati
che deve essere un array vero.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  return Array.from(radice.getElementsByTagNameNS(TEI_NS, nome));
```
</details>

### Esercizio 2 · `xmlId`

Il valore di `xml:id`, oppure `null` se l'elemento non ce l'ha. Una riga. Un test
controlla che un attributo `id` senza prefisso **non** venga preso per un `xml:id`.

<details>
<summary>Suggerimento</summary>

Paragrafo 6: la forma precisa, con `XML_NS`. `getAttributeNS` restituisce già `null`
quando l'attributo manca.

```js
  return el.getAttributeNS(XML_NS, "id");
```
</details>

### Esercizio 3 · `attributi`

Tutti gli attributi di un elemento in un oggetto: la chiave è il nome com'è scritto
(`"xml:id"`, `"varSeq"`), il valore è il valore. Per un elemento senza attributi, `{}`.
Sulla radice `<TEI>` nell'oggetto entra anche `xmlns`, come hai visto nel paragrafo 5:
è giusto così.

```js
export function attributi(el) {
  const risultato = {};
  for (const attr of ___) {
    risultato[___] = ___;
  }
  return risultato;
}
```

<details>
<summary>Suggerimento 1</summary>

Si scorre la collezione `el.attributes` (paragrafo 5). Per aggiungere a un oggetto una
chiave che sta in una variabile si usano le quadre (settimana 2): `oggetto[chiave] =
valore`.
</details>

<details>
<summary>Suggerimento 2</summary>

I tre buchi sono: `el.attributes`, `attr.name`, `attr.value`.
</details>

### Esercizio 4 · `puntatori`

Dal valore di un attributo puntatore all'array degli identificatori senza `#`:

```js
puntatori("#txt-1 #txt-2")   // → ["txt-1", "txt-2"]
puntatori("  #pen2 ")        // → ["pen2"]
puntatori("txt-1 #txt-3")    // → ["txt-3"]
puntatori(null)              // → []
```

L'ultimo caso è importante: è quello che succede quando passi direttamente il risultato
di `getAttribute` su un elemento che non ha l'attributo. Comincia gestendo quello.

<details>
<summary>Suggerimento 1</summary>

Prima un `if`: se `valore` è `null` (o `undefined`), `return []`. Poi la catena del
paragrafo 7: `split`, `filter`, `map`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  if (valore === null || valore === undefined) {
    return [];
  }
  return valore.split(" ").filter(p => p.startsWith("#")).map(p => p.slice(1));
```

Con la stringa vuota non serve un caso a parte: `"".split(" ")` dà `[""]`, che il
`filter` svuota.
</details>

Verifica nella pagina [Verifica degli esercizi](../../verifica.html): «Settimana 4 · Il TEI
nel browser», «giorno 2».

## 10. Verifica e diario

1. Che cosa restituisce `getElementsByTagName("l")` su un file che scrive `<tei:l>`? E
   `getElementsByTagNameNS(TEI_NS, "l")`?
2. Che differenza c'è fra `localName` e `nodeName`? Quale usi per sapere che elemento è?
3. Perché `querySelectorAll("listwit")` non trova niente?
4. `getAttribute("xml:id")`, `el.id`, `getElementById(...)`: quali funzionano su un
   `<witness xml:id="txt-1">`?

<details>
<summary>Risposte</summary>

1. Il primo nessun elemento (collezione vuota, senza errori), perché confronta il nome
   come è scritto, `tei:l`. Il secondo tutti i `<l>` TEI, perché confronta namespace e
   nome locale.
2. `localName` è il nome senza prefisso (`l`); `nodeName` è il nome così come è scritto
   nel tag (`tei:l`, se c'è un prefisso). Per sapere che elemento è, `localName`.
3. Perché in un documento XML i nomi nei selettori distinguono maiuscole e minuscole: il
   nome è `listWit`.
4. Solo `getAttribute("xml:id")` (e `getAttributeNS(XML_NS, "id")`). `el.id` dà la
   stringa vuota e `getElementById` dà `null`: nei documenti XML non vedono `xml:id`.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 4 · G2». Sul disegno
dell'albero di ieri, scrivi accanto alla radice il suo `namespaceURI` e accanto a ogni
`witness` il suo `xml:id`.
