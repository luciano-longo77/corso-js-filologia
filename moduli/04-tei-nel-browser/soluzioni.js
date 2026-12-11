// Settimana 4 · Il TEI nel browser
//
// esercizi.js e soluzioni.js hanno le stesse funzioni: in esercizi.js il corpo lo
// scrivi tu, in soluzioni.js c'è la soluzione di riferimento (da guardare dopo aver
// finito, o dopo 20 minuti bloccato). Il commento sopra ogni funzione è la consegna.
//
// Tutte le funzioni ricevono un documento XML già costruito (un Document), un
// suo elemento oppure una stringa: i file li carica per te la pagina di verifica.
// Caricarli da soli con fetch è il tema della settimana 5.

/** Il namespace del TEI: l'indirizzo che fa da «cognome» a ogni elemento TEI. */
export const TEI_NS = "http://www.tei-c.org/ns/1.0";

/** Il namespace riservato del prefisso xml: (quello di xml:id e xml:lang). */
export const XML_NS = "http://www.w3.org/XML/1998/namespace";

// ---------------------------------------------------------------- G1

/**
 * Dice se un documento prodotto da DOMParser contiene l'elemento <parsererror>,
 * cioè se il testo da cui viene NON era XML ben formato.
 * Restituisce true o false.
 *
 *   haErrori(new DOMParser().parseFromString("<l>a</l>", "application/xml"))   → false
 *   haErrori(new DOMParser().parseFromString("<l>a</lg>", "application/xml"))  → true
 */
export function haErrori(doc) {
  return doc.getElementsByTagName("parsererror").length > 0;
}

/**
 * Trasforma una stringa XML in un documento (Document) con DOMParser.
 * Se il testo non è ben formato, lancia un errore il cui messaggio contiene
 * "XML non ben formato" (usa haErrori).
 *
 *   leggiXML("<l n='1'>a</l>").documentElement.nodeName   → "l"
 *   leggiXML("<l>a</lg>")                                  → Error: XML non ben formato
 */
export function leggiXML(testo) {
  const doc = new DOMParser().parseFromString(testo, "application/xml");
  if (haErrori(doc)) {
    throw new Error("XML non ben formato");
  }
  return doc;
}

/**
 * I nomi (nodeName) dei figli ELEMENTO diretti di un elemento, in ordine,
 * in un array. Solo i figli, non i nipoti; niente testo.
 *
 *   per la radice <TEI> di esempio.xml   → ["teiHeader", "text"]
 *   per un elemento senza figli          → []
 */
export function nomiDeiFigli(el) {
  const nomi = [];
  for (const figlio of el.children) {
    nomi.push(figlio.nodeName);
  }
  return nomi;
}

/**
 * Scende nell'albero seguendo un elenco di nomi di figli: a ogni passo prende il
 * PRIMO figlio elemento con quel nodeName. `partenza` può essere il documento o un
 * elemento. Restituisce l'elemento d'arrivo, oppure null se a un certo passo il
 * figlio cercato non c'è.
 *
 *   percorso(doc, ["TEI", "teiHeader", "fileDesc", "titleStmt", "title"])  → <title>Novembre</title>
 *   percorso(doc, ["TEI", "teiHeader", "listWit"])                         → null
 *   percorso(el, [])                                                       → el stesso
 */
export function percorso(partenza, nomi) {
  let corrente = partenza;
  for (const nome of nomi) {
    const trovato = Array.from(corrente.children).find(figlio => figlio.nodeName === nome);
    if (trovato === undefined) {
      return null;
    }
    corrente = trovato;
  }
  return corrente;
}

// ---------------------------------------------------------------- G2

/**
 * Tutti gli elementi TEI (namespace TEI_NS) con quel nome locale, discendenti di
 * `radice` (un documento o un elemento), in ordine di documento, come ARRAY vero.
 * Elementi con lo stesso nome ma di un altro namespace non contano; funziona anche
 * se il file usa il prefisso tei: (<tei:l>).
 *
 *   elementiTEI(doc, "witness").length       → 4   (in esempio.xml)
 *   elementiTEI(doc, "lem")                  → []
 */
export function elementiTEI(radice, nome) {
  return Array.from(radice.getElementsByTagNameNS(TEI_NS, nome));
}

/**
 * Il valore di xml:id di un elemento, oppure null se non ce l'ha.
 * Attenzione: l'attributo «id» senza prefisso è un'altra cosa.
 *
 *   xmlId(<witness xml:id="txt-1">)   → "txt-1"
 *   xmlId(<l n="1">)                  → null
 */
export function xmlId(el) {
  return el.getAttributeNS(XML_NS, "id");
}

/**
 * Tutti gli attributi di un elemento in un oggetto: chiave = nome dell'attributo
 * così come è scritto (con il prefisso, per esempio "xml:id"), valore = il suo valore.
 * Anche la dichiarazione xmlns, se l'elemento la scrive, è un attributo e va inclusa.
 *
 *   attributi(<rdg wit="#txt-1" varSeq="1">)       → { wit: "#txt-1", varSeq: "1" }
 *   attributi(<witness xml:id="txt-c">)            → { "xml:id": "txt-c" }
 *   attributi(<body>)                              → {}
 *   attributi(radice <TEI> di esempio.xml)
 *     → { xmlns: "http://www.tei-c.org/ns/1.0", "xml:id": "Esempio1", "xml:lang": "it" }
 */
export function attributi(el) {
  const risultato = {};
  for (const attr of el.attributes) {
    risultato[attr.name] = attr.value;
  }
  return risultato;
}

/**
 * Dal valore di un attributo puntatore (@wit, @hand, @resp...) all'array degli
 * identificatori, senza il "#". I pezzi sono separati da uno o più spazi; si tengono
 * solo quelli che cominciano con "#". Con null o "" restituisce [].
 *
 *   puntatori("#txt-1 #txt-2")    → ["txt-1", "txt-2"]
 *   puntatori("  #pen2 ")         → ["pen2"]
 *   puntatori("txt-1 #txt-3")     → ["txt-3"]
 *   puntatori(null)               → []
 */
export function puntatori(valore) {
  if (valore === null || valore === undefined) {
    return [];
  }
  return valore
    .split(" ")
    .filter(pezzo => pezzo.startsWith("#"))
    .map(pezzo => pezzo.slice(1));
}

// ---------------------------------------------------------------- G3

/**
 * Normalizza gli spazi bianchi di un testo: ogni sequenza di spazi, a capo e
 * tabulazioni diventa un solo spazio, e si tolgono gli spazi all'inizio e alla fine.
 *
 *   normalizzaSpazi("  e\n      il pioppo\n   nudo ")   → "e il pioppo nudo"
 *   normalizzaSpazi("\n   ")                           → ""
 */
export function normalizzaSpazi(testo) {
  return testo.replace(/\s+/g, " ").trim();
}

/**
 * Descrive i nodi figli (childNodes) di un elemento, in ordine, TUTTI: per un
 * elemento il suo nome locale, per un nodo di testo "#testo", per un commento
 * "#commento". Anche i testi fatti solo di spazi contano.
 *
 *   per <l n="2">e <app>…</app> nudo tace nella sera;</l>   → ["#testo", "app", "#testo"]
 *   per <listWit> di esempio.xml                           → ["#testo", "witness", "#testo", "witness", …, "#testo"]
 */
export function tipiDeiFigli(el) {
  const tipi = [];
  for (const nodo of el.childNodes) {
    if (nodo.nodeType === Node.ELEMENT_NODE) {
      tipi.push(nodo.localName);
    } else if (nodo.nodeType === Node.TEXT_NODE) {
      tipi.push("#testo");
    } else if (nodo.nodeType === Node.COMMENT_NODE) {
      tipi.push("#commento");
    }
  }
  return tipi;
}

/**
 * Il testo che sta DIRETTAMENTE dentro un elemento: solo i suoi figli nodi di
 * testo, incollati in ordine e poi normalizzati con normalizzaSpazi. Il testo dentro
 * gli elementi figli non conta.
 *
 *   per <l n="2">e <app>…</app> nudo tace nella sera;</l>   → "e nudo tace nella sera;"
 *   per <app> (solo <rdg> e spazi)                         → ""
 */
export function testoDiretto(el) {
  let testo = "";
  for (const nodo of el.childNodes) {
    if (nodo.nodeType === Node.TEXT_NODE) {
      testo += nodo.data;
    }
  }
  return normalizzaSpazi(testo);
}

/**
 * Il testo di un elemento senza le note: tutto il textContent, tranne quello dei
 * <note> TEI che contiene, normalizzato con normalizzaSpazi. L'elemento originale
 * NON deve cambiare: lavora su una copia (cloneNode(true)).
 *
 *   per il v. 11 di esempio.xml   → "ma questa sera è tutta del silenzio"
 */
export function testoSenzaNote(el) {
  const copia = el.cloneNode(true);
  for (const nota of Array.from(copia.getElementsByTagNameNS(TEI_NS, "note"))) {
    nota.remove();
  }
  return normalizzaSpazi(copia.textContent);
}

// ---------------------------------------------------------------- G4

/**
 * I nomi locali degli antenati di un elemento, dal genitore fino alla radice del
 * documento, in quest'ordine. Per la radice restituisce [].
 *
 *   per il <rdg wit="#txt-1"> del v. 2 di esempio.xml
 *     → ["app", "l", "lg", "div", "body", "text", "TEI"]
 */
export function antenati(el) {
  const nomi = [];
  let corrente = el.parentElement;
  while (corrente !== null) {
    nomi.push(corrente.localName);
    corrente = corrente.parentElement;
  }
  return nomi;
}

/**
 * L'elemento del documento che ha quell'xml:id, oppure null se non c'è.
 * L'id si dà senza "#". (getElementById non serve: nei documenti XML non vede xml:id.)
 *
 *   trovaPerId(doc, "txt-2")   → <witness xml:id="txt-2">…</witness>
 *   trovaPerId(doc, "txt-9")   → null
 */
export function trovaPerId(doc, id) {
  for (const el of doc.getElementsByTagName("*")) {
    if (xmlId(el) === id) {
      return el;
    }
  }
  return null;
}

/**
 * Risolve un attributo puntatore: per ogni identificatore (usa puntatori) cerca
 * l'elemento con trovaPerId. Restituisce un array con un posto per ogni puntatore,
 * nello stesso ordine: l'elemento trovato, oppure null se il puntatore è pendente.
 *
 *   risolvi(doc, "#txt-1 #txt-2")   → [<witness xml:id="txt-1">…, <witness xml:id="txt-2">…]
 *   risolvi(doc, "#pen2 #pen9")     → [<handNote xml:id="pen2" …>, null]
 *   risolvi(doc, null)              → []
 */
export function risolvi(doc, valore) {
  return puntatori(valore).map(id => trovaPerId(doc, id));
}

/**
 * Il testo di un elemento SALTANDO gli elementi i cui nomi locali sono nell'array
 * `saltati` (con tutto il loro contenuto). Funzione ricorsiva: per ogni nodo figlio,
 * se è testo lo aggiunge; se è un elemento da non saltare, aggiunge il SUO testo
 * calcolato allo stesso modo; commenti ed elementi saltati non danno niente.
 * Restituisce il testo così com'è, senza normalizzare gli spazi.
 *
 *   per <l>e <app><rdg>il pioppo</rdg><note>…</note></app> nudo</l> con ["note"]
 *     → "e il pioppo nudo"
 *   con [] dà lo stesso risultato di textContent
 */
export function testoSenza(el, saltati) {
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

// ---------------------------------------------------------------- G5

/**
 * Le fasi dichiarate nel <listWit>: per ogni <witness> TEI, in ordine, un oggetto
 * { id, sigla }. id = il suo xml:id; sigla = il testo del <witness> fino alla prima
 * virgola, senza spazi intorno (tutto il testo, se non c'è virgola).
 *
 *   fasi(esempio) → [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" },
 *                    { id: "txt-2", sigla: "Tb1" }, { id: "txt-3", sigla: "T1" }]
 */
export function fasi(doc) {
  return elementiTEI(doc, "witness").map(w => ({
    id: xmlId(w),
    sigla: w.textContent.split(",")[0].trim(),
  }));
}

/**
 * Le mani dichiarate nell'header: per ogni <handNote> TEI che sta dentro un
 * <handNotes> e ha un xml:id, un oggetto { id, medium } (medium = @medium, oppure
 * null se manca). Gli altri <handNote> (per esempio quelli in <handDesc>, senza
 * xml:id) non contano.
 *
 *   maniDichiarate(esempio) → [{ id: "pen1", medium: "inchiostro-nero" },
 *                              { id: "pen2", medium: "matita" }]
 *   per AuIn5 (nessun <handNotes>) → []
 */
export function maniDichiarate(doc) {
  const risultato = [];
  for (const nota of elementiTEI(doc, "handNote")) {
    if (nota.parentElement.localName === "handNotes" && xmlId(nota) !== null) {
      risultato.push({ id: xmlId(nota), medium: nota.getAttribute("medium") });
    }
  }
  return risultato;
}

/**
 * Gli interventi d'autore del testo: ogni <add> e <del> TEI dentro il <body>, in
 * ordine di documento, come oggetto { tipo, mano, verso }:
 *   tipo  = "add" oppure "del";
 *   mano  = l'id della mano puntata da @hand, senza "#" (il primo, se sono più
 *           d'uno), oppure null se @hand manca;
 *   verso = il @n del <l> che lo contiene (usa closest), oppure null se non sta
 *           in un verso (per esempio nel titolo).
 *
 *   interventi(esempio)[0] → { tipo: "del", mano: "pen2", verso: null }   (il titolo)
 *   interventi(esempio)[2] → { tipo: "del", mano: "pen1", verso: "2" }
 */
export function interventi(doc) {
  const body = elementiTEI(doc, "body")[0];
  const risultato = [];
  for (const el of body.getElementsByTagNameNS(TEI_NS, "*")) {
    if (el.localName === "add" || el.localName === "del") {
      const mani = puntatori(el.getAttribute("hand"));
      const verso = el.closest("l");
      risultato.push({
        tipo: el.localName,
        mano: mani.length > 0 ? mani[0] : null,
        verso: verso === null ? null : verso.getAttribute("n"),
      });
    }
  }
  return risultato;
}

/**
 * Conta gli interventi per mano, a partire dall'array prodotto da interventi():
 * un oggetto con una chiave per ogni mano e, per ciascuna, { add, del }.
 * Gli interventi senza mano (mano null) vanno sotto la chiave "senza mano".
 *
 *   perMano(interventi(esempio))
 *     → { pen2: { add: 3, del: 3 }, pen1: { add: 3, del: 2 } }
 *   perMano([]) → {}
 */
export function perMano(lista) {
  const conti = {};
  for (const intervento of lista) {
    const chiave = intervento.mano ?? "senza mano";
    if (conti[chiave] === undefined) {
      conti[chiave] = { add: 0, del: 0 };
    }
    conti[chiave][intervento.tipo] += 1;
  }
  return conti;
}

/**
 * Mini-progetto: la scheda di un file TEI, con gli stessi campi del CATALOGO
 * (dati/catalogo.js) che usi dalla settimana 2:
 *   id           xml:id della radice <TEI>
 *   titolo       il <title> di <titleStmt>, spazi normalizzati
 *   data         il primo <origDate>, spazi normalizzati (null se non c'è)
 *   collocazione l'<idno> figlio DIRETTO di <msIdentifier>, spazi normalizzati
 *   versi        quanti <l> TEI
 *   luoghi       quanti <app> TEI
 *   fasi         fasi(doc)
 *   interventi   { add, del }: quanti interventi di ciascun tipo (usa interventi)
 *   mani         { pen1: 7, … }: quanti elementi del documento hanno @hand,
 *                per mano puntata (il primo puntatore); {} se nessuno
 *
 *   schedaTEI(esempio).titolo        → "Novembre"
 *   schedaTEI(esempio).interventi    → { add: 6, del: 5 }
 */
export function schedaTEI(doc) {
  const radice = doc.documentElement;
  const titolo = doc.querySelector("titleStmt > title");
  const data = elementiTEI(doc, "origDate")[0];
  const idno = doc.querySelector("msIdentifier > idno");
  const lista = interventi(doc);
  const mani = {};
  for (const el of doc.getElementsByTagName("*")) {
    const mano = puntatori(el.getAttribute("hand"))[0];
    if (mano !== undefined) {
      mani[mano] = (mani[mano] ?? 0) + 1;
    }
  }
  return {
    id: xmlId(radice),
    titolo: titolo === null ? null : normalizzaSpazi(titolo.textContent),
    data: data === undefined ? null : normalizzaSpazi(data.textContent),
    collocazione: idno === null ? null : normalizzaSpazi(idno.textContent),
    versi: elementiTEI(doc, "l").length,
    luoghi: elementiTEI(doc, "app").length,
    fasi: fasi(doc),
    interventi: {
      add: lista.filter(i => i.tipo === "add").length,
      del: lista.filter(i => i.tipo === "del").length,
    },
    mani,
  };
}
