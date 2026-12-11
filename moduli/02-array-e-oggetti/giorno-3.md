# Settimana 2 · Giorno 3 · Cercare e riassumere: `find`, `some`, `every`, `reduce`

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- trovare **una** voce in un elenco con `find`, e che cosa succede se non c'è;
- fare domande sì/no a un elenco con `some` («almeno una?») e `every` («tutte?»);
- combinare `filter` e `some` per cercare dentro le voci (le fasi di ogni componimento);
- riassumere un elenco in un solo valore con `reduce`: una somma, ma anche un oggetto di conteggi;
- quando un `for...of` resta la scelta più chiara.

Ieri `map` e `filter` ti davano sempre un **array**. Le funzioni di oggi rispondono ad
altre domande: «qual è la voce con questo id?» (una voce sola), «c'è almeno un
componimento con una fase T3?» (sì o no), «quanti versi ci sono in tutto?» (un numero).
Hanno lo stesso stile di ieri: tu scrivi la callback, il metodo fa il ciclo.

---

## 1. `find`: la prima voce che risponde

`array.find(callback)` scorre l'elenco e restituisce il **primo elemento** per cui la
callback risponde vero. Si ferma lì: gli elementi dopo non li guarda nemmeno.

```js prova
const catalogo = [
  { id: "AuIn1", titolo: "Un triste canto, un dolce e triste canto", versi: 18 },
  { id: "AuIn3", titolo: "A una ballerina di tango", versi: 20 },
  { id: "AuIn4", titolo: "Il ritorno", versi: 9 },
];
const voce = catalogo.find(v => v.id === "AuIn3");
console.log(voce);
console.log(voce.titolo);
console.log(catalogo.find(v => v.versi > 10).id);
```

```text
{ id: "AuIn3", titolo: "A una ballerina di tango", versi: 20 }
A una ballerina di tango
AuIn1
```

L'ultima riga mostra il «primo»: le voci con più di 10 versi sono due, AuIn1 e AuIn3, e
`find` restituisce la prima che incontra.

Confrontalo con `filter`: `filter` restituisce **sempre un array** (magari di un solo
elemento, magari vuoto), `find` restituisce **l'elemento stesso**. Quando cerchi per id,
sai che la risposta è al massimo una: `find` è lo strumento giusto, e ti risparmia lo
scomodo `filter(...)[0]`.

Hai già scritto questo ciclo ieri l'altro, in `siglaDi`: un `for...of` con un `if` e un
`return` dentro. `find` è lo stesso ciclo, già pronto:

```js prova
const fasi = [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "tb0" }, { id: "txt-3", sigla: "T1" }];
const fase = fasi.find(f => f.id === "txt-3");
console.log(fase.sigla);
```

```text
T1
```

### Quando non c'è

Se nessun elemento risponde, `find` restituisce `undefined`. E allora il passo successivo
della catena di punti cade:

```js prova errore
const fasi = [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "tb0" }];
const fase = fasi.find(f => f.id === "txt-9");
console.log(fase);
console.log(fase.sigla);
```

```text
undefined
✗ TypeError: Cannot read properties of undefined (reading 'sigla')
```

È il messaggio che hai imparato a leggere il giorno 1: a sinistra di `.sigla` c'è
`undefined`. Con un `find` succede tutte le volte che cerchi qualcosa che non c'è (un id
scritto male, una fase che un file non ha), quindi conviene decidere subito che cosa fare.
Gli strumenti sono quelli del giorno 1:

```js prova
const fasi = [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "tb0" }];
console.log(fasi.find(f => f.id === "txt-9")?.sigla);
console.log(fasi.find(f => f.id === "txt-9")?.sigla ?? null);
console.log(fasi.find(f => f.id === "txt-9") ?? null);
```

```text
undefined
null
null
```

Nei nostri esercizi, quando una cosa non c'è, la funzione restituisce `null`, mai
`undefined`. Perché? `undefined` è anche ciò che ottieni per sbaglio (una variabile non
assegnata, una chiave scritta male, una funzione senza `return`); `null` invece si
scrive solo apposta. Restituire `null` vuol dire «ho cercato, e non c'è»: chi legge il
risultato sa che è una risposta, non un incidente.

## 2. `some` e `every`: domande sì o no

A volte non ti serve l'elemento, ma solo sapere se c'è. Per questo ci sono due metodi
che restituiscono un **booleano**:

- `array.some(callback)`: `true` se **almeno un** elemento risponde vero;
- `array.every(callback)`: `true` se **tutti** gli elementi rispondono vero.

```js prova
const fasi = [
  { id: "txt-c", sigla: "Tc" },
  { id: "txt-1", sigla: "tb0" },
  { id: "txt-2", sigla: "tb1" },
  { id: "txt-3", sigla: "T1" },
];
console.log(fasi.some(f => f.sigla === "T1"));
console.log(fasi.some(f => f.sigla === "T2"));
console.log(fasi.every(f => f.id.startsWith("txt-")));
console.log(fasi.every(f => f.sigla.startsWith("T")));
```

```text
true
false
true
false
```

- C'è una fase T1? Sì. Una fase T2? No.
- Tutti gli id cominciano con `txt-`? Sì.
- Tutte le sigle cominciano con la `T` maiuscola? No: `tb0` e `tb1` sono minuscole.

Come `find`, anche `some` e `every` si fermano appena conoscono la risposta: `some` al
primo sì, `every` al primo no.

> **Il caso dell'elenco vuoto.** `[].some(...)` è `false` (non c'è nemmeno un elemento
> che risponda sì), ma `[].every(...)` è `true`: non c'è nessun elemento che risponda no.
> Sembra strano, ma è la logica di «tutti»: «tutte le fasi di questo file sono datate» è
> vero, banalmente, se le fasi sono zero. Tienilo presente quando un `every` ti dà `true`
> su dati che non ti aspettavi vuoti.

```js prova
console.log([].some(f => f.sigla === "T1"));
console.log([].every(f => f.sigla === "T1"));
```

```text
false
true
```

**Prova tu.** Nel riquadro delle quattro fasi, scrivi una domanda con `every` che risponda
`true`: per esempio «tutte le sigle sono lunghe al massimo tre caratteri?».

## 3. Cercare dentro le voci: `filter` con `some`

Ora mettiamo insieme due livelli. Il catalogo è un elenco di voci; ogni voce ha un elenco
di fasi. La domanda «quali componimenti hanno una fase T2?» chiede di **filtrare** le voci,
e per ogni voce chiedere se **qualcuna** delle sue fasi ha quella sigla. Due metodi, uno
dentro l'altro:

```js prova
const catalogo = [
  { id: "AuIn1", fasi: [{ id: "txt-c", sigla: "Tc" }, { id: "txt-4", sigla: "T2" }, { id: "txt-5", sigla: "T3" }] },
  { id: "AuIn3", fasi: [{ id: "txt-c", sigla: "Tc" }, { id: "txt-3", sigla: "T1" }] },
  { id: "AuIn2", fasi: [{ id: "txt-c", sigla: "Tc" }, { id: "txt-4", sigla: "T2" }] },
];
const conT2 = catalogo
  .filter(voce => voce.fasi.some(fase => fase.sigla === "T2"))
  .map(voce => voce.id);
console.log(conT2);
```

```text
["AuIn1", "AuIn2"]
```

Leggi la riga del `filter` dall'esterno verso l'interno: «tieni le voci per cui, fra le
fasi della voce, ce n'è almeno una con sigla T2». La callback di `filter` riceve una
voce; dentro, la callback di `some` riceve una fase. Dare ai parametri nomi diversi e
parlanti (`voce`, `fase`) è essenziale: con `v` e `f`, o peggio `x` e `x`, ti perdi
subito.

Ora un problema filologico vero. Nel catalogo la stessa fase si chiama `tb0` negli
specimen e `Tb0` nel file didattico, e per `===` sono due stringhe diverse. Se l'utente
della tua visualizzazione scrive «TB0» in una casella di ricerca, si aspetta di trovarle
tutte. La soluzione è confrontare le due stringhe dopo averle portate alla stessa forma,
per esempio tutte minuscole:

```js prova
const fasi = [{ id: "txt-1", sigla: "tb0" }, { id: "txt-1", sigla: "Tb0" }];
const cercata = "TB0".toLowerCase();
console.log(fasi.map(fase => fase.sigla === "TB0"));
console.log(fasi.map(fase => fase.sigla.toLowerCase() === cercata));
```

```text
[false, false]
[true, true]
```

Nota che `cercata` si calcola **una volta**, prima del ciclo: non serve rifare
`toLowerCase()` della stessa stringa a ogni giro. È lo schema del secondo esercizio.

## 4. `reduce`: da un elenco a un solo valore

`map` trasforma ogni elemento, `filter` ne sceglie alcuni. `reduce` fa la cosa più
generale di tutte: percorre l'elenco **accumulando** un risultato, un passo alla volta. Il
caso più semplice è una somma.

Pensa a come sommeresti a mano i versi del catalogo: parti da zero; prendi la prima voce
e aggiungi i suoi versi al totale; prendi la seconda e aggiungi i suoi; e così via. Hai
sempre in mano un **totale parziale** (si chiama **accumulatore**) e a ogni voce lo
aggiorni. Con un ciclo:

```js prova
const catalogo = [{ id: "AuIn1", versi: 18 }, { id: "AuIn3", versi: 20 }, { id: "AuIn4", versi: 9 }];
let totale = 0;
for (const voce of catalogo) {
  totale = totale + voce.versi;
}
console.log(totale);
```

```text
47
```

Con `reduce`:

```js prova
const catalogo = [{ id: "AuIn1", versi: 18 }, { id: "AuIn3", versi: 20 }, { id: "AuIn4", versi: 9 }];
const totale = catalogo.reduce((somma, voce) => somma + voce.versi, 0);
console.log(totale);
```

```text
47
```

`reduce` riceve **due** argomenti:

1. la callback, che a sua volta riceve due valori: l'accumulatore (`somma`, il totale
   parziale) e l'elemento corrente (`voce`); e **restituisce il nuovo accumulatore**;
2. il **valore iniziale** dell'accumulatore, qui `0`.

Ecco che cosa succede, giro per giro:

| Giro | `somma` all'inizio | `voce.versi` | La callback restituisce |
|---|---|---|---|
| 1 | 0 (il valore iniziale) | 18 | 18 |
| 2 | 18 | 20 | 38 |
| 3 | 38 | 9 | 47 |

Il valore restituito all'ultimo giro è il risultato di `reduce`: 47.

> **Non dimenticare il valore iniziale.** Il secondo argomento di `reduce` sembra
> facoltativo, e infatti lo è: senza, JavaScript usa come accumulatore iniziale il primo
> elemento dell'array. Ma qui il primo elemento è una **voce**, non un numero, e il
> risultato sarebbe senza senso. E con un array vuoto è un errore:

```js prova errore
const catalogo = [];
console.log(catalogo.reduce((somma, voce) => somma + voce.versi));
```

```text
✗ TypeError: Reduce of empty array with no initial value
```

«Reduce su un array vuoto senza valore iniziale»: non c'è nessun elemento da cui
partire. Con `, 0` alla fine, un catalogo vuoto dà tranquillamente 0. Regola: **scrivi
sempre il valore iniziale**.

### Accumulare un oggetto

L'accumulatore non deve per forza essere un numero. Può essere un oggetto, che a ogni giro
si arricchisce. È il modo di **contare per categoria**: per esempio sommare gli interventi
di ogni mano su tutto il corpus.

```js prova
const catalogo = [
  { id: "AuIn2", mani: { pen2: 3, pen1: 6 } },
  { id: "AuIn3", mani: { pen1: 10, pen2: 1 } },
  { id: "AuIn5", mani: {} },
];
const perMano = catalogo.reduce((totali, voce) => {
  for (const [mano, numero] of Object.entries(voce.mani)) {
    totali[mano] = (totali[mano] ?? 0) + numero;
  }
  return totali;
}, {});
console.log(perMano);
```

```text
{ pen2: 4, pen1: 16 }
```

Riga per riga:

- il valore iniziale è `{}`, un oggetto vuoto: all'inizio non abbiamo contato niente;
- per ogni voce, percorriamo le sue mani con `Object.entries` (giorno 1);
- `totali[mano]` usa le quadre perché il nome della mano è in una variabile;
- `(totali[mano] ?? 0) + numero`: la prima volta che incontriamo una mano, `totali[mano]`
  è `undefined`, e `?? 0` lo fa valere zero; le volte successive c'è già un numero;
- `return totali;` è obbligatorio: la callback ha le graffe, e l'accumulatore va
  restituito a ogni giro. Se lo dimentichi, al giro dopo `totali` vale `undefined` e
  arriva un `TypeError`.

AuIn5 ha `mani` vuoto: `Object.entries({})` è un array vuoto, il ciclo interno non fa
giri, e la voce non aggiunge niente. Nessun caso speciale da scrivere.

### `reduce` o `for...of`?

L'esempio qui sopra funziona, ma è meno leggibile della stessa cosa scritta con un ciclo:

```js
const perMano = {};
for (const voce of catalogo) {
  for (const [mano, numero] of Object.entries(voce.mani)) {
    perMano[mano] = (perMano[mano] ?? 0) + numero;
  }
}
```

Non c'è una regola fissa, ma un criterio utile: usa `reduce` quando la callback è breve
(una somma, un massimo); quando la callback diventa un blocco con cicli e `if` dentro, un
`for...of` dice le stesse cose in modo più diretto. Nel codice scritto dall'AI troverai
spesso `reduce` molto lunghi: non sono sbagliati, ma vale la pena chiedersi se un ciclo
non sarebbe più chiaro. Negli esercizi puoi scegliere tu.

> **Se vieni da Python.** `some` ed `every` sono `any(...)` e `all(...)`
> ([settimana 2, giorno 5](https://luciano-longo77.github.io/corso-python-filologia/#01-fondamenti/giorno-5)), con lo stesso
> comportamento sull'elenco vuoto: `all([])` è `True`. La somma di `reduce` è `sum(v["versi"]
> for v in catalogo)`. Il conteggio per mano è quello che in Python faresti con un
> dizionario e `d.get(mano, 0) + numero`, o con `Counter`. Python ha anche un `reduce`
> (in `functools`), ma lo si usa raramente; `find` non ha un equivalente diretto: si
> scrive `next((v for v in catalogo if v["id"] == "AuIn3"), None)`.

## 5. Quale metodo per quale domanda

Ricapitolando la famiglia completa, che userai per tutto il corso:

| Domanda | Metodo | Restituisce |
|---|---|---|
| «per ogni voce, dammi...» | `map` | un array della stessa lunghezza |
| «solo le voci che...» | `filter` | un array, forse più corto, forse vuoto |
| «la voce che...» | `find` | un elemento, o `undefined` |
| «ce n'è almeno una che...?» | `some` | `true` o `false` |
| «sono tutte...?» | `every` | `true` o `false` |
| «quanto fa in tutto...?» | `reduce` | un valore qualsiasi (numero, oggetto...) |
| «questo valore c'è?» (settimana 1) | `includes` | `true` o `false` |

Quando ti trovi davanti a un problema, la prima mossa è chiederti che **forma** ha la
risposta: un elenco? un elemento? un sì o no? un totale? La forma della risposta ti dice
quale metodo usare.

## 6. Nel tuo codice

Torniamo a
[tools/4-vocabolario-skos.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/4-vocabolario-skos.html#L56)
(castello-anima-TEI-IA). Ieri abbiamo saltato la riga 56; adesso puoi leggerla:

```js
    const match=c=>!q||[c.pref,c.notation,c.definition,c.id].some(v=>(v||"").toLowerCase().includes(q));
```

- `match` è una funzione che riceve un concetto `c` e risponde sì o no.
- `!q ||`: se la casella di ricerca è vuota (`q` è la stringa vuota, quindi «falsy»),
  `!q` è vero e la risposta è subito sì: senza ricerca, tutti i concetti corrispondono.
- Altrimenti si costruisce sul momento un array di quattro campi del concetto
  (l'etichetta, la notazione, la definizione, l'id) e si chiede con `some` se **almeno
  uno** contiene il testo cercato.
- `(v||"")`: se un campo manca, si usa la stringa vuota, così `toLowerCase()` non lancia
  un `TypeError` su `undefined`. Qui `||` va bene: il valore è una stringa, e `""` vuota
  resta vuota.
- `.toLowerCase().includes(q)`: il confronto senza maiuscole del paragrafo 3. `q` era già
  stato portato in minuscolo all'inizio della funzione (riga 51): calcolato una volta,
  come `cercata` nel nostro esempio.

È un buon pezzo di codice: compatto, e con i casi limite (campo mancante, ricerca vuota)
gestiti. Poco sotto però, alla
[riga 73](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/4-vocabolario-skos.html#L72-L73),
c'è una riga che non fa niente:

```js
    // concetti che matchano ma la cui radice no
    cons.filter(c=>c.broader&&match(c)&&!match(cons.find(x=>x.id===c.broader)||{})).forEach(()=>{});
```

Il `filter` trova i concetti che corrispondono alla ricerca ma il cui genitore (cercato con
`find` per id, con `||{}` come riserva se il genitore non c'è) non corrisponde. Fin qui
bene. Ma poi `.forEach(()=>{})` chiama, per ognuno, una funzione **vuota**: il risultato
viene calcolato e buttato via. È con ogni probabilità un resto di una versione precedente,
o un'idea lasciata a metà (il commento dice che cosa si voleva fare, non che cosa si fa).
Non fa danni, ma chi legge si chiede a che cosa serva. In una revisione, una riga così va
tolta, oppure completata.

Lo stesso schema «cerca per id, e gestisci il caso in cui non c'è» lo trovi fatto bene in
[vocab/index.html](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/vocab/index.html#L46-L48)
del repository `castello-dell-anima-edizione`, righe 46 e 48:

```js
  const c=D.concepts.find(x=>x.id===id);
  ...
  if(!c){out.innerHTML=`<p class="err">Concetto «${esc(id)}» non trovato.</p>...`;return}
```

`find` restituisce il concetto o `undefined`; se è `undefined` (`!c` è vero), la pagina
mostra un messaggio e la funzione esce subito con `return`, prima che una riga successiva
provi a leggere `c.pref` su `undefined`. Nota anche `esc(id)`: l'id viene dall'indirizzo
della pagina, cioè da chiunque, e prima di metterlo in `innerHTML` passa per una funzione
che neutralizza i caratteri `<`, `>` e `&`. Ne riparleremo la settimana prossima.

## 7. Gli esercizi di oggi

Sezione `G3` di `esercizi.js`.

### Esercizio 1 · `trova`

La voce con l'id indicato, oppure `null` se non c'è (non `undefined`). Una riga con
`find` e `??`.

<details>
<summary>Suggerimento</summary>

```js
  return catalogo.find(voce => ___) ?? null;
```
</details>

### Esercizio 2 · `conSigla`

Gli id delle voci che hanno almeno una fase con la sigla indicata, **senza badare a
maiuscole e minuscole**: `conSigla(catalogo, "TB0")` deve trovare sia i `tb0` degli
specimen sia il `Tb0` del file didattico. È il paragrafo 3: `filter` con un `some` dentro,
poi `map`.

<details>
<summary>Suggerimento 1</summary>

```js
  const cercata = sigla.toLowerCase();
  return catalogo
    .filter(voce => voce.fasi.some(fase => ___))
    .map(voce => voce.id);
```
</details>

<details>
<summary>Suggerimento 2</summary>

La condizione del `some` è `fase.sigla.toLowerCase() === cercata`.
</details>

### Esercizio 3 · `totaleVersi`

Il totale dei versi di tutte le voci, con `reduce`. Con un catalogo vuoto deve dare 0:
i test lo controllano.

<details>
<summary>Suggerimento</summary>

È l'esempio del paragrafo 4, parola per parola. Non dimenticare il valore iniziale.

```js
  return catalogo.reduce((somma, voce) => ___, ___);
```
</details>

### Esercizio 4 · `interventiPerMano`

Un oggetto con il totale degli interventi di ogni mano su tutto il catalogo: con il
catalogo del corso, `{ pen1: 37, pen2: 18 }`. Le voci senza mani (AuIn5) non aggiungono
niente; un catalogo vuoto dà `{}`. Puoi usare `reduce` o un `for...of`: lo schema è nel
paragrafo 4, «Accumulare un oggetto».

Un test controlla che tu **non modifichi le voci** ricevute: il totale va in un oggetto
nuovo, creato dentro la funzione, non nell'oggetto `mani` della prima voce.

<details>
<summary>Suggerimento 1</summary>

Con il ciclo:

```js
  const totali = {};
  for (const voce of catalogo) {
    for (const [mano, numero] of Object.entries(voce.mani ?? {})) {
      ___
    }
  }
  return totali;
```

`voce.mani ?? {}` protegge anche dal caso in cui una voce non abbia proprio la chiave
`mani`.
</details>

<details>
<summary>Suggerimento 2</summary>

La riga mancante è `totali[mano] = (totali[mano] ?? 0) + numero;`.
</details>

### Verificare

Pagina di [verifica](../../verifica.html), **Settimana 2 · Array e oggetti**, **giorno 3**.
Se `trova` fallisce solo sul caso «id che non esiste» con «atteso `null`, ottenuto
`undefined`», manca il `?? null`.

## 8. Verifica e diario

1. Che differenza c'è fra `catalogo.find(v => v.versi > 10)` e
   `catalogo.filter(v => v.versi > 10)`?
2. Che cosa restituisce `[].every(v => v.didattico)`? E `[].some(v => v.didattico)`?
3. Nella somma con `reduce`, a che cosa serve lo `0` alla fine?
4. Che forma ha la risposta alla domanda «c'è almeno un componimento senza mani
   dichiarate?», e quale metodo useresti?

<details>
<summary>Risposte</summary>

1. `find` restituisce la prima voce con più di 10 versi (o `undefined`); `filter`
   restituisce l'array di tutte le voci con più di 10 versi (forse vuoto).
2. `true` e `false`: in un elenco vuoto nessun elemento contraddice «tutti», e nessun
   elemento soddisfa «almeno uno».
3. È il valore iniziale dell'accumulatore: la somma parte da zero. Senza, il primo
   accumulatore sarebbe la prima voce (un oggetto), e su un array vuoto `reduce` lancia
   un `TypeError`.
4. Un sì o un no: `some`. Per esempio
   `catalogo.some(voce => Object.keys(voce.mani).length === 0)`.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 2 · G3».
