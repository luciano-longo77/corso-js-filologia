# Settimana 5 · Giorno 1 · Il codice che aspetta: `setTimeout` e le callback

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- perché un programma nel browser non può «fermarsi ad aspettare» un file, e che cosa fa invece;
- programmare un'azione per più tardi con `setTimeout`;
- che cos'è una **callback** (una funzione consegnata perché venga chiamata dopo) e riconoscerla nel codice;
- prevedere l'ordine in cui il codice viene eseguito quando ci sono delle attese;
- perché il risultato di un'attesa non si può semplicemente restituire con `return`, e perché le callback annidate diventano presto illeggibili.

Fino alla settimana scorsa ogni riga del tuo codice aveva tutto quello che le serviva:
il catalogo era già in un file JavaScript, il TEI arrivava ai tuoi esercizi già pronto
come documento. Da questa settimana i file li vai a **prendere** tu: il catalogo da
`catalogo.json`, i componimenti dai file TEI. Prendere un file richiede tempo, e il
tempo cambia il modo in cui si scrive il codice. Oggi non carichiamo ancora nessun file:
impariamo come JavaScript gestisce l'attesa, con un archivio finto. Da giovedì lo
stesso schema servirà per i file veri.

---

## 1. In archivio: la richiesta e l'attesa

Pensa a una giornata all'Archivio di Stato di Parma. Compili il modulo di richiesta per
la Busta II, fascicolo 4, e lo consegni. L'archivista va in deposito: ci vorrà un quarto
d'ora. Tu non resti immobile davanti al bancone a fissare la porta: torni al tuo posto,
rileggi gli appunti, sfogli un inventario. Quando il fascicolo arriva, l'archivista ti
chiama, e solo allora lavori sulle carte.

Nel browser succede la stessa cosa. Quando una pagina chiede un file a un server, la
risposta non arriva subito: ci vogliono pochi millisecondi se il server è sul tuo
computer, qualche decimo di secondo o qualche secondo se è dall'altra parte del mondo, e
a volte non arriva affatto. Se nel frattempo la pagina restasse ferma, non potresti
scorrerla, cliccare, scrivere in una casella: sembrerebbe bloccata.

Il motivo è che il browser, per eseguire il JavaScript di una pagina, ha **un solo
lettore**: legge e esegue un'istruzione alla volta, mai due insieme. Lo stesso lettore
si occupa anche di ridisegnare la pagina e di rispondere ai clic. Se lo si costringesse
ad aspettare un file, non potrebbe fare nient'altro.

Per questo JavaScript lavora come in archivio: **consegni la richiesta, dici che cosa
fare quando arriva il risultato, e intanto il codice va avanti**. Quando il risultato è
pronto, il browser esegue quello che avevi chiesto. Questo modo di lavorare si chiama
**asincrono**: le cose non avvengono nell'ordine in cui sono scritte, ma (anche) nell'ordine
in cui arrivano. Il contrario, il codice che esegue le righe una dopo l'altra e aspetta
ciascuna prima di passare alla successiva, si chiama **sincrono**: è tutto quello che hai
scritto finora.

> **Se vieni da Python.** Nei tuoi script Python, quando leggi un file con `open(...)` o
> `Path(...).read_text()` (vedi [settimana 4, giorno 2](https://luciano-longo77.github.io/corso-python-filologia/#03-file-e-dati/giorno-2)),
> il programma si ferma finché il file non è letto, poi prosegue. Per uno script va
> benissimo: nessuno lo sta usando mentre lavora. In una pagina web no, perché dall'altra
> parte c'è una persona che clicca. Anche Python ha un modo asincrono (`asyncio`), ma nei
> tuoi script non serve; in JavaScript, invece, è la norma.

## 2. Programmare un'azione per dopo: `setTimeout`

Prima di chiedere file veri, ci serve un modo semplice per produrre un'attesa. Lo dà la
funzione `setTimeout`, che c'è in ogni browser: riceve **una funzione** e **un numero di
millisecondi** (un millisecondo è un millesimo di secondo: 1000 millisecondi sono un
secondo), e fa eseguire quella funzione dopo quel tempo. Il primo esempio stampa una
riga, programma una seconda stampa per dopo 200 millisecondi, e ne stampa subito una
terza. Prima di premere Esegui, prova a indovinare in che ordine compaiono le tre righe.

```js prova
console.log("Chiedo il fascicolo all'archivista");
setTimeout(() => console.log("Il fascicolo è arrivato"), 200);
console.log("Intanto leggo il catalogo");
```

```text
Chiedo il fascicolo all'archivista
Intanto leggo il catalogo
Il fascicolo è arrivato
```

La riga scritta per seconda compare per ultima. Che cosa è successo:

1. il browser esegue la prima riga e stampa;
2. alla seconda riga **non aspetta**: prende nota che, fra 200 millisecondi, dovrà
   eseguire la funzione freccia, e passa subito oltre;
3. esegue la terza riga e stampa;
4. il codice è finito. Duecento millisecondi dopo, il browser esegue la funzione che
   aveva messo da parte, e compare la terza stampa.

Il primo argomento di `setTimeout` è una funzione freccia, `() => console.log("...")`:
una funzione senza parametri, scritta al volo, che quando verrà chiamata farà la stampa.
Le funzioni freccia le hai viste nella settimana 1 e le hai usate con `map` e `filter`
nella settimana 2.

**Prova tu.** Cambia `200` in `3000` ed esegui di nuovo: per tre secondi vedi due righe,
poi compare la terza. Mentre aspetti, la pagina del corso resta utilizzabile: puoi
scorrerla e premere altri pulsanti. È esattamente il punto: l'attesa non blocca niente.

> **Il valore di ritorno.** `setTimeout` restituisce subito un numero, che identifica
> l'attesa programmata (serve a una funzione, `clearTimeout`, per annullarla). Se scrivi
> `setTimeout(...)` nella console di Edge, vedrai comparire quel numero, per esempio `7`:
> non è il risultato della tua funzione, che non è ancora stata eseguita.

## 3. Le callback

Una funzione che consegni a un'altra funzione perché sia lei a chiamarla, al momento
giusto, si chiama **callback** (dall'inglese *call back*, «richiamare»: è la funzione che
verrà richiamata). La funzione freccia data a `setTimeout` è una callback.

Non è un'idea nuova per te. Nella settimana 2, quando scrivevi
`catalogo.filter(voce => voce.versi > 20)`, la funzione `voce => voce.versi > 20` era una
callback: la consegnavi a `filter`, e `filter` la chiamava una volta per ogni voce. Nella
settimana 3, con `pulsante.addEventListener("click", ...)`, la funzione che davi come
secondo argomento era una callback che il browser chiamava a ogni clic. La differenza
fra i tre casi è soltanto **quando** la callback viene chiamata:

| Chi riceve la callback | Quando la chiama |
|---|---|
| `filter`, `map`, `find` | subito, prima di restituire il risultato |
| `addEventListener` | ogni volta che succede l'evento (un clic, un tasto) |
| `setTimeout` | una volta, dopo il tempo indicato |

La callback non deve per forza essere una funzione freccia scritta al volo: puoi
consegnare una funzione con un nome, dichiarata prima. Nel prossimo esempio la funzione
`annuncia` stampa una riga sulla fase Tb1, e viene consegnata a `setTimeout` per dopo
100 millisecondi.

```js prova
function annuncia() {
  console.log("Fase Tb1: correzioni nella stessa campagna, a inchiostro");
}
setTimeout(annuncia, 100);
console.log("Ho programmato l'annuncio");
```

```text
Ho programmato l'annuncio
Fase Tb1: correzioni nella stessa campagna, a inchiostro
```

Guarda bene come compare `annuncia` dentro `setTimeout`: **senza parentesi**. Scrivere
il nome di una funzione senza parentesi vuol dire «questa funzione, come oggetto da
consegnare»; scriverlo con le parentesi vuol dire «eseguila adesso e dammi il risultato».
È uno degli errori più comuni:

```js
setTimeout(annuncia(), 100);   // SBAGLIATO
```

Qui le parentesi fanno eseguire `annuncia` **subito**, nel momento in cui si prepara la
chiamata a `setTimeout`; poi a `setTimeout` arriva il risultato di `annuncia`, che è
`undefined` (la funzione non ha `return`), e dopo 100 millisecondi non succede niente.
Il browser non dà errore: semplicemente la stampa compare troppo presto. Se vedi
succedere qualcosa «subito» invece che «dopo», cerca un paio di parentesi di troppo.

## 4. L'ordine delle cose: la coda

Che cosa succede con un'attesa di 0 millisecondi? Viene da pensare: la callback parte
subito, al suo posto. Prova.

```js prova
setTimeout(() => console.log("C: la callback, dopo 0 ms"), 0);
console.log("A: la prima riga");
console.log("B: la seconda riga");
```

```text
A: la prima riga
B: la seconda riga
C: la callback, dopo 0 ms
```

Anche con zero millisecondi la callback arriva **dopo** tutte le righe che seguono. La
regola è questa, e conviene impararla a memoria:

1. il codice che è in esecuzione **finisce sempre**, fino all'ultima riga, prima che
   qualunque callback possa partire;
2. le callback pronte aspettano in una **coda**, come le richieste al bancone
   dell'archivio;
3. quando il codice in corso è finito, il browser prende dalla coda una callback alla
   volta, la esegue fino in fondo, poi passa alla successiva;
4. una callback di `setTimeout` entra nella coda quando il suo tempo è scaduto: quindi,
   fra più attese, la più breve arriva prima, qualunque sia l'ordine in cui le hai scritte.

Il quarto punto si vede con tre attese diverse, scritte in disordine:

```js prova
setTimeout(() => console.log("T1, dopo 150 ms"), 150);
setTimeout(() => console.log("Tb0, dopo 50 ms"), 50);
setTimeout(() => console.log("Tb1, dopo 100 ms"), 100);
console.log("Tre attese programmate");
```

```text
Tre attese programmate
Tb0, dopo 50 ms
Tb1, dopo 100 ms
T1, dopo 150 ms
```

Questo meccanismo (il codice in corso, poi la coda, una callback alla volta) si chiama
**ciclo degli eventi**, in inglese *event loop*: lo troverai con questo nome nelle
spiegazioni in rete.

### Un solo lettore: che cosa vuol dire in pratica

Il punto 1 della regola ha una conseguenza che vale la pena vedere. Se il codice in corso
impiega molto tempo, tutte le callback aspettano, anche quelle già scadute. Nel prossimo
esempio una callback è programmata a 0 millisecondi, ma subito dopo un ciclo `while` tiene
occupato il browser per 200 millisecondi senza fare niente. Per misurare il tempo usiamo
`Date.now()`, che restituisce il numero di millisecondi trascorsi dal 1° gennaio 1970: il
numero in sé non ci interessa, ci serve solo la **differenza** fra due momenti.

```js prova
const inizio = Date.now();
setTimeout(() => console.log("la callback arriva dopo", Date.now() - inizio, "ms"), 0);
while (Date.now() - inizio < 200) {
  // non fa niente: tiene occupato il browser per 200 millisecondi
}
console.log("fine del ciclo");
```

```text
fine del ciclo
la callback arriva dopo 200 ms
```

(Il numero può essere qualche millisecondo più grande, 201 o 203: dipende dal computer.)

La callback era pronta dopo 0 millisecondi, ma è partita dopo 200: il lettore era
occupato con il ciclo. Durante quei 200 millisecondi anche la pagina era ferma. Ecco
perché nel browser non si scrive mai un ciclo che «aspetta» un file: bloccherebbe tutto.
Si consegna una callback e si lascia libero il lettore.

## 5. Il risultato non torna indietro

Ora il problema vero. Immagina di voler scrivere una funzione che chiede un fascicolo
all'archivio e **restituisce** il suo contenuto. Il primo tentativo è il seguente: una
funzione `richiedi` dichiara una variabile `contenuto` con il valore «non ancora
arrivato», programma con `setTimeout` una callback che fra 50 millisecondi le assegnerà
il contenuto vero, e restituisce la variabile.

```js prova
function richiedi() {
  let contenuto = "non ancora arrivato";
  setTimeout(() => {
    contenuto = "AuIn2, AuIn2_2";
  }, 50);
  return contenuto;
}
console.log(richiedi());
```

```text
non ancora arrivato
```

La funzione restituisce il valore **prima** che la callback sia eseguita: il `return`
avviene subito, la callback cinquanta millisecondi dopo, quando ormai nessuno la sta più
aspettando. Non c'è modo di aggirare la cosa: una funzione che restituisce un valore con
`return` lo restituisce adesso, e il contenuto del fascicolo adesso non c'è.

La conseguenza è importante: **chi vuole il risultato di un'attesa deve a sua volta
consegnare una callback**, e ricevere il risultato come argomento di quella callback.
Non «dammi il contenuto», ma «quando hai il contenuto, chiama questa funzione e passaglielo».

## 6. Un archivio finto, con le callback

Per gli esercizi c'è un archivio finto, già scritto in cima a `esercizi.js`: un oggetto
`ARCHIVIO` che per ogni collocazione elenca gli id dei componimenti del fascicolo (sono le
collocazioni vere del catalogo), e una funzione `richiediFascicolo` che fa da archivista.
Riceve una collocazione e una callback; aspetta 20 millisecondi, come se andasse in
deposito, poi chiama la callback.

La callback riceve **due argomenti**, secondo una convenzione molto diffusa (la usa, per
esempio, Node.js per leggere i file):

- il primo è l'**errore**: `null` se tutto è andato bene, un oggetto `Error` se qualcosa
  è andato storto (qui: il fascicolo non esiste);
- il secondo è il **risultato**: il contenuto del fascicolo, oppure `null` in caso di
  errore.

Questa convenzione si chiama «prima l'errore» (*error-first callback*). Obbliga chi scrive
la callback a pensare per prima cosa all'errore. Ecco l'archivio in piccolo, con due
richieste: una per un fascicolo che esiste e una per una busta che non esiste.

```js prova
const ARCHIVIO = {
  "Busta II, fascicolo 4,1": ["AuIn1"],
  "Busta II, fascicolo 4,2": ["AuIn2", "AuIn2_2"],
};
function richiediFascicolo(collocazione, callback) {
  setTimeout(() => {
    const contenuto = ARCHIVIO[collocazione];
    if (contenuto === undefined) {
      callback(new Error(`fascicolo non trovato: ${collocazione}`), null);
    } else {
      callback(null, contenuto);
    }
  }, 20);
}

function quandoArriva(errore, contenuto) {
  if (errore) {
    console.log("Errore:", errore.message);
    return;
  }
  console.log("Nel fascicolo:", contenuto);
}
richiediFascicolo("Busta II, fascicolo 4,2", quandoArriva);
richiediFascicolo("Busta IX", quandoArriva);
console.log("Richieste consegnate");
```

```text
Richieste consegnate
Nel fascicolo: ["AuIn2", "AuIn2_2"]
Errore: fascicolo non trovato: Busta IX
```

Leggiamo `quandoArriva`, la callback. Se `errore` non è `null` (un oggetto è sempre
«vero» per `if`, `null` è «falso»: lo hai visto con i valori *falsy* nella settimana 1),
stampa il messaggio dell'errore e si ferma con `return`. Altrimenti lavora sul
contenuto. Quel `return` senza valore serve solo a uscire dalla funzione: senza, il codice
proseguirebbe e stamperebbe anche «Nel fascicolo: null».

Nota anche che `richiediFascicolo` usa `ARCHIVIO[collocazione]` con le parentesi quadre,
perché le collocazioni contengono spazi e virgole (settimana 2), e che una chiave
assente dà `undefined`: è così che l'archivista si accorge che il fascicolo non c'è.

### Due richieste in fila: le callback annidate

E se ti servono **due** fascicoli, e vuoi chiedere il secondo solo quando è arrivato il
primo (come in archivio, dove spesso se ne può avere uno alla volta)? Il secondo
`richiediFascicolo` deve stare **dentro** la callback del primo: è l'unico punto del
codice in cui sai che il primo è arrivato. E il risultato finale, i due contenuti
insieme, esiste solo dentro la callback del secondo. Con tre fascicoli il codice prende
questa forma, che conviene guardare più che leggere riga per riga: ogni richiesta è
annidata dentro la precedente, e ognuna controlla il suo errore.

```js prova
const ARCHIVIO = {
  "Busta II, fascicolo 4,1": ["AuIn1"],
  "Busta II, fascicolo 4,2": ["AuIn2", "AuIn2_2"],
  "Busta II, fascicolo 4,3": ["AuIn3"],
};
function richiediFascicolo(collocazione, callback) {
  setTimeout(() => {
    const contenuto = ARCHIVIO[collocazione];
    if (contenuto === undefined) {
      callback(new Error(`fascicolo non trovato: ${collocazione}`), null);
    } else {
      callback(null, contenuto);
    }
  }, 20);
}

richiediFascicolo("Busta II, fascicolo 4,1", (errore1, primo) => {
  if (errore1) {
    console.log("Errore:", errore1.message);
    return;
  }
  richiediFascicolo("Busta II, fascicolo 4,2", (errore2, secondo) => {
    if (errore2) {
      console.log("Errore:", errore2.message);
      return;
    }
    richiediFascicolo("Busta II, fascicolo 4,3", (errore3, terzo) => {
      if (errore3) {
        console.log("Errore:", errore3.message);
        return;
      }
      console.log("Tutti e tre:", [...primo, ...secondo, ...terzo]);
    });
  });
});
```

```text
Tutti e tre: ["AuIn1", "AuIn2", "AuIn2_2", "AuIn3"]
```

Funziona, ma guarda la forma: il codice scivola verso destra a ogni richiesta, il
controllo dell'errore si ripete tre volte, e il risultato finale è sepolto in fondo, al
terzo livello. Con sette file sarebbe illeggibile. I programmatori la chiamano «piramide»
o, con un'espressione colorita, *callback hell* («l'inferno delle callback»). Gli spread
`...primo`, `...secondo`, `...terzo` della settimana 2 servono solo a mettere insieme i
tre array in uno.

Domani vedremo lo strumento che JavaScript ha introdotto proprio per uscire dalla
piramide: le **promesse**, e con loro `async` e `await`, che permettono di scrivere la
stessa cosa in tre righe dritte. Ma le callback restano alla base di tutto, e le
incontrerai ancora: negli eventi, in `setTimeout`, e nel codice scritto qualche anno fa,
anche nel tuo.

**Prova tu.** Nell'ultimo riquadro cambia la seconda collocazione in «Busta IX» ed esegui:
compare un solo errore, e la terza richiesta non parte nemmeno. Perché?

## 7. Nel tuo codice

Nel repository `castello-anima-TEI-IA`, il visualizzatore dell'indice d'impatto apre un
file TEI scelto dal tuo computer. Tutto il lavoro di apertura sta in una sola riga,
[tools/3-visualizzatore-indice.html, riga 267](https://github.com/luciano-longo77/castello-anima-TEI-IA/blob/main/tools/3-visualizzatore-indice.html#L267),
che qui riscrivo andando a capo, senza cambiare niente:

```js
document.getElementById("file").addEventListener("change", e => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => parse(r.result);
  r.readAsText(f);
  e.target.value = "";
});
```

Adesso puoi leggerla tutta, e ci sono **due** callback, una dentro l'altra:

- `addEventListener("change", e => { ... })`: la prima callback, chiamata dal browser
  quando scegli un file nella casella `<input type="file">` (l'evento `change`, settimana 3).
- `const f = e.target.files[0]`: il primo file scelto; `if (!f) return;` esce se non ne
  hai scelto nessuno.
- `new FileReader()`: un oggetto del browser che sa leggere un file del computer. Leggere
  dal disco richiede tempo, quindi `FileReader` lavora con una callback.
- `r.onload = () => parse(r.result)`: è la seconda callback, consegnata in un modo un po'
  diverso: non come argomento, ma assegnandola alla proprietà `onload` («al caricamento»).
  Quando la lettura sarà finita, il `FileReader` chiamerà questa funzione, che passa il
  testo (`r.result`) alla funzione `parse` del visualizzatore.
- `r.readAsText(f)`: fa partire la lettura, e **non aspetta**.
- `e.target.value = ""`: svuota la casella, così puoi scegliere di nuovo lo stesso file.
  Questa riga viene eseguita **prima** di `parse`, perché `parse` partirà solo quando il
  lettore sarà libero e il file sarà letto: è la regola del paragrafo 4.

Una cosa manca: `FileReader` ha anche una proprietà `onerror`, per la callback da chiamare
se la lettura fallisce, e qui non c'è. Se il file non si legge, non succede niente e non
compare nessun messaggio: è il tipo di silenzio che rende difficile capire che cosa non
va. Nella settimana 8, per aprire i file TEI dal computer nel tuo visualizzatore, userai
un modo più recente, `await file.text()`, che si basa sulle promesse di domani e rende
naturale gestire anche l'errore.

## 8. Gli esercizi di oggi

Apri `moduli/05-asincrono/esercizi.js` in VS Code. In cima trovi già pronti
`ARCHIVIO` e `richiediFascicolo`: non modificarli, ti servono oggi e domani. Gli esercizi
di oggi sono nella sezione `G1`.

### Esercizio 1 · `ordineDelleStampe`

Un esercizio da fare a mente, con la regola del paragrafo 4. Il commento sopra la
funzione contiene quattro righe di codice: due `console.log` dirette e due dentro
`setTimeout`, una con 20 millisecondi e una con 0. La funzione deve restituire l'array
delle quattro stringhe nell'ordine in cui comparirebbero nella console. Non serve
eseguire niente: basta un `return` con l'array.

<details>
<summary>Suggerimento 1</summary>

Prima tutte le righe fuori da `setTimeout`, nell'ordine in cui sono scritte; poi le
callback, dalla più breve alla più lunga.
</details>

<details>
<summary>Suggerimento 2</summary>

Se non ne sei sicuro, copia le quattro righe in un riquadro Esegui di questa lezione (al
posto del codice che c'è) ed esegui: la console ti dà la risposta. Poi chiediti perché.
</details>

### Esercizio 2 · `riproduciFasi`

Una funzione che servirà nel visualizzatore: «riprodurre» la genesi di un testo mostrando
le fasi una dopo l'altra, come un'animazione. Riceve un array di sigle, un intervallo in
millisecondi, una callback `mostra` e una callback `fine` (facoltativa: ha già un valore
predefinito, una funzione che non fa niente). Per ogni sigla programma con `setTimeout`
la chiamata `mostra(sigla, indice)`: la fase di indice 0 dopo 0 millisecondi, quella di
indice 1 dopo un intervallo, quella di indice 2 dopo due intervalli. Poi programma la
chiamata `fine(numero delle sigle)` dopo tanti intervalli quante sono le sigle.

I test controllano anche che **nessuna** chiamata avvenga subito, nemmeno la prima: tutte
devono passare da `setTimeout`. Uno scheletro:

```js
export function riproduciFasi(sigle, intervallo, mostra, fine = () => {}) {
  for (let i = 0; i < sigle.length; i++) {
    setTimeout(() => ___, intervallo * i);
  }
  setTimeout(() => ___, ___);
}
```

<details>
<summary>Suggerimento 1</summary>

Dentro il ciclo, la callback deve chiamare `mostra` con la sigla di posto `i` e con `i`.
Il ritardo è già scritto: `intervallo * i` vale 0 per la prima fase.
</details>

<details>
<summary>Suggerimento 2</summary>

I tre buchi: `mostra(sigle[i], i)`, poi `fine(sigle.length)` e `intervallo * sigle.length`.
Usa `let` nel ciclo, come nello scheletro: con `let` ogni giro ha la sua `i`, e ogni
callback ricorda quella del suo giro.
</details>

### Esercizio 3 · `richiediDue`

Due fascicoli, uno dopo l'altro, con le callback: è il paragrafo 6 con due richieste
invece di tre, ma questa volta il risultato non si stampa, si consegna alla `callback`
ricevuta come terzo argomento, con la stessa convenzione «prima l'errore»:

- se tutto va bene: `callback(null, [contenuto del primo, contenuto del secondo])`;
- se una richiesta fallisce: `callback(errore, null)`, con l'errore ricevuto
  dall'archivio; e se fallisce la prima, la seconda non si chiede.

La callback va chiamata **una volta sola**: attenzione a non proseguire dopo un errore
(ricordi il `return`?).

<details>
<summary>Suggerimento 1</summary>

La struttura è: `richiediFascicolo(primo, (errore1, contenuto1) => { ... })`, e dentro,
dopo il controllo dell'errore, `richiediFascicolo(secondo, (errore2, contenuto2) => { ... })`.
</details>

<details>
<summary>Suggerimento 2</summary>

Dentro la callback più interna, se non c'è errore:
`callback(null, [contenuto1, contenuto2]);`. In ciascuna delle due callback il controllo
è `if (erroreN) { callback(erroreN, null); return; }`.
</details>

### Come verificare

Accendi il server dalla cartella del corso (`python3 strumenti/server.py`; su
Windows `python` o `py` al posto di `python3`), apri la [pagina di verifica](../../verifica.html),
scegli «Settimana 5», «giorno 1» e premi **Verifica**. I test di oggi aspettano qualche
decina di millisecondi per vedere se le tue callback arrivano: la verifica dura un
attimo più del solito. Se un test resta indicato come «non è ancora successo», la tua
funzione non ha mai chiamato la callback.

## 9. Verifica e diario

1. In che ordine compaiono le stampe, se scrivi prima `setTimeout(() => console.log("X"), 0)`
   e poi `console.log("Y")`?
2. Che differenza c'è fra `setTimeout(annuncia, 100)` e `setTimeout(annuncia(), 100)`?
3. Perché una funzione non può restituire con `return` il contenuto di un fascicolo che
   arriva con una callback?
4. Nella convenzione «prima l'errore», che cosa riceve la callback quando tutto va bene?

<details>
<summary>Risposte</summary>

1. Prima `Y`, poi `X`: il codice in corso finisce sempre prima che parta qualunque
   callback, anche con 0 millisecondi.
2. La prima consegna la funzione a `setTimeout`, che la chiamerà dopo 100 millisecondi; la
   seconda la esegue subito e consegna a `setTimeout` il suo risultato (`undefined`).
3. Perché il `return` avviene subito, mentre la callback viene eseguita più tardi, quando
   la funzione è già finita: in quel momento il contenuto non c'è ancora.
4. `null` come primo argomento (nessun errore) e il risultato come secondo.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 5 · G1»: che cosa
hai capito dell'attesa, e che cosa ti è sembrato strano.
