# Settimana 1 · Giorno 2 · Valori, variabili e stringhe

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- riconoscere i tipi di valore di JavaScript (numeri, stringhe, booleani, `null`, `undefined`)
  e chiederli con `typeof`;
- dare un nome ai valori con `const` e `let`, e scegliere fra i due;
- fare i conti con gli operatori, compreso il resto della divisione `%`;
- comporre frasi con dentro dei valori usando i **template literal** `` `...${x}...` ``;
- lavorare sulle stringhe: lunghezza, singoli caratteri, pezzi (`slice`), maiuscole,
  spazi (`trim`), ricerche (`includes`, `startsWith`, `endsWith`), `split`, `replace`,
  `replaceAll`, `padStart`.

Ieri hai preparato gli strumenti. Da oggi si lavora sulla lingua. Accendi il server
(`python3 strumenti/server.py`, o il comando che ieri ha funzionato sul tuo
computer) e tieni aperta la pagina di verifica: ti servirà per gli esercizi.

Oggi parliamo soprattutto di **stringhe**, perché un file TEI, visto da JavaScript, è fatto
in gran parte di stringhe: i nomi degli elementi, i valori degli attributi (`"#txt-1 #txt-2"`,
`"overstrike"`, `"inchiostro-nero"`), le sigle delle fasi, il testo dei versi. Saperle
smontare e rimontare è metà del lavoro di qualunque visualizzazione.

---

## 1. I valori e i loro tipi

Tutto ciò su cui un programma lavora è un **valore**: un numero, un testo, un sì o un no.
Ogni valore ha un **tipo**, che dice che genere di cosa è e che cosa ci si può fare. Per
chiedere a JavaScript il tipo di un valore c'è `typeof`:

```js prova
console.log(typeof 12);
console.log(typeof 0.75);
console.log(typeof "Tb0");
console.log(typeof "12");
console.log(typeof true);
console.log(typeof undefined);
```

```text
number
number
string
string
boolean
undefined
```

I tipi che usi in questa settimana sono questi:

| Tipo | Che cosa contiene | Esempi |
|---|---|---|
| `number` | un numero, intero o con decimali | `12`, `-3`, `0.75`, `1931` |
| `string` | un testo, fra virgolette | `"Tb0"`, `"inchiostro-nero"`, `""` (la stringa vuota) |
| `boolean` | un valore di verità: vero o falso | `true`, `false` |
| `undefined` | «nessun valore»: qualcosa che non è stato dato | `undefined` |
| `null` | «nessun valore», detto apposta | `null` |

Qualche osservazione su ciascuno.

**I numeri.** JavaScript ha un solo tipo per gli interi e per i decimali. I decimali si scrivono
con il **punto**: `0.75`, non `0,75`. Nota la quarta riga dell'esempio: `"12"` fra virgolette
non è un numero, è una stringa che contiene due cifre. Per JavaScript `12` e `"12"` sono cose
diverse, e lo vedrai spesso, perché **gli attributi XML sono sempre stringhe**: in
`<l n="12">` il valore di `n` è il testo `"12"`. Trasformarlo in numero è un lavoro del giorno 4.

Un'avvertenza sui decimali, che vale per quasi tutti i linguaggi di programmazione: il computer
conserva i decimali in binario, e alcuni non li può rappresentare esattamente.

```js prova
console.log(0.1 + 0.2);
```

```text
0.30000000000000004
```

Non è un errore di JavaScript, è un limite dell'aritmetica dei computer. Per contare versi,
carte e varianti, che sono interi, non ti tocca mai.

**I booleani** (dal nome del matematico George Boole) sono solo due: `true` e `false`, scritti
in minuscolo. Li producono le domande: «la sigla comincia con T?», «il numero è maggiore di
10?». Domani sono il centro della lezione.

**`undefined` e `null`** vogliono dire entrambi «qui non c'è niente», con una sfumatura.
`undefined` è il «niente» che JavaScript produce da solo: una funzione che non restituisce
nulla restituisce `undefined` (l'hai visto ieri), e un carattere che non esiste in una stringa
è `undefined`. `null` è il «niente» messo **apposta** da qualcuno, per dire «ho cercato e non
c'è». Lo incontrerai spesso dalla settimana 4: quando cerchi in un file TEI un elemento che non
c'è, il browser ti risponde `null`.

```js prova
console.log(typeof null);
```

```text
object
```

Questo è un errore storico del linguaggio, rimasto per non rompere i siti esistenti: `typeof
null` dice `"object"`, anche se `null` non è un oggetto. Ricordatelo come una stranezza da
sapere, non da capire.

> **Se vieni da Python.** `true`/`false` corrispondono a `True`/`False` (qui in minuscolo);
> `null` e `undefined` fanno insieme il lavoro che in Python fa `None`. Python distingue `int`
> e `float`, JavaScript ha solo `number`.

## 2. Dare un nome ai valori: `const` e `let`

Una **variabile** è un nome che dai a un valore per riusarlo dopo. In JavaScript si dichiara
con `const` o con `let`:

```js prova
const titolo = "Novembre";
const versi = 12;
let fase = "Tb0";

console.log(titolo, versi, fase);
fase = "T1";
console.log(fase);
```

```text
Novembre 12 Tb0
T1
```

Il segno `=` non vuol dire «è uguale»: vuol dire «da adesso questo nome indica questo valore».
Si chiama **assegnazione**.

La differenza fra le due parole:

- **`const`** (da *constant*, costante) dà un nome **una volta per tutte**: quel nome non potrà
  più indicare un altro valore;
- **`let`** dà un nome che si può **riassegnare** dopo, come `fase`, che passa da `"Tb0"` a
  `"T1"`.

Se provi a riassegnare una `const`, JavaScript si rifiuta:

```js prova errore
const sigla = "Tb0";
sigla = "Tb1";
```

```text
✗ TypeError: Assignment to constant variable.
```

«Assegnazione a una variabile costante.» Sembra una limitazione, ed è un aiuto: quando leggi
`const sigla = ...` sai che, in tutto il resto del codice, `sigla` vale quello. La regola
pratica del corso è: **usa sempre `const`; usa `let` solo quando sai che il valore dovrà
cambiare**, per esempio un contatore che cresce dentro un ciclo (giorno 4).

Due errori frequenti. Usare un nome prima di averlo dichiarato:

```js prova errore
console.log(mano);
const mano = "pen1";
```

```text
✗ ReferenceError: Cannot access 'mano' before initialization
```

«Non posso accedere a `mano` prima dell'inizializzazione»: la dichiarazione deve venire prima
dell'uso. E dichiarare due volte lo stesso nome nello stesso blocco di codice, che dà un
`SyntaxError` (*Identifier 'mano' has already been declared*): se un nome esiste già e vuoi
cambiargli valore, usa `let` una volta sola e poi assegna senza `let`.

**Come scegliere i nomi.** Un nome può contenere lettere, cifre, `_` e `$`, ma non può
cominciare con una cifra e non può contenere spazi o trattini. Il trattino è il segno meno:
`txt-1` per JavaScript vuol dire «`txt` meno 1». Quando un nome è fatto di più parole, l'uso
in JavaScript è attaccarle e mettere la maiuscola all'inizio di ogni parola dopo la prima:
`numeroCarta`, `siglaNormativa`, `faseCritica`. Questo stile si chiama *camelCase* («a gobba di
cammello»). Maiuscole e minuscole contano: `sigla` e `Sigla` sono due nomi diversi. Le lettere
accentate funzionano, ma è meglio evitarle: nel corso scriviamo `eCritico`, non `èCritico`.

> **E `var`?** Nel codice vecchio, e in molto codice scritto dall'AI, troverai una terza
> parola, `var`. È il modo in cui si dichiaravano le variabili prima del 2015, con regole più
> confuse. Quando la vedi, leggila come `let`; quando scrivi, non usarla.

## 3. Gli operatori

Gli **operatori** sono i segni che combinano i valori. Quelli dell'aritmetica:

```js prova
const versi = 18;
const strofe = 4;
console.log(versi + strofe);
console.log(versi - strofe);
console.log(versi * 2);
console.log(versi / strofe);
console.log(versi % strofe);
console.log(2 ** 3);
```

```text
22
14
36
4.5
2
8
```

- `/` è la divisione, e dà un decimale se serve: 18 diviso 4 fa 4.5;
- `%` è il **resto** della divisione: 18 diviso 4 fa 4 con il resto di 2. Serve più spesso di
  quanto sembri: un numero è pari se `n % 2` fa 0; una carta è un recto o un verso a seconda
  del resto della divisione per 2 del suo numero di facciata;
- `**` è la potenza: `2 ** 3` è 2 alla terza.

Valgono le precedenze della matematica: prima moltiplicazioni e divisioni, poi somme e
sottrazioni; le parentesi tonde cambiano l'ordine. `2 + 3 * 4` fa 14, `(2 + 3) * 4` fa 20.

Due risultati strani, da riconoscere quando li vedi:

```js prova
console.log(1 / 0);
console.log("Tb" * 2);
console.log(typeof NaN);
```

```text
Infinity
NaN
number
```

Dividere per zero non è un errore: dà `Infinity`, infinito. E un'operazione aritmetica su un
testo che non è un numero dà **`NaN`**, *Not a Number*, «non è un numero» (che però, ironia,
è di tipo `number`). Se in una tua visualizzazione compare `NaN` al posto di una cifra, quasi
sempre stai facendo un conto su una stringa che non contiene un numero.

**Modificare una variabile.** Con una variabile dichiarata con `let` ci sono scorciatoie
comode:

```js prova
let cassature = 3;
cassature = cassature + 1;
console.log(cassature);
cassature += 2;
console.log(cassature);
cassature++;
console.log(cassature);
```

```text
4
6
7
```

`cassature += 2` è un'abbreviazione di `cassature = cassature + 2`; `cassature++` aggiunge 1. Le
userai per contare. Funzionano anche con le stringhe: `testo += "!"` attacca un punto
esclamativo in fondo a `testo`.

## 4. Comporre testi: i template literal

Ieri hai attaccato stringhe con `+`. Funziona, ma con molti pezzi diventa difficile da
leggere e facile da sbagliare (lo spazio dimenticato). JavaScript ha un modo migliore, i
**template literal** (letteralmente «testi modello»): si scrivono fra **accenti gravi**
`` ` `` invece che fra virgolette, e dentro, al posto dei valori, si mette `${...}`:

```js prova
const id = "AuIn2";
const versi = 18;
const luoghi = 6;

console.log("Il file " + id + " ha " + versi + " versi e " + luoghi + " luoghi varianti.");
console.log(`Il file ${id} ha ${versi} versi e ${luoghi} luoghi varianti.`);
```

```text
Il file AuIn2 ha 18 versi e 6 luoghi varianti.
Il file AuIn2 ha 18 versi e 6 luoghi varianti.
```

Stesso risultato, ma la seconda riga si legge come la frase che produce. Dentro `${ }` puoi
mettere qualsiasi espressione, anche un conto:

```js prova
const versi = 18;
const luoghi = 6;
console.log(`Un luogo variante ogni ${versi / luoghi} versi.`);
console.log(`Totale: ${versi + luoghi}`);
```

```text
Un luogo variante ogni 3 versi.
Totale: 24
```

E un template literal può andare a capo: le righe nuove restano nel testo.

```js prova
const fase = "T1";
console.log(`Fase: ${fase}
Strumento: matita`);
```

```text
Fase: T1
Strumento: matita
```

> **Come si scrive l'accento grave.** Sulla tastiera italiana non c'è un tasto per `` ` ``.
> Su **Windows**: tieni premuto **Alt** e digita **96** sul tastierino numerico (con il Bloc
> Num acceso), poi lascia Alt. Su **Mac** con tastiera italiana: **Opzione+\\** (il tasto a
> sinistra dell'1); se non funziona, prova **Opzione+9**. Se il tuo portatile non ha il
> tastierino numerico, l'alternativa è copiarlo da qui e incollarlo; VS Code, una volta che ne
> hai scritto uno, quando scrivi il primo spesso mette da solo anche quello di chiusura.

Da qui in avanti, nel corso, per comporre testi con dentro dei valori usiamo i template
literal.

> **Se vieni da Python.** È l'equivalente delle f-string: `f"Il file {id} ha {versi} versi"`
> in Python diventa `` `Il file ${id} ha ${versi} versi` `` in JavaScript. Cambiano solo le
> virgolette e il `$` davanti alla graffa.

## 5. Le stringhe, pezzo per pezzo

### Lunghezza e singoli caratteri

```js prova
const sigla = "Tb0";
console.log(sigla.length);
console.log(sigla[0]);
console.log(sigla[1]);
console.log(sigla[2]);
console.log(sigla[3]);
console.log(sigla.at(-1));
```

```text
3
T
b
0
undefined
0
```

- `.length` è il numero di caratteri.
- Le **parentesi quadre** con un numero prendono un carattere: il numero si chiama **indice**
  e **si conta da 0**. In `"Tb0"` il carattere 0 è `T`, l'1 è `b`, il 2 è `0`. È la prima
  cosa strana di quasi tutti i linguaggi di programmazione, e ci si abitua in fretta: l'ultimo
  carattere ha indice `length - 1`.
- Chiedere un indice che non c'è (`sigla[3]`) non dà errore: dà `undefined`.
- `.at(-1)` prende l'**ultimo** carattere, `.at(-2)` il penultimo, e così via: i numeri
  negativi contano dalla fine. Con i positivi, `at` funziona come le quadre.

**Prova tu.** Che cosa stampa `"▒▒▒".length`? Prova con la stringa che gli specimen pubblici
usano al posto dei versi oscurati.

### Prendere un pezzo: `slice`

`slice(inizio, fine)` restituisce il pezzo di stringa che va dall'indice `inizio` compreso
all'indice `fine` **escluso**:

```js prova
const id = "txt-12";
console.log(id.slice(0, 3));
console.log(id.slice(4));
console.log(id.slice(-2));
console.log(id.slice(1, 4));
console.log(id);
```

```text
txt
12
12
xt-
txt-12
```

- `slice(0, 3)`: i caratteri 0, 1, 2 (il 3 è escluso): `txt`;
- `slice(4)`: senza secondo numero, fino alla fine: `12`;
- `slice(-2)`: con un numero negativo, gli ultimi due caratteri;
- l'ultima riga mostra una cosa importante: **`id` non è cambiato**. Nessun metodo delle
  stringhe modifica la stringa su cui lavora: tutti ne **restituiscono una nuova**. Se vuoi
  tenere il risultato, devi dargli un nome: `const numero = id.slice(4);`.

Un modo per ricordare la «fine esclusa»: `slice(inizio, fine)` restituisce `fine - inizio`
caratteri. `slice(0, 3)` ne dà 3.

### Maiuscole, minuscole, spazi

```js prova
const sigla = "  tb1 ";
console.log(`[${sigla}]`);
console.log(`[${sigla.trim()}]`);
console.log(sigla.trim().toUpperCase());
console.log("TB1".toLowerCase());
```

```text
[  tb1 ]
[tb1]
TB1
tb1
```

- `trim()` toglie gli spazi (e gli a capo e le tabulazioni) all'**inizio** e alla **fine**,
  non quelli in mezzo. Nei file TEI lo userai di continuo, perché il testo di un elemento porta
  spesso con sé gli a capo e i rientri del file. Le quadre nell'esempio servono solo a vedere
  dove cominciano e finiscono gli spazi.
- `toUpperCase()` e `toLowerCase()` restituiscono la stringa tutta in maiuscolo o tutta in
  minuscolo.
- I metodi si possono **concatenare**: `sigla.trim().toUpperCase()` prima toglie gli spazi, poi
  mette in maiuscolo il risultato. Si legge da sinistra a destra, come una catena di montaggio.

### Cercare: `includes`, `startsWith`, `endsWith`

Queste tre rispondono con un booleano, `true` o `false`:

```js prova
const medium = "inchiostro-nero";
console.log(medium.includes("nero"));
console.log(medium.startsWith("inchiostro"));
console.log(medium.endsWith("blu"));
console.log(medium.startsWith("Inchiostro"));
```

```text
true
true
false
false
```

- `includes(x)`: la stringa contiene `x` da qualche parte?
- `startsWith(x)`: comincia con `x`?
- `endsWith(x)`: finisce con `x`?

L'ultima riga ricorda che **maiuscole e minuscole contano**: `"Inchiostro"` con la I maiuscola
non è all'inizio di `"inchiostro-nero"`. Se vuoi una ricerca che non badi alle maiuscole, porta
prima tutto in minuscolo: `medium.toLowerCase().startsWith("inchiostro")`.

### Spezzare: `split`

`split(separatore)` taglia una stringa in pezzi, ogni volta che trova il separatore, e
restituisce i pezzi in un **array**, cioè un elenco ordinato di valori fra parentesi quadre:

```js prova
const wit = "#txt-1 #txt-2 #txt-3";
console.log(wit.split(" "));

const file = "AuIn2.public.xml";
console.log(file.split("."));
console.log(file.split(".")[0]);
```

```text
["#txt-1", "#txt-2", "#txt-3"]
["AuIn2", "public", "xml"]
AuIn2
```

Gli array sono l'argomento del giorno 4; per oggi ti basta sapere che, come le stringhe, si
contano da 0, e che `[0]` prende il primo pezzo. La prima riga è proprio l'attributo `@wit` di
un `<rdg>`: spezzato sugli spazi, dà i puntatori uno per uno. Lo riprendiamo nel
mini-progetto del giorno 5.

### Sostituire: `replace` e `replaceAll`

```js prova
const wit = "#txt-1 #txt-2";
console.log(wit.replace("#", ""));
console.log(wit.replaceAll("#", ""));
console.log("txt-c".replace("#", ""));
```

```text
txt-1 #txt-2
txt-1 txt-2
txt-c
```

- `replace(vecchio, nuovo)` sostituisce **solo la prima** volta che trova `vecchio`;
- `replaceAll(vecchio, nuovo)` le sostituisce **tutte**;
- sostituire con `""`, la stringa vuota, vuol dire **cancellare**;
- se `vecchio` non c'è, la stringa torna com'è, senza errori (terza riga).

### Riempire: `padStart` e `String`

`padStart(lunghezza, riempitivo)` allunga una stringa fino alla lunghezza voluta,
aggiungendo il riempitivo **all'inizio**. Serve per i numeri «con gli zeri davanti», tipici
dei nomi dei file di immagine (`c003r.jpg`), che così si ordinano bene:

```js prova
console.log("3".padStart(3, "0"));
console.log("12".padStart(3, "0"));
console.log("104".padStart(3, "0"));
console.log(String(7).padStart(3, "0"));
```

```text
003
012
104
007
```

`padStart` è un metodo delle **stringhe**: se hai un numero, prima lo trasformi in stringa con
`String(...)`, come nell'ultima riga. Se lo chiami direttamente su un numero, ottieni un errore:

```js prova errore
const carta = 7;
console.log(carta.padStart(3, "0"));
```

```text
✗ TypeError: carta.padStart is not a function
```

«`carta.padStart` non è una funzione»: i numeri non hanno un metodo `padStart`. Quando vedi
*is not a function*, chiediti sempre di che tipo è il valore prima del punto.

## 6. L'errore più comune: un metodo su «niente»

Tutti questi metodi si chiamano con il punto su una stringa. Se al posto della stringa c'è
`undefined` o `null`, JavaScript non sa a chi chiedere il lavoro:

```js prova errore
let medium;
console.log(medium);
console.log(medium.trim());
```

```text
undefined
✗ TypeError: Cannot read properties of undefined (reading 'trim')
```

`let medium;` dichiara un nome senza dargli un valore: vale `undefined`. Poi `medium.trim()`
fallisce con un messaggio che vedrai **molte** volte nel corso: «Non posso leggere le
proprietà di `undefined` (leggendo `trim`)». Traduzione pratica: *quello che sta prima del punto
non esiste*. La parola fra parentesi ti dice quale metodo stavi chiamando, e quindi in quale
punto della riga cercare. Con `null` il messaggio è lo stesso, con `null` al posto di
`undefined`.

Nei file TEI succede quando un attributo manca: chiedi `@hand` a un `<del>` che non ce l'ha,
ricevi `null`, e la riga dopo, che fa `.startsWith("#")` sul valore, si ferma con questo
errore. Domani impari a controllare prima.

## 7. Nel tuo codice

Nel visualizzatore dell'indice d'impatto,
[`tools/3-visualizzatore-indice.html`](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L115),
riga 115, c'è una piccola funzione che mette la maiuscola iniziale:

```js
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
```

Scritta così è densa. Riscritta larga, con quello che sai già e due cose che vedremo nei
prossimi giorni:

```js
function cap(s) {
  if (s) {                                  // se s non è vuota (domani)
    return s[0].toUpperCase() + s.slice(1); // prima lettera maiuscola + il resto
  }
  return s;                                 // altrimenti restituiscila com'è
}
```

- `s[0]` è il primo carattere, `.toUpperCase()` lo mette in maiuscolo;
- `s.slice(1)` è tutto il resto, dal carattere 1 alla fine;
- il `+` li riattacca.

È esattamente il cuore dell'esercizio `normalizzaSigla` di oggi. Quel controllo iniziale
(`s ? ... : s`, che si legge «se `s` c'è, allora..., altrimenti `s`») serve a non chiamare
`s[0].toUpperCase()` su una stringa vuota: `""[0]` è `undefined`, e `undefined.toUpperCase()`
darebbe l'errore del paragrafo 6. Chi l'ha scritto lo sapeva; domani lo saprai anche tu.
La forma `cap=s=>...` è una **funzione freccia**, un modo corto di scrivere le funzioni: la
vediamo domani.

Nel repository dell'edizione del *Castello*, nel visualizzatore del modello del testo
[`tei-model/text/output/textmodel_viewer.html`](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/tei-model/text/output/textmodel_viewer.html#L376),
riga 376, la casella di ricerca prepara il termine cercato così:

```js
    const term=e.target.value.trim().toLowerCase();
```

`e.target.value` è il testo scritto nella casella (lo vedremo nella settimana 3). Poi una
catena: `trim()` toglie gli spazi digitati per sbaglio all'inizio e alla fine, `toLowerCase()`
porta tutto in minuscolo, così che cercare «Anima» trovi anche «anima». È la ricerca senza
maiuscole del paragrafo 5, applicata davvero.

## 8. Gli esercizi di oggi

Nella sezione `G2` di `esercizi.js`. Leggi la consegna (il commento `/** ... */`) di ogni
funzione prima di cominciare.

### Esercizio 1 · `senzaCancelletto`

Il contrario di `puntatore` di ieri: riceve `"#txt-1"` e restituisce `"txt-1"`. Se la stringa
non ha il `#` (`"txt-c"`), la restituisce com'è.

<details>
<summary>Suggerimento</summary>

Rileggi `replace`: sostituire il `#` con la stringa vuota lo cancella, e se il `#` non c'è la
stringa resta uguale. Basta una riga con `return`.
</details>

### Esercizio 2 · `normalizzaSigla`

Negli specimen pubblici le sigle delle fasi sono scritte spesso in minuscolo (`tb0, prima
stesura`), mentre la norma dell'edizione è `Tb0`. La funzione toglie gli spazi intorno e mette
in maiuscolo **solo la prima lettera**: `"tb0"` → `"Tb0"`, `" T1 "` → `"T1"`, `"Tc"` → `"Tc"`.
Il resto della sigla non si tocca: `"TB0"` resta `"TB0"`.

<details>
<summary>Suggerimento 1</summary>

Due passi. Prima `trim()`, e dai un nome al risultato con `const`. Poi, sulla stringa pulita,
prendi il primo carattere, mettilo in maiuscolo, e attaccaci il resto (dal carattere 1 in poi).
Rileggi il paragrafo 7.
</details>

<details>
<summary>Suggerimento 2 (scheletro)</summary>

```js
  const pulita = sigla.___();
  return pulita.slice(0, 1).___() + pulita.slice(___);
```

`pulita.slice(0, 1)` e `pulita[0]` danno lo stesso primo carattere; `slice` ha un vantaggio:
su una stringa vuota restituisce `""` invece di `undefined`, e non provoca errori.
</details>

### Esercizio 3 · `idDaNomeFile`

Riceve il nome di un file del corpus e restituisce la parte prima del primo punto:
`"AuIn2.public.xml"` → `"AuIn2"`, `"AuIn2_2.public.xml"` → `"AuIn2_2"`.

<details>
<summary>Suggerimento</summary>

Spezza sul punto con `split` e prendi il primo pezzo. È l'esempio del paragrafo 5.
</details>

### Esercizio 4 · `nomeFacsimile`

Costruisce il nome del file immagine di una carta: `nomeFacsimile("AuIn2", 3, "r")` →
`"AuIn2_c003r.jpg"`. Il numero (che arriva come numero) va scritto su tre cifre, con gli zeri
davanti.

<details>
<summary>Suggerimento 1</summary>

Prima prepara le tre cifre: trasforma il numero in stringa con `String(...)` e allungala con
`padStart`. Poi componi il nome con un template literal.
</details>

<details>
<summary>Suggerimento 2 (scheletro)</summary>

```js
  const cifre = String(numero).padStart(___, ___);
  return `${id}_c${___}${___}.jpg`;
```
</details>

**Come verificare:** pagina di verifica, «Settimana 1 · Primi passi», giorno 2. Se compare il
riquadro rosso «Non riesco a caricare esercizi.js», c'è un errore di sintassi: con i template
literal il più comune è un accento grave non chiuso, o una virgoletta usata al posto
dell'accento grave.

## 9. Verifica e diario

1. Che differenza c'è fra `const` e `let`? Quale usi di solito?
2. Che cosa stampa `console.log("Tb0".slice(0, 2))`? E `"Tb0".at(-1)`?
3. Dopo `const s = " tb1 "; s.trim();`, quanto vale `s`?
4. Che cosa vuol dire `TypeError: Cannot read properties of undefined (reading 'split')`?

<details>
<summary>Risposte</summary>

1. Un nome dichiarato con `const` non si può riassegnare; con `let` sì. Si usa `const`, e `let`
   solo per i valori che devono cambiare (come un contatore).
2. `Tb` (caratteri 0 e 1; il 2 è escluso) e `0` (l'ultimo carattere).
3. Sempre `" tb1 "`, con gli spazi: i metodi delle stringhe non modificano la stringa, ne
   restituiscono una nuova. Per tenerla: `const pulita = s.trim();`.
4. Che hai chiamato `.split(...)` su qualcosa che vale `undefined`: il valore prima del punto
   non esiste. Cerca da dove arriva quel valore.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md), alla voce «Settimana 1 · G2». Una
domanda utile: quale metodo delle stringhe ti sembra che userai di più sui tuoi file TEI?
