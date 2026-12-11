# Settimana 8 · Giorno 3 · Aprire un file dal computer

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- perché un file scelto con `<input type="file">` **non lascia il tuo computer**, e come
  controllarlo da te;
- usare `<input type="file">`, l'evento `change` e l'elenco `input.files`, e che cosa c'è
  dentro un oggetto `File`;
- leggerne il contenuto con `await file.text()` (e riconoscere il modo vecchio, `FileReader`);
- trasformare il testo in un documento TEI controllato, con errori che dicono **quale**
  file e **che cosa** non va;
- far entrare un file aperto dal computer nel catalogo del visualizzatore;
- (facoltativo) accettare un file trascinato nella pagina.

È il giorno per cui il visualizzatore esiste. Gli specimen pubblici hanno il testo
oscurato, perché il testo di Bertolucci è protetto e non può stare in un repository
pubblico. I file **integrali** stanno sul tuo computer, nello strato privato
dell'edizione. Oggi il visualizzatore impara ad aprirli **da lì**, senza che il testo
venga caricato da nessuna parte.

---

## 1. Dove va un file quando lo «apri» in una pagina web

La parola «caricare» inganna. Quando su un sito qualsiasi scegli un file con il
pulsante «Sfoglia…», di solito il file viene **spedito** al server del sito: è un
*upload*. Ma la spedizione non la fa il pulsante. La fa il codice della pagina, con
una richiesta di rete esplicita (un modulo HTML che si invia, o un `fetch` con il file
dentro).

Il pulsante da solo fa una cosa molto più modesta: chiede al sistema operativo la
finestra di scelta del file e, quando hai scelto, dà alla pagina il **permesso di
leggere quel file e nient'altro**. Il codice della pagina, che gira nel tuo browser, sul
tuo computer, può allora leggerne il contenuto e farci quello che vuole: analizzarlo,
disegnarlo. Se il codice non contiene nessuna richiesta che spedisce il file, il file
non va da nessuna parte.

Il visualizzatore fa esattamente questo: legge il file, lo analizza con `DOMParser`, ne
ricostruisce le fasi, e lo tiene **in memoria** finché la scheda del browser resta
aperta. Non c'è nessun `fetch` che lo spedisce: puoi verificarlo cercando `fetch` in
`app.js` (lo troverai solo dove si leggono il catalogo e gli specimen del corso). E puoi
verificarlo anche guardando: in Edge, F12, scheda **Rete** (o *Network*), poi apri un
file dal computer. Nella lista delle richieste non compare niente di nuovo.

Questo vale anche quando il visualizzatore sarà pubblicato su GitHub Pages (domani): la
**pagina** arriva da internet, ma il **file** che apri resta sul tuo computer. È la
stessa idea della pagina web di manink, che analizza le immagini dei manoscritti nel
browser senza spedirle (lo dice il commento in cima al suo workflow `pagina.yml`).

> **Fidarsi del codice.** «Il file non lascia il computer» è vero perché il codice è tuo e
> puoi leggerlo. Una pagina di altri potrebbe spedirlo senza dirlo. Per i file integrali
> usa solo il tuo visualizzatore, o una pagina di cui hai letto il codice.

## 2. Il pulsante: `<input type="file">`

Nell'HTML del visualizzatore c'è:

```html
<label class="pulsante-file">Apri un file TEI dal computer
  <input type="file" id="apri-file" accept=".xml,.tei,application/xml,text/xml" multiple>
</label>
```

- **`type="file"`** fa di un `<input>` il pulsante di scelta dei file;
- **`accept`** suggerisce alla finestra di scelta quali file mostrare: estensioni
  (`.xml`, `.tei`) e tipi (`application/xml`). È solo un suggerimento: chi sceglie può
  comunque passare a «Tutti i file». Per questo il codice dovrà controllare lo stesso
  che il file sia davvero TEI;
- **`multiple`** permette di sceglierne più d'uno insieme;
- il `<label>` intorno fa sì che un clic su tutta la scritta apra la scelta. Il CSS
  nasconde l'`<input>` vero (che ogni browser disegna a modo suo, in genere bruttino) e
  dà al `<label>` l'aspetto di un pulsante.

Quando hai scelto, l'`<input>` riceve l'evento **`change`** (settimana 3), e la sua
proprietà **`files`** contiene i file scelti: un elenco simile a un array, con
`length` e gli indici, su cui si può fare `for...of`. Ogni elemento è un oggetto
**`File`**. Prova qui: premi **Esegui**, poi usa il pulsante che compare sotto per
scegliere un file qualsiasi dal tuo computer, per esempio `esempio.xml` dalla cartella
`dati/`.

```js prova
const input = document.createElement("input");
input.type = "file";
palco.append(input);
input.addEventListener("change", async () => {
  for (const file of input.files) {
    console.log(file.name, file.size, file.type);
    const testo = await file.text();
    console.log(testo.slice(0, 60));
  }
});
console.log("Scegli un file con il pulsante qui sotto.");
```

```text
Scegli un file con il pulsante qui sotto.
```

Subito compare solo quella riga. Dopo che hai scelto `esempio.xml` compaiono il nome,
la dimensione in byte e il tipo (`esempio.xml 6868 text/xml`, o un numero vicino) e le
prime 60 lettere del file: `<?xml version="1.0" encoding="UTF-8"?>` e l'inizio del
commento. Nessuna di queste informazioni è uscita dal browser.

Le proprietà di un `File` che ti servono:

| Proprietà | Che cos'è | Esempio |
|---|---|---|
| `name` | il nome del file, senza le cartelle | `"esempio.xml"` |
| `size` | la dimensione in byte | `6868` |
| `type` | il tipo dichiarato, se il sistema lo sa (può essere `""`) | `"text/xml"` |
| `lastModified` | quando è stato modificato, in millisecondi dal 1970 | `1765440000000` |

Il percorso completo (`/Users/.../Bertolucci/AuIn2.xml`) la pagina **non** lo sa: è
un'altra protezione del browser. Sa il nome, non dove sta.

## 3. Leggere il contenuto: `await file.text()`

Leggere un file dal disco richiede tempo (poco, ma non zero), e quindi è
un'operazione **asincrona**, come `fetch` (settimana 5). Il modo moderno è il metodo
`text()` del file, che restituisce una `Promise` con tutto il contenuto come stringa:

```js
const testo = await file.text();
```

Una riga. Il testo arriva decodificato in UTF-8, che è la codifica dei file
dell'edizione (lo dichiarano nella prima riga: `encoding="UTF-8"`).

### Il modo vecchio: `FileReader`

Nel codice scritto qualche anno fa (e in molto codice generato dall'AI, che ha imparato
da quel codice) troverai invece `FileReader`. Funziona con una funzione richiamata
(*callback*, settimana 5) invece che con una promessa:

```js prova
const file = new File(['<TEI xmlns="http://www.tei-c.org/ns/1.0"/>'], "prova.xml", { type: "text/xml" });
console.log(file.name, file.size);
const lettore = new FileReader();
lettore.onload = () => console.log("letto:", lettore.result);
lettore.readAsText(file);
console.log("lettura avviata");
```

```text
prova.xml 42
lettura avviata
letto: <TEI xmlns="http://www.tei-c.org/ns/1.0"/>
```

(Qui il file lo costruisco nel codice con `new File([contenuto], nome, opzioni)`, per non
doverne scegliere uno a ogni esecuzione.) Guarda l'ordine delle righe: «lettura avviata»
viene **prima** di «letto»: `readAsText` fa partire la lettura e torna subito; il
risultato arriva dopo, quando il browser chiama `onload`. È il comportamento asincrono
della settimana 5, scritto nello stile di prima delle promesse. `file.text()` fa la
stessa cosa, ma si legge dall'alto in basso con `await`. Quando trovi `FileReader` in un
codice da rivedere, sai che cosa fa; quando scrivi codice nuovo, usa `text()`.

## 4. Dal testo al documento, con i controlli

Una volta che hai il testo, il resto lo sai fare dalla settimana 4: `DOMParser`. Ma un
file scelto dal computer può essere **qualsiasi cosa**: un TEI buono, un TEI con un
errore di battitura che oXygen non ha ancora visto, un file XML di un altro tipo, un PDF
scelto per sbaglio. Il visualizzatore deve dire con chiarezza che cosa non va, e
**quale** file.

Il primo controllo è la buona formazione. Ricordi: `DOMParser` non lancia errori,
mette nel documento un elemento `<parsererror>`.

```js prova
const rotto = '<TEI xmlns="http://www.tei-c.org/ns/1.0"><l>verso</lg></TEI>';
const doc = new DOMParser().parseFromString(rotto, "application/xml");
console.log(doc.getElementsByTagName("parsererror").length);
```

```text
1
```

Il testo dentro `<parsererror>` spiega l'errore, ma ogni browser lo scrive a modo suo, e
Edge ci aggiunge un preambolo («This page contains the following errors:») e una coda
(«Below is a rendering of the page up to the first error.»). In `tei.js` c'è già una
funzione che tiene solo la parte utile, `erroreDiParsing(doc)`: restituisce `null` se il
documento è ben formato, altrimenti una riga come questa (in Edge, per
`esempio-rotto.xml`):

```text
error on line 86 at column 65: Unexpected closing tag: {http://www.tei-c.org/ns/1.0}lg != {http://www.tei-c.org/ns/1.0}l
```

«Errore alla riga 86, colonna 65: tag di chiusura inatteso, `lg` invece di `l`»: con
questo apri il file in VS Code o in oXygen e vai dritto alla riga.

Il secondo controllo: il documento è **TEI**? Un XML ben formato può essere un foglio
XHTML, un file SVG, un TEI scritto dimenticando il namespace. Si guarda la radice, con il
nome locale e il namespace della settimana 4:

```js prova
const TEI_NS = "http://www.tei-c.org/ns/1.0";
const prove = ['<TEI xmlns="http://www.tei-c.org/ns/1.0"/>',
               '<TEI/>',
               '<html xmlns="http://www.w3.org/1999/xhtml"/>'];
for (const testo of prove) {
  const radice = new DOMParser().parseFromString(testo, "application/xml").documentElement;
  console.log(radice.localName, radice.namespaceURI, radice.localName === "TEI" && radice.namespaceURI === TEI_NS);
}
```

```text
TEI http://www.tei-c.org/ns/1.0 true
TEI null false
html http://www.w3.org/1999/xhtml false
```

Il secondo caso è il più insidioso: un `<TEI>` **senza** namespace ha il nome giusto ma
nessun namespace (`null`), e per tutto il codice di `tei.js` (che cerca con
`getElementsByTagNameNS` nel namespace TEI) sarebbe un documento vuoto. Meglio dirlo
subito: «non è un file TEI».

### Errori che dicono quale file

L'esercizio di oggi, `leggiFileTEI`, mette insieme tutto: legge il testo, controlla la
buona formazione, controlla la radice, e restituisce il documento. Quando qualcosa non
va, **lancia** un errore il cui messaggio comincia con il nome del file:

```text
esempio-rotto.xml non è XML ben formato: error on line 86 at column 65: ...
pagina.xml non è un file TEI
```

Perché lanciare, invece di restituire `null` o un messaggio? Perché la funzione è
`async`: un errore lanciato dentro una funzione `async` diventa una promessa **rifiutata**,
e chi la chiama con `await` dentro un `try` lo riceve nel suo `catch`. È quello che fa
`app.js` in `apriFile`:

```js
let doc;
try {
  doc = await es.leggiFileTEI(file);
} catch (e) {
  if (e?.message === "tocca a te") return;
  await cambia({ errore: e.message });
  return;
}
```

Il messaggio dell'errore finisce nello stato (la chiave `errore` di lunedì), e `disegna`
lo mostra in un riquadro rosso al posto della scheda. Il messaggio lo scrivi tu,
nell'esercizio: è l'unica cosa che vedrà chi ha scelto il file sbagliato, e deve bastare
a capire che cosa fare.

> **Se vieni da Python.** È lo schema di `leggi_tei` della
> [settimana 6 del corso Python](https://luciano-longo77.github.io/corso-python-filologia/#05-script-come-strumento/giorno-4):
> un'eccezione con un messaggio che nomina il file, sollevata nel punto in cui si
> scopre il problema e gestita nel punto in cui si sa che cosa farne. `throw new Error(...)`
> è `raise ValueError(...)`; `try`/`catch` è `try`/`except`.

### Un file «finto» per i test

I test di `leggiFileTEI` non scelgono file veri: nessuno può premere «Sfoglia…» dentro un
test. Passano invece un oggetto **che si comporta come** un `File`, cioè che ha `name` e
un metodo `text()` che restituisce una promessa:

```js prova
const finto = { name: "esempio.xml", text: async () => "<TEI xmlns='http://www.tei-c.org/ns/1.0'/>" };
const testo = await finto.text();
console.log(finto.name, testo.length);
```

```text
esempio.xml 42
```

La tua funzione non se ne accorge, e va bene così: usa solo `file.name` e
`await file.text()`, e tutti e due ci sono. In JavaScript conta che cosa un oggetto **sa
fare**, non come si chiama il suo tipo. (Lo stesso principio permetterà, domani, di
provare le preferenze con un `localStorage` finto.)

## 5. Il file entra nel catalogo

Un file aperto dal computer deve comparire nella colonna di sinistra, accanto agli
specimen, e funzionare come loro: hash, fasi, note, grafici. Il catalogo del
visualizzatore è un array di **voci** (gli oggetti di `catalogo.json`), quindi serve una
voce anche per il file nuovo. È il lavoro di `voceDaDocumento(doc, nomeFile)`, che usa le
funzioni di `tei.js`:

```js
const m = metadati(doc);        // { id, titolo, incipit, explicit, data, collocazione }
fasi(doc);                      // [{ id, sigla, descrizione }]
contaNelTesto(doc, "l");        // quanti <l> nel <text>
```

Alcune scelte da notare:

- **l'id è `"locale-"` più il nome del file**, non l'`xml:id` del `<TEI>`. Il tuo file
  integrale di «Amore» ha `xml:id="AuIn2"`, come lo specimen del catalogo: se usassimo
  quello, i due si confonderebbero, e il visualizzatore potrebbe mostrarti lo specimen
  oscurato credendo che sia il tuo file. Con il prefisso le due voci restano distinte, e
  l'hash dice da dove viene il testo: `#locale-AuIn2.xml/txt-3`;
- **le fasi senza descrizione**: il catalogo del corso le ha come `{ id, sigla }`. Per
  togliere una chiave da ogni oggetto di un array, `map` con la destrutturazione nei
  parametri (il riquadro qui sotto);
- **il titolo può mancare**: in un file appena cominciato `metadati(doc).titolo` è `""`.
  Allora si usa il nome del file, con `||`: `m.titolo || nomeFile`;
- **`locale: true`** distingue queste voci dalle altre. Lunedì l'hai usato in
  `disegnaCatalogo` per scrivere «dal tuo computer».

Ecco il passaggio delle fasi, da provare:

```js prova
const fasi = [{ id: "txt-c", sigla: "Tc", descrizione: "testo critico" },
              { id: "txt-1", sigla: "Tb0", descrizione: "prima stesura" }];
console.log(fasi.map(({ id, sigla }) => ({ id, sigla })));
```

```text
[{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" }]
```

`({ id, sigla })` a sinistra della freccia prende dall'oggetto le due chiavi; a destra,
`({ id, sigla })` fra parentesi tonde costruisce un oggetto nuovo con quelle due. Le
tonde servono: senza, JavaScript leggerebbe le graffe come il corpo della funzione.

Dopo che `voceDaDocumento` ha fatto il suo lavoro, `app.js` mette voce e documento in
due `Map` (settimana 2), `locali` e `documenti`, e porta l'hash sul file nuovo:

```js
locali.set(voce.id, { ...voce, byte: file.size });
documenti.set(voce.id, doc);
```

Lo spread, ancora: alla voce si aggiunge la dimensione del file, che `voceDaDocumento` non
conosce (riceve il documento, non il file). La scheda la mostrerà con la tua
`dimensioneLeggibile`.

## 6. Quanto è grande: `dimensioneLeggibile`

Una cifra come `48213` si legge male. Si preferisce «48,2 kB». Le regole:

- sotto i 1000 byte, i byte: `"812 byte"`;
- sotto il milione, i kilobyte con un decimale: `"48,2 kB"`;
- altrimenti i megabyte con un decimale: `"1,2 MB"`.

Due strumenti: **`toFixed(1)`** arrotonda un numero a una cifra decimale e lo
restituisce come **stringa**; e siccome in italiano i decimali vogliono la virgola,
`replace(".", ",")`.

```js prova
const byte = 48213;
console.log(byte / 1000);
console.log((byte / 1000).toFixed(1));
console.log((byte / 1000).toFixed(1).replace(".", ","));
console.log((6000 / 1000).toFixed(1));
```

```text
48.213
48.2
48,2
6.0
```

L'ultima riga mostra che `toFixed(1)` scrive **sempre** un decimale, anche quando è zero:
`"6,0 kB"`. È voluto: le cifre di una colonna restano allineate.

> **Mille o 1024?** Un kilobyte, a rigore, sono 1000 byte; la tradizione informatica ne
> contava 1024 (e Windows lo fa ancora, scrivendo «KB»). macOS e la maggior parte dei
> siti usano 1000. Qui usiamo 1000: è più semplice da controllare a mente, e la
> differenza (il 2,4%) non cambia niente per capire quanto è grande un file.

## 7. Trascinare un file nella pagina (facoltativo)

Molte pagine permettono di trascinare un file dalla cartella direttamente sulla
finestra. Il visualizzatore lo fa, e il codice è in fondo ad `app.js`:

```js
document.addEventListener("dragover", e => e.preventDefault());
document.addEventListener("drop", e => {
  e.preventDefault();
  ...
  if (e.dataTransfer?.files.length) apriFile(e.dataTransfer.files);
});
```

(Ho tolto con `...` le righe che mostrano e nascondono il riquadro «Rilascia qui».)

- **`dragover`** arriva di continuo mentre trascini qualcosa sopra la pagina. Il
  comportamento predefinito del browser è **rifiutare** il rilascio; `preventDefault()`
  dice «qui si può rilasciare»;
- **`drop`** arriva quando lasci il tasto del mouse. Anche qui serve `preventDefault()`:
  senza, il browser farebbe la cosa predefinita con un file rilasciato, cioè **aprirlo**
  al posto della pagina (vedresti l'XML grezzo, e il visualizzatore sparirebbe);
- i file rilasciati sono in **`e.dataTransfer.files`**: lo stesso tipo di elenco di
  `input.files`. Per questo la stessa funzione `apriFile` serve per tutti e due i gesti.

Provalo con il visualizzatore finito: trascina `esempio.xml` dalla finestra della cartella
alla pagina.

## 8. E dopo un ricaricamento?

Apri un file dal computer, poi ricarica la pagina (F5). L'hash dice ancora
`#locale-due-componimenti.xml/txt-c`, ma il file non c'è più: la pagina lo teneva solo
in memoria, e ricaricare cancella la memoria. Il visualizzatore lo spiega: «era stato
aperto dal tuo computer: dopo un ricaricamento della pagina non c'è più (non è stato
salvato da nessuna parte)». Basta riaprirlo.

Si potrebbe salvare il testo da qualche parte nel browser per ritrovarlo, ma non lo
facciamo, apposta. Domani vedrai `localStorage`, che conserva dati fra una visita e
l'altra: è comodo per le preferenze, ma un testo integrale lì dentro resterebbe nel
profilo del browser a tempo indeterminato, anche dopo che hai chiuso la pagina e
dimenticato di averlo aperto. Per un testo protetto, «non resta niente» è la proprietà
migliore.

## 9. Nel tuo codice

Il [visualizzatore dell'indice d'impatto](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L93)
apre i file dal computer. Riga 93, l'HTML:

```html
<label class="file"><span class="btn btn-p">Apri teiText.xml</span><input type="file" id="file" accept=".xml,.tei,text/xml"></label>
```

È lo stesso schema del nostro: `<label>` che fa da pulsante, `accept` con estensioni e
tipo. Riga 267, il JavaScript, tutto su una riga:

```js
document.getElementById("file").addEventListener("change",e=>{const f=e.target.files[0]; if(!f)return; const r=new FileReader(); r.onload=()=>parse(r.result); r.readAsText(f); e.target.value="";});
```

Andata a capo, si legge così:

```js
document.getElementById("file").addEventListener("change", e => {
  const f = e.target.files[0];          // il primo file scelto
  if (!f) return;                       // se hai annullato la scelta, niente
  const r = new FileReader();           // il modo vecchio di leggere
  r.onload = () => parse(r.result);     // quando ha letto, analizza il testo
  r.readAsText(f);
  e.target.value = "";                  // svuota l'input: si potrà riaprire lo stesso file
});
```

- L'ultima riga è una finezza giusta, che anche il nostro `app.js` usa: se l'`<input>`
  conserva il file scelto, scegliere **di nuovo lo stesso** file non produce un
  `change`, e il file corretto in oXygen non verrebbe ricaricato.
- `parse` (riga 136) controlla il `parsererror` e, se c'è, mostra un `alert("XML non
  valido o non ben formato.")`: il controllo c'è, ma il messaggio non dice né quale file
  né dove sta l'errore. È il punto in cui `erroreDiParsing` farebbe la differenza.
- Non c'è un controllo che il documento sia TEI: un XML qualsiasi passa, e la pagina dirà
  «Nessuna `<fs>` d'indice trovata», che è vero ma non aiuta a capire che hai aperto il
  file sbagliato.

E in [manink](https://github.com/luciano-longo77/manink-manoscritti/blob/main/web/index.html#L237-L243)
(`web/index.html`, righe 237-243) c'è il trascinamento, con un dettaglio in più:

```js
const zona = $("#zona"), scelta = $("#sceltaFile");
zona.onclick = () => scelta.click();
zona.onkeydown = e => { if (e.key === "Enter" || e.key === " ") scelta.click(); };
scelta.onchange = () => { aggiungi(scelta.files); scelta.value = ""; };
["dragenter", "dragover"].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.add("sopra"); }));
["dragleave", "drop"].forEach(ev => zona.addEventListener(ev, e => { e.preventDefault(); zona.classList.remove("sopra"); }));
zona.addEventListener("drop", e => aggiungi(e.dataTransfer.files));
```

- Riga 238: un clic sulla zona di rilascio apre la scelta dei file, chiamando `click()`
  sull'`<input>` nascosto.
- Riga 239: lo stesso con la tastiera (Invio o spazio), per chi non usa il mouse: è
  accessibilità fatta bene.
- Riga 240: di nuovo `scelta.value = ""` dopo aver preso i file.
- Righe 241-243: `preventDefault` su tutti gli eventi di trascinamento, una classe
  `sopra` per evidenziare la zona, e la stessa funzione `aggiungi` per i file scelti e
  per quelli rilasciati. È il nostro `apriFile`.

Più avanti, alla riga 380, manink legge un file di parametri proprio con
`await tomlFile.text()`, il modo moderno.

## 10. Gli esercizi di oggi

Sezione `G3` di `esercizi.js`.

### Esercizio 1 · `dimensioneLeggibile`

Le tre fasce del paragrafo 6. Tre `if` (o due `if` e un `return` finale), con un
template literal per ciascun caso.

<details>
<summary>Suggerimento</summary>

```js
  if (byte < 1000) return `${byte} byte`;
  if (byte < 1000000) return `${(byte / 1000).toFixed(1).replace(".", ",")} kB`;
  return `${(byte / 1000000).toFixed(1).replace(".", ",")} MB`;
```
</details>

### Esercizio 2 · `leggiFileTEI`

Una funzione `async` (la firma è già scritta così). Quattro passi:

1. `const testo = await file.text();`
2. il documento, con `new DOMParser().parseFromString(testo, "application/xml")`;
3. se `erroreDiParsing(doc)` non è `null`, lancia un errore con il messaggio
   «NOMEFILE non è XML ben formato: SPIEGAZIONE»;
4. se la radice non ha nome locale `"TEI"` **e** namespace `TEI_NS`, lancia
   «NOMEFILE non è un file TEI»; altrimenti restituisci il documento.

`erroreDiParsing` e `TEI_NS` sono già importati in cima al file, da `tei.js`.

<details>
<summary>Suggerimento 1</summary>

Per il punto 3:

```js
  const spiegazione = erroreDiParsing(doc);
  if (spiegazione !== null) {
    throw new Error(`${file.name} non è XML ben formato: ${spiegazione}`);
  }
```

Il punto 4 è il terzo riquadro del paragrafo 4, rovesciato: la condizione per lanciare
è `radice.localName !== "TEI" || radice.namespaceURI !== TEI_NS`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  const testo = await file.text();
  const doc = new DOMParser().parseFromString(testo, "application/xml");
  const spiegazione = erroreDiParsing(doc);
  if (spiegazione !== null) {
    throw new Error(`${file.name} non è XML ben formato: ${spiegazione}`);
  }
  const radice = doc.documentElement;
  if (radice.localName !== "TEI" || radice.namespaceURI !== TEI_NS) {
    throw new Error(`${file.name} non è un file TEI`);
  }
  return doc;
```
</details>

### Esercizio 3 · `voceDaDocumento`

Dal documento a una voce come quelle del catalogo (paragrafo 5): `id`, `file`, `titolo`,
`data`, `fasi`, `versi`, `luoghi`, `locale`. Un test confronta la voce di `esempio.xml`
con quella del catalogo del corso: titolo, data, fasi, versi e luoghi devono essere
**identici**. Un altro usa `dati/due-componimenti.xml`, il file di prova del modulo (due
componimenti inventati, con la forma di un file integrale: più `<div>`, versi dentro i
`<rdg>`, `<rdg>` vuoti, nessun `@varSeq`).

<details>
<summary>Suggerimento 1</summary>

Comincia con `const m = metadati(doc);`, poi `return { ... }` con le otto chiavi. Versi e
luoghi: `contaNelTesto(doc, "l")` e `contaNelTesto(doc, "app")`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  const m = metadati(doc);
  return {
    id: "locale-" + nomeFile,
    file: nomeFile,
    titolo: m.titolo || nomeFile,
    data: m.data,
    fasi: fasi(doc).map(({ id, sigla }) => ({ id, sigla })),
    versi: contaNelTesto(doc, "l"),
    luoghi: contaNelTesto(doc, "app"),
    locale: true,
  };
```
</details>

**Come verificare.** Pagina di verifica, «Settimana 8», «giorno 3». Poi nel visualizzatore
(senza `?soluzioni`) premi «Apri un file TEI dal computer» e scegli
`moduli/08-visualizzatore/dati/due-componimenti.xml`: compare nel catalogo come
«Due fogli · dal tuo computer», con la scheda che dice la dimensione e la provenienza.
Poi prova `dati/esempio-rotto.xml`: deve comparire il riquadro rosso con il tuo
messaggio. E se hai a portata di mano un tuo file integrale, aprilo: è il momento.

## 11. Verifica e diario

1. Quando scegli un file con `<input type="file">`, chi decide se il file viene spedito a
   un server?
2. Che cosa sa la pagina di un `File`, e che cosa no?
3. Perché `leggiFileTEI` controlla anche la radice, se l'XML è già ben formato?
4. Perché l'id di un file aperto dal computer comincia con `"locale-"` invece di essere
   l'`xml:id` del documento?

<details>
<summary>Risposte</summary>

1. Il codice della pagina. Il pulsante dà solo il permesso di leggere il file; per
   spedirlo serve una richiesta di rete esplicita (`fetch`, l'invio di un modulo). Il
   visualizzatore non ne fa: lo si vede in `app.js` e nella scheda Rete degli strumenti
   di Edge.
2. Il nome, la dimensione, il tipo dichiarato, la data di modifica, e (con `text()`) il
   contenuto. Non sa in quale cartella si trova.
3. Perché un XML ben formato può non essere TEI: un altro vocabolario, o un `<TEI>`
   senza namespace, su cui tutte le ricerche di `tei.js` non troverebbero niente.
4. Perché un file integrale può avere lo stesso `xml:id` di uno specimen del catalogo
   (AuIn2): con il prefisso le due voci restano distinte, e l'hash dice che il testo
   viene dal tuo computer.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 8 · G3».
