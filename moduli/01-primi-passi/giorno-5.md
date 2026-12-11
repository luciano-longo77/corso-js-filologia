# Settimana 1 · Giorno 5 · Mini-progetto: le sigle delle fasi

**Tempo:** circa un'ora: 20 minuti di lettura e prove, 35 di progetto, 5 per il diario.

**Alla fine di oggi saprai:**
- scomporre un problema vero in funzioni piccole che si usano a vicenda;
- ricavare da un `@wit` l'elenco degli id delle fasi, anche quando gli spazi sono irregolari;
- ricavare la sigla dal testo di un `<witness>` e classificarla secondo le convenzioni
  dell'edizione (Tc, Tb0, Tb1…, T1…);
- risolvere i puntatori di un `@wit` nelle sigle delle fasi, fermandoti con un errore chiaro
  quando un puntatore non porta da nessuna parte;
- provare le tue funzioni nella console di Edge, importandole dal tuo `esercizi.js`;
- rileggere tutta la settimana in un colpo d'occhio.

Oggi non c'è quasi niente di nuovo da imparare: c'è da **mettere insieme**. Tutto quello che
ti serve l'hai visto nei quattro giorni precedenti. Il problema, invece, è vero: è uno dei
primi lavori che farà il tuo visualizzatore, quando dovrà scrivere sotto ogni variante in quali
fasi compare.

---

## 1. Il problema

Prendi il titolo del file didattico [`esempio.xml`](../../dati/esempio.xml) (il componimento,
ricordalo, è **inventato** per il corso; la codifica segue il modello dell'edizione). Nel
`<front>` il file dichiara le sue fasi:

```xml
<listWit>
   <witness xml:id="txt-c">Tc, testo critico</witness>
   <witness xml:id="txt-1">Tb0, prima stesura</witness>
   <witness xml:id="txt-2">Tb1, correzioni nella stessa campagna (inchiostro)</witness>
   <witness xml:id="txt-3">T1, revisione a matita</witness>
</listWit>
```

e nel `<head>` del componimento l'apparato del titolo è:

```xml
<app>
   <rdg wit="#txt-c">Novembre</rdg>
   <rdg wit="#txt-1 #txt-2" varSeq="1">Nebbia</rdg>
   <rdg wit="#txt-3" varSeq="2">...</rdg>
</app>
```

Un lettore umano vede subito che «Nebbia» è la lezione di **Tb0 e Tb1**. Il programma no: vede
la stringa `"#txt-1 #txt-2"`, e per arrivare a «Tb0 e Tb1» deve fare tre cose:

1. spezzare `"#txt-1 #txt-2"` negli id `txt-1` e `txt-2`;
2. per ogni id, trovare il `<witness>` corrispondente e leggerne la **sigla**, cioè la parte
   prima della virgola: `Tb0`, `Tb1`;
3. mettere le sigle in un elenco leggibile.

Tre complicazioni, tutte vere, rendono il lavoro meno banale di come sembra.

**Gli `xml:id` non sono le sigle.** La documentazione dell'edizione
(`documentation/00-convenzioni.md`) lo dice chiaro: l'`xml:id` è **posizionale** (`txt-c`, poi
`txt-1`, `txt-2`… in ordine di comparsa), mentre la sigla esprime il **senso genetico**. Di
solito `txt-2` è Tb1, ma non sempre: nello specimen `AuIn2_2`, che ha solo tre fasi, `txt-2` è
**T1**. Quindi non si può ricavare la sigla dall'id con un calcolo: bisogna **leggerla** in
`listWit`.

**Le sigle degli specimen non sono sempre nella forma normativa.** Le convenzioni prescrivono
`Tb0`, `Tb1`; negli specimen pubblici i `<witness>` dicono spesso `tb0, prima stesura`, in
minuscolo. Prima di classificare una sigla bisogna normalizzarla: è `normalizzaSigla`, che hai
scritto martedì.

**Gli attributi possono avere spazi irregolari.** Uno schema TEI accetta `wit="#txt-1  #txt-2"`
con due spazi, o con uno spazio in fondo. Il codice deve reggere.

Le convenzioni delle sigle, che ti servono per classificarle, sono queste:

| Sigla | Che cosa indica |
|---|---|
| **Tc** | il testo critico, ricostruito dal curatore |
| **Tb0** | la prima stesura (*base*) |
| **Tb1**, **Tb2**… | correzioni successive nella **stessa campagna**, con lo stesso strumento della base |
| **T1**, **T2**… | campagne **distinte** e più tarde (per esempio la matita) |

## 2. Il piano: funzioni piccole che si usano a vicenda

Un programmatore esperto non scrive una funzione unica che fa tutto. Scrive funzioni piccole,
ognuna con un compito che si può descrivere in una riga e verificare da sola, e poi le
combina. Il vantaggio è doppio: ogni pezzo si controlla separatamente (e la pagina di verifica
te lo dice pezzo per pezzo), e ogni pezzo si riusa.

Ecco il piano di oggi. Fra parentesi, le funzioni dei giorni scorsi che ogni pezzo usa:

```text
idDaWit("#txt-1 #txt-2")            →  ["txt-1", "txt-2"]      (usa senzaCancelletto, G2)
siglaDaWitness("tb0, prima stesura") →  "Tb0"                   (usa normalizzaSigla, G2)
tipoDiFase("tb1")                   →  "stessa campagna"        (usa normalizzaSigla, G2)
sigleDelLuogo("#txt-1 #txt-2", ids, sigle)  →  "Tb0 e Tb1"     (usa idDaWit, G5,
                                                                  ed elencoLeggibile, G4)
```

Una funzione **chiama** un'altra funzione dello stesso file semplicemente scrivendone il nome,
come chiami `console.log`. Dentro `esercizi.js` sono tutte disponibili: `idDaWit` può usare
`senzaCancelletto`, e `sigleDelLuogo` può usare `idDaWit`.

> **Attenzione.** Se una funzione che usi non è ancora scritta (contiene ancora `throw new
> Error("tocca a te")`), anche la funzione che la usa risulterà **○ da fare** nella pagina di
> verifica, perché il segnaposto lancia il suo errore da dentro. Se un test di oggi resta ○
> anche se hai scritto la funzione, controlla di aver fatto `senzaCancelletto`,
> `normalizzaSigla` ed `elencoLeggibile`.

Nella pagina di verifica, i test sono in ordine: procedi nello stesso ordine, e passa al pezzo
successivo solo quando il precedente è ✓.

## 3. Passo 1 · `idDaWit`: dagli attributi agli id

Il primo tentativo è quello che hai visto martedì: `split(" ")` e poi togliere il `#` da ogni
pezzo. Prima di scriverlo, guarda che cosa fa `split` con gli spazi irregolari:

```js prova
console.log("#txt-1 #txt-2".split(" "));
console.log("  #txt-c   #txt-3 ".split(" "));
console.log("".split(" "));
```

```text
["#txt-1", "#txt-2"]
["", "", "#txt-c", "", "", "#txt-3", ""]
[""]
```

Con gli spazi regolari va tutto bene. Con quelli irregolari, `split` produce delle **stringhe
vuote**: fra due spazi consecutivi c'è un pezzo di zero caratteri, e così prima di uno spazio
iniziale e dopo uno finale. Anche la stringa vuota, spezzata, dà un array con una stringa
vuota dentro. Se togliessi il `#` da tutti i pezzi così come sono, avresti degli id vuoti, che
poi non corrispondono a nessuna fase.

La soluzione, con quello che sai: un ciclo `for...of` sui pezzi, che **salta** quelli vuoti e
mette gli altri, senza `#`, in un accumulatore. È lo schema del giorno 4, con un `if` dentro:

```js prova
const pezzi = "  #pen1  #pen2 ".split(" ");
const buoni = [];
for (const pezzo of pezzi) {
  if (pezzo !== "") {
    buoni.push(pezzo);
  }
}
console.log(buoni);
```

```text
["#pen1", "#pen2"]
```

Per l'esercizio ti manca solo togliere il `#`: al posto di `buoni.push(pezzo)`, metti nel
risultato il pezzo passato per `senzaCancelletto`.

> **Se vieni da Python.** In Python `"  #txt-c   #txt-3 ".split()`, **senza argomento**,
> spezza su qualsiasi quantità di spazi e scarta i pezzi vuoti. Lo `split` di JavaScript non
> ha questa forma: senza argomento restituisce la stringa intera in un array. Lo stesso
> risultato in JavaScript si ottiene con un'espressione regolare, come vedrai nel paragrafo 8.

## 4. Passo 2 · `siglaDaWitness`: dal testo del testimone alla sigla

Il testo di un `<witness>` è fatto di una sigla, una virgola e una descrizione. `split(",")`
lo divide in due:

```js prova
console.log("tb0, prima stesura".split(","));
console.log("tb0, prima stesura".split(",")[0]);
console.log("T2".split(","));
```

```text
["tb0", " prima stesura"]
tb0
["T2"]
```

Il primo pezzo è la sigla. Nota due cose: il secondo pezzo comincia con uno spazio (quello
dopo la virgola), che però non ci interessa; e se la virgola manca, `split` restituisce un
array con la stringa intera, e il pezzo `[0]` è comunque tutta la sigla. Non serve nessun
caso particolare. Resta da normalizzare: `tb0` deve diventare `Tb0`. Hai già la funzione che lo
fa, e toglie anche gli spazi intorno.

Una riga, in tutto. È il premio di aver scritto bene le funzioni dei giorni scorsi.

## 5. Passo 3 · `tipoDiFase`: classificare una sigla

Qui serve una catena di decisioni, e l'ordine è decisivo. Riguarda la tabella del paragrafo 1
e nota che **ogni** sigla dell'edizione comincia con `T`, anche `Tc` e `Tb0`:

```js prova
const sigla = "Tb1";
console.log(sigla.startsWith("T"));
console.log(sigla.startsWith("Tb"));
console.log(sigla.slice(2));
console.log("T12".slice(1));
```

```text
true
true
1
12
```

Se controllassi per primo `startsWith("T")`, ogni `Tb…` finirebbe fra le campagne distinte. È
la regola del giorno 3, **i casi particolari prima di quelli generali**:

1. normalizza la sigla (così `tb1` diventa `Tb1`);
2. se è esattamente `Tc` → `"testo critico"`;
3. se comincia con `Tb` **e** dopo `Tb` ci sono solo cifre → se il numero è 0,
   `"prima stesura"`, altrimenti `"stessa campagna"`;
4. se comincia con `T` **e** dopo la `T` ci sono solo cifre **e** il numero è maggiore di 0 →
   `"campagna distinta"`;
5. in tutti gli altri casi, **lancia un errore**: `"sigla sconosciuta"`.

Perché controllare che «dopo ci siano solo cifre»? Perché `"Tbx"` comincia con `Tb`, e `"T"`
da sola comincia con `T`: senza quel controllo diventerebbero una «stessa campagna» e una
«campagna distinta». Un visualizzatore che classifica male una sigla senza dirlo è peggio di
uno che si ferma e la segnala.

Per il controllo delle cifre, in `esercizi.js`, subito prima di `tipoDiFase`, trovi un **aiuto
già pronto**: la funzione `soloCifre(testo)`, che restituisce `true` se il testo è fatto solo
di cifre (almeno una). Non è un esercizio: è già scritta, e la puoi usare. Leggila, però:
è un `for...of` sui caratteri con un `return` anticipato, tutto materiale di questa settimana.

```js prova
function soloCifre(testo) {
  if (testo === "") {
    return false;
  }
  for (const carattere of testo) {
    if (!"0123456789".includes(carattere)) {
      return false;
    }
  }
  return true;
}

console.log(soloCifre("12"));
console.log(soloCifre(""));
console.log(soloCifre("x"));
console.log(soloCifre("1b"));
```

```text
true
false
false
false
```

Il trucco di `"0123456789".includes(carattere)`: invece di confrontare il carattere con dieci
cifre una per una, chiede se il carattere è contenuto nella stringa delle cifre. Appena trova
un carattere che non è una cifra, la funzione restituisce `false` e si ferma; se arriva in
fondo al ciclo senza trovarne, tutti erano cifre.

## 6. Passo 4 · `sigleDelLuogo`: risolvere i puntatori

L'ultimo pezzo mette insieme gli altri. Riceve il `@wit` e le fasi del file sotto forma di
**due array paralleli** (giorno 4): gli id e le sigle, nella stessa posizione per la stessa
fase.

```js
const ids = ["txt-c", "txt-1", "txt-2", "txt-3"];
const sigle = ["Tc", "Tb0", "Tb1", "T1"];
sigleDelLuogo("#txt-1 #txt-2", ids, sigle);   // "Tb0 e Tb1"
```

Il procedimento:

1. ottieni gli id con `idDaWit`;
2. per ogni id, cercane la posizione in `ids` con `indexOf`;
3. se la posizione è `-1`, il puntatore **non risolve**: lancia un errore che nomini l'id;
4. altrimenti metti in un accumulatore la sigla che sta nella stessa posizione in `sigle`;
5. alla fine, restituisci `elencoLeggibile` dell'accumulatore.

Il punto 3 merita una parola. Lo Schematron dell'edizione controlla proprio questo: che ogni
`@wit` «con `#` risolva a un `<witness>`» (`00-convenzioni.md`, paragrafo «Quando un file è
conforme»). Il tuo codice JavaScript non sostituisce la validazione, ma non deve nemmeno
fingere che tutto vada bene: se un file non validato arriva al visualizzatore con
`wit="#txt-9"`, è molto meglio un messaggio «fase sconosciuta: txt-9» che una variante
attribuita a `undefined`.

Le sigle si restituiscono **come le ricevi**: `sigleDelLuogo` non normalizza (c'è un test che
lo controlla, con le sigle minuscole di `AuIn2_2`). Normalizzare o no è una decisione di chi la
chiama, che ha già `siglaDaWitness` per farlo.

## 7. Gli esercizi di oggi

Nella sezione `G5` di `esercizi.js`. Sono quattro, in ordine: ognuno può usare i precedenti.

### Esercizio 1 · `idDaWit`

`"#txt-1 #txt-2"` → `["txt-1", "txt-2"]`; `"  #txt-c   #txt-3 "` → `["txt-c", "txt-3"]`;
`""` → `[]`.

<details>
<summary>Suggerimento 1</summary>

Il paragrafo 3 ha quasi tutto. Accumulatore array, `for...of` su `wit.split(" ")`, un `if` che
salta i pezzi vuoti, `push` del pezzo senza `#`.
</details>

<details>
<summary>Suggerimento 2 (scheletro)</summary>

```js
  const ids = [];
  for (const pezzo of wit.split(" ")) {
    if (pezzo !== ___) {
      ids.push(___(pezzo));
    }
  }
  return ids;
```
</details>

### Esercizio 2 · `siglaDaWitness`

`"tb0, prima stesura"` → `"Tb0"`; `"T2"` (senza virgola) → `"T2"`.

<details>
<summary>Suggerimento</summary>

Una riga: il primo pezzo di `split(",")`, passato a `normalizzaSigla`.
</details>

### Esercizio 3 · `tipoDiFase`

Segui la catena del paragrafo 5. Il messaggio d'errore deve contenere «sigla sconosciuta».

<details>
<summary>Suggerimento 1</summary>

Comincia con `const s = normalizzaSigla(sigla);` e da lì lavora sempre su `s`. Dopo `Tb` le
cifre sono `s.slice(2)`; dopo `T` sono `s.slice(1)`. Per sapere se un pezzo è fatto di sole
cifre, `soloCifre(...)`; per sapere quanto vale, `Number(...)`.
</details>

<details>
<summary>Suggerimento 2 (scheletro)</summary>

```js
  const s = normalizzaSigla(sigla);
  if (s === "Tc") {
    return "testo critico";
  }
  if (s.startsWith("Tb") && soloCifre(s.slice(2))) {
    if (Number(s.slice(2)) === ___) {
      return "prima stesura";
    }
    return ___;
  }
  if (s.startsWith("T") && soloCifre(___) && Number(___) > 0) {
    return "campagna distinta";
  }
  throw new Error(`sigla sconosciuta: "${sigla}"`);
```

Nota che l'ultima riga non ha bisogno di un `else`: ci si arriva solo se nessun `return`
precedente è stato eseguito.
</details>

### Esercizio 4 · `sigleDelLuogo`

Segui i cinque punti del paragrafo 6. Il messaggio d'errore deve contenere «fase sconosciuta»
e l'id che non risolve.

<details>
<summary>Suggerimento 1</summary>

Accumulatore array prima del ciclo; `for (const id of idDaWit(wit))`; dentro, `indexOf`, un
`if` con `throw` per il `-1`, un `push`. Dopo il ciclo, `return elencoLeggibile(...)`.
</details>

<details>
<summary>Suggerimento 2 (scheletro)</summary>

```js
  const trovate = [];
  for (const id of idDaWit(wit)) {
    const posizione = ids.indexOf(___);
    if (posizione === ___) {
      throw new Error(`fase sconosciuta: ${id}`);
    }
    trovate.push(sigle[___]);
  }
  return elencoLeggibile(___);
```
</details>

**Come verificare:** pagina di verifica, «Settimana 1 · Primi passi», giorno 5. Poi scegli
«tutti i giorni»: l'obiettivo della settimana è `22 superati · 0 falliti · 0 da fare`.

### Prova le tue funzioni nella console

La pagina di verifica ti dice se i test passano. Ma puoi anche **usare** le tue funzioni,
con valori scelti da te, nella console di Edge. Apri la pagina di verifica (dal server), premi
F12, scheda Console, e scrivi:

```js
const es = await import("./moduli/01-primi-passi/esercizi.js");
```

`import(...)` carica il tuo file `esercizi.js` (l'indirizzo è relativo alla pagina di
verifica) e `await` aspetta che sia caricato: sono due parole della settimana 5, qui ti basta
copiarle. Da quel momento `es` contiene tutte le tue funzioni, e le chiami con `es.` davanti:

```js
es.sigleDelLuogo("#txt-1 #txt-2", ["txt-c", "txt-1", "txt-2", "txt-3"], ["Tc", "Tb0", "Tb1", "T1"]);
es.tipoDiFase("tb1");
es.idDaWit("  #txt-c   #txt-3 ");
```

La console risponde con `'Tb0 e Tb1'`, `'stessa campagna'` e `(2) ['txt-c', 'txt-3']` (con gli
apici e la lunghezza, nel suo stile). Se modifichi e salvi `esercizi.js`, per avere la versione
nuova devi ripetere l'`import` con un nome diverso (per esempio `const es2 = ...`), oppure
ricaricare la pagina e ricominciare.

**Prova tu**, con i dati veri dello specimen `AuIn1`, dove le fasi sono sei:

```js
const ids = ["txt-c", "txt-1", "txt-2", "txt-3", "txt-4", "txt-5"];
const sigle = ["Tc", "tb0", "tb1", "T1", "T2", "T3"];
es.sigleDelLuogo("#txt-3 #txt-4 #txt-5", ids, sigle);
```

E poi prova un puntatore sbagliato, `"#txt-6"`, e guarda l'errore rosso con il tuo messaggio.

## 8. Lettura guidata: lo stesso lavoro nel tuo codice

Il problema di oggi, «spezzare un attributo fatto di puntatori e togliere il `#`», non è un
esercizio di scuola: nei tuoi repository c'è, risolto due volte, in due linguaggi.

### In JavaScript, nel visualizzatore dell'indice d'impatto

In
[`tools/3-visualizzatore-indice.html`](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L120-L122),
righe 120-122, l'attributo `@ana` dei `<seg>` del *Castello* (che contiene puntatori come
`"#operation-attenuatio #impact-high"`) viene trattato così:

```js
function anaTokens(el){return (el.getAttribute("ana")||"").split(/\s+/).map(t=>t.replace(/^#/,"")).filter(Boolean);}
function axisOf(el,prefix){for(const t of anaTokens(el)) if(t.startsWith(prefix)) return t.slice(prefix.length); return null;}
function impactOf(el){for(const t of anaTokens(el)) if(t.startsWith("impact-")) return t; return null;}
```

Riga 120, `anaTokens`, è il tuo `idDaWit`, scritto con strumenti che vedrai nelle prossime
settimane. Spezzata in passi:

- `el.getAttribute("ana")` legge l'attributo dall'elemento TEI (settimana 4). Se l'attributo
  manca, il risultato è `null`;
- `|| ""`: se il valore a sinistra è falsy (qui `null`), usa la stringa vuota. È il trucco del
  giorno 3 per non chiamare `.split` su `null` e ottenere *Cannot read properties of null*;
- `.split(/\s+/)`: spezza non su uno spazio, ma su «uno o più caratteri di spazio» (spazi, a
  capo, tabulazioni). Quella fra le barre è un'**espressione regolare**: `\s` vuol dire «uno
  spazio qualsiasi», `+` «uno o più». Così due spazi consecutivi non producono pezzi vuoti in
  mezzo (ma uno spazio iniziale sì, ed ecco perché serve l'ultimo passo);
- `.map(t => t.replace(/^#/, ""))`: `map` applica una funzione freccia a **ogni** elemento e
  restituisce l'array dei risultati (settimana 2). La funzione toglie il `#`; l'espressione
  regolare `/^#/` vuol dire «un `#` all'inizio», più precisa del tuo `replace("#", "")`, che
  toglierebbe il primo `#` ovunque si trovi;
- `.filter(Boolean)`: tiene solo gli elementi truthy, cioè scarta le stringhe vuote
  (settimana 2). È il tuo `if (pezzo !== "")`.

Tutto il tuo ciclo con l'accumulatore, in una catena. Non è magia: ogni anello è un pezzo che
hai scritto a mano oggi. Fra due settimane la scriverai così anche tu, e saprai che cosa fa
ogni anello.

Righe 121-122, `axisOf` e `impactOf`, sono due ricerche con `for...of` e `return` anticipato:
«per ogni puntatore, se comincia con il prefisso cercato, restituisci il resto (oppure il
puntatore intero); se il ciclo finisce senza trovarlo, restituisci `null`». `axisOf` usa
`t.slice(prefix.length)`, che taglia via il prefisso qualunque sia la sua lunghezza: lo stesso
`slice` con cui oggi hai separato `Tb` dalle sue cifre. E restituire `null` quando non trova
niente è la scelta «detta apposta» del giorno 2: chi chiama `axisOf` sa che deve controllare
il risultato. Qui i `for` e gli `if` sono senza graffe, su una riga: corretti, ma il genere di
scrittura che nel corso evitiamo.

### In Python, nello script di migrazione dell'edizione Bertolucci

Nel repository dell'edizione,
[`build/migrate.py`](https://github.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/blob/main/build/migrate.py#L74-L82),
righe 74-82, c'è la correzione «F3», che si assicura che ogni puntatore di `@wit` cominci con
un solo `#`:

```python
    # — F3. @wit: ogni sigla deve iniziare con un solo '#' ----------------------
    nwit = 0
    for el in root.xpath("//*[@wit]"):
        toks = el.get("wit").split()
        new = ["#" + t.lstrip("#") for t in toks]
        if new != toks:
            el.set("wit", " ".join(new)); nwit += 1
    if nwit:
        fixes.append(f"Normalizzato @wit (aggiunto '#') su {nwit} letture.")
```

Anche se il corso Python non l'hai ancora finito, riconosci i passi:

- `el.get("wit").split()`: lo `split` di Python **senza argomento**, che scarta da solo gli
  spazi in più (il paragrafo 3);
- `t.lstrip("#")` toglie tutti i `#` iniziali, e `"#" + ...` ne rimette uno solo: è
  `senzaCancelletto` seguito da `puntatore`, i tuoi esercizi del giorno 2 e del giorno 1;
- `" ".join(new)` rimette insieme i pezzi con uno spazio: in JavaScript, `new.join(" ")`.
  Python mette il separatore davanti a `join`, JavaScript lo passa fra parentesi;
- `nwit += 1` è un contatore, come il tuo `conta++` di `quanteVolte`.

Lo stesso lavoro, in due linguaggi: Python lo fa una volta sui file, prima della pubblicazione;
JavaScript lo farà ogni volta che il visualizzatore apre un file, nel browser. È la divisione
dei compiti di cui parlava il giorno 1.

## 9. Il ripasso della settimana

Ecco tutto quello che hai incontrato, in una tabella da tenere come promemoria.

| Giorno | Strumento | Esempio |
|---|---|---|
| 1 | stampare | `console.log("Tc", 12)` |
| 1 | funzione | `function f(x) { return x * 2; }` |
| 1 | errore di sintassi e di esecuzione | `SyntaxError`, `ReferenceError` |
| 2 | tipi | `typeof "Tb0"` → `"string"`; `number`, `boolean`, `undefined`, `null` |
| 2 | variabili | `const` (di solito), `let` (se cambia) |
| 2 | operatori | `+ - * / % **`, `+=`, `++` |
| 2 | template literal | `` `c. ${n}${lato}` `` |
| 2 | stringhe | `length`, `s[0]`, `at(-1)`, `slice`, `trim`, `toUpperCase`, `toLowerCase` |
| 2 | stringhe | `includes`, `startsWith`, `endsWith`, `split`, `replace`, `replaceAll`, `padStart` |
| 3 | confronti | `===`, `!==`, `<`, `>=` (mai `==`) |
| 3 | decisioni | `if` / `else if` / `else`; `cond ? a : b` |
| 3 | logica | `&&`, `\|\|`, `!`; falsy: `false 0 "" null undefined NaN` |
| 3 | funzioni | valori predefiniti, `return` anticipato, frecce `x => x * 2`, JSDoc |
| 3 | errori tuoi | `` throw new Error(`fase sconosciuta: ${id}`) `` |
| 4 | array | `[]`, `length`, `[i]`, `push`, `includes`, `indexOf` (-1), `slice`, `join` |
| 4 | cicli | `for (const x of xs)`, `for (let i = 0; i < n; i++)`, `while` |
| 4 | numeri da stringhe | `Number`, `parseInt`, `Number.isNaN` |
| 5 | comporre | funzioni piccole che si chiamano a vicenda |

E i tre messaggi d'errore che hai imparato a leggere, perché li rivedrai per tutto il corso:

- `ReferenceError: x is not defined`: hai usato un nome che non esiste (spesso un errore di
  battitura);
- `TypeError: Cannot read properties of undefined (reading 'trim')`: quello che sta prima del
  punto non esiste;
- `TypeError: x.padStart is not a function`: quello che sta prima del punto esiste, ma non è
  del tipo che pensi.

> **Se vieni da Python.** La differenza più grande di questa settimana, riassunta: graffe al
> posto del rientro, `===` al posto di `==`, `const`/`let` per dichiarare, `.length` al posto
> di `len()`, `at(-1)` al posto di `[-1]`, e JavaScript che converte i tipi da solo dove Python
> protesterebbe (`"v. " + 3`). Il resto (funzioni, cicli, liste, metodi delle stringhe) è
> quasi lo stesso, con nomi un po' diversi.

## 10. Verifica e diario

1. Perché `sigleDelLuogo` non può ricavare la sigla dall'id con un calcolo (`txt-2` → `Tb1`)?
2. Che cosa restituisce `"  #a  #b".split(" ")`, e perché il tuo `idDaWit` non restituisce
   pezzi vuoti?
3. In `tipoDiFase`, che cosa succederebbe se il controllo `startsWith("T")` venisse prima di
   `startsWith("Tb")`?
4. Perché lanciare un errore per un puntatore che non risolve, invece di restituire comunque
   qualcosa?

<details>
<summary>Risposte</summary>

1. Perché l'`xml:id` è posizionale e la sigla è genetica: in `AuIn2_2` `txt-2` è T1. La sigla
   va letta in `listWit`.
2. `["", "", "#a", "", "#b"]`: fra spazi consecutivi e prima di uno spazio iniziale ci sono
   pezzi di zero caratteri. `idDaWit` li salta con `if (pezzo !== "")`.
3. Ogni `Tb1`, `Tb2` (e anche `Tb0`) verrebbe classificato come «campagna distinta», perché
   comincia anche con `T` e vince la prima condizione vera.
4. Perché un valore sbagliato che prosegue in silenzio produce errori lontani e difficili da
   trovare (una variante attribuita a `undefined`); un errore con il nome dell'id dice subito
   dove guardare. È lo stesso principio delle guardie e dello Schematron.
</details>

Nel [DIARIO.md](../../DIARIO.md), alla voce «Settimana 1 · G5», scrivi la tua riga e, se ti va,
una riga di bilancio della settimana: che cosa ti sembra già naturale, che cosa vuoi
rivedere. La settimana prossima gli array diventano il centro del lavoro, insieme agli
**oggetti**: smetterai di tenere ids e sigle in due array paralleli e interrogherai il
catalogo degli autografi.
