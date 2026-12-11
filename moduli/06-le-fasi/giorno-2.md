# Settimana 6 · Giorno 2 · Scegliere la lettura di una fase

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- trovare, dentro un `<app>`, il `<rdg>` che appartiene a una fase, guardando solo i figli diretti;
- che cosa fare quando nessun `<rdg>` nomina la fase: l'**eredità** dalla fase precedente, e perché il testo critico non eredita;
- scrivere un ciclo `for` che va **all'indietro** in un array;
- ordinare le letture di un luogo per `@varSeq` (come numeri, non come stringhe) o, se `@varSeq` manca, per l'ordine genetico;
- leggere con occhio critico un pezzo di visualizzatore scritto per un modello con `<lem>`.

Ieri hai guardato il modello e hai scritto le funzioni che leggono le fasi e i puntatori.
Oggi rispondi alla domanda su cui si regge tutta la settimana: **dato un luogo variante e
una fase, quale lettura bisogna leggere?** La risposta sembra ovvia («quella che nomina la
fase»), e in `esempio.xml` lo è. Negli specimen veri no: ci sono luoghi che non nominano
tutte le fasi, e lì serve una decisione filologica, che il codice deve rendere esplicita.

---

## 1. Il `<rdg>` di una fase

Il caso semplice. Hai un `<app>`, una fase (`"txt-2"`), e cerchi fra i `<rdg>` figli quello
il cui `@wit` contiene `txt-2`:

```js prova
const testo = `<app xmlns="http://www.tei-c.org/ns/1.0">
  <rdg wit="#txt-c">si rivela</rdg>
  <rdg wit="#txt-1 #txt-2" varSeq="1">si dichiara</rdg>
  <rdg wit="#txt-3" varSeq="2">si rivela</rdg>
</app>`;
const app = new DOMParser().parseFromString(testo, "application/xml").documentElement;

function fasiNominate(rdg) {
  const wit = rdg.getAttribute("wit") ?? "";
  return wit.split(/\s+/).filter(p => p !== "").map(p => (p.startsWith("#") ? p.slice(1) : p));
}

function rdgDellaFase(app, fase) {
  for (const figlio of app.children) {
    if (figlio.localName === "rdg" && fasiNominate(figlio).includes(fase)) return figlio;
  }
  return null;
}

console.log(rdgDellaFase(app, "txt-2"));
console.log(rdgDellaFase(app, "txt-3").textContent);
console.log(rdgDellaFase(app, "txt-9"));
```

```text
<rdg wit="#txt-1 #txt-2" varSeq="1">si dichiara</rdg>
si rivela
null
```

È il verso 3 di «Novembre» (la lettura del testo critico e di T1, «si rivela», è la
stessa). Leggiamo `rdgDellaFase` riga per riga.

- `for (const figlio of app.children)`: si passano in rassegna gli elementi figli
  **diretti** dell'`<app>`. Perché non `app.querySelectorAll("rdg")`? Perché
  `querySelectorAll` cerca fra **tutti i discendenti**, a qualsiasi profondità: se dentro
  una lettura ci fosse un altro `<app>` (succede, in un apparato genetico complesso), i suoi
  `<rdg>` verrebbero scambiati per letture di questo luogo.
- `figlio.localName === "rdg"`: fra i figli ci possono essere anche delle `<note>` (in
  «Novembre» ce ne sono quattro, dentro gli `<app>`), e vanno ignorate.
- `fasiNominate(figlio).includes(fase)`: la funzione di ieri trasforma `@wit` in un array,
  e `includes` sull'array confronta **id interi** (ricordi la trappola di `"txt-10"`).
- `return figlio` dentro il ciclo: appena trovi il `<rdg>` giusto, esci subito dalla
  funzione, restituendolo. Se più `<rdg>` nominano la stessa fase (sarebbe un errore di
  codifica), vince il primo.
- `return null` dopo il ciclo: se il ciclo finisce senza aver trovato niente, la funzione
  restituisce `null`, il valore di JavaScript per «nessun oggetto». Chi la chiama potrà
  controllare con `=== null`.

Nota anche che `console.log` di un elemento XML stampa il suo markup (senza il lungo
`xmlns` TEI, che la pagina del corso nasconde per leggibilità), mentre `.textContent`
stampa solo il testo.

**Prova tu.** Nel riquadro, chiedi `rdgDellaFase(app, "txt-c")`. Poi aggiungi in cima
all'`<app>` una `<note>Prova</note>` e verifica che il risultato non cambi.

## 2. Quando nessun `<rdg>` nomina la fase

Ieri hai visto che il titolo di AuIn1 non nomina T2 e T3. `rdgDellaFase(app, "txt-4")`
restituisce `null`. E adesso? Il codice deve decidere che cosa mostrare nel titolo di T2,
e ci sono due possibilità:

1. **il luogo non esiste** in quella fase: si mostra niente;
2. **il luogo non è cambiato** rispetto alla fase precedente: si mostra la lettura della
   fase precedente.

Non è una domanda di programmazione: è una domanda di **filologia**, e la risposta va
cercata nei file. Guardiamo tre casi veri, tutti negli specimen del corso.

**Primo caso: AuIn1.** Sei fasi; T2 e T3 («testo senza l'aggiunta del v. 11», «aggiunta a
inchiostro del v. 11») riguardano un verso solo. Nel titolo, al v. 13, al v. 14 e nel
colophon i `<rdg>` nominano solo `txt-c`, `txt-1`, `txt-2`, `txt-3`. Se applicassimo la
possibilità 1, in T2 il v. 13 perderebbe due parole che il poeta non ha mai cassato. Qui
è chiaro: vale la possibilità 2, **T2 e T3 ereditano** la lettura di T1.

**Secondo caso: AuIn4, versi 8 e 9.** Nella seconda fase (Tb1) Bertolucci aggiunge
nell'interlinea delle parole che prima non c'erano:

```xml
<app>
   <rdg wit="#txt-2"><add place="supralinear" type="integration" hand="#pen1"> ▒▒▒</add></rdg>
   <rdg wit="#txt-3 #txt-c">▒▒▒</rdg>
</app>
```

Il luogo non nomina `txt-1`, e non c'è nessuna fase prima di `txt-1` da cui ereditare. È
giusto così: nella prima stesura l'aggiunta **non esiste ancora**. Qui vale la
possibilità 1, ma è anche quello che produce la regola dell'eredità: si cerca all'indietro,
non si trova niente, il risultato è `null`.

**Terzo caso: AuIn2_2, i primi due versi.** Qui i luoghi variante stanno sopra i versi
interi: ogni `<rdg>` contiene un `<l>` completo.

```xml
<app>
   <rdg wit="#txt-1"><l n="1">▒▒▒</l></rdg>
   <rdg wit="#txt-2"><l n="1"><del rend="overstrike" hand="#pen2">▒▒▒</del>▒▒▒</l></rdg>
</app>
```

Il luogo non nomina `txt-c`. Una nota del curatore spiega perché: Bertolucci cassa i due
versi iniziali, e il testo critico comincia dal terzo (che infatti, nel `<rdg>` di
`txt-c` dei luoghi successivi, è numerato `n="1"`). Se il testo critico ereditasse la
lettura di T1, si ritroverebbe due versi in più, entrambi numerati 1 e 2, accanto ai suoi
veri versi 1 e 2. Qui l'eredità sarebbe un errore.

La differenza fra il primo e il terzo caso non è casuale. Le fasi di scrittura sono una
**sequenza nel tempo**: una fase che non tocca un luogo lo lascia com'era. Il testo
critico invece non viene «dopo» l'ultima fase: è una **scelta dell'editore**, che può
seguire l'ultima fase, correggerla, o togliere dei versi. Se un luogo non lo nomina, non
abbiamo il diritto di inventarlo.

Ecco allora la regola che useremo, in quattro punti:

1. se un `<rdg>` nomina la fase, si legge quello;
2. se la fase è il testo critico, **non eredita**: il risultato è `null`;
3. altrimenti la fase eredita la lettura della **fase precedente più vicina**, nell'ordine
   genetico, che in questo `<app>` ha un `<rdg>`;
4. se non ce n'è nessuna, il risultato è `null`: in quella fase il luogo non esiste ancora.

> **Una regola del visualizzatore, non (ancora) dell'edizione.** La documentazione del
> modello dice come si codificano le fasi, ma non dice che cosa significa una fase non
> nominata. La regola qui sopra è un'**interpretazione**, ricavata dai file: funziona su
> tutti e sei gli specimen. Tu sei l'editore: se un giorno un file la contraddice, puoi
> cambiare la regola (o completare la codifica, nominando tutte le fasi in ogni luogo).
> L'importante è che la regola sia **scritta** in un posto solo, in una funzione con un
> nome, e non sparsa nel codice. È la funzione `rdgPerFase`.

## 3. Andare all'indietro in un array

Per il punto 3 serve un ciclo che parte dalla fase subito prima e torna verso l'inizio
dell'ordine genetico. Il `for...of` va solo in avanti; serve il `for` classico della
settimana 1, con il contatore che **scende**:

```js prova
const ordine = ["txt-1", "txt-2", "txt-3", "txt-4", "txt-5"];
const posizione = ordine.indexOf("txt-4");
console.log(posizione);
for (let i = posizione - 1; i >= 0; i--) {
  console.log(i, ordine[i]);
}
```

```text
3
2 txt-3
1 txt-2
0 txt-1
```

Le tre parti fra le parentesi del `for` si leggono così: **parti** da `posizione - 1`,
**continua** finché `i >= 0`, e a ogni giro **togli uno** (`i--`). Se la fase è la prima
(`posizione` vale 0), `i` parte da -1, la condizione è subito falsa e il ciclo non gira
nemmeno una volta. Se la fase non è nell'ordine, `indexOf` dà -1, `i` parte da -2, e di
nuovo il ciclo non gira: due casi limite che si sistemano da soli.

Ora mettiamo tutto insieme, su un luogo costruito apposta per vedere i tre esiti: la fase
nominata, la fase che eredita, il testo critico che non eredita.

```js prova
const testo = `<app xmlns="http://www.tei-c.org/ns/1.0">
  <rdg wit="#txt-1">l'albero</rdg>
  <rdg wit="#txt-3">il pioppo</rdg>
</app>`;
const app = new DOMParser().parseFromString(testo, "application/xml").documentElement;
const ordine = ["txt-1", "txt-2", "txt-3", "txt-4"];

function fasiNominate(rdg) {
  const wit = rdg.getAttribute("wit") ?? "";
  return wit.split(/\s+/).filter(p => p !== "").map(p => (p.startsWith("#") ? p.slice(1) : p));
}
function rdgDellaFase(app, fase) {
  for (const figlio of app.children) {
    if (figlio.localName === "rdg" && fasiNominate(figlio).includes(fase)) return figlio;
  }
  return null;
}
function rdgPerFase(app, fase, ordine) {
  const proprio = rdgDellaFase(app, fase);
  if (proprio !== null) return proprio;
  if (fase === "txt-c") return null;
  for (let i = ordine.indexOf(fase) - 1; i >= 0; i--) {
    const rdg = rdgDellaFase(app, ordine[i]);
    if (rdg !== null) return rdg;
  }
  return null;
}

for (const fase of ["txt-1", "txt-2", "txt-3", "txt-4", "txt-c"]) {
  const rdg = rdgPerFase(app, fase, ordine);
  console.log(fase, "→", rdg === null ? null : rdg.textContent);
}
```

```text
txt-1 → l'albero
txt-2 → l'albero
txt-3 → il pioppo
txt-4 → il pioppo
txt-c → null
```

`txt-2` non è nominata, e risale a `txt-1`; `txt-4` non è nominata, e risale a `txt-3`
(la più vicina, non la più antica: il ciclo si ferma al primo `<rdg>` trovato, con
`return`). Il testo critico non è nominato e resta `null`.

**Prova tu.** Togli dal riquadro il `<rdg wit="#txt-1">` ed esegui di nuovo. Che cosa
succede a `txt-1` e a `txt-2`? (Diventano `null`: nessuna fase precedente da cui
ereditare, come nell'aggiunta di AuIn4.)

> **Attenzione all'ordine dei controlli.** Il controllo sul testo critico viene **dopo**
> quello sul `<rdg>` proprio: se un `<rdg>` nomina `txt-c`, va letto, come per ogni altra
> fase. Il testo critico non eredita, ma ha le sue letture.

## 4. L'ordine delle letture di un luogo

La pagina di venerdì mostrerà, per ogni verso, la sua storia: le letture in ordine di
tempo. Dentro un `<app>`, però, i `<rdg>` non sono necessariamente in ordine cronologico
nel file: in «Novembre» il primo è sempre quello del testo critico, e in AuIn5 il testo
critico sta in fondo. L'ordine cronologico lo dà `@varSeq`.

Primo problema: gli attributi sono **stringhe**, sempre. E le stringhe si ordinano
lettera per lettera, come in un dizionario:

```js prova
const varSeq = ["2", "10", "1", "9"];
console.log(varSeq.toSorted());
console.log(varSeq.toSorted((a, b) => Number(a) - Number(b)));
console.log(varSeq);
```

```text
["1", "10", "2", "9"]
["1", "2", "9", "10"]
["2", "10", "1", "9"]
```

Senza argomenti, `toSorted` confronta le stringhe: «10» viene prima di «2», perché il
carattere «1» viene prima del carattere «2». Con una **funzione di confronto** (settimana
2) le trasformiamo in numeri: `(a, b) => Number(a) - Number(b)` restituisce un numero
negativo se `a` va prima, positivo se va dopo. E `toSorted`, a differenza di `sort`,
lascia intatto l'array originale: l'ultima riga lo dimostra.

Secondo problema: `@varSeq` non c'è sempre. Guarda il verso 2 di «Novembre»: i `<rdg>` di
`txt-1` e `txt-2` hanno `varSeq="1"` e `varSeq="2"`, quello di `txt-3` no (è uguale al
precedente, e chi ha codificato non l'ha numerato). E negli specimen `@varSeq` manca quasi
del tutto: in tutto il corpus ce n'è uno solo, in AuIn1, ed è su un `<rdg>` che nomina
insieme `txt-5` e `txt-c`.

Mescolare letture con e senza `@varSeq` è pericoloso: a che numero mettere quella senza?
La regola che useremo evita il problema decidendo **per tutto il luogo**:

- le letture «genetiche» sono quelle che nominano almeno una fase dell'ordine genetico;
- se **tutte** hanno `@varSeq`, si ordinano per `@varSeq`: è la dichiarazione esplicita
  del curatore, e vince;
- se ne manca anche una sola, si ordinano per la posizione, nell'ordine genetico, della
  **prima fase** (la più antica) che nominano: `<rdg wit="#txt-1 #txt-2">` va al posto di
  `txt-1`;
- le letture che non nominano fasi genetiche (di solito quella del solo testo critico)
  vanno in fondo, nell'ordine del file.

Nel modello dell'edizione le due chiavi di solito coincidono, perché gli `xml:id` sono
posizionali: è proprio per questo che l'ordine di `<listWit>` è un buon piano B.

Ecco il calcolo della posizione, la parte meno ovvia:

```js prova
const ordine = ["txt-1", "txt-2", "txt-3"];
const nominate = ["txt-3", "txt-c", "txt-2"];
const indici = nominate.map(id => ordine.indexOf(id));
console.log(indici);
const validi = indici.filter(i => i !== -1);
console.log(validi, Math.min(...validi));
console.log(Math.min(...[]));
```

```text
[2, -1, 1]
[2, 1] 1
Infinity
```

`indexOf` dà -1 per `txt-c`, che non è nell'ordine genetico: va tolto, se no -1 vincerebbe
sempre il minimo. `Math.min` vuole i numeri come argomenti separati, e lo spread `...`
glieli dà. L'ultima riga mostra un caso limite: il minimo di niente è `Infinity`. Per
questo, nella soluzione, una lettura senza fasi genetiche viene riconosciuta **prima** e
messa da parte, invece di affidarsi a `Infinity`.

**Prova tu.** Metti `nominate = ["txt-c"]` ed esegui: `validi` è vuoto. Come lo riconosci
con un `if`? (`validi.length === 0`.)

## 5. Nel tuo codice

Nella cartella del modello di codifica del *Castello*, il visualizzatore
[`tei-model/text/output/textmodel_viewer.html`](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/tei-model/text/output/textmodel_viewer.html#L333-L341)
(castello-dell-anima-edizione), righe 333–341, mostra l'apparato genetico del modello come
una tabella:

```js
  /* 5. APPARATO GENETICO */
  const app=layerP?first(layerP,'app'):null;
  if(app){
    const lem=first(app,'lem');const rdgs=all(app,'rdg');
    let rows=`<tr><td class="mono">lem</td><td class="mono">${esc(attr(lem,'wit')||'')}</td><td>—</td></tr>`;
    rdgs.forEach(r=>rows+=`<tr><td class="mono">rdg</td><td class="mono">${esc(attr(r,'wit')||'')}</td><td class="mono">${esc(attr(r,'varSeq')||'')}</td></tr>`);
    section('app','Apparato genetico',rdgs.length+1,
      `<table><thead><tr><th>elemento</th><th>@wit</th><th>@varSeq</th></tr></thead><tbody>${rows}</tbody></table>`,
      'Parallel segmentation: <code>lem</code> (testo costituito, <code>#txt-c</code>) + <code>rdg</code> ordinati per <code>@varSeq</code>.');
```

Le funzioni di comodo `first`, `all` e `attr` sono definite poco sopra, alle
[righe 246–249](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/tei-model/text/output/textmodel_viewer.html#L246-L249):
`all(p, name)` è un `getElementsByTagNameNS` trasformato in array (la nostra `elementi`),
`first` ne prende il primo elemento o `null`, `attr(e, n)` è `e.getAttribute(n)`. Riga per
riga:

- riga 336: `first(app,'lem')` cerca il lemma, `all(app,'rdg')` tutte le letture;
- riga 337: la prima riga della tabella è il lemma, con il suo `@wit`; `esc(...)` protegge
  il testo prima di metterlo nell'HTML (ne parliamo giovedì: è una buona abitudine);
- riga 338: una riga per ogni `<rdg>`, con `@wit` e `@varSeq`;
- riga 341: la didascalia dice «`rdg` ordinati per `@varSeq`».

Con quello che sai oggi, due osservazioni.

1. **Il codice presuppone il `<lem>`.** Nel modello del *Castello* c'è, e va bene. Ma se
   lo stesso codice leggesse un file degli «Scartafacci», `first(app,'lem')` darebbe
   `null`, e alla riga 337 `attr(null,'wit')` chiamerebbe `null.getAttribute(...)`:
   `TypeError: Cannot read properties of null (reading 'getAttribute')`, e la sezione
   dell'apparato sparirebbe. È lo stesso errore che hai visto ieri con `split`. Un
   visualizzatore condiviso fra le due edizioni dovrebbe controllare `lem !== null`.
2. **La didascalia promette un ordine che il codice non fa.** `rdgs.forEach` percorre le
   letture nell'ordine del file; nessuna riga le ordina per `@varSeq`. Nel modello del
   *Castello* la differenza non si vede (il commento alle righe 172–175 del file dice che i casi
   con più letture concorrenti sono zero), ma sarebbe bastato un `toSorted` con la funzione di
   confronto del paragrafo 4. Inoltre `all(app,'rdg')` prende **tutti i discendenti**: se
   un `<rdg>` contenesse un altro `<app>`, le sue letture finirebbero nella stessa
   tabella. Per questo noi guardiamo solo `app.children`.

Nessuna delle due è grave in quel contesto; entrambe diventano errori appena il codice
cambia contesto. È il motivo per cui conviene scrivere le regole (che cosa è un lemma,
come si ordinano le letture) in funzioni con un nome, e provarle su più file.

## 6. Gli esercizi di oggi

Sezione `G2` di `esercizi.js`. Le funzioni di ieri (`fasiNominate`, `ordineGenetico`)
ti servono: se non le hai finite, finiscile prima.

### Esercizio 1 · `rdgDellaFase(app, fase)`

Il `<rdg>` figlio diretto dell'`<app>` che nomina `fase` nel suo `@wit`, oppure `null`.
Se più `<rdg>` la nominano, il primo. È il riquadro del paragrafo 1: scrivilo senza
guardare, poi confronta.

<details><summary>Suggerimento</summary>

Un `for...of` su `app.children`; dentro, un `if` con due condizioni unite da `&&`
(`localName` e `fasiNominate(...).includes(fase)`), e `return figlio`. Dopo il ciclo,
`return null`.
</details>

### Esercizio 2 · `rdgPerFase(app, fase, ordine)`

Il `<rdg>` da leggere per la fase, con le quattro regole del paragrafo 2. Usa la costante
`TESTO_CRITICO` invece di scrivere `"txt-c"`.

```js
  const proprio = rdgDellaFase(app, fase);
  if (proprio !== null) return proprio;
  if (___) return null;
  const posizione = ordine.indexOf(fase);
  for (let i = ___; i >= 0; i--) {
    const rdg = rdgDellaFase(app, ___);
    if (rdg !== null) return rdg;
  }
  return null;
```

<details><summary>Suggerimento 1</summary>

Il primo buco è il confronto con il testo critico: `fase === TESTO_CRITICO`.
</details>

<details><summary>Suggerimento 2</summary>

Il ciclo parte dalla fase **prima**: `posizione - 1`. Dentro, la fase da provare è
`ordine[i]`.
</details>

### Esercizio 3 · `lettureInOrdine(app, ordine)`

Le letture (`<rdg>` figli diretti) in ordine cronologico, in un array nuovo, con la
regola del paragrafo 4. Per il titolo di «Novembre» il risultato è il `<rdg>` di
`#txt-1 #txt-2`, poi quello di `#txt-3`, poi quello di `#txt-c`. Il documento non deve
cambiare: niente `sort` sugli elementi del file, niente spostamenti.

Uno scheletro:

```js
  const letture = Array.from(app.children).filter(c => ___);
  const posizione = rdg => {
    const indici = fasiNominate(rdg).map(id => ordine.indexOf(id)).filter(i => i !== -1);
    return indici.length ? Math.min(...indici) : -1;
  };
  const genetiche = letture.filter(r => posizione(r) !== -1);
  const altre = letture.filter(r => ___);
  const tutteConVarSeq = genetiche.every(r => r.hasAttribute(___));
  const chiave = tutteConVarSeq ? r => Number(r.getAttribute("varSeq")) : posizione;
  return [...genetiche.toSorted((a, b) => ___), ...altre];
```

<details><summary>Suggerimento 1</summary>

`posizione(rdg)` restituisce -1 per le letture senza fasi genetiche: è il segnale per
metterle fra le `altre` (`posizione(r) === -1`). `every` (settimana 2) è vero se la
condizione vale per **tutti** gli elementi; `hasAttribute("varSeq")` dice se l'attributo
c'è.
</details>

<details><summary>Suggerimento 2</summary>

`chiave` è una funzione: o quella che legge `@varSeq` come numero, o `posizione`. La
funzione di confronto è quindi `(a, b) => chiave(a) - chiave(b)`. I buchi restanti:
`c.localName === "rdg"` e `posizione(r) === -1`.
</details>

**Come verificare.** [Pagina di verifica](../../verifica.html), «Settimana 6», «giorno 2».
I test usano `esempio.xml`, alcuni `<app>` scritti apposta (con `varSeq="10"` e
`varSeq="9"`, per vedere se confronti numeri o stringhe) e i luoghi degli specimen citati
nel paragrafo 2.

## 7. Verifica e diario

1. Perché `rdgDellaFase` guarda `app.children` e non `app.querySelectorAll("rdg")`?
2. In AuIn1 il v. 13 non nomina T2. Che cosa legge `rdgPerFase` per T2? E per il testo
   critico, se non fosse nominato?
3. Perché `["2", "10"].toSorted()` mette «10» prima?
4. In un luogo, una lettura ha `varSeq="1"` e un'altra non ha `@varSeq`. Con la nostra
   regola, che cosa decide l'ordine?

<details><summary>Risposte</summary>

1. Perché `querySelectorAll` cerca fra tutti i discendenti: i `<rdg>` di un `<app>`
   annidato dentro una lettura verrebbero presi per letture di questo luogo.
2. Per T2 la lettura di T1 (la fase precedente più vicina che il luogo nomina). Il testo
   critico non eredita: `null`.
3. Perché senza funzione di confronto `toSorted` confronta le stringhe carattere per
   carattere, e il carattere «1» viene prima di «2».
4. L'ordine genetico: siccome non tutte le letture hanno `@varSeq`, si usa la posizione
   della fase più antica che ciascuna nomina.
</details>

Scrivi la tua riga nel [DIARIO.md](../../DIARIO.md) alla voce «Settimana 6 · G2». Se la
regola dell'eredità non ti convince per qualche componimento che conosci, annotalo: è il
tipo di osservazione che fa crescere il modello dell'edizione.
