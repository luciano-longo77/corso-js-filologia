# Settimana 3 · Giorno 4 · Gli eventi: far rispondere la pagina

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- registrare una funzione che parte quando succede qualcosa, con `addEventListener`;
- distinguere gli eventi `click`, `input` e `change`, e sapere quando arriva ciascuno;
- leggere l'oggetto evento: `type`, `target`, `currentTarget`, e fermare il comportamento predefinito;
- accendere e spegnere classi con `classList.toggle`, e leggere gli attributi `data-` con `dataset`;
- usare la **delega degli eventi**: un solo ascoltatore per molti pulsanti.

Fin qui il tuo codice partiva, faceva il suo lavoro dall'alto in basso e finiva. Una
pagina interattiva funziona diversamente: il codice prepara la pagina e poi **aspetta**.
Quando il lettore clicca sulla sigla di una fase, scrive nella casella di ricerca o
sceglie un componimento da un menu, il browser chiama una funzione che hai preparato
prima. Oggi impari a preparare quelle funzioni. Alla fine i pulsanti delle fasi di
`scheda.html` e la «Vista compatta» di `catalogo.html` funzioneranno.

---

## 1. Una funzione che aspetta

Un **evento** è qualcosa che succede nella pagina: un clic, un tasto premuto, il testo
di un campo che cambia. Per reagire a un evento si **registra** una funzione su un
elemento, con `addEventListener` («aggiungi un ascoltatore di eventi»):

```js prova
const pulsante = document.createElement("button");
pulsante.textContent = "Mostra la fase";
palco.append(pulsante);

pulsante.addEventListener("click", () => {
  console.log("hai cliccato");
});

console.log("ascoltatore registrato");
pulsante.click();
pulsante.click();
```

```text
ascoltatore registrato
hai cliccato
hai cliccato
```

`addEventListener` riceve due cose: il **nome dell'evento**, come stringa (`"click"`),
e una **funzione**, qui una funzione freccia della settimana 1. La funzione non parte
subito: il browser se la tiene da parte e la chiama **ogni volta** che sul pulsante
succede un clic. Per questo «ascoltatore registrato» compare per primo: quando il
codice arriva a quella riga, nessuno ha ancora cliccato.

Le ultime due righe, `pulsante.click()`, **simulano** un clic: il browser si comporta come
se il lettore avesse cliccato. Le uso nei riquadri per mostrarti l'uscita, e i test le
usano per controllare i tuoi esercizi. Ma il pulsante è vero: dopo aver eseguito il
riquadro, cliccalo tu, sotto il pulsante ▶ Esegui, e guarda comparire un nuovo
«hai cliccato» a ogni clic.

Una funzione registrata così si chiama **ascoltatore** (*listener*) o **gestore**
(*handler*) dell'evento. Può essere una funzione freccia scritta lì, come sopra, oppure
una funzione con un nome, definita prima:

```js prova
const pulsante = document.createElement("button");
pulsante.textContent = "Tb0";
palco.append(pulsante);

function annuncia() {
  console.log("fase scelta: Tb0");
}

pulsante.addEventListener("click", annuncia);
pulsante.click();
```

```text
fase scelta: Tb0
```

Attenzione alla riga di `addEventListener`: c'è scritto `annuncia`, **senza parentesi**.
Stai passando la funzione, perché il browser la chiami più tardi. È l'errore più tipico
della giornata: scrivere `annuncia()`, con le parentesi.

```js prova
const pulsante = document.createElement("button");
pulsante.textContent = "Tb0";
palco.append(pulsante);

function annuncia() {
  console.log("fase scelta: Tb0");
}

pulsante.addEventListener("click", annuncia());
console.log("ora clicco");
pulsante.click();
pulsante.click();
```

```text
fase scelta: Tb0
ora clicco
```

Con le parentesi, `annuncia()` viene eseguita **subito**, una volta sola, mentre si
registra l'ascoltatore; il suo risultato (`undefined`, perché non ha `return`) è ciò
che arriva ad `addEventListener`. E un ascoltatore `undefined` il browser lo ignora
**senza dire niente**: nessun errore, e i clic non fanno nulla. Se un pulsante «non
risponde» e la console è pulita, controlla le parentesi.

## 2. L'oggetto evento

Quando il browser chiama l'ascoltatore, gli passa un argomento: un oggetto che descrive
l'evento. Se la tua funzione ha un parametro, lo riceve; per convenzione lo si chiama
`evento` (nel codice in inglese, `event` o `e`).

```js prova
palco.innerHTML = '<button data-fase="txt-1"><abbr title="prima stesura">Tb0</abbr></button>';
const pulsante = palco.querySelector("button");

pulsante.addEventListener("click", evento => {
  console.log(evento.type);
  console.log(evento.target.tagName);
  console.log(evento.currentTarget.tagName);
});

pulsante.querySelector("abbr").click();
```

```text
click
ABBR
BUTTON
```

Tre proprietà che userai:

- **`type`** è il nome dell'evento, `"click"`;
- **`target`** è l'elemento su cui l'evento è **nato**: qui ho cliccato sull'`<abbr>`
  dentro il pulsante, e il `target` è l'`<abbr>` (`tagName` è il nome del tag, sempre in
  maiuscolo per gli elementi HTML);
- **`currentTarget`** è l'elemento su cui sta l'**ascoltatore**: il pulsante.

Perché l'ascoltatore del pulsante ha sentito un clic avvenuto sull'`<abbr>`? Perché gli
eventi **risalgono** l'albero. Un clic su un elemento avviene anche su suo genitore, sul
genitore del genitore, e così via fino a `document`: se clicchi su una parola in un verso,
hai cliccato anche sul verso, sulla strofa, sul testo. Il termine tecnico è
**propagazione** (*bubbling*, «risalire come una bolla»). È ciò che rende possibile la
delega del paragrafo 6.

## 3. Tre eventi: `click`, `input`, `change`

Ci sono decine di eventi; per il corso ne bastano tre.

**`click`**: un clic (o un tocco sul telefono, o Invio su un pulsante selezionato con la
tastiera). Si usa su pulsanti e collegamenti.

**`input`**: arriva su un campo di testo **a ogni modifica**, lettera per lettera. Il
valore attuale del campo sta nella sua proprietà **`value`**:

```js prova
const campo = document.createElement("input");
const uscita = document.createElement("output");
palco.append(campo, " ", uscita);

campo.addEventListener("input", () => {
  uscita.textContent = `hai scritto: ${campo.value}`;
});

campo.value = "txt";
console.log(JSON.stringify(uscita.textContent));
campo.dispatchEvent(new Event("input"));
console.log(JSON.stringify(uscita.textContent));
```

```text
""
"hai scritto: txt"
```

(Uso `JSON.stringify` per vedere anche le stringhe vuote, che altrimenti sarebbero una
riga bianca.) Guarda bene la prima riga dell'uscita: l'uscita è ancora **vuota**. Assegnare `campo.value` dal codice
cambia il contenuto del campo, ma **non** fa scattare l'evento: gli eventi `input`
arrivano quando scrive una persona. Per simularlo, il codice deve «spedire» l'evento a
mano: `campo.dispatchEvent(new Event("input"))`, cioè «crea un nuovo evento di tipo
`input` e consegnalo al campo». È quello che fanno i test dei tuoi esercizi. Dopo aver
eseguito il riquadro, prova a scrivere tu nel campo: l'uscita si aggiorna lettera per
lettera.

**`change`**: arriva quando un valore è **cambiato e confermato**. Su un menu a tendina
(`<select>`), appena scegli una voce diversa; su un campo di testo, solo quando esci dal
campo (per questo, per una casella di ricerca, si usa `input`). Su una casella di spunta,
quando la spunti o la togli.

```js prova
palco.innerHTML = `
  <select>
    <option value="txt-c">Tc</option>
    <option value="txt-1">Tb0</option>
    <option value="txt-3">T1</option>
  </select>`;
const scelta = palco.querySelector("select");

scelta.addEventListener("change", () => {
  console.log(`fase scelta: ${scelta.value}`);
});

console.log(scelta.value);
scelta.value = "txt-3";
scelta.dispatchEvent(new Event("change"));
```

```text
txt-c
fase scelta: txt-3
```

Il `value` di un `<select>` è il `value` dell'`<option>` scelta: il testo visibile è la
sigla, il valore è l'id. È lo stesso ponte fra quello che vede il lettore e l'`xml:id`
del TEI che fanno gli attributi `data-`.

Nota anche la prima riga: all'inizio il menu mostra già una scelta (la prima opzione),
ma nessun evento `change` è arrivato. Se la pagina deve mostrare qualcosa che dipende
dalla scelta, deve farlo **anche all'inizio**, non solo quando la scelta cambia. Uno
degli esercizi di oggi controlla proprio questo.

## 4. Accendere e spegnere le classi: `toggle`

Ieri hai usato `classList.add`, `remove` e `contains`. Il quarto metodo è il più usato
con gli eventi: **`toggle`**, «interruttore». Se la classe c'è la toglie, se non c'è la
mette, e restituisce `true` o `false` per dire com'è rimasta:

```js prova
const note = document.createElement("ul");
console.log([note.classList.toggle("nascosto"), note.className]);
console.log([note.classList.toggle("nascosto"), note.className]);
console.log([note.classList.toggle("nascosto", true), note.className]);
console.log([note.classList.toggle("nascosto", true), note.className]);
```

```text
[true, "nascosto"]
[false, ""]
[true, "nascosto"]
[true, "nascosto"]
```

Ogni riga stampa una coppia: che cosa ha restituito `toggle`, e com'è l'attributo
`class` subito dopo.

Le prime due righe: accesa, spenta. Le ultime due mostrano la forma con un **secondo
argomento**, `true` o `false`: allora `toggle` non alterna più, ma **impone** lo stato
indicato (`true` = classe presente). `toggle("attiva", condizione)` è un modo compatto
per dire «metti la classe se la condizione è vera, toglila se è falsa».

Unito a un evento e alla regola CSS `.nascosto { display: none; }` di lunedì, `toggle`
fa un pulsante «mostra / nascondi» in tre righe:

```js prova
palco.innerHTML = `
  <style>#palco .nascosto { display: none; }</style>
  <button>Mostra o nascondi le note</button>
  <ul class="nascosto"><li>v. 6: lo spazio bianco è colmato con «buono».</li></ul>`;
const pulsante = palco.querySelector("button");
const note = palco.querySelector("ul");

pulsante.addEventListener("click", () => {
  note.classList.toggle("nascosto");
});

pulsante.click();
console.log(note.classList.contains("nascosto"));
```

```text
false
```

Dopo un clic simulato la classe `nascosto` è stata tolta. Clicca tu il pulsante sotto il riquadro: la nota appare e scompare.
(Il piccolo `<style>` dentro la scena dà la regola CSS al solo palco; nelle pagine vere
le regole stanno in `stile.css`.)

## 5. Gli attributi `data-` con `dataset`

Lunedì hai letto `data-fase` con `getAttribute("data-fase")`. Per gli attributi che
cominciano con `data-` c'è una scorciatoia: la proprietà **`dataset`**, un oggetto che
ha una proprietà per ogni attributo `data-`, con il nome **senza** il prefisso:

```js prova
palco.innerHTML = '<button data-fase="txt-2" data-num-luoghi="6">Tb1</button>';
const pulsante = palco.querySelector("button");

console.log(pulsante.dataset.fase);
console.log(pulsante.dataset.numLuoghi);
console.log(pulsante.dataset.mano);

pulsante.dataset.mano = "pen1";
console.log(pulsante);
```

```text
txt-2
6
undefined
<button data-fase="txt-2" data-num-luoghi="6" data-mano="pen1">Tb1</button>
```

- `data-fase` diventa `dataset.fase`;
- un nome con trattini, `data-num-luoghi`, diventa `dataset.numLuoghi`: i trattini
  spariscono e la lettera dopo ogni trattino diventa maiuscola. Si chiama *camelCase*
  (le maiuscole in mezzo sembrano le gobbe di un cammello);
- un attributo che non c'è dà `undefined` (non `null`, come `getAttribute`: è una
  proprietà mancante di un oggetto, settimana 2);
- assegnare una proprietà di `dataset` crea o cambia l'attributo.

Il valore è sempre una **stringa**: `dataset.numLuoghi` è `"6"`, non il numero 6. Se ti
serve un numero, `Number(pulsante.dataset.numLuoghi)` (settimana 1).

## 6. La delega degli eventi

In `scheda.html` ci sono quattro pulsanti di fase. Si potrebbe registrare un ascoltatore
su ciascuno, con un ciclo. Funziona, ma c'è un modo migliore, che sfrutta la
propagazione del paragrafo 2: **un solo ascoltatore sul contenitore**, che quando sente
un clic guarda da dove viene.

```js prova
palco.innerHTML = `
  <div class="pulsanti-fase">
    <button data-fase="txt-c"><abbr>Tc</abbr></button>
    <button data-fase="txt-1"><abbr>Tb0</abbr></button>
    <button data-fase="txt-2"><abbr>Tb1</abbr></button>
  </div>`;
const contenitore = palco.querySelector(".pulsanti-fase");

contenitore.addEventListener("click", evento => {
  const pulsante = evento.target.closest("[data-fase]");
  if (pulsante === null) {
    return;
  }
  console.log(`fase: ${pulsante.dataset.fase}`);
});

palco.querySelectorAll("abbr")[1].click();
palco.querySelector('[data-fase="txt-2"]').click();
contenitore.click();
```

```text
fase: txt-1
fase: txt-2
```

Riga per riga, dentro l'ascoltatore:

- il clic può nascere sull'`<abbr>` o sul `<button>` (dipende da dove cade il
  puntatore), oppure nello spazio fra i pulsanti, cioè sul contenitore stesso;
- **`closest(selettore)`** parte dall'elemento e risale verso la radice, e restituisce
  il **primo** elemento che corrisponde al selettore, compreso l'elemento di partenza; se
  non ne trova, `null`. Dall'`<abbr>` risale al suo `<button data-fase>`; dal `<button>`
  si ferma subito su sé stesso; dal contenitore non trova niente;
- se non ha trovato niente, `return` fa uscire subito dalla funzione: il clic non era su
  un pulsante, e non c'è niente da fare. È il terzo clic simulato, che infatti non stampa
  nulla.

Questo schema si chiama **delega degli eventi**: il contenitore ascolta per conto dei
suoi figli. Ha due vantaggi. Il primo: un ascoltatore invece di quattro (o di
quattrocento, se un giorno ci saranno i luoghi varianti di tutto il corpus). Il secondo,
più importante: funziona anche per gli elementi **aggiunti dopo**. Se il JavaScript
costruisce nuovi pulsanti (e venerdì l'elenco del catalogo verrà ricostruito a ogni
lettera scritta nella ricerca), non bisogna ricordarsi di registrare nuovi ascoltatori:
il contenitore c'è sempre, e sente anche loro.

> **Il comportamento predefinito.** Alcuni elementi hanno un comportamento loro: un clic
> su un collegamento `<a href="#note">` fa saltare la pagina alla sezione `note`; il
> tasto Invio in un modulo lo «invia» e ricarica la pagina. Se il tuo ascoltatore deve
> fare qualcos'altro al posto di quello, chiama `evento.preventDefault()` («impedisci il
> comportamento predefinito») all'inizio della funzione. Lo vedrai nel tuo codice, qui
> sotto.

## 7. Prova sulla pagina vera

Apri `scheda.html` con il server e la console (F12). Scrivi:

```js
document.querySelector("#titolo").addEventListener("click", () => console.log("titolo cliccato"))
```

La console risponde `undefined` (è il valore restituito da `addEventListener`: niente).
Ora clicca sul titolo «Novembre» nella pagina: in console compare «titolo cliccato», a
ogni clic. Ricarica la pagina e clicca di nuovo: niente. L'ascoltatore stava nel DOM in
memoria, e ricaricando è sparito con lui.

Prova anche la propagazione:

```js
document.querySelector("#testo").addEventListener("click", evento => console.log(evento.target.textContent))
```

Clicca su un verso, poi su una parola evidenziata: l'ascoltatore sta sulla sezione del
testo, ma il `target` è l'elemento esatto che hai cliccato.

## 8. Nel tuo codice

Nella pagina sulla struttura del manoscritto che hai visto martedì,
[script.js](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/Micro-commits/MC-1/output/cartulazione/script.js#L33-L42)
(castello-dell-anima-edizione), righe 33–42, collega la barra di navigazione ai capitoli:

```js
        // Smooth nav scroll
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.getElementById(btn.dataset.target);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
```

- Riga 34: tutti gli elementi con classe `nav-btn` (sono i collegamenti `<a href="#cap1"
  class="nav-btn" data-target="cap1">` della barra), e per ciascuno, con `forEach`, una
  funzione: è un ascoltatore **per ogni pulsante**, il contrario della delega.
- Riga 35: il clic, con l'oggetto evento chiamato `e`.
- Riga 36: `preventDefault()`: niente salto brusco verso `#cap1`, che è il comportamento
  predefinito del collegamento...
- Riga 37: ...perché al suo posto si trova il capitolo con l'id scritto in `data-target`
  (`btn.dataset.target`: il `dataset` del paragrafo 5)...
- Righe 38–40: ...e, se c'è, ci si arriva con uno scorrimento morbido (`scrollIntoView`
  con `behavior: 'smooth'`). Il controllo `if (target)` è la difesa contro il `null` di
  lunedì, scritta con la «falsità» di `null` (settimana 1).

Ci sono solo sei pulsanti, quindi un ascoltatore per ciascuno va benissimo. Poche righe
sopra,
[righe 28–30](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/Micro-commits/MC-1/output/cartulazione/script.js#L28-L30),
c'è il `toggle` con il secondo argomento del paragrafo 4:

```js
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.target === current);
            });
```

«Per ogni pulsante: classe `active` accesa se il suo `data-target` è il capitolo che si
sta leggendo, spenta altrimenti». È esattamente lo schema dell'esercizio 4 di oggi, in
una riga.

E ora la parte HTML della stessa pagina,
[schema-carte.html](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/Micro-commits/MC-1/output/cartulazione/schema-carte.html#L75),
riga 75, ripetuta per ogni capitolo:

```html
            <div class="chapter-header" onclick="toggleChapter(this)">
```

È il primo dei tre modi di martedì: il codice nell'attributo `onclick`. `this`, lì
dentro, è l'elemento cliccato. Funziona perché `script.js` è uno script normale, e le sue
funzioni (`toggleChapter`, `toggleAll`, `setView`) sono **globali**, visibili da tutta la
pagina. Se un giorno trasformassi `script.js` in un modulo, come consiglia il corso, i
clic smetterebbero di funzionare, con questo messaggio in console:

```text
Uncaught ReferenceError: toggleChapter is not defined
```

perché le funzioni di un modulo non sono globali. Il passaggio a un modulo, quindi,
richiede di sostituire gli `onclick` con `addEventListener`: per esempio un solo
ascoltatore sulla linea del tempo che, con `evento.target.closest(".chapter-header")`,
capisce quale intestazione è stata cliccata. È la delega del paragrafo 6.

## 9. Gli esercizi di oggi

Sezione `G4` di `esercizi.js`. Le funzioni ricevono elementi già pronti (pulsanti,
campi, contenitori) e registrano ascoltatori; non restituiscono niente. I test le
provano simulando clic e scrittura, come nei riquadri.

### Esercizio 1 · `alterna(pulsante, bersaglio, classe = "nascosto")`

A ogni clic sul **pulsante**, la `classe` del **bersaglio** si accende se è spenta e si
spegne se è accesa. Un clic sul bersaglio, invece, non deve fare niente.

<details>
<summary>Suggerimento</summary>

```js
  pulsante.addEventListener("click", () => {
    bersaglio.classList.toggle(classe);
  });
```
</details>

### Esercizio 2 · `collegaCampo(campo, uscita)`

Un'anteprima del puntatore: mentre si scrive un id nel campo, l'uscita mostra come si
scrive quel riferimento in un attributo `@wit` o `@hand`. Se nel campo c'è `txt-2`,
l'uscita mostra `#txt-2`; gli spazi ai lati vanno tolti (`  pen1 ` dà `#pen1`); se il
campo è vuoto o ha solo spazi, l'uscita è vuota (senza `#`).

<details>
<summary>Suggerimento 1</summary>

Un ascoltatore di `"input"` sul campo. Dentro: leggi `campo.value.trim()` in una
costante, poi decidi che cosa scrivere in `uscita.textContent`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  campo.addEventListener("input", () => {
    const valore = campo.value.trim();
    uscita.textContent = valore === "" ? "" : `#${valore}`;
  });
```
</details>

### Esercizio 3 · `mostraScelta(selettore, uscita, catalogo)`

Un menu a tendina le cui opzioni hanno come `value` gli id del catalogo (`"AuIn1"`,
`"AuIn2"`...). L'uscita deve mostrare l'`etichetta` (giorno 2) della voce scelta:
`"AuIn2 · Amore"`. Se nessuna voce ha quell'id, l'uscita è vuota. E deve mostrarla
**subito**, per la scelta iniziale, non solo al primo `change` (paragrafo 3).

```js
export function mostraScelta(selettore, uscita, catalogo) {
  function aggiorna() {
    const voce = catalogo.___(v => v.id === selettore.value);
    uscita.textContent = voce ? ___ : "";
  }
  ___;
  selettore.addEventListener(___, aggiorna);
}
```

<details>
<summary>Suggerimento 1</summary>

Il trucco è dare un nome alla funzione che aggiorna l'uscita: così puoi sia chiamarla
subito, sia passarla ad `addEventListener` (senza parentesi!). Per trovare la voce,
`find` della settimana 2: restituisce `undefined` se non trova niente.
</details>

<details>
<summary>Suggerimento 2</summary>

I buchi: `find`, `etichetta(voce)`, `aggiorna()`, `"change"`.
</details>

### Esercizio 4 · `selezionaFase(contenitore, uscita)`

La delega del paragrafo 6, completa. Il contenitore ha dei pulsanti con `data-fase`.
**Un solo** ascoltatore di `"click"`, sul contenitore. A ogni clic su un pulsante (o su
qualcosa dentro un pulsante):

- quel pulsante riceve la classe `attiva`, e **tutti gli altri** la perdono;
- l'uscita mostra il suo `data-fase`, letto con `dataset`.

Un clic nel contenitore ma fuori dai pulsanti non cambia niente. Un test aggiunge un
pulsante **dopo** aver chiamato la tua funzione, e controlla che funzioni anche lui: con
un ascoltatore per pulsante non passerebbe.

<details>
<summary>Suggerimento 1</summary>

Parti dal riquadro del paragrafo 6. Al posto del `console.log`, due passi: un ciclo
`for...of` su `contenitore.querySelectorAll("[data-fase]")` che toglie `attiva` a
tutti, poi `pulsante.classList.add("attiva")` e
`uscita.textContent = pulsante.dataset.fase`.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  contenitore.addEventListener("click", evento => {
    const pulsante = evento.target.closest("[data-fase]");
    if (pulsante === null) {
      return;
    }
    for (const altro of contenitore.querySelectorAll("[data-fase]")) {
      altro.classList.remove("attiva");
    }
    pulsante.classList.add("attiva");
    uscita.textContent = pulsante.dataset.fase;
  });
```

Con il `toggle` a due argomenti del paragrafo 4, il ciclo e la riga dopo si possono
fondere: `altro.classList.toggle("attiva", altro === pulsante)` per ogni pulsante.
</details>

**Come verificare.** Pagina di verifica, «Settimana 3», «giorno 4». Poi le due pagine:
in `scheda.html` i pulsanti delle fasi si colorano quando li clicchi, «Fase scelta»
mostra l'id, e il pulsante delle note le mostra e le nasconde; in `catalogo.html` il
pulsante «Vista compatta» nasconde e rimostra le righe dei dettagli.

## 10. Verifica e diario

1. Che differenza c'è fra `pulsante.addEventListener("click", aggiorna)` e
   `pulsante.addEventListener("click", aggiorna())`?
2. Assegni `campo.value = "txt-1"` dal codice: l'ascoltatore di `input` parte?
3. Clicchi su un `<abbr>` dentro un `<button>`, e l'ascoltatore sta sul `<div>` che
   contiene i pulsanti. Chi sono `evento.target` ed `evento.currentTarget`?
4. Come si legge con `dataset` l'attributo `data-num-versi`? E che tipo di valore dà?

<details>
<summary>Risposte</summary>

1. La prima passa la funzione, che il browser chiamerà a ogni clic. La seconda la esegue
   subito, una volta, e passa il suo risultato (di solito `undefined`): i clic poi non
   fanno niente, senza errori.
2. No: gli eventi `input` arrivano da ciò che fa una persona. Dal codice si simula con
   `campo.dispatchEvent(new Event("input"))`.
3. `target` è l'`<abbr>` (dove il clic è nato); `currentTarget` è il `<div>` (dove sta
   l'ascoltatore). Per arrivare al pulsante: `evento.target.closest("button")`.
4. `el.dataset.numVersi` (i trattini diventano maiuscole). Dà sempre una stringa, o
   `undefined` se l'attributo manca.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 3 · G4».
