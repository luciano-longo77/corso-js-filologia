# Settimana 3 · Giorno 5 · Mini-progetto: il catalogo con la ricerca

**Tempo:** circa un'ora: 20 minuti di lettura e prove, 35 per il mini-progetto, 5 per il diario.

**Alla fine di oggi saprai:**
- lo schema che regge ogni pagina interattiva: **dati → funzione che disegna → evento che ridisegna**;
- filtrare un elenco con una casella di ricerca, senza badare a maiuscole e spazi;
- svuotare e ridisegnare un elenco a ogni lettera scritta, con un messaggio quando non c'è niente;
- leggere per intero il codice di `catalogo.html`, la pagina che hai costruito;
- leggere criticamente uno strumento tuo che fa la stessa cosa: il vocabolario SKOS del *Castello*.

Oggi metti insieme la settimana. Le funzioni del giorno 2 scrivono le etichette, quelle
del giorno 3 costruiscono le schede, quelle del giorno 4 hanno insegnato alla pagina ad
ascoltare. Manca l'ultimo pezzo: la casella di ricerca di `catalogo.html`. Scrivi una
lettera, e l'elenco si riduce ai componimenti che corrispondono. È poco codice, ma è lo
stesso schema di ogni visualizzazione che farai: il selettore di fase della settimana 6,
i grafici della settimana 7, il visualizzatore della settimana 8.

---

## 1. Lo schema: dati, disegno, evento

Una pagina interattiva si può pensare in tre pezzi:

1. i **dati**: qui, il catalogo, un array di oggetti che non cambia mai;
2. una **funzione che disegna**: riceve ciò che va mostrato e costruisce la pagina
   (o una sua parte) da capo;
3. uno o più **eventi** che, quando il lettore fa qualcosa, calcolano che cosa va
   mostrato adesso e chiamano di nuovo la funzione che disegna.

Il punto è il «da capo». Quando la ricerca cambia, non si cerca di capire quali schede
togliere e quali rimettere: si **svuota l'elenco e lo si ridisegna** con le voci giuste.
Sembra uno spreco, ma per sette voci, o settecento, il browser lo fa in un tempo che non
si percepisce; e il codice diventa semplice, perché c'è un solo posto in cui l'elenco
viene costruito. Quando qualcosa non va, sai dove guardare.

Con le funzioni di oggi, lo schema diventa:

```text
CATALOGO ──filtraCatalogo(catalogo, ricerca)──▶ voci ──mostraVoci(elenco, voci)──▶ pagina
    ▲                                                                                  │
    └────────────── avviaRicerca: a ogni "input" nel campo, si rifà tutto ◀────────────┘
```

## 2. Passo 1: una voce corrisponde alla ricerca?

Il primo pezzo è una domanda sì/no: questa voce del catalogo corrisponde a ciò che il
lettore ha scritto? Il lettore scrive come gli viene: «amore», «Amore», « amore» con uno
spazio davanti. La ricerca deve essere **tollerante**: niente differenze fra maiuscole e
minuscole, niente spazi ai lati. Il trucco è portare **tutte e due** le parti alla stessa
forma, prima di confrontarle:

```js prova
const voce = { id: "AuIn2", titolo: "Amore", data: "28 gennaio 1931", collocazione: "Busta II, fascicolo 4,2" };

const ricerca = "  AMORE ";
const cercato = ricerca.trim().toLowerCase();
console.log(JSON.stringify(cercato));
console.log(voce.titolo.toLowerCase().includes(cercato));
console.log(voce.titolo.includes(ricerca));
```

```text
"amore"
true
false
```

`trim` toglie gli spazi, `toLowerCase` porta tutto in minuscolo (settimana 1); dopo,
`includes` controlla se il titolo, anche lui in minuscolo, **contiene** il testo cercato.
L'ultima riga mostra che cosa succede senza la normalizzazione: «Amore» non contiene
«  AMORE ».

Ma il lettore potrebbe cercare una data, o una busta, o una sigla di testimone. I campi
in cui cercare sono quattro: id, titolo, data, collocazione. Basta che il testo compaia
in **almeno uno**: è il lavoro di `some`, della settimana 2.

```js prova
const voce = { id: "AuIn2", titolo: "Amore", data: "28 gennaio 1931", collocazione: "Busta II, fascicolo 4,2" };

function corrisponde(voce, ricerca) {
  const cercato = ricerca.trim().toLowerCase();
  const campi = [voce.id, voce.titolo, voce.data, voce.collocazione];
  return campi.some(campo => campo.toLowerCase().includes(cercato));
}

console.log(corrisponde(voce, "amore"));
console.log(corrisponde(voce, "1931"));
console.log(corrisponde(voce, "fascicolo 4,2"));
console.log(corrisponde(voce, "nuvola"));
console.log(corrisponde(voce, ""));
```

```text
true
true
true
false
true
```

L'ultima riga merita un momento: una ricerca **vuota** corrisponde a tutto. Succede da
sé, perché ogni stringa «contiene» la stringa vuota (`"Amore".includes("")` è `true`).
È proprio quello che vogliamo: campo vuoto, catalogo intero. Ma è un comportamento che
dipende da un dettaglio di `includes`; nell'esercizio ti chiedo di scriverlo
**esplicitamente**, con un `if` all'inizio, così chi legge il codice lo capisce senza
conoscere quel dettaglio.

## 3. Passo 2: filtrare il catalogo

Con `corrisponde` pronta, filtrare il catalogo è una riga, con il `filter` della
settimana 2:

```js prova
const catalogo = [
  { id: "AuIn1", titolo: "Un triste canto, un dolce e triste canto", data: "fra il 1930 e il 1932", collocazione: "Busta II, fascicolo 4,1" },
  { id: "AuIn2", titolo: "Amore", data: "28 gennaio 1931", collocazione: "Busta II, fascicolo 4,2" },
  { id: "AuIn5", titolo: "A una nuvola", data: "5 aprile 1932", collocazione: "Busta II, fascicolo 4,5" },
  { id: "Esempio1", titolo: "Novembre", data: "14 novembre 1932", collocazione: "Busta 0, fascicolo 1" },
];

function corrisponde(voce, ricerca) {
  const cercato = ricerca.trim().toLowerCase();
  const campi = [voce.id, voce.titolo, voce.data, voce.collocazione];
  return campi.some(campo => campo.toLowerCase().includes(cercato));
}

const trovate = catalogo.filter(voce => corrisponde(voce, "1932"));
console.log(trovate.map(voce => voce.id));
console.log(catalogo.length);
```

```text
["AuIn1", "AuIn5", "Esempio1"]
4
```

«1932» compare nella data di AuIn1 («fra il 1930 e il 1932»), di AuIn5 e del file
didattico. Nota l'ultima riga: `filter` restituisce un array **nuovo** e lascia intatto
il catalogo. È importante: il catalogo è la fonte, e deve restare completo per la
prossima ricerca.

**Prova tu.** Cerca «busta ii». Quante voci trovi, e perché non c'è «Novembre»? Poi
prova «fascicolo 4»: trovi anche «Novembre»? (No: il suo è il «fascicolo 1».)

## 4. Passo 3: mostrare le voci

La funzione che disegna riceve l'elenco della pagina (un `<ul>`) e le voci da mostrare.
Svuota l'elenco con `replaceChildren` (giorno 3) e lo riempie. C'è un caso da non
dimenticare: **nessuna voce**. Un elenco vuoto, senza spiegazioni, il lettore lo
scambia per un errore della pagina; meglio dirgli che la ricerca non ha trovato niente.

```js prova
function mostra(elenco, voci) {
  elenco.replaceChildren();
  if (voci.length === 0) {
    const li = document.createElement("li");
    li.classList.add("vuoto");
    li.textContent = "Nessun componimento corrisponde alla ricerca.";
    elenco.append(li);
    return 0;
  }
  for (const voce of voci) {
    const li = document.createElement("li");
    li.textContent = voce.titolo;
    elenco.append(li);
  }
  return voci.length;
}

const elenco = document.createElement("ul");
palco.append(elenco);
console.log(mostra(elenco, [{ titolo: "Amore" }, { titolo: "Novembre" }]));
console.log(elenco.textContent);
console.log(mostra(elenco, []));
console.log(elenco.textContent);
```

```text
2
AmoreNovembre
0
Nessun componimento corrisponde alla ricerca.
```

(`elenco.textContent` attacca i testi delle voci senza spazi: «AmoreNovembre». Va
bene per controllare; nella pagina le voci stanno su righe diverse.) La funzione
**restituisce** quante voci ha mostrato: chi la chiama può usare il numero per il
contatore, senza ricontare. Nel tuo esercizio, al posto del `<li>` semplice userai la
tua `voceElenco` del giorno 3, e il messaggio lo creerai con `creaElemento`.

## 5. Passo 4: collegare la casella

Ultimo pezzo: una funzione `aggiorna` che fa tutto il giro (legge il campo, filtra,
mostra, aggiorna il contatore), chiamata **una volta subito**, per lo stato iniziale, e
poi **a ogni `input`**. È lo schema di `mostraScelta` di ieri. Ecco tutta la pagina, in
miniatura, nel palco:

```js prova
const catalogo = [
  { id: "AuIn2", titolo: "Amore", data: "28 gennaio 1931" },
  { id: "AuIn5", titolo: "A una nuvola", data: "5 aprile 1932" },
  { id: "Esempio1", titolo: "Novembre", data: "14 novembre 1932" },
];

palco.innerHTML = `
  <input type="search" placeholder="cerca…">
  <span class="contatore"></span>
  <ul class="elenco"></ul>`;
const campo = palco.querySelector("input");
const contatore = palco.querySelector(".contatore");
const elenco = palco.querySelector(".elenco");

function aggiorna() {
  const cercato = campo.value.trim().toLowerCase();
  const voci = catalogo.filter(voce =>
    [voce.id, voce.titolo, voce.data].some(campo => campo.toLowerCase().includes(cercato)));
  elenco.replaceChildren(...voci.map(voce => {
    const li = document.createElement("li");
    li.textContent = `${voce.titolo} (${voce.data})`;
    return li;
  }));
  contatore.textContent = `${voci.length} su ${catalogo.length}`;
}

aggiorna();
campo.addEventListener("input", aggiorna);

console.log(contatore.textContent);
campo.value = "nov";
campo.dispatchEvent(new Event("input"));
console.log(contatore.textContent, elenco.textContent);
campo.value = "";
campo.dispatchEvent(new Event("input"));
console.log(contatore.textContent);
```

```text
3 su 3
1 su 3 Novembre (14 novembre 1932)
3 su 3
```

Ho scritto tutto in un solo pezzo, più compatto delle tue funzioni separate, per
vederlo intero: `filter` con dentro `some`, e `replaceChildren` che riceve,
«sparse» con i tre puntini, le voci costruite da `map`. Dopo aver eseguito il riquadro,
**scrivi tu** nella casella sotto il pulsante ▶ Esegui: «1932», «a», «zz». L'elenco
cambia a ogni lettera.

Nota un dettaglio dentro `some`: il parametro si chiama `campo`, come la costante della
casella di ricerca. Dentro la funzione freccia, `campo` è il parametro, e la costante di
fuori è **nascosta** (si dice *oscurata*, *shadowed*). Funziona, ma confonde chi legge:
nel tuo esercizio usa nomi diversi.

## 6. Il mini-progetto: gli esercizi di oggi

Sezione `G5` di `esercizi.js`. Quattro funzioni, una per passo. Alla fine,
`catalogo.html` è completa.

### Esercizio 1 · `corrisponde(voce, ricerca)`

`true` se la ricerca (senza spazi ai lati, senza badare alle maiuscole) compare nell'id,
nel titolo, nella data o nella collocazione della voce; `true` anche se la ricerca è
vuota o di soli spazi (con un `if` esplicito, paragrafo 2).

```js
export function corrisponde(voce, ricerca) {
  const cercato = ricerca.___().___();
  if (cercato === "") {
    return ___;
  }
  const campi = [voce.id, voce.titolo, voce.data, voce.collocazione];
  return campi.___(campo => campo.toLowerCase().includes(cercato));
}
```

<details>
<summary>Suggerimento</summary>

`trim`, `toLowerCase`, `true`, `some`.
</details>

### Esercizio 2 · `filtraCatalogo(catalogo, ricerca)`

Le voci che corrispondono, nell'ordine originale, senza modificare il catalogo. Una
riga, con `filter` e la tua `corrisponde`.

<details>
<summary>Suggerimento</summary>

```js
  return catalogo.filter(voce => corrisponde(voce, ricerca));
```
</details>

### Esercizio 3 · `mostraVoci(elenco, voci)`

Svuota l'`elenco` (un `<ul>` già nella pagina); se `voci` è vuoto aggiunge un solo
`<li class="vuoto">` con il testo `Nessun componimento corrisponde alla ricerca.` e
restituisce 0; altrimenti aggiunge una `voceElenco(voce)` per ogni voce e restituisce
quante sono. È il riquadro del paragrafo 4, con le tue funzioni del giorno 3.

<details>
<summary>Suggerimento 1</summary>

Il messaggio, con il tuo aiuto del giorno 3, è una riga:
`creaElemento("li", "Nessun componimento corrisponde alla ricerca.", "vuoto")`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  elenco.replaceChildren();
  if (voci.length === 0) {
    elenco.append(creaElemento("li", "Nessun componimento corrisponde alla ricerca.", "vuoto"));
    return 0;
  }
  for (const voce of voci) {
    elenco.append(voceElenco(voce));
  }
  return voci.length;
```
</details>

### Esercizio 4 · `avviaRicerca(campo, elenco, contatore, catalogo)`

Accende la ricerca: mostra subito tutto il catalogo, e a ogni `input` nel campo mostra
solo le voci che corrispondono. Ogni volta il `contatore` dice quante voci si vedono su
quante in tutto, con la tua `conta` del giorno 2: `"7 componimenti su 7"`,
`"1 componimento su 7"`, `"0 componimenti su 7"`.

```js
export function avviaRicerca(campo, elenco, contatore, catalogo) {
  function aggiorna() {
    const voci = ___(catalogo, campo.value);
    const n = ___(elenco, voci);
    contatore.textContent = `${conta(n, "componimento", "componimenti")} su ${___}`;
  }
  ___;
  campo.addEventListener("input", ___);
}
```

<details>
<summary>Suggerimento</summary>

I buchi: `filtraCatalogo`, `mostraVoci`, `catalogo.length`, `aggiorna()` (con le
parentesi: la chiami subito), `aggiorna` (senza parentesi: la passi). Se i due ultimi
ti confondono, rileggi il paragrafo 1 di ieri.
</details>

**Come verificare.** Pagina di verifica, «Settimana 3», «giorno 5»; poi «tutti i
giorni», per vedere l'intera settimana. Infine apri

```text
http://localhost:8000/moduli/03-la-pagina/catalogo.html
```

Il riquadro giallo «Mancano ancora» è sparito; la casella è accesa. Prova: «1931»,
«nuvola», «busta 0», «AuIn2», «zzz». Prova anche «Vista compatta» dopo una ricerca.

## 7. Lettura guidata: `catalogo.html`

Ora che tutte le funzioni sono tue, leggi la pagina che le usa. Aprila in VS Code. La
parte HTML la conosci: un `<header>` con il titolo e il riepilogo, il riquadro giallo
`#avviso-js` del giorno 2, la `.barra` con l'etichetta, la casella `#ricerca`, il
pulsante `#compatta` e il `#contatore`, un `<div id="da-fare">` nascosto (ha la classe
`nascosto`) e l'elenco vuoto `<ul id="elenco" class="catalogo">`. L'`<input>` ha un
`id`, e la `<label>` lo richiama con l'attributo `for="ricerca"`: così cliccare sulla
parola «Cerca» porta il cursore nella casella, e chi usa un lettore di schermo sente
«Cerca» quando arriva sul campo.

Poi lo `<script type="module">`, che conviene leggere a blocchi.

```js
import { CATALOGO } from "../../dati/catalogo.js";
import * as es from "./esercizi.js";

document.querySelector("#avviso-js").remove();
```

I due `import` (giorno 2): il catalogo dalla cartella dei dati, le tue funzioni da
`esercizi.js` nell'oggetto `es`. Se uno dei due fallisce (doppio clic, file mancante,
errore di sintassi nei tuoi esercizi), il modulo non parte affatto, e il riquadro giallo
resta. Se invece arriviamo alla terza riga, tutto è caricato, e il riquadro si toglie con
`remove` (giorno 3).

```js
const campo = document.querySelector("#ricerca");
const contatore = document.querySelector("#contatore");
const pulsante = document.querySelector("#compatta");
const daFare = document.querySelector("#da-fare");
const mancanti = [];
```

Gli elementi che servono, cercati una volta per tutte (giorno 1), e un array vuoto dove
annotare gli esercizi ancora da fare.

Poi la funzione `prova(cheCosa, azione)`. È l'unico pezzo che usa una cosa nuova,
`try`/`catch`, che studierai nella settimana 5: si legge «**prova** a eseguire
`azione()`; se lancia un errore, **acchiappalo** invece di fermare tutto». Se l'errore è
il tuo `"tocca a te"`, la funzione annota `cheCosa` fra i mancanti; se è un errore vero
del tuo codice, lo scrive nella pagina, in un riquadro rosso, e nella console. In tutti e
due i casi restituisce `false`, e la pagina va avanti. Il messaggio d'errore entra nella
pagina con `textContent`: anche un messaggio d'errore è un dato.

Poi i quattro pezzi della pagina, ognuno affidato a `prova`:

1. il **riepilogo** sotto il titolo, con la tua `conta`;
2. la **ricerca**, con la tua `avviaRicerca`. Se non c'è ancora (o una delle funzioni
   che usa è «tocca a te»), la pagina ripiega sull'**elenco fisso** di `elencoCatalogo`,
   che **sostituisce** il `<ul>` vuoto con `replaceWith` (un fratello di `append`:
   «mettiti al posto di questo elemento»), e spegne la casella con `campo.disabled = true`;
3. il pulsante **Vista compatta**, con la tua `alterna`; se manca, il pulsante si spegne
   (`disabled`);
4. infine, se qualcosa manca, il riquadro `#da-fare` riceve il suo testo e perde la
   classe `nascosto`.

È per questo che la pagina, per tutta la settimana, è cresciuta un pezzo alla volta.
Un'ultima osservazione: in tutto il codice della pagina non c'è nemmeno un `innerHTML`.

## 8. Lettura guidata: il vocabolario SKOS

Lo stesso schema, scritto con l'AI, in uno strumento tuo:
[4-vocabolario-skos.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/4-vocabolario-skos.html#L49-L84)
(castello-anima-TEI-IA), righe 49–84. Lunedì ne hai letto l'HTML, mercoledì la funzione
`esc` della riga 49. Ora il resto (le righe 63–68, lunghe, le ho riportate come sono):

```js
function render(d,q){
  q=(q||"").toLowerCase(); const out=document.getElementById("out"); out.innerHTML="";
  let shown=0;
  d.schemes.forEach(sch=>{
    const cons=d.concepts.filter(c=>c.scheme===sch);
    const roots=cons.filter(c=>!c.broader), kids=c=>cons.filter(x=>x.broader===c.id);
    const match=c=>!q||[c.pref,c.notation,c.definition,c.id].some(v=>(v||"").toLowerCase().includes(q));
    const visible=cons.filter(match);
    if(!visible.length) return;
    const sec=document.createElement("section"); sec.className="scheme";
    sec.innerHTML=`<h2>Asse: ${esc(sch)}</h2><div class="sch-uri">${esc(d.base)}${esc(sch)}</div>`;
    const card=c=>{
      shown++;
      return `<div class="c ${c.broader?'child':''}">
        <div class="top"><span class="pref">${esc(c.pref)}</span>
          <span class="notn">${esc(c.notation)}</span>
          ${c.top?'<span class="rel">▲ top concept</span>':(c.broader?`<span class="rel">↳ ${esc(c.broader)}</span>`:'')}</div>
        <div class="def">${esc(c.definition)}</div>
        <div class="uri">${esc(d.base)}${esc(c.id)}</div></div>`;
    };
    roots.forEach(r=>{ if(match(r)) sec.innerHTML+=card(r);
      kids(r).forEach(k=>{ if(match(k)) sec.innerHTML+=card(k); }); });
    // concetti che matchano ma la cui radice no
    cons.filter(c=>c.broader&&match(c)&&!match(cons.find(x=>x.id===c.broader)||{})).forEach(()=>{});
    out.appendChild(sec);
  });
  document.getElementById("cnt").textContent=shown+" concetti"+(q?" (filtro attivo)":"");
}
document.getElementById("q").addEventListener("input",e=>render(DATA,e.target.value));
```

È scritto in modo molto compatto, con nomi di una lettera e più istruzioni su una riga.
Leggiamolo con i nomi del nostro schema.

- **I dati** sono `DATA` (riga 33, non riportata): un oggetto con gli assi della
  tassonomia (`schemes`) e i concetti (`concepts`).
- **La funzione che disegna** è `render(d, q)` (riga 50): `d` sono i dati, `q` la
  ricerca (*query*).
- Riga 51: `q=(q||"").toLowerCase()` normalizza la ricerca (`q||""` vuol dire «`q`, o la
  stringa vuota se `q` non c'è»: il `||` della settimana 1). Manca il `trim`: una ricerca
  con uno spazio finale, «unione », non trova «unione». Poi `out.innerHTML=""` svuota
  il contenitore: come il nostro `replaceChildren()`, ed è l'uso consentito di
  `innerHTML`.
- Riga 52: `shown` è il contatore delle schede mostrate.
- Righe 53–58: per ogni asse, i suoi concetti (`cons`), quelli senza genitore (`roots`),
  e una funzione `kids` che trova i figli di un concetto.
- Riga 56: **`match` è la nostra `corrisponde`**: `!q||...` dice «se la ricerca è vuota,
  sì» (il nostro `if` esplicito, in forma compatta); altrimenti `some` su quattro campi,
  in minuscolo, con `includes`. Lo stesso identico schema del paragrafo 2. Il
  `(v||"")` protegge dai campi mancanti, che il nostro catalogo non ha.
- Riga 58: se nessun concetto dell'asse corrisponde, l'asse non si disegna affatto.
- Righe 59–60: la sezione dell'asse, con `createElement` e un `innerHTML` in cui ogni
  dato passa per `esc`.
- Righe 61–69: `card` costruisce la scheda di un concetto come **stringa HTML**, con
  `esc` su ogni dato: è la strada alternativa del giorno 3, quella che regge solo se non
  si dimentica mai `esc`. Qui non è stato dimenticato.
- Righe 70–71: per ogni radice, la sua scheda e quelle dei figli, aggiunte con
  `sec.innerHTML+=card(...)`. Ogni `+=` fa rileggere al browser **tutto** l'HTML della
  sezione, dall'inizio: con 60 concetti non si nota, con migliaia sì. Costruire elementi
  con `createElement` e `append` evita il problema.
- Righe 72–73: un commento promette di gestire «i concetti che matchano ma la cui radice
  no», ma la riga 73 filtra quei concetti e poi li passa a `forEach(()=>{})`, una
  funzione vuota: **non fa niente**. È codice morto, probabilmente il resto di
  un'idea abbandonata. In realtà quei concetti si vedono comunque, perché alla riga 71 i
  figli si visitano anche quando la radice non corrisponde. Ma solo i figli: un concetto
  a tre livelli (il figlio di un figlio) non verrebbe mai disegnato. Oggi il vocabolario
  ha due livelli, quindi va bene; se un giorno la tassonomia si approfondisse, mancherebbe
  qualcosa senza nessun avviso. La riga 73 si può togliere.
- Riga 76: il contatore, con `textContent`. Come il nostro.
- Riga 78: **l'evento che ridisegna**: a ogni `input` nella casella `#q`, si richiama
  `render` con il valore attuale (`e.target.value`: il `target` del giorno 4 è la casella
  stessa). E alla riga 84, fuori da qui, `render(DATA,"")` disegna lo stato iniziale.

Lo vedi? Dati, una funzione che ridisegna da capo, un evento `input` che la richiama, una
prima chiamata per lo stato iniziale: è il tuo `avviaRicerca`, riga per riga. Ora sai
leggere questo codice, e anche dire che cosa cambieresti: un `trim` alla riga 51,
`createElement` al posto delle stringhe HTML, la riga 73 da togliere.

## 9. Ripasso della settimana

| Giorno | Che cosa | Gli strumenti |
|---|---|---|
| 1 | la pagina, il CSS, il DOM; cercare e leggere | elementi e attributi, `id`, `class`, `data-`; selettori `p`, `.classe`, `#id`, `A B`, `[attr]`; `document`, `querySelector`, `querySelectorAll`, `textContent`, `getAttribute`, `null` |
| 2 | il JavaScript nella pagina | `<script>`, `defer`, `<script type="module">`, `export`, `import { ... } from "./..."`, `import * as`, percorsi `./`, `../`, `/`, `new URL(...).href`, il server e `file://` |
| 3 | scrivere la pagina | `createElement`, `append`, `remove`, `replaceChildren`, `setAttribute`, `classList.add`/`remove`/`contains`, `children`; `textContent` contro `innerHTML`: la regola del corso |
| 4 | far rispondere la pagina | `addEventListener`, `click`, `input`, `change`, `value`, l'oggetto evento (`type`, `target`, `currentTarget`, `preventDefault`), `dispatchEvent`, `classList.toggle`, `dataset`, `closest`, la delega |
| 5 | lo schema completo | dati → funzione che disegna → evento che ridisegna; ricerca tollerante con `trim`, `toLowerCase`, `includes`, `some`, `filter` |

La settimana prossima il JavaScript incontra il TEI: userai `DOMParser` per trasformare
un file XML in un documento, e su quel documento funzioneranno `querySelector`,
`textContent`, `getAttribute` e quasi tutto quello che hai imparato questa settimana.
Con qualche sorpresa, dovuta ai namespace.

> **Per andare oltre (facoltativo, senza test).** Aggiungi a `catalogo.html`, nella
> barra, una casella di spunta «solo il file didattico»
> (`<label><input type="checkbox" id="didattico"> solo il file didattico</label>`). Ti
> servirà l'evento `change` e la proprietà `checked` della casella (`true` se è
> spuntata). Lavora in una **copia** della pagina (`catalogo-mio.html`, nella stessa
> cartella), così l'originale resta com'è.

## 10. Verifica e diario

1. Perché, a ogni lettera scritta, l'elenco si svuota e si ridisegna da capo invece di
   nascondere le voci che non corrispondono?
2. Che cosa restituisce `"Amore".includes("")`, e che cosa c'entra con la ricerca vuota?
3. In `avviaRicerca`, perché `aggiorna` compare una volta con le parentesi e una volta
   senza?
4. Nella riga 51 del vocabolario SKOS, che cosa manca rispetto alla tua `corrisponde`, e
   che effetto ha?

<details>
<summary>Risposte</summary>

1. Perché così c'è un solo posto in cui l'elenco si costruisce, e lo stato della pagina
   dipende solo dai dati e dalla ricerca: il codice è più semplice e gli errori si
   trovano subito. Per elenchi di queste dimensioni il costo non si percepisce.
2. `true`: ogni stringa contiene la stringa vuota. Per questo una ricerca vuota
   corrisponderebbe a tutto anche senza il controllo esplicito; il controllo con `if` lo
   rende chiaro a chi legge.
3. `aggiorna()` con le parentesi la **esegue** subito, per mostrare lo stato iniziale;
   `aggiorna` senza parentesi la **passa** ad `addEventListener`, che la eseguirà a ogni
   `input`.
4. Il `trim`: una ricerca con uno spazio all'inizio o alla fine (frequente quando si
   copia e incolla) non trova niente anche se la parola c'è.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 3 · G5», e
spunta la settimana.
