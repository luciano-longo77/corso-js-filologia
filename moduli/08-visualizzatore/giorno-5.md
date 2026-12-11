# Settimana 8 · Giorno 5 · Il visualizzatore completo, Node e i passi successivi

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.
(Oggi c'è più da leggere del solito: la parte su Node è facoltativa, e puoi farla in un
altro momento.)

**Alla fine di oggi saprai:**
- disegnare il testo di una fase, le sue note e il grafico scelto: gli ultimi tre pezzi del visualizzatore;
- perché un frammento di nodi si «svuota» quando lo aggiungi alla pagina;
- controllare il visualizzatore sui file veri: più componimenti, versi dentro i `<rdg>`, `<rdg>` vuoti, nessun `@varSeq`;
- che cos'è Node.js, e usare `npm install` e `npm test` per lanciare i test senza browser;
- leggere il workflow `corso.yml` che controlla il corso a ogni `push`;
- dove andare dopo: CETEIcean e D3.

È l'ultimo giorno del corso. Alla fine della lezione il visualizzatore funzionerà con il
tuo codice, dall'inizio alla fine. Poi guardiamo come si controlla il codice **senza**
browser, e che cosa c'è oltre.

---

## 1. Gli ultimi tre pezzi

Apri il visualizzatore senza `?soluzioni`. Se hai fatto gli esercizi dei giorni
scorsi, il catalogo, le fasi, la scheda, i file dal computer e le preferenze funzionano;
restano spenti tre riquadri: il testo, le note, il grafico. Sono gli esercizi di oggi, e
hanno una cosa in comune: **ricevono i dati già pronti** da `fasi.js` e da `tei.js`, e il
loro lavoro è solo **disegnarli**. Come per il catalogo di lunedì: i dati da una parte,
il disegno dall'altra.

In `app.js`, dentro `disegna`, le tre chiamate sono queste:

```js
usa("disegnaTesto", $("#testo"), testoDellaFase(doc, fase, stato.modo))
usa("disegnaNote", $("#note"), noteDellaFase(doc, fase))
usa("disegnaGrafico", $("#grafico-area"), stato.grafico, doc, voci)
```

(Nel file sono dentro degli `if` che mostrano il segnaposto quando il pezzo è spento.)
Guarda che cosa ricevono.

## 2. Il testo: i blocchi di `testoDellaFase`

`testoDellaFase(doc, fase, modo)` è la funzione centrale di `fasi.js`: è il lavoro della
settimana 6, la visita ricorsiva che a ogni `<app>` entra nel `<rdg>` della fase scelta,
salta le cassature nel modo «lettura» e le mostra nel modo «diplomatico». Restituisce un
array di **blocchi**, uno per ogni cosa da mostrare in fila:

```text
{ tipo: "titolo",   n: null, contenuto: ..., testo: "Nebbia" }
{ tipo: "stacco",   n: null, contenuto: ..., testo: "" }
{ tipo: "verso",    n: "1",  contenuto: ..., testo: "La nebbia scende lenta sui fossati" }
{ tipo: "verso",    n: "2",  contenuto: ..., testo: "e l'albero nudo tace nella sera;" }
...
{ tipo: "colophon", n: null, contenuto: ..., testo: "14 novembre '32" }
```

(È la fase Tb0 di `esempio.xml`.) Il **tipo** dice che cosa è il blocco: il titolo (da
`<head>`), un verso (da `<l>`, con il suo numero `n`), uno **stacco** fra le strofe o fra
due componimenti, il colophon (da `<ab>`), oppure un paragrafo di prosa (da `<p>`).
`testo` è la stringa, comoda per i controlli; `contenuto` è quello che va nella pagina.

`contenuto` non è una stringa: è un **frammento di documento** (`DocumentFragment`),
cioè un contenitore leggero di nodi HTML già pronti: testo, e nel modo diplomatico
elementi `<del>` e `<ins>` con le loro classi e il loro `title` (passa il mouse su una
cassatura nel visualizzatore finito: compare «cassatura · overstrike · mano pen2»).
Perché nodi e non una stringa di HTML? Perché il testo viene da un file, e i nodi di
testo non si possono «interpretare» come markup: è la regola del `textContent` di
lunedì, applicata a un contenuto che ha anche dei pezzi in corsivo e barrati.

Un frammento ha una proprietà sorprendente la prima volta:

```js prova
const frammento = document.createDocumentFragment();
const del = document.createElement("del");
del.textContent = "l'albero";
frammento.append("e ", del, " nudo");
console.log(frammento.childNodes.length);

const p = document.createElement("p");
p.append(frammento);
console.log(p.innerHTML);
console.log(frammento.childNodes.length);
```

```text
3
e <del>l'albero</del> nudo
0
```

Dopo `p.append(frammento)` il frammento è **vuoto**: i suoi nodi non sono stati copiati
nel paragrafo, ci sono stati **spostati**. Un nodo può stare in un posto solo del
documento. Il frammento è come una busta: la apri, ne versi il contenuto, e la busta
resta vuota. È proprio questo che lo rende comodo (con un solo `append` sposti tutto),
ma vuol dire che un blocco **si può disegnare una volta sola**. Per questo `disegna`
chiama `testoDellaFase` a ogni giro, e non conserva i blocchi da una volta all'altra. Se
un giorno un tuo test disegna due volte gli stessi blocchi e la seconda volta la pagina
è vuota, il motivo è questo.

### Disegnare un verso

Per i versi, `disegnaTesto` costruisce un paragrafo con due parti: il numero a sinistra e
la lezione a destra. Il CSS del visualizzatore (`.testo .verso`) li mette in colonna.

```js prova
const contenuto = document.createDocumentFragment();
contenuto.append("e il pioppo nudo tace nella sera;");
const blocco = { tipo: "verso", n: "2", contenuto };

const p = document.createElement("p");
p.className = "verso";
p.dataset.n = blocco.n;
const n = document.createElement("span");
n.className = "n";
n.textContent = blocco.n;
const lezione = document.createElement("span");
lezione.className = "lezione";
lezione.append(blocco.contenuto);
p.append(n, lezione);
palco.append(p);
console.log(p.outerHTML);
```

```text
<p class="verso" data-n="2"><span class="n">2</span><span class="lezione">e il pioppo nudo tace nella sera;</span></p>
```

Gli altri tipi sono più semplici: il titolo è un `<h2>` con dentro il contenuto, lo stacco
un `<div class="stacco">` vuoto (il CSS gli dà un po' d'altezza), e tutto il resto (colophon,
prosa) un `<p>` con la classe uguale al tipo. Quattro casi, con un `if`/`else if`/`else`.
E se l'array è vuoto (una fase in cui il file non ha testo), un solo paragrafo che lo dice.

## 3. Le note

`noteDellaFase(doc, fase)` restituisce le note visibili in quella fase (qui le prime tre
della fase Tb0 di `esempio.xml`):

```text
{ dove: "titolo", tipo: "critical", testo: "Il titolo «Nebbia» è sostituito a matita con «Novembre»." }
{ dove: "v. 6",   tipo: "critical", testo: "Nella prima stesura l'aggettivo manca: ..." }
{ dove: "v. 10",  tipo: "critical", testo: "L'autografo ha «la colline»: si corregge l'accordo." }
...
```

«Visibili in quella fase» vuol dire: una nota dentro un `<rdg>` compare solo nelle fasi
di quel `<rdg>`; una nota dentro l'`<app>` (fuori dai `<rdg>`), o nel verso, o nel
titolo, compare sempre. `dove` è calcolato da `fasi.js` guardando dove sta la nota:
`"v. 6"` se è dentro il verso 6, `"titolo"`, `"colophon"`, `"carta"` per le note della
segnatura in alto (il `<fw>` degli specimen), `"generale"` per le altre.

Il tipo è il valore di `@type`, in inglese come lo vuole il TEI. Nella pagina lo vogliamo
in italiano: c'è una costante, `TIPI_NOTA`, già scritta nella sezione G5 di
`esercizi.js`. Ma un file può avere un tipo che la costante non conosce, o nessun tipo:

```js prova
const TIPI_NOTA = { critical: "critica", physical: "fisica", biographical: "biografica" };
for (const tipo of ["critical", "editorial", ""]) {
  console.log(JSON.stringify(tipo), "→", TIPI_NOTA[tipo] ?? (tipo || "nota"));
}
```

```text
"critical" → critica
"editorial" → editorial
"" → nota
```

Due operatori di riserva, uno dentro l'altro (settimana 2):

- `TIPI_NOTA[tipo] ?? ...`: se il tipo non è nella costante, la ricerca dà `undefined`,
  e `??` passa alla parte destra;
- `tipo || "nota"`: se il tipo è la stringa vuota (nessun `@type`), `||` dà `"nota"`;
  altrimenti il tipo così com'è.

Perché `??` per il primo e `||` per il secondo? `??` scatta solo con `null` e
`undefined`; `||` scatta con tutti i valori «falsy», compresa la stringa vuota. Qui
servono tutti e due i comportamenti.

E il testo della nota? Viene dal file, quindi entra come testo. Il modo più breve è
`append` con una stringa, che crea un nodo di testo:

```js prova
const li = document.createElement("li");
li.append("v. 3 ", "<b>non è grassetto</b>");
console.log(li.querySelector("b"));
console.log(li.textContent);
```

```text
null
v. 3 <b>non è grassetto</b>
```

Nessun elemento `<b>`: le parentesi angolari restano lettere.

## 4. Il grafico

`disegnaGrafico(contenitore, tipo, doc, catalogo)` sceglie fra tre grafici, secondo la
preferenza `grafico` dello stato. Le funzioni che disegnano davvero sono in `grafici.js`
(settimana 7): `graficoBarre(dati, { titolo })` e `mappaVersi(variazioni, { titolo })`.
Il tuo lavoro è **preparare i dati** nella forma che vogliono, e scegliere.

Le barre vogliono un array di `{ etichetta, valore }`. Per le mani, i dati vengono da
`interventiPerMano(doc)`, che restituisce un oggetto come `{ pen2: 6, pen1: 6 }`:

```js prova
const interventi = { pen2: 6, pen1: 6 };
const dati = Object.entries(interventi)
  .map(([mano, n]) => ({ etichetta: mano, valore: n }))
  .sort((a, b) => a.etichetta.localeCompare(b.etichetta));
console.log(dati);
```

```text
[{ etichetta: "pen1", valore: 6 }, { etichetta: "pen2", valore: 6 }]
```

`Object.entries` dà le coppie `[chiave, valore]`; `map` le trasforma in oggetti (con la
destrutturazione `[mano, n]` nei parametri); `sort` con `localeCompare` le mette in ordine
alfabetico, perché l'ordine delle chiavi di un oggetto è quello in cui sono state
aggiunte, cioè l'ordine del file, e nel grafico vogliamo `pen1` prima di `pen2`.

Due casi particolari:

- **nessuna mano**: AuIn5 non ha nessun `@hand`, e `interventiPerMano` dà `{}`. Un
  grafico a barre senza barre non dice niente; meglio un paragrafo che spiega
  («Nessun intervento con @hand in questo file.»);
- **un tipo sconosciuto**: se arriva un tipo che non è `"mani"`, `"mappa"` o `"corpus"`, è
  un errore di programmazione (per esempio un `<option>` aggiunto all'HTML senza
  aggiornare la funzione), e si lancia un errore che lo dice.

Per il corpus, le barre sono una per voce del catalogo, con `voce.luoghi` (il numero di
`<app>`) come valore: il grafico che confronta i file fra loro. Questo grafico non usa il
documento, e infatti `app.js` lo mostra anche quando nessun file è aperto.

Infine il risultato (l'SVG o il paragrafo) va nel contenitore con
`contenitore.replaceChildren(risultato)`, che toglie il grafico di prima e mette il nuovo
in un colpo solo, e la funzione lo **restituisce**: così i test possono controllarlo, e
chi chiama può farci altro (per esempio offrirlo da scaricare, come nella settimana 7).

## 5. Il mini-progetto: il visualizzatore sui file veri

Scrivi i tre esercizi (paragrafo 9), controlla che i test del giorno 5 passino, poi apri
il visualizzatore **senza** `?soluzioni`. Nell'Officina, in fondo, tutte e quindici le
voci devono avere il segno ✓. Il visualizzatore adesso è il **tuo**. Mettilo alla prova
con questa lettura guidata.

**1. `esempio.xml` («Novembre»).** Passa da una fase all'altra nel modo diplomatico e
confronta con il file aperto in VS Code. Al v. 6, nella fase Tb0, c'è uno spazio vuoto
sottolineato a tratti: è il `<space quantity="8"/>`; passa il mouse sopra. Al v. 8,
`fer[me]`: le quadre sono il `<supplied>`. Al v. 10, Tc legge «le colline» e le altre
fasi «la colline»: è il `<choice>` con `<sic>` e `<corr>`, e la nota critica lo spiega.
Nel grafico «mappa dei versi», le celle colorate dicono in quale fase ogni verso cambia
lezione: il v. 2 («l'albero» / «il pioppo»), il v. 3, il v. 6, il v. 7, il v. 10, il v. 12.

**2. AuIn2_2.** È lo specimen più vicino a un file integrale complicato: i versi stanno
**dentro** i `<rdg>` (molti `<app>` contengono versi interi), e il titolo c'è solo in una
fase. Guarda il numero dei versi: tb0 e T1 ne hanno 22, Tc ne ha 20, perché i due versi
iniziali, cassati, nella fase Tc non ci sono più. La nota «generale» racconta questa storia,
e la mappa dei versi segna con un colore a parte (guarda la legenda) i versi che in una
fase mancano.

**3. AuIn1.** Il v. 11 esiste solo nelle fasi T3 e Tc: nelle fasi precedenti la
numerazione salta da 10 a 12. È il caso del `<rdg>` vuoto:
`<rdg wit="#txt-1 #txt-2 #txt-3 #txt-4"/>` (riga 272 del file): in quelle quattro fasi il
verso non c'è, e `testoDellaFase` non produce nessun blocco. Il titolo, cassato nella fase
tb1 (lo spiega la nota critica di quella fase), dalla tb1 in poi nel modo di lettura non
compare.

**4. AuIn5 («A una nuvola»).** Non ha `@hand`: il grafico delle mani lo dice invece di
disegnare un grafico vuoto. Non ha `@varSeq`: l'ordine delle fasi viene da `<listWit>`.

**5. `dati/due-componimenti.xml`**, aperto dal computer. Due componimenti in un file:
il titolo del secondo, «[Piove]», c'è solo nella fase Tc; la numerazione riparte da 1;
e nella mappa dei versi le righe si chiamano `I.1`, `I.2`… `II.1`, perché `fasi.js`
distingue i versi per componimento (il `@n` del `<div>`).

**6. Un tuo file integrale**, se ce l'hai sottomano. Aprilo dal computer. Se qualcosa non
ti torna, confrontalo con la vista diplomatica in oXygen: o è un caso che `fasi.js` non
prevede (annotalo nel diario: è materiale prezioso), o è un errore di codifica che il
visualizzatore ti ha appena fatto trovare. Succede più spesso di quanto si pensi, ed è uno
dei motivi per cui le edizioni digitali si costruiscono insieme ai loro strumenti.

## 6. Node.js: JavaScript fuori dal browser

Finora JavaScript l'hai eseguito solo nel browser. Ma il motore che lo esegue (in Edge e
Chrome si chiama V8) esiste anche come programma a sé: **Node.js**, o semplicemente
**Node**. Con Node, JavaScript gira nel terminale, come Python: legge e scrive file,
lancia programmi, e soprattutto può **eseguire i test** senza aprire nessuna pagina.
Il corso lo usa per una cosa sola: far girare gli stessi test della pagina di verifica,
nel terminale e su GitHub.

È facoltativo: tutto il corso si può fare con il solo browser. Ma vale la pena provarlo,
perché è il modo in cui il corso controlla se stesso.

### Installarlo

Scarica la versione **LTS** (*long-term support*, quella stabile) da
[nodejs.org](https://nodejs.org) e installala come un programma qualsiasi (su Mac il
file `.pkg`, su Windows il file `.msi`; su Windows lascia spuntata l'opzione che lo
aggiunge al PATH, come per Python). Poi, in un terminale nuovo:

```bash
node --version
npm --version
```

Il primo deve rispondere con qualcosa come `v22.12.0` (va bene dalla 20 in su; il
workflow del corso usa la 22), il secondo con un numero come `10.9.0`. **npm** (*Node
package manager*) arriva insieme a Node: è il `pip` di JavaScript.

### `npm install` e `package.json`

Nella cartella del corso c'è un file `package.json`. Aprilo:

```json
{
  "name": "corso-js-filologia",
  "private": true,
  "description": "Corso JavaScript per la filologia digitale: strumenti per verificare gli esercizi nel terminale",
  "type": "module",
  "scripts": {
    "test": "node strumenti/verifica-node.mjs",
    "soluzioni": "node strumenti/verifica-node.mjs --soluzioni",
    "esercizi:verifica": "node strumenti/genera-esercizi.mjs --verifica"
  },
  "devDependencies": {
    "jsdom": "^26.0.0"
  }
}
```

È la carta d'identità del progetto, come `pyproject.toml` nel corso Python:

- **`"type": "module"`** dice a Node che i file `.js` usano `import`/`export`, come nel
  browser;
- **`"scripts"`** dà dei nomi brevi a dei comandi: `npm test` vuol dire «esegui
  `node strumenti/verifica-node.mjs`»;
- **`"devDependencies"`** elenca le librerie che servono per lavorare (non per far
  girare le pagine): una sola, **jsdom**. Node non ha `document`, né `DOMParser`, né
  `localStorage`, perché non è un browser. jsdom è un **browser finto**, scritto in
  JavaScript: costruisce `document`, `DOMParser` e gli altri, e così i tuoi esercizi,
  che usano `document.createElement`, girano anche nel terminale.

Per scaricare jsdom, dalla cartella del corso:

```bash
npm install
```

npm legge `package.json`, scarica jsdom e le librerie di cui jsdom a sua volta ha
bisogno, e le mette in una cartella nuova, **`node_modules/`** (qualche decina di
megabyte). Aggiorna anche **`package-lock.json`**, che registra le versioni **esatte**
installate: chi installa dopo di te, con lo stesso file, ottiene esattamente le stesse.

> **`node_modules` non va su GitHub.** È una cartella che si ricrea con un comando, ed è
> enorme. Prima di fare `git add`, controlla con `git status` che non compaia: se compare,
> aggiungi una riga `node_modules/` al file `.gitignore` nella radice del repository.
> `package.json` e `package-lock.json`, invece, vanno su GitHub.

### `npm test`

```bash
npm test
```

esegue i test di **tutti** i moduli sui tuoi esercizi, e stampa gli stessi segni della
pagina di verifica: ✓, ✗ con «atteso / ottenuto», ○. Per un modulo solo, o un giorno
solo, gli argomenti vanno dopo `--` (che dice a npm «quello che segue non è per te, passalo
al comando»):

```bash
npm test -- 08-visualizzatore --giorno g5
```

Prima di fare gli esercizi di oggi, l'uscita è:

```text
> test
> node strumenti/verifica-node.mjs 08-visualizzatore --giorno g5


08-visualizzatore
  ○ g5 · disegnaTesto: la prima stesura di esempio.xml
  ○ g5 · disegnaTesto: il modo diplomatico e i ridisegni
  ○ g5 · disegnaTesto: niente testo
  ○ g5 · disegnaNote: le note della revisione a matita
  ○ g5 · disegnaNote: tipi strani, nessuna nota, niente HTML
  ○ g5 · disegnaGrafico: le mani di esempio.xml
  ○ g5 · disegnaGrafico: mappa, corpus, nessuna mano
  ○ g5 · disegnaGrafico: un tipo sconosciuto

0 superati · 0 falliti · 8 da fare
```

Le prime due righe sono di npm, che dice quale comando sta eseguendo (a seconda della
versione la prima può essere `> corso-js-filologia@ test`). Con `npm run soluzioni`
(gli script diversi da `test` si lanciano con `npm run`) gli stessi test girano sulle
soluzioni di riferimento: è la casella «usa le soluzioni» della pagina di verifica.

> **Se vieni da Python.** `npm install` è `pip install -r requirements.txt`;
> `node_modules/` è l'ambiente virtuale `.venv/` (anche lui fuori da git); `npm test` è
> `pytest`. jsdom non ha un vero equivalente nel corso Python, perché Python non ha
> bisogno di fingere un browser. Vedi la [settimana 9 del corso Python](https://luciano-longo77.github.io/corso-python-filologia/#08-verificare/giorno-1)
> per pytest.

### Il codice di `verifica-node.mjs`

Apri `strumenti/verifica-node.mjs`: è breve, e ora sai leggerlo quasi tutto. La
parte che conta è la funzione `preparaBrowser`: crea un `JSDOM`, e poi, per ogni nome di
un elenco (`"document"`, `"DOMParser"`, `"localStorage"`…), lo copia in `globalThis`,
l'oggetto che contiene le variabili globali. Dopo, `document` esiste anche in Node, e il
tuo `esercizi.js` non si accorge di non essere in un browser. Poi importa `esercizi.js`
e `test_esercizi.js` con `await import(...)` (lo stesso `import()` dinamico che `app.js`
usa per scegliere fra esercizi e soluzioni) e chiama `esegui` di `prova.js`, la stessa
funzione che usa la pagina di verifica. Un solo sistema di test, due ambienti.

## 7. Il workflow del corso: `corso.yml`

Nel repository del corso, alla radice, c'è la cartella `.github/workflows/`. Dentro, il
file `corso.yml` dice a GitHub Actions di controllare il corso JavaScript a ogni
`push`. Aprilo: è corto, e lo leggiamo passo per passo.
I passi sono cinque, nell'ordine.

1. **`actions/checkout`**: scarica il repository nella macchina virtuale di GitHub. Senza
   questo passo la macchina è vuota.
2. **`actions/setup-node`** con `node-version: "22"`: installa Node 22. È l'equivalente di
   `setup-python` nei workflow del corso Python e delle tue guardie.
3. **`npm ci`**, nella cartella principale del repository, dove sta `package.json`.
   `npm ci` (*clean install*) è il fratello severo di `npm install`: installa
   **esattamente** le versioni di `package-lock.json`, senza mai aggiornarle, e si ferma
   con un errore se `package.json` e `package-lock.json` non sono d'accordo. Per una
   macchina che deve dare sempre lo stesso risultato è la scelta giusta; sul tuo computer,
   quando aggiungi o aggiorni una libreria, si usa `npm install`.
4. **`node strumenti/verifica-node.mjs --soluzioni`**: tutti i test di tutti i moduli,
   sulle **soluzioni**. Perché sulle soluzioni e non sugli esercizi? Perché gli esercizi
   sul repository sono a metà per definizione (li stai facendo tu, un giorno alla volta):
   un controllo su di loro sarebbe sempre rosso. Il controllo sulle soluzioni verifica
   invece che **il corso** sia sano: che ogni test sia giusto e che ogni soluzione lo
   superi. Se un giorno modifichi un test o un file di dati, questo passo ti dice subito se
   hai rotto qualcosa. Con `--soluzioni`, anche un test «da fare» conta come errore.
5. **`node strumenti/genera-esercizi.mjs --verifica`**: controlla che in ogni modulo
   `esercizi.js` abbia le stesse funzioni di `soluzioni.js`. Se una soluzione nuova viene
   aggiunta senza rigenerare gli esercizi, l'esercizio mancherebbe e il test direbbe «da
   fare» per sempre; questo passo lo scopre. Non controlla i **corpi** delle funzioni: il
   tuo codice negli esercizi resta affar tuo.

Se uno dei passi 3-5 fallisce, il lavoro si ferma, la spunta del `push` su GitHub diventa
una croce rossa, e nei dettagli leggi la stessa uscita che vedresti nel terminale: i ✗ con
«atteso / ottenuto». Puoi anche farlo partire a mano: nella pagina del repository,
«Actions» → «Corso JavaScript» → «Run workflow» (è la riga `workflow_dispatch:` in cima al
file).

> **Se vieni da Python.** È la stessa anatomia della
> [settimana 7 del corso Python](https://luciano-longo77.github.io/corso-python-filologia/#06-automazione/giorno-1): `on`, `jobs`,
> `runs-on`, `steps`, `uses` e `run`. Cambia solo il linguaggio dei comandi.

## 8. Nel tuo codice

Il workflow dei test di manink,
[`test.yml`](https://github.com/luciano-longo77/manink-manoscritti/blob/main/.github/workflows/test.yml#L19-L30)
(righe 19-30), fa per Python quello che `corso.yml` fa per JavaScript:

```yaml
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: ${{ matrix.python }}
          cache: pip
      - name: Installazione
        run: pip install -e ".[dev,binarizzazione]"
      - name: Stile (ruff)
        run: ruff check src tests
      - name: Test
        run: pytest -q
```

Passo per passo, con il corrispondente del workflow del corso:

- riga 20, `checkout`: identico;
- righe 21-24, `setup-python` con la versione di Python e una **cache** per pip (le
  librerie scaricate si conservano da un `push` all'altro): corrisponde a `setup-node`. Il
  `${{ matrix.python }}` vuol dire che il lavoro gira **quattro volte**, una per versione
  di Python (la `matrix` delle righe 17-18), per essere sicuri che manink funzioni con
  tutte;
- righe 25-26, l'installazione delle dipendenze, dichiarate in `pyproject.toml`:
  corrisponde a `npm ci`, che le prende da `package.json` e `package-lock.json`;
- righe 27-28, il controllo dello stile con ruff: il workflow del corso non ce l'ha (per
  JavaScript il programma equivalente si chiama ESLint);
- righe 29-30, i test con pytest: corrisponde a `verifica-node.mjs`.

Stessa forma, due linguaggi. Quando leggi un workflow nuovo, cerca questi quattro
momenti: prendere il codice, preparare il linguaggio, installare le dipendenze,
controllare.

## 9. Gli esercizi di oggi

Sezione `G5` di `esercizi.js`. La costante `TIPI_NOTA` è già scritta.

### Esercizio 1 · `disegnaTesto`

Riceve il contenitore e i blocchi. Cancella il contenitore; se i blocchi sono zero,
aggiunge un `<p class="vuoto">` con «Questa fase non ha testo.» e finisce; altrimenti,
per ogni blocco, costruisce l'elemento giusto secondo il tipo (paragrafo 2) e lo aggiunge.

```js
  contenitore.replaceChildren();
  if (blocchi.length === 0) {
    ___
    return;
  }
  for (const b of blocchi) {
    let el;
    if (b.tipo === "titolo") {
      el = document.createElement("h2");
      el.append(b.contenuto);
    } else if (b.tipo === "verso") {
      ___                      // il secondo riquadro del paragrafo 2
    } else if (b.tipo === "stacco") {
      el = document.createElement("div");
      el.className = "stacco";
    } else {
      el = document.createElement("p");
      el.className = ___;
      el.append(b.contenuto);
    }
    contenitore.append(el);
  }
```

<details>
<summary>Suggerimento 1</summary>

Per il caso vuoto: crea un `<p>`, `className = "vuoto"`, `textContent = "Questa fase non
ha testo."`, e `contenitore.append(p)`. Nell'ultimo ramo la classe è `b.tipo`.
</details>

<details>
<summary>Suggerimento 2</summary>

Il ramo del verso:

```js
      el = document.createElement("p");
      el.className = "verso";
      el.dataset.n = b.n ?? "";
      const n = document.createElement("span");
      n.className = "n";
      n.textContent = b.n ?? "";
      const lezione = document.createElement("span");
      lezione.className = "lezione";
      lezione.append(b.contenuto);
      el.append(n, lezione);
```

`b.n ?? ""` serve per i versi senza `@n` (capita, nei file in lavorazione): senza,
l'attributo diventerebbe la stringa `"null"`.
</details>

### Esercizio 2 · `disegnaNote`

Riceve la lista `<ol>` e le note. Cancella la lista; se le note sono zero, un solo
`<li class="vuoto">` con «Nessuna nota per questa fase.»; altrimenti, per ogni nota, un
`<li>` con dentro uno `<span class="dove">`, uno `<span class="tipo">` (con il tipo in
italiano, paragrafo 3) e il testo.

<details>
<summary>Suggerimento 1</summary>

Per ogni nota servono tre `createElement` (il `<li>` e i due `<span>`), due `className`,
due `textContent`, e alla fine `li.append(dove, tipo, nota.testo)`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  lista.replaceChildren();
  if (note.length === 0) {
    const li = document.createElement("li");
    li.className = "vuoto";
    li.textContent = "Nessuna nota per questa fase.";
    lista.append(li);
    return;
  }
  for (const nota of note) {
    const li = document.createElement("li");
    const dove = document.createElement("span");
    dove.className = "dove";
    dove.textContent = nota.dove;
    const tipo = document.createElement("span");
    tipo.className = "tipo";
    tipo.textContent = TIPI_NOTA[nota.tipo] ?? (nota.tipo || "nota");
    li.append(dove, tipo, nota.testo);
    lista.append(li);
  }
```
</details>

### Esercizio 3 · `disegnaGrafico`

Tre rami e un errore (paragrafo 4). `interventiPerMano`, `variazioni`, `graficoBarre` e
`mappaVersi` sono già importati in cima al file. I titoli dei grafici sono scritti nella
consegna, sopra la funzione: copiali esattamente, perché un test li controlla.

<details>
<summary>Suggerimento 1</summary>

Uno scheletro:

```js
  let risultato;
  if (tipo === "mani") {
    const dati = ___;                 // il riquadro del paragrafo 4, con interventiPerMano(doc)
    if (dati.length === 0) {
      risultato = document.createElement("p");
      ___
    } else {
      risultato = graficoBarre(dati, { titolo: "Interventi per mano" });
    }
  } else if (tipo === "mappa") {
    risultato = mappaVersi(variazioni(doc), { titolo: "Versi che cambiano da una fase all'altra" });
  } else if (tipo === "corpus") {
    ___
  } else {
    throw new Error(`grafico sconosciuto: ${tipo}`);
  }
  contenitore.replaceChildren(risultato);
  return risultato;
```
</details>

<details>
<summary>Suggerimento 2</summary>

I tre buchi:

```js
    const dati = Object.entries(interventiPerMano(doc))
      .map(([mano, n]) => ({ etichetta: mano, valore: n }))
      .sort((a, b) => a.etichetta.localeCompare(b.etichetta));
```

```js
      risultato.className = "vuoto";
      risultato.textContent = "Nessun intervento con @hand in questo file.";
```

```js
    const dati = catalogo.map(voce => ({ etichetta: voce.id, valore: voce.luoghi }));
    risultato = graficoBarre(dati, { titolo: "Luoghi varianti per file" });
```
</details>

**Come verificare.** Pagina di verifica, «Settimana 8», «giorno 5»; poi, se hai
installato Node, anche `npm test -- 08-visualizzatore` dalla cartella del corso: tutti
i trentotto test della settimana devono essere ✓. Poi il visualizzatore, senza
`?soluzioni`, con la lettura guidata del paragrafo 5.

## 10. I passi successivi

Il visualizzatore è un punto di partenza, non di arrivo. Tre direzioni, in ordine di
fatica.

**Migliorare il tuo.** Qualche idea, ognuna alla portata di quello che sai: due fasi
**affiancate**, una accanto all'altra, con i versi che cambiano evidenziati (hai già
`variazioni`); un pulsante «scarica il grafico» (l'SVG con `XMLSerializer` e `Blob`, come
nella settimana 7); la ricerca di una parola nel testo di tutte le fasi; un clic su un
verso della mappa che porta a quel verso. Ogni idea è una funzione nuova da scrivere,
provare con un test, e collegare in `app.js`.

**CETEIcean.** È una piccola libreria, nata nella comunità TEI, che fa una cosa molto
semplice e molto utile: trasforma un documento TEI in elementi HTML **con lo stesso
nome**, preceduto da `tei-`: `<l>` diventa `<tei-l>`, `<del>` diventa `<tei-del>`, con
tutti gli attributi. Il file appare nella pagina così com'è, e lo si impagina con il CSS
(`tei-del { text-decoration: line-through; }`) invece di scrivere una visita ricorsiva.
Per mostrare un file «com'è», è il modo più rapido; per ricostruire le **fasi** serve
comunque una logica come quella di `fasi.js`, ma la si può applicare sopra il documento
che CETEIcean ha già messo nella pagina. È il passo naturale per un'edizione che voglia
anche una vista «di tutto il file» accanto a quella per fasi.

**D3.** È la libreria di riferimento per i grafici sul web. Tutto quello che hai scritto
a mano nella settimana 7 (le scale, gli assi, i rettangoli creati da un array di dati)
D3 lo fa con funzioni già pronte e molto collaudate: `d3.scaleLinear()` è la tua
`scalaLineare`; `d3.axisBottom()` disegna un asse con le tacche e le etichette; e in più
sa animare il passaggio da una fase all'altra, il che per una mappa dei versi sarebbe
bellissimo. Adesso che sai che cosa c'è sotto (un `<svg>`, dei `<rect>`, una scala che
converte numeri in coordinate), la documentazione di D3 ti sembrerà molto meno misteriosa
di quanto sarebbe sembrata due mesi fa.

## 11. Ripasso della settimana

| Giorno | L'idea | Nel visualizzatore |
|---|---|---|
| 1 | uno **stato** in un oggetto, una funzione che **disegna**, lo stato nuovo con lo spread | `statoIniziale`, `aggiorna`, `disegnaCatalogo`, `disegnaFasi`; il giro evento → `cambia` → `disegna` di `app.js` |
| 2 | l'**hash** come «dove sono»: `hashchange`, `encodeURIComponent`, `replaceState` | `leggiHash`, `scriviHash`, `scegliFase`; il tasto «indietro» funziona |
| 3 | i file **dal computer**: `<input type="file">`, `await file.text()`, il controllo del TEI | `dimensioneLeggibile`, `leggiFileTEI`, `voceDaDocumento`; i file integrali non lasciano il computer |
| 4 | `localStorage` con JSON, difeso con `try` e con i valori ammessi; GitHub Pages | `leggiPreferenze`, `salvaPreferenze`, `fileDaPubblicare` |
| 5 | disegnare dai dati già pronti; Node, `npm test`, il workflow del corso | `disegnaTesto`, `disegnaNote`, `disegnaGrafico` |

E, in una frase per settimana, il corso intero: le **stringhe** delle sigle (1); il
catalogo come **array di oggetti** (2); la **pagina** e i suoi eventi (3); il **TEI** nel
browser (4); i file che **arrivano** con `fetch` (5); il testo di ogni **fase** (6); i
**grafici** SVG (7); e il **visualizzatore** che li tiene insieme (8). Otto settimane fa
JavaScript era una cosa nuova; adesso hai una pagina che apre i tuoi file e ne mostra la
storia, e la capisci riga per riga.

## 12. Verifica e diario

1. Perché dopo `p.append(frammento)` il frammento è vuoto, e che conseguenza ha per il
   visualizzatore?
2. Che cosa stampa `TIPI_NOTA[""] ?? ("" || "nota")`, e perché servono due operatori
   diversi?
3. Perché il workflow del corso esegue i test sulle soluzioni e non sui tuoi esercizi?
4. Che differenza c'è fra `npm install` e `npm ci`?

<details>
<summary>Risposte</summary>

1. Perché `append` **sposta** i nodi (un nodo sta in un posto solo del documento), non li
   copia. I blocchi di `testoDellaFase` si possono quindi disegnare una volta sola, e
   `disegna` li ricalcola a ogni giro.
2. `"nota"`. `TIPI_NOTA[""]` è `undefined`, quindi `??` passa a destra; lì `""` è
   «falsy», quindi `||` dà `"nota"`. `??` scatta solo con `null`/`undefined`, `||` anche
   con la stringa vuota: per un tipo sconosciuto ma non vuoto (`"editorial"`) si vuole il
   tipo così com'è, per il tipo vuoto la parola «nota».
3. Perché gli esercizi sono, per definizione, a metà: un controllo su di loro fallirebbe
   sempre. Sulle soluzioni il controllo verifica che il corso sia sano: test giusti e
   soluzioni che li superano.
4. `npm install` installa le dipendenze di `package.json` e può aggiornare
   `package-lock.json`; `npm ci` installa esattamente le versioni di `package-lock.json`,
   senza toccarlo, e si ferma se i due file non sono d'accordo. Il primo si usa sul tuo
   computer quando cambi le dipendenze, il secondo dove serve un risultato sempre uguale,
   come in GitHub Actions.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 8 · G5», e già che
ci sei rileggi le righe delle settimane passate: ci troverai le domande che, adesso, sai
risolvere.
