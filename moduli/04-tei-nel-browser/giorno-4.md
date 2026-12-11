# Settimana 4 · Giorno 4 · Percorrere l'albero: salire, cercare, ricorrere

**Tempo:** circa un'ora: 25 minuti di lettura e prove, 30 di esercizi, 5 per il diario.

**Alla fine di oggi saprai:**
- salire e muoverti fra fratelli: `parentElement`, `nextElementSibling`,
  `previousElementSibling`, e la differenza con `parentNode` e `nextSibling`;
- risalire fino alla radice con un ciclo `while`, e trovare l'antenato giusto in un
  colpo solo con `closest`;
- cercare un elemento per `xml:id` (visto che `getElementById` non lo fa) e
  **risolvere** un puntatore come `#txt-1` nell'elemento a cui rimanda;
- che cos'è una **funzione ricorsiva**, e usarla per disegnare l'albero e per raccogliere
  il testo saltando gli elementi che non vuoi.

Lunedì sei sceso di figlio in figlio, martedì hai cercato per nome, mercoledì hai visto il
testo. Oggi impari a **muoverti** nell'albero in tutte le direzioni: verso l'alto (da una
cassatura al verso che la contiene), di lato (da un `<rdg>` al successivo), e soprattutto
in profondità, visitando tutto un sotto-albero con una funzione che chiama sé stessa. È
la tecnica con cui, nella settimana 6, costruirai il testo di ogni fase.

---

## 1. Salire e muoversi fra fratelli

Ogni elemento conosce i suoi vicini:

- `el.parentElement`: il genitore (oppure `null`);
- `el.nextElementSibling`: il fratello elemento successivo (oppure `null` se è l'ultimo);
- `el.previousElementSibling`: il fratello elemento precedente (oppure `null` se è il
  primo).

```js prova
const doc = new DOMParser().parseFromString(`<l n="2">e <app>
   <rdg wit="#txt-c">il pioppo</rdg>
   <rdg wit="#txt-1" varSeq="1">l'albero</rdg>
   <rdg wit="#txt-2" varSeq="2"><subst><del>l'albero</del><add>il pioppo</add></subst></rdg>
</app> nudo tace nella sera;</l>`, "application/xml");
const add = doc.getElementsByTagName("add")[0];
console.log(add.parentElement.localName);
console.log(add.previousElementSibling.localName);
console.log(add.nextElementSibling);
const primo = doc.getElementsByTagName("rdg")[0];
console.log(primo.nextElementSibling.getAttribute("wit"));
console.log(primo.nextSibling);
```

```text
subst
del
null
#txt-1
#testo "\n   "
```

L'ultima riga ti ricorda mercoledì: anche fra fratelli ci sono i nodi di testo. Le
versioni **senza** *Element* nel nome (`nextSibling`, `previousSibling`, `parentNode`)
lavorano sui nodi, e quindi il fratello successivo del primo `<rdg>` è l'a capo che lo
segue. Le versioni **con** *Element* saltano testo e commenti. Per muoverti fra gli
elementi, usa sempre quelle.

Il genitore merita una parola in più. `parentNode` e `parentElement` danno quasi sempre lo
stesso risultato, tranne che per la radice:

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><text/></TEI>`, "application/xml");
const radice = doc.documentElement;
console.log(radice.parentNode);
console.log(radice.parentElement);
```

```text
#documento <TEI>
null
```

Il genitore della radice è il **documento**, che è un nodo ma non un elemento:
`parentNode` lo restituisce, `parentElement` dà `null`. È proprio quello che serve per
fermarsi: salendo con `parentElement`, `null` vuol dire «sei arrivato sopra la radice».

> **Se vieni da Python.** `parentElement`, `nextElementSibling`, `previousElementSibling`
> sono `getparent()`, `getnext()`, `getprevious()` di lxml
> ([settimana 5, giorno 2](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-2), paragrafo 6), con
> `null` al posto di `None`. Una differenza: in lxml `getnext()` può restituire un
> **commento**, nel DOM `nextElementSibling` no. E in lxml il testo non è mai un fratello
> (sta nelle code), quindi non esiste un equivalente di `nextSibling`.

## 2. Risalire fino in cima: un ciclo `while`

Un caso frequente: hai un elemento in profondità (una cassatura, un `<rdg>`) e vuoi sapere
**dove** sta. Si risale di genitore in genitore finché non si arriva sopra la radice. Il
ciclo adatto è `while` (settimana 1): «continua finché la condizione è vera».

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><body><div type="poem">
  <lg n="1"><l n="2">e <app><rdg wit="#txt-2"><subst><del hand="#pen1">l'albero</del><add hand="#pen1">il pioppo</add></subst></rdg></app> nudo</l></lg>
</div></body></text></TEI>`, "application/xml");
let corrente = doc.getElementsByTagName("del")[0];
while (corrente !== null) {
  console.log(corrente.localName, corrente.getAttribute("n"));
  corrente = corrente.parentElement;
}
```

```text
del null
subst null
rdg null
app null
l 2
lg 1
div null
body null
text null
TEI null
```

Ogni giro stampa l'elemento e poi passa al genitore. Dopo `TEI`, `parentElement` dà
`null`, la condizione `corrente !== null` diventa falsa e il ciclo si ferma. Ripercorri il
cammino sul tuo disegno: `del` → `subst` → `rdg` → `app` → `l` → `lg` → ... Stasera, invece
di stampare, raccoglierai i nomi in un array: è la funzione `antenati`.

> **Attenzione.** Se al posto di `corrente = corrente.parentElement` scrivi qualcosa che non
> cambia `corrente`, la condizione resta vera per sempre e il ciclo non finisce: la scheda
> del browser si blocca. Se ti succede, chiudi la scheda (o il riquadro) e ricontrolla
> l'ultima riga del ciclo.

## 3. `closest`: il primo antenato che corrisponde

Spesso non ti servono tutti gli antenati, ma **uno**: «in quale verso sta questa
cassatura?», «a quale `<app>` appartiene questo `<rdg>`?». Per questo c'è `closest`, che
risale da solo e si ferma al primo elemento che corrisponde a un selettore CSS:

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><body><div type="poem">
  <head><app><rdg wit="#txt-3"><subst><del hand="#pen2">Nebbia</del><add hand="#pen2">Novembre</add></subst></rdg></app></head>
  <lg n="1"><l n="2">e <app><rdg wit="#txt-2"><subst><del hand="#pen1">l'albero</del><add hand="#pen1">il pioppo</add></subst></rdg></app> nudo</l></lg>
</div></body></text></TEI>`, "application/xml");
const cassature = doc.getElementsByTagName("del");
console.log(cassature[1].closest("l").getAttribute("n"));
console.log(cassature[1].closest("rdg").getAttribute("wit"));
console.log(cassature[1].closest("rdg[wit]") === cassature[1].closest("rdg"));
console.log(cassature[0].closest("l"));
console.log(cassature[0].closest("head").localName);
console.log(cassature[0].closest("del") === cassature[0]);
```

```text
2
#txt-2
true
null
head
true
```

- `closest("l")` dalla seconda cassatura risale fino al `<l n="2">`.
- Si possono usare tutti i selettori di martedì: `closest("rdg[wit]")` è «il primo `<rdg>`
  antenato che ha un `@wit`».
- Se nessun antenato corrisponde, `closest` restituisce `null`: la prima cassatura sta nel
  titolo, non in un verso.
- Attenzione all'ultima riga: `closest` comincia **dall'elemento stesso**. Un `<del>` che
  cerca `closest("del")` trova sé stesso.

Siccome usa i selettori CSS, `closest` ha gli stessi limiti di `querySelector` (giorno 2,
paragrafo 4): maiuscole esatte, namespace non controllato, prefissi non affidabili. Sui file
dell'edizione va benissimo.

> **Se vieni da Python.** È la funzione `seg_of` della
> [settimana 5, giorno 2](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-2), «risali di
> genitore in genitore finché non trovi un `<seg>`», già pronta: `el.closest("seg")`.
> In lxml la stessa cosa si fa in XPath con `el.xpath("ancestor::tei:seg[1]", ...)`.

## 4. Trovare un elemento per `xml:id`

Martedì hai visto che `getElementById` non vede `xml:id` nei documenti XML. Eppure è
un'operazione che ti serve continuamente: ogni puntatore del modello (`@wit`, `@hand`,
`@resp`) rimanda a un `xml:id`, e per sapere che cosa c'è dall'altra parte bisogna
trovare l'elemento. Si fa a mano: si scorrono tutti gli elementi e si confronta l'`xml:id`.

```js prova
const XML_NS = "http://www.w3.org/XML/1998/namespace";
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><teiHeader><profileDesc><handNotes>
  <handNote xml:id="pen1" medium="inchiostro-nero">prima stesura</handNote>
  <handNote xml:id="pen2" medium="matita">revisione successiva</handNote>
</handNotes></profileDesc></teiHeader></TEI>`, "application/xml");

function trovaPerId(doc, id) {
  for (const el of doc.getElementsByTagName("*")) {
    if (el.getAttributeNS(XML_NS, "id") === id) {
      return el;
    }
  }
  return null;
}

console.log(trovaPerId(doc, "pen2").getAttribute("medium"));
console.log(trovaPerId(doc, "pen9"));
```

```text
matita
null
```

Il `return` dentro il ciclo esce subito dalla funzione, appena trovato l'elemento: non c'è
bisogno di guardare gli altri. Se il ciclo finisce senza averlo trovato, si arriva al
`return null` in fondo. È la stessa forma della funzione `percorso` di lunedì: «cerca;
se trovi, restituisci; se non trovi niente, `null`».

Con `trovaPerId` e la funzione `puntatori` di martedì, **risolvere** un attributo
puntatore è una riga: per ogni identificatore, l'elemento corrispondente.

```js prova
const XML_NS = "http://www.w3.org/XML/1998/namespace";
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><front><div><listWit>
  <witness xml:id="txt-c">Tc, testo critico</witness>
  <witness xml:id="txt-1">Tb0, prima stesura</witness>
  <witness xml:id="txt-2">Tb1, correzioni nella stessa campagna</witness>
</listWit></div></front></text></TEI>`, "application/xml");
function trovaPerId(doc, id) {
  for (const el of doc.getElementsByTagName("*")) {
    if (el.getAttributeNS(XML_NS, "id") === id) {
      return el;
    }
  }
  return null;
}
const ids = "#txt-1 #txt-2 #txt-7".split(" ").filter(p => p.startsWith("#")).map(p => p.slice(1));
const trovati = ids.map(id => trovaPerId(doc, id));
console.log(trovati.map(w => w === null ? "PENDENTE" : w.textContent));
```

```text
[
  "Tb0, prima stesura",
  "Tb1, correzioni nella stessa campagna",
  "PENDENTE"
]
```

(L'array è lungo, e la pagina del corso lo stampa su più righe, un elemento per riga.)

Il terzo puntatore, `#txt-7`, non porta da nessuna parte: è un puntatore **pendente**,
un errore di codifica. Nell'array c'è un `null` al suo posto, così chi usa il risultato
se ne accorge. Per stampare «PENDENTE» al posto del `null` il riquadro usa l'**operatore
ternario**, `condizione ? valore1 : valore2`: vale `valore1` se la condizione è vera,
altrimenti `valore2`. È un `if`/`else` in forma breve, che si può mettere dentro
un'espressione (qui dentro `map`): `w === null ? "PENDENTE" : w.textContent` si legge «se
`w` è `null`, "PENDENTE", altrimenti il suo testo». Lo userai venerdì. Stasera la funzione
si chiamerà `risolvi`.

> **Se vieni da Python.** Nella
> [settimana 5, giorno 5](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-5) per controllare i
> puntatori raccoglievi prima tutti gli `xml:id` in un insieme e poi chiedevi «c'è?». Qui
> cerchiamo l'**elemento**, perché ci serve quello che contiene (la sigla della fase, il
> mezzo della mano). Su un file grande, cercare da capo per ogni puntatore è lento; la
> soluzione è la stessa idea dell'insieme: una `Map` (settimana 2) da `xml:id` a elemento,
> costruita una volta sola. Per i file dell'edizione, con poche centinaia di elementi, la
> versione semplice va benissimo.

## 5. Le funzioni ricorsive: disegnare l'albero

Fin qui ti sei mosso di un passo alla volta, o lungo una linea (gli antenati). Ma molte
domande riguardano **tutto** un sotto-albero, con le sue ramificazioni: il testo di un
verso, saltando le note che stanno a qualsiasi profondità; il disegno della struttura;
il testo di una fase. Per queste c'è una tecnica sola, ed è la più importante della
settimana.

Partiamo dal disegno. Vuoi stampare un elemento e, sotto, rientrati, tutti i suoi
discendenti, come nel disegno di lunedì. Ragiona così:

> per disegnare un elemento: scrivi il suo nome; poi, per ogni figlio, **disegna il
> figlio**, un po' più a destra.

«Disegna il figlio» è la stessa operazione che stai definendo, applicata a un pezzo più
piccolo dell'albero. In JavaScript si scrive esattamente così: una funzione che, per fare
il suo lavoro, **chiama sé stessa** sui figli. Si chiama **funzione ricorsiva**.

```js prova
const doc = new DOMParser().parseFromString(`<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><body><div type="poem">
  <head><app><rdg wit="#txt-c">Novembre</rdg><rdg wit="#txt-1">Nebbia</rdg></app></head>
  <lg n="1"><l n="1">La nebbia</l><l n="2">e <app><rdg>il pioppo</rdg></app> nudo</l></lg>
</div></body></text></TEI>`, "application/xml");

function disegna(el, rientro) {
  console.log(rientro + el.localName);
  for (const figlio of el.children) {
    disegna(figlio, rientro + "  ");
  }
}

disegna(doc.getElementsByTagName("body")[0], "");
```

```text
body
  div
    head
      app
        rdg
        rdg
    lg
      l
      l
        app
          rdg
```

Segui a mano le prime chiamate, perché è lì che si capisce:

1. `disegna(body, "")` scrive `body`, poi per il suo unico figlio chiama
   `disegna(div, "  ")`.
2. `disegna(div, "  ")` scrive `  div` e chiama `disegna(head, "    ")`.
3. `disegna(head, ...)` scrive `head`, chiama `disegna(app, ...)`, che scrive `app` e
   chiama `disegna` sui due `<rdg>`.
4. Un `<rdg>` **non ha figli elemento**: il ciclo `for` non fa nessun giro, la funzione
   finisce subito. Si torna nella chiamata che l'aveva chiamata (quella di `app`), che
   passa al secondo `<rdg>`; poi anche quella finisce, e si torna a `head`, poi a `div`,
   che passa al suo secondo figlio, il `<lg>`...

Sembra un circolo vizioso, ma non lo è, per due ragioni:

- ogni chiamata lavora su un pezzo **più piccolo** dell'albero (un figlio, non sé stesso);
- c'è un **caso in cui la funzione non richiama sé stessa**: l'elemento senza figli. Lì la
  catena si ferma. Si chiama *caso base*, e una funzione ricorsiva senza caso base non
  finisce mai (il browser si ferma con l'errore `RangeError: Maximum call stack size
  exceeded`, «superata la dimensione massima della pila delle chiamate»).

Nota anche il secondo parametro, `rientro`: ogni chiamata lo passa ai figli con due spazi
in più. È il modo in cui una chiamata ricorsiva «sa» a che profondità si trova.

**Prova tu.** Modifica `disegna` perché scriva, accanto al nome, l'attributo `n` quando
c'è (`el.getAttribute("n") ?? ""`), poi rieseguila partendo da tutto il documento
(`doc.documentElement`).

## 6. Il testo con una visita ricorsiva

Ieri, per togliere le note, hai fatto una copia e l'hai potata. Si può fare in un altro
modo, senza copie: **visitando** l'albero e raccogliendo il testo strada facendo, saltando
gli elementi che non vuoi. È una funzione ricorsiva come `disegna`, ma sui `childNodes`
invece che sui `children`, perché adesso il testo ci interessa:

> per avere il testo di un elemento: per ogni nodo figlio, se è testo, aggiungilo; se è un
> elemento da saltare, non aggiungere niente; se è un altro elemento, aggiungi **il suo
> testo**, calcolato nello stesso modo.

```js prova
const doc = new DOMParser().parseFromString(`<l n="12"><app>
  <rdg wit="#txt-1 #txt-2">e della mano che non sa scrivere.</rdg>
  <rdg wit="#txt-3"><del hand="#pen2">e della mano che non sa scrivere.</del> <add hand="#pen2">e di una mano che non scrive più.</add></rdg>
  <note type="critical">Il verso è cassato a matita e riscritto nel margine.</note>
</app></l>`, "application/xml");

function testoSenza(el, saltati) {
  let testo = "";
  for (const nodo of el.childNodes) {
    if (nodo.nodeType === Node.TEXT_NODE) {
      testo += nodo.data;
    } else if (nodo.nodeType === Node.ELEMENT_NODE && !saltati.includes(nodo.localName)) {
      testo += testoSenza(nodo, saltati);
    }
  }
  return testo;
}

const v12 = doc.documentElement;
const rdgT1 = v12.getElementsByTagName("rdg")[1];
console.log(testoSenza(rdgT1, ["del"]).trim());
console.log(testoSenza(v12, ["note"]).replace(/\s+/g, " ").trim());
```

```text
e di una mano che non scrive più.
e della mano che non sa scrivere. e della mano che non sa scrivere. e di una mano che non scrive più.
```

La prima riga è il testo del `<rdg>` di T1 senza la cassatura: la lezione **dopo** la
correzione a matita. La seconda è tutto il verso senza la nota, con tutte le lezioni. Fra
poco (settimana 6) scegliere il `<rdg>` giusto per ogni fase sarà il passo che manca per
avere il testo di una fase.

Guarda come la funzione tratta i tre tipi di nodo: il testo si aggiunge; un elemento si
**attraversa** (chiamando di nuovo `testoSenza`) o si salta in blocco, con tutto quello
che contiene; i commenti (né testo né elemento) non entrano in nessun ramo dell'`if`, e
quindi non danno niente.

> **Se vieni da Python.** Metti a confronto questa funzione con `testo_lettura` della
> [settimana 5, giorno 3](https://luciano-longo77.github.io/corso-python-filologia/#04-xml-tei-lxml/giorno-3), paragrafo 5:
>
> ```python
> def testo_lettura(el):
>     parti = [el.text or ""]
>     for figlio in el:
>         if isinstance(figlio.tag, str) and etree.QName(figlio).localname not in SCARTA:
>             parti.append(testo_lettura(figlio))
>         parti.append(figlio.tail or "")
>     return "".join(parti)
> ```
>
> La struttura è la stessa: una visita ricorsiva dei figli, con un insieme di nomi da
> scartare. Ma in Python servivano due righe delicate: `el.text` all'inizio, e soprattutto
> `parti.append(figlio.tail or "")` **fuori** dall'`if`, perché la coda di un `<del>`
> scartato va letta lo stesso. Era «il punto più importante di tutta la funzione». In
> JavaScript quelle righe **non ci sono**: il testo prima del primo figlio e le «code» sono
> nodi di testo come gli altri, e il ciclo sui `childNodes` li incontra al loro posto.
> Saltare un `<del>` salta solo il suo contenuto, mai il testo che lo segue. È l'errore
> classico di lxml che nel DOM non si può fare.

## 7. Nel tuo codice

Nel repository castello-dell-anima-edizione, lo strumento
[viewer-stati-mistici.html](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/Micro-commits/MC-1/tool/viewer-stati-mistici.html#L3339-L3360)
mostra in quali passi del *Castello* compaiono gli stati mistici. Per farlo estrae il
testo di lettura con una funzione ricorsiva, `readText` (righe 3339–3360):

```js
  function readText(node, level){
    let out='';
    for(const ch of node.childNodes){
      if(ch.nodeType===3){ out+=ch.nodeValue; continue; }
      if(ch.nodeType!==1) continue;
      const ln=ch.localName, want=(level==='dipl')?DIPL:INTERP;
      if(ln==='choice'){
        let picked=Array.from(ch.children).find(c=>want[c.localName]) || ch.children[0];
        if(picked) out+=readText(picked, level);
      } else if(ln==='app'){
        const lem=Array.from(ch.children).find(c=>c.localName==='lem');
        if(lem) out+=readText(lem, level);
      } else if(ln==='subst'){
        const add=Array.from(ch.children).find(c=>c.localName==='add');
        if(add) out+=readText(add, level);
      } else if(ln==='del'){ /* cancellato: omesso */
      } else if(ln==='gap'){ out+='⟨…⟩';
      } else if(ln==='fw'||ln==='note'||ln==='pb'){ /* segnaletica/apparato: omessi */
      } else { out+=readText(ch, level); }
    }
    return out;
  }
```

Adesso la puoi leggere tutta; è la nostra `testoSenza` con più casi:

- Righe 3340–3342: la stringa che cresce, il ciclo sui `childNodes`, e il caso del nodo di
  testo (`nodeType===3`), aggiunto con `nodeValue` (equivale a `data`). `continue` passa
  subito al nodo successivo.
- Riga 3343: tutto ciò che non è un elemento (`nodeType!==1`), cioè i commenti, si salta.
- Righe 3345–3347: per un `<choice>` sceglie il figlio adatto al livello (`corr` o `sic`,
  `expan` o `abbr`...) e ne legge il testo **ricorsivamente**.
- Righe 3348–3350: per un `<app>` legge solo il `<lem>`.
- Righe 3351–3353: per un `<subst>` legge solo l'`<add>`.
- Righe 3354–3356: `<del>`, `<fw>`, `<note>`, `<pb>` non danno testo; `<gap>` dà un segno
  convenzionale.
- Riga 3357: ogni altro elemento si attraversa, chiamando di nuovo `readText`. È il nostro
  ramo «altrimenti, aggiungi il suo testo».

È una funzione ben costruita, e ha la forma giusta per il DOM: nessun `.tail` da ricordare.
Una cosa da tenere presente se un giorno la riusi per Bertolucci: il ramo dell'`<app>`
legge **solo il `<lem>`**. È corretto per il modello del *Castello*, che ha il lemma; ma
nel modello degli «Scartafacci» gli `<app>` **non hanno `<lem>`** (la lezione critica è il
`<rdg wit="#txt-c">`), quindi `lem` sarebbe sempre `undefined` e ogni luogo con varianti
sparirebbe dal testo, senza nessun errore. Per Bertolucci la scelta va fatta sul `@wit`
(settimana 6).

Nello stesso file, alla riga
[3369](https://github.com/luciano-longo77/castello-dell-anima-edizione/blob/main/Micro-commits/MC-1/tool/viewer-stati-mistici.html#L3369),
c'è il ciclo del paragrafo 2:

```js
  function blockOf(el){let n=el.parentNode;while(n&&n.nodeType===1){const ln=n.localName;if(ln==='p'||ln==='head'||ln==='argument'||ln==='l')return n;n=n.parentNode;}return el;}
```

«Parti dal genitore; finché `n` esiste ed è un elemento, se è un `<p>`, un `<head>`, un
`<argument>` o un `<l>` restituiscilo, altrimenti sali». Usa `parentNode` e controlla
`nodeType===1` per fermarsi al documento: con `parentElement` il controllo sul tipo non
servirebbe. E tutto il ciclo è un `closest`:
`el.parentElement.closest("p, head, argument, l")` (la virgola nel selettore vuol dire
«uno qualsiasi di questi»), con la differenza che la funzione originale, se non trova
niente, restituisce l'elemento di partenza invece di `null`.

## 8. Gli esercizi di oggi

Sezione G4 di `esercizi.js`. Puoi usare le funzioni dei giorni precedenti: `xmlId` e
`puntatori` ti servono.

### Esercizio 1 · `antenati`

Riceve un elemento e restituisce l'array dei nomi locali dei suoi antenati, dal genitore
alla radice. Per la radice, `[]`.

```js
antenati(rdg)   // un <rdg> del v. 2 → ["app", "l", "lg", "div", "body", "text", "TEI"]
```

<details>
<summary>Suggerimento 1</summary>

Il ciclo `while` del paragrafo 2, con due cambiamenti: si parte dal **genitore** (non
dall'elemento stesso), e invece di stampare si fa `push` del `localName` in un array.
</details>

<details>
<summary>Suggerimento 2</summary>

```js
  const nomi = [];
  let corrente = el.parentElement;
  while (corrente !== null) {
    nomi.push(corrente.localName);
    corrente = corrente.parentElement;
  }
  return nomi;
```
</details>

### Esercizio 2 · `trovaPerId`

L'elemento del documento con quell'`xml:id` (dato senza `#`), oppure `null`. È la
funzione del paragrafo 4: riscrivila usando la tua `xmlId` invece di `getAttributeNS`.

<details>
<summary>Suggerimento</summary>

```js
  for (const el of doc.getElementsByTagName("*")) {
    if (xmlId(el) === id) {
      return el;
    }
  }
  return null;
```
</details>

### Esercizio 3 · `risolvi`

Riceve il documento e il valore di un attributo puntatore (anche `null`) e restituisce un
array con, per ogni puntatore, l'elemento trovato oppure `null`. Una riga, con
`puntatori` (giorno 2), `map` e `trovaPerId`.

```js
risolvi(doc, "#pen2 #pen9")   // → [<handNote xml:id="pen2" …>, null]
risolvi(doc, null)            // → []
```

<details>
<summary>Suggerimento</summary>

`puntatori(valore)` ti dà l'array degli id (e `[]` se il valore è `null`); con `map`
trasforma ogni id nell'elemento.

```js
  return puntatori(valore).map(id => trovaPerId(doc, id));
```
</details>

### Esercizio 4 · `testoSenza`

La funzione ricorsiva del paragrafo 6. Riceve un elemento e un array di nomi locali da
saltare, e restituisce il testo (senza normalizzare gli spazi). Con `[]` deve dare lo
stesso risultato di `textContent`. Prova a scriverla **senza guardare** il paragrafo 6,
partendo dalla frase in prosa: «per ogni nodo figlio, se è testo aggiungilo; se è un
elemento da non saltare, aggiungi il suo testo calcolato allo stesso modo».

```js
export function testoSenza(el, saltati) {
  let testo = "";
  for (const nodo of el.childNodes) {
    if (___) {
      testo += nodo.data;
    } else if (nodo.nodeType === Node.ELEMENT_NODE && ___) {
      testo += ___;
    }
  }
  return testo;
}
```

<details>
<summary>Suggerimento 1</summary>

Il primo buco è il controllo del nodo di testo. Il secondo dice «il suo nome locale non è
fra quelli da saltare»: `includes` (settimana 1) con il `!` davanti. Il terzo è la
chiamata ricorsiva: la funzione stessa, sul nodo, con lo **stesso** array `saltati`.
</details>

<details>
<summary>Suggerimento 2</summary>

I tre buchi sono: `nodo.nodeType === Node.TEXT_NODE`,
`!saltati.includes(nodo.localName)`, `testoSenza(nodo, saltati)`.
</details>

Verifica nella pagina [Verifica degli esercizi](../../verifica.html): «Settimana 4 · Il TEI
nel browser», «giorno 4».

## 9. Verifica e diario

1. Qual è la differenza fra `nextSibling` e `nextElementSibling`? Quale usi per passare
   da un `<rdg>` al successivo?
2. Perché il ciclo che risale con `parentElement` si ferma da solo?
3. Che cosa restituisce `del.closest("l")` per una cassatura nel titolo? E
   `del.closest("del")`?
4. In una funzione ricorsiva, che cos'è il *caso base*? Qual è in `disegna`?

<details>
<summary>Risposte</summary>

1. `nextSibling` dà il nodo successivo, che spesso è un nodo di testo (l'a capo fra i
   due `<rdg>`); `nextElementSibling` salta testo e commenti e dà l'elemento successivo.
   Per passare al `<rdg>` successivo, `nextElementSibling`.
2. Perché il `parentElement` della radice è `null` (il suo genitore è il documento, che non
   è un elemento), e la condizione `corrente !== null` diventa falsa.
3. `null`, perché nessun antenato è un `<l>`. `del.closest("del")` restituisce la
   cassatura stessa: `closest` comincia dall'elemento su cui lo chiami.
4. Il caso in cui la funzione non chiama sé stessa, e quindi la catena delle chiamate si
   ferma. In `disegna` è l'elemento senza figli: il ciclo non fa nessun giro.
</details>

Scrivi la tua riga in [DIARIO.md](../../DIARIO.md) alla voce «Settimana 4 · G4». Se la
ricorsione non ti è ancora chiara, annotalo: è normale, e nella settimana 6 la userai di
nuovo, con calma.
