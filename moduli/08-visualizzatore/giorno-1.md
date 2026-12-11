# Settimana 8 · Giorno 1 · Progettare l'app: i pezzi e lo stato

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- aprire il visualizzatore della settimana e riconoscere i file che lo compongono, uno per ogni lavoro;
- che cos'è lo **stato** di una pagina e perché conviene tenerlo in un oggetto solo;
- scrivere una funzione che **disegna** la pagina guardando solo lo stato;
- cambiare lo stato senza modificare l'oggetto vecchio, con lo spread `{ ...stato, ...modifiche }`;
- disegnare il catalogo e i pulsanti delle fasi a partire dai dati, senza `innerHTML`.

Questa è l'ultima settimana. Nelle sette precedenti hai costruito i pezzi uno alla volta:
le stringhe delle sigle, il catalogo come array di oggetti, la pagina e i suoi eventi,
il TEI letto con `DOMParser`, il caricamento con `fetch`, il testo di ogni fase, i
grafici SVG. Questa settimana li **metti insieme** in un programma vero: il
**visualizzatore**, una pagina che apre i file dell'edizione (gli specimen, l'esempio
didattico, e soprattutto i tuoi file integrali, direttamente dal tuo computer) e ne
mostra le fasi, le note e i grafici.

Mettere insieme dei pezzi sembra la parte facile; in pratica è quella in cui le pagine
scritte in fretta (anche dall'AI) diventano difficili da correggere. Oggi impariamo il
modo di organizzare il lavoro che rende una pagina come questa leggibile anche fra sei
mesi.

---

## 1. Il visualizzatore finito, per cominciare

Prima di scrivere, guarda dove arriverai. Accendi il server dalla cartella del corso,
come sempre:

```bash
python3 strumenti/server.py
```

(Su Windows `python` o `py` al posto di `python3`.) Si apre la pagina di verifica; nella
barra degli indirizzi di Edge sostituisci la parte dopo `localhost:8000/` con:

```text
moduli/08-visualizzatore/visualizzatore.html?soluzioni
```

e premi Invio. Quel `?soluzioni` in fondo dice alla pagina di usare le soluzioni di
riferimento invece dei tuoi esercizi: è il visualizzatore **finito**. Prova:

1. nel catalogo a sinistra fai clic su «Novembre»: è `esempio.xml`, il componimento
   inventato per il corso, con il testo leggibile;
2. sopra il testo ci sono i pulsanti delle fasi, Tc, Tb0, Tb1, T1: premili uno dopo
   l'altro e guarda cambiare il titolo e i versi 2, 3, 6, 7 e 12;
3. in alto, «Testo» passa da «di lettura» a «diplomatico»: le cassature restano visibili,
   barrate, e le aggiunte sono sottolineate a puntini, con il colore della mano;
4. «Grafico» passa dagli interventi per mano alla mappa dei versi;
5. guarda la barra degli indirizzi mentre fai tutto questo: finisce con qualcosa come
   `#Esempio1/txt-3`. Premi il tasto «indietro» del browser: torni alla fase di prima.
6. Apri anche uno specimen, per esempio «Amore»: il testo è oscurato (▒▒▒), ma le fasi,
   le note del curatore e i grafici sono quelli veri.

Ora togli `?soluzioni` dall'indirizzo e ricarica. La pagina è quasi vuota: dice che
«si accende quando avrai scritto `statoIniziale` e `aggiorna` (giorno 1)». In fondo c'è
un riquadro, **Officina**, con l'elenco dei pezzi: quindici funzioni, tutte con il
cerchio vuoto ○. Sono le funzioni che scriverai questa settimana, in `esercizi.js`. Ogni
volta che ne finisci una, la parte di pagina che le corrisponde si accende. Alla fine
della settimana il visualizzatore funzionerà con il **tuo** codice.

> **Se il visualizzatore non si apre.** Se vedi un riquadro che parla di «doppio clic»,
> hai aperto il file direttamente dalla cartella invece che dal server: il browser, per
> sicurezza, non carica moduli JavaScript da `file://` (settimana 5). Accendi il server
> e usa l'indirizzo che comincia con `http://localhost:8000/`.

## 2. I pezzi: un file per ogni lavoro

Apri in VS Code la cartella `moduli/08-visualizzatore/`. Oltre alle lezioni e
agli esercizi ci sono questi file:

| File | Che lavoro fa | Viene dalla settimana |
|---|---|---|
| `visualizzatore.html` | lo scheletro della pagina: titoli, contenitori vuoti, i controlli | 3 |
| `visualizzatore.css` | l'aspetto: colori, caratteri, impaginazione | 3 |
| `tei.js` | leggere il TEI: `analizzaXML`, `metadati`, `fasi`, `mani`, i conteggi | 4 e 5 |
| `fasi.js` | ricostruire il testo di una fase e trovare le sue note | 6 |
| `grafici.js` | disegnare con SVG: barre e mappa dei versi | 7 |
| `esercizi.js` | i quindici pezzi che scrivi tu questa settimana | 8 |
| `app.js` | il direttore d'orchestra: collega i pezzi, ascolta gli eventi | 8 |
| `dati/due-componimenti.xml` | un file di prova con due componimenti inventati | 8 |

I tre moduli `tei.js`, `fasi.js` e `grafici.js` sono il lavoro delle settimane 4-7,
riscritto qui **completo**, così che il visualizzatore stia in piedi da solo anche se
qualche esercizio delle settimane scorse è rimasto a metà. Aprili e scorrili: in cima a
ognuno c'è un commento che elenca che cosa contiene. Non devi modificarli; li userai
come si usa una libreria.

Perché tanti file invece di uno solo? Pensa a come è organizzata l'edizione stessa: lo
schema in `schema/`, la documentazione in `documentation/`, gli script in `build/`. Non
perché un file unico non funzionerebbe, ma perché quando qualcosa va storto sai **dove
guardare**. Con il codice è lo stesso:

- se il testo di una fase è sbagliato, il problema è in `fasi.js`, e non devi cercarlo
  fra le righe che disegnano i grafici;
- se vuoi cambiare il colore delle barre, tocchi `visualizzatore.css` e basta;
- `tei.js` non sa niente della pagina: funziona uguale in un'altra pagina, in un test, o
  in Node (giorno 5).

Chi usa chi si disegna così (una freccia vuol dire «importa da»):

```text
visualizzatore.html
  └── app.js
        ├── tei.js
        ├── fasi.js ──────────── tei.js
        └── esercizi.js  (oppure soluzioni.js, con ?soluzioni)
              ├── tei.js
              ├── fasi.js
              └── grafici.js
```

È la regola di `import`/`export` della [settimana 3](../03-la-pagina/README.md): ogni
modulo dichiara in cima, con `import`, quello che gli serve, ed esporta con `export`
quello che offre agli altri. Il disegno ha una proprietà importante: **non ci sono
cerchi**. `tei.js` non importa niente della pagina; `fasi.js` importa solo da `tei.js`;
in cima c'è `app.js`, che conosce tutti. Quando una pagina cresce, tenere le frecce in
una direzione sola è la cosa che la tiene in ordine.

> **Se vieni da Python.** È lo stesso ragionamento della
> [settimana 8 del corso Python](https://luciano-longo77.github.io/corso-python-filologia/#07-dagli-script-al-pacchetto/giorno-1):
> le funzioni di comodo raccolte in un modulo (`tei_utils`) invece che ricopiate in ogni
> script. `import { fasi } from "./tei.js"` corrisponde a `from tei_utils import fasi`.

## 3. Che cosa sa la pagina: lo stato

Una pagina interattiva deve **ricordare** delle cose: quale file è aperto, quale fase
stai guardando, se il testo è di lettura o diplomatico, quale grafico hai scelto. Questo
insieme di cose si chiama **stato** della pagina.

Il modo più naturale di ricordare, quando si comincia, è spargere le informazioni:
una variabile qui, una classe CSS là, e quando serve sapere quale fase è attiva si va a
vedere quale pulsante ha la classe `attivo`. Funziona finché la pagina è piccola. Poi
arrivano le domande difficili: il grafico è aggiornato alla fase giusta? Se apro un altro
file, la fase di prima vale ancora? Se tre punti del codice cambiano la fase, chi ha
cambiato che cosa? La pagina diventa la memoria di se stessa, e nessuno sa più dove sia
la verità.

Il rimedio è semplice da dire: **tutto quello che la pagina deve ricordare sta in un
oggetto solo**. Per il visualizzatore bastano cinque chiavi:

```js prova
const stato = {
  id: "Esempio1",       // quale file
  fase: "txt-3",        // quale fase (l'xml:id del <witness>)
  modo: "lettura",      // testo di lettura o diplomatico
  grafico: "mani",      // quale grafico
  errore: null,         // un messaggio, se qualcosa è andato storto
};
console.log(stato);
console.log(`Sto guardando ${stato.id}, fase ${stato.fase}`);
```

```text
{
  id: "Esempio1",
  fase: "txt-3",
  modo: "lettura",
  grafico: "mani",
  errore: null
}
Sto guardando Esempio1, fase txt-3
```

(L'oggetto va a capo perché su una riga sarebbe troppo lungo: è la regola di stampa
del corso.) Nota che lo stato **non contiene il testo** del componimento, né il
documento XML, né i grafici: contiene solo le **scelte**. Tutto il resto si ricava dalle
scelte: dato `id` si trova il file, data `fase` si ricostruisce il testo con `fasi.js`,
dato `grafico` si disegna il grafico. Uno stato piccolo è uno stato di cui ci si può
fidare.

**Prova tu.** Aggiungi una riga che stampa `Object.keys(stato)` (settimana 2): ottieni
l'elenco delle cinque chiavi. Ti servirà fra poco.

## 4. Una funzione che disegna

Se lo stato contiene tutte le scelte, allora la pagina si può sempre **ridisegnare da
capo** guardando solo lo stato. È l'idea più importante di oggi: una funzione,
chiamiamola `disegna`, che prende lo stato e rifà la parte di pagina che dipende da lui.
Non chiede alla pagina com'era prima; non aggiunge pezzi a quello che c'è; cancella e
ridisegna.

Ecco un visualizzatore in miniatura, tutto in un riquadro: il verso 2 di `esempio.xml`
nelle sue fasi, con un pulsante per fase. Premi **Esegui**, poi premi i pulsanti che
compaiono sotto.

```js prova
const VERSO_2 = { "txt-1": "e l'albero nudo tace nella sera;",
                  "txt-2": "e il pioppo nudo tace nella sera;",
                  "txt-3": "e il pioppo nudo tace nella sera;" };
const SIGLE = { "txt-1": "Tb0", "txt-2": "Tb1", "txt-3": "T1" };

let stato = { fase: "txt-1" };

function disegna() {
  palco.replaceChildren();                       // si cancella tutto
  for (const id of Object.keys(SIGLE)) {
    const b = document.createElement("button");
    b.textContent = SIGLE[id];
    b.setAttribute("aria-pressed", String(id === stato.fase));
    b.addEventListener("click", () => cambia({ fase: id }));
    palco.append(b);
  }
  const p = document.createElement("p");
  p.textContent = `v. 2 (${SIGLE[stato.fase]}): ${VERSO_2[stato.fase]}`;
  palco.append(p);
  console.log("disegnato:", stato.fase);
}

function cambia(modifiche) {
  stato = { ...stato, ...modifiche };            // un oggetto nuovo
  disegna();
}

disegna();
```

```text
disegnato: txt-1
```

All'avvio compare solo quella riga; ogni volta che premi un pulsante se ne aggiunge
un'altra («disegnato: txt-2», e così via) e il verso sotto i pulsanti cambia.

Guarda la forma del programma, perché è la forma di tutto il visualizzatore:

1. lo **stato** è una variabile sola (`let stato`);
2. `disegna()` legge lo stato e rifà la pagina: `replaceChildren()` (settimana 3) toglie
   tutto quello che c'era, poi si ricostruisce;
3. gli **eventi** non toccano la pagina: chiamano `cambia(...)` dicendo **che cosa** è
   cambiato;
4. `cambia` produce lo stato nuovo e chiama `disegna`.

Il giro è sempre lo stesso: **evento → cambia → nuovo stato → disegna**. Nessuna riga,
fuori da `disegna`, modifica la pagina; nessuna riga, fuori da `cambia`, modifica lo
stato. Se qualcosa si vede male, il colpevole è in `disegna`; se la scelta registrata è
sbagliata, è in `cambia` o nell'evento che l'ha chiamata. Due posti dove guardare,
invece di venti.

> **«Ma ridisegnare tutto non è uno spreco?»** Per una pagina come questa, no: rifare
> qualche decina di elementi richiede una frazione di millesimo di secondo, molto meno di
> quanto il tuo occhio possa notare. Le librerie che userai forse un giorno (React, Vue,
> Svelte) si basano sulla stessa idea, «la pagina è una funzione dello stato», e in più
> ridisegnano solo quello che è cambiato davvero. Ma l'idea è questa, e funziona anche
> senza di loro.

**Prova tu.** Aggiungi al riquadro una quarta fase, `"txt-c"`, con sigla `"Tc"` e verso
`"e il pioppo nudo tace nella sera;"`. Devi toccare solo i due oggetti in cima: la
funzione `disegna` si adatta da sola, perché costruisce i pulsanti dai dati.

## 5. Cambiare lo stato senza modificarlo

Nel riquadro, `cambia` non scrive `stato.fase = id`. Scrive:

```js
stato = { ...stato, ...modifiche };
```

I tre puntini sono lo **spread** della [settimana 2](../02-array-e-oggetti/README.md):
dentro le graffe di un oggetto nuovo, `...stato` ricopia tutte le chiavi dello stato, e
`...modifiche` subito dopo ricopia le chiavi delle modifiche, che **sovrascrivono**
quelle con lo stesso nome. Il risultato è un oggetto **nuovo**; quello vecchio resta
com'era.

Perché tanta cura? Perché in JavaScript un oggetto non si copia quando lo assegni a
un'altra variabile: le due variabili indicano **lo stesso** oggetto. Guarda:

```js prova
const prima = { id: "AuIn1", fase: "txt-2" };
const dopo = prima;          // non è una copia: è un secondo nome per lo stesso oggetto
dopo.fase = "txt-3";
console.log(prima.fase);     // anche «prima» è cambiato!

const vecchio = { id: "AuIn1", fase: "txt-2" };
const nuovo = { ...vecchio, fase: "txt-3" };
console.log(vecchio.fase, nuovo.fase);
console.log(vecchio === nuovo);
```

```text
txt-3
txt-2 txt-3
false
```

Con lo spread, il vecchio stato resta intatto. Questo permette di **confrontare** prima
e dopo (per esempio: «il file è cambiato? allora la fase di prima non vale più»), ed
evita una classe intera di errori, quelli in cui una funzione modifica di nascosto un
oggetto che un'altra parte del programma stava ancora usando.

> **Se vieni da Python.** È la stessa cosa: in Python `b = a` fra dizionari dà due nomi
> allo stesso dizionario, e la copia con le modifiche si scrive `{**stato, **modifiche}`
> (vedi i dizionari nella [settimana 2 del corso Python](https://luciano-longo77.github.io/corso-python-filologia/#01-fondamenti/giorno-3)).
> I `...` di JavaScript sono i `**` di Python.

### Una regola in più: niente chiavi inventate

Lo spread ha un difetto: accetta qualsiasi chiave. Se un giorno scrivi
`cambia({ mdoo: "diplomatico" })`, con le lettere scambiate, lo stato si ritrova una
chiave nuova `mdoo` e il modo resta «lettura». Nessun errore, nessun avviso: la pagina
semplicemente non fa quello che volevi, e tu cerchi il problema altrove.

Per questo la funzione `aggiorna` che scrivi oggi **controlla** le chiavi: ogni chiave
delle modifiche deve esistere già nello stato. Per sapere se un oggetto ha una chiave
c'è l'operatore `in`:

```js prova
const stato = { id: null, fase: null, modo: "lettura" };
console.log("modo" in stato, "mdoo" in stato);
for (const chiave of Object.keys({ mdoo: "diplomatico" })) {
  if (!(chiave in stato)) console.log(`chiave sconosciuta: ${chiave}`);
}
```

```text
true false
chiave sconosciuta: mdoo
```

Nota le parentesi in `!(chiave in stato)`: senza, il `!` si applicherebbe solo a
`chiave`. Nell'esercizio, invece di stampare, **lancerai** un errore, perché un errore di
battitura nel codice va fermato subito:

```js prova errore
const stato = { id: null, fase: null, modo: "lettura" };
const modifiche = { mdoo: "diplomatico" };
for (const chiave of Object.keys(modifiche)) {
  if (!(chiave in stato)) throw new Error(`chiave sconosciuta: ${chiave}`);
}
```

```text
✗ Error: chiave sconosciuta: mdoo
```

Nella console di Edge lo stesso errore compare in rosso come
`Uncaught Error: chiave sconosciuta: mdoo`, con il nome del file e il numero di riga:
cliccandoci sopra, Edge ti porta alla riga che ha chiamato `aggiorna` con la chiave
sbagliata.

### E una regola del dominio: la fase segue il file

Le fasi `txt-1`, `txt-2`… sono identificatori **del singolo file**: `txt-2` di AuIn1
(«tb1, seconda stesura») non ha niente a che fare con `txt-2` di AuIn2_2 («T1, intervento
su tb0»). Quindi, quando si cambia file, la fase scelta prima non vale più e deve tornare
`null` (il visualizzatore sceglierà poi una fase sensata, domani). Tranne quando chi
chiama `aggiorna` dice esplicitamente anche la fase: un link come `#AuIn2/txt-3` chiede
proprio quel file e quella fase.

È una regola piccola, ma è il genere di regola che, se non sta in un posto solo, finisce
dimenticata in metà del codice.

## 6. Il giro del visualizzatore vero

Apri `app.js`. È lungo (quasi 400 righe), ma oggi te ne servono poche. Cerca
`async function cambia`:

```js
async function cambia(modifiche) {
  const nuovo = usa("aggiorna", stato, modifiche);
  if (nuovo === SPENTO) return;
  stato = nuovo;
  usa("salvaPreferenze", localStorage, stato);
  await disegna();
}
```

È il `cambia` del riquadro, con tre differenze:

- invece di chiamare `aggiorna` direttamente, la chiama attraverso `usa("aggiorna", ...)`.
  `usa` è una piccola funzione di `app.js` che prende **il tuo** `aggiorna` da
  `esercizi.js` e lo chiama; se la funzione lancia ancora `"tocca a te"`, `usa`
  restituisce il valore speciale `SPENTO` e la pagina lo dice, invece di rompersi. È
  così che il visualizzatore «si accende» un pezzo alla volta;
- salva le preferenze (giorno 4);
- `disegna` è `async`, e quindi c'è un `await` (settimana 5): per disegnare un file che
  non ha ancora caricato, il visualizzatore deve prima fare `fetch`.

Poi cerca `async function disegna`. È più lunga del riquadro, ma la forma è la stessa:
legge `stato`, chiama i pezzi che disegnano (fra cui il tuo `disegnaCatalogo` e il tuo
`disegnaFasi`), e non modifica lo stato se non attraverso `aggiorna`. In fondo al file,
sotto `// si parte`, c'è l'avvio: `stato = usa("statoIniziale")`. È la prima funzione
che scrivi oggi.

> **Non devi capire tutto `app.js` oggi.** Lo leggiamo un pezzo al giorno: oggi lo
> stato, domani l'hash, mercoledì i file dal computer, giovedì le preferenze, venerdì il
> resto. Alla fine della settimana l'avrai letto tutto.

## 7. Disegnare dai dati: il catalogo e le fasi

Gli ultimi due esercizi di oggi disegnano due parti della pagina: la lista del catalogo
e la fila dei pulsanti delle fasi. Tutti gli strumenti li conosci dalla settimana 3;
qui li mettiamo in fila.

```js prova
const voci = [
  { id: "AuIn2", titolo: "Amore", data: "28 gennaio 1931" },
  { id: "Esempio1", titolo: "Novembre", data: "14 novembre 1932" },
];
const ul = document.createElement("ul");
for (const voce of voci) {
  const li = document.createElement("li");
  li.dataset.id = voce.id;                 // diventa l'attributo data-id
  const a = document.createElement("a");
  a.href = "#" + voce.id;
  a.textContent = voce.titolo;
  if (voce.id === "AuIn2") a.setAttribute("aria-current", "page");
  li.append(a);
  ul.append(li);
}
palco.append(ul);
console.log(ul.children.length);
console.log(ul.children[0].outerHTML);
```

```text
2
<li data-id="AuIn2"><a href="#AuIn2" aria-current="page">Amore</a></li>
```

Tre dettagli che contano:

- **`dataset.id`** scrive l'attributo `data-id`. Serve a ritrovare, partendo da un
  elemento della pagina, il dato da cui è nato (lo userà chi fa clic);
- **`aria-current="page"`** dice ai lettori di schermo «questa è la voce corrente»: per
  chi non vede il colore di sfondo, è l'unica indicazione. Il CSS del visualizzatore usa
  anche la classe `attivo` sul `<li>` per colorarlo;
- **`textContent`, mai `innerHTML`**, per tutto ciò che viene dai dati. Il titolo di un
  componimento viene da un file TEI, e un file TEI può contenere qualsiasi cosa: un
  titolo come `<img src=x onerror=...>` scritto con `innerHTML` diventerebbe un
  elemento vero, con il suo codice. Con `textContent` resta testo. Il test di
  `disegnaCatalogo` prova proprio questo caso.

Per i pulsanti delle fasi c'è un attributo in più: **`aria-pressed`**. Un pulsante che
resta «premuto» (come la fase scelta) lo dichiara con `aria-pressed="true"`; gli altri
con `"false"`. Il valore è una **stringa**, non un booleano: `String(true)` dà `"true"`.
E ogni `<button>` dentro la pagina deve avere `type="button"`: senza, dentro un modulo
HTML il pulsante farebbe da «invia» e ricaricherebbe la pagina.

```js prova
const fasi = [{ id: "txt-c", sigla: "Tc", descrizione: "testo critico" },
              { id: "txt-1", sigla: "Tb0", descrizione: "prima stesura" }];
for (const fase of fasi) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = fase.sigla;
  b.dataset.fase = fase.id;
  b.title = fase.descrizione;              // il suggerimento che compare passandoci sopra
  b.setAttribute("aria-pressed", String(fase.id === "txt-1"));
  palco.append(b);
}
console.log(palco.innerHTML);
```

```text
<button type="button" data-fase="txt-c" title="testo critico" aria-pressed="false">Tc</button><button type="button" data-fase="txt-1" title="prima stesura" aria-pressed="true">Tb0</button>
```

(Qui `innerHTML` lo usiamo per **leggere** il contenuto del palco e stamparlo: leggere
è innocuo. Il pericolo è **scrivere** con `innerHTML` testo che viene da un file.)

E chi ascolta i clic sui pulsanti? Non le tue funzioni: `app.js`, con **un solo**
ascoltatore sul contenitore delle fasi (la «delega degli eventi» della settimana 3).
Quando premi un pulsante, `app.js` legge `pulsante.dataset.fase` e chiama
`vaiA(stato.id, fase)`. Le tue funzioni disegnano; `app.js` ascolta. Anche questa è
divisione del lavoro.

## 8. Nel tuo codice

Il tuo [visualizzatore dell'indice d'impatto](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L118)
(castello-anima-TEI-IA, `tools/3-visualizzatore-indice.html`) è costruito, senza
dichiararlo, proprio con l'idea di oggi. Alla riga 118:

```js
let rows=[], issues=[], sortKey="id", sortDir=1, filterClass="";
```

Questo è lo stato della pagina: le righe lette dal file, i problemi trovati, la colonna
per cui ordinare, la direzione, il filtro. Alla riga 183 comincia
`function render(){`: è il nostro `disegna`, e rifà il cruscotto e la tabella guardando
quelle variabili. E alle righe 240 e 242 gli eventi fanno esattamente il giro di oggi,
cambiano lo stato e ridisegnano:

```js
const k=h.dataset.k; if(sortKey===k) sortDir*=-1; else {sortKey=k; sortDir=1;} render();
content.querySelector("#fc").addEventListener("change",e=>{filterClass=e.target.value; render();});
```

- Riga 240: un clic sull'intestazione di una colonna legge `h.dataset.k` (il
  `data-k` della colonna), cambia `sortKey` e `sortDir`, poi chiama `render()`.
- Riga 242: il menu del filtro cambia `filterClass` e chiama `render()`.

Quindi l'impianto è buono. Quello che il visualizzatore della settimana fa in modo
diverso, e perché:

1. **Lo stato è in cinque variabili sparse**, non in un oggetto. Funziona, ma non si
   può stampare tutto in un colpo per capire che cosa sta succedendo, né salvarlo, né
   confrontare il prima con il dopo. Con un oggetto, `console.log(stato)` dice tutto.
2. **Gli eventi modificano le variabili direttamente**, in punti diversi del file. Un
   solo `cambia` darebbe un posto unico dove controllare (come fa `aggiorna` con le
   chiavi sconosciute).
3. **`render` costruisce la pagina con `innerHTML` e stringhe**. Quasi tutto passa per
   la funzione `esc` della riga 115, che neutralizza `<`, `>`, `&` e `"`: è la cosa
   giusta, e qualcuno (tu o l'AI) ci ha pensato. Ma alla riga 222 un valore che viene
   dal file sfugge:

   ```js
   <td>${r.declClass?`<span class="badge ${CLASS_CSS[r.declClass]}">${r.declClass}</span>`:"—"}</td>
   ```

   `r.declClass` è il token `impact-…` letto dall'`@ana` del `<seg>`, e qui entra
   nell'HTML **senza** `esc`. Un `@ana` scritto male (o apposta) con dentro un `<`
   diventerebbe markup vero. Il rischio pratico è piccolo, perché il file lo apri tu e
   viene dal tuo progetto; ma la correzione è di una parola, `${esc(r.declClass)}`. È il
   motivo per cui nel visualizzatore della settimana tutto il testo dei file entra con
   `textContent` o `append`: così non c'è niente da ricordarsi di neutralizzare.

## 9. Gli esercizi di oggi

Sezione `G1` di `esercizi.js`. Apri il file in VS Code: in cima ci sono gli `import` da
`tei.js`, `fasi.js` e `grafici.js`, già pronti. Scrivi ogni funzione al posto della riga
`throw new Error("tocca a te");`.

### Esercizio 1 · `statoIniziale`

Restituisce un oggetto **nuovo** con le cinque chiavi: `id: null`, `fase: null`,
`modo: "lettura"`, `grafico: "mani"`, `errore: null`. «Nuovo» vuol dire che l'oggetto
va scritto **dentro** la funzione, dopo `return`: così ogni chiamata ne crea uno.

<details>
<summary>Suggerimento</summary>

```js
  return { id: null, fase: null, modo: "lettura", grafico: "mani", errore: null };
```
</details>

### Esercizio 2 · `aggiorna`

Riceve lo stato e le modifiche, restituisce lo stato nuovo. Tre regole (paragrafo 5):

1. ogni chiave delle modifiche deve esistere nello stato, altrimenti si lancia un
   `Error` con il messaggio «chiave sconosciuta: » seguito dal nome della chiave;
2. lo stato nuovo è `{ ...stato, ...modifiche }`;
3. se le modifiche contengono `id`, diverso da `stato.id`, e **non** contengono `fase`,
   la fase del nuovo stato diventa `null`.

Uno scheletro:

```js
  for (const chiave of Object.keys(modifiche)) {
    if (___) throw new Error(`chiave sconosciuta: ${chiave}`);
  }
  const nuovo = { ___ };
  if ("id" in modifiche && ___ && !("fase" in modifiche)) nuovo.fase = null;
  return nuovo;
```

<details>
<summary>Suggerimento 1</summary>

Per la prima riga: `!(chiave in stato)`. Per la seconda: lo spread di tutti e due gli
oggetti, nell'ordine giusto (le modifiche dopo, così vincono).
</details>

<details>
<summary>Suggerimento 2</summary>

I tre buchi sono `!(chiave in stato)`, `...stato, ...modifiche` e
`modifiche.id !== stato.id`.
</details>

### Esercizio 3 · `disegnaCatalogo`

Riceve la lista `<ul>` della pagina, l'array delle voci (come quelle di `CATALOGO`) e
l'id della voce attiva. Cancella la lista (`replaceChildren()`), poi per ogni voce
costruisce un `<li>` con `dataset.id`, un `<a>` con `href` `"#" + voce.id` e il titolo, e
uno `<span class="dettagli">` con la data. Due casi in più:

- se la voce ha `locale: true` (un file aperto dal computer, giorno 3), i dettagli dicono
  `"dal tuo computer"` invece della data;
- la voce con `id === idAttivo` ha la classe `attivo` sul `<li>` e `aria-current="page"`
  sull'`<a>`.

<details>
<summary>Suggerimento 1</summary>

Riparti dal primo riquadro del paragrafo 7. Per lo span:
`dettagli.className = "dettagli";` e
`dettagli.textContent = voce.locale ? "dal tuo computer" : voce.data;`.
Ricordati di aggiungere al `<li>` sia l'`<a>` sia lo span: `li.append(a, dettagli)`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  lista.replaceChildren();
  for (const voce of voci) {
    const li = document.createElement("li");
    li.dataset.id = voce.id;
    const a = document.createElement("a");
    a.href = "#" + voce.id;
    a.textContent = voce.titolo;
    const dettagli = document.createElement("span");
    dettagli.className = "dettagli";
    dettagli.textContent = voce.locale ? "dal tuo computer" : voce.data;
    if (voce.id === idAttivo) {
      li.classList.add("attivo");
      a.setAttribute("aria-current", "page");
    }
    li.append(a, dettagli);
    lista.append(li);
  }
```
</details>

### Esercizio 4 · `disegnaFasi`

Riceve il contenitore, l'array delle fasi (come quello di `fasi(doc)`:
`[{ id, sigla, descrizione }]`) e l'id della fase attiva. Cancella il contenitore e
crea un `<button>` per fase: `type = "button"`, testo = sigla, `dataset.fase` = id,
`title` = descrizione, `aria-pressed` = `"true"` o `"false"`.

<details>
<summary>Suggerimento</summary>

È il secondo riquadro del paragrafo 7, con `contenitore.replaceChildren()` all'inizio,
`faseAttiva` al posto di `"txt-1"` e `contenitore.append(b)` al posto di
`palco.append(b)`.
</details>

**Come verificare.** Apri la pagina di verifica (`http://localhost:8000/verifica.html`),
scegli «Settimana 8 · Il visualizzatore» e «giorno 1», premi **Verifica**. Poi apri il
visualizzatore **senza** `?soluzioni`: con i quattro esercizi fatti, il catalogo
compare, e nell'Officina le prime quattro voci hanno il segno ✓. Fare clic su un titolo
non apre ancora niente: per quello serve l'hash, domani.

## 10. Verifica e diario

1. Che cosa contiene lo stato del visualizzatore, e che cosa **non** contiene?
2. Perché `cambia` scrive `stato = { ...stato, ...modifiche }` invece di
   `stato.fase = ...`?
3. Che cosa succede, senza il controllo delle chiavi, se scrivi `cambia({ grafco: "mappa" })`?
4. Perché la fase torna `null` quando cambia il file?

<details>
<summary>Risposte</summary>

1. Contiene solo le scelte: quale file (`id`), quale fase, quale modo di lettura,
   quale grafico, e un eventuale messaggio d'errore. Non contiene il documento, il
   testo, i grafici: si ricavano dalle scelte ogni volta che si disegna.
2. Per avere un oggetto **nuovo** e lasciare intatto quello vecchio: si possono
   confrontare prima e dopo, e nessuna parte del programma si trova un oggetto cambiato
   di nascosto.
3. Lo stato riceve una chiave in più, `grafco`, il grafico resta quello di prima e non
   compare nessun errore: la pagina sembra ignorare il comando. Con il controllo,
   `aggiorna` lancia «chiave sconosciuta: grafco» e l'errore si trova subito.
4. Perché gli `xml:id` delle fasi sono propri di ogni file: `txt-2` di un componimento
   non è `txt-2` di un altro (in AuIn1 è tb1, in AuIn2_2 è T1).
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 8 · G1».
