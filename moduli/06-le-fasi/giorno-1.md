# Settimana 6 · Giorno 1 · Il modello: fasi, luoghi, letture

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- descrivere con le parole del codice il modello dell'edizione: le fasi in `<listWit>`, i luoghi variante `<app>` senza `<lem>`, le letture `<rdg>` con `@wit` e `@varSeq`;
- perché l'`xml:id` di una fase (`txt-2`) e la sua sigla (`Tb1` o `T1`) sono due cose diverse, e perché il testo critico `txt-c` non è una fase di scrittura;
- costruire l'elenco delle fasi di un file come array di oggetti `{ id, sigla, descrizione }`, tagliando il testo del `<witness>` alla prima virgola;
- trasformare un `@wit` in un array di id, confrontando gli id interi e non pezzi di stringa;
- controllare un luogo variante: quali fasi dichiarate non sono nominate da nessun `<rdg>`.

Questa è la settimana per cui il corso esiste. Nelle prime cinque hai imparato il
linguaggio, la pagina web, il TEI nel browser e il caricamento dei file. Adesso
mettiamo tutto al servizio di una domanda da filologo: **che cosa c'era scritto sul
foglio in ciascun momento della scrittura?** Alla fine della settimana avrai una pagina
in cui scegli una fase di un componimento e la leggi, in forma pulita o con le
cassature in vista. Oggi non scriviamo ancora il testo delle fasi: guardiamo bene il
modello, perché ogni riga di codice dei prossimi giorni dipende da come è fatto.

---

## 1. Il componimento di esempio

Per tutta la settimana lavoriamo soprattutto su [`esempio.xml`](../../dati/esempio.xml),
il file didattico del corso: un componimento **inventato**, «Novembre», dodici versi in
tre strofe, codificato con lo stesso modello dell'edizione degli «Scartafacci». Ha il
vantaggio di avere un testo leggibile, così puoi controllare a occhio se il codice fa
la cosa giusta. Gli specimen veri (`AuIn1.public.xml` e gli altri) hanno la stessa
struttura, ma i versi sono oscurati con `▒▒▒`: li useremo per controllare che il codice
**regga** sui casi reali, che sono sempre più vari di un esempio costruito a tavolino.

Apri adesso `esempio.xml` in VS Code e tienilo aperto accanto alla lezione. Guarda in
particolare tre zone:

1. in fondo all'intestazione, dentro `<profileDesc>`, le due **mani**: `pen1`
   (inchiostro nero) e `pen2` (matita);
2. all'inizio del `<text>`, dentro `<front>`, l'elenco delle **fasi**: un `<listWit>` con
   quattro `<witness>`;
3. nel `<body>`, i versi: alcuni sono semplici (`<l n="1">La nebbia scende lenta sui
   fossati</l>`), altri contengono un `<app>` con più `<rdg>`.

## 2. Le fasi: un testimone solo, a strati

Negli autografi di Bertolucci, come in quasi tutti gli scartafacci, c'è **un foglio
solo**: sulla stessa carta convivono la prima stesura, le correzioni fatte subito con la
stessa penna, le correzioni fatte più tardi a matita. Il modello dell'edizione chiama
questi momenti **fasi** e li dichiara, per ogni file, come se fossero testimoni diversi:
ogni fase è un `<witness>` dentro `<listWit>`. Ecco quelle di «Novembre»:

```xml
<listWit>
   <witness xml:id="txt-c">Tc, testo critico</witness>
   <witness xml:id="txt-1">Tb0, prima stesura</witness>
   <witness xml:id="txt-2">Tb1, correzioni nella stessa campagna (inchiostro)</witness>
   <witness xml:id="txt-3">T1, revisione a matita</witness>
</listWit>
```

Ogni `<witness>` ha due nomi.

- L'**`xml:id`** (`txt-c`, `txt-1`, `txt-2`, `txt-3`) è il nome **tecnico**: è quello a
  cui puntano gli altri elementi del file, con il cancelletto (`#txt-2`). Secondo le
  convenzioni dell'edizione è **posizionale**: `txt-1`, `txt-2`, `txt-3` in ordine di
  comparsa, senza salti.
- La **sigla** (`Tc`, `Tb0`, `Tb1`, `T1`) è il nome **filologico**: dice di che fase si
  tratta. `Tb0` è la prima stesura, la base; `Tb1`, `Tb2` sono correzioni successive con
  lo stesso strumento della base; `T1`, `T2` sono campagne distinte e più tarde, per
  esempio a matita; `Tc` è il testo critico.

La documentazione dell'edizione insiste su un punto, e il tuo codice deve rispettarlo:
**`xml:id` e sigla sono indipendenti.** Un componimento con due sole fasi di scrittura ha
`txt-1` = `Tb0` e `txt-2` = `T1`, senza nessun `Tb1`. Succede davvero: apri
`AuIn2_2.public.xml` e guarda il suo `<listWit>`, dove `txt-2` è «T1, intervento su
tb0». Quindi nel codice **non** si può dedurre la sigla dall'id (`txt-2` non vuol dire
`Tb1`): la sigla si legge sempre dal testo del `<witness>`.

C'è poi una fase che non è come le altre: **`txt-c`**, il testo critico. Non è un momento
della scrittura di Bertolucci: è il testo che il curatore ricostruisce, cioè una
decisione dell'editore. Sta in `<listWit>` insieme alle altre perché nell'apparato si
comporta come una lettura fra le altre, ma **non ha un posto nella cronologia**. Per
questo, quando metteremo le fasi in ordine di tempo, `txt-c` resterà fuori. Nel codice di
questa settimana il suo id ha un nome: la costante `TESTO_CRITICO`, già scritta in cima a
`esercizi.js`, che vale `"txt-c"`.

## 3. Il luogo variante: `<app>` senza `<lem>`

Guarda il verso 2 di «Novembre»:

```xml
<l n="2">e <app>
      <rdg wit="#txt-c">il pioppo</rdg>
      <rdg wit="#txt-1" varSeq="1">l'albero</rdg>
      <rdg wit="#txt-2" varSeq="2"><subst><del rend="overstrike" hand="#pen1">l'albero</del><add place="inline" hand="#pen1">il pioppo</add></subst></rdg>
      <rdg wit="#txt-3">il pioppo</rdg>
   </app> nudo tace nella sera;</l>
```

Il verso comincia con «e» e finisce con «nudo tace nella sera;», uguali in tutte le fasi.
In mezzo c'è un **luogo variante**, l'`<app>` (*apparatus*, apparato), che contiene una
**lettura** `<rdg>` (*reading*) per ogni modo in cui quel punto del testo è stato scritto:

- `wit="#txt-1"`: nella prima stesura c'era «l'albero»;
- `wit="#txt-2"`: nella fase Tb1 «l'albero» è cassato e sostituito, con la stessa penna
  (`hand="#pen1"`), da «il pioppo»: il `<subst>` lega la cassatura `<del>` e l'aggiunta
  `<add>` in un atto solo;
- `wit="#txt-3"`: nella revisione a matita il luogo resta «il pioppo»;
- `wit="#txt-c"`: il testo critico legge «il pioppo».

L'attributo **`@wit`** (*witness*) dice a quali fasi appartiene la lettura. È un elenco di
**puntatori** separati da spazi: un `<rdg>` può valere per più fasi insieme. Al verso 3,
per esempio, trovi `<rdg wit="#txt-1 #txt-2" varSeq="1">si dichiara</rdg>`: la stessa
lettura per Tb0 e Tb1. È la regola dell'edizione: lezioni identiche si **accorpano** in un
`<rdg>` solo.

L'attributo **`@varSeq`** (*variant sequence*) dà l'ordine cronologico delle letture dentro
il luogo: 1, 2, 3... Il testo critico, di norma, non ce l'ha. Vedrai domani che non tutti
i `<rdg>` lo portano, e che negli specimen quasi nessuno: per ordinare le letture
servirà un piano B.

E manca qualcosa. In un apparato TEI «classico» c'è un **lemma**, `<lem>`, cioè la lezione
messa a testo, e attorno le varianti `<rdg>`. Qui **non c'è nessun `<lem>`**, e non per
dimenticanza: è una scelta statutaria dell'edizione. Negli scartafacci spesso non esiste
una lezione definitiva da promuovere a testo, e mettere una lettura in un `<lem>` vorrebbe
dire creare una gerarchia che il manoscritto non ha. Anche il testo critico è una lettura
fra le altre: un `<rdg wit="#txt-c">`. Per il codice questo ha una conseguenza pratica
importante: **non esiste un testo «principale» da cui partire**. Per leggere un verso
bisogna sempre dire **in quale fase** lo si legge.

> **Se vieni da Python.** Nel file di prova della
> [settimana 5 del corso Python](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-1), il
> `capitolo.xml` del *Castello*, l'`<app>` aveva un `<lem>` e dei `<rdg>`: è il modello
> dell'altra edizione, con il testo costituito nel lemma. Stesso TEI, scelta editoriale
> opposta. Il codice di questa settimana è scritto per il modello degli «Scartafacci».

## 4. L'elenco delle fasi in JavaScript

Cominciamo dalla cosa più semplice: leggere `<listWit>` e costruire un array di oggetti,
uno per fase. L'hai già fatto nella settimana 4; qui aggiungiamo una cosa, la
separazione fra sigla e descrizione. Il testo di ogni `<witness>` è fatto così: la sigla,
una virgola, una descrizione. Proviamo su un pezzo di XML scritto dentro il codice:

```js prova
const testo = `<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><front><div><listWit>
  <witness xml:id="txt-c">Tc, testo critico</witness>
  <witness xml:id="txt-1">tb0, prima stesura</witness>
  <witness xml:id="txt-2">T1, revisione a matita, più tarda</witness>
</listWit></div></front></text></TEI>`;
const doc = new DOMParser().parseFromString(testo, "application/xml");
for (const w of doc.querySelectorAll("witness")) {
  console.log(w.getAttribute("xml:id"), "→", w.textContent);
}
```

```text
txt-c → Tc, testo critico
txt-1 → tb0, prima stesura
txt-2 → T1, revisione a matita, più tarda
```

Niente di nuovo: `querySelectorAll("witness")` funziona anche su un file con il namespace
TEI (te lo ricordi dalla settimana 4: un selettore senza prefisso trova l'elemento in
qualsiasi namespace), e `getAttribute("xml:id")` legge l'identificatore.

Ora la sigla. Viene spontaneo usare `split(",")`, che spezza la stringa a ogni virgola:

```js prova
const testo = "T1, revisione a matita, più tarda";
const pezzi = testo.split(",");
console.log(pezzi);
console.log(pezzi[1]);
```

```text
["T1", " revisione a matita", " più tarda"]
 revisione a matita
```

La sigla è giusta (`pezzi[0]`), ma la descrizione no: si è spezzata anche alla seconda
virgola, e «più tarda» è finita in un terzo pezzo. La descrizione è testo libero, scritto
da un filologo, e può contenere quante virgole vuole. Quello che ci serve è tagliare
**alla prima virgola soltanto**. Il modo più chiaro è cercare dove sta, con `indexOf`, e
poi prendere i due pezzi con `slice`:

```js prova
const testo = "T1, revisione a matita, più tarda";
const virgola = testo.indexOf(",");
console.log(virgola);
console.log(testo.slice(0, virgola));
console.log(testo.slice(virgola + 1).trim());
```

```text
2
T1
revisione a matita, più tarda
```

`indexOf(",")` restituisce la posizione della prima virgola (2: si conta da 0, «T» è in
posizione 0, «1» in posizione 1). `slice(0, virgola)` prende dall'inizio fino alla
virgola esclusa; `slice(virgola + 1)` prende tutto quello che viene dopo, e `trim()` toglie
lo spazio iniziale.

E se la virgola non c'è? `indexOf` restituisce `-1`, e `slice(0, -1)` vorrebbe dire
«fino al penultimo carattere»: un errore silenzioso. Il caso va trattato a parte, con un
`if` o con l'operatore ternario `condizione ? a : b`:

```js prova
const testo = "Tb0";
const virgola = testo.indexOf(",");
console.log(virgola);
console.log(testo.slice(0, virgola));
console.log(virgola === -1 ? testo : testo.slice(0, virgola));
```

```text
-1
Tb
Tb0
```

Ecco il problema in diretta: `slice(0, -1)` ha tagliato via lo «0» e ha prodotto «Tb».
Con il controllo, la sigla resta intera.

Restano due ritocchi, che trovi già pronti in cima a `esercizi.js` come funzioni **non
esportate** (senza `export` davanti: sono aiuti, non esercizi).

- `normalizzaSigla(sigla)`, la stessa della settimana 1: toglie gli spazi ai bordi e mette
  la prima lettera maiuscola. Negli specimen le sigle sono scritte `tb0`, `tb1`; la norma
  dell'edizione è `Tb0`, `Tb1`, e la pagina deve mostrare la forma normativa.
- `normalizza(testo)`: riduce ogni gruppo di spazi, a capo e tabulazioni a uno spazio
  solo, e toglie quelli ai bordi. Dentro c'è un'**espressione regolare**, `/\s+/g`: è un
  modello di testo, scritto fra due barre, che qui vuol dire «uno o più caratteri di
  spazio bianco» (`\s` è uno spazio qualsiasi, `+` vuol dire «uno o più»), e la `g` finale
  vuol dire «tutte le volte, non solo la prima». La userai per tutta la settimana.

```js prova
function normalizza(testo) {
  return testo.replace(/\s+/g, " ").trim();
}
console.log(normalizza("  correzioni   nella\n      stessa campagna "));
```

```text
correzioni nella stessa campagna
```

**Prova tu.** Nel riquadro sopra, togli la `g` dall'espressione regolare (`/\s+/`) ed
esegui di nuovo. Che cosa cambia? (Si sostituisce solo il primo gruppo di spazi; gli altri
restano.)

## 5. Da `@wit` a un array di id

Ogni `<rdg>` dice a quali fasi appartiene con `@wit`, una stringa come `"#txt-1 #txt-2"`.
Per lavorarci serve un array di id senza cancelletto: `["txt-1", "txt-2"]`. Lo hai già
scritto nella settimana 1 (era `idDaWit`); qui lo rifacciamo in una forma che regge
qualsiasi spaziatura, perché nei file veri, scritti a mano in oXygen, capita di tutto:

```js prova
const wit = "  #txt-3    #txt-c ";
console.log(wit.split(" "));
console.log(wit.split(/\s+/));
console.log(wit.split(/\s+/).filter(p => p !== ""));
```

```text
["", "", "#txt-3", "", "", "", "#txt-c", ""]
["", "#txt-3", "#txt-c", ""]
["#txt-3", "#txt-c"]
```

Con `split(" ")` ogni spazio è un taglio, e due spazi di fila producono un pezzo vuoto in
mezzo. Con l'espressione regolare `/\s+/` un gruppo di spazi è un taglio solo, ma restano
i pezzi vuoti ai bordi (prima del primo spazio e dopo l'ultimo). `filter` li toglie. Poi
basta togliere il cancelletto:

```js prova
const pezzi = ["#txt-3", "#txt-c", "txt-1"];
console.log(pezzi.map(p => (p.startsWith("#") ? p.slice(1) : p)));
```

```text
["txt-3", "txt-c", "txt-1"]
```

Il controllo `startsWith("#")` serve per non rovinare un puntatore scritto male, senza
cancelletto: `slice(1)` gli toglierebbe la «t».

E se il `<rdg>` non ha nessun `@wit`? `getAttribute("wit")` restituisce `null`, e
`null.split(...)` è un errore:

```js prova errore
const doc = new DOMParser().parseFromString('<rdg xmlns="http://www.tei-c.org/ns/1.0">x</rdg>', "application/xml");
const wit = doc.documentElement.getAttribute("wit");
console.log(wit);
console.log(wit.split(/\s+/));
```

```text
null
✗ TypeError: Cannot read properties of null (reading 'split')
```

Il messaggio, in Edge, è proprio questo: «non riesco a leggere le proprietà di `null`
(leggendo `split`)». Vuol dire che a sinistra del punto c'era `null` invece di una
stringa. La cura è l'operatore `??` della settimana 2: `rdg.getAttribute("wit") ?? ""`
vuol dire «il valore di `@wit`, oppure una stringa vuota se manca». Una stringa vuota,
spezzata e filtrata, dà un array vuoto: nessuna fase, nessun errore.

### Confrontare id interi

C'è un'ultima trappola, e conviene vederla adesso. Per chiedere «questo `<rdg>` vale per
la fase `txt-1`?» si può essere tentati di cercare dentro la stringa di `@wit`:

```js prova
const wit = "#txt-10 #txt-11";
console.log(wit.includes("txt-1"));
const ids = ["txt-10", "txt-11"];
console.log(ids.includes("txt-1"));
```

```text
true
false
```

Sulla stringa, `includes` cerca un **pezzo di testo**, e «txt-1» è un pezzo di «txt-10»:
risposta sbagliata. Sull'array, `includes` cerca un **elemento intero**: risposta giusta.
Nessun componimento dell'edizione ha ancora dieci fasi, ma il codice che conta sui numeri
piccoli è un codice che un giorno sbaglia senza avvisare. Per questo trasformiamo sempre
`@wit` in un array, prima di fare domande.

## 6. L'ordine genetico

Le fasi di scrittura, nel modello, sono già in ordine di tempo in `<listWit>`: l'`xml:id`
è posizionale, e la documentazione dice che `txt-1`, `txt-2`... seguono l'ordine di
comparsa. Per avere l'**ordine genetico** basta dunque prendere gli id di `<listWit>` e
togliere il testo critico:

```js prova
const elencoFasi = [
  { id: "txt-c", sigla: "Tc" },
  { id: "txt-1", sigla: "Tb0" },
  { id: "txt-2", sigla: "Tb1" },
  { id: "txt-3", sigla: "T1" },
];
const ordine = elencoFasi.map(f => f.id).filter(id => id !== "txt-c");
console.log(ordine);
console.log(elencoFasi.length);
```

```text
["txt-1", "txt-2", "txt-3"]
4
```

`map` prende gli id, `filter` toglie `txt-c`. L'array di partenza resta di quattro
elementi: `map` e `filter` ne costruiscono uno nuovo, senza toccare l'originale. È un
dettaglio che conta: l'elenco delle fasi serve ancora, intero, per le sigle.

Questo array, `["txt-1", "txt-2", "txt-3"]`, sarà un argomento di quasi tutte le funzioni
della settimana, con il nome `ordine`. Domani vedrai perché: quando una fase non è
nominata in un luogo, è l'ordine genetico a dire da quale fase precedente ereditare la
lettura.

## 7. Controllare un luogo variante

In `esempio.xml` ogni `<app>` nomina tutte e quattro le fasi: per ogni fase c'è un
`<rdg>`. Negli specimen no. Apri `AuIn1.public.xml` e cerca il primo `<app>`, quello del
titolo:

```xml
<app>
   <rdg wit="#txt-c">▒▒▒</rdg>
   <rdg wit="#txt-1"><hi rend="underline">▒▒▒</hi></rdg>
   <rdg wit="#txt-2">…</rdg>
   <rdg wit="#txt-3"/>
</app>
```

AuIn1 dichiara **sei** fasi (`txt-c` e da `txt-1` a `txt-5`), ma il titolo nomina solo
`txt-c`, `txt-1`, `txt-2`, `txt-3`. Che cosa c'è nel titolo in T2 e in T3? Il file non lo
dice esplicitamente. Le descrizioni delle due fasi aiutano: «T2, testo senza l'aggiunta
del v. 11» e «T3, aggiunta a inchiostro del v. 11». Sono fasi che riguardano un verso
solo; nel resto del testo, evidentemente, non è cambiato nulla.

Prima di decidere che cosa fare (domani), serve uno strumento per **vedere** questi casi:
una funzione che, dato un `<app>` e l'elenco delle fasi, dica quali fasi mancano e quali
sono nominate senza essere dichiarate (un refuso come `#txt-9`). Ecco il cuore del
ragionamento, su un `<app>` scritto apposta:

```js prova
const testo = `<app xmlns="http://www.tei-c.org/ns/1.0">
  <rdg wit="#txt-c">il pioppo</rdg>
  <rdg wit="#txt-1 #txt-9">l'albero</rdg>
  <note>una nota</note>
</app>`;
const app = new DOMParser().parseFromString(testo, "application/xml").documentElement;
const dichiarate = ["txt-c", "txt-1", "txt-2", "txt-3"];
const nominate = [];
for (const figlio of app.children) {
  if (figlio.localName === "rdg") {
    const ids = figlio.getAttribute("wit").split(/\s+/).filter(p => p !== "").map(p => p.slice(1));
    nominate.push(...ids);
  }
}
console.log(nominate);
console.log(dichiarate.filter(id => !nominate.includes(id)));
console.log(nominate.filter(id => !dichiarate.includes(id)));
```

```text
["txt-c", "txt-1", "txt-9"]
["txt-2", "txt-3"]
["txt-9"]
```

Tre cose da notare.

- `app.children` dà solo gli elementi **figli diretti** (non i nodi di testo, non i
  nipoti). È quello che vogliamo: un `<rdg>` dentro un altro `<app>` annidato appartiene a
  quell'altro luogo, non a questo. Per scegliere i `<rdg>` fra i figli si guarda
  `localName`, il nome senza prefisso (settimana 4). La `<note>` viene saltata.
- `nominate.push(...ids)` aggiunge **tutti** gli elementi di `ids`, uno per uno: i tre
  puntini sono lo *spread* della settimana 2. Senza, `push(ids)` aggiungerebbe l'array
  intero come un elemento solo, e avresti un array dentro un array.
- Le due domande («dichiarate ma non nominate», «nominate ma non dichiarate») sono due
  `filter` speculari, con `includes` sugli array.

**Prova tu.** Aggiungi al riquadro un `<rdg wit="#txt-2 #txt-3">` ed esegui: le fasi
mancanti diventano `[]`. Poi aggiungi un secondo `<rdg>` che nomina di nuovo `#txt-9`:
quante volte compare `"txt-9"` nell'ultimo elenco? Nell'esercizio 4 dovrai fare in modo
che compaia una volta sola.

## 8. Nel tuo codice

Lo stesso lavoro, l'ordine genetico, lo fa già uno dei tuoi script Python. In
[`build/catalogo.py`](https://github.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/blob/main/build/catalogo.py#L52)
(bertolucci-scartafacci-TEI-edition), riga 52, il catalogo degli autografi conta le
«stratigrafie» di ogni componimento:

```python
    stratigrafie = sum(1 for w in r.iter(T + "witness") if (w.get(XML_ID) or "") != "txt-c")
```

Riga letta da destra a sinistra:

- `r.iter(T + "witness")` percorre tutti i `<witness>` del file (è il `querySelectorAll`
  di lxml, con il nome completo di namespace);
- `w.get(XML_ID) or ""` legge l'`xml:id`, oppure una stringa vuota se manca: è il nostro
  `getAttribute("xml:id") ?? ""` (in Python `or`, in JavaScript `??`);
- `if ... != "txt-c"` scarta il testo critico: è il nostro `filter(id => id !== "txt-c")`;
- `sum(1 for ...)` conta quanti ne restano.

È la stessa decisione filologica che hai appena preso: il testo critico non è una fase
di scrittura, e non si conta fra le stratigrafie. In JavaScript la riga corrispondente
sarebbe `ordineGenetico(fasi(doc)).length`.

Nello stesso file, alla
[riga 28](https://github.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/blob/main/build/catalogo.py#L28),
c'è la funzione `txt`, che prende tutto il testo di un elemento e ne normalizza gli spazi:

```python
def txt(e): return re.sub(r"\s+", " ", "".join(e.itertext())).strip() if e is not None else ""
```

`re.sub(r"\s+", " ", ...)` e `.strip()` sono esattamente la nostra `normalizza`:
`replace(/\s+/g, " ")` e `trim()`. Stessa espressione regolare, `\s+`, nei due linguaggi.

## 9. Gli esercizi di oggi

Apri `moduli/06-le-fasi/esercizi.js` in VS Code. In cima trovi le costanti
`TEI_NS` e `TESTO_CRITICO` e le funzioni già pronte (`elementi`, `normalizza`,
`normalizzaSigla`, `ripulisciSpazi`): non toccarle, usale. Gli esercizi di oggi sono nella
sezione `G1`.

### Esercizio 1 · `fasi(doc)`

Riceve un documento TEI e restituisce l'array delle fasi di `<listWit>`, nell'ordine del
file, come oggetti `{ id, sigla, descrizione }`. Con `esempio.xml` il secondo elemento è
`{ id: "txt-1", sigla: "Tb0", descrizione: "prima stesura" }`; con AuIn2 la sigla di
`txt-1` deve venire `"Tb0"`, non `"tb0"`. Se un `<witness>` non ha virgola, la descrizione è
`""`; se il file non ha `<witness>`, il risultato è `[]`.

Uno scheletro da completare:

```js
  return elementi(doc, "witness").map(w => {
    const testo = w.textContent;
    const virgola = testo.indexOf(___);
    return {
      id: w.getAttribute(___),
      sigla: normalizzaSigla(virgola === -1 ? testo : ___),
      descrizione: virgola === -1 ? "" : normalizza(___),
    };
  });
```

<details><summary>Suggerimento 1</summary>

`elementi(doc, "witness")` è un aiuto già pronto: restituisce un array vero di tutti i
`<witness>` TEI del documento, quindi puoi usare direttamente `map`. Se il file non ne ha,
l'array è vuoto e anche `map` restituisce `[]`: il caso è già coperto.
</details>

<details><summary>Suggerimento 2</summary>

I quattro buchi: `","`, `"xml:id"`, `testo.slice(0, virgola)`,
`testo.slice(virgola + 1)`.
</details>

### Esercizio 2 · `fasiNominate(rdg)`

Riceve un `<rdg>` e restituisce gli id delle fasi del suo `@wit`, senza `#`: per
`<rdg wit="#txt-1 #txt-2">` dà `["txt-1", "txt-2"]`. Spazi in più non devono produrre id
vuoti; senza `@wit` il risultato è `[]`.

<details><summary>Suggerimento 1</summary>

Tre passi, tutti nel paragrafo 5: leggi l'attributo con `?? ""`, spezzalo con
`split(/\s+/)`, togli i pezzi vuoti con `filter` e il cancelletto con `map`.
</details>

<details><summary>Suggerimento 2</summary>

```js
  const wit = rdg.getAttribute("wit") ?? "";
  return wit.split(/\s+/).filter(p => p !== "").map(p => (p.startsWith("#") ? p.slice(1) : p));
```
</details>

### Esercizio 3 · `ordineGenetico(elencoFasi)`

Riceve l'array prodotto da `fasi` e restituisce gli id delle fasi di scrittura, cioè
tutte tranne `TESTO_CRITICO`, nell'ordine di `<listWit>`. Per `esempio.xml`:
`["txt-1", "txt-2", "txt-3"]`. Non deve modificare l'array ricevuto.

<details><summary>Suggerimento</summary>

Una riga: `map` per prendere gli `id`, `filter` per togliere quello uguale a
`TESTO_CRITICO`. È il riquadro del paragrafo 6, con la costante al posto di `"txt-c"`.
</details>

### Esercizio 4 · `controllaLuogo(app, elencoFasi)`

Riceve un `<app>` e l'elenco delle fasi, e restituisce un oggetto con due array:
`mancanti` (le fasi dichiarate che nessun `<rdg>` figlio diretto nomina, nell'ordine di
`<listWit>`) e `sconosciute` (gli id nominati ma non dichiarati, ciascuno una volta sola,
nell'ordine in cui compaiono). Per il titolo di AuIn1:
`{ mancanti: ["txt-4", "txt-5"], sconosciute: [] }`.

```js
  const dichiarate = elencoFasi.map(f => f.id);
  const nominate = [];
  for (const figlio of app.children) {
    if (___) nominate.push(...fasiNominate(figlio));
  }
  const sconosciute = [];
  for (const id of nominate) {
    if (___ && ___) sconosciute.push(id);
  }
  return { mancanti: ___, sconosciute };
```

<details><summary>Suggerimento 1</summary>

Il primo buco sceglie i `<rdg>`: `figlio.localName === "rdg"`. Usa la tua `fasiNominate`
dell'esercizio 2.
</details>

<details><summary>Suggerimento 2</summary>

Un id va fra le sconosciute se **non** è fra le dichiarate **e** non è già fra le
sconosciute: `!dichiarate.includes(id) && !sconosciute.includes(id)`. Le mancanti sono
`dichiarate.filter(id => !nominate.includes(id))`.
</details>

**Come verificare.** Accendi il server dalla cartella del corso
(`python3 strumenti/server.py`; su Windows `python` o `py` al posto di
`python3`), apri la [pagina di verifica](../../verifica.html), scegli «Settimana 6 ·
Ricostruire le fasi» e «giorno 1», e premi **Verifica**. I test controllano `esempio.xml`
e anche gli specimen AuIn1, AuIn2, AuIn4 e AuIn5.

## 10. Verifica e diario

1. Perché il codice non può ricavare la sigla dall'`xml:id` (`txt-2` → `Tb1`)?
2. Che cosa restituisce `"#txt-12".includes("txt-1")`? E `["txt-12"].includes("txt-1")`?
3. Perché `txt-c` resta fuori dall'ordine genetico?
4. In AuIn1 il titolo non nomina T2 e T3. Secondo te, che cosa c'era nel titolo in quelle
   due fasi? (Ne parliamo domani.)

<details><summary>Risposte</summary>

1. Perché l'`xml:id` è posizionale e la sigla è filologica: in un file con due fasi di
   scrittura `txt-2` è `T1` (AuIn2_2). La sigla si legge dal testo del `<witness>`.
2. `true` e `false`. Sulla stringa `includes` cerca un pezzo di testo; sull'array cerca un
   elemento intero. Per gli id serve il secondo.
3. Perché il testo critico è una ricostruzione del curatore, non un momento della
   scrittura: non ha un posto nella cronologia delle fasi.
4. Con ogni probabilità lo stesso di T1: T2 e T3 riguardano solo il v. 11, e nel resto del
   testo non cambia niente. Domani trasformiamo questa ipotesi in una regola, e vediamo
   un caso in cui la regola non vale.
</details>

Scrivi la tua riga nel [DIARIO.md](../../DIARIO.md) alla voce «Settimana 6 · G1».
