# Settimana 1 · Giorno 1 · JavaScript, il browser e i tuoi strumenti

**Tempo:** circa un'ora: 30 minuti di lettura, prove e installazione, 25 di esercizi, 5 per il diario.
Oggi è il giorno più lungo della settimana, perché prepari gli strumenti una volta per tutte:
se ti serve più tempo, finisci domani la parte sul server. Da domani il lavoro è solo
JavaScript.

**Alla fine di oggi saprai:**
- che cos'è JavaScript, dove gira e perché serve per le visualizzazioni dei tuoi file TEI;
- aprire la console di Edge e farci i primi calcoli;
- usare i riquadri **▶ Esegui** della pagina del corso, modificarli e leggere i loro errori;
- aprire il corso in VS Code, accendere il server locale e usare la pagina di verifica;
- scrivere il tuo primo esercizio e vederlo diventare ✓, e riconoscere che cosa vogliono dire
  ✗, ○ e il riquadro rosso «Non riesco a caricare esercizi.js».

Prima di cominciare, una promessa: in questa settimana non c'è niente che tu debba sapere già.
Ogni parola tecnica viene spiegata la prima volta che compare. Se una cosa non ti torna,
scrivila nel diario: è un'informazione utile, non un fallimento.

---

## 1. Che cos'è JavaScript, e dove gira

JavaScript è il linguaggio di programmazione dei **browser**, cioè dei programmi con cui
apri le pagine web: Edge, Chrome, Firefox, Safari. Ogni browser contiene un **motore
JavaScript**, un programma dentro il programma che legge il codice JavaScript di una pagina
e lo esegue. Il motore di Edge si chiama V8 ed è lo stesso di Chrome: quello che funziona in
Edge funziona anche in Chrome, e quasi sempre negli altri browser.

Una pagina web è fatta di tre linguaggi, ognuno con il suo compito:

- **HTML** dice che cosa c'è nella pagina: un titolo, dei paragrafi, una tabella, un pulsante.
  È un linguaggio a marcatori, parente stretto dell'XML che conosci dal TEI;
- **CSS** dice come appare: caratteri, colori, margini;
- **JavaScript** dice che cosa *succede*: quando premi un pulsante, quando scegli una voce
  da un elenco, quando la pagina deve caricare un file e trasformarlo.

Pensa al visualizzatore che costruirai alla fine del corso. Scegli la fase «T1» da un elenco e
il testo del componimento cambia; passi con il mouse sopra una variante e compare la nota del
curatore; premi un pulsante e un grafico mostra quante cassature ha fatto ogni mano. Niente di
tutto questo è scritto nell'HTML: è JavaScript che legge il file TEI, ne ricostruisce le fasi
e riscrive la pagina mentre la guardi. È per questo che il corso esiste: per le
visualizzazioni interattive dei tuoi file TEI **non c'è alternativa** a JavaScript, perché è
l'unico linguaggio che il browser sa eseguire.

Due precisazioni che evitano confusioni frequenti:

- **JavaScript non è Java.** Il nome è un'operazione commerciale degli anni Novanta; i due
  linguaggi non hanno quasi niente in comune.
- **JavaScript non gira solo nel browser.** Esiste anche Node.js, un programma che esegue
  JavaScript nel terminale, come `python3` esegue Python. Lo nomineremo nella settimana 8;
  fino ad allora tutto il tuo JavaScript gira in Edge.

> **Se vieni da Python.** Python e JavaScript si dividono il lavoro così: Python lavora sui
> **file** (li controlla, li trasforma, li valida, nei tuoi script e nelle GitHub Actions);
> JavaScript lavora nella **pagina** che il lettore ha davanti. Molte idee sono le stesse nei
> due linguaggi (valori, variabili, funzioni, liste, cicli), e quando lo sono le lezioni lo
> dicono in un riquadro come questo. Non serve aver finito il corso Python per seguire questo.

## 2. La console di Edge

Il modo più rapido per parlare con il motore JavaScript è la **console**, una finestra del
browser in cui scrivi un'istruzione, premi Invio e vedi subito il risultato. È l'equivalente
dell'interprete interattivo di Python (quello con il prompt `>>>`).

Apri una pagina qualsiasi in Edge (va bene anche una scheda vuota), poi apri gli **strumenti
di sviluppo**, cioè il pannello che Edge mette a disposizione di chi scrive pagine web:

- **Windows:** premi **F12**, oppure **Ctrl+Maiusc+J** (che apre direttamente la console);
- **Mac:** premi **Cmd+Opzione+J**;
- con il mouse: menu «…» in alto a destra → «Altri strumenti» → «Strumenti di sviluppo».

La prima volta Edge può chiederti con una finestrella se vuoi davvero aprire gli strumenti di
sviluppo: rispondi di sì. Si apre un pannello con molte schede in alto («Elementi», «Console»,
«Origini», «Rete»…). Scegli **Console**. In basso c'è una riga con il segno `>`: è il
**prompt**, cioè la console che aspetta un'istruzione.

Scrivi, una riga alla volta, premendo Invio dopo ciascuna:

```text
2 + 3
7 * 6
"Novembre".length
"Novembre".toUpperCase()
```

La console risponde sotto ogni riga: `5`, `42`, `8`, `'NOVEMBRE'`. Che cosa hai fatto:

- `2 + 3` e `7 * 6`: JavaScript fa i conti. L'asterisco `*` è la moltiplicazione.
- `"Novembre"`: un testo fra virgolette si chiama **stringa** (*string*, in inglese:
  una «fila» di caratteri). Le virgolette dicono a JavaScript «questo non è un comando, è un
  testo».
- `.length` è la **lunghezza** della stringa: quanti caratteri contiene. «Novembre» ne ha 8.
- `.toUpperCase()` è un'operazione che si può chiedere a una stringa (si chiama *metodo*):
  restituisce lo stesso testo in maiuscolo. Le parentesi tonde finali vogliono dire
  «eseguila».

Nota che Edge mostra le stringhe fra **apici semplici**: `'NOVEMBRE'`. È solo il suo modo di
farti capire che quel risultato è un testo e non un nome. Puoi scrivere le stringhe con le
virgolette doppie o con gli apici semplici, sono la stessa cosa; in questo corso usiamo sempre
le doppie.

Adesso scrivi:

```text
console.log("Ciao, Bertolucci!")
```

La console stampa `Ciao, Bertolucci!` e subito sotto, in grigio, `undefined`. Perché due
righe? `console.log(...)` è l'istruzione che **stampa** un valore nella console: la prima riga
è la stampa. La seconda è la risposta della console alla domanda «quanto vale l'istruzione che
hai scritto?»: `console.log` stampa, ma non restituisce niente, e in JavaScript «niente» si
dice `undefined`. Quella riga grigia si può ignorare. Ne parliamo bene domani.

Quattro comodità della console:

- **Freccia su** (↑) richiama l'ultima istruzione: la correggi e premi di nuovo Invio.
- **Maiusc+Invio** va a capo senza eseguire: serve per scrivere più righe insieme.
- **Ctrl+L** (Mac: Cmd+K), oppure l'icona con il cerchio barrato in alto, pulisce la console.
- Se incolli del codice, Edge la prima volta può bloccare l'operazione con un avviso: è una
  protezione contro chi convince le persone a incollare codice malevolo. Se il codice l'hai
  copiato tu da questo corso, scrivi la frase che l'avviso ti chiede (di solito
  `allow pasting`) e premi Invio; poi incolla di nuovo.

> **Attenzione.** La console lavora sulla pagina che hai aperto in quel momento. Le istruzioni
> che scrivi lì non vengono salvate da nessuna parte: quando ricarichi la pagina, spariscono.
> La console serve per **provare**; il codice da tenere va in un file, con VS Code.

## 3. I riquadri «Esegui» della pagina del corso

La console di Edge è comoda, ma per seguire le lezioni c'è un modo più semplice: gli esempi
della pagina del corso. Molti blocchi di codice delle lezioni hanno sotto il pulsante
**▶ Esegui**. Premilo, e sotto il blocco compare un riquadro con ciò che il codice stampa con
`console.log`. Prova con questo:

```js prova
console.log("Ciao, Bertolucci!");
console.log(2 + 3);
console.log("Novembre".length);
```

L'uscita è:

```text
Ciao, Bertolucci!
5
8
```

Tre istruzioni, tre righe stampate, nell'ordine in cui sono scritte: il motore JavaScript legge
il codice dall'alto in basso, un'istruzione dopo l'altra.

Il punto e virgola `;` alla fine di ogni riga chiude un'istruzione, come il punto chiude una
frase. JavaScript, in molti casi, se la cava anche senza, ma è più sicuro metterlo sempre: in
questo corso lo mettiamo.

Il codice di un riquadro si può **modificare**: clicca dentro il blocco, cambia il testo e premi
di nuovo **▶ Esegui**. Se combini un pasticcio, **↺ Ripristina** rimette il codice originale.

**Prova tu.** Nel riquadro qui sopra, cambia `"Ciao, Bertolucci!"` in un saluto tuo e
`2 + 3` in `1931 - 1911` (quanti anni aveva Bertolucci nel 1931?). Esegui.

Tre cose da sapere sui riquadri, che li distinguono dalla console:

1. **Stampano solo con `console.log`.** Nella console di Edge, se scrivi `2 + 3`, vedi `5`
   anche senza `console.log`. In un riquadro no: un valore non stampato non compare. Se il
   codice non stampa niente, il riquadro te lo dice con «(nessuna uscita: il codice non stampa
   niente)».
2. **Ogni riquadro è separato dagli altri.** Gira in una piccola pagina vuota tutta sua: un
   nome definito in un riquadro non esiste in quello dopo. Per questo ogni esempio delle
   lezioni è completo, anche se ripete qualcosa dell'esempio precedente.
3. **Stampano in un modo un po' diverso dalla console di Edge.** Una stringa da sola esce
   senza virgolette (`Ciao`, non `'Ciao'`); dentro un elenco, con le virgolette doppie. Nelle
   lezioni l'uscita scritta è sempre quella del riquadro: se provi lo stesso codice nella
   console di Edge, cambiano solo virgolette e apici.

Questo esempio non stampa nulla: premi Esegui e guarda che cosa succede.

```js prova
2 + 3;
"Novembre".toUpperCase();
```

JavaScript ha fatto i conti e ha messo in maiuscolo, ma nessuno gli ha chiesto di mostrare il
risultato: il riquadro dice «(nessuna uscita)». **Prova tu**: aggiungi `console.log( ... )`
intorno alle due istruzioni ed esegui di nuovo.

## 4. Testi e numeri, e il segno `+`

Il segno `+` fa due lavori diversi, a seconda di che cosa ha ai lati. Fra due numeri **somma**;
fra due stringhe le **attacca** una dopo l'altra (si dice *concatena*):

```js prova
console.log(12 + 3);
console.log("Busta II, " + "fascicolo 4");
console.log("c. " + "12" + "r");
```

```text
15
Busta II, fascicolo 4
c. 12r
```

Attenzione agli spazi: `+` non ne aggiunge. Se li vuoi, devono stare dentro le virgolette, come
lo spazio dopo la virgola in `"Busta II, "`.

E se da un lato c'è una stringa e dall'altro un numero? JavaScript trasforma il numero in testo
e attacca:

```js prova
console.log("c. " + 12 + "r");
console.log("v. " + 3);
```

```text
c. 12r
v. 3
```

Comodo, ma con una trappola: JavaScript lavora da sinistra a destra, un `+` alla volta.

```js prova
console.log(1 + 2 + " carte");
console.log("carte " + 1 + 2);
```

```text
3 carte
carte 12
```

Nella prima riga JavaScript somma prima `1 + 2` (due numeri: fa 3), poi attacca `" carte"`.
Nella seconda attacca prima `"carte " + 1` (stringa e numero: `"carte 1"`), poi attacca `2`.
Se ti serve fare un conto dentro una frase, mettilo fra parentesi: `"carte " + (1 + 2)` dà
`carte 3`. Domani vedremo un modo più leggibile per comporre frasi con dentro dei valori.

> **Se vieni da Python.** In Python `"v. " + 3` è un errore (`TypeError: can only concatenate
> str (not "int") to str`) e devi scrivere `"v. " + str(3)`. JavaScript invece converte da
> solo. È più comodo, ma nasconde gli sbagli: se un numero ti arriva come stringa, `"1" + 2`
> fa `"12"`, non 3, e nessuno ti avverte.

### I commenti

Tutto ciò che segue `//` su una riga è un **commento**: JavaScript lo ignora, serve a chi legge.
Per commenti su più righe si usa `/* ... */`.

```js prova
// Questo è un commento: non viene eseguito.
console.log("Tc"); // anche questo è un commento, dopo l'istruzione
/* Un commento
   su più righe. */
```

```text
Tc
```

## 5. Quando qualcosa va storto: leggere un errore

Sbagliare è normale; quello che conta è saper leggere il messaggio. Esegui questo riquadro:
contiene un errore voluto.

```js prova errore
console.log("prima riga");
consolelog("seconda riga");
console.log("terza riga");
```

Il riquadro mostra, in rosso:

```text
prima riga
✗ ReferenceError: consolelog is not defined
```

Il messaggio, in inglese come tutti i messaggi d'errore del browser, ha due parti:

- `ReferenceError` è il **tipo** di errore. *Reference* vuol dire riferimento: hai usato un
  nome che JavaScript non conosce;
- `consolelog is not defined` è la **spiegazione**: «`consolelog` non è definito». Manca il
  punto fra `console` e `log`.

Nota anche che la prima riga è stata stampata e la terza no: JavaScript esegue in ordine e,
al primo errore, **si ferma**.

Un secondo tipo di errore è più drastico. Qui manca una virgoletta di chiusura:

```js prova errore
console.log("prima riga");
console.log("Novembre);
```

```text
✗ SyntaxError: Invalid or unexpected token
```

Questa volta non viene stampata nemmeno la prima riga. Un `SyntaxError` (errore di
**sintassi**, cioè di scrittura) vuol dire che JavaScript non riesce nemmeno a **leggere** il
codice, e quindi non ne esegue neanche un pezzo. *Invalid or unexpected token* significa
«elemento non valido o inatteso»: JavaScript ha trovato una virgoletta aperta e mai chiusa.
I `SyntaxError` sono quasi sempre una virgoletta, una parentesi o una graffa che manca, o una
in più.

Tieni a mente questa differenza, perché fra poco la ritroverai nella pagina di verifica:

| Errore | Quando si vede | Che cosa succede |
|---|---|---|
| `SyntaxError` | prima di cominciare | non viene eseguito niente |
| gli altri (`ReferenceError`, `TypeError`…) | durante l'esecuzione | il codice si ferma in quel punto |

**Prova tu.** Correggi i due riquadri (il punto mancante, la virgoletta mancante) ed eseguili
di nuovo.

## 6. Le funzioni, quanto basta per gli esercizi

Una **funzione** è un pezzo di codice con un nome, che riceve dei valori, fa un lavoro e
**restituisce** un risultato. Gli esercizi del corso sono tutti funzioni: tu ne scrivi il
corpo, i test le chiamano con valori diversi e controllano il risultato. Ecco una funzione
completa e il suo uso:

```js prova
function raddoppia(numero) {
  return numero * 2;
}

console.log(raddoppia(21));
console.log(raddoppia(6));
```

```text
42
12
```

Pezzo per pezzo:

1. `function` dice «sto definendo una funzione»; `raddoppia` è il suo nome.
2. Fra parentesi tonde c'è il **parametro**, `numero`: il nome che il valore ricevuto avrà
   dentro la funzione. Quando scrivi `raddoppia(21)`, dentro la funzione `numero` vale 21;
   quando scrivi `raddoppia(6)`, vale 6.
3. Le **parentesi graffe** `{ }` racchiudono il **corpo**, cioè le istruzioni della funzione.
   Le righe dentro sono rientrate di due spazi: in JavaScript il rientro serve solo a chi
   legge (sono le graffe a dire dove finisce il corpo), ma rende il codice molto più chiaro.
4. `return` **restituisce** il risultato a chi ha chiamato la funzione, e la funzione finisce
   lì.

Definire una funzione non la esegue: la prepara. La esegui quando la **chiami**, scrivendo il
nome con i valori fra parentesi: `raddoppia(21)`. Il valore fra parentesi si chiama
**argomento**.

Una funzione può ricevere più parametri, separati da virgole, e lavorare con le stringhe:

```js prova
function sigla(lettera, numero) {
  return lettera + numero;
}

console.log(sigla("Tb", 0));
console.log(sigla("T", 1));
```

```text
Tb0
T1
```

### `return` non è `console.log`

È la confusione più comune dei primi giorni, e conviene chiarirla subito. `console.log`
**mostra** un valore a te, nella console; `return` **consegna** un valore a chi ha chiamato la
funzione, che può usarlo per altro. Guarda:

```js prova
function sbagliata(numero) {
  console.log(numero * 2);
}

function giusta(numero) {
  return numero * 2;
}

const a = sbagliata(21);
const b = giusta(21);
console.log("a vale", a);
console.log("b vale", b);
```

```text
42
a vale undefined
b vale 42
```

(Due cose nuove: `const a = ...` dà il nome `a` al risultato, per riusarlo dopo; e
`console.log` può ricevere più valori separati da virgole, che stampa sulla stessa riga con
uno spazio in mezzo. Delle variabili parliamo bene domani.)

`sbagliata` stampa 42, ma non restituisce niente: chi l'ha chiamata riceve `undefined`. I test
degli esercizi guardano **solo** ciò che restituisci con `return`: una funzione che stampa il
risultato giusto ma non lo restituisce è, per i test, una funzione che non funziona.

### Il segnaposto degli esercizi

Negli esercizi troverai funzioni come questa:

```js
/**
 * Restituisce "Ciao, " seguito dal nome e da un punto esclamativo.
 *
 *   saluto("Luciano")  →  "Ciao, Luciano!"
 *   saluto("Attilio")  →  "Ciao, Attilio!"
 */
export function saluto(nome) {
  throw new Error("tocca a te");
}
```

- Il blocco fra `/**` e `*/` è un commento speciale, la **consegna**: dice che cosa la
  funzione riceve e che cosa deve restituire, con degli esempi. Leggila sempre per prima.
- `export` davanti a `function` vuol dire «questa funzione può essere usata da altri file»: è
  ciò che permette alla pagina di verifica di trovarla e provarla. Non toglierlo.
- `throw new Error("tocca a te")` è il **segnaposto**: un'istruzione che interrompe la funzione
  con un errore che dice «tocca a te». La pagina di verifica lo riconosce e segna l'esercizio
  come **da fare**. Il tuo compito è **cancellare quella riga** e scrivere al suo posto il
  corpo della funzione, con lo stesso rientro.

## 7. VS Code e i file del corso

Gli esercizi si scrivono in un file, con un **editor di codice**: usiamo Visual Studio Code
(VS Code), che hai già. Se non l'hai, si scarica gratis da
[code.visualstudio.com](https://code.visualstudio.com).

**La cartella del corso.** Il corso JavaScript ha un repository tutto suo,
`corso-js-filologia`, separato da quello del corso Python. Ti serve la sua cartella sul tuo
computer. Mettila **accanto** a `corso-python-filologia` (nella stessa cartella che la
contiene), non dentro:

- con il terminale, dalla cartella che contiene `corso-python-filologia`:

  ```bash
  git clone https://github.com/luciano-longo77/corso-js-filologia.git
  ```

  È lo stesso `git clone` del corso Python; per ricevere in seguito le novità del corso, dentro
  la cartella, `git pull`;
- oppure con GitHub Desktop: «File → Clone repository», e scegli `corso-js-filologia`;
- oppure scaricala dalla pagina del repository su GitHub con il pulsante verde «Code →
  Download ZIP» e scompattala. Con lo ZIP non potrai aggiornarla con `git pull`, ma per
  cominciare va benissimo.

Dentro `corso-js-filologia` devi vedere, fra le altre, le cartelle `moduli`, `dati`,
`strumenti` e il file `verifica.html`.

**Aprire il corso in VS Code.** In VS Code: menu «File → Apri cartella…» (su Mac «File →
Apri…»), scegli la cartella **`corso-js-filologia`** (proprio quella, non `moduli` né
una cartella più in alto) e conferma. Se VS Code chiede se ti fidi degli autori dei file,
rispondi di sì: sono i file del tuo corso.

A sinistra compare l'**Esplora risorse**, l'albero delle cartelle. Apri
`moduli → 01-primi-passi` e fai clic su `esercizi.js`: il file si apre a destra.
Contiene tutte le funzioni della settimana, divise per giorno: oggi lavori solo nella sezione
`G1`, in cima.

**Salvare.** Quando modifichi un file, nella sua linguetta in alto compare un **pallino**
pieno al posto della crocetta: vuol dire «modifiche non salvate». La pagina di verifica legge
il file **salvato**, non quello che vedi nell'editor: se dimentichi di salvare, verificherai
la versione vecchia. Salva con **Ctrl+S** (Mac: **Cmd+S**). Per non pensarci più, attiva il
salvataggio automatico: menu «File → Salvataggio automatico» (su Mac lo trovi nello stesso
menu «File»). Da quel momento VS Code salva da solo un istante dopo ogni modifica.

**Il terminale dentro VS Code.** VS Code ha un terminale integrato: menu «Terminale → Nuovo
terminale». Si apre nella parte bassa della finestra, già posizionato nella cartella che hai
aperto, cioè `corso-js-filologia`: è proprio il posto giusto per il prossimo passo.

> **Se vieni da Python.** È lo stesso VS Code del corso Python, e lo stesso modo di aprire la
> cartella del repository ([settimana 1, giorno 4](https://luciano-longo77.github.io/corso-python-filologia/#00-ambiente/giorno-4)).
> Per JavaScript non serve nessuna estensione: VS Code lo conosce già, e ti sottolinea in
> rosso gli errori di sintassi mentre scrivi.

## 8. Il server locale

Ultimo strumento, e il più nuovo. Per verificare gli esercizi usi una pagina web,
`verifica.html`, che carica il tuo `esercizi.js` e lo prova. Ma se apri quella pagina con un
doppio clic, non funziona. Perché?

Una pagina aperta con un doppio clic ha un indirizzo che comincia con `file://`. Per
sicurezza, il browser non lascia che una pagina così carichi altri file del tuo computer con
JavaScript: se lo facesse, qualunque pagina scaricata e aperta per sbaglio potrebbe leggere i
tuoi documenti. Il browser lo permette invece alle pagine che arrivano da un **server**, cioè
da un programma che risponde alle richieste del browser e gli consegna i file, come fa un sito
vero.

La soluzione è accendere un piccolo server **sul tuo computer**, che consegna al browser i
file della cartella del corso e nient'altro. Si chiama *locale* perché nessuno fuori dal tuo
computer può raggiungerlo. Il corso ne ha uno pronto, scritto in Python (poche decine di righe:
se sei curioso, è `strumenti/server.py`).

Nel terminale di VS Code, che è già nella cartella `corso-js-filologia`, scrivi:

- **Mac:**

  ```bash
  python3 strumenti/server.py
  ```

- **Windows:** prova nell'ordine questi tre comandi, finché uno funziona:

  ```bash
  python strumenti/server.py
  ```

  ```bash
  py strumenti/server.py
  ```

  ```bash
  python3 strumenti/server.py
  ```

  (Su Windows il nome del comando di Python dipende da come è stato installato. Le barre `/`
  vanno bene anche in PowerShell.)

Se tutto va bene, il terminale scrive:

```text
Server acceso. Apri nel browser:

    http://localhost:8000/verifica.html

Per spegnerlo: Ctrl+C
```

e il browser predefinito si apre da solo su quell'indirizzo. `localhost` vuol dire «questo
computer»; `8000` è la **porta**, una specie di numero di interno su cui il server risponde.
Se il browser che si apre non è Edge, copia l'indirizzo e incollalo in Edge.

Tre cose da sapere sul server:

- **Il terminale resta occupato.** Finché il server è acceso, quel terminale non accetta altri
  comandi: è normale, non si è bloccato. Se ti serve un terminale, aprine un altro (in VS Code,
  il **+** nel pannello del terminale).
- **Lascialo acceso** mentre lavori: dopo ogni modifica a `esercizi.js` basta salvare e
  premere «Verifica» nella pagina. Non serve riaccenderlo.
- **Per spegnerlo** premi **Ctrl+C** nel terminale (anche su Mac è Ctrl, non Cmd). Il terminale
  scrive `Server spento.` Domani lo riaccendi con lo stesso comando (nel terminale, la freccia
  su ↑ lo richiama).

### Se il server non parte

- **«La porta 8000 è occupata»**. Il messaggio completo è: *La porta 8000 è occupata: forse il
  server è già acceso in un altro terminale.* Succede quasi sempre perché il server è già
  acceso in un'altra finestra (magari di ieri, dimenticata aperta). Cerca quel terminale e
  usalo, oppure spegnilo con Ctrl+C e riaccendilo. Se non lo trovi, accendine uno su un'altra
  porta, aggiungendo il numero in fondo al comando: `python3 strumenti/server.py 8001`.
  L'indirizzo diventa allora `http://localhost:8001/verifica.html`.
- **«No such file or directory»** (Mac) o **«can't open file»** (Windows): il terminale non è
  nella cartella `corso-js-filologia`. Scrivi `pwd` per vedere dove sei e spostati con `cd`
  (oppure riapri la cartella giusta in VS Code e apri un nuovo terminale).
- **«command not found»** o **«non è riconosciuto come nome di cmdlet»**: quel comando di
  Python non esiste sul tuo computer. Su Windows prova gli altri due nomi; se nessuno funziona,
  Python non è installato o non è nel PATH: vedi il
  [giorno 1 del corso Python](https://luciano-longo77.github.io/corso-python-filologia/#00-ambiente/giorno-1), paragrafo 3.
- **Su Windows, il comando `python` apre il Microsoft Store** invece di eseguire: anche questo
  vuol dire che Python non è installato davvero. Installalo da python.org come spiegato al link
  qui sopra, oppure prova `py`.

> **La pagina aperta con un doppio clic.** Se apri `verifica.html` facendo doppio clic sul file
> (o trascinandolo nel browser), l'indirizzo comincia con `file:///` e la pagina mostra un
> riquadro giallo: *Hai aperto la pagina con un doppio clic: così il browser non può caricare
> gli esercizi.* Non è un guasto: chiudi la scheda, accendi il server e usa l'indirizzo che
> comincia con `http://localhost:8000/`. Lo stesso vale per tutte le pagine del corso che
> caricano file: si aprono **sempre** dal server.

## 9. La pagina di verifica

La pagina **Verifica degli esercizi** ha in alto una barra con quattro comandi:

- il **modulo**: scegli «Settimana 1 · Primi passi»;
- il **giorno**: scegli «giorno 1» (oppure «tutti i giorni» per vedere tutta la settimana);
- la casella **usa le soluzioni**: la spieghiamo fra un attimo, per ora lasciala vuota;
- il pulsante **Verifica**, che riesegue i test.

Sotto compare un sommario come `0 superati · 0 falliti · 3 da fare`, e un riquadro per ogni
test, con un segno:

- **○** (grigio): l'esercizio è **da fare**. La funzione contiene ancora il segnaposto
  `throw new Error("tocca a te")`;
- **✓** (verde): l'esercizio è **superato**;
- **✗** (rosso): l'esercizio è **fallito**. Sotto c'è la spiegazione: che cosa il test si
  aspettava e che cosa ha ottenuto dalla tua funzione.

Adesso, prima di scrivere qualsiasi cosa, tutti i test del giorno 1 sono ○. Se è così, il tuo
ambiente funziona.

**Usa le soluzioni.** Se spunti questa casella, la pagina prova le **soluzioni di
riferimento** del modulo (il file `soluzioni.js`) invece dei tuoi esercizi: tutti i test
diventano ✓. Serve a una cosa sola, controllare che il sistema di test funzioni. Toglila subito
dopo, altrimenti continui a verificare le soluzioni invece del tuo lavoro.

Nel menu dei moduli compaiono tutte e otto le settimane. Quelle non ancora scritte, se le
scegli, danno un errore di caricamento: è normale.

> **Trucco.** La pagina ricorda l'ultimo modulo scelto e mette le tue scelte nell'indirizzo
> (per esempio `...verifica.html?modulo=01-primi-passi&giorno=g1`). Aggiungi l'indirizzo ai
> preferiti di Edge: domani ti basta accendere il server e aprire il preferito.

## 10. Il primo esercizio, passo per passo

Facciamolo insieme, lentamente, perché è il ciclo di lavoro di tutto il corso: **scrivi, salva,
verifica, leggi il risultato, correggi**.

**Passo 1 · Leggi la consegna.** In `esercizi.js`, sezione G1, c'è `saluto`. La consegna dice:
riceve un nome, restituisce `"Ciao, "`, il nome e un punto esclamativo. `saluto("Luciano")`
deve dare `"Ciao, Luciano!"`.

**Passo 2 · Scrivi.** Cancella la riga `throw new Error("tocca a te");` e scrivi al suo posto:

```js
export function saluto(nome) {
  return "Ciao, " + nome + "!";
}
```

Attenzione: tocchi solo la riga dentro le graffe. La prima riga (con `export function`) e la
graffa di chiusura restano come sono.

**Passo 3 · Salva.** Ctrl+S (Cmd+S). Controlla che il pallino sulla linguetta sia sparito.

**Passo 4 · Verifica.** Torna in Edge, nella pagina di verifica, e premi **Verifica**. Il test
«saluto con il nome» diventa **✓**. Il sommario dice `1 superati · 0 falliti · 2 da fare`.

È il tuo primo programma JavaScript verificato. Sembra poco; è esattamente lo stesso
meccanismo con cui, fra qualche settimana, verificherai una funzione che ricostruisce il testo
della fase T1 di un componimento.

### Sbagliare apposta, per imparare a leggere ✗

Adesso rompi l'esercizio di proposito: togli lo spazio dopo la virgola, così:

```js
  return "Ciao," + nome + "!";
```

Salva e premi Verifica. Il test diventa **✗** e sotto compare:

```text
atteso:   "Ciao, Luciano!"
ottenuto: "Ciao,Luciano!"
```

Si legge così: il test ha chiamato `saluto("Luciano")` e si aspettava `"Ciao, Luciano!"`; la
tua funzione ha restituito `"Ciao,Luciano!"`. Confronta le due righe carattere per carattere,
una sotto l'altra: la differenza è lo spazio. Alcuni test aggiungono sopra una riga di
spiegazione in italiano, che ti dice che cosa controllano.

Rimetti lo spazio, salva, Verifica: di nuovo ✓.

### Sbagliare apposta, per imparare a leggere un errore di sintassi

Ultima prova, la più importante. Togli la virgoletta di chiusura dopo `Ciao, `:

```js
  return "Ciao, + nome + "!";
```

Salva e premi Verifica. Questa volta non vedi nessun test: vedi un **riquadro rosso** che dice
*Non riesco a caricare esercizi.js: di solito è un errore di sintassi (una parentesi o una
virgola). Apri la console del browser (F12, scheda Console) per vedere il numero di riga.* e
sotto il messaggio di JavaScript: `SyntaxError: Unexpected token '!'`.

Il messaggio va letto con un po' di immaginazione, mettendosi nei panni di JavaScript. Senza
la virgoletta dopo `Ciao, `, per lui la stringa è `"Ciao, + nome + "`: comincia alla prima
virgoletta e finisce alla seconda che trova. Subito dopo c'è un `!` fuori da ogni stringa, che
in quel punto non ha senso: *unexpected token*, «elemento inatteso». L'errore vero è un po'
prima di dove JavaScript se ne accorge. Succede quasi sempre così.

Ricordi il paragrafo 5? Un `SyntaxError` impedisce di leggere **tutto** il file: per questo
la pagina non riesce a provare nessuna funzione, nemmeno quelle scritte bene. Un solo carattere
sbagliato in un punto qualsiasi di `esercizi.js` blocca la verifica di tutta la settimana.

Per trovare il punto hai due strumenti:

1. **VS Code.** Guarda il file: il punto sbagliato è sottolineato con un'onda rossa, e il nome
   del file nell'Esplora risorse è diventato rosso. Il menu «Visualizza → Problemi» elenca gli
   errori con il numero di riga; un clic sull'errore ti porta lì. Spesso l'onda rossa sta un
   po' **dopo** il vero errore: JavaScript si accorge che qualcosa non va solo quando trova
   un carattere che non si aspetta. Guarda anche la riga prima.
2. **La console di Edge.** Nella pagina di verifica premi F12 e apri la scheda Console. Di
   solito trovi lo stesso errore in rosso, con a destra il nome del file e il numero di riga
   (per esempio `esercizi.js:17`).

Rimetti la virgoletta, salva, Verifica: torna il ✓.

## 11. Nel tuo codice

Nel repository del *Castello*, il visualizzatore dell'indice d'impatto
[`tools/3-visualizzatore-indice.html`](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L103-L109)
è una pagina HTML che contiene il suo JavaScript. Alle righe 103-109 comincia così:

```html
<script>
"use strict";
const XML="http://www.w3.org/XML/1998/namespace";
const F_BY_OP={delimitazione:1,attenuatio:2,precisatio:2,riequilibrio:2,declaratio:3};
const N_ANCHOR={critica:0.90,alta:0.75,media:0.55,bassa:0.30};
const A_ANCHOR={alta:0.85,media:0.675,bassa:0.40};
const WF=4,WN=2,WA=1,WSUM=WF+WN+WA;
```

Oggi non devi capire tutto: devi riconoscere dove sei.

- `<script>` è un elemento HTML: tutto ciò che sta fra `<script>` e `</script>` (qui, alla riga
  281) non è HTML ma **JavaScript**, che il browser esegue quando carica la pagina. È così che
  il JavaScript entra in una pagina: dentro un `<script>`, oppure in un file `.js` a parte,
  richiamato da un `<script>`. Nella settimana 3 useremo il secondo modo.
- `"use strict";` chiede al motore di essere **severo**: certi errori, che altrimenti
  passerebbero in silenzio, diventano messaggi d'errore. È una buona abitudine. I file del
  corso non lo scrivono perché sono **moduli** (lo vedi dalla parola `export`), e i moduli sono
  sempre severi.
- `const XML = "http://..."` dà un nome a un valore: d'ora in poi `XML` vale l'indirizzo del
  namespace XML, quello di `xml:id`. Lo approfondiamo domani.
- Le righe dopo danno nomi ad altri valori: numeri come `0.90` (in JavaScript i decimali si
  scrivono con il **punto**, non con la virgola) e gruppi di valori fra graffe, gli *oggetti*,
  che vedremo nella settimana 2.
- Il codice è molto compatto: niente spazi intorno a `=`, più istruzioni su una riga. Per il
  motore è indifferente; per chi legge (tu, fra sei mesi) no. Nel corso scriviamo più largo.

## 12. Gli esercizi di oggi

Nella sezione `G1` di `esercizi.js`. Hai già fatto `saluto`; ne restano due.

### Esercizio 1 · `saluto`

Fatto al paragrafo 10. Se non l'hai fatto insieme alla lezione, fallo adesso.

### Esercizio 2 · `puntatore`

Nei file TEI le fasi e le mani si dichiarano con un `xml:id` (`txt-1`, `pen2`) e si richiamano
con un **puntatore**, cioè lo stesso id preceduto da `#`: `wit="#txt-1"`, `hand="#pen2"`. La
funzione riceve l'id e restituisce il puntatore: `puntatore("txt-1")` deve dare `"#txt-1"`.

<details>
<summary>Suggerimento</summary>

Attacca due stringhe con `+`: il cancelletto (fra virgolette) e il parametro `id` (senza
virgolette: è un nome, non un testo).
</details>

<details>
<summary>Suggerimento 2 (quasi la soluzione)</summary>

```js
  return "#" + id;
```
</details>

### Esercizio 3 · `carta`

Riceve il numero di una carta (un numero) e il lato (`"r"` per recto, `"v"` per verso), e
restituisce l'indicazione come si scrive in una descrizione: `carta(12, "r")` dà `"c. 12r"`.
Rileggi il paragrafo 4: che cosa succede quando attacchi un numero a una stringa?

<details>
<summary>Suggerimento</summary>

Tre pezzi da attaccare: `"c. "` (con lo spazio dopo il punto), il numero, il lato. Il primo
pezzo è una stringa, quindi tutto il resto viene attaccato come testo.
</details>

<details>
<summary>Suggerimento 2 (quasi la soluzione)</summary>

```js
  return "c. " + numero + lato;
```
</details>

**Come verificare:** server acceso, pagina di verifica, modulo «Settimana 1 · Primi passi»,
giorno 1, **Verifica**. Obiettivo: `3 superati · 0 falliti · 0 da fare`.

## 13. Promemoria: problemi frequenti

Tienilo a portata di mano per tutta la settimana.

| Che cosa vedi | Che cosa vuol dire | Che cosa fare |
|---|---|---|
| riquadro giallo «Hai aperto la pagina con un doppio clic» | indirizzo `file:///` | accendi il server, apri `http://localhost:8000/verifica.html` |
| il browser dice «Impossibile raggiungere il sito» su `localhost` | il server è spento | riaccendilo nel terminale |
| «La porta 8000 è occupata» | il server è già acceso altrove | usa quello, o aggiungi `8001` al comando |
| hai modificato il file ma il risultato non cambia | file non salvato | pallino sulla linguetta: Ctrl+S (Cmd+S); attiva il salvataggio automatico |
| riquadro rosso «Non riesco a caricare esercizi.js» | errore di sintassi nel file | onda rossa in VS Code, «Visualizza → Problemi», console di Edge |
| ✗ con «il tuo codice ha lanciato un errore» | la funzione si è fermata con un errore | leggi tipo e spiegazione dell'errore, come al paragrafo 5 |
| ○ anche se hai scritto la funzione | è rimasto il `throw new Error("tocca a te")`, o il file non è salvato | cancella la riga del segnaposto, salva |
| tutti ✓ ma non hai scritto niente | è spuntata «usa le soluzioni» | togli la spunta |

## 14. Verifica e diario

Prima di chiudere, rispondi a mente:

1. Dove gira il JavaScript che scriverai in questo corso, e perché non si può usare Python al
   suo posto per una visualizzazione interattiva?
2. Che cosa stampa `console.log("v. " + 1 + 2)`? E `console.log(1 + 2 + " v.")`?
3. Una funzione fa `console.log(risultato)` invece di `return risultato`. Che cosa vede la
   pagina di verifica?
4. Perché un errore di sintassi in una sola funzione di `esercizi.js` blocca la verifica di
   tutte le altre?

<details>
<summary>Risposte</summary>

1. Nel browser (Edge), nel suo motore JavaScript. Il browser sa eseguire solo JavaScript:
   Python lavora sui file, fuori dalla pagina.
2. `v. 12` (stringa più 1 dà `"v. 1"`, più 2 dà `"v. 12"`) e `3 v.` (prima la somma dei due
   numeri, poi l'aggiunta del testo).
3. Un ✗: la funzione restituisce `undefined`, e il test riceve quello. La stampa non conta.
4. Perché un `SyntaxError` impedisce di leggere il file intero: JavaScript non esegue niente
   di un file che non riesce a leggere, e la pagina non trova nessuna funzione.
</details>

Poi apri [DIARIO.md](../../DIARIO.md) del corso JavaScript e scrivi una riga alla voce
«Settimana 1 · G1»: che cosa ha funzionato al primo colpo, dove ti sei bloccato. Se il server
ti ha dato problemi, annota il comando che alla fine ha funzionato sul tuo computer
(`python3`, `python` o `py`): domani ti servirà.
