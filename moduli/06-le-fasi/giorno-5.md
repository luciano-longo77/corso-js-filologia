# Settimana 6 · Giorno 5 · Una pagina per leggere le fasi

**Tempo:** circa un'ora: 20 minuti di lettura e prove, 35 di esercizi e di prove nella pagina, 5 per il diario.

**Alla fine di oggi saprai:**
- trovare il titolo di un componimento anche quando il file ha più di un `<head>`;
- raccogliere le note che valgono per una fase, e solo quelle;
- mostrare una fase nella pagina, in lettura o in forma diplomatica, con una funzione che ridisegna tutto da capo;
- leggere riga per riga una pagina vera che usa il tuo codice: menu a tendina, `import()` dinamico, `fetch`, delega degli eventi;
- controllare il tuo lavoro sugli specimen veri, e dire che cosa la pagina mostra e che cosa no.

Oggi i pezzi della settimana diventano una pagina. Nella cartella del modulo c'è
[`fasi.html`](fasi.html): un lettore di fasi che apre «Novembre» o uno degli specimen, ti
fa scegliere la fase e il modo (lettura o diplomatico), mostra le note del curatore e, se
clicchi un verso, la sua storia. La pagina è già scritta, ma **usa le tue funzioni**: finché
gli esercizi non sono completi, ti dice che cosa manca. Gli ultimi tre esercizi sono
proprio quelli che le servono per disegnare il testo.

---

## 1. Il titolo di una fase

Il titolo di «Novembre» è un luogo variante: `<head>` contiene un `<app>`, e la tua
`testoLettura` sa già leggerlo («Nebbia» in Tb0 e Tb1, «Novembre» in T1 e nel testo
critico). Il problema è **quale** `<head>`. Apri `AuIn2.public.xml`: nel `<body>` ci sono due
`<div>`, e il primo contiene un `<head>` con dentro soltanto la segnatura archivistica:

```xml
<div>
   <head>
      <fw type="sig" place="margin-topright">2
         <note type="physical">L'autografo è numerato in alto a destra a matita …</note>
      </fw>
      <lb/>
   </head>
</div>
```

Il titolo vero sta nel secondo `<div>`, insieme ai versi. Se prendessimo il primo `<head>`
del file, avremmo un titolo vuoto (la `testoLettura` salta `<fw>`) per tutti gli specimen.
Il criterio giusto è filologico: il titolo del componimento è il `<head>` che sta **nella
stessa divisione dei versi**, cioè il primo `<head>` il cui genitore contiene degli `<l>`.

```js prova
const testo = `<body xmlns="http://www.tei-c.org/ns/1.0">
  <div><head><fw type="sig">2</fw><lb/></head></div>
  <div><head rend="center">Il titolo</head><lg><l n="1">un verso</l></lg></div>
</body>`;
const doc = new DOMParser().parseFromString(testo, "application/xml");
const teste = Array.from(doc.querySelectorAll("head"));
console.log(teste.length);
const titolo = teste.find(h => h.parentElement.querySelectorAll("l").length > 0);
console.log(titolo);
```

```text
2
<head rend="center">Il titolo</head>
```

`find` (settimana 2) restituisce il primo elemento che soddisfa la condizione, oppure
`undefined` se nessuno la soddisfa. La condizione chiede al **genitore** del `<head>`
(`parentElement`, settimana 4) se contiene almeno un `<l>`, a qualsiasi profondità.
Funziona anche con AuIn2_2, dove i versi sono dentro i `<rdg>`: `querySelectorAll` li trova
comunque.

Questa ricerca è già pronta in cima a `esercizi.js`, come funzione non esportata
`intestazione(doc)`: restituisce il `<head>` del componimento, oppure `null`. A te resta da
scrivere `titoloDellaFase`, che la usa insieme a `testoLettura`.

Un'occhiata agli specimen, con le tue funzioni, dice già qualcosa: in AuIn1 il titolo esiste
in Tb0 e nel testo critico, ma è **vuoto** in T1, T2 e T3, perché in T1 il poeta lo cassa (la
nota del curatore lo racconta: «Canzone compiuta», sottolineato e poi barrato), e T2 e T3
ereditano la lettura di T1. In AuIn4 il titolo, «Il ritorno», non è oscurato e non è un luogo
variante: la nota metrica che lo accompagna resta fuori.

## 2. Le note di una fase

La pagina mostra, sotto ogni verso, le note del curatore. Ma quali? Un verso può contenere
note in tre posti:

1. direttamente nel verso, come la nota fisica sul ripasso al v. 11 di «Novembre»: vale
   per tutte le fasi;
2. come figlia dell'`<app>`, accanto alle letture, come la nota sul v. 6: riguarda il luogo
   intero, quindi vale per tutte le fasi;
3. **dentro un `<rdg>`**: riguarda quella lettura, quindi vale solo per le fasi che la
   leggono.

Il terzo caso non c'è in «Novembre», ma è frequente negli specimen. Al v. 7 di AuIn3 ogni
lettura ha la sua nota: quella di Tb1 racconta la cassatura («ad una seconda lettura cassa il
verso e lo sostituisce nello stesso rigo»), quella di T1 la sostituzione già avvenuta. Se la
pagina le mostrasse tutte insieme, sotto il verso di Tb0 comparirebbero commenti su
correzioni che in Tb0 non sono ancora avvenute.

La soluzione è una visita come quella di mercoledì, che scende negli elementi e, quando
incontra un `<rdg>`, ci entra solo se è quello scelto per la fase:

```js prova
const testo = `<l xmlns="http://www.tei-c.org/ns/1.0" n="7"><app>
  <rdg wit="#txt-1">prima lezione</rdg>
  <rdg wit="#txt-2"><del>prima lezione</del><add>seconda</add><note type="critical">Nota sulla correzione.</note></rdg>
  <note type="critical">Nota sul luogo.</note>
</app></l>`;
const l = new DOMParser().parseFromString(testo, "application/xml").documentElement;

function rdgScelto(app, fase) {   // semplificata: senza eredità
  return Array.from(app.children).find(r => r.localName === "rdg" && r.getAttribute("wit") === "#" + fase) ?? null;
}

function notePerFase(el, fase) {
  const note = [];
  function visita(genitore) {
    for (const figlio of genitore.children) {
      if (figlio.localName === "note") {
        note.push({ tipo: figlio.getAttribute("type") ?? "", testo: figlio.textContent });
      } else if (figlio.localName === "rdg") {
        if (figlio === rdgScelto(genitore, fase)) visita(figlio);
      } else {
        visita(figlio);
      }
    }
  }
  visita(el);
  return note;
}

console.log(notePerFase(l, "txt-1"));
console.log(notePerFase(l, "txt-2"));
```

```text
[{ tipo: "critical", testo: "Nota sul luogo." }]
[
  { tipo: "critical", testo: "Nota sulla correzione." },
  { tipo: "critical", testo: "Nota sul luogo." }
]
```

Il trucco sta nella riga `figlio === rdgScelto(genitore, fase)`. Quando la visita incontra
un `<rdg>`, il suo genitore è l'`<app>`: si chiede quale `<rdg>` di quell'`<app>` va letto
per la fase, e si confronta con quello che abbiamo in mano. `===` fra due elementi è vero
solo se sono **lo stesso elemento** del documento, non due elementi con lo stesso contenuto.
Una nota dentro un'altra nota non si conta a parte: la visita, quando trova una `<note>`, la
prende intera e non ci scende dentro.

Nell'esercizio il testo della nota va normalizzato (le note degli specimen sono piene di a
capo) e la scelta del `<rdg>` la fa `rdgPerFase`, con l'eredità.

## 3. Mostrare una fase

La funzione `mostraFase(contenitore, doc, fase, modo)` è quella che la pagina chiama ogni
volta che qualcosa cambia: un'altra fase, un altro modo, un altro file. La sua regola è
semplice: **ogni volta ridisegna tutto da capo**. Svuota il contenitore e ci mette dentro un
`<h2>` con il titolo e un elenco numerato `<ol class="versi">`, con un `<li>` per verso.

Ridisegnare tutto sembra uno spreco, ma per una pagina come questa (qualche decina di
versi) è istantaneo, e ha un vantaggio enorme: non c'è mai da chiedersi «che cosa c'era
prima?». La pagina è sempre il risultato di tre scelte (file, fase, modo) e di una funzione.
Nella settimana 8 questa idea avrà un nome, «uno stato e una funzione che disegna»; oggi la
usi.

Ecco la forma, su dati già pronti:

```js prova
const versi = [
  { n: "1", testo: "La nebbia scende lenta sui fossati", note: [] },
  { n: "2", testo: "e l'albero nudo tace nella sera;", note: [] },
  { n: "6", testo: "resta l'odore ___ della legna:", note: ["Nella prima stesura l'aggettivo manca."] },
];
const contenitore = document.createElement("section");
contenitore.append("contenuto vecchio");

const titolo = document.createElement("h2");
titolo.textContent = "Nebbia";
const elenco = document.createElement("ol");
elenco.className = "versi";
for (const v of versi) {
  const li = document.createElement("li");
  li.dataset.n = v.n;
  li.append(v.testo);
  for (const testoNota of v.note) {
    const small = document.createElement("small");
    small.className = "nota";
    small.textContent = testoNota;
    li.append(small);
  }
  elenco.append(li);
}
contenitore.replaceChildren(titolo, elenco);
palco.append(contenitore);
console.log(contenitore.children.length, elenco.children.length);
console.log(elenco.children[2].outerHTML);
```

```text
2 3
<li data-n="6">resta l'odore ___ della legna:<small class="nota">Nella prima stesura l'aggettivo manca.</small></li>
```

Il metodo nuovo è **`replaceChildren`**: toglie tutti i figli di un elemento e, se gli passi
degli argomenti, mette quelli al loro posto, in un colpo solo. «contenuto vecchio» sparisce.
Chiamato senza argomenti, `replaceChildren()` svuota e basta. È il modo pulito di
ridisegnare, molto meglio di `innerHTML = ""` seguito da tanti `append`.

`data-n` porta il numero del verso, che il file TEI ha in `@n`: non serve per mostrarlo (lo
fa il CSS, vedi sotto), serve alla pagina per sapere **quale verso** hai cliccato. E nel
modo diplomatico, al posto di `li.append(v.testo)`, metterai `li.append(diplomatico(l, fase,
ordine))`: `append` accetta sia stringhe sia elementi.

## 4. La pagina, riga per riga

Apri `fasi.html` in VS Code. Ha tre parti: lo stile, la struttura, lo script. Non c'è niente
che tu non abbia già visto in queste settimane; vale la pena leggerla tutta, perché è il
modello di quello che costruirai nella settimana 8.

### Lo stile

Il blocco `<style>` definisce i colori in **variabili CSS** (`--cassato`, `--aggiunto`,
`--matita`...), con una seconda serie per il tema scuro (`prefers-color-scheme: dark`: se il
tuo computer è in modalità scura, la pagina la segue). Le regole che contano per la
filologia sono poche:

```css
  .luogo { border-bottom:2px solid var(--accento); }
  del { color:var(--cassato); text-decoration-thickness:2px; }
  ins { color:var(--aggiunto); text-decoration:none; vertical-align:.25em; font-size:.85em; margin-left:.15em; }
  [data-mano="pen2"] { color:var(--matita); font-style:italic; }
  .sic::after { content:" [sic]"; font-size:.75em; color:var(--tenue); }
```

- ogni luogo variante è sottolineato: si vede subito dove le fasi divergono;
- le cassature sono rosse e barrate, le aggiunte verdi e un po' in alto, come un'aggiunta
  nell'interlinea;
- `[data-mano="pen2"]` è un **selettore di attributo**: vale per ogni elemento con
  `data-mano="pen2"`, cioè per tutto quello che è scritto a matita, che diventa grigio e
  corsivo. È qui che l'attributo `data-mano` di ieri diventa visibile;
- `.sic::after` aggiunge dopo ogni forma `<sic>` la scritta «[sic]», senza toccare il testo.

Un'ultima regola, `ol.versi li::marker { content: attr(data-n) "  "; }`, usa `data-n` come
numero del verso: così l'elenco mostra la numerazione dell'edizione, non 1, 2, 3 contati dal
browser (che in AuIn2_2, nel testo critico, sarebbero comunque giusti, ma in un file con
versi senza numero o numerati in modo diverso no).

### La struttura

Un riquadro di comandi: due menu a tendina (`<select id="file">` e `<select id="fase">`), due
pulsanti di scelta (`<input type="radio" name="modo">`, lettura o diplomatico: avendo lo
stesso `name`, se ne può scegliere uno solo), una casella per mostrare o nascondere le note.
Poi un paragrafo di stato (`#stato`) e due colonne: `#testo`, dove `mostraFase` disegna, e
`#storia`, dove compare la storia del verso cliccato.

Il paragrafo di stato, all'inizio, contiene già un avviso: «Se leggi questa frase, la pagina
non è partita». Se lo script parte, la prima cosa che fa è cancellarlo. Se non parte (per
esempio perché hai aperto il file con un doppio clic, e il browser non carica i moduli da
`file://`, come sai dalla settimana 5), l'avviso resta lì e ti dice che cosa fare.

### Lo script

```js
  import { CATALOGO } from "../../dati/catalogo.js";

  const $ = s => document.querySelector(s);
  const usaSoluzioni = new URLSearchParams(location.search).has("soluzioni");
  const es = await import(usaSoluzioni ? "./soluzioni.js" : "./esercizi.js");
```

- La prima riga importa il catalogo del corso: servirà per il menu dei file.
- `$` è una scorciatoia per `document.querySelector`: `$("#fase")` è il menu delle fasi.
- `location.search` è la parte dell'indirizzo dopo il punto interrogativo; `URLSearchParams`
  la legge, e `has("soluzioni")` dice se c'è la parola `soluzioni`.
- **`await import(...)`** è un import **dinamico**: invece di scrivere in cima
  `import ... from "./esercizi.js"`, che è fisso, la pagina decide **mentre gira** quale file
  caricare. Restituisce una promessa (settimana 5), e `await` aspetta il modulo; `es` è un
  oggetto con tutte le sue funzioni esportate: `es.fasi`, `es.mostraFase`... Così la stessa
  pagina funziona con i tuoi esercizi
  (`http://localhost:8000/moduli/06-le-fasi/fasi.html`) e con le soluzioni
  (lo stesso indirizzo con `?soluzioni` in fondo).

Poi la funzione `chiama(fn)`: esegue una funzione degli esercizi dentro un `try`/`catch`. Se
l'errore è il segnaposto `"tocca a te"`, scrive nello stato che una funzione non è ancora
scritta; se è un altro errore, ne mostra il messaggio e lo manda alla console. È lo stesso
riconoscimento che fa la pagina di verifica, quando segna «○ da fare».

La funzione `apri(nomeFile)` è la settimana 5 in dieci righe: `fetch` del file, controllo di
`response.ok`, `DOMParser`, controllo del `parsererror`, e in caso di problemi un messaggio
nello stato invece di un errore silenzioso. Poi riempie il menu delle fasi con le tue `fasi`
e `ordineGenetico`:

```js
    for (const f of elenco) scelta.append(new Option(`${f.sigla} · ${f.descrizione}`, f.id));
```

`new Option(testo, valore)` crea un `<option>`: il testo è quello che vedi («Tb0 · prima
stesura»), il valore è quello che il codice legge (`txt-1`). È la separazione di lunedì fra
nome filologico e nome tecnico, applicata all'interfaccia.

La funzione `disegna()` legge le tre scelte e chiama la tua `mostraFase`. Tutti i comandi,
quando cambiano (evento `"change"`), chiamano `disegna` (o `apri`, per il file): è l'unico
punto in cui la pagina si aggiorna.

Infine il clic sui versi:

```js
  $("#testo").addEventListener("click", evento => {
    const li = evento.target.closest("li[data-n]");
    if (!li) return;
    for (const altro of $("#testo").querySelectorAll("li.scelto")) altro.classList.remove("scelto");
    li.classList.add("scelto");
    mostraStoria(li.dataset.n);
  });
```

È la **delega degli eventi** accennata nella settimana 3. Invece di mettere un ascoltatore
su ogni `<li>` (che `mostraFase` ricrea a ogni disegno, per cui gli ascoltatori andrebbero
rimessi ogni volta), ce n'è uno solo, sul contenitore `#testo`, che non cambia mai. Quando
clicchi, `evento.target` è l'elemento più interno sotto il mouse (magari un `<del>` dentro
un verso), e `closest("li[data-n]")` risale fino al `<li>` del verso. Se hai cliccato fuori
da un verso, `closest` dà `null` e si esce. Poi `mostraStoria` chiama la tua
`storiaDelVerso` e la scrive in un elenco di definizioni (`<dl>`, con `<dt>` per le fasi e
`<dd>` per il testo), sempre con `textContent`.

## 5. Provare la pagina

Accendi il server dalla cartella del corso (`python3 strumenti/server.py`; su
Windows `python` o `py`) e apri:

```text
http://localhost:8000/moduli/06-le-fasi/fasi.html
```

Se gli esercizi non sono finiti, lo stato te lo dice. Per vedere subito la pagina completa,
aggiungi `?soluzioni` in fondo all'indirizzo; quando avrai finito, toglilo e controlla che
la tua versione faccia lo stesso.

Poi fai un giro, con queste domande in mano.

1. **«Novembre», Tb0, lettura.** Al v. 6 c'è `___` e sotto la nota sullo spazio bianco.
   Passa a T1: il titolo diventa «Novembre», il v. 12 cambia. Clicca il v. 12: la storia
   mostra due tappe.
2. **«Novembre», T1, diplomatico.** Le cassature dei vv. 3 e 12 sono grigie e in corsivo:
   sono a matita (`pen2`). In Tb1 invece le correzioni dei vv. 2 e 7 sono rosse e verdi:
   inchiostro.
3. **AuIn2_2.** Lo stato dice «22 versi in questa fase» per Tb0 e «20» per il testo
   critico. Clicca il v. 21 in Tb0: nella storia il testo critico risulta «(il verso non
   c'è)». È vero solo in parte: il v. 21 di Tb0 nel testo critico c'è, ma si chiama v. 19.
   È il limite del confronto per `n` che hai visto ieri, adesso **visibile**.
4. **AuIn1, T2.** Il titolo è vuoto (cassato in T1, ereditato). Al v. 11, in T2 il verso
   esiste ma è vuoto, in T3 compare: è l'aggiunta a inchiostro del v. 11 che dà il nome
   alla fase.
5. **AuIn5.** Le cassature non hanno colore di mano: il file non ha `@hand`. La pagina non
   inventa niente: mostra quello che il file dice.

> **Che cosa la pagina non sa.** Mostra il testo ricostruito dalla codifica, con la regola
> dell'eredità di martedì e il confronto per numero di verso di giovedì. Se la codifica di
> un file ha una lacuna (un luogo che dimentica una fase), la pagina mostrerà una lezione
> ereditata che magari non è quella giusta. È il motivo per cui la funzione `controllaLuogo`
> di lunedì è utile anche a te come editore: ti dice dove la codifica lascia decidere al
> codice.

## 6. Nel tuo codice

Nel visualizzatore dell'indice d'impatto,
[`tools/3-visualizzatore-indice.html`](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L226-L242)
(castello-anima-TEI-IA), il filtro per classe è un menu a tendina. Ecco le righe che lo
riguardano: il menu fa parte della stringa di HTML assegnata a `content.innerHTML`
(righe 226–231), e l'ascoltatore viene aggiunto subito dopo (riga 242):

```js
  content.innerHTML=`
    <div class="filters">
      <label>Filtra classe:
        <select id="fc">
          <option value="">tutte (${tot})</option>
          ${Object.entries(byClass).map(([k,n])=>`<option value="${k}" ${filterClass===k?"selected":""}>${k} (${n})</option>`).join("")}
```

```js
  content.querySelector("#fc").addEventListener("change",e=>{filterClass=e.target.value; render();});
```

Che cosa fa, con le parole di oggi:

- riga 226: tutta la zona dei contenuti (filtro e tabella) viene **ridisegnata da capo** a
  ogni chiamata di `render()`, come fa la nostra `mostraFase`;
- righe 229–231: il `<select>` è ricostruito ogni volta, con le opzioni calcolate dai dati;
  l'opzione scelta in precedenza riceve l'attributo `selected`, perché altrimenti, ridisegnando,
  la scelta andrebbe persa;
- riga 242: siccome il `<select>` è nuovo a ogni disegno, anche l'ascoltatore va rimesso a
  ogni disegno. Quando la scelta cambia, salva il valore in una variabile (`filterClass`) e
  chiama di nuovo `render()`.

È un'architettura sensata e coerente: uno stato (`filterClass`, `sortKey`, `sortDir`) e una
funzione che disegna. Il prezzo è che i comandi vengono distrutti e ricreati a ogni
aggiornamento: per questo serve il trucco di `selected`, e per lo stesso motivo, se l'utente
stesse usando il menu con la tastiera, perderebbe il punto in cui si trovava. In `fasi.html`
abbiamo separato le due cose: i **comandi** sono scritti una volta nell'HTML e non vengono
mai ridisegnati; si ridisegna solo il **contenuto** (`#testo`), e la delega degli eventi
evita di rimettere gli ascoltatori. Due soluzioni allo stesso problema; quando, nella
settimana 8, progetterai il tuo visualizzatore, potrai scegliere sapendo che cosa si guadagna
e che cosa si perde.

## 7. Ripasso della settimana

Che cosa sai fare adesso, in ordine:

1. **Lunedì**: leggere le fasi da `<listWit>` con sigla e descrizione, trasformare `@wit` in
   un array di id, ricavare l'ordine genetico (senza il testo critico), controllare quali fasi
   un luogo non nomina.
2. **Martedì**: scegliere il `<rdg>` di una fase fra i figli di un `<app>`; quando la fase non
   è nominata, ereditare dalla fase precedente più vicina, tranne per il testo critico;
   ordinare le letture per `@varSeq` come numeri, o per ordine genetico.
3. **Mercoledì**: costruire il testo di lettura con una visita ricorsiva (via `<del>`,
   `<sic>`, `<note>`, `<fw>`; `<supplied>` fra quadre; `___` e `[…]`), normalizzando una volta
   sola; trovare i versi di una fase seguendo la sua strada nell'albero (AuIn2_2).
4. **Giovedì**: costruire la forma diplomatica nodo per nodo, con `<del>`, `<ins>`,
   `data-mano` e classi, senza `innerHTML`; confrontare due fasi con una `Map`; ricostruire
   la storia di un verso.
5. **Venerdì**: titolo e note di una fase, e una funzione che ridisegna la fase nella pagina.

E le tre decisioni filologiche che il codice rende esplicite: il testo critico non è una fase
della cronologia; una fase non nominata eredita, il testo critico no; i versi si abbinano per
numero, con il limite che hai visto in AuIn2_2.

## 8. Gli esercizi di oggi

Sezione `G5` di `esercizi.js`. `intestazione` è già pronta; tutto il resto è tuo.

### Esercizio 1 · `titoloDellaFase(doc, fase)`

Il testo di lettura del `<head>` del componimento nella fase, oppure `""` se il file non ne
ha. Per «Novembre»: «Nebbia» in `txt-1`, «Novembre» in `txt-3`.

<details><summary>Suggerimento</summary>

```js
  const head = intestazione(doc);
  if (head === null) return "";
  return testoLettura(head, fase, ordineGenetico(fasi(doc)));
```
</details>

### Esercizio 2 · `notePerFase(el, fase, ordine)`

Le note che valgono per l'elemento nella fase, come `{ tipo, testo }`, con la visita del
paragrafo 2. Il testo va normalizzato con `normalizza`; `tipo` è `@type`, oppure `""`. Al
posto di `rdgScelto` usa `rdgPerFase(genitore, fase, ordine)`.

<details><summary>Suggerimento 1</summary>

La struttura è quella del riquadro: un array `note`, una funzione interna `visita(genitore)`
che scorre `genitore.children` con tre casi (`note`, `rdg`, tutto il resto), e alla fine
`visita(el)` e `return note`.
</details>

<details><summary>Suggerimento 2</summary>

Il caso del `<rdg>`: `if (figlio === rdgPerFase(genitore, fase, ordine)) visita(figlio);`.
Il test su AuIn3 controlla che in Tb0 il v. 7 non abbia note e che in Tb1 abbia solo quella
della sua lettura.
</details>

### Esercizio 3 · `mostraFase(contenitore, doc, fase, modo = "lettura")`

Svuota il contenitore e ci mette un `<h2>` con il titolo della fase e un `<ol
class="versi">` con un `<li data-n="…">` per ogni verso della fase; nel `<li>`, il testo di
lettura (modo `"lettura"`) o l'elemento di `diplomatico` (modo `"diplomatico"`), seguito da un
`<small class="nota">` per ogni nota della fase. È il riquadro del paragrafo 3, con le tue
funzioni al posto dei dati già pronti.

```js
  const ordine = ordineGenetico(fasi(doc));
  const titolo = document.createElement("h2");
  titolo.textContent = ___;
  const elenco = document.createElement("ol");
  elenco.className = "versi";
  for (const l of ___) {
    const li = document.createElement("li");
    li.dataset.n = l.getAttribute("n") ?? "";
    if (modo === "diplomatico") li.append(___);
    else li.append(___);
    for (const nota of notePerFase(l, fase, ordine)) {
      ___
    }
    elenco.append(li);
  }
  contenitore.replaceChildren(titolo, elenco);
```

<details><summary>Suggerimento 1</summary>

I versi sono gli **elementi** `<l>` della fase, non i `{ n, testo }`: ti servono gli
elementi per chiamare `diplomatico` e `notePerFase`. Quindi `elementiDellaFase(doc, fase)`.
</details>

<details><summary>Suggerimento 2</summary>

I buchi: `titoloDellaFase(doc, fase)`, `elementiDellaFase(doc, fase)`,
`diplomatico(l, fase, ordine)`, `testoLettura(l, fase, ordine)`; nel ciclo delle note, tre
righe come nel riquadro (`createElement("small")`, `className = "nota"`,
`textContent = nota.testo`) e `li.append(small)`.
</details>

**Come verificare.** Prima la [pagina di verifica](../../verifica.html), «Settimana 6»,
«giorno 5»: l'ultimo test disegna tutte le fasi di tutti gli specimen in modo diplomatico.
Poi la pagina [`fasi.html`](fasi.html), **senza** `?soluzioni`: se tutto è giusto, si
comporta esattamente come con le soluzioni.

## 9. Verifica e diario

1. Perché il primo `<head>` degli specimen non è il titolo, e come lo riconosce
   `intestazione`?
2. Al v. 7 di AuIn3 ogni lettura ha la sua nota. Quali note mostra la pagina in Tb0, e
   perché?
3. Che cosa fa `replaceChildren(titolo, elenco)`?
4. Perché `fasi.html` mette un solo ascoltatore di clic su `#testo`, invece di uno su ogni
   verso?

<details><summary>Risposte</summary>

1. Contiene solo la segnatura archivistica `<fw>`, in un `<div>` senza versi.
   `intestazione` prende il primo `<head>` il cui genitore contiene degli `<l>`.
2. Nessuna: la lettura di Tb0 non ha note, e la visita entra solo nel `<rdg>` scelto per la
   fase. Le note delle altre letture parlano di correzioni che in Tb0 non sono ancora
   avvenute.
3. Toglie tutto quello che c'era nel contenitore e ci mette, al suo posto, il titolo e
   l'elenco.
4. Perché i `<li>` vengono ricreati a ogni disegno, mentre `#testo` resta sempre lo stesso:
   con la delega degli eventi l'ascoltatore si mette una volta sola, e `closest` trova il
   verso cliccato.
</details>

Scrivi la tua riga nel [DIARIO.md](../../DIARIO.md) alla voce «Settimana 6 · G5». È stata
la settimana più filologica del corso: annota anche una decisione del codice su cui non
sei d'accordo, se c'è. La settimana prossima queste fasi diventano grafici: la mappa dei
versi, colorata dove una fase cambia il testo, si costruisce proprio con `versiDellaFase`.
