# Settimana 2 · Giorno 4 · Ordinare, e due strutture nuove: `Set` e `Map`

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- perché `sort()` senza argomenti mette `100` prima di `9`, e come si scrive una **funzione di confronto**;
- ordinare stringhe in ordine alfabetico italiano con `localeCompare`;
- ordinare per più criteri (prima per versi, a parità per sigla);
- perché `sort` modifica l'array originale, e come evitarlo con `toSorted`;
- togliere i doppioni con un `Set`, e raggruppare le voci con una `Map`.

Ordinare sembra la cosa più semplice del mondo, e in JavaScript nasconde due trappole: un
ordinamento predefinito che non è quello che pensi, e un metodo che cambia i dati che
gli dai. Le vediamo una alla volta. Nella seconda parte conosci due strutture che
completano gli array e gli oggetti: il `Set`, un insieme senza ripetizioni, e la `Map`,
un dizionario più rigoroso dell'oggetto.

---

## 1. La prima trappola: l'ordine predefinito

Gli array hanno un metodo `sort()`. Proviamolo su delle sigle e su dei numeri di versi:

```js prova
const sigle = ["tb1", "T1", "Tc", "tb0", "T2"];
sigle.sort();
console.log(sigle);

const versi = [18, 9, 48, 20, 100];
versi.sort();
console.log(versi);
```

```text
["T1", "T2", "Tc", "tb0", "tb1"]
[100, 18, 20, 48, 9]
```

Le sigle sembrano quasi giuste, i numeri sono chiaramente sbagliati: 100 prima di 18, 9
in fondo. Il motivo è uno solo: senza istruzioni, `sort` **trasforma tutto in stringhe**
e le confronta carattere per carattere, secondo il **codice numerico** di ogni carattere
(il suo numero nella tabella Unicode). Come stringhe, `"100"` viene prima di `"18"`
perché al secondo carattere `"0"` viene prima di `"8"`; e `"9"` viene dopo tutti perché
comincia con `9`.

Lo stesso criterio spiega le sigle: nella tabella dei caratteri **tutte le maiuscole
vengono prima di tutte le minuscole**, quindi `"Tc"` precede `"tb0"`. E le lettere
accentate vengono dopo la `z`:

```js prova
console.log(["zolla", "èra", "Ottobre", "albero"].sort());
```

```text
["Ottobre", "albero", "zolla", "èra"]
```

Per un indice di titoli è inaccettabile. Morale: **non usare mai `sort()` senza
argomenti**, salvo per un array di stringhe tutte minuscole e senza accenti. In tutti gli
altri casi devi dire tu a `sort` come confrontare.

## 2. La funzione di confronto

A `sort` si passa una callback che riceve **due elementi**, `a` e `b`, e risponde alla
domanda «chi viene prima?» con un **numero**:

- un numero **negativo** se `a` deve venire prima di `b`;
- un numero **positivo** se `b` deve venire prima di `a`;
- **zero** se per l'ordinamento sono equivalenti.

`sort` chiama la callback tante volte, su coppie diverse, finché l'array è in ordine. Tu
non devi sapere quali coppie confronta né in che ordine: devi solo rispondere bene per
ogni coppia.

Per i numeri c'è un trucco elegante: la sottrazione `a - b` è negativa quando `a` è più
piccolo, positiva quando è più grande, zero quando sono uguali. Esattamente la risposta
richiesta per l'ordine crescente.

```js prova
const versi = [18, 9, 48, 20, 100];
console.log(versi.sort((a, b) => a - b));
console.log(versi.sort((a, b) => b - a));
```

```text
[9, 18, 20, 48, 100]
[100, 48, 20, 18, 9]
```

`a - b` dà l'ordine crescente, `b - a` quello decrescente: invertire i due termini
inverte l'ordine.

Con gli oggetti si confronta un loro campo:

```js prova
const catalogo = [
  { id: "AuIn1", versi: 18 },
  { id: "AuIn2_2", versi: 48 },
  { id: "AuIn4", versi: 9 },
  { id: "AuIn3", versi: 20 },
];
catalogo.sort((a, b) => a.versi - b.versi);
console.log(catalogo.map(voce => `${voce.id} ${voce.versi}`));
```

```text
["AuIn4 9", "AuIn1 18", "AuIn3 20", "AuIn2_2 48"]
```

## 3. Le stringhe: `localeCompare`

Per le stringhe la sottrazione non funziona (`"Amore" - "Novembre"` è `NaN`). Serve
`a.localeCompare(b, "it")`, che restituisce proprio un numero negativo, zero o positivo
secondo l'**ordine alfabetico di una lingua**, qui l'italiano (`"it"`). Le regole sono
quelle di un dizionario, non della tabella dei caratteri: le maiuscole e le minuscole
stanno insieme, le lettere accentate accanto a quelle senza accento.

```js prova
console.log("Amore".localeCompare("Novembre", "it"));
console.log("Novembre".localeCompare("Amore", "it"));
console.log("Amore".localeCompare("Amore", "it"));

const parole = ["zolla", "èra", "Ottobre", "albero"];
console.log(parole.sort((a, b) => a.localeCompare(b, "it")));
```

```text
-1
1
0
["albero", "èra", "Ottobre", "zolla"]
```

Ora l'ordine è quello che ti aspetti: `èra` sta con le `e`, `Ottobre` con le `o`.

Applicato ai titoli del catalogo:

```js prova
const titoli = ["Un triste canto, un dolce e triste canto", "Amore", "Il ritorno",
                "A una nuvola", "A una ballerina di tango", "Novembre"];
console.log(titoli.sort((a, b) => a.localeCompare(b, "it")));
```

```text
[
  "A una ballerina di tango",
  "A una nuvola",
  "Amore",
  "Il ritorno",
  "Novembre",
  "Un triste canto, un dolce e triste canto"
]
```

(Il risultato è lungo, e la stampa va a capo: un elemento per riga.) Nota che «A una
nuvola» viene prima di «Amore»: lo spazio, nell'ordinamento italiano, conta e viene prima
delle lettere. È lo stesso criterio di molti cataloghi di biblioteca («parola per
parola»).

E le sigle delle fasi? Con `localeCompare` `tb0` e `Tb0` finiscono vicine, la minuscola
prima della maiuscola:

```js prova
const sigle = ["tb1", "T1", "Tc", "Tb0", "tb0", "T2"];
console.log(sigle.sort((a, b) => a.localeCompare(b, "it")));
```

```text
["T1", "T2", "tb0", "Tb0", "tb1", "Tc"]
```

> **Attenzione all'ordine «vero» delle fasi.** Ordinare le sigle alfabeticamente **non**
> dà l'ordine cronologico delle fasi: Tc (l'edizione critica) viene alla fine
> dell'alfabeto, e T10 verrebbe prima di T2. L'ordine delle fasi lo dice il file TEI
> (l'ordine dei `<witness>` nella `<listWit>`, e `@varSeq` dove c'è), e nel catalogo è
> l'ordine dell'array `fasi`. Ordinare serve per gli indici e le tabelle; per le fasi,
> si conserva l'ordine che i dati già hanno. Ci torneremo nella settimana 6.

## 4. Più criteri

Spesso un criterio non basta: «dalla più lunga alla più breve; a parità di versi, per
sigla». AuIn1 e AuIn2 hanno entrambi 18 versi: quale va prima?

Il trucco è l'operatore `||` della settimana 1, usato in un modo che forse non hai
ancora visto. `a || b` non dà soltanto `true` o `false`: dà **`a` stesso**, se `a` è un
valore «truthy», altrimenti dà `b`. E il numero `0` è «falsy». Allora
`primo || secondo` vale il risultato del primo criterio se è diverso da zero, e il
risultato del secondo criterio solo se il primo è zero, cioè a parità.

```js prova
const catalogo = [
  { id: "AuIn2", versi: 18 },
  { id: "AuIn4", versi: 9 },
  { id: "AuIn1", versi: 18 },
  { id: "AuIn3", versi: 20 },
];
catalogo.sort((a, b) => b.versi - a.versi || a.id.localeCompare(b.id, "it"));
console.log(catalogo.map(voce => `${voce.id} ${voce.versi}`));
```

```text
["AuIn3 20", "AuIn1 18", "AuIn2 18", "AuIn4 9"]
```

Si legge: «confronta i versi, in ordine decrescente; se sono uguali, confronta gli id in
ordine alfabetico». Puoi aggiungere quanti criteri vuoi, sempre con `||`.

> **E senza un secondo criterio?** Da qualche anno `sort` in JavaScript è **stabile**:
> gli elementi equivalenti restano nell'ordine in cui erano. Senza il secondo criterio,
> AuIn2 resterebbe prima di AuIn1, perché così era nell'array. Non è un errore, ma
> l'ordine finale dipenderebbe dall'ordine di partenza: se vuoi un risultato sempre
> uguale, scrivi il criterio di parità.

## 5. La seconda trappola: `sort` cambia l'originale

Negli esempi sopra hai visto una cosa che forse ti è sfuggita: `catalogo.sort(...)` non
produce un array nuovo, **riordina quello che c'è**. Dopo la chiamata, l'array originale è
in un altro ordine. (E restituisce lo stesso array, non una copia: per questo
`console.log(versi.sort(...))` funzionava.)

Ricordi il giorno 2, «due nomi, una scheda»? Se una funzione riceve il catalogo e lo
ordina con `sort`, riordina il catalogo di chi l'ha chiamata:

```js prova
function idPerVersi(catalogo) {
  return catalogo.sort((a, b) => a.versi - b.versi).map(voce => voce.id);
}
const catalogo = [{ id: "AuIn1", versi: 18 }, { id: "AuIn4", versi: 9 }, { id: "AuIn3", versi: 20 }];
console.log(idPerVersi(catalogo));
console.log(catalogo.map(voce => voce.id));
```

```text
["AuIn4", "AuIn1", "AuIn3"]
["AuIn4", "AuIn1", "AuIn3"]
```

La funzione doveva solo *dire* un ordine, e invece ha rimescolato i dati. In una pagina
vuol dire, per esempio, che dopo aver disegnato un grafico ordinato per versi, la tabella
accanto, che usa lo stesso catalogo, si ritrova riordinata anche lei.

Le soluzioni sono due, e fanno la stessa cosa:

```js prova
const catalogo = [{ id: "AuIn1", versi: 18 }, { id: "AuIn4", versi: 9 }, { id: "AuIn3", versi: 20 }];

const ordinato = catalogo.toSorted((a, b) => a.versi - b.versi);
const ordinato2 = [...catalogo].sort((a, b) => a.versi - b.versi);

console.log(ordinato.map(voce => voce.id));
console.log(ordinato2.map(voce => voce.id));
console.log(catalogo.map(voce => voce.id));
```

```text
["AuIn4", "AuIn1", "AuIn3"]
["AuIn4", "AuIn1", "AuIn3"]
["AuIn1", "AuIn4", "AuIn3"]
```

- `toSorted(callback)` è il gemello di `sort` che **restituisce un array nuovo** e lascia
  stare l'originale. È recente (dal 2023): Edge lo conosce, ma nel codice più vecchio non
  lo troverai.
- `[...catalogo].sort(...)` fa una copia con lo spread del giorno 2 e ordina la copia. È
  il modo classico, e funziona dappertutto.

Nel corso usiamo `toSorted`. La regola resta quella del giorno 2: **una funzione che
riceve dei dati non li modifica**. I test degli esercizi di oggi lo controllano.

> **Se vieni da Python.** È la stessa differenza che c'è in Python fra `lista.sort()`, che
> ordina sul posto, e `sorted(lista)`, che restituisce una lista nuova
> ([settimana 2, giorno 3](https://luciano-longo77.github.io/corso-python-filologia/#01-fondamenti/giorno-3)). `toSorted` è
> `sorted`. La differenza vera è nella callback: Python usa una funzione **chiave**
> (`key=lambda v: v["versi"]`, «ordina secondo questo valore»), JavaScript una funzione di
> **confronto** fra due elementi. Per l'ordine alfabetico italiano, in Python serve il
> modulo `locale` o la libreria PyICU; in JavaScript basta `localeCompare`.

## 6. Il `Set`: un insieme senza doppioni

Un **`Set`** (insieme) è una collezione di valori **senza ripetizioni**: se aggiungi un
valore che c'è già, non succede niente. Serve a due cose: togliere i doppioni e chiedere
velocemente «questo valore c'è?».

```js prova
const viste = new Set();
viste.add("Tc");
viste.add("tb0");
viste.add("Tc");
viste.add("Tb0");
console.log(viste);
console.log(viste.size);
console.log(viste.has("tb0"), viste.has("T5"));
```

```text
Set(3) { "Tc", "tb0", "Tb0" }
3
true false
```

- `new Set()` crea un insieme vuoto. La parola `new` serve a creare un oggetto di un certo
  tipo: per ora prendila come parte del nome.
- `add(valore)` aggiunge; il secondo `"Tc"` non viene aggiunto, perché c'è già.
- `size` è il numero di elementi (non `length`, come per gli array).
- `has(valore)` risponde se il valore c'è.
- `"tb0"` e `"Tb0"` sono due valori diversi: il `Set` confronta come `===`.

Un `Set` conserva l'**ordine di inserimento**: i valori escono nell'ordine in cui sono
entrati la prima volta. Si può creare direttamente da un array, e ritrasformare in array
con lo spread:

```js prova
const sigle = ["Tc", "tb0", "tb1", "T1", "Tc", "tb0", "T1", "T2"];
const distinte = new Set(sigle);
console.log(distinte.size);
console.log([...distinte]);
```

```text
5
["Tc", "tb0", "tb1", "T1", "T2"]
```

`[...new Set(array)]` è la ricetta standard per «lo stesso array, senza doppioni, nello
stesso ordine». Perché trasformare di nuovo in array? Perché il `Set` non ha `map`,
`filter`, `join` né gli indici `[0]`: per lavorarci come un elenco, lo si riporta ad array.

Un `Set` si percorre con `for...of`, come un array.

> **Un `Set` di oggetti.** Il `Set` confronta con `===`, e due oggetti con lo stesso
> contenuto sono diversi per `===` (giorno 2). Quindi `new Set([{ id: "AuIn1" }, { id:
> "AuIn1" }])` contiene **due** elementi. Per togliere i doppioni da un elenco di oggetti,
> metti nel `Set` un loro campo identificativo (l'id), non gli oggetti.

## 7. La `Map`: un dizionario vero

Una **`Map`** è una collezione di coppie chiave → valore, come un oggetto. Perché ne serve
un'altra? Perché l'oggetto è nato per descrivere **una cosa** con dei campi fissi (una
voce: `id`, `titolo`, `versi`), mentre a volte ti serve un **dizionario** in cui le chiavi
sono dati: collocazioni, sigle, nomi di mani, che non conosci in anticipo. Per questo uso
la `Map` è più adatta:

- ha metodi chiari: `set(chiave, valore)`, `get(chiave)`, `has(chiave)`, `delete(chiave)`
  e la proprietà `size`;
- le chiavi possono essere di qualsiasi tipo (anche numeri, che restano numeri, o
  oggetti);
- l'ordine delle chiavi è sempre quello di inserimento, senza l'eccezione delle chiavi
  numeriche che hai visto il giorno 1;
- non c'è rischio di confondere una chiave dei dati con una proprietà dell'oggetto.

```js prova
const luoghi = new Map();
luoghi.set("AuIn2", 6);
luoghi.set("AuIn2_2", 23);
luoghi.set("AuIn4", 7);
console.log(luoghi);
console.log(luoghi.get("AuIn2_2"));
console.log(luoghi.get("AuIn9"));
console.log(luoghi.has("AuIn4"), luoghi.size);
for (const [id, numero] of luoghi) {
  console.log(`${id}: ${numero} luoghi`);
}
```

```text
Map(3) { "AuIn2" => 6, "AuIn2_2" => 23, "AuIn4" => 7 }
23
undefined
true 3
AuIn2: 6 luoghi
AuIn2_2: 23 luoghi
AuIn4: 7 luoghi
```

La stampa usa la freccia `=>` per mostrare le coppie. `get` di una chiave che non c'è dà
`undefined`, come un oggetto. E un `for...of` su una `Map` dà direttamente le coppie
`[chiave, valore]`, senza bisogno di `Object.entries`.

### Raggruppare

L'uso più frequente di una `Map` è il **raggruppamento**: dividere le voci di un elenco
secondo un loro campo. Per esempio: quali componimenti stanno nello stesso manoscritto?
Nel catalogo, AuIn2 e AuIn2_2 hanno la stessa collocazione, perché sono due carte dello
stesso autografo.

```js prova
const catalogo = [
  { id: "AuIn1", collocazione: "Busta II, fascicolo 4,1" },
  { id: "AuIn2", collocazione: "Busta II, fascicolo 4,2" },
  { id: "AuIn2_2", collocazione: "Busta II, fascicolo 4,2" },
  { id: "AuIn3", collocazione: "Busta II, fascicolo 4,3" },
];
const gruppi = new Map();
for (const { id, collocazione } of catalogo) {
  if (!gruppi.has(collocazione)) {
    gruppi.set(collocazione, []);
  }
  gruppi.get(collocazione).push(id);
}
console.log(gruppi.get("Busta II, fascicolo 4,2"));
console.log(gruppi.size);
```

```text
["AuIn2", "AuIn2_2"]
3
```

Lo schema ha tre passi, sempre gli stessi:

1. per ogni voce, prendi la chiave del gruppo (qui la collocazione; nota la
   destrutturazione direttamente nel `for...of`);
2. se il gruppo non esiste ancora, crealo con un array vuoto;
3. aggiungi la voce (o il suo id) all'array del gruppo. `gruppi.get(collocazione)` dà
   l'array, e `push` lo modifica sul posto: non serve rimetterlo nella `Map` con `set`,
   perché la `Map` contiene già **quello stesso** array (giorno 2, «due nomi, una
   scheda»: qui ci fa comodo).

Quattro voci, tre collocazioni diverse: tre gruppi. È lo schema dell'ultimo esercizio, e
lo userai di nuovo nella settimana 7 per disegnare i grafici per manoscritto.

**Prova tu.** Nel riquadro, alla fine, stampa `[...gruppi.keys()]`: l'elenco delle
collocazioni, nell'ordine in cui sono apparse. `keys()`, `values()` ed `entries()` di una
`Map` funzionano come quelli dell'oggetto, ma vanno trasformati in array con lo spread per
stamparli come elenchi.

> **Oggetto o `Map`?** Una regola pratica: se le chiavi le scrivi tu nel codice (`id`,
> `titolo`), usa un oggetto; se le chiavi vengono dai dati e non le conosci in anticipo
> (le collocazioni, le sigle, i valori di `@hand`), una `Map` è più sicura. Gli oggetti
> come `mani: { pen1: 7 }` nel catalogo funzionano lo stesso, e li troverai ovunque; ma
> per i raggruppamenti che costruisci tu, preferisci la `Map`.

## 8. Nel tuo codice

Due ordinamenti dai tuoi repository, uno fatto bene e uno con un difetto.

Nel rapporto HTML che genera `manink`,
[src/manink/modelli/rapporto.html](https://github.com/luciano-longo77/manink-manoscritti/blob/main/src/manink/modelli/rapporto.html#L199)
(manink-manoscritti), riga 199:

```js
    [...I].sort((a, b) => a.inchiostro.localeCompare(b.inchiostro) || a.carta.localeCompare(b.carta)).forEach(x => {
```

Ci sono tutte le cose di oggi:

- `[...I]`: una copia dell'array `I` (gli inchiostri per carta), prima di ordinarla. Così
  l'array originale non viene rimescolato.
- `localeCompare` per confrontare le stringhe, non `<` e `>`.
- `|| a.carta.localeCompare(b.carta)`: secondo criterio, a parità di inchiostro, per
  carta.
- Poi `.forEach(x => {` percorre l'array ordinato per costruire le righe di una tabella.

Manca solo l'indicazione della lingua, `"it"`: senza, `localeCompare` usa la lingua del
browser, che per chi lo usa in Italia è comunque l'italiano. Per nomi di inchiostri e di
carte non cambia niente; per un indice di titoli conviene scriverla.

Nella pagina
[tools/3-visualizzatore-indice.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L210-L212)
(castello-anima-TEI-IA), righe 210–212, la tabella dei segmenti si può ordinare
cliccando sulle colonne:

```js
  let view=rows.slice();
  if(filterClass) view=view.filter(r=>r.declClass===filterClass);
  view.sort((a,b)=>{let x=a[sortKey],y=b[sortKey]; if(x==null)x=""; if(y==null)y=""; return (x>y?1:x<y?-1:0)*sortDir;});
```

- Riga 210: `rows.slice()` è un altro modo di copiare un array (`slice` senza argomenti
  prende tutti gli elementi): come `[...rows]`. La copia è giusta, perché poi `sort`
  lavora sul posto.
- Riga 211: un `filter` facoltativo, per classe d'impatto.
- Riga 212: la funzione di confronto. `sortKey` è il nome della colonna scelta (per
  questo `a[sortKey]`, con le quadre: la chiave è in una variabile). I valori mancanti
  (`x==null` è vero sia per `null` sia per `undefined`) diventano stringa vuota. Poi
  `x>y?1:x<y?-1:0` è un modo compatto di scrivere «1 se `x` è maggiore, −1 se minore, 0 se
  uguali», con l'operatore `? :` (si legge «se... allora... altrimenti»: `condizione ?
  valore_se_vera : valore_se_falsa`). Moltiplicare per `sortDir` (1 o −1) inverte
  l'ordine quando l'utente clicca di nuovo sulla colonna.

Funziona bene per i numeri. Per le stringhe però `>` e `<` confrontano i codici dei
caratteri, come il `sort()` senza argomenti del paragrafo 1: un testo che comincia con la
maiuscola finisce prima di tutti quelli in minuscolo, e una parola che comincia con una
vocale accentata finisce in fondo. Per la colonna del testo dei segmenti sarebbe meglio
`localeCompare` quando i due valori sono stringhe. Non è un errore grave, ma è il tipo di
difetto che si vede solo con certi dati, e che l'AI introduce spesso.

Un `Set` lo trovi nello stesso repository, in
[tools/1-assistente-ana.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/1-assistente-ana.html#L500),
riga 500, per trovare i token di `@ana` ripetuti:

```js
      const dup = (() => {const s = new Set(), d = new Set(); bare.forEach(t => {if (s.has(t)) d.add(t); s.add(t);}); return [...d];})();
```

È lo schema «visti»: un insieme `s` dei token già visti e un insieme `d` dei doppioni. Per
ogni token: se è già fra i visti, è un doppione; in ogni caso lo si segna come visto. Alla
fine `[...d]` trasforma i doppioni in array. La forma esterna, `(() => { ... })()`, è una
funzione freccia **definita e chiamata subito** (le ultime parentesi la eseguono): serve
solo a tenere `s` e `d` chiuse lì dentro. Scritto su più righe, con un `for...of`, sarebbe
molto più leggibile:

```js
const visti = new Set();
const doppioni = new Set();
for (const token of bare) {
  if (visti.has(token)) doppioni.add(token);
  visti.add(token);
}
const dup = [...doppioni];
```

## 9. Gli esercizi di oggi

Sezione `G4` di `esercizi.js`. Per tutti: il catalogo ricevuto **non deve cambiare
ordine**. I test lo controllano.

### Esercizio 1 · `perVersi`

Gli id delle voci, dalla più lunga alla più breve; a parità di versi, in ordine alfabetico
di id. Con il catalogo del corso:
`["AuIn2_2", "AuIn5", "AuIn3", "AuIn1", "AuIn2", "Esempio1", "AuIn4"]`.

<details>
<summary>Suggerimento 1</summary>

```js
  return catalogo
    .toSorted((a, b) => ___ || ___)
    .map(voce => voce.id);
```
</details>

<details>
<summary>Suggerimento 2</summary>

Primo criterio, decrescente: `b.versi - a.versi`. Secondo criterio:
`a.id.localeCompare(b.id, "it")`.
</details>

### Esercizio 2 · `perTitolo`

I titoli in ordine alfabetico italiano. Puoi partire dalla tua `titoli` del giorno 2, che
restituisce già un array nuovo.

<details>
<summary>Suggerimento</summary>

```js
  return titoli(catalogo).toSorted((a, b) => ___);
```

Qui gli elementi sono stringhe, non voci: la callback confronta `a` e `b` direttamente.
</details>

### Esercizio 3 · `sigleDistinte`

Tutte le sigle di fase usate nel catalogo, senza ripetizioni, nell'ordine in cui
compaiono la prima volta, **come array**. Le maiuscole contano: `tb0` e `Tb0` sono due
sigle diverse (e infatti vedrai comparire tutte e due: è un'informazione utile, perché
segnala un'incoerenza fra i file).

<details>
<summary>Suggerimento 1</summary>

Due cicli, uno dentro l'altro: per ogni voce, per ogni fase della voce, aggiungi la sigla
a un `Set`. Alla fine, trasforma il `Set` in array.

```js
  const viste = new Set();
  for (const voce of catalogo) {
    for (const fase of ___) {
      ___
    }
  }
  return ___;
```
</details>

<details>
<summary>Suggerimento 2</summary>

Il ciclo interno è su `voce.fasi`, il corpo è `viste.add(fase.sigla);`, il risultato è
`[...viste]`.
</details>

### Esercizio 4 · `perCollocazione`

Una `Map` dalla collocazione all'array degli id che vi si trovano: è lo schema del
paragrafo 7, «Raggruppare», applicato al catalogo intero. Con il catalogo del corso la
`Map` ha sei chiavi, e `get("Busta II, fascicolo 4,2")` dà `["AuIn2", "AuIn2_2"]`.

<details>
<summary>Suggerimento</summary>

Copia lo schema del paragrafo 7 dentro la funzione e aggiungi `return gruppi;` alla fine.
Se il test dice «deve restituire una Map», controlla di aver scritto `new Map()` e non
`{}`.
</details>

### Verificare

Pagina di [verifica](../../verifica.html), **Settimana 2 · Array e oggetti**, **giorno 4**.
Se il test «perVersi non cambia l'ordine del catalogo» fallisce, hai usato `sort` sul
catalogo ricevuto: usa `toSorted`.

## 10. Verifica e diario

1. Che cosa dà `[3, 20, 100].sort()`, e perché?
2. Che cosa deve restituire la funzione di confronto perché `a` venga prima di `b`?
3. Qual è la differenza fra `catalogo.sort(...)` e `catalogo.toSorted(...)`?
4. Come ottieni, da `["T1", "Tc", "T1", "T2", "Tc"]`, l'array `["T1", "Tc", "T2"]`?

<details>
<summary>Risposte</summary>

1. `[100, 20, 3]`: senza funzione di confronto, `sort` confronta i numeri come stringhe,
   carattere per carattere, e `"1"` viene prima di `"2"` e di `"3"`.
2. Un numero negativo. Positivo se deve venire prima `b`, zero se sono equivalenti.
3. `sort` riordina l'array stesso (e lo restituisce); `toSorted` restituisce un array
   nuovo ordinato e lascia l'originale com'era.
4. `[...new Set(["T1", "Tc", "T1", "T2", "Tc"])]`.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 2 · G4».
