# Settimana 3 · Giorno 1 · La pagina, il CSS e l'albero del DOM

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- leggere la struttura di un documento HTML: elementi, attributi, `<head>` e `<body>`;
- riconoscere una regola CSS e i cinque tipi di selettore che ti servono;
- che cos'è il **DOM**, e perché è lo stesso albero che conosci dal TEI;
- trovare elementi con `querySelector` e `querySelectorAll`, e leggerne il testo e gli attributi;
- che cosa succede quando un selettore non trova niente, e come difenderti.

Nelle prime due settimane hai lavorato con valori, stringhe, array e oggetti: tutto
dentro la console o dentro i riquadri «Esegui». Questa settimana il JavaScript esce
dalla console ed entra nella **pagina**: quella che il lettore della tua edizione ha
davanti, con titoli, elenchi, pulsanti e caselle di ricerca. Alla fine della settimana
avrai una pagina vera, un catalogo degli autografi con una casella di ricerca, costruita
con le tue funzioni. Oggi si comincia dal guardare: com'è fatta una pagina, e come la
vede il JavaScript.

---

## 1. Che cosa fa il browser con una pagina

Una pagina web è un **file di testo** scritto in HTML (*HyperText Markup Language*). Il
browser, cioè Edge, fa con quel file tre cose, sempre nello stesso ordine:

1. lo **legge** e costruisce in memoria un **albero** di elementi: il titolo dentro
   l'intestazione, i paragrafi dentro il corpo, le voci dentro l'elenco;
2. guarda le regole di **stile** (il CSS) e decide come deve apparire ogni elemento:
   carattere, colore, margini;
3. **disegna** l'albero sullo schermo.

L'albero del primo passo ha un nome: **DOM**, *Document Object Model*, «modello a oggetti
del documento». È la parola più importante della settimana. Il JavaScript non lavora
mai sul file HTML: lavora sul DOM. Quando il tuo codice cambia il DOM (aggiunge una voce,
cambia un titolo, nasconde una nota), il browser ridisegna subito la parte cambiata. Il
file sul disco, intanto, resta com'era.

Se hai fatto la settimana del TEI nel corso Python, questo schema lo conosci: lxml legge
un file XML, costruisce un albero, e da quel momento si lavora sull'albero e non sul
testo. Il browser fa la stessa cosa con l'HTML. E la settimana prossima userai proprio
il browser per leggere i tuoi file TEI.

## 2. Com'è fatto un documento HTML

Apri in VS Code il file `scheda.html` di questa cartella
(`moduli/03-la-pagina/scheda.html`). È la scheda di «Novembre», il componimento
**inventato** per il corso che sta in `dati/esempio.xml`: descrizione, fasi, testo
critico e note. Guardalo per un paio di minuti prima di andare avanti. Ecco l'inizio:

```html
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Novembre · scheda del file didattico</title>
  <link rel="stylesheet" href="stile.css">
</head>
<body>
  <header>
    <p class="occhiello">Corso JavaScript · settimana 3 · la scheda di un componimento</p>
    <h1 id="titolo">Novembre</h1>
    ...
```

Riga per riga:

- `<!DOCTYPE html>` dice al browser «questo è HTML moderno». Va sempre in cima, così com'è.
- `<html lang="it">` è la **radice**: contiene tutto il resto. L'attributo `lang` dice la
  lingua del testo (serve, per esempio, alla lettura ad alta voce).
- `<head>` è l'**intestazione**: informazioni *sulla* pagina, che non si vedono nella
  pagina stessa. Ricorda il `<teiHeader>`.
  - `<meta charset="utf-8">`: la codifica dei caratteri. Senza, le lettere accentate
    possono diventare simboli strani.
  - `<meta name="viewport" ...>`: dice ai telefoni di non rimpicciolire la pagina.
  - `<title>`: il titolo che compare nella scheda del browser.
  - `<link rel="stylesheet" href="stile.css">`: «usa le regole di stile del file
    `stile.css`». Lo apriamo al paragrafo 4.
- `<body>` è il **corpo**: tutto ciò che si vede. Ricorda il `<text>` del TEI.

Il resto lo sai già leggere, perché HTML e TEI sono parenti stretti: discendono entrambi
dalla stessa tradizione di linguaggi a marcatori (SGML). Un **elemento** va da un tag
d'apertura (`<h1>`) a quello di chiusura (`</h1>`), contenuto compreso; gli elementi si
annidano uno dentro l'altro; un elemento può avere **attributi** (`id="titolo"`), scritti
nel tag d'apertura come coppie nome-valore.

Ci sono tre differenze da tenere a mente.

**Il vocabolario è chiuso.** Nel TEI gli elementi sono centinaia, e un progetto può
aggiungerne di suoi; in HTML sono un centinaio, fissati dallo standard, e ognuno ha un
significato preciso per il browser. Questi sono quelli che userai nel corso:

| Elemento | Che cosa è |
|---|---|
| `<h1>`, `<h2>` | titolo della pagina, titolo di una sezione |
| `<p>` | paragrafo |
| `<ul>`, `<ol>`, `<li>` | elenco puntato, elenco numerato, voce di elenco |
| `<div>`, `<span>` | contenitori senza significato: un blocco, un pezzo di riga (come il `<seg>` generico) |
| `<header>`, `<main>`, `<section>` | intestazione, contenuto principale, sezione |
| `<a href="...">` | collegamento |
| `<button>` | pulsante |
| `<input>`, `<label>`, `<select>`, `<option>` | campo da compilare, la sua etichetta, menu a tendina e sue voci |
| `<abbr title="...">` | abbreviazione, con lo scioglimento nel `title` (come il `<choice><abbr><expan>` del TEI, in piccolo) |
| `<time datetime="...">` | una data, con la forma normalizzata nell'attributo (come `<date when="...">`) |
| `<output>` | il risultato di un'azione dell'utente |

**Alcuni elementi non si chiudono.** `<meta>`, `<link>`, `<input>`, `<br>` (a capo) e
`<img>` (immagine) non hanno contenuto e non hanno il tag di chiusura: si scrivono
`<input>`, non `<input></input>` e nemmeno, necessariamente, `<input/>`. Si chiamano
elementi **vuoti**. In XML sarebbe un errore; in HTML è la regola.

**Il browser perdona.** Un file XML non ben formato viene rifiutato: oXygen, lxml e il
browser stesso si fermano al primo tag sbagliato. Un file HTML sbagliato, invece, il
browser lo **ripara in silenzio**, come può. Guarda:

```js prova
palco.innerHTML = "<p>uno<p>due</ul><li>tre";
console.log(palco.innerHTML);
```

```text
<p>uno</p><p>due</p><li>tre</li>
```

Il codice mette nel riquadro (si chiama `palco`: è il rettangolo sotto il pulsante
▶ Esegui) un pezzo di HTML pieno di errori: due paragrafi mai chiusi, una chiusura di
elenco `</ul>` che non chiude niente, una voce di elenco fuori da un elenco. Poi stampa
l'HTML così come il browser l'ha ricostruito. Nessun messaggio d'errore: il browser ha
chiuso i paragrafi, ha buttato via `</ul>` e ha tenuto la voce. È comodo, ma vuol dire
che un errore nel tuo HTML **non si vede**: si vede solo una pagina un po' diversa da
come te l'aspettavi. (L'istruzione `innerHTML` che ho usato per preparare la scena la
spiego bene il giorno 3: per ora prendila come «metti questo HTML nel palco».)

> **Due attributi speciali.** `id` dà a un elemento un nome **unico** nella pagina,
> come `xml:id` nel TEI: `<h1 id="titolo">`. `class` gli dà una o più **classi**,
> separate da spazi, che invece possono ripetersi: tutti i versi hanno `class="verso"`.
> L'id serve a trovare *quell'*elemento; la classe a trovare *tutti gli elementi di quel
> tipo*. Un terzo tipo di attributo lo inventi tu: ogni attributo che comincia con
> `data-` è libero, e serve a portare nella pagina i tuoi dati. In `scheda.html` i
> pulsanti delle fasi hanno `data-fase="txt-1"`: è il ponte fra la pagina e l'`xml:id`
> del `<witness>` nel file TEI.

## 3. Aprire la pagina, nel modo giusto

Per vedere `scheda.html` nel browser **non** fare doppio clic sul file. Accendi il
server del corso, come per la pagina di verifica, dalla cartella del corso:

```bash
python3 strumenti/server.py
```

(Su Windows, `python` o `py` al posto di `python3`.) Si apre la pagina di verifica;
nella barra degli indirizzi sostituisci la parte finale e vai a:

```text
http://localhost:8000/moduli/03-la-pagina/scheda.html
```

Vedi il titolo «Novembre», la descrizione, quattro pulsanti per le fasi, il testo con
alcune parole evidenziate (sono i luoghi con varianti) e le note. I pulsanti, per ora,
non fanno niente: si accenderanno il giorno 4, quando scriverai le funzioni che li
fanno funzionare.

> **Prova anche il doppio clic, una volta.** Apri `scheda.html` con un doppio clic dal
> tuo file manager. In cima compare un riquadro giallo: «il JavaScript della pagina non
> è partito». Con il server, quel riquadro sparisce subito, perché il JavaScript della
> pagina lo toglie appena parte. Perché senza server il JavaScript non parte è
> l'argomento di domani.

## 4. Il CSS: come deve apparire

L'HTML dice **che cosa** c'è nella pagina; il CSS (*Cascading Style Sheets*, «fogli di
stile a cascata») dice **come** deve apparire. Apri `stile.css` in VS Code. È fatto
tutto di **regole** con la stessa forma: un **selettore**, e fra graffe una serie di
coppie `proprietà: valore;`.

```css
.scheda .titolo {
  display: block;
  font-size: 20px;
}
```

Si legge: «agli elementi con classe `titolo` che stanno dentro un elemento con classe
`scheda`, dai la proprietà `display` con il valore `block` (vai a capo prima e dopo) e
una dimensione del carattere di 20 pixel».

Il **selettore** è la parte che ti interessa di più, perché il JavaScript usa
esattamente lo stesso linguaggio per trovare gli elementi. Ti servono cinque forme, e
in `stile.css` ci sono tutte:

| Selettore | Trova | Esempio in `stile.css` |
|---|---|---|
| `p` | tutti gli elementi con quel nome (selettore di **tipo**) | `body { ... }` |
| `.verso` | tutti gli elementi con quella **classe** (punto davanti) | `.occhiello, .tenue { ... }` |
| `#titolo` | l'elemento con quell'**id** (cancelletto davanti) | `#titolo { ... }` |
| `.verso .luogo` | gli elementi `.luogo` che stanno **dentro** un `.verso`, a qualsiasi profondità (uno spazio in mezzo) | `.verso .luogo { ... }` |
| `[data-fase]`, `[data-fase="txt-1"]` | gli elementi che **hanno** quell'attributo, o che ce l'hanno con quel valore | `button[data-fase] { ... }` |

Si possono combinare. Scritti **attaccati**, senza spazio, vogliono dire «tutte e due le
cose insieme»: `button[data-fase].attiva` è «un `<button>` che ha l'attributo
`data-fase` *e* la classe `attiva`». Separati da una **virgola**, sono un elenco: `h1, h2`
vuol dire «gli `<h1>` e gli `<h2>`», con le stesse proprietà.

Attenzione allo spazio: `.scheda.didattico` (attaccati) è *un* elemento con due classi;
`.scheda .didattico` (con lo spazio) è *un elemento con classe `didattico` dentro un
altro con classe `scheda`*. Uno spazio cambia tutto, ed è un errore che farai.

Le proprietà che userai sono poche:

| Proprietà | Che cosa fa |
|---|---|
| `color`, `background` | colore del testo, colore dello sfondo |
| `font-family`, `font-size`, `font-style` | carattere, dimensione, corsivo (`italic`) |
| `margin`, `padding`, `border` | spazio fuori dal bordo, spazio dentro il bordo, il bordo stesso |
| `display` | come si dispone l'elemento: `block` (a capo), `inline` (nella riga), `none` (**nascosto**) |

L'ultima riga è quella che conta di più per il JavaScript. In `stile.css` c'è questa
regola:

```css
.nascosto {
  display: none;
}
```

Un elemento con la classe `nascosto` non si vede. Per nascondere le note di
`scheda.html`, quindi, il JavaScript non deve cancellarle: gli basta **aggiungere una
classe**. Per mostrarle di nuovo, toglierla. Il giorno 4 è fatto di questo.

E «a cascata»? Vuol dire che più regole possono valere per lo stesso elemento, e
si sommano; se due regole danno valori diversi alla stessa proprietà, vince la più
**specifica** (un id batte una classe, una classe batte un tipo) e, a parità, l'ultima
scritta. Per il corso basta questo.

**Prova tu.** Con `scheda.html` aperta in Edge, premi F12 (o Ctrl+Maiusc+I; su Mac
Cmd+Opzione+I) e scegli la scheda **Elementi**. A sinistra vedi l'albero della pagina,
a destra (riquadro **Stili**) le regole CSS dell'elemento selezionato. Clicca sul titolo
«Novembre» nell'albero, poi nel riquadro Stili clicca sul valore `40px` della regola
`#titolo` e scrivi `60px`: il titolo cresce. Ricarica la pagina: torna com'era, perché
hai cambiato la pagina in memoria, non il file.

## 5. Il DOM: la pagina come albero

Ecco una parte di `scheda.html` disegnata come albero:

```text
html
├── head
│   ├── meta
│   ├── title
│   └── link
└── body
    ├── header
    │   ├── p.occhiello
    │   ├── h1#titolo
    │   └── p.avvertenza
    └── main
        ├── section#descrizione
        ├── section#fasi
        │   ├── h2
        │   ├── div.pulsanti-fase
        │   │   ├── button[data-fase=txt-c]
        │   │   └── ...
        │   └── p
        └── section#testo
            └── ...
```

Ho scritto i nomi alla maniera dei selettori: `h1#titolo` è l'`<h1>` con id `titolo`,
`p.occhiello` il `<p>` con classe `occhiello`. Le parole per parlarne sono quelle del
TEI: **radice** (`html`), **genitore** (`header` è il genitore di `h1`), **figli** (i
figli di `header` sono tre), **fratelli**, **discendenti**, **antenati**.

Nel JavaScript, l'intero albero si chiama **`document`**: è una variabile che il browser
ti dà già pronta, in ogni pagina. Ogni casella dell'albero è un **elemento**: un oggetto
(nel senso della settimana 2: un valore con delle proprietà, che leggi con il punto) che
rappresenta un tag della pagina, con il suo contenuto.

> **Se vieni da Python.** È lo stesso modello di lxml
> ([settimana 5, giorno 1](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-1)): `document` è
> il documento di `etree.parse`, gli elementi sono gli `Element`. Due differenze di
> comodo: nell'HTML non ci sono namespace da scrivere (per i nomi degli elementi non
> devi usare la notazione `{...}seg`), e per cercare non si usa XPath ma i **selettori
> CSS**, che sono più semplici.

## 6. Cercare: `querySelector`

Per lavorare su un elemento bisogna prima **trovarlo**. Lo strumento principale è
`querySelector`: riceve un selettore CSS, scritto come stringa, e restituisce il
**primo** elemento che corrisponde.

```js prova
palco.innerHTML = `
  <h1 id="titolo">Novembre</h1>
  <p class="collocazione">Busta 0, fascicolo 1</p>
  <ul class="fasi">
    <li data-fase="txt-c">Tc</li>
    <li data-fase="txt-1">Tb0</li>
    <li data-fase="txt-2">Tb1</li>
    <li data-fase="txt-3" class="matita">T1</li>
  </ul>`;

const titolo = palco.querySelector("#titolo");
console.log(titolo);
console.log(titolo.textContent);
console.log(palco.querySelector(".collocazione").textContent);
```

```text
<h1 id="titolo">Novembre</h1>
Novembre
Busta 0, fascicolo 1
```

La prima parte prepara la scena: una piccola scheda con un titolo, una collocazione e
l'elenco delle fasi di «Novembre». Poi:

- `palco.querySelector("#titolo")` cerca, **dentro il palco**, il primo elemento con id
  `titolo`, e lo mette nella costante `titolo`;
- `console.log(titolo)` stampa l'elemento: la console mostra il suo HTML;
- `titolo.textContent` è il **testo** dell'elemento, senza tag;
- l'ultima riga cerca e legge in un colpo solo.

Due cose da notare.

**Si cerca dentro un elemento.** `querySelector` si può chiamare su `document` (cerca in
tutta la pagina) oppure su un elemento qualsiasi (cerca solo fra i suoi **discendenti**).
Qui ho cercato dentro `palco`. Negli esercizi le funzioni ricevono un elemento, che si
chiama `radice`, e cercano lì dentro: così i test possono darti un pezzo di pagina
preparato apposta, invece della pagina intera.

**Il selettore è una stringa.** Fra le virgolette scrivi un selettore CSS completo,
con il punto per le classi, il cancelletto per gli id, le quadre per gli attributi:

```js prova
palco.innerHTML = `
  <ul class="fasi">
    <li data-fase="txt-c">Tc</li>
    <li data-fase="txt-1">Tb0</li>
    <li data-fase="txt-2">Tb1</li>
    <li data-fase="txt-3" class="matita">T1</li>
  </ul>`;

console.log(palco.querySelector("li").textContent);
console.log(palco.querySelector(".matita").textContent);
console.log(palco.querySelector('[data-fase="txt-1"]').textContent);
console.log(palco.querySelector(".fasi li").textContent);
```

```text
Tc
T1
Tb0
Tc
```

Il primo `li` è quello di Tc; l'unico con classe `matita` è T1; quello con `data-fase`
uguale a `txt-1` è Tb0. Nell'ultima riga, `.fasi li` vuol dire «un `li` dentro un
elemento con classe `fasi`», e il primo è di nuovo Tc.

> **Le virgolette dentro le virgolette.** Il selettore `[data-fase="txt-1"]` contiene
> già delle virgolette doppie. Per scriverlo come stringa JavaScript lo racchiudo fra
> **apici** semplici: `'[data-fase="txt-1"]'`. È il modo più semplice per non
> confondere chi legge (e il JavaScript).

**Prova tu.** Nel riquadro, cerca il `li` con `data-fase` uguale a `txt-2` e stampane il
testo. Poi prova `palco.querySelector("ul")`: che cosa stampa la console?

## 7. Cercarli tutti: `querySelectorAll`

`querySelector` dà il primo; **`querySelectorAll`** li dà **tutti**, in ordine di
comparsa nella pagina:

```js prova
palco.innerHTML = `
  <ul class="fasi">
    <li data-fase="txt-c">Tc</li>
    <li data-fase="txt-1">Tb0</li>
    <li data-fase="txt-2">Tb1</li>
    <li data-fase="txt-3" class="matita">T1</li>
  </ul>`;

const voci = palco.querySelectorAll(".fasi li");
console.log(voci.length);
console.log(voci[1].textContent);
for (const voce of voci) {
  console.log(voce.textContent);
}
```

```text
4
Tb0
Tc
Tb0
Tb1
T1
```

Il risultato è una **NodeList**, una «lista di nodi» (nel DOM, *nodo* è il nome generico
di ogni pezzo dell'albero: un elemento è un nodo, e anche un pezzo di testo lo è; ne
riparliamo la settimana prossima). Una NodeList somiglia a un array: ha `length`, ha
gli indici da 0, e si percorre con `for...of`. Ma **non è un array**: non ha `map`, né
`filter`, né `includes`. Se ti servono, la trasformi in array con `Array.from`:

```js prova
palco.innerHTML = `
  <ul class="fasi">
    <li data-fase="txt-c">Tc</li>
    <li data-fase="txt-1">Tb0</li>
    <li data-fase="txt-2">Tb1</li>
    <li data-fase="txt-3" class="matita">T1</li>
  </ul>`;

const voci = palco.querySelectorAll(".fasi li");
const sigle = Array.from(voci).map(voce => voce.textContent);
console.log(sigle);
console.log(sigle.includes("Tb1"));
```

```text
["Tc", "Tb0", "Tb1", "T1"]
true
```

`Array.from(voci)` fa un array vero con gli stessi elementi; su quello funziona il `map`
della settimana 2, che da ogni elemento ricava la sua sigla. Lo stesso risultato si
ottiene con lo schema «array vuoto, ciclo, `push`» della settimana 1: scegli quello che
leggi meglio.

Se `querySelectorAll` non trova niente, restituisce una NodeList **vuota** (lunghezza 0),
mai `null`. Un ciclo su una NodeList vuota semplicemente non gira.

## 8. Leggere testo e attributi

Del testo di un elemento ti dà tutto **`textContent`**: il testo dell'elemento e di tutti
i suoi discendenti, attaccato, senza tag. C'è però un dettaglio che ti farà sbagliare
almeno una volta: **gli spazi e gli a capo del file HTML fanno parte del testo**.

```js prova
palco.innerHTML = `
  <p class="verso">
    e <span class="luogo">il pioppo</span> nudo tace nella sera;
  </p>`;

const verso = palco.querySelector(".verso");
console.log(JSON.stringify(verso.textContent));
console.log(verso.textContent.trim());
console.log(palco.querySelector(".verso .luogo").textContent);
```

```text
"\n    e il pioppo nudo tace nella sera;\n  "
e il pioppo nudo tace nella sera;
il pioppo
```

Nella prima riga ho usato `JSON.stringify` (settimana 2) per **vedere** gli invisibili:
il testo comincia con un a capo (`\n`) e quattro spazi, quelli che nel file servivano a
rientrare la riga, e finisce con un altro a capo e due spazi. `trim()` (settimana 1) li
toglie. Nota anche che `textContent` del verso comprende il testo dello `<span>` dentro
di lui: «il pioppo» fa parte del verso.

Gli **attributi** si leggono con `getAttribute`, che riceve il nome dell'attributo e
restituisce il valore, sempre come stringa. Se l'attributo non c'è, restituisce `null`:

```js prova
palco.innerHTML = `
  <li data-fase="txt-3" class="matita" title="revisione a matita">T1</li>
  <li>senza attributi</li>`;

const [t1, altro] = palco.querySelectorAll("li");
console.log(t1.getAttribute("data-fase"));
console.log(t1.getAttribute("title"));
console.log(altro.getAttribute("data-fase"));
```

```text
txt-3
revisione a matita
null
```

(La prima riga dopo la scena usa la **destrutturazione** della settimana 2: i primi due
elementi trovati vanno nelle costanti `t1` e `altro`. Funziona anche con una NodeList.)

Due proprietà di comodo, per gli attributi più comuni: `el.id` è l'id (stringa vuota se
non c'è) e `el.className` è il valore intero dell'attributo `class`. Il giorno 4 vedremo
strumenti migliori per le classi e per gli attributi `data-`.

> **Se vieni da Python.** `getAttribute("n")` è il `el.get("n")` di lxml: stringa se
> l'attributo c'è, `null` (il `None` di JavaScript) se non c'è. `textContent` invece non
> è il `.text` di lxml: è tutto il testo, discendenti compresi, come
> `"".join(el.itertext())`. Nell'HTML il problema del `.tail` non si pone mai, perché
> `textContent` raccoglie tutto.

## 9. Quando non trova niente

Che cosa succede se il selettore non corrisponde a niente? `querySelector` restituisce
**`null`**. Di per sé non è un errore. L'errore arriva un attimo dopo, quando chiedi a
`null` il suo `textContent`:

```js prova errore
palco.innerHTML = `<h1 id="titolo">Novembre</h1>`;

const titolo = palco.querySelector("#Titolo");
console.log(titolo);
console.log(titolo.textContent);
```

```text
null
✗ TypeError: Cannot read properties of null (reading 'textContent')
```

Ho scritto `#Titolo` con la maiuscola: i selettori distinguono maiuscole e minuscole
negli id e nelle classi, quindi non trova niente, e `titolo` vale `null`. La riga dopo
fallisce con il messaggio più frequente di tutto il JavaScript per il web:
*TypeError: Cannot read properties of null (reading 'textContent')*, cioè «errore di
tipo: non posso leggere le proprietà di null (cercavo di leggere `textContent`)».
Quando lo vedi, la domanda da farti è sempre la stessa: **quale `querySelector` ha
trovato niente, e perché?** Le cause, in ordine di frequenza: un errore di battitura
nel selettore, il punto o il cancelletto dimenticati (`"titolo"` cerca un *elemento*
`<titolo>`, che non esiste), l'elemento che non c'è ancora nella pagina (domani vedremo
quando succede).

Due modi per difendersi, quando un elemento potrebbe mancare davvero:

```js prova
palco.innerHTML = `<h1 id="titolo">Novembre</h1>`;

const sottotitolo = palco.querySelector("h2");
if (sottotitolo === null) {
  console.log("nessun sottotitolo");
} else {
  console.log(sottotitolo.textContent);
}
console.log(palco.querySelector("h2")?.textContent);
```

```text
nessun sottotitolo
undefined
```

Il primo è il controllo esplicito con `if`. Il secondo usa il `?.` della settimana 2:
`x?.textContent` vuol dire «il `textContent` di `x`, ma se `x` è `null` fermati e dai
`undefined`». È comodo, ma il controllo con `if` è più chiaro quando poi devi decidere
che cosa fare.

C'è anche l'errore del selettore scritto male, che il browser non sa nemmeno leggere:

```js prova errore
palco.querySelector(".scheda[");
```

```text
✗ SyntaxError: Failed to execute 'querySelector' on 'Element': '.scheda[' is not a valid selector.
```

«Non è riuscito a eseguire `querySelector` su un elemento: `.scheda[` non è un selettore
valido». Qui manca la quadra di chiusura. (È il messaggio di Edge; altri browser lo
scrivono più corto, per esempio `'.scheda[' is not a valid selector`, ma il senso è lo
stesso.)

## 10. La console sulla pagina vera

I riquadri «Esegui» sono comodi, ma lavorano su un palco vuoto. Ora prova sulla pagina
vera. Apri `scheda.html` con il server (paragrafo 3), premi F12 e scegli la scheda
**Console** (scorciatoia diretta: Ctrl+Maiusc+J; su Mac Cmd+Opzione+J). Scrivi una riga
alla volta, premendo Invio:

```js
document.querySelector("#titolo").textContent
document.querySelectorAll(".verso").length
document.querySelectorAll(".luogo").length
document.querySelector('[data-fase="txt-3"]').title
```

Le risposte sono `'Novembre'`, `12`, `6` e `'revisione a matita'`. (La console di Edge
mostra le stringhe fra apici, a differenza dei riquadri del corso.) I versi sono 12, i
luoghi evidenziati nel testo 6: il settimo luogo con varianti di «Novembre» è il titolo,
che nel testo non è evidenziato.

Poi prova a **cambiare** la pagina:

```js
document.querySelector("#titolo").textContent = "Nebbia"
```

Il titolo cambia sotto i tuoi occhi: hai rimesso il titolo della prima stesura. Ricarica
la pagina, e torna «Novembre». Hai cambiato il DOM, non il file: è esattamente quello che
farà il tuo codice.

## 11. Nel tuo codice

Ecco la parte HTML e CSS di uno dei tuoi strumenti, il vocabolario SKOS del *Castello*:
[4-vocabolario-skos.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/4-vocabolario-skos.html#L22-L31)
(castello-anima-TEI-IA), righe 22–31:

```html
.hidden{display:none}
</style></head><body>
<header><h1>Vocabolario SKOS — <em>Il Castello dell'anima</em></h1>
<div class="sub">Vista navigabile del vocabolario controllato (generato da <code>tassonomia-gh.xml</code>). 10 ConceptScheme · 60 Concept.</div></header>
<div class="bar">
  <input type="search" id="q" placeholder="Cerca etichetta, notation o definizione…">
  <span class="count" id="cnt"></span>
  <label class="load">carica un .ttl… <input type="file" id="file" accept=".ttl,text/turtle" style="display:none"></label>
</div>
<main id="out"></main>
```

Adesso puoi leggerlo:

- Riga 22: l'ultima regola CSS del foglio di stile, che sta dentro un elemento
  `<style>` nella stessa pagina invece che in un file a parte. È la nostra `.nascosto`:
  una classe che nasconde.
- Riga 23: `</style></head><body>` chiude lo stile, chiude l'intestazione e apre il
  corpo, tutto su una riga. Al browser va bene; per chi legge, uno a capo aiuterebbe.
- Riga 24: un `<header>` con il titolo `<h1>`; `<em>` è il corsivo «di enfasi».
- Riga 26: la barra degli strumenti, un `<div>` con classe `bar`.
- Riga 27: la **casella di ricerca**: un `<input>` (elemento vuoto, senza chiusura) di
  tipo `search`, con id `q` e un testo d'esempio (`placeholder`) che sparisce quando si
  scrive. Venerdì ne costruirai una uguale per il catalogo degli autografi.
- Riga 28: uno `<span>` vuoto con id `cnt`: il posto dove il JavaScript scriverà quanti
  concetti si vedono.
- Riga 29: un `<input type="file">`, cioè il pulsante «scegli un file», **nascosto** con
  `style="display:none"`: uno stile scritto direttamente nell'attributo `style`
  dell'elemento invece che in una regola. Il trucco è che l'`<input>` sta dentro una
  `<label>`, e cliccare sull'etichetta equivale a cliccare sul campo: così si vede
  un'etichetta elegante al posto del pulsante grigio del browser.
- Riga 31: un `<main>` vuoto con id `out` (*output*): tutto il contenuto lo
  costruirà il JavaScript.

Più in alto, alla riga 10, c'è un selettore di attributo: `input[type=search]`, «gli
`<input>` il cui attributo `type` vale `search`». Le virgolette intorno al valore, nei
selettori, si possono omettere quando il valore è una parola semplice.

E alla riga 78 il JavaScript trova la casella così: `document.getElementById("q")`.
`getElementById` è un modo più antico (e un po' più veloce) di dire
`document.querySelector("#q")`: cerca per id, senza il cancelletto. Lo troverai spesso
nel codice scritto con l'AI; nel corso usiamo `querySelector`, che sa fare tutto.

## 12. Gli esercizi di oggi

Apri `moduli/03-la-pagina/esercizi.js` in VS Code. Le funzioni della sezione
`G1` ricevono una `radice`: un elemento (o il `document` intero) dentro cui cercare. Il
test prepara un pezzo di catalogo come questo, con quattro schede (una senza titolo e
senza `data-id`) e un paragrafo con classe `titolo` **fuori** dalle schede, per
controllare che i tuoi selettori siano precisi:

```html
<section id="catalogo">
  <h2>Catalogo</h2>
  <ul>
    <li class="scheda" data-id="AuIn1">
      <span class="titolo">
        Un triste canto, un dolce e triste canto
      </span>
      <span class="data">fra il 1930 e il 1932</span>
    </li>
    <li class="scheda" data-id="AuIn2"><span class="titolo">Amore</span><span class="data">28 gennaio 1931</span></li>
    <li class="scheda"><span class="data">una scheda senza titolo e senza data-id</span></li>
    <li class="scheda" data-id="Esempio1"><span class="titolo">Novembre</span></li>
  </ul>
  <p class="titolo">Un titolo fuori dalle schede</p>
</section>
```

### Esercizio 1 · `testoDi(radice, selettore)`

Il testo, senza spazi ai lati, del primo elemento che corrisponde al selettore; `null`
se non ce n'è nessuno. Con il pezzo di catalogo qui sopra,
`testoDi(radice, ".scheda .titolo")` dà `"Un triste canto, un dolce e triste canto"`
(senza gli a capo che lo circondano nel file) e `testoDi(radice, "h1")` dà `null`.

```js
export function testoDi(radice, selettore) {
  const el = radice.___(selettore);
  if (el === ___) {
    return null;
  }
  return el.___.___();
}
```

<details>
<summary>Suggerimento 1</summary>

Paragrafi 6, 8 e 9: si cerca con `querySelector`, si controlla che il risultato non sia
`null`, si legge `textContent` e si toglie lo spazio con `trim`.
</details>

<details>
<summary>Suggerimento 2</summary>

I quattro buchi sono `querySelector`, `null`, `textContent`, `trim`.
</details>

### Esercizio 2 · `contaSchede(radice)`

Quante schede (elementi con classe `scheda`) ci sono dentro la radice. Con il pezzo di
catalogo, 4. Una riga.

<details>
<summary>Suggerimento</summary>

`querySelectorAll` con il selettore di classe, e la `length` del risultato.
</details>

### Esercizio 3 · `titoli(radice)`

L'array dei titoli delle schede, in ordine, senza spazi ai lati:
`["Un triste canto, un dolce e triste canto", "Amore", "Novembre"]`. Attenzione: il
`<p class="titolo">` fuori dalle schede **non** va preso. Il selettore giusto fa già
tutto il lavoro di scelta.

```js
export function titoli(radice) {
  const risultato = [];
  for (const el of radice.querySelectorAll(___)) {
    risultato.push(___);
  }
  return risultato;
}
```

<details>
<summary>Suggerimento 1</summary>

Ti serve il selettore di discendenza del paragrafo 4: «un `.titolo` dentro una
`.scheda`». Con il solo `.titolo` prenderesti anche il paragrafo fuori.
</details>

<details>
<summary>Suggerimento 2</summary>

Il selettore è `".scheda .titolo"` (con lo spazio); nel `push` va
`el.textContent.trim()`. Se preferisci, tutto in una riga:
`return Array.from(radice.querySelectorAll(".scheda .titolo")).map(el => el.textContent.trim());`
</details>

### Esercizio 4 · `idSchede(radice)`

L'array dei valori di `data-id` delle schede, in ordine: `["AuIn1", "AuIn2", "Esempio1"]`.
La terza scheda non ha `data-id`: `getAttribute` per lei dà `null`, e va saltata.

<details>
<summary>Suggerimento 1</summary>

Stesso schema dell'esercizio 3, ma sulle `.scheda`. Dentro il ciclo leggi
`scheda.getAttribute("data-id")` in una costante, e fai `push` solo se non è `null`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  const risultato = [];
  for (const scheda of radice.querySelectorAll(".scheda")) {
    const id = scheda.getAttribute("data-id");
    if (id !== null) {
      risultato.push(id);
    }
  }
  return risultato;
```

Un'alternativa elegante: il selettore `".scheda[data-id]"` prende solo le schede che
**hanno** l'attributo, e allora il controllo non serve più.
</details>

**Come verificare.** Salva `esercizi.js`. Con il server acceso apri
`http://localhost:8000/verifica.html`, scegli «Settimana 3 · La pagina web e il
DOM» e «giorno 1», e premi **Verifica**. Per ogni test vedi ✓, ✗ (con «atteso» e
«ottenuto») oppure ○ se la funzione è ancora da scrivere.

## 13. Verifica e diario

1. Che differenza c'è fra il file `scheda.html` e il DOM di `scheda.html`?
2. Che cosa trova il selettore `.scheda.didattico`? E `.scheda .didattico`?
3. Che cosa restituisce `palco.querySelector("h6")` se nel palco non c'è nessun `<h6>`?
   E `palco.querySelectorAll("h6")`?
4. Leggi il messaggio *TypeError: Cannot read properties of null (reading 'textContent')*:
   che cosa è successo, e dove cerchi l'errore?

<details>
<summary>Risposte</summary>

1. Il file è il testo sul disco; il DOM è l'albero che il browser costruisce in memoria
   leggendolo. Il JavaScript cambia il DOM; il file resta com'era.
2. `.scheda.didattico` (attaccati): un elemento che ha **tutte e due** le classi.
   `.scheda .didattico` (con lo spazio): un elemento con classe `didattico` che sta
   **dentro** un elemento con classe `scheda`.
3. `null`. `querySelectorAll` invece restituisce una NodeList vuota, con `length` 0.
4. Il codice ha chiesto `textContent` a qualcosa che vale `null`: quasi sempre è un
   `querySelector` che non ha trovato niente. Si controlla il selettore di quella riga
   (battitura, punto o cancelletto, maiuscole) e se l'elemento esiste davvero.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 3 · G1».
