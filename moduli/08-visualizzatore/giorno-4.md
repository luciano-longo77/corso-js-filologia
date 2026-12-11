# Settimana 8 · Giorno 4 · Ricordare le preferenze e pubblicare

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- che cosa conviene che una pagina ricordi fra una visita e l'altra, e che cosa no;
- usare `localStorage` (`setItem`, `getItem`, `removeItem`) con `JSON.stringify` e `JSON.parse`;
- difenderti da quello che trovi salvato: valori vecchi, rovinati, o un archivio che non c'è;
- passare l'archivio a una funzione come argomento, così che si possa provare con un archivio finto;
- pubblicare il visualizzatore su GitHub Pages nel repository dell'edizione, **con i soli specimen**.

Oggi due argomenti che sembrano lontani e invece si toccano: la **memoria** della pagina
(che cosa resta quando la chiudi) e la sua **pubblicazione** (chi può vederla, e con
quali file). In tutti e due i casi la domanda è la stessa: che cosa esce dalla pagina
che hai davanti, e dove va a finire?

---

## 1. Che cosa vale la pena ricordare

Apri il visualizzatore finito (`?soluzioni`), scegli il testo «diplomatico» e il grafico
«mappa dei versi», poi chiudi la scheda e riaprila. Le due scelte sono rimaste. Il file
e la fase, invece, li ricorda l'**indirizzo** (ieri l'altro): se riapri lo stesso
indirizzo ritrovi lo stesso file, se apri l'indirizzo nudo ricominci dal catalogo.

Sono due memorie diverse per due tipi di informazione:

| Che cosa | Dove si ricorda | Perché |
|---|---|---|
| quale file, quale fase | nell'hash dell'indirizzo | è un «dove sono»: si condivide con un link, e il tasto «indietro» ci si muove dentro |
| testo di lettura o diplomatico, quale grafico | in `localStorage` | è un «come mi piace»: vale per te, su questo computer, per tutti i file |
| un messaggio d'errore | da nessuna parte | vale solo adesso |
| il testo di un file aperto dal computer | da nessuna parte | è protetto: non deve restare in giro (ieri, paragrafo 8) |

Lo stato del visualizzatore ha cinque chiavi; le **preferenze** sono due di quelle,
`modo` e `grafico`. Oggi scrivi le due funzioni che le salvano e le rileggono.

## 2. `localStorage`: un piccolo archivio nel browser

Ogni sito ha, nel browser, un piccolo archivio di coppie **chiave → valore** che
sopravvive alla chiusura della scheda e al riavvio del computer: `localStorage`. Si usa
con tre metodi:

```js prova
localStorage.setItem("corso-js:prova", "diplomatico");
console.log(localStorage.getItem("corso-js:prova"));
console.log(localStorage.getItem("corso-js:non-esiste"));
localStorage.removeItem("corso-js:prova");
console.log(localStorage.getItem("corso-js:prova"));
```

```text
diplomatico
null
null
```

- `setItem(chiave, valore)` salva (e sovrascrive, se la chiave c'era già);
- `getItem(chiave)` legge, e restituisce **`null`** se la chiave non c'è;
- `removeItem(chiave)` cancella.

Puoi vedere l'archivio con i tuoi occhi: in Edge, F12, scheda **Applicazione** (o
*Application*), a sinistra «Archiviazione locale» (*Local storage*), poi l'indirizzo del
sito. Trovi una tabella con le chiavi e i valori; dopo aver usato il visualizzatore ci
sarà `corso-js:visualizzatore`, e c'è anche `corso-js:modulo`, che la pagina di verifica
usa per ricordare l'ultimo modulo che hai scelto. Da lì puoi anche cancellare una voce a
mano.

Tre cose da sapere:

1. **L'archivio è del sito, non della pagina.** Tutte le pagine servite da
   `http://localhost:8000` (la verifica, il visualizzatore, qualsiasi altra pagina del
   corso) condividono lo **stesso** archivio. Per questo le chiavi del corso cominciano
   con `corso-js:`: è un cognome, come il namespace del TEI, che evita che due pagine
   usino per sbaglio la stessa chiave per due cose diverse. Attenzione invece: lo stesso
   visualizzatore su un'altra porta (`localhost:8001`) o su GitHub Pages ha un archivio
   **diverso**, e lì le tue preferenze ricominciano da capo.
2. **L'archivio è tuo e di nessun altro.** Sta nel profilo del browser, sul tuo
   computer; non viene spedito al server. Ma resta lì finché qualcuno non lo cancella:
   per questo non ci si mettono testi protetti.
3. **Conserva solo stringhe.** Ed è il punto del prossimo paragrafo.

## 3. Solo stringhe: `JSON.stringify` e `JSON.parse`

Prova a salvare qualcosa che non è una stringa:

```js prova
localStorage.setItem("corso-js:prova", 3);
console.log(typeof localStorage.getItem("corso-js:prova"));
localStorage.setItem("corso-js:prova", { modo: "diplomatico" });
console.log(localStorage.getItem("corso-js:prova"));
localStorage.removeItem("corso-js:prova");
```

```text
string
[object Object]
```

Il numero 3 torna indietro come la stringa `"3"`. L'oggetto, peggio, diventa la stringa
`"[object Object]"`: è quello che JavaScript produce quando trasforma un oggetto in testo
senza istruzioni, e il contenuto è perso. Nessun errore, nessun avviso.

Per salvare un oggetto bisogna trasformarlo **tu** in testo, con il formato JSON della
[settimana 2](../02-array-e-oggetti/README.md): `JSON.stringify` all'andata,
`JSON.parse` al ritorno.

```js prova
const preferenze = { modo: "diplomatico", grafico: "mappa" };
localStorage.setItem("corso-js:prova", JSON.stringify(preferenze));
const testo = localStorage.getItem("corso-js:prova");
console.log(testo);
const riletto = JSON.parse(testo);
console.log(riletto.modo, riletto.grafico);
localStorage.removeItem("corso-js:prova");
```

```text
{"modo":"diplomatico","grafico":"mappa"}
diplomatico mappa
```

E se la chiave non c'è? `getItem` dà `null`, e `JSON.parse(null)` dà... `null`, senza
errori (JavaScript trasforma `null` nel testo `"null"`, che è JSON valido). Bene: «niente
salvato» si riconosce facilmente.

> **Se vieni da Python.** È lo stesso lavoro di `json.dumps` e `json.loads` della
> [settimana 4 del corso Python](https://luciano-longo77.github.io/corso-python-filologia/#03-file-e-dati/giorno-4), quando
> salvavi i parametri in un file JSON: `localStorage` fa la parte del file, con la
> differenza che non scegli tu dove sta.

## 4. Non fidarti di quello che trovi

La parte delicata non è salvare: è **rileggere**. Quello che trovi in `localStorage` può
essere stato scritto da una versione vecchia del visualizzatore, da te a mano nella
scheda Applicazione, da un'altra pagina dello stesso sito, o essere stato troncato.
Quattro casi da prevedere:

1. **niente di salvato** (la prima volta): `getItem` dà `null`;
2. **JSON rovinato**: `JSON.parse` lancia un errore;
3. **JSON valido ma non un oggetto**: per esempio `"42"`, o `"\"lettura\""`;
4. **un oggetto con valori strani**: `{"modo":"gotico"}`, o con chiavi che non c'entrano.

Il secondo caso si vede così:

```js prova errore
JSON.parse("{modo:");
```

```text
✗ SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)
```

«Attesi un nome di proprietà o `}` alla posizione 1»: in JSON i nomi vanno fra
virgolette doppie, e qui non ci sono. In Edge compare come
`Uncaught SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)`.

La strategia per tutti e quattro: **partire dalle preferenze predefinite**, e prendere
dal salvato **solo** i valori che conosci. In `esercizi.js` ci sono già, nella sezione
G4, due costanti:

```js
export const PREFERENZE_PREDEFINITE = { modo: "lettura", grafico: "mani" };
export const VALORI_AMMESSI = { modo: ["lettura", "diplomatico"], grafico: ["mani", "mappa", "corpus"] };
```

e la lettura procede così:

```js prova
const PREFERENZE_PREDEFINITE = { modo: "lettura", grafico: "mani" };
const VALORI_AMMESSI = { modo: ["lettura", "diplomatico"], grafico: ["mani", "mappa", "corpus"] };

const salvate = JSON.parse('{"modo":"gotico","grafico":"mappa","id":"AuIn2"}');
const preferenze = { ...PREFERENZE_PREDEFINITE };
for (const chiave of Object.keys(VALORI_AMMESSI)) {
  if (VALORI_AMMESSI[chiave].includes(salvate[chiave])) preferenze[chiave] = salvate[chiave];
}
console.log(preferenze);
console.log(PREFERENZE_PREDEFINITE);
```

```text
{ modo: "lettura", grafico: "mappa" }
{ modo: "lettura", grafico: "mani" }
```

- `{ ...PREFERENZE_PREDEFINITE }` fa una **copia**: la si modifica senza toccare la
  costante (l'ultima riga lo dimostra). Senza copia, la prima preferenza salvata
  cambierebbe le predefinite per tutto il resto della vita della pagina;
- il ciclo passa sulle chiavi **ammesse**, non su quelle salvate: così `"id"` viene
  ignorato senza bisogno di un controllo apposta;
- `"gotico"` non è fra i modi ammessi, e resta `"lettura"`; `"mappa"` sì, e passa.

Restano i casi 2 e 3. Il 2 si gestisce con `try`/`catch` intorno a `JSON.parse` (e
anche intorno a `getItem`, per il paragrafo che segue): se qualcosa lancia, si
restituiscono le predefinite. Il 3 con un controllo prima del ciclo: se `salvate` è
`null` o non è un oggetto (`typeof salvate !== "object"`), di nuovo le predefinite.

## 5. Quando l'archivio non c'è, o è pieno

`localStorage` può anche **mancare**: alcuni browser, con impostazioni di privacy
severe o in certe finestre private, lo bloccano, e allora `getItem` e `setItem` lanciano
un errore (`SecurityError`). E può essere **pieno**: ogni sito ha a disposizione pochi
megabyte, e oltre `setItem` lancia `QuotaExceededError`. Con due preferenze non lo
riempirai mai, ma il codice che lo usa deve sopravvivere comunque: le preferenze sono una
comodità, e la loro assenza non deve impedire di leggere un componimento.

Per questo:

- `leggiPreferenze` mette **anche** `getItem` dentro il `try`;
- `salvaPreferenze` mette `setItem` dentro un `try`, e **restituisce** `true` se è andata
  bene, `false` se no. Chi la chiama (`app.js`) può decidere che cosa farne; oggi la
  ignora, ma un giorno potresti voler mostrare «le preferenze non si possono salvare in
  questo browser».

E `salvaPreferenze` salva **solo** `modo` e `grafico`, anche se riceve lo stato intero:
in `app.js` viene chiamata così, subito dopo ogni cambio di stato:

```js
usa("salvaPreferenze", localStorage, stato);
```

Lo stato contiene anche `id`, `fase` ed `errore`, che non sono preferenze. Se finissero
nell'archivio, alla prossima visita il visualizzatore potrebbe riaprire un file che
l'indirizzo non chiede, o mostrare un vecchio errore. Il ciclo sulle chiavi di
`PREFERENZE_PREDEFINITE` li lascia fuori.

## 6. L'archivio come argomento

Hai notato che le due funzioni non usano `localStorage` direttamente, ma lo ricevono
come primo argomento, `archivio`? È una scelta voluta, e ha un nome: si «inietta» la
dipendenza (*dependency injection*). Il vantaggio si vede nei test:

```js prova
function archivioFinto() {
  const dati = {};
  return {
    getItem: chiave => (chiave in dati ? dati[chiave] : null),
    setItem: (chiave, valore) => { dati[chiave] = String(valore); },
  };
}
const a = archivioFinto();
a.setItem("x", JSON.stringify({ modo: "diplomatico" }));
console.log(a.getItem("x"), a.getItem("y"));

const rotto = { getItem() { throw new Error("SecurityError: accesso negato"); } };
try {
  rotto.getItem("x");
} catch (e) {
  console.log("errore preso:", e.message);
}
```

```text
{"modo":"diplomatico"} null
errore preso: SecurityError: accesso negato
```

Un oggetto con `getItem` e `setItem` si comporta, per le tue funzioni, come
`localStorage`: è lo stesso principio del file «finto» di ieri. Con un archivio finto i
test possono provare i casi difficili (un archivio che lancia errori, uno con JSON
rovinato) senza toccare il `localStorage` vero del tuo browser e senza cancellarti le
preferenze. C'è anche un test che usa il `localStorage` vero, per essere sicuri che
tutto funzioni davvero, e che alla fine rimette le cose come le aveva trovate.

In `app.js` le preferenze si leggono una volta, all'avvio, e si applicano allo stato con
il tuo `aggiorna`:

```js
const preferenze = usa("leggiPreferenze", localStorage);
if (preferenze !== SPENTO) stato = usa("aggiorna", stato, preferenze);
```

Ed è qui che il controllo delle chiavi di lunedì ripaga: se `leggiPreferenze`
restituisse una chiave sbagliata, `aggiorna` lo direbbe subito.

## 7. Pubblicare: GitHub Pages

Finora il visualizzatore gira sul tuo computer, con il server del corso. Per mostrarlo
ad altri (un collega, una commissione, i lettori dell'edizione) bisogna **pubblicarlo**:
metterlo su un server raggiungibile da internet. Il modo più semplice, per pagine come
questa, è **GitHub Pages**: GitHub prende i file di una cartella del tuo repository e li
serve come sito web, gratuitamente, all'indirizzo
`https://luciano-longo77.github.io/<nome-del-repository>/`.

Il visualizzatore è fatto apposta per questo: è tutto HTML, CSS e JavaScript, non ha
bisogno di un programma che giri sul server. Il posto naturale è il repository
dell'edizione, `bertolucci-scartafacci-TEI-edition`, accanto agli specimen.

### Prima di tutto: che cosa si pubblica

Il repository dell'edizione è **pubblico**, e il sito lo sarà ancora di più: chiunque
abbia l'indirizzo lo apre. La regola è la stessa che hai già nel repository: **solo gli
specimen** (`*.public.xml`, con il testo oscurato da `redact.py`), mai un file integrale.
I tuoi file integrali li aprirai sul sito pubblicato **dal tuo computer**, con il
pulsante di ieri: il sito servirà il codice, il testo resterà a casa.

Una regola così importante conviene che la controlli il codice, non la memoria. È il
terzo esercizio di oggi, `fileDaPubblicare(catalogo)`: dato il catalogo, restituisce
l'elenco dei file da copiare nel sito, ed **è un errore** se una voce non didattica ha
un file che non finisce con `.public.xml`. Se un giorno aggiungerai al catalogo un file
integrale per lavorarci in locale, la funzione si rifiuterà di includerlo nell'elenco
della pubblicazione, invece di pubblicarlo in silenzio.

### I passi

1. **Prepara la cartella.** Nel repository dell'edizione crea una cartella `docs/`
   (GitHub Pages sa pubblicare la radice del repository oppure una cartella chiamata
   esattamente `docs`). Dentro copia, dalla cartella del modulo:
   `visualizzatore.html` (rinominalo `index.html`, così è la pagina che si apre da sola),
   `visualizzatore.css`, `app.js`, `tei.js`, `fasi.js`, `grafici.js` e il **tuo**
   `esercizi.js`, completo (il visualizzatore lo importa per impostazione).
2. **I dati.** Dentro `docs/` crea una cartella `dati/` e copiaci `catalogo.json` e i
   file dell'elenco di `fileDaPubblicare`: i sei specimen. Il catalogo del corso
   contiene anche «Novembre» (`esempio.xml`, didattico): o copi anche `esempio.xml`
   (è inventato, si può pubblicare), o togli quella voce da `catalogo.json` con VS Code.
3. **Il percorso dei dati.** Apri `docs/index.html` e cambia una sola cosa, l'attributo
   del `<body>`:

   ```html
   <body data-dati="dati/">
   ```

   Nel corso era `../../dati/`, perché i dati stanno due cartelle sopra il modulo; nel
   sito stanno nella sottocartella `dati/`. `app.js` legge questo attributo all'avvio
   (`document.body.dataset.dati`) e costruisce da lì gli indirizzi del catalogo e dei file:
   per questo non devi toccare il JavaScript.
4. **Carica i file su GitHub.** Se git dal terminale ti mette in difficoltà, va
   benissimo l'interfaccia web: nella pagina del repository, «Add file» → «Upload files»,
   trascina la cartella `docs` intera nella finestra, scrivi un messaggio («Visualizzatore
   per GitHub Pages») e premi «Commit changes». Dal terminale, invece, dalla cartella del
   repository:

   ```bash
   git add docs
   git commit -m "Visualizzatore per GitHub Pages"
   git push
   ```

5. **Accendi Pages.** Nel repository su GitHub: «Settings» → «Pages» (nel menu a
   sinistra) → in «Build and deployment», «Source»: «Deploy from a branch»; «Branch»:
   `main` e la cartella `/docs`; «Save». Dopo un minuto o due, in cima alla stessa pagina
   compare l'indirizzo del sito.

Il sito si aggiorna da solo a ogni `push` che tocca `docs/`. Se rigeneri gli specimen
con `redact.py`, ricordati di ricopiarli in `docs/dati/`: le copie non si aggiornano da
sole.

> **Un passo più in là.** Invece di copiare gli specimen a mano, un workflow di GitHub
> Actions può costruire il sito a ogni `push`, prendendo il visualizzatore da una
> cartella e gli specimen da `specimen/`. È quello che fa il workflow `pagina.yml` di
> manink, che leggiamo qui sotto. Quando avrai preso confidenza con il workflow del corso
> (domani), sarà un buon esercizio.

## 8. Nel tuo codice

Il [calcolatore dell'indice](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/2-calcolatore-indice.html#L243-L247)
(castello-anima-TEI-IA, `tools/2-calcolatore-indice.html`, righe 243-247) ricorda gli
appunti di codifica con `localStorage`:

```js
// --- appunti di codifica: persistenza locale + rilevamento operation/xml:id ---
const KEY="castello-codifica-appunti";
const ta=$("codifica"), msg=$("detectmsg");
try{ const s=localStorage.getItem(KEY); if(s) ta.value=s; }catch(e){}
ta.addEventListener("input",()=>{ try{ localStorage.setItem(KEY,ta.value); }catch(e){} });
```

- Riga 244: la chiave ha un «cognome», `castello-`: giusto, per il motivo del
  paragrafo 2.
- Riga 246: all'apertura, legge gli appunti salvati e li rimette nella casella di
  testo, dentro un `try`: se l'archivio è bloccato, la pagina va avanti lo stesso.
- Riga 247: a **ogni** tasto premuto nella casella (`input`), salva tutto il testo, di
  nuovo dentro un `try`. Il valore è già una stringa, quindi non serve JSON.

È scritto con cura: i due `try` sono esattamente quelli del paragrafo 5. Due osservazioni
soltanto. I `catch(e){}` vuoti ingoiano l'errore senza dirlo a nessuno: se un giorno gli
appunti non si salvano, la pagina non lo farà sapere, e te ne accorgerai solo quando li
cercherai. Il `true`/`false` di `salvaPreferenze` è un modo di lasciare la porta aperta a
un avviso. E gli appunti di codifica possono contenere passi del testo: per il *Castello*
non è un problema di diritti, ma è il genere di cosa da tenere a mente se un giorno
copierai questo schema in una pagina per Bertolucci.

E per la pubblicazione, il workflow
[`pagina.yml` di manink](https://github.com/luciano-longo77/manink-manoscritti/blob/main/.github/workflows/pagina.yml#L1-L15)
(righe 1-15):

```yaml
# Pubblica la pagina web di manink su GitHub Pages (https://<utente>.github.io/<repository>/).
# La pagina esegue l'analisi nel browser: le immagini non vengono caricate da nessuna parte.
# Pyodide (Python per il browser) è ospitato nel sito stesso: nessuna dipendenza da CDN esterne.
name: pagina

on:
  push:
    branches: [main, master]
    paths: ["src/**", "web/**", ".github/workflows/pagina.yml"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write
```

- Righe 1-3: il commento dice proprio la cosa che conta per chi usa la pagina: le
  immagini restano sul computer. Vale per manink come per il tuo visualizzatore.
- Righe 6-10: il sito si ricostruisce a ogni `push` che tocca il codice o la pagina, e
  anche a mano (`workflow_dispatch`, il pulsante «Run workflow»).
- Righe 12-15: i permessi del workflow: leggere il repository e **scrivere su Pages**.
  `id-token: write` serve a GitHub per verificare che sia proprio questo workflow a
  pubblicare.

Più sotto (righe 45-50) il workflow costruisce il sito in una cartella `_site` con uno
script Python e lo consegna a Pages con `upload-pages-artifact`; il secondo lavoro,
`pubblica` (righe 52-60), lo mette online con `deploy-pages`. Con il metodo «Deploy from
a branch» del paragrafo 7 non serve niente di tutto questo; con un workflow così, il sito
potrebbe prendere gli specimen direttamente da `specimen/`, senza copie.

## 9. Gli esercizi di oggi

Sezione `G4` di `esercizi.js`. Le costanti `CHIAVE`, `PREFERENZE_PREDEFINITE` e
`VALORI_AMMESSI` sono già scritte: usale.

### Esercizio 1 · `leggiPreferenze`

Uno scheletro, con i quattro casi del paragrafo 4:

```js
  const preferenze = { ...PREFERENZE_PREDEFINITE };
  let salvate;
  try {
    salvate = ___;
  } catch {
    return preferenze;
  }
  if (salvate === null || ___) return preferenze;
  for (const chiave of Object.keys(VALORI_AMMESSI)) {
    if (___) preferenze[chiave] = salvate[chiave];
  }
  return preferenze;
```

<details>
<summary>Suggerimento 1</summary>

Il primo buco legge dall'archivio **e** analizza il JSON, tutto dentro il `try`:
`JSON.parse(archivio.getItem(CHIAVE))`. Il secondo controlla che sia un oggetto.
</details>

<details>
<summary>Suggerimento 2</summary>

I tre buchi: `JSON.parse(archivio.getItem(CHIAVE))`, `typeof salvate !== "object"`,
`VALORI_AMMESSI[chiave].includes(salvate[chiave])`.
</details>

### Esercizio 2 · `salvaPreferenze`

Costruisce un oggetto con le sole chiavi di `PREFERENZE_PREDEFINITE`, prese da
`preferenze`, e lo salva come JSON sotto `CHIAVE`. Restituisce `true`, oppure `false` se
`setItem` lancia un errore. Un test controlla la stringa salvata esattamente:
`'{"modo":"diplomatico","grafico":"mappa"}'`, con `modo` prima di `grafico` (l'ordine
delle chiavi di `PREFERENZE_PREDEFINITE`).

<details>
<summary>Suggerimento</summary>

```js
  const daSalvare = {};
  for (const chiave of Object.keys(PREFERENZE_PREDEFINITE)) daSalvare[chiave] = preferenze[chiave];
  try {
    archivio.setItem(CHIAVE, JSON.stringify(daSalvare));
    return true;
  } catch {
    return false;
  }
```
</details>

### Esercizio 3 · `fileDaPubblicare`

Un ciclo sulle voci del catalogo: le voci con `didattico: true` si saltano (`continue`);
per le altre, se `voce.file` non finisce con `".public.xml"` si lancia un errore con il
messaggio «NOMEFILE non è uno specimen pubblico»; altrimenti il nome del file va
nell'elenco. Con il catalogo del corso, l'elenco ha sei file.

<details>
<summary>Suggerimento</summary>

```js
  const elenco = [];
  for (const voce of catalogo) {
    if (voce.didattico) continue;
    if (!voce.file.endsWith(".public.xml")) throw new Error(`${voce.file} non è uno specimen pubblico`);
    elenco.push(voce.file);
  }
  return elenco;
```
</details>

**Come verificare.** Pagina di verifica, «Settimana 8», «giorno 4». Poi nel
visualizzatore (senza `?soluzioni`) cambia testo e grafico, chiudi la scheda e riapri
la pagina: le scelte sono rimaste. Guarda la voce `corso-js:visualizzatore` in F12 →
Applicazione → Archiviazione locale; prova anche a cambiarne a mano il valore in
`{"modo":"gotico"` (con la graffa mancante) e a ricaricare: il visualizzatore deve
ripartire dalle predefinite, senza errori.

## 10. Verifica e diario

1. Perché il file e la fase stanno nell'hash, e il modo di lettura in `localStorage`?
2. Che cosa restituisce `localStorage.getItem` per una chiave che non c'è, e che cosa
   diventa un oggetto salvato senza `JSON.stringify`?
3. Perché `leggiPreferenze` parte da una **copia** delle predefinite?
4. Quale file non deve mai finire nella cartella `docs/` del repository dell'edizione, e
   come se ne accorge `fileDaPubblicare`?

<details>
<summary>Risposte</summary>

1. Il file e la fase sono un «dove sono»: si condividono con un link e si percorrono con
   il tasto «indietro». Il modo di lettura è una preferenza personale, che deve valere
   per tutti i file e sopravvivere alla chiusura della pagina.
2. `null`. Un oggetto salvato senza `JSON.stringify` diventa la stringa
   `"[object Object]"`, e il contenuto è perso.
3. Perché la modifica la copia: se modificasse `PREFERENZE_PREDEFINITE`, le predefinite
   cambierebbero per tutto il resto della vita della pagina.
4. Un file con il testo integrale. Gli specimen pubblici finiscono con `.public.xml`:
   se una voce non didattica del catalogo ha un altro nome, `fileDaPubblicare` lancia un
   errore invece di metterla nell'elenco.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 8 · G4».
