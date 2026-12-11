# Settimana 2 · Giorno 5 · JSON, e il catalogo in tabella

**Tempo:** circa un'ora: 20 minuti di lettura e prove, 35 di mini-progetto, 5 per il diario.

**Alla fine di oggi saprai:**
- che cos'è **JSON**, il formato di testo con cui i programmi si scambiano array e oggetti, e in che cosa differisce da un oggetto JavaScript;
- trasformare dati in testo con `JSON.stringify` e testo in dati con `JSON.parse`, e riconoscere i loro errori;
- distinguere un array da un oggetto con `Array.isArray`;
- costruire, con tutto quello che hai imparato nella settimana, una **tabella Markdown** e un **riepilogo** del catalogo;
- leggere `build/catalogo.py` accanto alla sua versione JavaScript, riga per riga.

L'ultimo giorno della settimana ha due parti. Nella prima impari JSON, l'ultimo pezzo
che manca per lavorare con i dati: è il formato di `catalogo.json`, ed è il formato in
cui, dalla settimana 5, caricherai i dati nella pagina. Nella seconda metti insieme tutto
in un mini-progetto: la tabella del catalogo degli autografi, la stessa che il tuo script
Python `build/catalogo.py` produce per la documentazione dell'edizione.

---

## 1. Che cos'è JSON

Nella cartella [`dati/`](../../dati/) ci sono due file con lo stesso contenuto:
`catalogo.js` e `catalogo.json`. Aprili tutti e due in VS Code e confrontali. Sono quasi
identici. `catalogo.js` comincia con `export const CATALOGO = [` ed è un pezzo di
**codice** JavaScript: un modulo che un altro file importa. `catalogo.json` comincia
direttamente con `[` ed è **testo** in un formato che si chiama JSON (*JavaScript Object
Notation*, notazione a oggetti di JavaScript).

JSON è nato copiando la scrittura degli array e degli oggetti di JavaScript, ma è
diventato un formato **indipendente dal linguaggio**: lo leggono e lo scrivono Python, R,
oXygen, qualsiasi servizio web. È il modo standard in cui i programmi si passano dati
strutturati. Il catalogo è in JSON perché lo può produrre uno script Python e lo può
leggere una pagina web.

Le regole di JSON sono più severe di quelle di JavaScript:

- le **chiavi** vanno sempre fra virgolette **doppie**: `"id": "AuIn2"`, mai `id: "AuIn2"`;
- le **stringhe** vanno fra virgolette doppie, mai semplici;
- **niente virgola** dopo l'ultimo elemento di un array o di un oggetto;
- i valori possibili sono solo: stringhe, numeri, `true`, `false`, `null`, array e
  oggetti. Niente `undefined`, niente funzioni, niente `Map` o `Set`;
- **niente commenti**.

Un oggetto JavaScript è codice, e ha tutte le comodità del codice. Un testo JSON è un
documento di dati, rigido, perché deve poter essere letto senza ambiguità da qualunque
programma.

## 2. Dai dati al testo: `JSON.stringify`

`JSON.stringify(valore)` trasforma un valore JavaScript in una **stringa** JSON:

```js prova
const voce = { id: "AuIn4", titolo: "Il ritorno", versi: 9, mani: { pen2: 1, pen1: 6 } };
const testo = JSON.stringify(voce);
console.log(testo);
console.log(typeof testo);
console.log(testo.length);
```

```text
{"id":"AuIn4","titolo":"Il ritorno","versi":9,"mani":{"pen2":1,"pen1":6}}
string
73
```

Il risultato è una stringa, tutta su una riga, senza spazi: comoda per un programma,
faticosa per un essere umano. Per un testo leggibile si passano altri due argomenti: il
secondo (qui `null`, che vuol dire «nessuna trasformazione speciale») e il terzo, il
numero di spazi del rientro:

```js prova
const voce = { id: "AuIn4", versi: 9, fasi: [{ id: "txt-c", sigla: "Tc" }], mani: { pen2: 1, pen1: 6 } };
console.log(JSON.stringify(voce, null, 2));
```

```text
{
  "id": "AuIn4",
  "versi": 9,
  "fasi": [
    {
      "id": "txt-c",
      "sigla": "Tc"
    }
  ],
  "mani": {
    "pen2": 1,
    "pen1": 6
  }
}
```

È esattamente la forma di `catalogo.json`. Quando scrivi un file JSON che finirà in un
repository, usa sempre il rientro: le differenze fra due versioni (il `git diff`) si
leggono riga per riga.

Che cosa succede ai valori che JSON non conosce? Spariscono, o diventano qualcos'altro,
**senza errori**:

```js prova
const dati = {
  id: "AuIn5",
  note: undefined,
  sigle: new Set(["Tc", "tb0"]),
  gruppi: new Map([["Busta II", ["AuIn5"]]]),
};
console.log(JSON.stringify(dati));
console.log(JSON.stringify([...dati.sigle]));
console.log(JSON.stringify([...dati.gruppi]));
```

```text
{"id":"AuIn5","sigle":{},"gruppi":{}}
["Tc","tb0"]
[["Busta II",["AuIn5"]]]
```

La chiave con `undefined` è sparita del tutto; il `Set` e la `Map` sono diventati oggetti
vuoti `{}`, cioè il loro contenuto è **perso**. Se devi salvare un `Set` o una `Map`,
trasformali prima in array con lo spread, come nelle ultime due righe.

## 3. Dal testo ai dati: `JSON.parse`

`JSON.parse(testo)` fa il contrario: legge una stringa JSON e costruisce i valori
JavaScript corrispondenti.

```js prova
const testo = '[{"id": "AuIn1", "versi": 18}, {"id": "AuIn3", "versi": 20}]';
const catalogo = JSON.parse(testo);
console.log(catalogo);
console.log(catalogo.length);
console.log(catalogo[1].versi + 1);
```

```text
[{ id: "AuIn1", versi: 18 }, { id: "AuIn3", versi: 20 }]
2
21
```

La stringa è scritta fra apici semplici perché contiene virgolette doppie: è il modo più
comodo di scrivere del JSON dentro il codice. Il risultato è un array vero, con oggetti
veri: `catalogo[1].versi` è il numero 20, non la stringa `"20"`, e ci puoi fare i conti.
Da qui in poi puoi usare `map`, `filter` e tutto il resto.

### Quando il testo non è JSON valido

Se il testo viola una regola, `JSON.parse` lancia un `SyntaxError` e si ferma. I due
errori più comuni sono le virgolette semplici e la virgola finale, entrambi permessi in
JavaScript ma non in JSON:

```js prova errore
JSON.parse("{'id': 'AuIn1'}");
```

```text
✗ SyntaxError: Expected property name or '}' in JSON at position 1 (line 1 column 2)
```

```js prova errore
JSON.parse('{"id": "AuIn1", "versi": 18,}');
```

```text
✗ SyntaxError: Expected double-quoted property name in JSON at position 28 (line 1 column 29)
```

I messaggi dicono **dove** il problema è stato notato: *position* è il numero del
carattere (contando da 0), *line* e *column* la riga e la colonna (contando da 1). Nel
primo caso, al carattere 1, subito dopo la graffa, il parser si aspettava una chiave fra
virgolette doppie («expected property name») e ha trovato un apice. Nel secondo, dopo
l'ultima virgola si aspettava un'altra chiave («expected double-quoted property name») e
ha trovato la graffa chiusa. Il testo esatto dei messaggi cambia un poco da un browser
all'altro; la posizione è l'informazione che conta.

> **Se vieni da Python.** `JSON.stringify` e `JSON.parse` sono `json.dumps` e
> `json.loads` ([settimana 4, giorno 4](https://luciano-longo77.github.io/corso-python-filologia/#03-file-e-dati/giorno-4)), e il
> terzo argomento di `stringify` è l'`indent=2` di `dumps`. I tipi si corrispondono così:
> oggetto ↔ `dict`, array ↔ `list`, `null` ↔ `None`, `true`/`false` ↔ `True`/`False`. Una
> differenza: Python con un `set` lancia un `TypeError` («not JSON serializable»),
> JavaScript invece lo trasforma in silenzio in `{}`. È più comodo, ma ti lascia scoprire
> la perdita solo dopo.

### Controllare la forma: `Array.isArray`

Un testo può essere JSON perfettamente valido e non essere quello che ti aspetti: un
oggetto solo invece di un elenco, per esempio. Prima di fare `map` su ciò che hai letto,
conviene controllare che sia davvero un array. `typeof` non basta (per lui un array è un
`"object"`, giorno 1); serve `Array.isArray`:

```js prova
console.log(Array.isArray([1, 2]));
console.log(Array.isArray({ id: "AuIn1" }));
console.log(Array.isArray(JSON.parse('{"id": "AuIn1"}')));
```

```text
true
false
false
```

Se la forma è sbagliata, la cosa giusta è fermarsi subito con un errore chiaro (lo
`throw new Error(...)` della settimana 1), invece di lasciare che il programma prosegua e
si rompa tre funzioni più in là con un messaggio incomprensibile. È il primo esercizio di
oggi.

> **Una copia completa.** `JSON.parse(JSON.stringify(dati))` produce una copia **profonda**
> dei dati, a tutti i livelli (ricordi che lo spread copiava un livello solo?). Lo trovi
> spesso nel codice, ma perde tutto ciò che JSON non conosce. Oggi esiste un modo
> apposta, `structuredClone(dati)`, che copia anche `Map` e `Set`.

## 4. Nel tuo codice

JSON è dappertutto nei tuoi strumenti. Due esempi da `manink-manoscritti`.

In
[src/manink/modelli/rapporto.html](https://github.com/luciano-longo77/manink-manoscritti/blob/main/src/manink/modelli/rapporto.html#L97),
riga 97:

```js
$("#parametri").textContent = JSON.stringify(D.metadati.parametri, null, 1);
```

I parametri dell'analisi vengono mostrati nella pagina come testo JSON con rientro di uno
spazio: un modo rapido per far vedere un oggetto a una persona. Nota che il risultato va
in `textContent`, non in `innerHTML`: il testo viene mostrato così com'è, anche se
contenesse caratteri come `<`. La settimana prossima vedrai perché è la scelta sicura.

In
[web/index.html](https://github.com/luciano-longo77/manink-manoscritti/blob/main/web/index.html#L348-L349),
righe 348–349:

```js
  try { sorgenti = JSON.parse($("#manink-sorgenti").textContent); }
  catch (e) { throw new Error("il file della pagina è incompleto o danneggiato: scarica di nuovo manink.html"); }
```

La pagina contiene, dentro un elemento `<script type="application/json">`, il codice
sorgente di `manink` in JSON (un oggetto: percorso del file → testo del file). La riga
348 lo legge con `JSON.parse`. `try { ... } catch (e) { ... }` (lo impari nella settimana
5) vuol dire: «prova a eseguire il primo blocco; se lancia un errore, invece di fermarti
esegui il secondo». E il secondo blocco lancia a sua volta un errore, ma con un messaggio
che spiega all'utente che cosa fare. È la stessa idea del primo esercizio di oggi:
sostituire un `SyntaxError` tecnico con un messaggio che dice qual è il problema vero.

## 5. Mini-progetto: il catalogo in tabella

Il tuo script Python `build/catalogo.py` legge i file TEI dell'edizione e produce una
tabella Markdown, `documentation/08-catalogo-autografi.md`: una riga per componimento,
con sigla, titolo, anno, segnatura, dimensioni, versi e stratigrafie. Oggi costruisci la
stessa cosa in JavaScript, partendo dal catalogo. (Dai file TEI ci arriveremo nella
settimana 4: per ora i dati sono già estratti.)

La tabella che vuoi ottenere ha sette colonne: sigla, titolo, data, versi, stratigrafie,
luoghi d'apparato, interventi. Le **stratigrafie**, come in `catalogo.py`, sono le fasi
**esclusa** l'edizione critica `txt-c`: per AuIn2, che ha cinque fasi, sono quattro.

Il lavoro è diviso in tre funzioni, più un controllo d'ingresso:

1. `leggiCatalogo(testo)`: legge il JSON e controlla che sia un elenco;
2. `rigaTabella(voce)`: una riga della tabella;
3. `tabellaMarkdown(catalogo)`: tutta la tabella, ordinata per sigla;
4. `riepilogo(catalogo)`: un oggetto con i numeri d'insieme del corpus.

Nel file degli esercizi trovi già pronte due cose: la costante `INTESTAZIONE`, con le due
righe d'intestazione della tabella, e la funzione `stratigrafie(voce)` (non esportata:
serve solo dentro il file), che conta le fasi diverse da `txt-c` con `filter` e `length`.
Leggile prima di cominciare.

Ecco il cuore di `rigaTabella`, provato su una voce:

```js prova
function stratigrafie(voce) {
  return voce.fasi.filter(fase => fase.id !== "txt-c").length;
}
const voce = {
  id: "AuIn4", titolo: "Il ritorno", data: "18 Ottobre 1931", versi: 9, luoghi: 7,
  fasi: [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "tb0" },
         { id: "txt-2", sigla: "tb1" }, { id: "txt-3", sigla: "T1" }],
  interventi: { add: 4, del: 3 },
};
const celle = [voce.id, voce.titolo, voce.data, voce.versi, stratigrafie(voce), voce.luoghi, 7];
console.log(celle);
console.log(`| ${celle.join(" | ")} |`);
```

```text
["AuIn4", "Il ritorno", "18 Ottobre 1931", 9, 3, 7, 7]
| AuIn4 | Il ritorno | 18 Ottobre 1931 | 9 | 3 | 7 | 7 |
```

Il metodo è: metti le celle in un array, nell'ordine delle colonne, e uniscile con
`join(" | ")`; poi aggiungi `"| "` all'inizio e `" |"` alla fine. `join` trasforma da sé
i numeri in testo. Nell'esercizio, al posto di quel `7` scritto a mano per gli interventi,
userai la tua `totaleInterventi` del giorno 1.

**Prova tu.** Nel riquadro, cambia l'ordine degli elementi di `celle` e guarda come cambia
la riga. È così che, se un giorno vuoi una colonna in più (la collocazione, per esempio),
ti basta aggiungere un elemento all'array e una colonna all'intestazione.

Poi `tabellaMarkdown` mette insieme le righe: ordina il catalogo per id (con `toSorted`:
non deve cambiare l'ordine del catalogo ricevuto), trasforma ogni voce in una riga con
`map`, mette le due righe d'intestazione davanti e unisce tutto con `"\n"`, il carattere
«a capo». Per mettere l'intestazione davanti alle righe, lo spread del giorno 2:
`[...INTESTAZIONE, ...righe]`.

Con il catalogo del corso, il risultato è:

```text
| Sigla | Titolo | Data | Versi | Stratigrafie | Luoghi | Interventi |
|---|---|---|---:|---:|---:|---:|
| AuIn1 | Un triste canto, un dolce e triste canto | fra il 1930 e il 1932 | 18 | 5 | 6 | 7 |
| AuIn2 | Amore | 28 gennaio 1931 | 18 | 4 | 6 | 9 |
| AuIn2_2 | Questo triste crepuscolo | 28 gennaio 1931 | 48 | 2 | 23 | 7 |
| AuIn3 | A una ballerina di tango | 1931 | 20 | 3 | 5 | 12 |
| AuIn4 | Il ritorno | 18 Ottobre 1931 | 9 | 3 | 7 | 7 |
| AuIn5 | A una nuvola | 5 aprile 1932 | 28 | 5 | 18 | 62 |
| Esempio1 | Novembre | 14 novembre 1932 | 12 | 3 | 7 | 11 |
```

Puoi incollarla in un file `.md` e vederla come tabella in VS Code (anteprima Markdown:
Ctrl+Maiusc+V, su Mac Cmd+Maiusc+V) o su GitHub. La seconda riga d'intestazione, con
`---:`, dice a Markdown di allineare a destra le colonne dei numeri.

Già questa tabella fa vedere cose che i file, uno per uno, nascondono: AuIn5 ha 62
interventi su 28 versi, più del doppio di qualsiasi altro componimento; AuIn2_2 ha 23
luoghi d'apparato ma solo due stratigrafie. È il genere di osservazione da cui partirà una
visualizzazione.

L'ultima funzione, `riepilogo`, raccoglie i numeri d'insieme in un oggetto: quanti
componimenti, quanti manoscritti diversi (le collocazioni distinte: un `Set`), quanti
versi in tutto (la tua `totaleVersi`), quale componimento ha più fasi, e gli interventi
per mano (la tua `interventiPerMano`). Per gli specimen:

```text
{ componimenti: 6, manoscritti: 5, versi: 141, piuFasi: "AuIn1", mani: { pen1: 31, pen2: 12 } }
```

Sei componimenti in cinque manoscritti, perché AuIn2 e AuIn2_2 sono due carte dello
stesso autografo, con la stessa collocazione: è il gruppo che hai costruito ieri con la
`Map`.

## 6. Lettura guidata: `catalogo.py` e la sua versione JavaScript

Mettiamo a confronto lo script Python con quello che hai appena progettato. In
[build/catalogo.py](https://github.com/luciano-longo77/bertolucci-scartafacci-TEI-edition/blob/main/build/catalogo.py#L52-L69)
(bertolucci-scartafacci-TEI-edition), righe 52–54, la fine della funzione `scheda`:

```python
    stratigrafie = sum(1 for w in r.iter(T + "witness") if (w.get(XML_ID) or "") != "txt-c")
    return dict(sigla=sigla, titolo=titolo, segnatura=segnatura,
                anno=anno, dimensioni=dimensioni, versi=versi, stratigrafie=stratigrafie)
```

- Riga 52: conta i `<witness>` del file TEI il cui `xml:id` non è `txt-c`. `sum(1 for ...
  if ...)` somma un 1 per ogni elemento che passa la condizione: è un conteggio. In
  JavaScript, sull'array delle fasi del catalogo, è
  `voce.fasi.filter(fase => fase.id !== "txt-c").length`: la funzione `stratigrafie` che
  trovi pronta negli esercizi. `(w.get(XML_ID) or "")` è il valore di riserva per un
  `<witness>` senza `xml:id`: in JavaScript, `?? ""`.
- Righe 53–54: `dict(sigla=sigla, ...)` costruisce un dizionario. In JavaScript è un
  oggetto letterale, e quando la chiave e la variabile hanno lo stesso nome c'è perfino
  una scorciatoia: `{ sigla, titolo, segnatura }` vuol dire `{ sigla: sigla, titolo:
  titolo, segnatura: segnatura }`. È lo specchio della destrutturazione: lì le graffe
  spacchettano, qui impacchettano.

Righe 56–58, l'inizio di `genera_md`:

```python
def genera_md(schede):
    schede = sorted(schede, key=lambda s: s["sigla"])
    manoscritti = {s["segnatura"] for s in schede}
```

- Riga 57: `sorted(...)` restituisce una lista nuova ordinata per sigla, come `toSorted`.
  La `key=lambda s: s["sigla"]` dice «ordina secondo la sigla»; in JavaScript serve la
  funzione di confronto `(a, b) => a.id.localeCompare(b.id, "it")`. Una differenza
  sottile: Python confronta le stringhe per codice dei caratteri, come il `sort()` senza
  argomenti del giorno 4. Per sigle come `AuIn1`, `AuIn2_2` il risultato è lo stesso; per
  dei titoli non lo sarebbe.
- Riga 58: un **insieme** delle segnature, costruito con una *set comprehension*. Le
  segnature ripetute (AuIn2 e AuIn2_2) contano una volta sola: è il tuo
  `new Set(catalogo.map(voce => voce.collocazione))`, e la riga 63 ne usa la lunghezza,
  `len(manoscritti)`, che in JavaScript è `.size`.

Righe 66–69, una riga della tabella:

```python
    for s in schede:
        tei = f"[TEI](../specimen/{s['sigla']}.public.xml)"
        o.append(f"| {s['sigla']} | {s['titolo']} | {s['anno']} | {s['segnatura']} | "
                 f"{s['dimensioni']} | {s['versi']} | {s['stratigrafie']} | {tei} |")
```

Una f-string con tutte le celle separate da `|`, aggiunta alla lista `o` con `append`
(il `push` di JavaScript); alla fine (riga 76) `"\n".join(o)` unisce le righe. Tu hai
fatto la stessa cosa con un array di celle e `join(" | ")`, poi `join("\n")`: l'idea è
identica, cambia solo l'ordine delle parole (`"\n".join(o)` in Python,
`righe.join("\n")` in JavaScript).

Il lavoro è lo stesso nei due linguaggi, e non è un caso: **la logica dei dati non dipende
dal linguaggio**. Quello che cambia è dove gira il programma. Lo script Python gira sul tuo
computer o in GitHub Actions e scrive un file; la versione JavaScript può girare nella
pagina del lettore, e mostrare la tabella, ordinarla con un clic, filtrarla mentre si
scrive. È quello che farai la settimana prossima.

## 7. Ripasso della settimana

| Che cosa | Come si scrive | Giorno |
|---|---|---|
| un oggetto | `{ id: "AuIn2", versi: 18 }` | 1 |
| leggere un campo | `voce.titolo`, `voce["xml:id"]`, `voce[campo]` | 1 |
| un campo che può mancare | `voce.interventi?.add ?? 0` | 1 |
| chiavi, valori, coppie | `Object.keys`, `Object.values`, `Object.entries` | 1 |
| spacchettare | `const { id, versi } = voce;`, `const [a, b] = coppia;` | 2 |
| copiare e combinare | `[...a, ...b]`, `{ ...voce, totale: 7 }` | 2 |
| trasformare ogni elemento | `catalogo.map(voce => voce.id)` | 2 |
| tenerne solo alcuni | `catalogo.filter(voce => !voce.didattico)` | 2 |
| trovarne uno | `catalogo.find(voce => voce.id === id) ?? null` | 3 |
| almeno uno? tutti? | `some(...)`, `every(...)` | 3 |
| un totale | `catalogo.reduce((s, voce) => s + voce.versi, 0)` | 3 |
| ordinare senza toccare l'originale | `toSorted((a, b) => b.versi - a.versi)` | 4 |
| ordinare stringhe in italiano | `(a, b) => a.titolo.localeCompare(b.titolo, "it")` | 4 |
| senza doppioni | `[...new Set(array)]` | 4 |
| raggruppare | `new Map()`, `has`, `set`, `get(...).push(...)` | 4 |
| dati ↔ testo | `JSON.stringify(dati, null, 2)`, `JSON.parse(testo)` | 5 |

E le tre regole che valgono per tutto il corso:

1. **Una funzione non modifica i dati che riceve.** Se deve produrre qualcosa di diverso,
   costruisce un oggetto o un array nuovo (spread, `map`, `filter`, `toSorted`).
2. **Quando una cosa non c'è, restituisci `null`**, e decidi subito che cosa fare di
   `undefined` (`?.`, `??`).
3. **Prima di scegliere il metodo, chiediti che forma ha la risposta**: un elenco, un
   elemento, un sì o no, un totale.

## 8. Gli esercizi di oggi

Sezione `G5` di `esercizi.js`. Le funzioni del mini-progetto usano quelle dei giorni
precedenti (`totaleInterventi`, `totaleVersi`, `interventiPerMano`): se una di quelle è
ancora da fare, il test del mini-progetto resta ○.

### Esercizio 1 · `leggiCatalogo`

Riceve una stringa JSON e restituisce l'array delle voci. Se il testo non è JSON valido,
non fare niente di speciale: l'errore di `JSON.parse` (un `SyntaxError`) deve arrivare a
chi ha chiamato la funzione, e arriva da solo. Se invece è JSON valido ma **non è un
array**, lancia un `Error` con il messaggio esatto `"il catalogo deve essere un elenco"`.

<details>
<summary>Suggerimento 1</summary>

```js
  const dati = JSON.parse(testo);
  if (___) {
    throw new Error("il catalogo deve essere un elenco");
  }
  return dati;
```
</details>

<details>
<summary>Suggerimento 2</summary>

La condizione è `!Array.isArray(dati)`.
</details>

### Esercizio 2 · `rigaTabella`

Una riga della tabella: `"| AuIn2 | Amore | 28 gennaio 1931 | 18 | 4 | 6 | 9 |"`. Le
colonne, in ordine: id, titolo, data, versi, stratigrafie (con la funzione `stratigrafie`
già pronta), luoghi, interventi (con la tua `totaleInterventi`). Il metodo è quello del
riquadro del paragrafo 5.

<details>
<summary>Suggerimento</summary>

```js
  const celle = [voce.id, voce.titolo, voce.data, voce.versi,
                 stratigrafie(voce), voce.luoghi, totaleInterventi(voce)];
  return ___;
```

L'ultima riga unisce le celle con `" | "` e aggiunge `"| "` davanti e `" |"` in fondo:
un template literal con un `join` dentro.
</details>

### Esercizio 3 · `tabellaMarkdown`

La tabella completa: le due righe di `INTESTAZIONE`, poi una riga per voce in ordine
alfabetico di id, tutte unite con `"\n"`. Il catalogo ricevuto non deve cambiare ordine.

<details>
<summary>Suggerimento 1</summary>

Tre passi: ordinare (con `toSorted` e `localeCompare` sugli id), trasformare ogni voce in
riga (`map` con la tua `rigaTabella`), unire intestazione e righe e fare il `join`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  const righe = catalogo
    .toSorted((a, b) => a.id.localeCompare(b.id, "it"))
    .map(rigaTabella);
  return [...INTESTAZIONE, ...righe].join("\n");
```

`.map(rigaTabella)` passa la funzione per nome, senza parentesi, come la riga 57 del
vocabolario SKOS del giorno 2. Funziona perché `map` chiama la callback con la voce come
primo argomento, ed è proprio quello che `rigaTabella` si aspetta.
</details>

### Esercizio 4 · `riepilogo`

Restituisce un oggetto con cinque proprietà:

- `componimenti`: il numero delle voci;
- `manoscritti`: il numero delle collocazioni **diverse**;
- `versi`: il totale dei versi (la tua `totaleVersi`);
- `piuFasi`: l'id della voce con più fasi (a parità, la prima del catalogo), oppure
  `null` se il catalogo è vuoto;
- `mani`: gli interventi per mano (la tua `interventiPerMano`).

Con il catalogo vuoto il risultato deve essere
`{ componimenti: 0, manoscritti: 0, versi: 0, piuFasi: null, mani: {} }`.

<details>
<summary>Suggerimento 1</summary>

Le collocazioni diverse: `new Set(catalogo.map(voce => voce.collocazione)).size`.

Per `piuFasi` serve lo schema del «massimo finora» di `manoPrevalente` (giorno 1): una
variabile con la voce migliore trovata finora, all'inizio `null`, e un `for...of` che la
aggiorna quando trova una voce con più fasi (`voce.fasi.length`).
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  let piuFasi = null;
  for (const voce of catalogo) {
    if (piuFasi === null || voce.fasi.length > piuFasi.fasi.length) {
      piuFasi = voce;
    }
  }
  return {
    componimenti: ___,
    manoscritti: ___,
    versi: ___,
    piuFasi: piuFasi?.id ?? null,
    mani: ___,
  };
```

`piuFasi?.id ?? null`: se il catalogo era vuoto, `piuFasi` è ancora `null`, e `?.` evita
l'errore.
</details>

### Verificare

Pagina di [verifica](../../verifica.html), **Settimana 2 · Array e oggetti**, **giorno 5**.
Poi scegli «tutti i giorni» e premi di nuovo **Verifica**: alla fine della settimana
dovresti vedere 33 segni ✓.

Facoltativo, per vedere la tua tabella: nella console di Edge, sulla pagina di verifica
(F12, scheda «Console»; con il server acceso), scrivi una riga alla volta:

```js
const { CATALOGO } = await import("./dati/catalogo.js");
const es = await import("./moduli/02-array-e-oggetti/esercizi.js");
console.log(es.tabellaMarkdown(CATALOGO));
```

`import(...)` con le parentesi carica un modulo dalla console: lo vedrai bene la
settimana prossima. La tabella compare nella console, pronta da copiare.

## 9. Verifica e diario

1. Quali di questi sono JSON valido: `{"id": "AuIn1"}`, `{id: "AuIn1"}`,
   `["Tc", "tb0",]`, `[1, 2, null]`?
2. Che cosa dà `JSON.stringify({ sigle: new Set(["Tc"]) })`? Come avresti dovuto fare?
3. Perché `typeof` non basta per controllare che `JSON.parse` abbia dato un array?
4. Nella riga 57 di `catalogo.py`, `sorted(schede, key=lambda s: s["sigla"])`: qual è
   l'equivalente JavaScript, e che cosa non deve succedere a `schede`?

<details>
<summary>Risposte</summary>

1. Il primo e l'ultimo. Il secondo ha la chiave senza virgolette doppie; il terzo ha la
   virgola dopo l'ultimo elemento.
2. `{"sigle":{}}`: il `Set` diventa un oggetto vuoto e il contenuto si perde. Bisognava
   trasformarlo in array: `JSON.stringify({ sigle: [...new Set(["Tc"])] })`.
3. Perché per `typeof` anche un array è `"object"`, come un oggetto qualsiasi. Serve
   `Array.isArray`.
4. `schede.toSorted((a, b) => a.sigla.localeCompare(b.sigla, "it"))`; come `sorted`, non
   deve modificare l'array originale (per questo `toSorted` e non `sort`).
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 2 · G5». È anche
il momento di rileggere le righe della settimana: che cosa ti sembra chiaro adesso che
lunedì non lo era?
