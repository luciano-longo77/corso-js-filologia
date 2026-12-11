# Settimana 4 · Giorno 5 · Mini-progetto: la scheda di un file TEI

**Tempo:** circa un'ora: 20 minuti di lettura guidata, 35 di mini-progetto, 5 per il diario.

**Alla fine di oggi saprai:**
- leggere un file vero dell'edizione dal browser, sezione per sezione, con gli strumenti
  della settimana;
- estrarre dall'header i metadati di un componimento: titolo, data, segnatura;
- ricavare l'elenco delle **fasi** dal `<listWit>` e delle **mani** dagli `<handNotes>`;
- elencare gli interventi d'autore (`<add>`, `<del>`) con la loro mano e il loro verso, e
  contarli per mano;
- costruire la **scheda** di un file e verificare che coincida con il catalogo che usi
  dalla settimana 2;
- ripassare tutta la settimana, confrontandola con lo stesso lavoro in Python.

Dalla settimana 2 lavori con `CATALOGO`, l'elenco dei sette file con titolo, data, fasi,
numero di varianti. Ti è arrivato già pronto. Oggi lo rifai tu, **dai file TEI**: una
funzione che riceve un documento e restituisce la sua voce di catalogo. I test la
confrontano, campo per campo, con il catalogo vero, su tutti e sette i file. È il primo
pezzo del visualizzatore della settimana 8: la scheda che il lettore vede quando apre un
componimento.

---

## 1. Il progetto: dal file alla voce di catalogo

Ecco la voce di `esempio.xml` in `dati/catalogo.js` (senza i campi `file`, `incipit`,
`explicit` e `didattico`, che oggi non ci servono):

```js
{
  id: "Esempio1",
  titolo: "Novembre",
  data: "14 novembre 1932",
  collocazione: "Busta 0, fascicolo 1",
  versi: 12,
  luoghi: 7,
  fasi: [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" },
         { id: "txt-2", sigla: "Tb1" }, { id: "txt-3", sigla: "T1" }],
  interventi: { add: 6, del: 5 },
  mani: { pen2: 6, pen1: 6 },
}
```

Ogni campo viene da un punto preciso del file:

| Campo | Da dove viene | Strumento |
|---|---|---|
| `id` | `xml:id` della radice `<TEI>` | `getAttributeNS` (giorno 2) |
| `titolo` | il `<title>` dentro `<titleStmt>` | `querySelector` con `>` (giorno 2) |
| `data` | il primo `<origDate>` | `getElementsByTagNameNS` |
| `collocazione` | l'`<idno>` figlio diretto di `<msIdentifier>` | `querySelector` con `>` |
| `versi`, `luoghi` | quanti `<l>`, quanti `<app>` | `length` |
| `fasi` | i `<witness>` del `<listWit>` | `map`, `split` |
| `interventi` | gli `<add>` e i `<del>` del `<body>` | `closest`, `filter` |
| `mani` | gli elementi con `@hand`, contati per mano | `puntatori` (giorno 2) |

Il lavoro di oggi è diviso in cinque funzioni, una per pezzo, e l'ultima le mette insieme.
Prima, però, guardiamo un file vero.

## 2. Lettura guidata: AuIn2 dal browser

Gli specimen pubblici dell'edizione sono su GitHub, e il browser li può leggere
direttamente da lì. Nel riquadro qui sotto le prime due righe caricano AuIn2 («Amore»):
come funzionano (`fetch`, `await`) è il tema di tutta la settimana prossima, per oggi
prendile come una formula che mette il testo del file nella variabile `testo`. Tutto il
resto lo sai già fare.

```js prova
const url = "https://raw.githubusercontent.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/main/specimen/AuIn2.public.xml";
const testo = await (await fetch(url)).text();
const doc = new DOMParser().parseFromString(testo, "application/xml");
console.log(testo.length, doc.getElementsByTagName("parsererror").length);
const radice = doc.documentElement;
console.log(radice.localName, radice.getAttribute("xml:id"));
console.log(Array.from(radice.firstElementChild.children).map(e => e.localName));
```

```text
17181 0
TEI AuIn2
["fileDesc", "encodingDesc", "profileDesc", "revisionDesc"]
```

Il file è di 17.181 caratteri, ben formato (nessun `<parsererror>`). La radice è `<TEI>`
con `xml:id="AuIn2"`, e l'header ha quattro sezioni: la descrizione del file e del
manoscritto (`fileDesc`), le scelte di codifica (`encodingDesc`), il profilo del testo con
le mani (`profileDesc`), la storia delle revisioni (`revisionDesc`).

Scendiamo nella descrizione del manoscritto: dove sta la segnatura?

```js prova
const url = "https://raw.githubusercontent.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/main/specimen/AuIn2.public.xml";
const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), "application/xml");
console.log(doc.querySelector("titleStmt > title").textContent);
const msId = doc.querySelector("msIdentifier");
console.log(Array.from(msId.children).map(e => e.localName).join(" "));
console.log(doc.querySelector("msIdentifier > idno").textContent);
console.log(doc.querySelectorAll("msIdentifier idno").length);
console.log(doc.querySelector("origDate").textContent);
```

```text
Amore
country region settlement institution repository collection idno msName altIdentifier
Busta II, fascicolo 4,2
2
28 gennaio 1931
```

Il titolo; i figli di `<msIdentifier>`, dal paese alla collezione, poi l'`<idno>` della
segnatura, il nome del manoscritto e l'identificatore alternativo. Come martedì: con `>`
prendi la segnatura; senza, gli `<idno>` sono due (c'è anche quello dentro
`<altIdentifier>`). E la data, dal primo `<origDate>`.

Ora la parte testuale: quanto è grande il componimento, quante fasi, quante mani?

```js prova
const url = "https://raw.githubusercontent.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/main/specimen/AuIn2.public.xml";
const doc = new DOMParser().parseFromString(await (await fetch(url)).text(), "application/xml");
const TEI_NS = "http://www.tei-c.org/ns/1.0";
const tutti = nome => Array.from(doc.getElementsByTagNameNS(TEI_NS, nome));
console.log("versi:", tutti("l").length, "luoghi:", tutti("app").length, "lezioni:", tutti("rdg").length);
for (const w of tutti("witness")) {
  console.log(w.getAttribute("xml:id"), "→", w.textContent);
}
for (const h of tutti("handNote")) {
  console.log(h.parentElement.localName, h.getAttribute("xml:id"), h.getAttribute("medium"));
}
console.log("del:", tutti("del").length, "nel body:", tutti("del").filter(d => d.closest("body") !== null).length);
```

```text
versi: 18 luoghi: 6 lezioni: 19
txt-c → Tc, Edizione critica
txt-1 → tb0, prima stesura del testo
txt-2 → tb1, intervento immediato su tb0
txt-3 → T1, interventi instaurativi su tb1
txt-4 → T2, interventi correttivi su T1
handDesc null null
handNotes pen1 inchiostro-nero
handNotes pen2 inchiostro-nero
del: 6 nel body: 4
```

Tre sorprese, che sono esattamente le trappole del mini-progetto:

1. **Le sigle.** Il testo di ogni `<witness>` comincia con la sigla (`Tc`, `tb0`, `T1`...) e
   continua, dopo una virgola, con la descrizione. Per avere la sigla basta tagliare alla
   prima virgola. E nota che `xml:id` e sigla sono **indipendenti**: le convenzioni
   dell'edizione lo dicono chiaramente, l'`xml:id` è posizionale (`txt-1`, `txt-2`... in
   ordine di comparsa), la sigla esprime il senso genetico. In AuIn2_2, per esempio,
   `txt-2` è `T1`, non `tb1`. Un programma non deve mai ricavare la sigla dal numero.
2. **I `<handNote>` sono tre, le mani due.** Il primo sta in `<handDesc>`, dentro la
   descrizione fisica del manoscritto: descrive la scrittura in generale e non ha
   `xml:id`. Le mani a cui puntano gli `@hand` sono quelle dichiarate in `<handNotes>`,
   nel `<profileDesc>`. In AuIn5 c'è solo quello di `<handDesc>`: AuIn5 non dichiara mani,
   e infatti non usa `@hand`.
3. **Non tutti i `<del>` sono interventi sul testo.** Sei in tutto, ma solo quattro nel
   `<body>`: gli altri due stanno nell'header, nella descrizione del contenuto
   (`<msItem>`), dove il curatore registra un titolo e un incipit cassati. Sono
   descrizione, non testo dell'edizione: la scheda conta solo quelli del `<body>`.
   `closest("body") !== null` è il modo più breve di chiedere «sta nel `<body>`?».

C'è una quarta cosa che si vede dal numero delle lezioni: 19 `<rdg>` per 6 luoghi. Nel
modello dell'edizione le lezioni identiche si accorpano (`wit="#txt-1 #txt-2 #txt-3"`),
quindi i `<rdg>` sono meno delle fasi moltiplicate per i luoghi; e alcuni sono **vuoti**
(`<rdg wit="#txt-3 #txt-4 #txt-c"/>`: in quelle fasi la parola non c'è). Ci servirà nella
settimana 6.

**Prova tu.** Nel terzo riquadro sostituisci `AuIn2` con `AuIn4` nell'indirizzo (anche
nel nome del file) e rieseguilo. Quante fasi ha «Il ritorno»? Le sue due mani usano lo
stesso mezzo?

## 3. Le fasi: dal `<listWit>` a `[{ id, sigla }]`

Per ogni `<witness>` si costruisce un piccolo oggetto. È un lavoro per `map` (settimana 2):

```js prova
const XML_NS = "http://www.w3.org/XML/1998/namespace";
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><front><div><listWit>
  <witness xml:id="txt-c">Tc, testo critico</witness>
  <witness xml:id="txt-1">Tb0, prima stesura</witness>
  <witness xml:id="txt-2">Tb1, correzioni nella stessa campagna (inchiostro)</witness>
  <witness xml:id="txt-3">T1, revisione a matita</witness>
</listWit></div></front></text></TEI>`, "application/xml");
const testimoni = Array.from(doc.getElementsByTagNameNS("http://www.tei-c.org/ns/1.0", "witness"));
const fasi = testimoni.map(w => ({
  id: w.getAttributeNS(XML_NS, "id"),
  sigla: w.textContent.split(",")[0].trim(),
}));
console.log(fasi);
console.log(fasi.map(f => f.sigla).join(" → "));
```

```text
[
  { id: "txt-c", sigla: "Tc" },
  { id: "txt-1", sigla: "Tb0" },
  { id: "txt-2", sigla: "Tb1" },
  { id: "txt-3", sigla: "T1" }
]
Tc → Tb0 → Tb1 → T1
```

Due dettagli di scrittura:

- `w => ({ ... })`: una funzione freccia che restituisce un oggetto va scritta con le
  **parentesi tonde** intorno alle graffe. Senza, JavaScript penserebbe che le graffe
  aprano il corpo della funzione, non un oggetto.
- `split(",")[0]` prende il pezzo prima della prima virgola; se la virgola non c'è,
  `split` restituisce un array con tutta la stringa, e `[0]` è tutta la stringa. Il `trim`
  toglie gli spazi intorno. Funziona quindi anche con `<witness xml:id="txt-1"> Tb0 </witness>`.

L'ordine dell'array è quello del `<listWit>`, cioè l'ordine dei `<witness>` nel file. Nel
modello dell'edizione è anche l'ordine delle fasi, con `Tc` in testa.

## 4. Le mani: solo quelle di `<handNotes>`

Per tenere solo le mani vere basta una condizione sul genitore: il `<handNote>` deve
stare in un `<handNotes>` e avere un `xml:id`. Il mezzo scrittorio sta in `@medium`, a
vocabolario chiuso nell'edizione (`inchiostro-nero`, `inchiostro-blu`, `matita-grigia`,
`dattiloscritto`; il file didattico usa un più semplice `matita`).

```js prova
const XML_NS = "http://www.w3.org/XML/1998/namespace";
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><teiHeader>
  <fileDesc><sourceDesc><msDesc><physDesc><handDesc>
    <handNote scribe="Attilio_Bertolucci" scope="major"><p>scrittura calligrafica</p></handNote>
  </handDesc></physDesc></msDesc></sourceDesc></fileDesc>
  <profileDesc><handNotes>
    <handNote xml:id="pen1" medium="inchiostro-nero"/>
    <handNote xml:id="pen2" medium="matita-grigia"/>
  </handNotes></profileDesc>
</teiHeader></TEI>`, "application/xml");
const mani = [];
for (const nota of doc.getElementsByTagNameNS("http://www.tei-c.org/ns/1.0", "handNote")) {
  const id = nota.getAttributeNS(XML_NS, "id");
  if (nota.parentElement.localName === "handNotes" && id !== null) {
    mani.push({ id: id, medium: nota.getAttribute("medium") });
  }
}
console.log(mani);
```

```text
[
  { id: "pen1", medium: "inchiostro-nero" },
  { id: "pen2", medium: "matita-grigia" }
]
```

Il `<handNote>` di `<handDesc>` è scartato. E se un `<handNote>` di `<handNotes>` non
avesse `@medium`? `getAttribute` darebbe `null`, e `null` finirebbe nell'oggetto: è
un'informazione onesta («il mezzo non è dichiarato»), meglio di una stringa inventata.

## 5. Gli interventi: tipo, mano, verso

Un intervento d'autore, per la scheda, è un `<add>` o un `<del>` del `<body>`. Di ciascuno
vogliamo sapere tre cose: il tipo, la mano (dal `@hand`, senza `#`) e il verso in cui sta
(dal `@n` del `<l>` che lo contiene, con `closest`). Con un piccolo oggetto per intervento,
una lista in ordine di documento:

```js prova
const TEI_NS = "http://www.tei-c.org/ns/1.0";
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><body><div type="poem">
  <head><app><rdg wit="#txt-3"><subst><del hand="#pen2">Nebbia</del><add hand="#pen2">Novembre</add></subst></rdg></app></head>
  <lg n="1"><l n="2">e <app><rdg wit="#txt-2"><subst><del hand="#pen1">l'albero</del><add hand="#pen1">il pioppo</add></subst></rdg></app> nudo</l></lg>
  <lg n="2"><l n="6">resta l'odore <app><rdg wit="#txt-2"><add hand="#pen1">buono</add></rdg></app> della legna:</l></lg>
</div></body></text></TEI>`, "application/xml");
const body = doc.getElementsByTagNameNS(TEI_NS, "body")[0];
const lista = [];
for (const el of body.getElementsByTagNameNS(TEI_NS, "*")) {
  if (el.localName === "add" || el.localName === "del") {
    const verso = el.closest("l");
    lista.push({
      tipo: el.localName,
      mano: el.getAttribute("hand").slice(1),
      verso: verso === null ? null : verso.getAttribute("n"),
    });
  }
}
for (const i of lista) console.log(i);
```

```text
{ tipo: "del", mano: "pen2", verso: null }
{ tipo: "add", mano: "pen2", verso: null }
{ tipo: "del", mano: "pen1", verso: "2" }
{ tipo: "add", mano: "pen1", verso: "2" }
{ tipo: "add", mano: "pen1", verso: "6" }
```

- `getElementsByTagNameNS(TEI_NS, "*")` sul `<body>`: tutti gli elementi TEI del corpo,
  in ordine; si tengono gli `add` e i `del`. (Con due ricerche separate, una per `add` e
  una per `del`, avresti prima tutte le aggiunte e poi tutte le cassature, e l'ordine del
  testo andrebbe perso.)
- `closest("l")` dà il verso, o `null` per il titolo, che non sta in un `<l>`.
- `getAttribute("hand").slice(1)` toglie il `#`. **Attenzione**: qui funziona perché ogni
  intervento dell'esempio ha il suo `@hand`. In AuIn5, che non usa `@hand`,
  `getAttribute("hand")` dà `null`, e `null.slice(1)` è il `TypeError` di lunedì. Nella
  funzione di stasera userai la tua `puntatori`, che con `null` restituisce `[]`: la mano
  è il primo elemento, se c'è, altrimenti `null`. E se un intervento avesse due mani
  (`hand="#pen1 #pen2"`), la prima.

### Contare per mano

Dalla lista si contano gli interventi per mano: un oggetto con una chiave per mano, e per
ciascuna un contatore di aggiunte e uno di cassature.

```js prova
const lista = [
  { tipo: "del", mano: "pen2", verso: null }, { tipo: "add", mano: "pen2", verso: null },
  { tipo: "del", mano: "pen1", verso: "2" }, { tipo: "add", mano: "pen1", verso: "2" },
  { tipo: "add", mano: "pen1", verso: "6" }, { tipo: "add", mano: null, verso: "9" },
];
const conti = {};
for (const intervento of lista) {
  const chiave = intervento.mano ?? "senza mano";
  if (conti[chiave] === undefined) {
    conti[chiave] = { add: 0, del: 0 };
  }
  conti[chiave][intervento.tipo] += 1;
}
console.log(conti);
```

```text
{
  pen2: { add: 1, del: 1 },
  pen1: { add: 2, del: 1 },
  "senza mano": { add: 1, del: 0 }
}
```

Riga per riga, dentro il ciclo:

- `intervento.mano ?? "senza mano"`: l'operatore `??` della settimana 2, «se il valore a
  sinistra è `null` o `undefined`, usa quello a destra». Gli interventi senza mano finiscono
  tutti sotto la chiave `"senza mano"` (con lo spazio: per questo nella stampa è fra
  virgolette).
- Se la mano non ha ancora un contatore (`conti[chiave] === undefined`), lo si crea, con
  i due conti a zero.
- `conti[chiave][intervento.tipo] += 1`: due quadre di fila. La prima prende l'oggetto della
  mano, la seconda il contatore giusto, `add` o `del`, perché `intervento.tipo` vale
  proprio `"add"` o `"del"`. `+= 1` aggiunge uno.

È il conteggio che nella settimana 7 diventerà un grafico a barre: per ogni mano, quante
aggiunte e quante cassature.

## 6. La scheda: mettere insieme i pezzi

La funzione finale, `schedaTEI`, chiama le altre e aggiunge i campi semplici. Un oggetto
letterale con nove proprietà, ciascuna calcolata con una riga. Due campi meritano una
parola.

**`collocazione`.** Lo hai visto martedì e nella lettura guidata: si prende l'`<idno>`
**figlio diretto** di `<msIdentifier>`, con `querySelector("msIdentifier > idno")`. In AuIn5
la differenza conta davvero: il primo `<idno>` del file sta in una nota dell'header
(`notesStmt`), dove il curatore cita la busta nel testo del commento, e dice «Busta II,
fascicolo 4»; la segnatura vera, nel `<msIdentifier>`, è «Busta II, fascicolo 4,5». Un
`querySelector("idno")` darebbe la prima, sbagliata, senza nessun errore. Il test su tutto
il catalogo se ne accorge.

**`mani`.** Qui non si contano i `<handNote>`, ma **quante volte ogni mano è usata**: per
ogni elemento del documento che ha un `@hand`, si prende la mano puntata (il primo
puntatore) e si aumenta il suo conto. Il conto comprende anche gli elementi che non sono
`<add>` o `<del>`: nel file didattico, il `<retrace>` del v. 11 (la «o» ripassata) ha
`hand="#pen1"`, e infatti la mano `pen1` è usata 6 volte, mentre gli interventi di `pen1`
sono 5. Lo schema è lo stesso del conteggio per mano, con un numero invece di un oggetto:

```js
const mani = {};
for (const el of doc.getElementsByTagName("*")) {
  const mano = puntatori(el.getAttribute("hand"))[0];
  if (mano !== undefined) {
    mani[mano] = (mani[mano] ?? 0) + 1;
  }
}
```

`puntatori(...)[0]` è il primo puntatore, oppure `undefined` se l'elemento non ha `@hand`
(il primo elemento di un array vuoto non c'è). `(mani[mano] ?? 0) + 1`: il conto attuale,
o zero se è la prima volta, più uno.

Gli altri campi sono una riga ciascuno, e te li lascio: c'è tutto nella tabella del
paragrafo 1.

## 7. Nel tuo codice: lo stesso lavoro in Python

Il repository dell'edizione ha uno script che fa quasi la stessa cosa:
[`build/catalogo.py`](https://github.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/blob/main/build/catalogo.py#L35-L54)
genera il catalogo degli autografi (`documentation/08-catalogo-autografi.md`) leggendo
l'header di ogni master TEI. Ecco l'inizio della sua funzione `scheda` (righe 35–41):

```python
def scheda(path: Path):
    r = etree.parse(str(path)).getroot()
    sigla = r.get(XML_ID) or path.stem
    titolo = txt(r.find(f".//{T}titleStmt/{T}title")) or "—"
    segnatura = txt(r.find(f".//{T}msIdentifier/{T}idno")) or "—"
    od = r.find(f".//{T}origin//{T}origDate")
    data = txt(od) if od is not None else txt(r.find(f".//{T}support//{T}date"))
```

Riga per riga, con la traduzione in JavaScript:

- Riga 36: apre il file e prende la radice. In JavaScript: `leggiXML(testo).documentElement`
  (con il testo che arriva da `fetch` o da un file scelto, settimane 5 e 8).
- Riga 37: `r.get(XML_ID)` è l'`xml:id` della radice, con il nome completo
  `{http://www.w3.org/XML/1998/namespace}id`; `or path.stem` usa il nome del file se manca.
  In JavaScript: `xmlId(radice) ?? nomeDelFile`.
- Riga 38: `r.find(".//titleStmt/title")` è un **percorso**: «un `<title>` figlio di un
  `<titleStmt>`, a qualsiasi profondità». È il nostro `querySelector("titleStmt > title")`:
  lo `/` di lxml corrisponde al `>` dei selettori, il `.//` iniziale allo spazio. La
  funzione `txt` (riga 28) è la nostra `normalizzaSpazi` applicata al testo:
  `re.sub(r"\s+", " ", "".join(e.itertext())).strip()`, cioè `textContent`, poi
  `replace(/\s+/g, " ")` e `trim()`: la stessa espressione regolare, in Python.
- Riga 39: la segnatura, con `msIdentifier/idno`: figlio **diretto**, come il nostro `>`.
  Lo script non cade nella trappola di AuIn5.
- Righe 40–41: la data dall'`<origDate>` dentro `<origin>`, e se manca, una riserva: la
  `<date>` del supporto. Il nostro esercizio è più semplice (il primo `<origDate>`, oppure
  `null`); se un giorno trovi un file senza `<origDate>`, la riserva di `catalogo.py` è
  una buona idea da copiare.

E più sotto (righe 49–52), due scelte diverse dalle nostre:

```python
    ns = [int(m.group()) for l in r.iter(T + "l")
          for m in [re.fullmatch(r"\d+", (l.get("n") or "").strip())] if m]
    versi = max(ns) if ns else "—"
    stratigrafie = sum(1 for w in r.iter(T + "witness") if (w.get(XML_ID) or "") != "txt-c")
```

- I versi: lo script non conta gli `<l>`, prende **il numero più alto** fra i `@n` che sono
  numeri interi. Sui file dell'edizione i due metodi danno lo stesso risultato; differiscono
  se un verso è numerato `5a`, o se mancano dei numeri. È una scelta da fare consapevolmente:
  il conto degli elementi dice quanti `<l>` sono codificati, il `@n` più alto dice fin dove
  arriva la numerazione.
- Le «stratigrafie»: i `<witness>` **escluso** `txt-c`, cioè le fasi redazionali senza il
  testo critico. Nella nostra scheda `fasi` li comprende tutti; le stratigrafie sono
  `fasi(doc).filter(f => f.id !== "txt-c").length`.

Stesso file, stessa struttura, stesse trappole: cambia solo il linguaggio. Python lo usi
per produrre il catalogo una volta, sul tuo computer o in GitHub Actions; JavaScript per
mostrarlo nella pagina, al lettore, nel momento in cui apre il file.

## 8. La pagina della scheda

Nella cartella del modulo c'è una pagina già pronta,
[`scheda.html`](scheda.html), che usa **le tue funzioni**: ti fa scegliere uno dei sette
file e mostra la sua scheda, le mani dichiarate e gli interventi per mano. Con il server
acceso, aprila all'indirizzo:

```text
http://localhost:8000/moduli/04-tei-nel-browser/scheda.html
```

Finché un esercizio non è scritto, la pagina lo dice («esercizio ancora da scrivere»);
quando i test di oggi passano, vedi la scheda completa. Prova AuIn5: nessuna mano
dichiarata, e 62 interventi tutti «senza mano». Aggiungendo `?soluzioni` in fondo
all'indirizzo la pagina usa le soluzioni invece dei tuoi esercizi. Aprila anche in VS Code:
è scritta con gli strumenti della settimana 3 (`createElement`, `textContent`, `append`),
più il caricamento del file che vedremo la settimana prossima.

## 9. Gli esercizi di oggi: il mini-progetto

Sezione G5 di `esercizi.js`. Le funzioni si usano l'una con l'altra, e usano quelle dei
giorni precedenti (`elementiTEI`, `xmlId`, `puntatori`, `normalizzaSpazi`): procedi in
ordine.

### Esercizio 1 · `fasi`

L'array `[{ id, sigla }]` dei `<witness>`, come nel paragrafo 3, ma con le tue funzioni:
`elementiTEI` per trovarli e `xmlId` per l'identificatore.

<details>
<summary>Suggerimento</summary>

```js
  return elementiTEI(doc, "witness").map(w => ({
    id: xmlId(w),
    sigla: w.textContent.split(",")[0].trim(),
  }));
```
</details>

### Esercizio 2 · `maniDichiarate`

L'array `[{ id, medium }]` dei `<handNote>` che stanno in un `<handNotes>` e hanno un
`xml:id` (paragrafo 4). Per AuIn5 deve dare `[]`; se manca `@medium`, `medium` è `null`.

<details>
<summary>Suggerimento 1</summary>

Un array vuoto, un `for...of` su `elementiTEI(doc, "handNote")`, un `if` con due
condizioni unite da `&&`, un `push` di un oggetto.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  const risultato = [];
  for (const nota of elementiTEI(doc, "handNote")) {
    if (nota.parentElement.localName === "handNotes" && xmlId(nota) !== null) {
      risultato.push({ id: xmlId(nota), medium: nota.getAttribute("medium") });
    }
  }
  return risultato;
```
</details>

### Esercizio 3 · `interventi`

L'array `[{ tipo, mano, verso }]` degli `<add>` e `<del>` del `<body>`, in ordine di
documento (paragrafo 5). La mano si ricava con `puntatori`, così un `@hand` mancante non
rompe niente.

```js
export function interventi(doc) {
  const body = elementiTEI(doc, "body")[0];
  const risultato = [];
  for (const el of body.getElementsByTagNameNS(TEI_NS, "*")) {
    if (___) {
      const mani = puntatori(___);
      const verso = el.closest("l");
      risultato.push({
        tipo: el.localName,
        mano: ___,
        verso: verso === null ? null : verso.getAttribute("n"),
      });
    }
  }
  return risultato;
}
```

<details>
<summary>Suggerimento 1</summary>

La condizione: il nome locale è `"add"` oppure `"del"` (`||`). A `puntatori` si passa il
valore di `@hand`, anche se è `null`. La mano è il primo elemento dell'array `mani`, se
l'array non è vuoto, altrimenti `null`: un operatore ternario sulla sua lunghezza.
</details>

<details>
<summary>Suggerimento 2</summary>

I tre buchi sono: `el.localName === "add" || el.localName === "del"`,
`el.getAttribute("hand")`, `mani.length > 0 ? mani[0] : null`.
</details>

### Esercizio 4 · `perMano`

Riceve la lista prodotta da `interventi` e restituisce i conti per mano, come nel
paragrafo 5: `{ pen1: { add: 3, del: 2 }, ... }`, con la chiave `"senza mano"` per gli
interventi senza mano. Con una lista vuota, `{}`.

<details>
<summary>Suggerimento</summary>

È il secondo riquadro del paragrafo 5, messo in una funzione che riceve `lista` e alla
fine fa `return conti`. Riscrivilo tu, riga per riga, invece di copiarlo: è un modo di
contare che userai spesso.
</details>

### Esercizio 5 · `schedaTEI`

La scheda completa, con i nove campi del paragrafo 1, nello stesso ordine e con gli stessi
nomi del catalogo. Il test più importante la confronta con `CATALOGO` per **tutti e sette**
i file: se fallisce, il messaggio dice per quale file, e mostra le due schede, quella
attesa e la tua, una sopra l'altra. Cerca il campo che cambia.

```js
export function schedaTEI(doc) {
  const radice = doc.documentElement;
  const titolo = doc.querySelector("titleStmt > title");
  const data = elementiTEI(doc, "origDate")[0];
  const idno = doc.querySelector(___);
  const lista = interventi(doc);
  const mani = {};
  // ... il conteggio delle mani del paragrafo 6 ...
  return {
    id: ___,
    titolo: titolo === null ? null : normalizzaSpazi(titolo.textContent),
    data: data === undefined ? null : normalizzaSpazi(data.textContent),
    collocazione: ___,
    versi: ___,
    luoghi: ___,
    fasi: fasi(doc),
    interventi: {
      add: lista.filter(i => i.tipo === "add").length,
      del: ___,
    },
    mani,
  };
}
```

`mani,` da solo, nell'ultima riga, è un'abbreviazione: in un oggetto letterale vuol dire
`mani: mani` (una proprietà con lo stesso nome della variabile).

<details>
<summary>Suggerimento 1</summary>

`id` è l'`xmlId` della radice. Per `collocazione`, rileggi il paragrafo 6: il selettore
con `>`, e poi la stessa forma di `titolo`. `versi` e `luoghi` sono la lunghezza di due
`elementiTEI`. Il conteggio delle mani è il blocco di codice del paragrafo 6, da incollare
al posto del commento.
</details>

<details>
<summary>Suggerimento 2</summary>

I buchi sono: `"msIdentifier > idno"`, `xmlId(radice)`,
`idno === null ? null : normalizzaSpazi(idno.textContent)`,
`elementiTEI(doc, "l").length`, `elementiTEI(doc, "app").length`,
`lista.filter(i => i.tipo === "del").length`.

Il test del catalogo si ferma al primo file che non corrisponde, e lo nomina. Se nomina
AuIn5, controlla `collocazione`; se nomina AuIn1 e la differenza è in `interventi`,
controlla che gli interventi vengano dal `<body>` e non da tutto il documento (AuIn1,
AuIn2 e AuIn2_2 hanno dei `<del>` nell'header).
</details>

Verifica nella pagina [Verifica degli esercizi](../../verifica.html): «Settimana 4 · Il TEI
nel browser», «giorno 5». Poi apri `scheda.html` e guarda il risultato.

## 10. Ripasso della settimana

In cinque giorni sei passato da una stringa a una scheda di catalogo. Ecco gli strumenti,
con il loro equivalente in lxml (settimana 5 del corso Python), da tenere come
promemoria:

| Che cosa | JavaScript (DOM) | Python (lxml) |
|---|---|---|
| dalla stringa all'albero | `new DOMParser().parseFromString(t, "application/xml")` | `etree.fromstring(t)` |
| file non ben formato | nessun errore: c'è un `<parsererror>` | `XMLSyntaxError` |
| la radice | `doc.documentElement` | `albero.getroot()` |
| i figli elemento | `el.children` (solo elementi) | `list(el)` (anche commenti) |
| nome senza prefisso | `el.localName` | `etree.QName(el).localname` |
| namespace | `el.namespaceURI` | dentro `el.tag`, fra graffe |
| tutti i discendenti con un nome | `getElementsByTagNameNS(TEI_NS, "l")` | `el.iter(q("l"))` |
| ricerca con struttura | `querySelector("msIdentifier > idno")` | `find(".//tei:msIdentifier/tei:idno", NS)` |
| un attributo | `getAttribute("n")` → stringa o `null` | `el.get("n")` → stringa o `None` |
| `xml:id` | `getAttribute("xml:id")` funziona; meglio `getAttributeNS(XML_NS, "id")` | solo `el.get("{...XML...}id")` |
| il testo | nodi di testo, figli e fratelli | `.text` e `.tail` |
| tutto il testo | `el.textContent` | `"".join(el.itertext())` |
| salire | `parentElement`, `closest("l")` | `getparent()`, ciclo o XPath `ancestor::` |
| fratelli | `nextElementSibling`, `previousElementSibling` | `getnext()`, `getprevious()` |
| togliere un elemento | `el.remove()` (il testo dopo resta) | `parent.remove(el)` (la coda se ne va) |

Le tre idee da portare via:

1. **Controlla sempre il `<parsererror>`** subito dopo `parseFromString`: il browser non ti
   avvisa da solo. La tua `leggiXML` lo fa per te.
2. **Il namespace**: cerca con `getElementsByTagNameNS` quando devi contare giusto; usa
   `querySelector` sui file dell'edizione quando ti serve la struttura, scrivendo i nomi con
   le maiuscole esatte.
3. **Il testo è fatto di nodi**: `textContent` prende tutto (lezioni, note, rientri); per
   scegliere, si visita l'albero con una funzione ricorsiva sui `childNodes`. Nessuna coda
   da ricordare.

La settimana prossima impari a caricare i file da solo, con `fetch` e `async`: le due righe
«magiche» della lettura guidata. Dopo, nella settimana 6, userai tutto quello che hai
costruito qui (`elementiTEI`, `puntatori`, `risolvi`, la visita ricorsiva) per ricostruire
il testo di ogni fase.

### Verifica

1. Perché `fasi` non deve ricavare la sigla dal numero dell'`xml:id`?
2. In AuIn2 ci sono sei `<del>`, ma la scheda dice 4: perché?
3. Perché `querySelector("idno")` darebbe la collocazione sbagliata per AuIn5?
4. Nel file didattico la mano `pen1` è usata 6 volte, ma `perMano` le attribuisce 5
   interventi. Dove sta la differenza?

<details>
<summary>Risposte</summary>

1. Perché nel modello dell'edizione `xml:id` e sigla sono indipendenti: l'`xml:id` è
   posizionale, la sigla esprime il senso genetico. In AuIn2_2, `txt-2` è `T1`.
2. Perché due stanno nell'header, nella descrizione del contenuto (`<msItem>`): registrano
   un titolo e un incipit cassati, ma non sono interventi sul testo dell'edizione. La
   scheda conta solo quelli del `<body>`.
3. Perché il primo `<idno>` del file sta in una nota dell'header, non nel
   `<msIdentifier>`. La segnatura è l'`<idno>` figlio diretto di `<msIdentifier>`.
4. Nel `<retrace>` del v. 11, che ha `hand="#pen1"` ma non è né un `<add>` né un `<del>`.
</details>

### Diario della settimana

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 4 · G5», e poi
rileggi le righe della settimana: c'è qualcosa che lunedì non era chiaro e adesso lo è? E
qualcosa che è ancora confuso (i nodi di testo? la ricorsione?) da riprendere prima della
settimana 6? Segnalo: è la settimana in cui servirà tutto.
