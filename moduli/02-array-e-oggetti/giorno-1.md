# Settimana 2 · Giorno 1 · Gli oggetti: una scheda per ogni autografo

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- scrivere un **oggetto**, cioè una scheda con dei campi che hanno un nome, e leggerne i valori con il punto e con le parentesi quadre;
- aggiungere, cambiare e togliere un campo, e perché `const` non lo impedisce;
- che cosa succede quando chiedi un campo che non c'è, e come difenderti con `?.` e `??`;
- muoverti dentro oggetti annidati (la voce del catalogo con le sue fasi e le sue mani);
- percorrere tutti i campi di un oggetto con `Object.keys`, `Object.values` e `Object.entries`.

La settimana scorsa hai lavorato con valori singoli (una sigla, un numero) e con
**array**, cioè elenchi di valori in fila. Questa settimana impari l'altra struttura
fondamentale di JavaScript, l'**oggetto**, e poi le funzioni che permettono di
interrogare un elenco di oggetti: filtrare, cercare, contare, ordinare. Il materiale è il
**catalogo** degli autografi, lo stesso che il tuo script `build/catalogo.py` ricava dai
file TEI dell'edizione. Alla fine della settimana saprai rispondere in poche righe a
domande come «quali componimenti hanno una fase T2?» o «quanti interventi ha fatto la
seconda mano in tutto il corpus?»: sono le domande che una visualizzazione deve porsi
prima di disegnare qualsiasi cosa.

---

## 1. Dalla fila alla scheda

Un array va bene per un elenco di cose dello stesso genere, in un ordine: le sigle delle
fasi di un componimento, per esempio. Conta la posizione: la prima, la seconda, la terza.

Ma pensa a una scheda di catalogo di un autografo. Ha una sigla, un titolo, una data,
una collocazione, un numero di versi. Sono informazioni di genere diverso, e non hanno un
ordine naturale: nessuno direbbe «la terza informazione dell'autografo». Si dice «la
data», «la collocazione». Ogni informazione ha un **nome**.

Potresti metterle in un array, certo, ricordandoti che la posizione 0 è la sigla, la 1 il
titolo, la 2 la data. Ma è fragile: basta aggiungere un campo in mezzo e tutti gli indici
dopo cambiano significato, senza nessun messaggio d'errore. Ed è illeggibile: chi trova
scritto `scheda[4]` non ha idea di che cosa sia.

Per questo esiste l'**oggetto**: un insieme di coppie **nome → valore**. Il nome si
chiama **chiave** (o **proprietà**), il valore può essere qualsiasi cosa: una stringa, un
numero, un booleano, un array, un altro oggetto. È esattamente la scheda di catalogo,
con i suoi campi.

## 2. Scrivere un oggetto

Un oggetto si scrive fra **parentesi graffe**. Dentro, le coppie chiave-valore, separate
da virgole; fra la chiave e il valore, i due punti.

```js prova
const voce = {
  id: "AuIn2",
  titolo: "Amore",
  data: "28 gennaio 1931",
  versi: 18,
  didattico: false,
};
console.log(voce);
console.log(voce.titolo);
```

```text
{
  id: "AuIn2",
  titolo: "Amore",
  data: "28 gennaio 1931",
  versi: 18,
  didattico: false
}
Amore
```

Guarda come è fatto:

- `const voce = { ... };` dà il nome `voce` all'oggetto, come la settimana scorsa davi un
  nome a una stringa o a un array.
- Le chiavi (`id`, `titolo`, `data`...) si scrivono **senza virgolette**, se sono parole
  semplici: lettere, cifre (non all'inizio), `_` e `$`. I valori invece seguono le regole
  di sempre: le stringhe fra virgolette, i numeri e i booleani senza.
- Dopo l'ultima coppia, `didattico: false,`, c'è una virgola in più. È permessa, e
  conviene: quando aggiungi un campo in fondo non devi ricordarti di mettere la virgola
  alla riga prima.
- Si va a capo e si rientra solo per leggibilità: a JavaScript non importa. Un oggetto
  corto si scrive anche su una riga sola: `{ id: "AuIn2", versi: 18 }`.

La stampa di `console.log` mostra l'oggetto in una forma molto simile a come l'hai
scritto: le chiavi senza virgolette, le stringhe fra virgolette doppie. Gli oggetti
corti li stampa su una riga, quelli lunghi uno per riga. Nella console di Edge (F12,
scheda «Console») lo stesso oggetto compare in forma compressa, con un triangolino da
aprire per vedere i campi, e le stringhe fra apici semplici: è la stessa cosa, mostrata
in un altro modo.

> **Attenzione alle virgole.** L'errore più frequente nello scrivere un oggetto è la
> virgola dimenticata fra due coppie.

```js prova errore
const voce = {
  id: "AuIn2"
  titolo: "Amore"
};
```

```text
✗ SyntaxError: Unexpected identifier 'titolo'
```

*SyntaxError* vuol dire che JavaScript non riesce nemmeno a leggere il codice: si è
fermato su `titolo`, un nome («identificatore») che non si aspettava, perché dopo
`"AuIn2"` doveva venire una virgola o la graffa chiusa. Quando il messaggio indica una
parola inattesa, guarda **subito prima** di quella parola: lì manca qualcosa. In VS Code
l'errore si vede ancora prima, con una sottolineatura rossa ondulata.

Che tipo di valore è un oggetto? Chiediamolo a `typeof`:

```js prova
const voce = { id: "AuIn2", versi: 18 };
console.log(typeof voce);
console.log(typeof voce.versi);
console.log(typeof ["Tc", "tb0"]);
```

```text
object
number
object
```

Ecco una sorpresa: anche un array, per `typeof`, è un `"object"`. In JavaScript gli
array sono un tipo particolare di oggetto (con le chiavi `0`, `1`, `2`... e la proprietà
`length`). Per distinguerli c'è `Array.isArray(valore)`, che risponde `true` solo per gli
array: lo useremo venerdì.

## 3. Leggere un campo: il punto e le parentesi quadre

Per leggere il valore di una chiave ci sono due scritture.

La prima è il **punto**: `voce.titolo`. È quella che userai quasi sempre. La conosci già
senza saperlo: `fasi.length` legge la proprietà `length` di un array, e `"Tb0".length`
quella di una stringa.

La seconda sono le **parentesi quadre** con il nome della chiave fra virgolette:
`voce["titolo"]`. Fa la stessa cosa:

```js prova
const voce = { id: "AuIn2", titolo: "Amore", versi: 18 };
console.log(voce.titolo);
console.log(voce["titolo"]);
```

```text
Amore
Amore
```

Perché due modi? Perché le quadre servono in due casi in cui il punto non basta.

**Primo caso: il nome della chiave sta in una variabile.** Immagina una funzione che
deve mostrare un campo scelto dall'utente: oggi la data, domani la collocazione. Il nome
del campo arriva come stringa, in una variabile. Con il punto non si può fare:
`voce.campo` cercherebbe una chiave che si chiama letteralmente `campo`. Con le quadre
sì, perché fra le quadre si mette un'**espressione** qualsiasi, e JavaScript usa il suo
valore come nome:

```js prova
const voce = { id: "AuIn2", titolo: "Amore", data: "28 gennaio 1931" };
const campo = "data";
console.log(voce[campo]);
console.log(voce.campo);
```

```text
28 gennaio 1931
undefined
```

`voce[campo]` vuol dire «la chiave il cui nome è il valore di `campo`», cioè `"data"`.
`voce.campo` vuol dire «la chiave che si chiama `campo`», che non esiste: il risultato è
`undefined` (ne parliamo fra poco).

**Secondo caso: il nome della chiave non è una parola semplice.** Se contiene un trattino,
uno spazio, i due punti, va scritto fra virgolette già nell'oggetto, e si legge solo con
le quadre. Ti capiterà con nomi presi dal TEI:

```js prova
const attributi = { "xml:id": "txt-1", "hand": "#pen2" };
console.log(attributi["xml:id"]);
console.log(attributi.hand);
```

```text
txt-1
#pen2
```

`attributi.xml:id` sarebbe un errore di sintassi: per JavaScript i due punti in quel
punto non hanno senso.

> **Regola pratica.** Usa il punto quando sai il nome mentre scrivi il codice ed è una
> parola semplice. Usa le quadre quando il nome arriva da una variabile o contiene
> caratteri speciali.

**Prova tu.** Nel riquadro con `const campo = "data"`, aggiungi all'oggetto il campo
`collocazione: "Busta II, fascicolo 4,2"` e cambia il valore di `campo` in
`"collocazione"`. Esegui: la stessa riga `voce[campo]` ora stampa un'altra cosa.

## 4. Cambiare, aggiungere, togliere

Un oggetto si può modificare dopo averlo creato. Si assegna un valore a una chiave con
`=`: se la chiave c'è già, il valore cambia; se non c'è, viene **aggiunta**.

```js prova
const voce = { id: "AuIn4", data: "18 Ottobre 1931" };
voce.data = "18 ottobre 1931";
voce.versi = 9;
voce["luoghi"] = 7;
console.log(voce);
delete voce.luoghi;
console.log(voce);
```

```text
{ id: "AuIn4", data: "18 ottobre 1931", versi: 9, luoghi: 7 }
{ id: "AuIn4", data: "18 ottobre 1931", versi: 9 }
```

- `voce.data = ...` sostituisce la data (con la minuscola: nel file TEI di AuIn4 la data
  è scritta «18 Ottobre 1931», e qui la normalizziamo).
- `voce.versi = 9` aggiunge una chiave nuova, in fondo.
- `voce["luoghi"] = 7` fa lo stesso con le quadre.
- `delete voce.luoghi` toglie la chiave e il suo valore. Si usa di rado.

Ma `voce` non era dichiarata con `const`? Sì, e non c'è contraddizione. `const` vuol dire
che il **nome** `voce` indicherà sempre **lo stesso oggetto**: non puoi scrivere
`voce = { ... }` per sostituirlo con un altro. Ma il contenuto dell'oggetto si può
cambiare. Pensa a una scheda cartacea in uno schedario: `const` incolla l'etichetta
«AuIn4» su quella scheda, per sempre; sulla scheda però puoi ancora scrivere e cancellare.

```js prova errore
const voce = { id: "AuIn4" };
voce = { id: "AuIn5" };
```

```text
✗ TypeError: Assignment to constant variable.
```

«Assegnazione a una variabile costante»: hai provato a staccare l'etichetta. Se ti serve
davvero cambiare oggetto, usa `let`; ma nella maggior parte dei casi `const` è la scelta
giusta, perché ti protegge dagli scambi involontari.

## 5. Le proprietà che non ci sono

Che cosa succede se chiedi a un oggetto una chiave che non ha? In molti linguaggi è un
errore. In JavaScript no: il risultato è `undefined`, il valore che significa «non c'è
niente qui».

```js prova
const voce = { id: "AuIn5", titolo: "A una nuvola", mani: {} };
console.log(voce.data);
console.log(voce.mani.pen1);
console.log("titolo" in voce, "data" in voce);
```

```text
undefined
undefined
true false
```

L'operatore `in` risponde alla domanda «questa chiave c'è?»: `"titolo" in voce` è
`true`. Il nome della chiave va fra virgolette, perché è una stringa.

`undefined` sembra comodo, ma ha un rovescio: l'errore non scompare, si **sposta più
avanti**. Se l'oggetto `interventi` manca del tutto e tu chiedi `voce.interventi.add`,
JavaScript prima legge `voce.interventi`, ottiene `undefined`, e poi prova a leggere
`.add` di `undefined`. Questo sì che è un errore:

```js prova errore
const voce = { id: "AuIn5", mani: {} };
console.log(voce.interventi.add);
```

```text
✗ TypeError: Cannot read properties of undefined (reading 'add')
```

Leggilo con calma, perché lo incontrerai spesso, anche nella variante con `null` al posto
di `undefined`: «non posso leggere le proprietà di undefined (stavo leggendo `add`)». Il
messaggio ti dice il nome della proprietà che stavi cercando, `add`; il problema è **ciò
che sta a sinistra** di `.add`, cioè `voce.interventi`, che non esiste. Quando vedi questo
errore, la domanda da farti è: «quale pezzo della catena di punti è vuoto?».

### `?.`: fermarsi se manca un pezzo

Per le catene di punti in cui un pezzo può mancare c'è un operatore apposta, il
**concatenamento opzionale** (*optional chaining*): si scrive `?.` al posto del punto.
Vuol dire: «se quello che sta a sinistra è `undefined` o `null`, fermati e dai
`undefined`; altrimenti prosegui normalmente».

```js prova
const conInterventi = { id: "AuIn2", interventi: { add: 5, del: 4 } };
const senza = { id: "AuIn5" };
console.log(conInterventi.interventi?.add);
console.log(senza.interventi?.add);
```

```text
5
undefined
```

Niente più errore: dove la catena si interrompe, il risultato è `undefined`. Mettilo solo
dove un pezzo può davvero mancare: se lo metti ovunque, nascondi anche gli errori veri
(per esempio un nome di chiave scritto male).

### `??`: un valore di riserva

Spesso `undefined` non ti basta: vuoi un valore vero da usare al suo posto. Se un
componimento non ha l'oggetto `interventi`, per contare le aggiunte ti serve `0`, non
`undefined`. L'operatore `??` (si legge «oppure, se manca») fa questo: `a ?? b` vale `a`,
ma se `a` è `undefined` o `null` vale `b`.

```js prova
const senza = { id: "AuIn5" };
const aggiunte = senza.interventi?.add ?? 0;
console.log(aggiunte);
console.log(aggiunte + 1);
console.log(senza.interventi?.add + 1);
```

```text
0
1
NaN
```

L'ultima riga mostra perché il valore di riserva serve: `undefined + 1` dà `NaN` (*not a
number*), un valore che poi contamina tutti i conti successivi senza mai dare un errore.

> **`??` contro `||`.** Nel codice scritto qualche anno fa (e in molto codice scritto
> dall'AI) trovi `||` al posto di `??`: `voce.versi || 0`. Sembra uguale, ma non lo è.
> `||` sostituisce tutti i valori «falsy» che hai visto la settimana scorsa, quindi anche
> `0` e la stringa vuota `""`; `??` sostituisce **solo** `undefined` e `null`. Per i
> numeri la differenza conta: un componimento con 0 aggiunte ha un valore vero, zero, che
> non va sostituito.

```js prova
const voce = { interventi: { add: 0, del: 3 } };
console.log(voce.interventi.add || "sconosciuto");
console.log(voce.interventi.add ?? "sconosciuto");
```

```text
sconosciuto
0
```

Con `||` lo zero diventa «sconosciuto», che è falso; con `??` resta zero. Quando il
valore di riserva serve per un dato che **manca**, usa `??`.

## 6. Oggetti dentro oggetti

Il valore di una chiave può essere un array o un altro oggetto. Così è fatta ogni voce
del catalogo del corso, che sta in [`dati/catalogo.js`](../../dati/catalogo.js): aprilo in
VS Code e guardalo adesso per un minuto. Ecco una voce, un po' accorciata:

```js prova
const voce = {
  id: "AuIn2",
  titolo: "Amore",
  fasi: [
    { id: "txt-c", sigla: "Tc" },
    { id: "txt-1", sigla: "tb0" },
    { id: "txt-2", sigla: "tb1" },
  ],
  interventi: { add: 5, del: 4 },
  mani: { pen2: 3, pen1: 6 },
};
console.log(voce.fasi.length);
console.log(voce.fasi[1]);
console.log(voce.fasi[1].sigla);
console.log(voce.interventi.add + voce.interventi.del);
console.log(voce.mani.pen1);
```

```text
3
{ id: "txt-1", sigla: "tb0" }
tb0
9
6
```

Per arrivare a un valore annidato si legge la catena **da sinistra a destra**, un passo
alla volta, come un percorso:

- `voce.fasi` è l'array delle fasi;
- `voce.fasi[1]` è il secondo elemento di quell'array (si conta da 0), cioè un oggetto;
- `voce.fasi[1].sigla` è la chiave `sigla` di quell'oggetto: `"tb0"`.

Il campo `fasi` è un **array di oggetti**: un elenco in cui ogni elemento è una piccola
scheda con `id` e `sigla`. Sono le fasi dichiarate nella `<listWit>` del file TEI, con
l'`xml:id` del `<witness>` (`txt-1`) e la sigla che il lettore vede (`tb0`). Il campo
`mani` invece è un oggetto: per ogni mano dichiarata in `<handNotes>` (`pen1`, `pen2`),
quanti interventi le sono attribuiti.

Un array di oggetti si percorre con il `for...of` della settimana scorsa: a ogni giro la
variabile contiene un oggetto intero, di cui leggi i campi con il punto.

```js prova
const fasi = [
  { id: "txt-c", sigla: "Tc" },
  { id: "txt-1", sigla: "tb0" },
  { id: "txt-2", sigla: "tb1" },
];
for (const fase of fasi) {
  console.log(`${fase.id} → ${fase.sigla}`);
}
```

```text
txt-c → Tc
txt-1 → tb0
txt-2 → tb1
```

**Prova tu.** Modifica il ciclo perché stampi solo la fase con id `"txt-1"`: ti basta un
`if` con `===` dentro il ciclo. È lo schema del terzo esercizio di oggi.

> **Le sigle e le maiuscole.** Nel catalogo la seconda fase degli specimen si chiama
> `tb0`, con la minuscola, mentre nel file didattico `esempio.xml` si chiama `Tb0`. È
> una differenza reale fra i file, che i dati riportano così com'è. Per JavaScript
> `"tb0" === "Tb0"` è `false`: ce ne occuperemo mercoledì.

## 7. Percorrere tutti i campi: `Object.keys`, `values`, `entries`

A volte non sai in anticipo quali chiavi ha un oggetto. L'oggetto `mani`, per esempio,
in un componimento ha `pen1` e `pen2`, in un altro solo `pen1`, in AuIn5 nessuna (quel
file non attribuisce gli interventi a una mano). Per sapere che cosa c'è dentro, ci sono
tre funzioni, che trasformano un oggetto in un **array**, su cui poi puoi fare tutto
quello che sai fare con gli array.

```js prova
const mani = { pen2: 3, pen1: 6 };
console.log(Object.keys(mani));
console.log(Object.values(mani));
console.log(Object.entries(mani));
console.log(Object.keys({}).length);
```

```text
["pen2", "pen1"]
[3, 6]
[["pen2", 3], ["pen1", 6]]
0
```

- `Object.keys(oggetto)` dà l'array delle **chiavi**;
- `Object.values(oggetto)` dà l'array dei **valori**;
- `Object.entries(oggetto)` dà l'array delle **coppie**: ogni elemento è a sua volta un
  piccolo array di due elementi, `[chiave, valore]`.

L'ultima riga mostra un trucco utile: un oggetto vuoto ha zero chiavi, quindi
`Object.keys(oggetto).length === 0` è il modo di chiedere «è vuoto?».

L'ordine è quello in cui le chiavi sono state scritte o aggiunte (qui `pen2` prima di
`pen1`, come nel file). C'è un'eccezione che è bene conoscere: le chiavi che sono numeri
interi (`"1"`, `"2"`) vengono messe prima di tutte, in ordine crescente. Per i nostri
dati non succede, ma se un giorno vedi le chiavi «riordinate da sole», il motivo è questo.

Con `Object.entries` e un `for...of` si percorrono chiavi e valori insieme:

```js prova
const mani = { pen2: 3, pen1: 6 };
for (const [mano, numero] of Object.entries(mani)) {
  console.log(`${mano}: ${numero} interventi`);
}
```

```text
pen2: 3 interventi
pen1: 6 interventi
```

Guarda la riga del `for`: invece di un solo nome, fra `const` e `of` c'è `[mano, numero]`.
Ogni elemento di `Object.entries` è un array di due valori, e questa scrittura li
**spacchetta** subito in due variabili: il primo in `mano`, il secondo in `numero`. Senza,
dovresti scrivere `coppia[0]` e `coppia[1]`, molto meno leggibile. Questa scrittura si
chiama **destrutturazione** e domani la vediamo a fondo; per oggi ti basta questo schema,
che userai nell'ultimo esercizio.

**Prova tu.** Aggiungi `pen3: 1` all'oggetto `mani` ed esegui di nuovo: il ciclo stampa
una riga in più, senza che tu abbia cambiato il ciclo. È il vantaggio di percorrere le
chiavi invece di scriverle a mano.

> **Se vieni da Python.** Un oggetto JavaScript somiglia molto a un dizionario Python
> ([settimana 2, giorno 3](https://luciano-longo77.github.io/corso-python-filologia/#01-fondamenti/giorno-3)), con quattro
> differenze. In JavaScript le chiavi non si mettono fra virgolette se sono parole
> semplici, e si leggono anche con il punto (`voce.titolo` invece di `voce["titolo"]`).
> Le chiavi sono sempre stringhe (il numero `1` come chiave diventa `"1"`). Una chiave
> che manca non lancia un `KeyError`: dà `undefined`. E il `d.get("chiave", 0)` di Python
> si scrive `d.chiave ?? 0`. Infine `Object.keys`, `Object.values` e `Object.entries`
> corrispondono a `d.keys()`, `d.values()` e `d.items()`, ma si scrivono come funzioni a
> cui passi l'oggetto, non come metodi dell'oggetto.

## 8. Nel tuo codice

Nel tuo repository `castello-anima-TEI-IA`, la pagina
[tools/1-assistente-ana.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/1-assistente-ana.html#L410-L422)
è un assistente che aiuta a comporre l'attributo `@ana` di un `<seg>`. Alla riga 410
comincia un oggetto lunghissimo, scritto tutto su una riga, che contiene la tassonomia:

```js
const AXES = {"func": [{"id": "legittimazione", "depth": 0, "desc": "Procedure retoriche che ..."}, ...], "risk": [...], ...};
```

(Qui accorciato: la riga vera è di migliaia di caratteri.) Adesso sai leggerlo: `AXES` è
un oggetto le cui chiavi sono gli **assi** della tassonomia (`func`, `risk`,
`mystic_state`, `operation`, `exposition`, `phase`, `relation`); il valore di ogni chiave è
un **array di oggetti**, uno per categoria, con i campi `id`, `depth` (la profondità
nella gerarchia) e `desc` (la descrizione). Le chiavi sono scritte fra virgolette
doppie anche se non servirebbe: è il segno che questo oggetto è stato generato
automaticamente da un altro programma, in formato JSON (venerdì vedremo che cos'è).

Poco sotto, righe 421–422:

```js
const DESC = {}; // id -> desc
Object.values(AXES).flat().forEach(c => DESC[c.id] = c.desc);
```

- Riga 421: crea un oggetto **vuoto**, `{}`, da riempire. Il commento `id -> desc` dice
  che cosa conterrà: per ogni id di categoria, la sua descrizione. È un **indice**: invece
  di cercare ogni volta una categoria dentro `AXES`, la si troverà subito per id.
- Riga 422: `Object.values(AXES)` dà l'array dei valori, cioè l'array degli array di
  categorie (uno per asse). `.flat()` lo **appiattisce**: da un array di array a un solo
  array con tutte le categorie in fila. `.forEach(c => ...)` esegue la funzione freccia
  per ogni categoria `c`, come un `for...of` (domani vedremo funzioni di questa famiglia).
  E il corpo, `DESC[c.id] = c.desc`, è esattamente il primo caso delle quadre del
  paragrafo 3: il nome della chiave sta in una variabile (`c.id`), quindi servono le
  quadre; e assegnare a una chiave che non c'è la **aggiunge**.

Alla riga 464 l'indice viene usato:

```js
ORDER.forEach(o => {const v = $("ax-" + o.ax).value; $("h-" + o.ax).textContent = v ? (DESC[v] || "") : "";});
```

Per ogni asse si legge la categoria scelta nella pagina (`v`) e si mostra la sua
descrizione, `DESC[v]`, di nuovo con le quadre perché la chiave è in una variabile. Il
`|| ""` è un valore di riserva: se la descrizione manca (`undefined`) si mostra una
stringa vuota. Qui `||` va bene, perché il valore è una stringa e una descrizione vuota
diventerebbe comunque vuota; con `??` il risultato sarebbe lo stesso. È un buon esempio
di codice compatto ma corretto. Una nota di stile: stare tutto su una riga lo rende
difficile da leggere; con gli a capo e i rientri sarebbe lo stesso codice, più chiaro.

## 9. Gli esercizi di oggi

Apri in VS Code il file `moduli/02-array-e-oggetti/esercizi.js`. In cima trovi
un commento che descrive com'è fatta una voce del catalogo: tienilo sott'occhio. Poi la
sezione `G1`, con quattro funzioni che contengono `throw new Error("tocca a te")`: al
posto di quella riga scrivi il tuo codice. Il commento sopra ogni funzione è la
consegna, con un esempio.

Tutte le funzioni di oggi ricevono **una voce** del catalogo, cioè un oggetto.

### Esercizio 1 · `descrizione`

Deve restituire una riga come `"AuIn2 · «Amore» · 28 gennaio 1931 · 18 versi"`: l'id,
il titolo fra caporali, la data, il numero dei versi seguito dalla parola «versi»,
separati da `" · "` (spazio, punto mediano, spazio). Ti basta un template literal con
quattro `${...}`.

<details>
<summary>Suggerimento 1</summary>

Lo scheletro è:

```js
  return `${voce.___} · «${voce.___}» · ${___} · ${___} versi`;
```

Il punto mediano `·` e i caporali `« »` li puoi copiare dalla consegna.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  return `${voce.id} · «${voce.titolo}» · ${voce.data} · ${voce.versi} versi`;
```
</details>

### Esercizio 2 · `totaleInterventi`

Aggiunte più cassature: `voce.interventi.add + voce.interventi.del`. Ma i test provano
anche voci a cui manca `del`, o manca `add`, o manca del tutto l'oggetto `interventi`: in
quei casi il numero che manca vale 0, e non deve esserci nessun errore. Rileggi il
paragrafo 5.

<details>
<summary>Suggerimento 1</summary>

Calcola i due numeri separatamente, ciascuno con il suo valore di riserva:

```js
  const aggiunte = voce.interventi___add ___ 0;
  const cassature = ___;
  return aggiunte + cassature;
```
</details>

<details>
<summary>Suggerimento 2</summary>

`voce.interventi?.add ?? 0`: il `?.` evita l'errore se `interventi` manca, il `?? 0`
trasforma l'`undefined` in zero. Lo stesso per `del`.
</details>

### Esercizio 3 · `siglaDi`

Riceve una voce e l'id di una fase (`"txt-3"`) e restituisce la sigla di quella fase
(`"T1"`), cercandola nell'array `voce.fasi`. Se nessuna fase ha quell'id, restituisce
`null`. Usa un `for...of` come nel paragrafo 6.

<details>
<summary>Suggerimento 1</summary>

```js
  for (const fase of voce.fasi) {
    if (fase.id === ___) {
      return ___;
    }
  }
  return null;
```

Il `return` dentro il ciclo esce subito dalla funzione, appena trova la fase. Se il
ciclo arriva alla fine senza trovarla, si arriva al `return null`.
</details>

<details>
<summary>Suggerimento 2</summary>

I due buchi sono `idFase` e `fase.sigla`.
</details>

### Esercizio 4 · `manoPrevalente`

Riceve una voce e restituisce il nome della mano con più interventi in `voce.mani`:
per `{ pen2: 3, pen1: 6 }` è `"pen1"`. A parità vince la mano che viene prima
nell'oggetto. Se `mani` è vuoto o manca, restituisce `null`.

È lo schema del «massimo finora»: tieni due variabili, la mano migliore trovata fin qui
(all'inizio `null`) e il suo numero; percorri le coppie con `Object.entries` e, quando
trovi un numero più grande, aggiorni tutte e due.

<details>
<summary>Suggerimento 1</summary>

```js
  let migliore = null;
  let massimo = 0;
  for (const [mano, numero] of Object.entries(voce.mani ?? {})) {
    if (migliore === null || numero > massimo) {
      ___
      ___
    }
  }
  return migliore;
```

`voce.mani ?? {}` serve per il caso in cui `mani` manchi: `Object.entries(undefined)`
darebbe un errore, `Object.entries({})` dà un array vuoto, e il ciclo non fa nessun giro.
</details>

<details>
<summary>Suggerimento 2</summary>

Le due righe sono `migliore = mano;` e `massimo = numero;`. La condizione
`migliore === null` serve al primo giro, quando non c'è ancora nessuna mano da battere.
Il confronto è `>` e non `>=`: così, a parità, resta la mano trovata prima.
</details>

### Verificare

Salva il file. Se il server non è acceso, accendilo dalla cartella del corso
(`corso-js-filologia`):

```bash
python3 strumenti/server.py
```

(su Windows `python` o `py` al posto di `python3`). Nella pagina di
[verifica](../../verifica.html) scegli **Settimana 2 · Array e oggetti** e **giorno 1**,
poi premi **Verifica**. Per ogni test vedi ✓, ✗ con «atteso / ottenuto», oppure ○ se la
funzione è ancora da scrivere. I test provano anche i casi limite: una voce senza
interventi, una fase che non c'è, AuIn5 che non ha mani.

## 10. Verifica e diario

1. Che differenza c'è fra `voce.campo` e `voce[campo]`?
2. Che cosa stampa `console.log(voce.mani.pen3)` se `voce.mani` è `{ pen1: 6 }`? E
   `console.log(voce.note.length)` se `voce` non ha la chiave `note`?
3. Perché per un numero di interventi è meglio `?? 0` che `|| 0`?
4. `const voce = { versi: 9 }; voce.versi = 10;` dà un errore?

<details>
<summary>Risposte</summary>

1. `voce.campo` legge la chiave che si chiama letteralmente `campo`; `voce[campo]` legge
   la chiave il cui nome è il **valore** della variabile `campo`.
2. Il primo stampa `undefined`: la chiave `pen3` non c'è. Il secondo lancia
   `TypeError: Cannot read properties of undefined (reading 'length')`, perché
   `voce.note` è `undefined` e non si può leggere `.length` di `undefined`. Con
   `voce.note?.length` darebbe `undefined` senza errore.
3. Perché `||` sostituisce anche lo `0`, che è un valore vero (zero interventi);
   `??` sostituisce solo `undefined` e `null`, cioè i dati che mancano davvero.
4. No: `const` impedisce di dare al nome `voce` un altro oggetto, non di cambiare i campi
   dell'oggetto.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 2 · G1».
