# Settimana 2 · Giorno 2 · Spacchettare, copiare, trasformare: `map` e `filter`

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- tirare fuori più campi da un oggetto in una riga sola, con la **destrutturazione**;
- copiare e combinare array e oggetti con lo **spread** `...`;
- perché due nomi possono indicare la stessa scheda, e perché questo conta quando una funzione riceve il catalogo;
- che una funzione è un valore, che si può passare a un'altra funzione;
- trasformare ogni voce di un elenco con `map` e scegliere alcune voci con `filter`, anche una dopo l'altra.

Ieri hai lavorato su **una** voce del catalogo. Da oggi lavori sul catalogo intero, che è
un **array di oggetti**: sette voci, una per file. Le domande che vogliamo fare al
catalogo sono quasi sempre di due tipi: «dammi, per ogni voce, una certa cosa» (tutti i
titoli; tutte le sigle) e «dammi solo le voci che...» (solo gli specimen; solo quelli con
più di venti versi). Per il primo tipo c'è `map`, per il secondo `filter`. Prima però
servono due scritture brevi che le rendono comode: la destrutturazione e lo spread.

---

## 1. La destrutturazione degli oggetti

Ieri, nel ciclo su `Object.entries`, hai visto `const [mano, numero]`: due variabili
riempite in un colpo solo. È la **destrutturazione**: invece di prendere i campi di un
oggetto uno per uno, li «spacchetti» tutti insieme in variabili con lo stesso nome.

```js prova
const voce = { id: "AuIn3", titolo: "A una ballerina di tango", data: "1931", versi: 20 };

const id = voce.id;
const versi = voce.versi;
console.log(id, versi);
```

```text
AuIn3 20
```

Con la destrutturazione le due righe diventano una:

```js prova
const voce = { id: "AuIn3", titolo: "A una ballerina di tango", data: "1931", versi: 20 };

const { id, versi } = voce;
console.log(id, versi);
```

```text
AuIn3 20
```

Si legge così: «dall'oggetto `voce`, prendi le chiavi `id` e `versi` e crea due costanti
con quei nomi». Le graffe a **sinistra** dell'uguale non creano un oggetto: indicano quali
chiavi tirare fuori. Le altre chiavi (`titolo`, `data`) restano dove sono, ignorate.

Tre varianti che ti capiteranno:

```js prova
const voce = { id: "AuIn5", titolo: "A una nuvola", versi: 28 };

const { id: sigla } = voce;
const { mani = {} } = voce;
const { data } = voce;
console.log(sigla);
console.log(mani);
console.log(data);
```

```text
AuIn5
{}
undefined
```

- `{ id: sigla }` **rinomina**: prende la chiave `id` ma la mette in una costante che si
  chiama `sigla`. Attenzione all'ordine: a sinistra dei due punti il nome nella scheda, a
  destra il nome nuovo.
- `{ mani = {} }` dà un **valore predefinito**: se la chiave `mani` manca, la costante vale
  `{}`. È lo stesso servizio che ieri ti rendeva `?? {}`.
- `{ data }` per una chiave che non c'è dà semplicemente `undefined`, come il punto.

### Nei parametri di una funzione

La destrutturazione dà il meglio di sé nei parametri. Una funzione che riceve una voce
ma ne usa solo due campi può dichiararlo subito, nella prima riga:

```js prova
function etichetta({ id, versi }) {
  return `${id} (${versi} vv.)`;
}
const voce = { id: "AuIn4", titolo: "Il ritorno", versi: 9 };
console.log(etichetta(voce));
```

```text
AuIn4 (9 vv.)
```

Chi chiama la funzione le passa la voce intera, come sempre; la funzione, ricevendola, la
spacchetta. Il vantaggio è la leggibilità: dalla firma si vede subito di quali campi la
funzione ha bisogno.

## 2. La destrutturazione degli array

La stessa idea funziona con gli array, ma con le **quadre**, e conta la **posizione**
invece del nome:

```js prova
const fasi = ["Tc", "tb0", "tb1", "T1"];
const [critica, prima] = fasi;
console.log(critica, prima);

const [chiave, valore] = ["pen1", 6];
console.log(`${chiave} = ${valore}`);
```

```text
Tc tb0
pen1 = 6
```

Il primo nome riceve l'elemento 0, il secondo l'elemento 1; gli altri elementi si
ignorano. La seconda forma, con una coppia `[chiave, valore]`, è proprio quella che usi
con `Object.entries`.

## 3. Lo spread `...`: aprire e ricomporre

Tre puntini davanti a un array o a un oggetto lo **aprono**, spargendo il contenuto nel
punto in cui lo scrivi (*spread* vuol dire «spargere»).

Con gli array serve a unire elenchi e a farne copie:

```js prova
const specimen = ["AuIn1", "AuIn2", "AuIn3"];
const didattici = ["Esempio1"];

const tutti = [...specimen, ...didattici];
console.log(tutti);

const copia = [...specimen];
copia.push("AuIn4");
console.log(copia);
console.log(specimen);
```

```text
["AuIn1", "AuIn2", "AuIn3", "Esempio1"]
["AuIn1", "AuIn2", "AuIn3", "AuIn4"]
["AuIn1", "AuIn2", "AuIn3"]
```

`[...specimen, ...didattici]` costruisce un array nuovo con dentro gli elementi del primo
e poi quelli del secondo. `[...specimen]` costruisce un array nuovo con gli stessi
elementi: una **copia**. Aggiungere alla copia non tocca l'originale.

Con gli oggetti lo spread si scrive fra graffe e copia tutte le coppie chiave-valore:

```js prova
const voce = { id: "AuIn4", data: "18 Ottobre 1931", versi: 9 };

const arricchita = { ...voce, totale: 7 };
console.log(arricchita);

const corretta = { ...voce, data: "18 ottobre 1931" };
console.log(corretta);
console.log(voce);
```

```text
{ id: "AuIn4", data: "18 Ottobre 1931", versi: 9, totale: 7 }
{ id: "AuIn4", data: "18 ottobre 1931", versi: 9 }
{ id: "AuIn4", data: "18 Ottobre 1931", versi: 9 }
```

- `{ ...voce, totale: 7 }`: un oggetto **nuovo** con tutti i campi di `voce` e in più
  `totale`.
- `{ ...voce, data: "..." }`: quando una chiave compare due volte, **vince l'ultima**.
  Così si ottiene una copia con un campo cambiato.
- La terza riga mostra che `voce` è rimasta com'era.

È lo schema dell'ultimo esercizio di oggi: produrre una versione arricchita di una voce
**senza toccare l'originale**. Perché ci tenga tanto lo vedi nel prossimo paragrafo.

## 4. Due nomi, una scheda sola

Questo è il punto più importante della lezione, e la causa di molti errori difficili da
trovare. Guarda:

```js prova
const voce = { id: "AuIn4", versi: 9 };
const altra = voce;
altra.versi = 10;
console.log(voce.versi);
```

```text
10
```

Hai cambiato `altra`, ed è cambiata anche `voce`. Perché? Perché `const altra = voce`
**non copia** l'oggetto. Un oggetto, in JavaScript, sta in un posto solo della memoria; una
variabile non lo contiene, lo **indica**. `const altra = voce` crea un secondo nome che
indica **la stessa scheda**. Due etichette, una scheda: qualunque cosa scrivi sulla scheda
passando da un'etichetta la vedi anche dall'altra.

Con i numeri e le stringhe questo problema non esiste, perché non si possono modificare
(`"Tb0".toLowerCase()` produce una stringa nuova, non cambia quella vecchia). Esiste con
tutto ciò che si può modificare: oggetti e array.

La stessa cosa succede quando passi un oggetto a una funzione. La funzione riceve un nome
in più per **la stessa scheda**: se la modifica, modifica la scheda di chi l'ha chiamata.

```js prova
function segnaTotale(voce) {
  voce.totale = voce.interventi.add + voce.interventi.del;
  return voce;
}
const catalogo = [{ id: "AuIn4", interventi: { add: 4, del: 3 } }];
segnaTotale(catalogo[0]);
console.log(catalogo[0]);
```

```text
{ id: "AuIn4", interventi: { add: 4, del: 3 }, totale: 7 }
```

La funzione doveva solo calcolare un totale, e invece ha scritto dentro il catalogo. In
un programma piccolo te ne accorgi; in una pagina con un catalogo, un grafico e un filtro
che usano gli stessi dati, è il genere di errore per cui il grafico cambia «da solo» dopo
un clic sul filtro. La regola che seguiremo in tutto il corso è: **una funzione che riceve
dei dati non li modifica; se deve produrre qualcosa di diverso, restituisce un oggetto
nuovo**. Con lo spread è facile: `return { ...voce, totale: ... }`.

Anche `===` risente di questa natura degli oggetti: confronta se due nomi indicano **la
stessa scheda**, non se due schede hanno lo stesso contenuto.

```js prova
const a = { id: "AuIn4" };
const b = { id: "AuIn4" };
const c = a;
console.log(a === b);
console.log(a === c);
```

```text
false
true
```

`a` e `b` sono due schede diverse con lo stesso contenuto: per `===` sono diverse. `a` e
`c` sono la stessa scheda. (I test del corso, per confrontare i contenuti, usano un
confronto «profondo» che guarda dentro gli oggetti: per questo `uguale` funziona anche
con oggetti e array.)

> **Copia superficiale.** Lo spread copia **un livello solo**. In `{ ...voce }` le chiavi
> sono nuove, ma se il valore di una chiave è un oggetto o un array (come `fasi` o
> `interventi`), la copia e l'originale indicano **lo stesso** oggetto interno. Finché
> non modifichi gli oggetti interni, non importa; se ti serve modificarli, copia anche
> quelli: `{ ...voce, interventi: { ...voce.interventi, add: 5 } }`.

## 5. Le funzioni sono valori

Prima di `map` e `filter` serve un'idea nuova. Una funzione, in JavaScript, è un valore
come un altro: si può mettere in una costante, si può mettere in un array, e soprattutto
**si può passare a un'altra funzione**.

```js prova
const titoloDi = voce => voce.titolo;
console.log(typeof titoloDi);
console.log(titoloDi({ id: "AuIn2", titolo: "Amore" }));

function applica(funzione, valore) {
  return funzione(valore);
}
console.log(applica(titoloDi, { id: "AuIn4", titolo: "Il ritorno" }));
```

```text
function
Amore
Il ritorno
```

`titoloDi` è una funzione freccia (settimana 1) messa in una costante. `applica` riceve
**una funzione** come primo argomento e la chiama sul secondo. Nota che passando
`titoloDi` ad `applica` non si scrivono le parentesi: `titoloDi` è la funzione,
`titoloDi(...)` sarebbe il suo risultato.

Una funzione passata a un'altra perché la chiami si dice **callback** (letteralmente
«richiamata»). `map`, `filter` e quasi tutto il resto della settimana funzionano così:
tu dai la callback, cioè il «che cosa fare con ogni voce»; il metodo si occupa del ciclo.

Un promemoria sulle funzioni freccia, perché qui le userai di continuo:

- `voce => voce.titolo`: un parametro, e il risultato dell'espressione dopo `=>` viene
  restituito da solo, senza `return`;
- `(a, b) => a + b`: con più parametri servono le parentesi;
- `voce => { return voce.titolo; }`: con le graffe il corpo è un blocco, e il `return`
  diventa **obbligatorio**;
- `voce => ({ id: voce.id })`: per restituire un oggetto senza `return` lo si mette fra
  parentesi tonde, altrimenti le sue graffe verrebbero lette come quelle di un blocco.

## 6. `map`: una cosa per ogni voce

`array.map(callback)` chiama la callback su **ogni elemento** e raccoglie i risultati in
un **array nuovo**, della stessa lunghezza, nello stesso ordine. L'array di partenza non
cambia.

```js prova
const catalogo = [
  { id: "AuIn1", titolo: "Un triste canto, un dolce e triste canto", versi: 18, didattico: false },
  { id: "AuIn3", titolo: "A una ballerina di tango", versi: 20, didattico: false },
  { id: "AuIn4", titolo: "Il ritorno", versi: 9, didattico: false },
  { id: "Esempio1", titolo: "Novembre", versi: 12, didattico: true },
];
const ids = catalogo.map(voce => voce.id);
console.log(ids);
console.log(catalogo.map(voce => voce.versi));
console.log(catalogo.map(({ id, versi }) => `${id}: ${versi}`));
```

```text
["AuIn1", "AuIn3", "AuIn4", "Esempio1"]
[18, 20, 9, 12]
["AuIn1: 18", "AuIn3: 20", "AuIn4: 9", "Esempio1: 12"]
```

Leggi `catalogo.map(voce => voce.id)` così: «per ogni voce del catalogo, prendi il suo
id». La terza riga usa la destrutturazione nel parametro: `({ id, versi }) => ...` riceve
ogni voce e ne tira fuori due campi. Le parentesi tonde intorno alle graffe sono
obbligatorie.

Senza `map` avresti scritto:

```js
const ids = [];
for (const voce of catalogo) {
  ids.push(voce.id);
}
```

Fa la stessa cosa. `map` non è più potente del ciclo: è più **dichiarativo**, cioè dice
*che cosa* vuoi (un array di id) invece di *come* costruirlo passo per passo. Quando lo
leggi, sai già prima di guardare la callback che il risultato avrà tanti elementi quanti
il catalogo.

`map` funziona su qualsiasi array, anche su quelli annidati in una voce:

```js prova
const voce = {
  id: "AuIn2",
  fasi: [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "tb0" }, { id: "txt-2", sigla: "tb1" }],
};
const sigle = voce.fasi.map(fase => fase.sigla);
console.log(sigle);
console.log(sigle.join(" → "));
```

```text
["Tc", "tb0", "tb1"]
Tc → tb0 → tb1
```

> **L'errore tipico: il `return` dimenticato.** Se scrivi la callback con le graffe e
> dimentichi `return`, la funzione restituisce `undefined` a ogni giro, e `map` raccoglie
> una fila di `undefined`. Nessun messaggio d'errore: solo un risultato sbagliato.

```js prova
const fasi = [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "tb0" }];
console.log(fasi.map(fase => { fase.sigla; }));
console.log(fasi.map(fase => { return fase.sigla; }));
```

```text
[undefined, undefined]
["Tc", "tb0"]
```

Se vedi un array pieno di `undefined` dopo un `map`, il primo sospetto è questo.

**Prova tu.** Nel riquadro del catalogo, aggiungi una riga che con `map` produca le
etichette `"AuIn1 · Un triste canto, un dolce e triste canto"`, `"AuIn3 · A una ballerina
di tango"` e così via.

## 7. `filter`: solo alcune voci

`array.filter(callback)` chiama la callback su ogni elemento e **tiene solo quelli** per
cui la callback restituisce un valore vero. Il risultato è un array nuovo, di solito più
corto, con gli elementi nello stesso ordine.

```js prova
const catalogo = [
  { id: "AuIn1", titolo: "Un triste canto, un dolce e triste canto", versi: 18, didattico: false },
  { id: "AuIn3", titolo: "A una ballerina di tango", versi: 20, didattico: false },
  { id: "AuIn4", titolo: "Il ritorno", versi: 9, didattico: false },
  { id: "Esempio1", titolo: "Novembre", versi: 12, didattico: true },
];
const lunghi = catalogo.filter(voce => voce.versi > 15);
console.log(lunghi.length);
console.log(lunghi[0].titolo);

const didattici = catalogo.filter(voce => voce.didattico);
console.log(didattici);

console.log(catalogo.filter(voce => voce.versi > 100));
```

```text
2
Un triste canto, un dolce e triste canto
[{ id: "Esempio1", titolo: "Novembre", versi: 12, didattico: true }]
[]
```

- La callback di `filter` è una **domanda** a cui rispondere sì o no: «questa voce ha più
  di 15 versi?». Si chiama anche **predicato**.
- `voce => voce.didattico` va bene così, senza `=== true`: il valore del campo è già un
  booleano.
- Se nessuna voce passa il filtro, il risultato è un array vuoto `[]`, non un errore e
  non `undefined`.
- `filter` restituisce **le voci stesse**, non delle copie: `lunghi[0]` e `catalogo[0]`
  sono la stessa scheda (paragrafo 4).

Per tenere le voci per cui una condizione è **falsa** si usa `!`:
`catalogo.filter(voce => !voce.didattico)` tiene solo gli specimen.

> **Perché «più di 15» e non «almeno 15».** `>` esclude il 15, `>=` lo include. Quando la
> consegna dice «almeno» (come nel terzo esercizio), serve `>=`. I test lo controllano con
> un componimento che ha esattamente il numero di versi indicato.

## 8. Una catena: prima `filter`, poi `map`

Siccome `filter` e `map` restituiscono un array, si possono mettere in fila: il risultato
del primo diventa l'array su cui lavora il secondo.

```js prova
const catalogo = [
  { id: "AuIn1", titolo: "Un triste canto, un dolce e triste canto", versi: 18, didattico: false },
  { id: "AuIn3", titolo: "A una ballerina di tango", versi: 20, didattico: false },
  { id: "AuIn4", titolo: "Il ritorno", versi: 9, didattico: false },
  { id: "Esempio1", titolo: "Novembre", versi: 12, didattico: true },
];
const titoliBrevi = catalogo
  .filter(voce => voce.versi < 15)
  .map(voce => voce.titolo);
console.log(titoliBrevi);
```

```text
["Il ritorno", "Novembre"]
```

Si legge dall'alto in basso, come una ricetta: prendi il catalogo; tieni le voci con meno
di 15 versi; di queste prendi il titolo. Mettere ogni passo su una riga sua, cominciando
con il punto, è la convenzione: a JavaScript non importa, a chi legge molto.

L'ordine dei passi conta. Qui prima si filtra e poi si trasforma, perché il filtro ha
bisogno del campo `versi`, che dopo il `map` non ci sarebbe più (resterebbero solo i
titoli).

> **Se vieni da Python.** `map` e `filter` fanno quello che in Python fa la *list
> comprehension* ([settimana 2, giorno 5](https://luciano-longo77.github.io/corso-python-filologia/#01-fondamenti/giorno-5)):
> `[v["titolo"] for v in catalogo if v["versi"] < 15]` è la catena qui sopra. In Python
> la condizione e la trasformazione stanno in un'unica espressione; in JavaScript sono due
> passi separati, nell'ordine in cui avvengono. Python ha anche `map()` e `filter()` come
> funzioni, ma si usano poco; in JavaScript invece sono il modo normale di lavorare.

## 9. Nel tuo codice

Nella pagina
[tools/4-vocabolario-skos.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/4-vocabolario-skos.html#L54-L57)
del repository `castello-anima-TEI-IA`, la funzione `render` mostra i concetti del
vocabolario SKOS divisi per asse. Le righe 54, 55 e 57 sono tre `filter`:

```js
    const cons=d.concepts.filter(c=>c.scheme===sch);
    const roots=cons.filter(c=>!c.broader), kids=c=>cons.filter(x=>x.broader===c.id);
    const match=c=>!q||[c.pref,c.notation,c.definition,c.id].some(v=>(v||"").toLowerCase().includes(q));
    const visible=cons.filter(match);
```

- Riga 54: `d.concepts` è un array di oggetti, uno per concetto. `filter` tiene quelli il
  cui campo `scheme` è uguale all'asse `sch` che si sta disegnando: «i concetti di
  quest'asse».
- Riga 55, prima parte: dei concetti dell'asse, tiene quelli **senza** `broader`, cioè
  senza un concetto più generale: sono le radici della gerarchia. `!c.broader` è vero
  quando `broader` manca (`undefined`) o è vuoto: è il `!` del paragrafo 7.
- Riga 55, seconda parte: dopo la virgola, nella stessa riga, si definisce un'altra
  costante, `kids`, che è una **funzione**: dato un concetto `c`, restituisce i concetti
  che hanno `c` come `broader`, cioè i suoi figli. È il paragrafo 5: una funzione messa in
  una costante, da chiamare dopo (`kids(r)`).
- Riga 56: un'altra funzione in una costante, `match`, che risponde sì o no alla domanda
  «questo concetto corrisponde a ciò che l'utente ha scritto nella casella di ricerca?».
  Usa `some`, che vediamo domani.
- Riga 57: `cons.filter(match)`. Qui la callback non è scritta sul momento: è la
  funzione `match`, passata per nome, senza parentesi. È esattamente `applica(titoloDi,
  ...)` del paragrafo 5.

Il codice è corretto e compatto. Per leggerlo meglio, la prima cosa da fare sarebbe
mettere `kids` su una riga sua: due dichiarazioni separate da una virgola sulla stessa
riga sono facili da non vedere. E nomi come `cons`, `c`, `x` funzionano finché il codice
è fresco; `concetti`, `concetto`, `figlio` si capirebbero anche fra sei mesi.

## 10. Gli esercizi di oggi

Sezione `G2` di `esercizi.js`. Da oggi le funzioni ricevono il **catalogo intero**: nei
test è il `CATALOGO` di [`dati/catalogo.js`](../../dati/catalogo.js), le sette voci. Tieni
aperto quel file per controllare i risultati attesi.

### Esercizio 1 · `titoli`

L'array dei titoli, nell'ordine del catalogo. Una riga con `map`.

<details>
<summary>Suggerimento</summary>

```js
  return catalogo.map(voce => ___);
```
</details>

### Esercizio 2 · `soloSpecimen`

Le voci che **non** sono didattiche, cioè gli specimen. Restituisce le voci intere, non
gli id. Una riga con `filter`.

<details>
<summary>Suggerimento</summary>

La callback deve rispondere `true` per le voci con `didattico` falso: usa `!`.

```js
  return catalogo.filter(voce => ___);
```
</details>

### Esercizio 3 · `piuLunghi`

Gli **id** delle voci con **almeno** `minimo` versi. Con `minimo` uguale a 20 il risultato
è `["AuIn2_2", "AuIn3", "AuIn5"]`: AuIn3 ha esattamente 20 versi e deve esserci. Una
catena: prima `filter`, poi `map`.

<details>
<summary>Suggerimento 1</summary>

```js
  return catalogo
    .filter(voce => voce.versi ___ minimo)
    .map(voce => ___);
```
</details>

<details>
<summary>Suggerimento 2</summary>

Il confronto è `>=` («almeno»), la trasformazione `voce.id`. Con la destrutturazione
nei parametri: `.filter(({ versi }) => versi >= minimo).map(({ id }) => id)`.
</details>

### Esercizio 4 · `conTotale`

Riceve una voce e restituisce una **copia** con in più la proprietà `totale`, il numero
totale degli interventi. Per calcolarlo usa la tua `totaleInterventi` di ieri: le funzioni
dello stesso file si chiamano fra loro. L'oggetto ricevuto non deve cambiare: i test
controllano che non abbia ricevuto la proprietà `totale` e che il risultato sia un
oggetto nuovo.

<details>
<summary>Suggerimento 1</summary>

Rileggi il paragrafo 3: `{ ...voce, chiave: valore }` costruisce un oggetto nuovo con
tutti i campi di `voce` più uno.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  return { ...voce, totale: totaleInterventi(voce) };
```

Se il test di `conTotale` è ○ (da fare) anche dopo che l'hai scritto, controlla
`totaleInterventi`: se è ancora da fare, `conTotale` la chiama e si ferma lì.
</details>

### Verificare

Pagina di [verifica](../../verifica.html), **Settimana 2 · Array e oggetti**, **giorno 2**,
**Verifica**. Se un test di `piuLunghi` fallisce con «atteso `["AuIn2_2", "AuIn3",
"AuIn5"]`, ottenuto `["AuIn2_2", "AuIn5"]`», il confronto è `>` invece di `>=`.

## 11. Verifica e diario

1. Che cosa contiene `nome` dopo `const { titolo: nome } = { id: "AuIn2", titolo: "Amore" }`?
2. Dopo `const a = [1, 2]; const b = a; b.push(3);`, quanti elementi ha `a`? E se avessi
   scritto `const b = [...a];`?
3. Quanti elementi ha il risultato di `catalogo.map(...)`, se il catalogo ne ha sette? E
   quello di `catalogo.filter(...)`?
4. Perché `fasi.map(fase => { fase.sigla })` dà un array di `undefined`?

<details>
<summary>Risposte</summary>

1. `"Amore"`: la chiave `titolo` viene messa in una costante che si chiama `nome`.
2. Tre: `b` e `a` indicano lo stesso array. Con `[...a]`, `b` è una copia, e `a` resta
   con due elementi.
3. `map` ne restituisce sempre sette, uno per voce. `filter` da zero a sette, secondo
   quante voci passano il filtro.
4. Perché con le graffe il corpo della funzione freccia è un blocco, e senza `return` la
   funzione restituisce `undefined`. Si corregge con `fase => fase.sigla` oppure
   `fase => { return fase.sigla; }`.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 2 · G2».
