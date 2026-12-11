# Settimana 3 · Giorno 3 · Creare elementi: `textContent`, `innerHTML` e la sicurezza

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- creare elementi nuovi con `createElement` e metterli nella pagina con `append`;
- dare a un elemento testo (`textContent`), attributi (`setAttribute`) e classi (`classList.add`);
- che cosa fa `innerHTML`, e perché con i dati è pericoloso: la regola del corso;
- costruire un elenco HTML a partire da un array di oggetti, con funzioni che restituiscono elementi;
- svuotare e togliere elementi (`replaceChildren`, `remove`).

Finora hai letto la pagina. Oggi la **scrivi**: crei elementi che nel file HTML non ci
sono, e li aggiungi al DOM. È il cuore di ogni visualizzazione: il catalogo di venerdì,
il testo di una fase nella settimana 6, le barre dei grafici nella settimana 7 sono
tutti elementi costruiti dal JavaScript a partire dai dati. E oggi c'è anche la regola
di sicurezza più importante del corso.

---

## 1. Creare un elemento

Per creare un elemento si chiede al documento di fabbricarlo, con `createElement` e il
nome del tag:

```js prova
const titolo = document.createElement("h2");
titolo.textContent = "Novembre";
console.log(titolo);
palco.append(titolo);
```

```text
<h2>Novembre</h2>
```

Tre passi, sempre gli stessi:

1. `document.createElement("h2")` crea un `<h2>` **vuoto**. L'elemento esiste in
   memoria, ma non è ancora da nessuna parte: non sta nella pagina, non ha un genitore.
   È come un foglio scritto e non ancora inserito nel fascicolo;
2. `titolo.textContent = "Novembre"` gli dà il testo. Ieri hai **letto** `textContent`;
   assegnargli un valore con `=` lo **scrive**, sostituendo tutto il contenuto;
3. `palco.append(titolo)` lo mette nel palco, come **ultimo figlio**. Solo adesso lo
   vedi comparire sotto il riquadro.

Nota che `console.log(titolo)` funziona anche prima dell'`append`: l'elemento esiste già,
con il suo testo. Questa separazione fra «costruire» e «mettere nella pagina» è
utilissima: puoi costruire un pezzo intero (un elenco con tutte le sue voci) fuori dalla
pagina, e aggiungerlo alla fine, in un colpo solo. Gli esercizi di oggi lavorano così:
le tue funzioni **restituiscono** elementi, e chi le chiama decide dove metterli.

> **Se vieni da Python.** È lo stesso di lxml: `etree.Element("seg")` crea un elemento
> senza genitore, `parent.append(el)` lo aggiunge come ultimo figlio. Qui però c'è un
> solo modo di creare un elemento (`document.createElement`), perché ogni elemento
> appartiene a un documento.

## 2. `append`: elementi e testo insieme

`append` accetta più argomenti, e accetta anche **stringhe**, che diventano testo. È
il modo naturale di costruire un contenuto misto, come un verso con un luogo variante
evidenziato:

```js prova
const luogo = document.createElement("span");
luogo.textContent = "il pioppo";
luogo.classList.add("luogo");

const verso = document.createElement("p");
verso.append("e ", luogo, " nudo tace nella sera;");

console.log(verso);
console.log(verso.textContent);
palco.append(verso);
```

```text
<p>e <span class="luogo">il pioppo</span> nudo tace nella sera;</p>
e il pioppo nudo tace nella sera;
```

Il verso contiene tre pezzi: un testo, lo `<span>`, un altro testo. Gli spazi alla fine
del primo testo e all'inizio del terzo li ho messi io: `append` non aggiunge niente di
suo. (La riga `luogo.classList.add("luogo")` dà la classe: la vediamo al paragrafo 4.)

Due altre cose che `append` fa, e che conviene sapere:

**Un elemento sta in un posto solo.** Se fai `append` di un elemento che è già da
qualche parte, lo **sposti**, non lo copi:

```js prova
const prima = document.createElement("ul");
const seconda = document.createElement("ul");
const voce = document.createElement("li");
voce.textContent = "Tb1";

prima.append(voce);
console.log(prima.children.length, seconda.children.length);
seconda.append(voce);
console.log(prima.children.length, seconda.children.length);
```

```text
1 0
0 1
```

`children` è l'elenco dei **figli elementi** di un elemento (gli elementi direttamente
dentro di lui); `children.length` li conta. Dopo il secondo `append`, la voce è passata
dal primo al secondo elenco. Se ti serve la stessa voce in due posti, devi crearne due.

**Ci sono i fratelli di `append`.** `prepend` aggiunge in testa invece che in coda;
`before` e `after`, chiamati su un elemento, aggiungono qualcosa subito prima o subito
dopo di lui, come fratello. Nel corso ti basterà quasi sempre `append`.

## 3. Togliere e svuotare

Per togliere un elemento dalla pagina c'è `remove()`, che si chiama sull'elemento
stesso. Per svuotare un elemento di tutto il suo contenuto, `replaceChildren()` senza
argomenti. Con degli argomenti, `replaceChildren` svuota e poi aggiunge quelli: è un
«svuota e riempi» in una riga.

```js prova
const elenco = document.createElement("ul");
for (const sigla of ["Tc", "Tb0", "Tb1", "T1"]) {
  const li = document.createElement("li");
  li.textContent = sigla;
  elenco.append(li);
}
console.log(elenco.children.length);

elenco.querySelector("li").remove();
console.log(elenco.children.length);

elenco.replaceChildren();
console.log(elenco.children.length);
console.log(elenco);
```

```text
4
3
0
<ul></ul>
```

Il ciclo `for...of` della settimana 1 crea un `<li>` per ogni sigla. Poi tolgo il primo
(quello di Tc), poi svuoto tutto. `replaceChildren` ti servirà venerdì: ogni volta che
la ricerca cambia, l'elenco si svuota e si riempie con le voci giuste.

## 4. Attributi e classi

Gli attributi si scrivono con **`setAttribute`**, che riceve il nome e il valore (una
stringa). È il compagno del `getAttribute` di lunedì:

```js prova
const sigla = document.createElement("abbr");
sigla.textContent = "Tb0";
sigla.setAttribute("title", "txt-1");
sigla.setAttribute("data-mano", "pen1");
console.log(sigla);
console.log(sigla.getAttribute("title"));
```

```text
<abbr title="txt-1" data-mano="pen1">Tb0</abbr>
txt-1
```

Se l'attributo c'era già, `setAttribute` ne cambia il valore. Per toglierlo, c'è
`removeAttribute("title")`.

Per le **classi** si potrebbe usare `setAttribute("class", ...)`, ma c'è uno strumento
migliore: **`classList`**, l'elenco delle classi dell'elemento, con i suoi metodi.
`classList.add` aggiunge una classe **senza toccare le altre**:

```js prova
const li = document.createElement("li");
li.classList.add("scheda");
console.log(li);
li.classList.add("didattico");
console.log(li);
li.classList.add("scheda");
console.log(li);
console.log(li.classList.contains("didattico"));
li.classList.remove("didattico");
console.log(li);
```

```text
<li class="scheda"></li>
<li class="scheda didattico"></li>
<li class="scheda didattico"></li>
true
<li class="scheda"></li>
```

- `add` aggiunge una classe; se c'è già, non la ripete (terza riga);
- `contains` chiede se c'è, e risponde `true` o `false`;
- `remove` la toglie.

Con `setAttribute("class", "didattico")` invece avresti **sostituito** tutto
l'attributo, perdendo `scheda`. Il giorno 4 aggiungiamo il quarto metodo, `toggle`.

Un dettaglio, che i test di oggi controllano: un elemento a cui non hai mai dato una
classe non ha l'attributo `class` per niente (`<li></li>`). Se scrivi
`li.classList.add("")` con una stringa vuota, il browser protesta con un errore; se
scrivi `li.className = ""`, ottieni `<li class=""></li>`, che non è la stessa cosa.
Quando la classe può mancare, controlla prima con un `if`.

## 5. `innerHTML`: comodo e pericoloso

Lunedì, per preparare la scena dei riquadri, ho usato `innerHTML`. È una proprietà che
contiene l'HTML **dentro** un elemento, come stringa. Si può leggere:

```js prova
const verso = document.createElement("p");
verso.append("e ", "il pioppo");
const luogo = document.createElement("span");
luogo.textContent = " nudo";
verso.append(luogo);
console.log(verso.innerHTML);
```

```text
e il pioppo<span> nudo</span>
```

E si può **scrivere**: il browser prende la stringa, la legge come HTML e costruisce
gli elementi che descrive. Sembra la scorciatoia perfetta: invece di tre righe con
`createElement`, una stringa sola.

```js prova
const elenco = document.createElement("ul");
elenco.innerHTML = '<li class="scheda">Novembre</li><li class="scheda">Amore</li>';
console.log(elenco.children.length);
console.log(elenco.querySelector(".scheda").textContent);
```

```text
2
Novembre
```

Il problema arriva quando nella stringa entrano dei **dati**: un titolo, una nota, il
contenuto di un file. Con `innerHTML`, **tutto quello che somiglia a un tag diventa un
tag**. Prendi una nota d'apparato scritta con una convenzione comune, le parentesi
angolari per le integrazioni:

```js prova
const nota = document.createElement("p");
nota.innerHTML = "v. 8: si integra <me> per un guasto del supporto";
console.log(nota.textContent);

const giusta = document.createElement("p");
giusta.textContent = "v. 8: si integra <me> per un guasto del supporto";
console.log(giusta.textContent);
```

```text
v. 8: si integra  per un guasto del supporto
v. 8: si integra <me> per un guasto del supporto
```

Con `innerHTML`, il browser ha letto `<me>` come l'apertura di un elemento sconosciuto
chiamato `me`, e la sillaba integrata è **sparita** dal testo che il lettore vede. Con
`textContent`, il testo resta testo: i caratteri `<` e `>` restano caratteri. Per un
filologo è già abbastanza grave: un'edizione che perde lettere senza dirlo.

Ma c'è di peggio. Alcuni tag possono contenere **codice**. Prova tu, sulla pagina vera:
apri `scheda.html` con il server, apri la console (F12) e scrivi questa riga, che mette
nel titolo un «titolo» con dentro un'immagine finta:

```js
document.querySelector("#titolo").innerHTML = 'Nebbia <img src="x" onerror="alert(\'eseguito!\')">'
```

Compare una finestrella con scritto «eseguito!». Che cosa è successo? `innerHTML` ha
creato un vero elemento `<img>`; il browser ha provato a caricare l'immagine `x`, che non
esiste; l'errore di caricamento ha fatto scattare l'attributo `onerror`, che contiene
codice JavaScript, e il browser l'ha **eseguito**. Qui il codice è un innocuo `alert`;
ma al suo posto potrebbe esserci qualsiasi cosa: leggere quello che c'è nella pagina,
mandarlo altrove, cambiarla. Si chiama **iniezione di codice** (in inglese *cross-site
scripting*, XSS), ed è uno dei problemi di sicurezza più diffusi del web.

Ora la stessa riga con `textContent`:

```js
document.querySelector("#titolo").textContent = 'Nebbia <img src="x" onerror="alert(\'eseguito!\')">'
```

Nessuna finestrella: il titolo mostra, lettera per lettera, tutta la stringa. Il codice
non è diventato un tag, quindi non è stato eseguito.

«Ma i miei dati li scrivo io», potresti obiettare. Oggi sì. Ma il visualizzatore della
settimana 8 aprirà **file TEI scelti dal lettore**; il catalogo può arrivare da un JSON
scritto da altri; un titolo può contenere un `<` per ragioni filologiche del tutto
legittime. E soprattutto: non si può ricordare ogni volta quali dati sono «sicuri».
Serve una regola che valga sempre.

> **La regola del corso.** I **dati** entrano nella pagina **solo** con `textContent`
> (e gli attributi con `setAttribute`). `innerHTML` si usa solo con stringhe **fisse**,
> scritte da te nel codice, senza `${...}` che inseriscono dati: per esempio
> `innerHTML = ""` per svuotare, o per preparare una scena negli esempi.

> **Se vieni da Python.** È lo stesso principio di `re.escape`
> ([settimana 3, giorno 5](https://luciano-longo77.github.io/corso-python-filologia/#02-testo-unicode/giorno-5)): quando un
> testo che viene dai dati finisce dentro un linguaggio con caratteri speciali (là le
> espressioni regolari, qui l'HTML), i caratteri speciali vanno neutralizzati. Con
> `textContent` lo fa il browser per te.

## 6. Costruire un elenco dai dati

Ecco il lavoro di tutta la giornata in piccolo: un array di oggetti (un catalogo in
miniatura, come nella settimana 2) che diventa un elenco nella pagina.

```js prova
const catalogo = [
  { id: "AuIn2", titolo: "Amore", data: "28 gennaio 1931" },
  { id: "AuIn5", titolo: "A una nuvola", data: "5 aprile 1932" },
  { id: "Esempio1", titolo: "Novembre", data: "14 novembre 1932" },
];

const elenco = document.createElement("ul");
for (const voce of catalogo) {
  const li = document.createElement("li");
  li.setAttribute("data-id", voce.id);
  li.textContent = `${voce.titolo} (${voce.data})`;
  elenco.append(li);
}
palco.append(elenco);
console.log(elenco.children.length);
console.log(elenco.children[2]);
```

```text
3
<li data-id="Esempio1">Novembre (14 novembre 1932)</li>
```

Per ogni voce: un `<li>`, l'attributo `data-id` con l'id, il testo con un template
literal (che è sicuro, perché finisce in `textContent`), e l'`append` nell'elenco. Alla
fine, l'elenco intero entra nel palco.

Quando il codice per costruire una voce cresce, conviene metterlo in una **funzione che
restituisce un elemento**. Il ciclo diventa più leggibile, e la funzione si può
provare da sola:

```js prova
function voceSemplice(voce) {
  const li = document.createElement("li");
  li.setAttribute("data-id", voce.id);

  const titolo = document.createElement("span");
  titolo.classList.add("titolo");
  titolo.textContent = voce.titolo;

  li.append(titolo, ` · ${voce.data}`);
  return li;
}

const catalogo = [
  { id: "AuIn2", titolo: "Amore", data: "28 gennaio 1931" },
  { id: "Esempio1", titolo: "Novembre", data: "14 novembre 1932" },
];

console.log(voceSemplice(catalogo[0]));

const elenco = document.createElement("ul");
elenco.append(...catalogo.map(voceSemplice));
palco.append(elenco);
console.log(elenco.children.length);
```

```text
<li data-id="AuIn2"><span class="titolo">Amore</span> · 28 gennaio 1931</li>
2
```

Guarda la riga con `map`: `catalogo.map(voceSemplice)` trasforma l'array di oggetti in
un array di elementi `<li>` (il `map` della settimana 2, a cui passo direttamente il nome
della funzione), e i tre puntini dello **spread**, sempre della settimana 2, lo
«spargono» come argomenti separati di `append`. È equivalente al ciclo `for...of` di
prima: usa la forma che leggi meglio.

Gli esercizi di oggi sono questo schema, in quattro funzioni che si appoggiano una
sull'altra: un aiuto generico per creare elementi, le sigle delle fasi, la voce di un
componimento, l'elenco intero.

## 7. Nel tuo codice

In `manink` c'è un elenco costruito dai file che l'utente trascina nella pagina:
[web/index.html](https://github.com/luciano-longo77/manink-manoscritti/blob/main/web/index.html#L259-L272)
(manink-manoscritti), righe 259–272:

```js
function mostraElenco() {
  const ul = $("#elenco");
  ul.innerHTML = "";
  carte.forEach((c, i) => {
    const li = document.createElement("li");
    const anteprima = c.tipo !== "PAGE/ALTO" && !/\.tiff?$/i.test(c.file.name)
      ? `<img alt="" src="${URL.createObjectURL(c.file)}">` : `<img alt="">`;
    li.innerHTML = `${anteprima}<span>${c.file.name}</span><span class="tipo">${c.tipo}</span>
      <span class="peso">${peso(c.file.size)}</span><button title="rimuovi" aria-label="rimuovi">×</button>`;
    li.querySelector("button").onclick = () => { carte.splice(i, 1); mostraElenco(); };
    ul.appendChild(li);
  });
  aggiornaPulsante();
}
```

Ormai lo puoi leggere quasi tutto:

- Riga 260: `$` è l'abbreviazione di `document.querySelector` che hai visto ieri.
- Riga 261: `ul.innerHTML = ""` svuota l'elenco. È l'uso consentito dalla regola: una
  stringa fissa (vuota). `ul.replaceChildren()` farebbe lo stesso.
- Riga 262: `carte.forEach((c, i) => {...})` è un ciclo sull'array `carte`: per ogni
  elemento `c`, con il suo indice `i`, esegue la funzione. Fa lo stesso lavoro di un
  `for...of`.
- Riga 263: un `<li>` creato con `createElement`, come i nostri.
- Righe 264–265: un'**espressione condizionale** (`condizione ? a : b`, settimana 1)
  sceglie fra due pezzi di HTML: un'immagine d'anteprima, oppure un'immagine vuota per i
  file XML e TIFF. `/\.tiff?$/i.test(...)` è un'espressione regolare che riconosce i nomi
  che finiscono in `.tif` o `.tiff`.
- Righe 266–267: tutto il contenuto della voce in un solo `innerHTML`, con dentro, alla
  riga 266, **`${c.file.name}`: il nome del file, cioè un dato**.
- Riga 268: il pulsante «×» per togliere il file dall'elenco; `onclick` lo vedremo
  domani.
- Riga 269: `appendChild` è la versione più antica di `append`: accetta un solo
  elemento, e niente stringhe.

La riga 266 viola la regola del corso. Su Mac e su Linux un nome di file può contenere
`<` e `>`: un'immagine chiamata `c. 12r <recto>.jpg` perderebbe `<recto>` nell'elenco,
e un nome costruito apposta potrebbe eseguire codice, come l'`onerror` del paragrafo 5.
Il rischio pratico qui è basso (i file sono quelli che l'utente sceglie dal proprio
computer, e la pagina gira sul suo browser), ma è proprio il tipo di riga che, copiata
in un altro contesto, diventa un problema vero. La versione sicura costruisce gli stessi
elementi a mano:

```js
    const nome = document.createElement("span");
    nome.textContent = c.file.name;          // il dato entra come testo
    const tipo = document.createElement("span");
    tipo.classList.add("tipo");
    tipo.textContent = c.tipo;
    li.append(immagine, nome, tipo, ...);    // e così per gli altri pezzi
```

Più righe, nessuna sorpresa.

Un altro tuo strumento sceglie una strada diversa: invece di rinunciare a `innerHTML`,
**neutralizza** i caratteri pericolosi prima di inserirli. In
[4-vocabolario-skos.html](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/4-vocabolario-skos.html#L49)
(castello-anima-TEI-IA), riga 49:

```js
const esc=s=>(s||"").replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
```

`esc` (*escape*) sostituisce `&`, `<` e `>` con le loro forme «innocue» dell'HTML
(`&amp;`, `&lt;`, `&gt;`), che il browser mostra come caratteri e non legge come tag. Il
codice poi scrive `${esc(c.pref)}` dentro gli `innerHTML`. Funziona, a due condizioni:
non dimenticare **mai** `esc` su un dato (basta una volta), e non usarla dentro un
attributo, perché questa versione non neutralizza le virgolette `"`. (Nel visualizzatore
dell'indice, nello stesso repository, la `esc` della
[riga 116](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L116)
neutralizza anche `"`, e infatti è usata pure in un attributo `title`.) Con
`textContent` le due condizioni spariscono: è per questo che nel corso preferiamo lui.

## 8. Gli esercizi di oggi

Sezione `G3` di `esercizi.js`. Quattro funzioni che si appoggiano una sull'altra; alla
fine, `catalogo.html` mostrerà le schede di tutto il catalogo. Usa le funzioni del
giorno 2 dove servono: sono nello stesso file.

### Esercizio 1 · `creaElemento(tag, testo = "", classe = "")`

Un aiuto che userai in tutti gli altri: crea un elemento con quel nome; se `testo` non è
vuoto, diventa il suo `textContent`; se `classe` non è vuota, la aggiunge con
`classList.add`. Restituisce l'elemento.

- `creaElemento("span", "Amore", "titolo")` → `<span class="titolo">Amore</span>`
- `creaElemento("li")` → `<li></li>` (senza `class=""`!)
- `creaElemento("span", "<b>Amore</b>")` → uno `<span>` che contiene **il testo**
  `<b>Amore</b>`, non un elemento `<b>`.

```js
export function creaElemento(tag, testo = "", classe = "") {
  const el = document.___(tag);
  if (testo !== "") {
    el.___ = testo;
  }
  if (classe !== "") {
    el.classList.___(classe);
  }
  return el;
}
```

<details>
<summary>Suggerimento</summary>

`createElement`, `textContent`, `add`.
</details>

### Esercizio 2 · `fasiElemento(fasi)`

Riceve l'array `fasi` di una voce del catalogo (`[{ id: "txt-c", sigla: "Tc" }, ...]`) e
restituisce uno `<span class="fasi">` con un `<abbr>` per fase: la sigla come testo,
l'id nell'attributo `title` (così, passando con il mouse sulla sigla, il lettore vede
l'id della fase). Fra un `<abbr>` e l'altro, il testo `", "`:

```html
<span class="fasi"><abbr title="txt-c">Tc</abbr>, <abbr title="txt-1">Tb0</abbr></span>
```

La virgola va **fra** le sigle: non prima della prima, non dopo l'ultima. Con un array
vuoto, lo span resta vuoto.

<details>
<summary>Suggerimento 1</summary>

Crea lo span con `creaElemento("span", "", "fasi")`. Poi un ciclo sulle fasi: per
ognuna crea l'`<abbr>` con `creaElemento("abbr", fase.sigla)`, dagli il `title` con
`setAttribute`, e fai `append`. Resta la virgola: prima di aggiungere un `<abbr>`,
aggiungi `", "` **se lo span ha già dei figli** (`span.children.length > 0`).
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  const span = creaElemento("span", "", "fasi");
  for (const fase of fasi) {
    if (span.children.length > 0) {
      span.append(", ");
    }
    const abbr = creaElemento("abbr", fase.sigla);
    abbr.setAttribute("title", fase.id);
    span.append(abbr);
  }
  return span;
```

Un'alternativa con il ciclo `for` classico: `if (i > 0)` al posto del controllo sui
figli.
</details>

### Esercizio 3 · `voceElenco(voce)`

La scheda di un componimento: un `<li class="scheda">` con l'attributo `data-id`, e
dentro, in quest'ordine:

1. `<span class="titolo">` con il titolo;
2. `<span class="dettagli">` con la `descrizione(voce)` del giorno 2;
3. lo span di `fasiElemento(voce.fasi)`.

Se la voce ha `didattico: true` (solo `Esempio1`), il `<li>` ha **anche** la classe
`didattico`: in `catalogo.html` la sua scheda avrà il bordo verde. Un test controlla che
un titolo con dentro un `<img ...>` resti testo.

```js
export function voceElenco(voce) {
  const li = creaElemento("li", "", "scheda");
  li.setAttribute(___, voce.id);
  if (voce.didattico) {
    li.classList.add(___);
  }
  li.append(
    creaElemento("span", ___, "titolo"),
    creaElemento("span", ___, "dettagli"),
    ___,
  );
  return li;
}
```

<details>
<summary>Suggerimento</summary>

I buchi: `"data-id"`, `"didattico"`, `voce.titolo`, `descrizione(voce)`,
`fasiElemento(voce.fasi)`. La virgola dopo l'ultimo argomento di `append` è permessa
(si chiama virgola finale, *trailing comma*) e rende più comodo aggiungere righe.
</details>

### Esercizio 4 · `elencoCatalogo(catalogo)`

Un `<ul class="catalogo">` con una `voceElenco` per ogni voce, nello stesso ordine. Con
un catalogo vuoto, un `<ul class="catalogo"></ul>`.

<details>
<summary>Suggerimento</summary>

`creaElemento("ul", "", "catalogo")`, un ciclo `for...of` con `ul.append(voceElenco(voce))`,
e `return ul`. Oppure, in una riga dopo la creazione: `ul.append(...catalogo.map(voceElenco))`.
</details>

**Come verificare.** Pagina di verifica, «Settimana 3», «giorno 3». Poi ricarica
`catalogo.html`: compaiono le sette schede, con titolo, dettagli e sigle (passa con il
mouse su una sigla per vedere l'id della fase). La casella di ricerca è ancora spenta:
la accendi venerdì.

## 9. Verifica e diario

1. Dopo `const li = document.createElement("li")`, il `<li>` si vede nella pagina?
2. Che differenza c'è fra `el.textContent = "<b>x</b>"` e `el.innerHTML = "<b>x</b>"`?
3. Hai un `<li class="scheda">` e scrivi `li.setAttribute("class", "didattico")`. Quali
   classi ha adesso? E con `li.classList.add("didattico")`?
4. Quando è accettabile usare `innerHTML`, secondo la regola del corso?

<details>
<summary>Risposte</summary>

1. No: esiste in memoria, ma non ha un genitore. Si vede solo dopo un `append` (o
   simili) su un elemento che sta nella pagina.
2. Con `textContent` l'elemento contiene il **testo** `<b>x</b>`, tag compresi, come
   caratteri. Con `innerHTML` il browser legge la stringa come HTML e crea un elemento
   `<b>` con dentro `x`.
3. Con `setAttribute` solo `didattico`: l'attributo intero è stato sostituito. Con
   `classList.add`, tutte e due: `scheda didattico`.
4. Solo con stringhe fisse scritte nel codice, senza dati inseriti dentro: per esempio
   per svuotare (`innerHTML = ""`, ma c'è anche `replaceChildren()`). I dati entrano solo
   con `textContent` e `setAttribute`.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 3 · G3».
