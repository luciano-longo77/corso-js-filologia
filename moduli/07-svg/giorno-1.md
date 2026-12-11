# Settimana 7 · Giorno 1 · Che cos'è SVG: disegnare con l'XML

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- che cos'è SVG e perché è il modo giusto di disegnare i grafici di un'edizione digitale;
- come funziona il sistema di coordinate di SVG, e a che cosa serve il `viewBox`;
- disegnare le forme essenziali: `rect`, `line`, `circle`, `text`, `path`, e raggrupparle con `g`;
- creare elementi SVG da JavaScript con `createElementNS` e il namespace SVG, e
  perché `createElement` non basta;
- scrivere una funzione di comodo, `creaElemento`, che userai per tutta la settimana;
- usare `currentColor` perché i disegni si leggano sia con il tema chiaro sia con quello scuro.

Questa settimana il corso cambia faccia: per sei settimane hai prodotto testo (stringhe,
elenchi, versi ricostruiti), adesso produci **figure**. Alla fine della settimana avrai
quattro grafici del corpus degli «Scartafacci»: gli interventi per file, gli interventi
per mano, la mappa dei versi (quali versi cambiano in quale fase) e la linea del tempo
delle date. Li disegnerai senza librerie, con le tue mani: è il modo migliore per capire
che cosa fanno le librerie quando, più avanti, deciderai di usarle.

---

## 1. Perché SVG

Un grafico, sullo schermo, si può fare in tre modi.

1. **Un'immagine già pronta**, un file PNG o JPEG prodotto da un altro programma (per
   esempio un grafico fatto con Python e salvato su disco). È una griglia di puntini
   colorati, i *pixel*: se la ingrandisci diventa sgranata, il testo dentro non si può
   selezionare né cercare, e per cambiare un dato bisogna rifare l'immagine.
2. **Il `<canvas>`**, una tela su cui JavaScript dipinge pixel. È velocissimo e serve per
   i giochi o per migliaia di punti in movimento; ma quello che dipingi diventa subito
   pixel: non resta niente da interrogare, niente da cliccare.
3. **SVG** (*Scalable Vector Graphics*, grafica vettoriale scalabile). Un disegno SVG non
   è fatto di pixel ma di **descrizioni di forme**: «un rettangolo che comincia qui, largo
   tanto, alto tanto, riempito di questo colore». Il browser lo ridisegna ogni volta alla
   dimensione giusta, quindi resta nitido a qualunque ingrandimento, anche stampato.

E soprattutto: **SVG è XML**. Un rettangolo è un elemento `<rect>`, con i suoi attributi;
un testo è un elemento `<text>`, con il testo dentro; un gruppo è un elemento `<g>` che
contiene altri elementi. Hai passato la settimana 4 a muoverti in alberi XML: un disegno
SVG è un altro albero, con un altro vocabolario. Quando un SVG è nella pagina, i suoi
elementi stanno nel DOM come i paragrafi e i pulsanti: puoi selezionarli con
`querySelector`, cambiarne gli attributi, ascoltarne i clic. Il testo di un'etichetta è
testo vero, che il browser può leggere ad alta voce e che puoi selezionare e copiare.

Per un'edizione digitale questo conta molto. Un grafico delle varianti deve poter
dire, al passaggio del mouse, «v. 2, fase Tb1»; deve poter rimandare al verso con un
clic; deve essere leggibile da chi usa un lettore di schermo. Con SVG si può, con
un'immagine no.

> **Una parola sulle librerie.** Esiste una libreria famosissima per i grafici SVG, D3
> (si pronuncia «di-tri»). Questa settimana **non** la usiamo: scriviamo noi le poche
> funzioni che servono. Così, quando l'aprirai, riconoscerai le idee (scale, assi,
> margini) perché le avrai già costruite. Ne riparliamo il giorno 5.

## 2. Un primo SVG, scritto a mano

Prima di scriverlo con JavaScript, guardiamo un SVG così com'è, come markup. Esegui il
riquadro: il disegno compare sopra l'uscita.

```js prova
palco.innerHTML = `
  <svg viewBox="0 0 300 80" width="300" height="80">
    <rect x="10" y="20" width="80" height="40" fill="none" stroke="currentColor"/>
    <text x="50" y="45" text-anchor="middle" fill="currentColor">Tb0</text>
    <line x1="90" y1="40" x2="150" y2="40" stroke="currentColor"/>
    <circle cx="190" cy="40" r="20" fill="#b5475b"/>
  </svg>`;
```

Vedi una casella con la sigla «Tb0», una linea e un cerchio rosso scuro. Il codice non
stampa niente con `console.log`: il risultato è il disegno.

Qui uso `innerHTML` con un testo scritto da me, fisso, per mostrarti il markup: è sicuro
perché non contiene dati che vengono da fuori. Fra poco smettiamo, e creeremo ogni
elemento con JavaScript, per le ragioni di sicurezza che conosci dalla settimana 3.

Leggiamo il markup elemento per elemento.

- `<svg>` è la radice del disegno, come `<TEI>` lo è di un file TEI. Gli attributi `width`
  e `height` dicono quanto spazio occupa nella pagina (300 per 80 pixel); `viewBox` lo
  vediamo fra un momento.
- `<rect>`: un rettangolo. `x` e `y` sono l'angolo **in alto a sinistra**, `width` e
  `height` le misure. `fill="none"` vuol dire «non riempirlo», `stroke` è il colore del
  contorno.
- `<text>`: un testo. `x` e `y` sono il punto in cui si appoggia il testo (la sua linea
  di base, cioè la riga su cui «poggiano» le lettere); `text-anchor="middle"` dice di
  centrare il testo su quella `x`, invece di farlo cominciare lì.
- `<line>`: una linea, dal punto (`x1`, `y1`) al punto (`x2`, `y2`). Una linea non ha
  interno: senza `stroke` non si vede.
- `<circle>`: un cerchio con centro (`cx`, `cy`) e raggio `r`.

Gli elementi sono disegnati **nell'ordine in cui compaiono**: quello che viene dopo
copre quello che viene prima, come quando un pittore stende un colore sopra l'altro. In
SVG non c'è un «livello» da impostare: conta l'ordine nell'albero.

**Prova tu.** Sposta il cerchio sopra la casella cambiando `cx` in `50` ed esegui: il
cerchio copre la sigla. Poi sposta la riga del `<circle>` prima del `<rect>` ed esegui
di nuovo: adesso è la sigla a stare sopra.

## 3. Le coordinate: la `y` va in giù

Il sistema di coordinate di SVG ha l'origine, il punto (0, 0), **in alto a sinistra**.
La `x` cresce verso destra, come a scuola; la `y` invece cresce **verso il basso**, come
le righe di una pagina scritta. È la prima cosa che sorprende chi viene dai grafici di
matematica, dove la `y` sale.

```js prova
palco.innerHTML = `
  <svg viewBox="0 0 300 120" width="300" height="120">
    <rect x="0" y="0" width="300" height="120" fill="none" stroke="currentColor" stroke-dasharray="4 3"/>
    <circle cx="0" cy="0" r="5" fill="#b5475b"/>
    <text x="8" y="16" fill="currentColor">(0, 0)</text>
    <circle cx="150" cy="60" r="5" fill="#b5475b"/>
    <text x="158" y="64" fill="currentColor">(150, 60)</text>
    <circle cx="290" cy="110" r="5" fill="#b5475b"/>
    <text x="210" y="106" fill="currentColor">(290, 110)</text>
  </svg>`;
```

Il cerchio in (0, 0) è tagliato a metà dal bordo: il suo centro sta esattamente
nell'angolo, e la parte che esce dal disegno non si vede. Il punto (290, 110) sta in
basso a destra: `y` grande vuol dire **in basso**.

Ti servirà sempre: in un grafico a barre, una barra alta ha la `y` **piccola** (il suo
lato superiore è vicino al bordo in alto). Domani costruiremo una «scala» che fa questo
capovolgimento al posto tuo.

## 4. Il `viewBox`: il disegno e la finestra

Che differenza c'è fra `width`/`height` e `viewBox`? Pensa a una fotografia appesa al
muro dentro una cornice.

- `width` e `height` sono la **cornice**: quanto spazio occupa il disegno nella pagina.
- `viewBox="minX minY larghezza altezza"` è la **porzione di disegno** che si vede dentro
  la cornice, misurata nelle unità del disegno. `viewBox="0 0 300 80"` vuol dire: mostra
  il rettangolo che va da (0, 0) a (300, 80).

Se le due misure coincidono, un'unità del disegno è un pixel dello schermo. Se la
cornice è più grande del `viewBox`, il browser **ingrandisce** il disegno per riempirla
(conservando le proporzioni). Prova:

```js prova
const disegno = `
    <rect x="10" y="10" width="80" height="30" fill="none" stroke="currentColor"/>
    <text x="50" y="30" text-anchor="middle" fill="currentColor">T1</text>`;
palco.innerHTML = `
  <svg viewBox="0 0 100 50" width="100" height="50">${disegno}</svg>
  <svg viewBox="0 0 100 50" width="300" height="150">${disegno}</svg>
  <svg viewBox="0 0 50 25" width="100" height="50">${disegno}</svg>`;
```

Tre volte lo stesso disegno. Il primo a grandezza naturale; il secondo con una cornice
tre volte più grande: tutto è tre volte più grande, **anche il testo e lo spessore delle
linee**, e resta nitido. Il terzo ha lo stesso spazio del primo ma un `viewBox` grande
la metà: mostra solo il quarto in alto a sinistra del disegno, ingrandito due volte.
È uno zoom.

Questo è il motivo per cui il `viewBox` è prezioso: **tu disegni in unità comode** (per
esempio un grafico largo 480 e alto 240), e la pagina decide quanto grande mostrarlo. Con
una riga di CSS, `svg { max-width: 100%; height: auto; }`, il grafico si restringe da solo
sullo schermo di un telefono, senza che tu cambi una coordinata.

> **Attenzione alla B maiuscola.** L'attributo si scrive `viewBox`, con la B maiuscola.
> Nel markup dentro una pagina HTML il browser perdona e corregge `viewbox`; ma quando lo
> imposti da JavaScript con `setAttribute("viewbox", ...)` non corregge niente: l'attributo
> si chiama davvero `viewbox`, che per SVG non significa nulla, e il disegno non si
> ridimensiona. Nessun errore, nessun avviso: semplicemente non funziona.

## 5. Le forme che ci servono

Per i grafici della settimana bastano poche forme. Le ripassiamo tutte in un solo
disegno, con gli attributi di colore.

```js prova
palco.innerHTML = `
  <svg viewBox="0 0 420 110" width="420" height="110">
    <rect x="10" y="10" width="60" height="40" rx="6" fill="#3f6fb0"/>
    <rect x="80" y="10" width="60" height="40" fill="none" stroke="#b5475b" stroke-width="3"/>
    <line x1="150" y1="10" x2="210" y2="50" stroke="currentColor" stroke-width="2" stroke-dasharray="6 3"/>
    <circle cx="245" cy="30" r="20" fill="#d9822b" fill-opacity="0.5" stroke="#d9822b"/>
    <path d="M 280 50 L 310 10 L 340 50 Z" fill="#8c8c8c"/>
    <path d="M 350 50 L 370 20 L 390 40 L 410 10" fill="none" stroke="currentColor"/>
    <g fill="currentColor" font-size="12" text-anchor="middle">
      <text x="40" y="70">rect rx</text>
      <text x="110" y="70">rect stroke</text>
      <text x="180" y="70">line</text>
      <text x="245" y="70">circle</text>
      <text x="310" y="70">path chiuso</text>
      <text x="380" y="70">path aperto</text>
    </g>
  </svg>`;
```

Che cosa c'è di nuovo:

- **`rx`** arrotonda gli angoli di un rettangolo.
- **`fill`** è il colore dell'interno, **`stroke`** quello del contorno,
  **`stroke-width`** lo spessore del contorno, **`stroke-dasharray="6 3"`** lo rende
  tratteggiato (6 unità di tratto, 3 di vuoto). **`fill-opacity`** rende l'interno
  trasparente (da 0, invisibile, a 1, pieno). Se non scrivi `fill`, l'interno è **nero**;
  se non scrivi `stroke`, il contorno non c'è.
- **`<path>`**, il «percorso», è la forma più generale: una linea spezzata o curva
  descritta da comandi nell'attributo `d`. Ce ne bastano tre: `M x y` (*move*, sposta la
  penna in quel punto senza disegnare), `L x y` (*line*, traccia una linea fino a quel
  punto) e `Z` (chiudi la forma tornando al punto di partenza). Il triangolo è
  «vai a (280, 50), linea a (310, 10), linea a (340, 50), chiudi». Esistono comandi per
  le curve (`C`, `Q`, `A`), ma per i nostri grafici non servono.
- **`<g>`** (*group*) raggruppa elementi. Gli attributi messi sul `<g>` valgono per tutti
  i figli: qui il colore, la dimensione del carattere e la centratura delle sei
  etichette sono scritti una volta sola. Un `<g>` di per sé non si vede: è una scatola.
  Lo useremo per tenere insieme le parti di un grafico (l'asse, le barre, la legenda), un
  po' come un `<lg>` tiene insieme i versi di una strofa.

### `currentColor`: un colore che segue il tema

Avrai notato `fill="currentColor"` e `stroke="currentColor"`. Non è un colore: è la
parola che vuol dire «**il colore del testo** intorno al disegno». La pagina del corso
può avere il tema chiaro (testo scuro su fondo chiaro) o quello scuro (testo chiaro su
fondo scuro): se scrivessi `fill="black"`, con il tema scuro le etichette sarebbero
nere su nero, invisibili. Con `currentColor` seguono il testo, e si leggono sempre.

Regola pratica per questa settimana: **testi, assi e contorni in `currentColor`**; i
colori veri (le barre, le celle) li scegliamo medi, né troppo chiari né troppo scuri,
così si vedono su entrambi i fondi. Il giorno 3 sposteremo tutti i colori in un foglio
di stile CSS, che è il posto giusto.

**Prova tu.** Nel riquadro, cambia il `fill="currentColor"` del `<g>` in `fill="black"`.
Se il tuo sistema usa il tema scuro, le etichette spariscono. (Su Windows il tema si
sceglie in Impostazioni → Personalizzazione → Colori; sul Mac in Impostazioni di sistema →
Aspetto. Edge segue il sistema.)

## 6. Creare SVG con JavaScript: il problema del namespace

Fin qui abbiamo scritto markup fisso. Ma i grafici nascono dai **dati**: sei file nel
catalogo, sei barre; dodici versi, dodici righe. Gli elementi vanno creati da JavaScript,
uno per dato. Nella settimana 3 hai imparato `document.createElement`. Proviamo:

```js prova
const svg = document.createElement("svg");
svg.setAttribute("viewBox", "0 0 100 40");
svg.setAttribute("width", "100");
svg.setAttribute("height", "40");
const r = document.createElement("rect");
r.setAttribute("width", "80");
r.setAttribute("height", "30");
svg.append(r);
palco.append(svg);
console.log(svg.namespaceURI);
```

```text
http://www.w3.org/1999/xhtml
```

Non compare niente. Nessun errore, nessun rettangolo. Il motivo è nella riga stampata:
l'elemento creato appartiene al namespace di **HTML** (`http://www.w3.org/1999/xhtml`).
Per il browser è un elemento HTML inventato che si chiama per caso «svg», come se avessi
scritto `<pippo>`: non sa che deve disegnarlo.

Ricordi la settimana 4? Un elemento XML non ha solo un nome, ha un **nome e un
namespace**: il `<l>` di un file TEI è «`l` nel namespace TEI», ed è diverso da un `<l>`
di un altro vocabolario. Per SVG è lo stesso: un `<rect>` da disegnare è «`rect` nel
namespace SVG», e il namespace SVG è questo indirizzo:

```text
http://www.w3.org/2000/svg
```

(È un nome, non una pagina da visitare, proprio come `http://www.tei-c.org/ns/1.0`.)

Quando scrivi `<svg>` nel markup di una pagina HTML, il browser riconosce il tag e mette
da solo l'elemento e tutti i suoi figli nel namespace SVG. Da JavaScript, invece, glielo
devi dire tu, con **`createElementNS`** (*create element, namespace*): il primo argomento
è il namespace, il secondo il nome.

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
const svg = document.createElementNS(SVG_NS, "svg");
svg.setAttribute("viewBox", "0 0 100 40");
svg.setAttribute("width", "100");
svg.setAttribute("height", "40");
const r = document.createElementNS(SVG_NS, "rect");
r.setAttribute("x", 10);
r.setAttribute("y", 5);
r.setAttribute("width", 80);
r.setAttribute("height", 30);
r.setAttribute("fill", "#3f6fb0");
svg.append(r);
palco.append(svg);
console.log(svg.namespaceURI);
console.log(svg);
```

```text
http://www.w3.org/2000/svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40" width="100" height="40"><rect x="10" y="5" width="80" height="30" fill="#3f6fb0"/></svg>
```

Adesso il rettangolo blu c'è. E `console.log` stampa l'SVG come markup: nota
l'attributo `xmlns="http://www.w3.org/2000/svg"` che dichiara il namespace, e il
`<rect .../>` che si chiude da solo, come gli elementi vuoti in XML.

Tre osservazioni.

1. **Tutti** gli elementi vanno creati con `createElementNS`, non solo l'`<svg>`: il
   `<rect>` creato con `createElement` dentro un `<svg>` giusto resterebbe comunque
   invisibile.
2. **Gli attributi** invece si impostano con il solito `setAttribute(nome, valore)`, senza
   namespace. Puoi passare numeri: `setAttribute("x", 10)` li trasforma in stringhe.
   Infatti, se rileggi l'attributo, `r.getAttribute("x")` restituisce la stringa `"10"`,
   non il numero 10: se ti serve fare un conto, riconvertilo con `Number(...)`.
3. **L'ordine degli argomenti** conta, e sbagliarlo dà un errore. Se scrivi prima il nome
   e poi il namespace:

```js prova errore
const r = document.createElementNS("rect", "http://www.w3.org/2000/svg");
```

```text
InvalidCharacterError: Failed to execute 'createElementNS' on 'Document': The qualified name provided ('http://www.w3.org/2000/svg') contains the invalid character '/'.
```

Il browser ha preso l'indirizzo per il **nome** dell'elemento, e un nome non può
contenere la barra `/`: per questo protesta che contiene un «carattere non valido». (Nel
terminale, con Node, il messaggio è diverso nelle parole ma dice la stessa cosa.)
Quando vedi `InvalidCharacterError` vicino a `createElementNS`, controlla l'ordine.

> **Se vieni da Python.** È la stessa situazione dei nomi con le graffe di lxml
> ([settimana 5, giorno 1](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-1)): per creare un
> elemento TEI con lxml scrivi `etree.SubElement(padre, "{http://www.tei-c.org/ns/1.0}seg")`,
> cioè namespace più nome; con il DOM scrivi `createElementNS(namespace, nome)`. Stessa
> idea, due sintassi.

## 7. Una funzione di comodo: `creaElemento`

Creare un rettangolo ha richiesto sei righe: una per l'elemento, cinque per gli
attributi. Un grafico ha decine di elementi: bisogna accorciare. L'idea è passare gli
attributi tutti insieme, in un **oggetto**, e lasciare che una funzione li imposti uno
per uno.

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";

function creaElemento(nome, attributi = {}, testo) {
  const el = document.createElementNS(SVG_NS, nome);
  for (const [chiave, valore] of Object.entries(attributi)) {
    el.setAttribute(chiave, valore);
  }
  if (testo !== undefined) el.textContent = testo;
  return el;
}

console.log(creaElemento("rect", { x: 10, y: 5, width: 40, height: 20 }));
console.log(creaElemento("text", { x: 30, y: 20, "text-anchor": "middle" }, "Tb0"));
console.log(creaElemento("g"));
```

```text
<rect xmlns="http://www.w3.org/2000/svg" x="10" y="5" width="40" height="20"/>
<text xmlns="http://www.w3.org/2000/svg" x="30" y="20" text-anchor="middle">Tb0</text>
<g xmlns="http://www.w3.org/2000/svg"/>
```

Riga per riga:

- `attributi = {}`: se chi chiama non passa gli attributi, la funzione usa un oggetto
  vuoto, e il ciclo non fa niente. Così `creaElemento("g")` funziona.
- `Object.entries(attributi)` (settimana 2) trasforma l'oggetto in coppie
  `[chiave, valore]`; con la destrutturazione `const [chiave, valore]` le prendiamo una
  alla volta e le passiamo a `setAttribute`.
- Gli attributi con il trattino, come `text-anchor`, nell'oggetto vanno **fra
  virgolette**: `{ "text-anchor": "middle" }`. Senza virgolette JavaScript leggerebbe
  `text - anchor`, una sottrazione, e si fermerebbe con un errore di sintassi.
- `testo` non ha un valore predefinito: se manca vale `undefined`, e allora non tocchiamo
  il contenuto. Se c'è, lo mettiamo con **`textContent`**, mai con `innerHTML`.
- Ogni elemento stampato da solo mostra il suo `xmlns`: quando lo stampi fuori dal suo
  `<svg>`, il serializzatore deve dire a quale namespace appartiene.

Perché `textContent`? Perché le etichette dei grafici vengono dai file: sigle, titoli,
note del curatore. Se uno di questi testi contenesse `<` o `&`, con `innerHTML`
diventerebbe markup (nel caso peggiore, codice eseguito: è il rischio di **iniezione**
della settimana 3). `textContent` mette il testo così com'è.

Con `creaElemento`, il rettangolo blu di prima diventa:

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
function creaElemento(nome, attributi = {}, testo) {
  const el = document.createElementNS(SVG_NS, nome);
  for (const [chiave, valore] of Object.entries(attributi)) el.setAttribute(chiave, valore);
  if (testo !== undefined) el.textContent = testo;
  return el;
}

const svg = creaElemento("svg", { viewBox: "0 0 200 50", width: 200, height: 50 });
svg.append(
  creaElemento("rect", { x: 10, y: 10, width: 80, height: 30, rx: 4, fill: "#3f6fb0" }),
  creaElemento("text", { x: 50, y: 30, "text-anchor": "middle", fill: "white" }, "Tb0"),
  creaElemento("text", { x: 140, y: 30, "text-anchor": "middle", fill: "currentColor" }, "prima stesura"),
);
palco.append(svg);
```

`append` accetta più elementi insieme, separati da virgole, e li aggiunge nell'ordine.
La virgola dopo l'ultimo argomento è permessa: aiuta quando si aggiungono righe.

> **`viewBox` nell'oggetto.** Come chiave dell'oggetto, `viewBox` non ha trattini e
> si scrive senza virgolette; ma conserva la B maiuscola, e la conserverà anche
> l'attributo.

## 8. Un piccolo disegno dai dati: la catena delle fasi

Mettiamo insieme tutto. Le fasi di `esempio.xml` sono Tb0, Tb1 e T1 (più il testo
critico Tc). Disegniamole come una catena: una casella per fase, da sinistra a destra,
unite da una linea. La casella `i` (contando da 0) comincia a `x = 10 + i * 90`: ogni
casella è larga 70, e fra una casella e la successiva restano 20 unità per la linea.

```js prova
const SVG_NS = "http://www.w3.org/2000/svg";
function creaElemento(nome, attributi = {}, testo) {
  const el = document.createElementNS(SVG_NS, nome);
  for (const [chiave, valore] of Object.entries(attributi)) el.setAttribute(chiave, valore);
  if (testo !== undefined) el.textContent = testo;
  return el;
}

const sigle = ["Tb0", "Tb1", "T1"];
const svg = creaElemento("svg", { viewBox: `0 0 ${sigle.length * 90} 50`, width: sigle.length * 90, height: 50 });
for (let i = 0; i < sigle.length; i++) {
  if (i > 0) {
    svg.append(creaElemento("line", { x1: i * 90 - 10, y1: 25, x2: 10 + i * 90, y2: 25, stroke: "currentColor" }));
  }
  svg.append(
    creaElemento("rect", { x: 10 + i * 90, y: 10, width: 70, height: 30, rx: 4, fill: "none", stroke: "currentColor" }),
    creaElemento("text", { x: 45 + i * 90, y: 30, "text-anchor": "middle", fill: "currentColor" }, sigle[i]),
  );
}
palco.append(svg);
console.log(svg.querySelectorAll("rect").length, svg.querySelectorAll("line").length);
```

```text
3 2
```

Tre caselle e due linee. I numeri magici diventano chiari se li calcoli per la seconda
casella (`i = 1`): comincia a 10 + 90 = 100 e finisce a 170; il suo testo sta al centro,
a 45 + 90 = 135; la linea che la precede parte da 1 × 90 − 10 = 80 (la fine della prima
casella, 10 + 70) e arriva a 100.

L'ultima riga mostra che un SVG si interroga come qualunque altro pezzo del DOM:
`querySelectorAll("rect")` trova i rettangoli. (Funziona con il nome semplice perché
`querySelectorAll` confronta il nome locale, proprio come con il TEI nella settimana 4.)

**Prova tu.** Aggiungi `"Tc"` in fondo all'array e riesegui: il disegno si allarga da
solo, perché la larghezza dipende da `sigle.length`. Poi prova le sei fasi di AuIn1:
`["tb0", "tb1", "T1", "T2", "T3", "Tc"]`.

È esattamente l'esercizio 3 di oggi, con una differenza: negli esercizi ogni casella
sta dentro un suo `<g class="fase">`, che terrà insieme rettangolo e sigla.

## 9. Nel tuo codice

Nel repository `manink-manoscritti` c'è una pagina che disegna in SVG: il rapporto che
`manink` produce per una pagina di manoscritto, con i riquadri delle righe colorati per
mano, sovrapposti alla fotografia della carta.
[rapporto.html](https://github.com/luciano-longo77/manink-manoscritti/blob/main/src/manink/modelli/rapporto.html#L138-L146),
righe 138–146:

```js
  const svg = $("#svg");
  svg.setAttribute("viewBox", `0 0 ${p.w} ${p.h}`);
  const segs = D.segmenti.map((s, i) => ({...s, i})).filter(s => s.immagine === p.nome);
  svg.innerHTML = !$("#vediBox").checked ? "" : segs.filter(s => s.mano && visibiliMani.has(s.mano)).map(s => {
    const [x0, y0, x1, y1] = s.box;
    return `<rect data-i="${s.i}" x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}"
      stroke="${C.coloriMani[s.mano]}" class="${s.i === selezionato ? "sel" : ""}"
      stroke-dasharray="${s.parte ? "6 4" : ""}"><title>r. ${esc(s.riga)} · ${esc(s.mano)} · ${s.inchiostro}</title></rect>`; }).join("");
  svg.querySelectorAll("rect").forEach(r => r.onclick = () => seleziona(+r.dataset.i, true));
```

Adesso puoi leggerlo quasi tutto.

- **Riga 138**: `$` è una funzione di comodo definita più in alto nel file, un
  `querySelector` abbreviato. L'`<svg>` è già scritto nel markup della pagina (riga 80),
  quindi è nel namespace giusto.
- **Riga 139**: il trucco più bello del file. Il `viewBox` ha le **misure della
  fotografia in pixel** (`p.w` per `p.h`). Così le coordinate dei riquadri, che
  `manink` ha calcolato sui pixel della foto, si usano così come sono; e l'SVG,
  ridimensionato dal CSS per coprire l'immagine (righe 27 e 80, con
  `preserveAspectRatio="none"`), resta allineato alla foto a qualunque dimensione.
  È il paragrafo 4 messo a frutto.
- **Riga 140**: prende i segmenti di questa pagina (lo spread `...s` copia ogni oggetto
  aggiungendogli il suo indice, settimana 2).
- **Righe 141–145**: costruisce tutti i `<rect>` come **una lunga stringa** e la assegna
  a `innerHTML` dell'`<svg>`. Funziona, e i rettangoli si vedono: quando assegni markup
  all'`innerHTML` di un elemento che è già SVG, il browser mette i nuovi elementi nel
  namespace SVG. Ogni rettangolo ha un `<title>` dentro: è il testo che compare al
  passaggio del mouse (ne parliamo il giorno 3).
- **Riga 146**: dopo averli creati, li ritrova con `querySelectorAll("rect")` per
  aggiungere il clic.

Due osservazioni, con tatto, perché il codice fa bene il suo lavoro.

1. Nel `<title>` la riga e la mano passano per `esc(...)` (una funzione che trasforma `<`,
   `>`, `&` e `"` in testo innocuo, definita alla riga 89), ma `s.inchiostro` no. Oggi
   l'inchiostro è un'etichetta prodotta da `manink` stesso, quindi il rischio è teorico;
   ma è il genere di dimenticanza che l'`innerHTML` rende facile, e che con
   `createElementNS` e `textContent` non si può commettere.
2. Scrivere markup in una stringa costringe a pensare in due linguaggi insieme
   (JavaScript fuori, SVG dentro le virgolette): un errore di virgolette non dà nessun
   messaggio, solo un rettangolo che non compare. Con `creaElemento` gli attributi sono
   un oggetto JavaScript, e gli errori di sintassi li segnala VS Code mentre scrivi.

Riscritto con gli strumenti di oggi, il cuore del ciclo sarebbe (a titolo di confronto,
non da copiare nel suo repository):

```js
const r = creaElemento("rect", { "data-i": s.i, x: x0, y: y0, width: x1 - x0, height: y1 - y0,
                                 stroke: C.coloriMani[s.mano] });
r.append(creaElemento("title", {}, `r. ${s.riga} · ${s.mano} · ${s.inchiostro}`));
svg.append(r);
```

Niente `esc`: con `textContent` (dentro `creaElemento`) non serve.

## 10. Gli esercizi di oggi

Apri [`esercizi.js`](esercizi.js) del modulo, sezione `G1`. In cima al file c'è la
costante `SVG_NS` con il namespace, già scritta: usala. Gli esercizi di questa settimana
si costruiscono uno sull'altro: `creaElemento` di oggi servirà ogni giorno.

### Esercizio 1 · `creaSvg`

Riceve larghezza e altezza e restituisce un `<svg>` vuoto, nel namespace SVG, con tre
attributi: `viewBox` (`"0 0 larghezza altezza"`), `width` e `height`.

```js
export function creaSvg(larghezza, altezza) {
  const svg = document.createElementNS(___, "svg");
  svg.setAttribute("viewBox", `___`);
  svg.setAttribute("width", ___);
  svg.setAttribute("height", ___);
  return svg;
}
```

<details>
<summary>Suggerimento 1</summary>

Il primo buco è la costante `SVG_NS`. Il `viewBox` si costruisce con un template literal:
`` `0 0 ${larghezza} ${altezza}` ``.
</details>

<details>
<summary>Suggerimento 2</summary>

Controlla la B maiuscola di `viewBox`: il test la guarda. E controlla di non aver
scritto `createElement` invece di `createElementNS`: il test controlla anche il
namespace.
</details>

### Esercizio 2 · `creaElemento`

La funzione del paragrafo 7: nome, oggetto degli attributi (facoltativo, con `{}` come
valore predefinito: è già nella firma), testo facoltativo. Un test controlla che anche il
valore `0` e il testo `"0"` vengano scritti: sono valori «falsy» (settimana 1), e un
`if (testo)` li salterebbe. Per questo il controllo giusto è `testo !== undefined`.

<details>
<summary>Suggerimento</summary>

Rileggi il riquadro del paragrafo 7: sono cinque righe. Il ciclo è
`for (const [chiave, valore] of Object.entries(attributi))`.
</details>

### Esercizio 3 · `catenaFasi`

Riceve un array di sigle e restituisce un `<svg>` creato con `creaSvg`, largo
`sigle.length * 90` e alto 50. Per la sigla in posizione `i`:

- un `<g class="fase">` che contiene un `<rect>` (x = 10 + i × 90, y = 10, width = 70,
  height = 30, rx = 4, fill = `"none"`, stroke = `"currentColor"`) e un `<text>`
  (x = 45 + i × 90, y = 30, text-anchor = `"middle"`, fill = `"currentColor"`, la sigla
  come testo);
- dalla seconda casella in poi, **prima** del `<g>`, una `<line>` (x1 = i × 90 − 10,
  x2 = 10 + i × 90, y1 = y2 = 25, stroke = `"currentColor"`).

È il riquadro del paragrafo 8, con il `<g>` in più. Uno scheletro:

```js
export function catenaFasi(sigle) {
  const svg = creaSvg(___, 50);
  for (let i = 0; i < sigle.length; i++) {
    if (i > 0) {
      svg.append(creaElemento("line", { ___ }));
    }
    const g = creaElemento("g", { class: "fase" });
    g.append(
      creaElemento("rect", { ___ }),
      creaElemento("text", { ___ }, sigle[i]),
    );
    svg.append(___);
  }
  return svg;
}
```

<details>
<summary>Suggerimento 1</summary>

La larghezza è `sigle.length * 90`. Gli oggetti degli attributi li trovi, già scritti,
nel riquadro del paragrafo 8: copiali.
</details>

<details>
<summary>Suggerimento 2</summary>

L'ultimo buco è `g`: il rettangolo e il testo vanno nel `<g>`, il `<g>` va nell'`<svg>`.
Con un array vuoto il ciclo non gira e la funzione restituisce un `<svg>` vuoto (il test
lo controlla).
</details>

### Come verificare

Accendi il server dalla cartella del corso (`python3 strumenti/server.py`; su
Windows `python` o `py` al posto di `python3`), apri la
[pagina di verifica](../../verifica.html), scegli «Settimana 7 · Disegnare con SVG» e
«giorno 1», premi **Verifica**. Cinque test, tutti con ✓ quando hai finito.

Se un test dice `atteso: "http://www.w3.org/2000/svg"` e `ottenuto:
"http://www.w3.org/1999/xhtml"`, hai usato `createElement` al posto di `createElementNS`.

## 11. Verifica e diario

1. Un rettangolo ha `y="10"` e un altro `y="100"`: quale dei due sta più in alto?
2. Che differenza c'è fra `width="300"` e `viewBox="0 0 300 80"` su un `<svg>`?
3. Hai creato un `<circle>` con `document.createElement("circle")` e l'hai aggiunto a un
   `<svg>`: non si vede, e non c'è nessun errore. Perché?
4. Perché per le etichette dei grafici si usa `textContent` e non `innerHTML`?

<details>
<summary>Risposte</summary>

1. Quello con `y="10"`: in SVG la `y` cresce verso il basso.
2. `width` è lo spazio che il disegno occupa nella pagina (la cornice); il `viewBox` è
   la porzione del disegno che si vede dentro la cornice, nelle unità del disegno. Se
   differiscono, il browser ingrandisce o rimpicciolisce il disegno.
3. Perché `createElement` crea un elemento nel namespace HTML: il browser non lo
   riconosce come forma SVG. Serve `createElementNS("http://www.w3.org/2000/svg", "circle")`.
4. Perché le etichette vengono dai dati: con `innerHTML` un `<` o un `&` nel testo
   diventerebbero markup (rischio di iniezione); `textContent` inserisce il testo così
   com'è.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 7 · G1».
