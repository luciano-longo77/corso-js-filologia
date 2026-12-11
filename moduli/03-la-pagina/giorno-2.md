# Settimana 3 · Giorno 2 · Il JavaScript nella pagina: script e moduli

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- i modi di mettere del JavaScript in una pagina, e perché nel corso usiamo `<script type="module">`;
- **quando** parte uno script, e perché a volte non trova gli elementi della pagina;
- dividere il codice in file con `export` e `import`;
- leggere un percorso relativo (`./`, `../`, `/`) come lo legge il browser;
- perché serve il server, e riconoscere in console i cinque errori tipici del caricamento.

Ieri hai guardato la pagina e l'hai interrogata dalla console. Ma la console è uno
strumento per te: il lettore della tua edizione non la apre. Il codice che deve girare
**da solo**, ogni volta che qualcuno apre la pagina, va scritto nella pagina, o in un
file che la pagina carica. Oggi vediamo come, e risolviamo un mistero di ieri: perché
`scheda.html`, aperta con un doppio clic, dice che il JavaScript non è partito.

---

## 1. Tre modi di mettere il JavaScript in una pagina

**Primo modo: dentro un attributo.** Alcuni attributi HTML contengono codice:

```html
<button onclick="toggleAll()">Espandi tutto</button>
```

Quando si clicca il pulsante, il browser esegue `toggleAll()`. È il modo più antico, lo
troverai nel codice scritto con l'AI (anche nel tuo, al paragrafo 8), e funziona; ma
mescola il codice con l'HTML e ha limiti che vedremo. Nel corso non lo usiamo: il giorno 4
vedremo il modo moderno, `addEventListener`.

**Secondo modo: un elemento `<script>` con il codice dentro.**

```html
<script>
  document.querySelector("h1").textContent = "Novembre";
</script>
```

**Terzo modo: un elemento `<script>` che carica un file.**

```html
<script src="scheda.js"></script>
```

L'attributo `src` (*source*, sorgente) dice quale file caricare. L'elemento resta
vuoto, ma il tag di chiusura `</script>` va scritto lo stesso. Il file `scheda.js`
contiene solo JavaScript, senza tag. È il modo giusto per tutto ciò che supera poche
righe: il codice sta in un file suo, VS Code lo colora bene, e più pagine possono usare
lo stesso file.

## 2. Quando parte uno script

Il browser legge l'HTML **dall'alto in basso**, e costruisce l'albero man mano. Quando
incontra un `<script>` normale, si **ferma**, esegue lo script, e solo dopo continua a
leggere. Ne segue una conseguenza importante: uno script vede soltanto la parte di
pagina che sta **sopra** di lui. Prova a immaginare questa pagina:

```html
<!DOCTYPE html>
<html lang="it">
<head>
  <script>
    document.querySelector("h1").textContent = "Novembre";
  </script>
</head>
<body>
  <h1>titolo provvisorio</h1>
</body>
</html>
```

Lo script sta nell'`<head>`. Quando parte, il browser non ha ancora letto il `<body>`:
l'`<h1>` non esiste. `querySelector` restituisce `null`, e in console compare:

```text
Uncaught TypeError: Cannot set properties of null (setting 'textContent')
```

È il fratello del messaggio di ieri: «non posso **impostare** (*set*) proprietà di null»,
perché qui si cercava di scrivere `textContent`, non di leggerlo. *Uncaught* vuol dire
«non intercettato»: nessuno si è occupato dell'errore, e lo script si è fermato lì.

Ci sono tre rimedi, e li incontrerai tutti:

1. mettere lo `<script>` **in fondo al `<body>`**, dopo tutti gli elementi: il rimedio
   più vecchio;
2. aggiungere l'attributo **`defer`** («rimanda»): `<script src="scheda.js" defer>`.
   Il browser scarica il file subito ma lo esegue solo **dopo** aver letto tutta la
   pagina;
3. usare un **modulo**: `<script type="module">`. I moduli sono sempre rimandati, come
   con `defer`, senza bisogno di dirlo.

Nel corso usiamo sempre il terzo, per questo motivo e per quelli del paragrafo 4.

## 3. Scrivi la tua prima pagina con uno script

Adesso scrivi due file tuoi, nella cartella del modulo
(`moduli/03-la-pagina/`). In VS Code: tasto destro sulla cartella nel pannello
a sinistra, «Nuovo file», nome `prova.html`. Scrivici:

```html
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <title>Prova</title>
  <link rel="stylesheet" href="stile.css">
</head>
<body>
  <main>
    <h1 id="titolo">titolo provvisorio</h1>
    <p id="fasi"></p>
  </main>
  <script type="module" src="prova.js"></script>
</body>
</html>
```

Poi un secondo file, `prova.js`, accanto al primo:

```js
const titolo = document.querySelector("#titolo");
titolo.textContent = "Novembre";

const fasi = ["Tc", "Tb0", "Tb1", "T1"];
document.querySelector("#fasi").textContent = `Fasi: ${fasi.join(", ")}`;

console.log("prova.js è partito");
```

Salva tutti e due, accendi il server (se non è già acceso) e apri:

```text
http://localhost:8000/moduli/03-la-pagina/prova.html
```

Vedi il titolo «Novembre» (non «titolo provvisorio»: lo script l'ha già cambiato, in un
tempo troppo breve per accorgersene) e la riga «Fasi: Tc, Tb0, Tb1, T1». Apri la console
con F12: c'è il messaggio `prova.js è partito`.

> **Il ciclo di lavoro.** Modifichi `prova.js`, salvi, torni nel browser e **ricarichi**
> la pagina (F5, oppure Ctrl+R; su Mac Cmd+R). Lo script riparte da capo, sulla pagina
> appena riletta. Il server del corso dice al browser di non tenere copie vecchie dei
> file, quindi vedi sempre l'ultima versione salvata.

**Prova tu.** In `prova.js` cambia il selettore della prima riga in `"#Titolo"`, salva
e ricarica. In console trovi l'errore di ieri, in versione «set», con il nome del file e
il numero di riga a destra: `prova.js:2`. Cliccandoci, Edge ti mostra la riga. Rimetti
il selettore giusto.

## 4. I moduli: `export` e `import`

Un programma vero non sta in un file solo. Il visualizzatore che costruirai nella
settimana 8 avrà un file per i dati, uno per il TEI, uno per i grafici, uno per
l'interfaccia. Per dividere il codice in file, JavaScript ha i **moduli**: un modulo è
un file JavaScript che **esporta** (rende disponibili) alcune delle sue funzioni e
costanti, e **importa** quelle che gli servono dagli altri moduli.

Fai la prova. Crea un terzo file, `sigle.js`, nella stessa cartella:

```js
// sigle.js — piccole funzioni sulle sigle delle fasi.

export const SIGLA_CRITICA = "Tc";

export function etichettaFase(id, sigla) {
  return `${sigla} (${id})`;
}

function nonEsportata() {
  return "questa resta dentro sigle.js";
}
```

La parola **`export`** davanti a `const` e a `function` dice: «questo si può usare da
fuori». `nonEsportata`, senza `export`, resta privata del file.

Ora, in `prova.js`, aggiungi **in cima** una riga:

```js
import { SIGLA_CRITICA, etichettaFase } from "./sigle.js";
```

e in fondo:

```js
console.log(etichettaFase("txt-1", "Tb0"));
console.log(SIGLA_CRITICA);
```

Salva, ricarica: in console compaiono `Tb0 (txt-1)` e `Tc`. La riga `import` si legge:
«da `./sigle.js` prendi `SIGLA_CRITICA` ed `etichettaFase`». Fra le graffe metti i nomi
esatti di ciò che vuoi, separati da virgole.

Quattro regole, che spiegano quasi tutti gli errori con i moduli:

- **Gli `import` stanno in cima al file**, fuori da ogni funzione.
- **I nomi devono essere esattamente quelli esportati**, maiuscole comprese. Se in
  `prova.js` scrivi `import { etichetaFase } ...` (una t sola), la console risponde:

  ```text
  Uncaught SyntaxError: The requested module './sigle.js' does not provide an export named 'etichetaFase'
  ```

  «Il modulo richiesto non fornisce un'esportazione chiamata `etichetaFase`». È un
  errore di **sintassi**, quindi l'intero `prova.js` non parte: nemmeno la prima riga.
- **Puoi importare solo ciò che è esportato.** `import { nonEsportata } ...` dà lo stesso
  errore.
- **Ogni modulo ha le sue variabili.** Una `const` dichiarata in `sigle.js` senza
  `export` non esiste per `prova.js`, e viceversa: due moduli possono avere variabili con
  lo stesso nome senza disturbarsi. Sembra ovvio, ma con gli script normali (senza
  `type="module"`) non è così: tutti gli script di una pagina condividono le stesse
  variabili globali. Al paragrafo 8 vedrai che guaio può nascerne.

Un'ultima cosa: `import` funziona **solo dentro un modulo**. Se una pagina carica un
file che contiene `import` con un `<script>` normale, senza `type="module"`, la console
risponde:

```text
Uncaught SyntaxError: Cannot use import statement outside a module
```

«Non si può usare l'istruzione `import` fuori da un modulo»: è la dimenticanza più
comune, e si rimedia aggiungendo `type="module"`. (Per lo stesso motivo nei riquadri
«Esegui» delle lezioni non trovi mai un `import`: ogni riquadro gira da solo, in una
pagina vuota, lontano dai file del corso.)

C'è anche una forma per prendere **tutto** quello che un modulo esporta, in un colpo:

```js
import * as es from "./esercizi.js";
```

Si legge «importa tutto da `./esercizi.js`, e chiamalo `es`». `es` è un oggetto che ha
come proprietà tutte le esportazioni: `es.testoDi`, `es.contaSchede` e così via. È
esattamente così che la pagina di verifica e la pagina `catalogo.html` usano i tuoi
esercizi. Apri `catalogo.html` in VS Code e cerca le prime righe dello `<script>`:

```js
import { CATALOGO } from "../../dati/catalogo.js";
import * as es from "./esercizi.js";
```

La prima prende il catalogo degli autografi dalla cartella dei dati del corso; la
seconda prende **le tue funzioni**. Ecco perché ogni funzione di `esercizi.js` comincia
con `export`: senza, la pagina non potrebbe usarla.

> **Se vieni da Python.** È l'`import` del corso Python
> ([settimana 1, giorno 5](https://luciano-longo77.github.io/corso-python-filologia/#00-ambiente/giorno-5)), con due
> differenze. In Python si scrive `from sigle import etichetta_fase` e Python cerca il
> modulo per **nome**, in una serie di cartelle; in JavaScript (nel browser) si scrive un
> **percorso** al file, estensione `.js` compresa. E in Python tutto ciò che sta in un
> modulo è importabile; in JavaScript solo ciò che porta `export`.

## 5. I percorsi relativi

La stringa dopo `from` (e dopo `src`, e dopo `href`) è un **percorso relativo**:
relativo, cioè, alla posizione del file che lo contiene. Il browser lo trasforma in un
indirizzo completo. Le regole sono quelle dei percorsi nel terminale:

| Inizia con | Vuol dire | Da `.../moduli/03-la-pagina/catalogo.html` |
|---|---|---|
| `./` | in questa stessa cartella | `./esercizi.js` → `.../03-la-pagina/esercizi.js` |
| niente | come `./` | `stile.css` → `.../03-la-pagina/stile.css` |
| `../` | nella cartella **sopra** (ripetibile) | `../../dati/catalogo.js` → `.../dati/catalogo.js` |
| `/` | dalla **radice** del sito | `/verifica.html` |

Per vedere come il browser risolve un percorso, c'è uno strumento comodo: `new URL`.
Gli dai il percorso e l'indirizzo della pagina da cui parti, e la sua proprietà `href`
è l'indirizzo completo:

```js prova
const pagina = "http://localhost:8000/moduli/03-la-pagina/catalogo.html";
console.log(new URL("./esercizi.js", pagina).href);
console.log(new URL("stile.css", pagina).href);
console.log(new URL("../../dati/catalogo.js", pagina).href);
console.log(new URL("/verifica.html", pagina).href);
```

```text
http://localhost:8000/moduli/03-la-pagina/esercizi.js
http://localhost:8000/moduli/03-la-pagina/stile.css
http://localhost:8000/dati/catalogo.js
http://localhost:8000/verifica.html
```

Segui il terzo a dito: la pagina sta in `03-la-pagina`; il primo `../` sale in `moduli`,
il secondo nella cartella principale del corso; da lì si scende in `dati/catalogo.js`. Il nome del file della
pagina (`catalogo.html`) non conta: conta la **cartella** in cui sta.

Lo stesso vale per gli `import`, con una differenza: il punto di partenza è il
**modulo** che contiene l'`import`, non la pagina. Il file dei test di questo modulo,
`test_esercizi.js`, comincia con `import { ... } from "../../strumenti/prova.js"`:

```js prova
const modulo = "http://localhost:8000/moduli/03-la-pagina/test_esercizi.js";
console.log(new URL("../../strumenti/prova.js", modulo).href);
console.log(new URL("../../dati/catalogo.js", modulo).href);
```

```text
http://localhost:8000/strumenti/prova.js
http://localhost:8000/dati/catalogo.js
```

Qui le due partenze stanno nella stessa cartella, quindi i risultati coincidono con
quelli della pagina; ma se un modulo sta in una sottocartella, i suoi `import` partono
da lì.

`new URL(...)` crea un oggetto «indirizzo»; la settimana 5 lo userai per caricare i
file. Oggi ti serve come lente d'ingrandimento sui percorsi, ed è il primo esercizio.

**Prova tu.** Che cosa dà `new URL("../02-array-e-oggetti/esercizi.js", pagina).href`?
Rispondi a mente, poi controlla nel riquadro.

Tre trappole:

- **Negli `import` il `./` è obbligatorio.** Per `src` e `href` puoi scrivere
  `stile.css`; per un `import` no: `import { etichettaFase } from "sigle.js"` dà

  ```text
  Uncaught TypeError: Failed to resolve module specifier "sigle.js". Relative references must start with either "/", "./", or "../".
  ```

  «Non riesco a risolvere lo specificatore di modulo `sigle.js`: i riferimenti relativi
  devono cominciare con `/`, `./` o `../`». Un nome senza `./` è riservato alle
  librerie installate (la settimana 8 ne accenneremo).
- **Il separatore è sempre `/`**, anche su Windows, dove le cartelle si scrivono con
  `\`. Negli indirizzi web `\` non si usa mai.
- **Maiuscole e minuscole contano.** Sul tuo computer, Windows e Mac di solito non
  distinguono `Sigle.js` da `sigle.js`, e la pagina funziona. Quando la pubblicherai su
  GitHub Pages (settimana 8), il server li distinguerà, e la pagina si romperà. Scrivi i
  nomi dei file sempre in minuscolo, e copiali esatti.

> **Se vieni da Python.** È la stessa logica dei percorsi relativi di `pathlib`
> ([settimana 4, giorno 1](https://luciano-longo77.github.io/corso-python-filologia/#03-file-e-dati/giorno-1)), con una
> differenza da ricordare: in Python un percorso relativo parte dalla cartella in cui
> **lanci** lo script; nel browser parte dalla cartella del **file** che contiene il
> percorso (la pagina per `src` e `href`, il modulo per `import`).

## 6. Perché serve il server

Torniamo al mistero di ieri. Apri `catalogo.html` con un **doppio clic**, poi la console.
Trovi un messaggio rosso come questo (accorciato):

```text
Access to script at 'file:///.../moduli/03-la-pagina/esercizi.js' from origin 'null'
has been blocked by CORS policy: Cross origin requests are only supported for protocol
schemes: http, https, ...
```

Con il doppio clic, l'indirizzo della pagina comincia con `file://`: il browser legge
direttamente un file del tuo disco. Per le pagine semplici va bene. Ma un **modulo**
può importare altri file, e una pagina aperta da disco che potesse leggere altri file
del disco sarebbe un pericolo: una pagina scaricata da Internet e aperta con un doppio
clic potrebbe leggersi i tuoi documenti. Per questo il browser vieta ai moduli di
caricare file quando l'indirizzo è `file://`. Il messaggio parla di **CORS**
(*Cross-Origin Resource Sharing*), la regola che decide quali pagine possono leggere
quali risorse, e di *origin 'null'*: una pagina aperta da disco non ha un'«origine»
riconosciuta, e quindi non ha il permesso.

Il server risolve il problema: con il server, la pagina e i suoi moduli arrivano tutti
da `http://localhost:8000`, la stessa origine, e il browser li lascia passare.
`localhost` vuol dire «questo computer»; `8000` è la **porta**, una specie di numero
d'interno: se un altro programma la sta già usando, il server del corso te lo dice e ti
suggerisce di usare la 8001.

Ora capisci anche il riquadro giallo di `scheda.html` e `catalogo.html`. Fa parte
dell'HTML, quindi si vede sempre; la **prima riga** del modulo della pagina lo toglie.
Se il modulo non parte (doppio clic, oppure un errore di sintassi in `esercizi.js`), il
riquadro resta lì a spiegarti che cosa controllare.

## 7. Leggere gli errori di caricamento

Quando una pagina «non fa niente», la prima cosa da fare è sempre la stessa: **aprire la
console**. Gli errori di caricamento sono cinque, e ormai li hai visti quasi tutti:

| In console | Che cosa vuol dire | Che cosa controlli |
|---|---|---|
| `GET http://localhost:8000/.../sigla.js net::ERR_ABORTED 404 (File not found)`, oppure `Failed to load resource: the server responded with a status of 404 (File not found)` | il file indicato non esiste a quell'indirizzo | il percorso: `./`, `../`, il nome del file, le maiuscole |
| `... has been blocked by CORS policy ...` con `file:///` | pagina aperta con un doppio clic | accendi il server e usa `http://localhost:8000/...` |
| `Failed to resolve module specifier "sigle.js"` | `import` senza `./` | aggiungi `./` |
| `does not provide an export named '...'` | il nome importato non è esportato da quel modulo | i nomi fra graffe, e gli `export` dell'altro file |
| `Uncaught SyntaxError: Unexpected token '}'` (o simile) | un errore di scrittura nel codice: una graffa o una parentesi di troppo o di meno | il file e la riga indicati a destra del messaggio |

Il messaggio 404 a volte nomina il file (`GET .../sigla.js`), a volte no (*Failed to
load resource*). In quel caso il nome lo trovi nella scheda **Rete** degli strumenti di
Edge: ricarica la pagina con la scheda aperta, e ogni file che non è arrivato è scritto
in rosso.

Un caso particolare dell'ultima riga, che ti capiterà con gli esercizi: se `esercizi.js`
ha un errore di sintassi, **nessuna** delle tue funzioni è disponibile, nemmeno quelle
giuste. La pagina di verifica te lo dice («Non riesco a caricare esercizi.js: di solito è
un errore di sintassi»), e `catalogo.html` tiene acceso il riquadro giallo. La console
ti dà il numero di riga.

## 8. Nel tuo codice

Nel repository del *Castello* c'è una pagina sulla struttura del manoscritto, con un
file JavaScript a parte:
[schema-carte.html](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/Micro-commits/MC-1/output/cartulazione/schema-carte.html#L10)
(castello-dell-anima-edizione), riga 10, nell'`<head>`:

```html
    <script src="script.js" defer></script>
```

e la stessa pagina,
[riga 483](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/Micro-commits/MC-1/output/cartulazione/schema-carte.html#L483),
in fondo al `<body>`:

```html
    <script src="script.js"> </script>
```

Ora sai leggere tutte e due: la prima carica `script.js` con `defer` (il rimedio 2 del
paragrafo 2), la seconda lo carica in fondo alla pagina (il rimedio 1). Ciascuna, da
sola, andrebbe benissimo. Insieme, però, caricano **due volte** lo stesso file. Ed ecco
le prime righe di
[script.js](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/Micro-commits/MC-1/output/cartulazione/script.js#L11-L12),
righe 11–12:

```js
        const navbar = document.getElementById('navbar');
        const scrollTopBtn = document.getElementById('scrollTopBtn');
```

Due `const` al livello più esterno del file. Sono script normali, non moduli: quindi
tutte e due le copie condividono le stesse variabili globali (quarta regola del
paragrafo 4). Che cosa succede, in ordine:

1. il browser arriva alla riga 483 ed esegue `script.js` subito: la pagina è già letta
   quasi tutta, `navbar` viene dichiarata, tutto funziona;
2. a pagina finita esegue la copia con `defer` della riga 10, che prova a dichiarare
   **di nuovo** `const navbar`. Una `const` non si può dichiarare due volte, e la
   console di Edge mostra:

   ```text
   Uncaught SyntaxError: Identifier 'navbar' has already been declared
   ```

   «L'identificatore `navbar` è già stato dichiarato». La seconda copia non parte.

L'ho verificato aprendo la pagina in un browser: l'errore c'è, e la pagina funziona lo
stesso, perché la prima copia ha fatto tutto il lavoro. È un errore innocuo, ma è
proprio il tipo di errore che ti fa perdere un pomeriggio quando, un giorno, cambierai
qualcosa e la pagina smetterà di funzionare: in console troverai un messaggio che non
c'entra niente con la tua modifica. Il rimedio è togliere una delle due righe (meglio
la 483, e tenere `defer` nell'`<head>`). Con `type="module"` il problema non si
presenterebbe proprio: un modulo ha le sue variabili, e il browser non esegue mai due
volte lo stesso modulo.

Un modulo vero lo trovi in un altro tuo progetto,
[manink web/index.html](https://github.com/luciano-longo77/manink-manoscritti/blob/main/web/index.html#L229-L230)
(manink-manoscritti), righe 229–230:

```html
<script type="module">
const $ = s => document.querySelector(s);
```

- Riga 229: uno script con il codice dentro, di tipo modulo: è rimandato e ha le sue
  variabili.
- Riga 230: una funzione freccia di una riga che si chiama `$` (il dollaro è un nome
  valido in JavaScript): riceve un selettore `s` e restituisce
  `document.querySelector(s)`. È solo un'abbreviazione: più avanti nel file trovi
  `$("#zona")` al posto di `document.querySelector("#zona")`. È un'usanza diffusa
  (viene da una vecchia libreria, jQuery); comoda, a patto di sapere che cosa nasconde.

## 9. Gli esercizi di oggi

Sezione `G2` di `esercizi.js`. Sono funzioni piccole, che lavorano su stringhe e sulle
voci del catalogo (gli oggetti della settimana 2: `{ id, titolo, data, collocazione,
versi, luoghi, fasi, ... }`); la pagina `catalogo.html` comincerà a usarle.

### Esercizio 1 · `risolvi(percorso, pagina)`

L'indirizzo completo che si ottiene risolvendo `percorso` a partire dalla `pagina`.
Una riga, con `new URL` (paragrafo 5). I test controllano i casi della tabella: `./`,
niente, `../../`, `/`. Prima di scrivere la funzione, prova a prevedere i risultati a
mente: è quello l'esercizio vero.

<details>
<summary>Suggerimento</summary>

```js
  return new URL(percorso, pagina).href;
```
</details>

### Esercizio 2 · `conta(n, singolare, plurale)`

Un numero con la parola giusta: `conta(18, "verso", "versi")` dà `"18 versi"`,
`conta(1, "verso", "versi")` dà `"1 verso"`, `conta(0, "luogo", "luoghi")` dà
`"0 luoghi"` (in italiano lo zero vuole il plurale).

```js
export function conta(n, singolare, plurale) {
  if (n === ___) {
    return `${n} ${___}`;
  }
  return `${n} ${___}`;
}
```

<details>
<summary>Suggerimento</summary>

I buchi sono `1`, `singolare`, `plurale`. In una riga, con l'operatore ternario della
settimana 1: `` return `${n} ${n === 1 ? singolare : plurale}`; ``
</details>

### Esercizio 3 · `etichetta(voce)`

L'id e il titolo, separati da `" · "` (spazio, punto mediano, spazio):
`"AuIn2 · Amore"`. Il punto mediano `·` copialo da qui (su Windows si scrive anche
tenendo premuto Alt e digitando 0183 sul tastierino numerico).

<details>
<summary>Suggerimento</summary>

Un template literal con `voce.id` e `voce.titolo`.
</details>

### Esercizio 4 · `descrizione(voce)`

La riga descrittiva: data, collocazione, versi e luoghi varianti, separati da `" · "`.
Per la voce di AuIn2:

```text
28 gennaio 1931 · Busta II, fascicolo 4,2 · 18 versi · 6 luoghi varianti
```

Versi e luoghi vanno scritti con la tua `conta`, così un componimento di un solo verso
dà «1 verso» e un solo luogo dà «1 luogo variante».

<details>
<summary>Suggerimento 1</summary>

Prepara due costanti con `conta`: `conta(voce.versi, "verso", "versi")` e
`conta(voce.luoghi, "luogo variante", "luoghi varianti")`. Poi un template literal con
quattro pezzi.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  const versi = conta(voce.versi, "verso", "versi");
  const luoghi = conta(voce.luoghi, "luogo variante", "luoghi varianti");
  return `${voce.data} · ${voce.collocazione} · ${versi} · ${luoghi}`;
```
</details>

**Come verificare.** Pagina di verifica, «Settimana 3», «giorno 2». Poi apri
`http://localhost:8000/moduli/03-la-pagina/catalogo.html`: appena `conta`
funziona, sotto il titolo compare «7 componimenti nel catalogo...». Il riquadro giallo
in fondo elenca che cosa manca ancora: si accorcerà giorno dopo giorno.

> **Pulizia.** I file `prova.html`, `prova.js` e `sigle.js` sono tuoi: tienili per fare
> esperimenti, o cancellali. Nessun test li usa.

## 10. Verifica e diario

1. Uno script nell'`<head>`, senza `defer` e senza `type="module"`, cerca un elemento
   del `<body>`. Che cosa trova, e perché?
2. Da `moduli/03-la-pagina/catalogo.html`, dove porta `../../dati/esempio.xml`?
3. Che cosa succede se in `esercizi.js` togli la parola `export` davanti a `conta`?
4. Apri una pagina del corso con un doppio clic e trovi in console *blocked by CORS
   policy*. Che cosa fai?

<details>
<summary>Risposte</summary>

1. Niente: `querySelector` restituisce `null`, perché quando lo script parte il browser
   non ha ancora letto il `<body>`. Rimedi: `defer`, `type="module"`, o lo script in fondo
   al `<body>`.
2. A `dati/esempio.xml`: il primo `../` sale da `03-la-pagina` a `moduli`, il
   secondo da `moduli` alla cartella principale del corso.
3. Per gli altri file `conta` non esiste più: la pagina di verifica non la trova (il test
   fallisce) e `catalogo.html`, che la importa con `import * as es`, trova `es.conta`
   uguale a `undefined`. Dentro `esercizi.js` invece `descrizione` può continuare a
   usarla.
4. Accendi il server dalla cartella del corso (`python3 strumenti/server.py`) e
   apri la pagina con un indirizzo che comincia con `http://localhost:8000/`.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 3 · G2».
