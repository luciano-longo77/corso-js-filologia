# Settimana 5 · Giorno 5 · Mini-progetto: la pagina del corpus

**Tempo:** circa un'ora: 20 minuti di lettura e prove, 35 di esercizi e prove nella pagina, 5 per il diario.

**Alla fine di oggi saprai:**
- ricavare da un documento TEI caricato una piccola scheda (id, titolo, fasi, versi, luoghi d'apparato) e confrontarla con il catalogo;
- mostrare in una pagina lo **stato di un caricamento** (in corso, riuscito, fallito), in modo comprensibile anche a un lettore di schermo;
- usare `finally` per rimettere la pagina in ordine qualunque cosa succeda;
- mettere insieme le funzioni della settimana in una pagina che carica tutto il corpus;
- leggere riga per riga il pulsante «Analizza» di `manink`, che usa tutto quello che hai imparato.

Oggi si chiude la settimana con una pagina vera: `corpus.html`, che trovi già nella
cartella del modulo. La pagina carica `catalogo.json`, poi carica insieme i sette file
TEI, fa di ciascuno una scheda e la confronta con il catalogo: è un piccolo controllo di
coerenza fra il catalogo e i file, come quelli che `build/catalogo.py` fa in Python nel
repository dell'edizione. Il codice di presentazione (la tabella, i pulsanti) è già
scritto; le funzioni che fanno il lavoro sono le tue: quelle di ieri e dell'altro ieri, e
le tre di oggi.

---

## 1. La scheda di un file TEI

Il catalogo dice, per ogni componimento, quante fasi ha, quanti versi, quanti luoghi
d'apparato. Ma il catalogo è un file scritto a parte: se qualcuno aggiunge un `<app>` a
un file TEI e dimentica di aggiornare il catalogo, i due non corrispondono più. Il primo
esercizio di oggi ricava gli stessi numeri **dal file**, così la pagina può confrontarli.

Contare elementi in un documento TEI lo sai fare dalla settimana 4: `querySelectorAll`
restituisce tutti gli elementi con un certo nome, e la sua `length` dice quanti sono.
Il riquadro costruisce un documento TEI minimo, con un componimento inventato di due
versi, e ne ricava due voci della scheda: l'`xml:id` della radice e il numero dei versi.

```js prova
const tei = `<TEI xmlns="http://www.tei-c.org/ns/1.0" xml:id="Prova1">
  <teiHeader><fileDesc><titleStmt><title> Gelo </title></titleStmt></fileDesc></teiHeader>
  <text><body><lg>
    <l n="1">Il gelo chiude i vetri della stalla,</l>
    <l n="2">la luna è un'unghia sopra il campanile.</l>
  </lg></body></text>
</TEI>`;
const doc = new DOMParser().parseFromString(tei, "application/xml");
const scheda = {
  id: doc.documentElement.getAttribute("xml:id"),
  versi: doc.querySelectorAll("l").length,
};
console.log(scheda);
```

```text
{ id: "Prova1", versi: 2 }
```

Nell'esercizio 1, `riassumiTEI`, aggiungerai il titolo (il testo del `<title>` dentro
`<titleStmt>`, senza gli spazi ai lati: nel riquadro c'è apposta uno spazio prima e dopo
«Gelo»), il numero delle fasi (i `<witness>`) e il numero dei luoghi d'apparato (gli
`<app>`). I test confrontano le tue schede con il catalogo per tutti e sette i file.

## 2. Lo stato di un caricamento

Sul tuo computer, con il server locale, i sette file arrivano in qualche decina di
millisecondi: la pagina sembra istantanea. Ma pubblicata su GitHub Pages e aperta da un
telefono in treno, la stessa pagina può impiegare secondi, e un file può non arrivare.
Una pagina ben fatta dice sempre a chi la usa **che cosa sta succedendo**: sta caricando,
ha finito, qualcosa è andato storto (e che cosa). È lo **stato di caricamento**: l'hai
visto mercoledì in `docs.html` («Caricamento…»), e lo vedrai fra poco in `manink`.

Uno schema semplice, che usa quello che sai dalla settimana 3: un paragrafo della pagina
riservato allo stato, con un attributo `data-stato` che dice in quale stato si trova
(`caricamento`, `pronto`, `errore`) e un testo per chi legge. L'attributo serve al CSS:
con un selettore come `[data-stato="errore"]` il paragrafo diventa rosso, senza che il
JavaScript debba occuparsi dei colori. Nel riquadro il paragrafo passa da «caricamento» a
«pronto», con un'attesa finta in mezzo.

```js prova
function aspetta(ms) {
  return new Promise(risolvi => setTimeout(risolvi, ms));
}
const stato = document.createElement("p");
palco.append(stato);

stato.dataset.stato = "caricamento";
stato.textContent = "Caricamento…";
console.log(stato.dataset.stato, "|", stato.textContent);
await aspetta(150);
stato.dataset.stato = "pronto";
stato.textContent = "Caricati 7 file.";
console.log(stato.dataset.stato, "|", stato.textContent);
console.log(stato);
```

```text
caricamento | Caricamento…
pronto | Caricati 7 file.
<p data-stato="pronto">Caricati 7 file.</p>
```

(Sopra l'uscita, nel riquadro, compare anche il paragrafo stesso, con il suo testo
finale.) Ricordi `dataset` dalla settimana 3: `stato.dataset.stato = "pronto"` scrive
l'attributo `data-stato="pronto"`, come mostra l'ultima stampa.

### Per chi non vede lo schermo

Chi usa un lettore di schermo non vede comparire «Caricamento…»: il lettore legge la
pagina quando gliela chiedi, e non si accorge da solo che un paragrafo è cambiato. Due
attributi risolvono il problema:

- **`role="status"`** sul paragrafo dello stato (nell'HTML della pagina) dice al lettore
  di schermo che quel paragrafo contiene messaggi di stato: quando il suo testo cambia,
  il lettore lo annuncia, senza interrompere quello che sta leggendo;
- **`aria-busy="true"`** dice che una parte della pagina è «occupata», cioè in
  aggiornamento; quando il lavoro è finito l'attributo si toglie, con
  `removeAttribute("aria-busy")` (il contrario di `setAttribute`).

Sono gli attributi **ARIA** (*Accessible Rich Internet Applications*), il vocabolario
standard per descrivere ai lettori di schermo che cosa fa una pagina. Li ritroverai nella
settimana 7, per i grafici.

## 3. Rimettere in ordine: `finally`

Martedì hai visto `finally`, il blocco che viene eseguito sempre, dopo il `try` o dopo il
`catch`. Con gli stati di caricamento trova il suo uso naturale. Pensa al pulsante
«Carica il corpus»: mentre la pagina carica, conviene **disattivarlo**, perché un secondo
clic farebbe partire un secondo caricamento in parallelo al primo (e il primo, finendo
dopo, potrebbe sovrascrivere il secondo: lo vediamo nel paragrafo 6). Alla fine va
riattivato, **sia** se il caricamento è riuscito **sia** se è fallito: è il compito di
`finally`.

Nel riquadro, la funzione `caricaFintoConStato` disattiva il pulsante, mostra
«Caricamento…», aspetta, e poi o riesce o lancia un errore (a seconda dell'argomento);
il `catch` mostra l'errore, il `finally` riattiva il pulsante. La chiamiamo due volte,
una che riesce e una che fallisce, e alla fine colleghiamo il pulsante, così puoi
provarla anche cliccando: a ogni clic, alternativamente, riesce o fallisce, con un'attesa
di un secondo e mezzo.

```js prova
function aspetta(ms) {
  return new Promise(risolvi => setTimeout(risolvi, ms));
}
const pulsante = document.createElement("button");
pulsante.textContent = "Carica";
const stato = document.createElement("p");
palco.append(pulsante, stato);

async function caricaFintoConStato(riesce, ms) {
  pulsante.disabled = true;
  stato.textContent = "Caricamento…";
  try {
    await aspetta(ms);
    if (!riesce) {
      throw new Error("impossibile caricare AuIn9.public.xml: HTTP 404");
    }
    stato.textContent = "Caricato.";
  } catch (errore) {
    stato.textContent = `Errore: ${errore.message}`;
  } finally {
    pulsante.disabled = false;
  }
  console.log(stato.textContent, "| pulsante disattivato:", pulsante.disabled);
}

await caricaFintoConStato(true, 100);
await caricaFintoConStato(false, 100);
let clic = 0;
pulsante.addEventListener("click", () => {
  clic++;
  caricaFintoConStato(clic % 2 === 1, 1500);
});
```

```text
Caricato. | pulsante disattivato: false
Errore: impossibile caricare AuIn9.public.xml: HTTP 404 | pulsante disattivato: false
```

**Prova tu.** Premi «Carica» nel riquadro: per un secondo e mezzo il pulsante è grigio e
non risponde, poi torna attivo. Prova a cliccarlo più volte mentre è grigio: non succede
niente, ed è proprio quello che vogliamo. Ora cancella il blocco `finally` (lasciando la
riga `pulsante.disabled = false;` solo dentro il `try`, dopo «Caricato.»): al primo
errore il pulsante resta grigio per sempre. È il guasto che `finally` previene.

Questo schema (stato iniziale, `try` con il lavoro, `catch` con il messaggio, `finally`
con la pulizia) è l'esercizio 2, `caricaConStato`, scritto una volta per tutte come
funzione: riceve l'elemento dello stato e il **compito** da eseguire, cioè una funzione
`async` senza argomenti, per esempio `() => caricaJSON(indirizzo)`. Consegnare il compito
come funzione, invece della sua promessa, permette a `caricaConStato` di decidere
**quando** farlo partire: dopo aver scritto «Caricamento…».

## 4. Tutto insieme: dal catalogo alle schede

L'esercizio 3, `schedeDelCorpus`, mette in fila il lavoro della settimana in tre righe:
dal catalogo agli indirizzi (`indirizziDelCorpus`, ieri), dagli indirizzi ai documenti e
agli errori (`caricaCorpus`, ieri), dai documenti alle schede (`riassumiTEI`, oggi). Per
l'ultimo passo serve `map` sull'array dei caricati, e per il secondo la
**destrutturazione** della settimana 2, che permette di prendere insieme le due proprietà
dell'oggetto restituito da `caricaCorpus`:

```js
const { caricati, errori } = await caricaCorpus(urls);
```

È lo stesso che scrivere `const esito = await caricaCorpus(urls);` e poi usare
`esito.caricati` ed `esito.errori`, ma più breve.

## 5. La pagina `corpus.html`

Quando i tre esercizi di oggi passano i test, accendi il server e apri:

```text
http://localhost:8000/moduli/05-asincrono/corpus.html
```

Premi «Carica il corpus»: compare la tabella dei sette file, con le schede ricavate dai
file e, nell'ultima colonna, il confronto con il catalogo. Poi prova le tre caselle:

- **aggiungi un file che non esiste**: aggiunge al catalogo una voce `AuIn9.public.xml`;
  sotto la tabella compare l'errore con il 404, e gli altri file si caricano lo stesso
  (è `Promise.allSettled` al lavoro);
- **aggiungi un file non ben formato**: aggiunge `esempio-rotto.xml`, e compare l'errore
  «XML non ben formato» (è il controllo di `parsererror` in `caricaTEI`);
- **rallenta**: aspetta un secondo prima di caricare, con la tua `aspetta`, così vedi lo
  stato «Caricamento…» con lo sfondo giallo e il pulsante disattivato.

Se non hai ancora finito gli esercizi, la pagina te lo dice; per vedere come deve
apparire, aggiungi `?soluzioni` all'indirizzo, e la pagina userà `soluzioni.js` al posto
dei tuoi esercizi.

**Prova tu.** Apri gli strumenti di Edge (F12), scheda Rete, e ricarica il corpus con le
caselle attive: vedi la richiesta di `catalogo.json`, poi nove richieste di file TEI che
partono **insieme**, due delle quali (il 404 e il file rotto) finiscono in modo diverso.
Nel menu della limitazione scegli «3G lenta» e ricarica ancora: adesso lo stato di
caricamento si vede anche senza la casella «rallenta».

### Che cosa c'è dentro

Apri `corpus.html` in VS Code. La parte HTML ha un pulsante, tre caselle, il paragrafo
dello stato (con `role="status"`), un paragrafo per il riepilogo, una tabella nascosta
(`hidden`) e un elenco per gli errori. Nel CSS, le regole con `[data-stato="caricamento"]`
e `[data-stato="errore"]` colorano lo stato. Poi ci sono due `<script>`.

Il primo è uno script **classico** (senza `type="module"`): controlla se la pagina è stata
aperta con un doppio clic (`location.protocol === "file:"`) e in quel caso mostra
l'avviso giallo di mercoledì. Deve essere classico perché i moduli, aperti da `file://`,
non partono nemmeno.

Il secondo è il modulo che fa il lavoro. Le prime righe meritano attenzione:

```js
const usaSoluzioni = new URLSearchParams(location.search).has("soluzioni");
const nomeFile = usaSoluzioni ? "soluzioni.js" : "esercizi.js";
document.querySelector("#fonte").textContent = nomeFile;
const es = await import(`./${nomeFile}`);
```

- `location.search` è la parte dell'indirizzo dopo il `?`; `URLSearchParams` la legge,
  e `.has("soluzioni")` dice se c'è `?soluzioni`.
- `usaSoluzioni ? "soluzioni.js" : "esercizi.js"` è l'**operatore condizionale**: si
  scrive `condizione ? valore1 : valore2`, e vale `valore1` se la condizione è vera,
  `valore2` altrimenti. È un `if`/`else` in forma di espressione, comodo per scegliere
  fra due valori in una riga.
- `await import(...)`: è l'`import` della settimana 3, ma scritto **come una funzione**,
  con le parentesi. Questa forma si chiama *import dinamico*: invece di essere fissato
  in cima al file, l'indirizzo del modulo si decide mentre il codice gira (qui: esercizi
  o soluzioni). E siccome caricare un modulo richiede tempo, `import(...)` restituisce...
  una promessa, che si aspetta con `await`. Il risultato, `es`, è un oggetto con tutte le
  funzioni esportate: `es.caricaJSON`, `es.schedeDelCorpus`... È lo stesso meccanismo
  che usa la pagina di verifica.

Poi gli indirizzi dei dati, calcolati con `import.meta.url` come ieri. Qui il modulo è
dentro la pagina, quindi `import.meta.url` è l'indirizzo di `corpus.html`:

```js
const CARTELLA_DATI = new URL("../../dati/", import.meta.url);
const URL_CATALOGO = new URL("catalogo.json", CARTELLA_DATI);
```

Infine la funzione `caricaIlCorpus`, collegata al clic del pulsante. In sostanza fa
questo (ho tolto le righe che svuotano la tabella e quelle che gestiscono gli esercizi
non ancora svolti):

```js
async function caricaIlCorpus() {
  pulsante.disabled = true;
  try {
    const risultato = await es.caricaConStato(stato, async () => {
      if (document.querySelector("#lento").checked) await es.aspetta(1000);
      const catalogo = await es.caricaJSON(URL_CATALOGO);
      const voci = [...catalogo];
      // ... qui le caselle aggiungono a voci le due voci finte
      const { schede, errori } = await es.schedeDelCorpus(voci, CARTELLA_DATI);
      return { catalogo, schede, errori };
    });
    if (risultato === null) return;     // caricaConStato ha già scritto l'errore
    // ... una riga di tabella per ogni scheda, un elemento di elenco per ogni errore
  } finally {
    pulsante.disabled = false;
  }
}
```

Leggila dall'esterno verso l'interno. Il pulsante si disattiva, e un `finally` lo
riattiverà comunque. Il lavoro vero è il **compito** consegnato a `caricaConStato`: una
funzione freccia `async`, scritta al volo, che (se la casella «rallenta» è spuntata)
aspetta un secondo, carica il catalogo, gli aggiunge le voci finte, carica il corpus e
restituisce tutto in un oggetto. `caricaConStato` mostra «Caricamento…», esegue il
compito, e poi o restituisce il risultato o mostra l'errore e restituisce `null`. Nota
`[...catalogo]`: lo spread (settimana 2) fa una **copia** dell'array, così le voci finte
non finiscono nell'array originale.

Il resto della pagina costruisce la tabella con `createElement` e `textContent`, come
nella settimana 3: anche i titoli e i messaggi d'errore, che vengono dai file e dal
server, entrano nella pagina come testo, mai come HTML.

## 6. Lettura guidata: il pulsante «Analizza» di `manink`

Il codice più ricco di asincronia nei tuoi repository è nella pagina web di
`manink-manoscritti`. Quando premi «Analizza», la pagina prepara Python nel browser (la
prima volta), legge le immagini delle carte, le manda all'analisi e mostra i risultati.
Sono le
[righe 366–403 di web/index.html](https://github.com/luciano-longo77/manink-manoscritti/blob/main/web/index.html#L366-L403);
le riporto per intero, tranne l'elenco delle opzioni (righe 381–383), che qui non conta.

```js
$("#avvia").onclick = async () => {
  inCorso = true; aggiornaPulsante();
  $("#risultati").style.display = "none";
  $("#log").textContent = ""; $("#log").style.display = "none";
  avvio = performance.now();
  try {
    if (!pronto) await avviaWorker();
    stato(location.protocol === "file:" ? "Analisi in corso… (la pagina può sembrare ferma: attendi)" : "Analisi in corso…", -1);
    await new Promise(r => setTimeout(r, 50));   // lascia disegnare lo stato prima del calcolo
    const file = await Promise.all(carte.map(c => leggiFile(c.file)));
    const riferimenti = [];
    for (const m of maniRif) if (m.files.length) riferimenti.push({ nome: m.nome, file: await Promise.all(m.files.map(leggiFile)) });
    const tomlFile = $("#toml").files[0];
    const msg = {
      tipo: "analizza", file, riferimenti, toml: tomlFile ? await tomlFile.text() : null,
      opzioni: { /* ... le opzioni del modulo ... */ },
    };
    const esito = await new Promise((ok, ko) => {
      worker.onmessage = e => {
        const d = e.data;
        if (d.tipo === "avanza") { stato(d.testo, -1); log(d.testo); }
        else if (d.tipo === "log") log(d.testo);
        else if (d.tipo === "fatto") ok(d);
        else if (d.tipo === "errore") ko(new Error(d.testo));
      };
      worker.postMessage(msg, [/* ... i dati delle immagini ... */]);
    });
    mostraRisultati(esito);
    stato(`Fatto in ${((performance.now() - avvio) / 1000).toFixed(0)} s.`, null);
  } catch (err) {
    stato("Errore: " + err.message, null, "errore");
    if (worker && !pronto) { worker.terminate(); worker = null; }
  } finally {
    inCorso = false; aggiornaPulsante();
  }
};
```

Prendila con calma, un pezzo alla volta: c'è dentro tutta la settimana.

**Riga 366.** `$("#avvia").onclick = async () => { ... }`: il gestore del clic è una
funzione freccia `async` (`$` è una funzione di comodo della pagina che fa
`document.querySelector`). Assegnarla a `onclick` è un modo più vecchio di
`addEventListener("click", ...)`: è la stessa callback, come `onload` nel `FileReader` di
lunedì.

**Righe 367–370.** `inCorso = true; aggiornaPulsante();` disattiva il pulsante e ne
cambia la scritta in «Analisi in corso…» (lo fa la funzione `aggiornaPulsante`, alla riga
299). Poi nasconde i risultati vecchi e annota l'ora d'inizio con `performance.now()`, un
cronometro preciso come `Date.now()`.

**Riga 372.** `if (!pronto) await avviaWorker();`: la prima volta prepara Python, che
richiede parecchi secondi; `avviaWorker` restituisce una promessa, e il clic aspetta.

**Riga 374.** `await new Promise(r => setTimeout(r, 50));` con il commento «lascia
disegnare lo stato prima del calcolo». Questa riga la puoi capire solo dopo lunedì. La
riga precedente ha scritto «Analisi in corso…» nella pagina, ma il browser ridisegna la
pagina solo quando il lettore è libero (paragrafo 4 di lunedì: un solo lettore). Se il
codice proseguisse subito con un calcolo pesante, la scritta comparirebbe solo alla fine,
quando non serve più. Aspettare 50 millisecondi con una promessa (è la tua `aspetta`!)
libera il lettore per un attimo, il browser ridisegna, e poi il lavoro riprende.

**Righe 375–377.** Le carte si leggono tutte insieme con `Promise.all` (ieri); i ritagli
di riferimento si leggono mano per mano: un ciclo `for...of` con un `await Promise.all`
dentro, cioè le mani una dopo l'altra, e i ritagli di ciascuna mano tutti insieme.

**Riga 380.** `tomlFile ? await tomlFile.text() : null`: l'operatore condizionale
del paragrafo 5, con un `await` dentro: se è stato scelto un file di configurazione, lo
legge come testo (è l'`await file.text()` che userai nella settimana 8), altrimenti `null`.

**Righe 385–394.** Il cuore. L'analisi gira in un *worker*, un secondo lettore che il
browser mette a disposizione per i calcoli pesanti, così la pagina non si blocca. Pagina e
worker si parlano con messaggi: `worker.postMessage(msg)` manda, e la callback
`worker.onmessage` riceve. È un'interfaccia a callback, come `richiediFascicolo`: e il
codice fa esattamente quello che hai fatto martedì con `chiediFascicolo`, la **avvolge in
una promessa**. `new Promise((ok, ko) => ...)` (qui le due funzioni si chiamano `ok` e
`ko`), e nella callback dei messaggi: se il worker dice «fatto», `ok(d)` mantiene la
promessa con i risultati; se dice «errore», `ko(new Error(...))` la rifiuta. Gli altri
messaggi (avanzamento, log) aggiornano la pagina strada facendo, senza concludere la
promessa. Così tutto il dialogo con il worker diventa una riga sola per chi legge:
`const esito = await ...`.

**Righe 397–399.** Il `catch` raccoglie qualunque errore di tutto il percorso:
Python che non si avvia, un file che non si legge, un errore dell'analisi. Lo mostra
con la funzione `stato`, e se Python non era ancora pronto chiude il worker, per
ripartire da capo al prossimo clic.

**Righe 400–402.** Il `finally` riattiva il pulsante, in ogni caso. È il paragrafo 3 di
oggi, applicato a un programma vero.

Un'unica osservazione critica, piccola: la funzione `stato` (riga 291) scrive il testo
con `innerHTML`, e alla riga 398 il testo contiene `err.message`, cioè un messaggio
d'errore che arriva da Python o dal browser e che può contenere, per esempio, il nome di
un file scelto dall'utente. Il rischio pratico è minimo (l'utente dovrebbe chiamare un
suo file in modo strano per danneggiare sé stesso), ma per un messaggio di testo
`textContent` è la scelta più sicura, e costa uguale.

### Lo stesso lavoro in Python

Nel repository dell'edizione, `build/catalogo.py` fa con i file TEI un lavoro simile a
quello di `corpus.html`: per ogni file ricava una scheda (titolo, segnatura, data, versi,
fasi) e compone il catalogo. La funzione `scheda` comincia alla
[riga 35](https://github.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/blob/main/build/catalogo.py#L35),
e alla [riga 86](https://github.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/blob/main/build/catalogo.py#L86)
c'è la riga che la applica a tutti i file:

```python
    md = genera_md([scheda(f) for f in files])
```

Una *comprehension* (in JavaScript sarebbe un `map`) che legge i file **uno dopo
l'altro**, ciascuno con `etree.parse`, che aspetta il disco e poi prosegue. Niente
promesse, niente `await`: per uno script che gira nel terminale, l'attesa non disturba
nessuno, e un file mancante interrompe tutto con un'eccezione, che è proprio quello che
si vuole da uno strumento di controllo. Nel browser le stesse operazioni diventano
asincrone, perché la pagina deve restare viva mentre aspetta, e perché i file arrivano
da un server, non dal disco. Stesso lavoro, due ambienti, due stili.

### Un problema sottile: le risposte fuori ordine

Ultima lettura, breve. In `castello-dell-anima-edizione`, la pagina `site/sources.html`
mostra il file sorgente scelto da un menu a tendina. Alla
[riga 53](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/site/sources.html#L53)
il menu chiama `load(pick.value)` a ogni cambio, e la funzione `load` (righe 44–52) fa
`fetch` del file e, quando arriva, lo scrive nella pagina. Immagina di scegliere un file
grande, e subito dopo uno piccolo: partono due richieste. Il file piccolo arriva prima e
viene mostrato; poi arriva quello grande, e lo **sovrascrive**. La pagina mostra il file
che non hai scelto per ultimo, con il menu che dice il contrario. Le risposte non
arrivano per forza nell'ordine delle richieste: è il paragrafo 4 di lunedì, con la rete
al posto di `setTimeout`.

Due rimedi semplici: disattivare il menu durante il caricamento (come il pulsante di
oggi), oppure contare le richieste e, quando una risposta arriva, scriverla solo se è
ancora l'ultima chiesta. In uno schizzo:

```js
let ultima = 0;
async function load(path) {
  ultima = ultima + 1;
  const numero = ultima;                   // il numero di questa richiesta
  const testo = await caricaTesto(path);
  if (numero !== ultima) return;           // nel frattempo ne è partita un'altra: questa è vecchia
  // ... mostra il testo
}
```

Nel tuo visualizzatore, dove si potrà passare velocemente da un file all'altro, questo
problema si presenterà: adesso sai riconoscerlo.

## 7. Ripasso della settimana

| Giorno | Idea | In una riga |
|---|---|---|
| 1 | asincronia, callback | il codice non aspetta: consegna una funzione da chiamare dopo; prima finisce il codice in corso, poi la coda |
| 1 | `setTimeout(fn, ms)` | esegue `fn` dopo `ms` millisecondi (almeno) |
| 2 | `Promise` | la ricevuta di un risultato futuro: in attesa, mantenuta (valore) o rifiutata (errore) |
| 2 | `then` / `catch` | callback consegnate alla promessa; le catene restano dritte |
| 2 | `async` / `await` | `await` sospende la funzione (non il browser) e vale il risultato, o lancia l'errore; una funzione `async` restituisce sempre una promessa |
| 2 | `try` / `catch` / `finally` | intercettare gli errori; `finally` viene eseguito sempre |
| 3 | `fetch(url)` | promessa della risposta; poi `ok`, `status`, e `await risposta.text()` o `.json()` |
| 3 | tre famiglie di errori | rete (`fetch` lancia), HTTP (`ok` è `false`), contenuto (`SyntaxError`, `parsererror`) |
| 3 | server e origine | `file://` non può caricare niente; con il server pagina e dati hanno la stessa origine |
| 4 | `new URL(rel, base)` | completare un indirizzo; nei moduli la base è `import.meta.url` |
| 4 | `Promise.all` | tutto insieme, tutto o niente |
| 4 | `Promise.allSettled` | tutto insieme, un esito per ciascuno |
| 5 | stato di caricamento | dire sempre che cosa succede: `data-stato`, `role="status"`, `aria-busy`, `finally` |

Con queste funzioni hai i mattoni per il resto del corso: la settimana prossima
`caricaTEI` ti darà i documenti da cui ricostruire le fasi, e nella settimana 8 il
visualizzatore caricherà il corpus con `caricaCorpus` e mostrerà lo stato con
`caricaConStato`.

## 8. Gli esercizi di oggi

Sezione `G5` di `esercizi.js`.

### Esercizio 1 · `riassumiTEI`

Riceve un documento TEI (già caricato) e restituisce la scheda
`{ id, titolo, fasi, versi, luoghi }`, come descritto nel commento e nel paragrafo 1. Per
`esempio.xml`: `{ id: "Esempio1", titolo: "Novembre", fasi: 4, versi: 12, luoghi: 7 }`.
Attenzione al titolo: nel file ci sono **due** `<title>` (uno nel `<titleStmt>` e uno nel
`<msItem>`): prendi quello dentro `<titleStmt>`, con un selettore che contiene due nomi
separati da uno spazio («un `title` dentro un `titleStmt`», settimana 3).

<details>
<summary>Suggerimento 1</summary>

Un oggetto con cinque proprietà. `getAttribute("xml:id")` sulla radice
(`doc.documentElement`); `querySelector("titleStmt title").textContent.trim()`; tre
`querySelectorAll(...).length`, con `"witness"`, `"l"` e `"app"`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  return {
    id: doc.documentElement.getAttribute("xml:id"),
    titolo: doc.querySelector("titleStmt title").textContent.trim(),
    fasi: doc.querySelectorAll("witness").length,
    versi: doc.querySelectorAll("l").length,
    luoghi: doc.querySelectorAll("app").length,
  };
```
</details>

### Esercizio 2 · `caricaConStato`

Il paragrafo 3 trasformato in funzione. Riceve l'elemento dello stato e il compito (una
funzione `async` senza argomenti). Prima di tutto, **senza aspettare niente**, scrive lo
stato «caricamento» (`dataset.stato`, il testo «Caricamento…» con i tre puntini come un
solo carattere, come nel commento, e `aria-busy="true"`). Poi esegue il compito dentro un
`try`. Se riesce: stato «pronto», testo vuoto, e restituisce il risultato del compito. Se
fallisce: stato «errore», testo `Errore: ` seguito dal messaggio, e restituisce `null`.
In un `finally` toglie `aria-busy`.

```js
export async function caricaConStato(elemento, compito) {
  elemento.dataset.stato = "caricamento";
  elemento.textContent = "Caricamento…";
  elemento.setAttribute("aria-busy", "true");
  try {
    ___
  } catch (errore) {
    ___
  } finally {
    ___
  }
}
```

<details>
<summary>Suggerimento 1</summary>

Nel `try`: `const risultato = await compito();` (le parentesi: il compito è una funzione,
va chiamata), poi lo stato e il testo, poi `return risultato;`. Un `return` dentro un
`try` non impedisce al `finally` di essere eseguito: il `finally` parte comunque, subito
prima che la funzione restituisca il valore.
</details>

<details>
<summary>Suggerimento 2</summary>

Nel `catch`: `elemento.dataset.stato = "errore";`,
`` elemento.textContent = `Errore: ${errore.message}`; ``, `return null;`.
Nel `finally`: `elemento.removeAttribute("aria-busy");`.
</details>

Il carattere «…» (tre puntini in un solo carattere, diverso da tre punti `...`) è più
semplice copiarlo dal commento dell'esercizio che cercarlo sulla tastiera.

### Esercizio 3 · `schedeDelCorpus`

Il paragrafo 4: dal catalogo e dalla cartella dei file, alle schede e agli errori.
Restituisce `{ schede, errori }`, dove `errori` è lo stesso array di `caricaCorpus`.

<details>
<summary>Suggerimento</summary>

```js
  const urls = indirizziDelCorpus(catalogo, base);
  const { caricati, errori } = await caricaCorpus(urls);
  const schede = caricati.map(c => riassumiTEI(c.doc));
  return { schede, errori };
```
</details>

Verifica: [pagina di verifica](../../verifica.html), «Settimana 5», «giorno 5». Poi, se
tutto passa, apri `corpus.html` con il server (paragrafo 5) e prova le tre caselle. Se
qualcosa non va, la verifica di tutti i giorni insieme («tutti i giorni») ti dice quale
funzione della settimana manca.

## 9. Verifica e diario

1. Perché `caricaConStato` riceve il compito come funzione (`() => caricaJSON(url)`) e
   non direttamente la promessa (`caricaJSON(url)`)?
2. A che cosa serve `finally` nel pulsante «Carica il corpus»?
3. Nella riga 374 di `manink`, perché un'attesa di 50 millisecondi fa comparire la scritta
   «Analisi in corso…»?
4. In `sources.html`, scegli un file grande e subito dopo uno piccolo. Quale file vedi
   alla fine, e perché?

<details>
<summary>Risposte</summary>

1. Perché così è `caricaConStato` a decidere quando farlo partire: prima scrive
   «Caricamento…», poi chiama il compito. Con la promessa, il caricamento sarebbe già
   partito prima di entrare nella funzione.
2. A riattivare il pulsante sia dopo un caricamento riuscito sia dopo un errore: senza,
   dopo un errore il pulsante resterebbe disattivato.
3. Perché il browser ridisegna la pagina solo quando il codice in corso lascia libero il
   lettore. L'`await` di una promessa sospende la funzione, il lettore si libera, la
   pagina viene ridisegnata con la scritta nuova, e poi il lavoro riprende.
4. Probabilmente quello grande: arriva per ultimo e sovrascrive quello piccolo, anche se
   l'ultima scelta era il piccolo. Le risposte arrivano nell'ordine in cui sono pronte,
   non in quello delle richieste.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 5 · G5», e una
riga di bilancio della settimana: che cosa ti è rimasto più chiaro dell'asincronia, e che
cosa vuoi rivedere prima della settimana 6.
