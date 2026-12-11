// tei.js — leggere un file TEI dell'edizione: il lavoro delle settimane 4 e 5, in un modulo solo.
//
// Che cosa c'è qui:
//   erroreDiParsing(doc)    la spiegazione dell'errore del parser, oppure null
//   analizzaXML(testo)      dal testo al Document, con un errore chiaro se l'XML non è ben formato
//   tutti(radice, nome)     tutti gli elementi TEI con quel nome (un array vero)
//   primo(radice, nome)     il primo elemento TEI con quel nome, oppure null
//   spazi(testo)            spazi normalizzati: a capo e rientri diventano uno spazio solo
//   metadati(doc)           { id, titolo, incipit, explicit, data, collocazione }
//   fasi(doc)               le fasi di <listWit>: [{ id, sigla, descrizione }]
//   mani(doc)               le mani di <handNotes>: [{ id, medium }]
//   interventiPerMano(doc)  quanti interventi con @hand per ogni mano: { pen1: 7, pen2: 2 }
//   contaNelTesto(doc, nome) quanti elementi con quel nome stanno nel <text>
//
// Tutte le funzioni accettano anche i file veri dell'edizione (testo integrale): non
// dipendono dal testo oscurato degli specimen, né dal numero di <div>.

export const TEI_NS = "http://www.tei-c.org/ns/1.0";

/**
 * Se il parser ha trovato un errore, la sua spiegazione (una riga); altrimenti null.
 * DOMParser non lancia errori: mette nel documento un elemento <parsererror>.
 * Ogni browser scrive la spiegazione a modo suo; qui si tiene la parte utile.
 */
export function erroreDiParsing(doc) {
  const errore = doc.getElementsByTagName("parsererror")[0];
  if (!errore) return null;
  let testo = spazi(errore.textContent);
  const dove = testo.search(/error on line|XML Parsing Error|\d+:\d+:/i);
  if (dove > 0) testo = testo.slice(dove);
  testo = testo.replace(/Below is a rendering.*$/i, "").trim();
  return testo.length > 200 ? testo.slice(0, 200) + "…" : testo;
}

/** Dal testo al Document. Lancia un Error se l'XML non è ben formato. */
export function analizzaXML(testo) {
  const doc = new DOMParser().parseFromString(testo, "application/xml");
  const spiegazione = erroreDiParsing(doc);
  if (spiegazione !== null) throw new Error(`XML non ben formato: ${spiegazione}`);
  return doc;
}

/** Tutti gli elementi TEI con quel nome locale, dentro `radice` (un array vero). */
export function tutti(radice, nome) {
  return Array.from(radice.getElementsByTagNameNS(TEI_NS, nome));
}

/** Il primo elemento TEI con quel nome locale, oppure null. */
export function primo(radice, nome) {
  return radice ? radice.getElementsByTagNameNS(TEI_NS, nome)[0] ?? null : null;
}

/** Normalizza gli spazi: ogni sequenza di spazi, tabulazioni e a capo diventa uno spazio. */
export function spazi(testo) {
  return testo.replace(/\s+/g, " ").trim();
}

/** Il testo di un elemento come lo leggerebbe un lettore: senza <del> e senza <note>. */
export function testoLeggibile(el) {
  if (!el) return "";
  let uscita = "";
  for (const nodo of el.childNodes) {
    if (nodo.nodeType === 3) uscita += nodo.data;
    else if (nodo.nodeType === 1 && nodo.localName !== "del" && nodo.localName !== "note") {
      uscita += testoLeggibile(nodo);
    }
  }
  return spazi(uscita);
}

/** I metadati principali, dall'header. Le voci che mancano valgono "". */
export function metadati(doc) {
  const radice = doc.documentElement;
  const titolo = testoLeggibile(primo(primo(doc, "titleStmt"), "title"));
  // un autografo può contenere più componimenti (più <msItem>): si sceglie quello del titolo
  const items = tutti(doc, "msItem");
  const msItem = items.find(i => [testoLeggibile(primo(i, "title")), testoLeggibile(primo(i, "incipit"))]
    .includes(titolo)) ?? items[0] ?? null;
  const msIdentifier = primo(doc, "msIdentifier");
  return {
    id: radice.getAttribute("xml:id") ?? "",
    titolo,
    incipit: testoLeggibile(primo(msItem, "incipit")),
    explicit: testoLeggibile(primo(msItem, "explicit")),
    data: testoLeggibile(primo(doc, "origDate")),
    collocazione: testoLeggibile(primo(msIdentifier, "idno")),
  };
}

/**
 * Le fasi dichiarate in <listWit>, nell'ordine del file.
 * La sigla è il testo del <witness> fino alla prima virgola: «T1, revisione a matita» → «T1».
 */
export function fasi(doc) {
  const listWit = primo(doc, "listWit");
  if (!listWit) return [];
  return tutti(listWit, "witness")
    .filter(w => w.hasAttribute("xml:id"))
    .map(w => {
      const testo = spazi(w.textContent);
      const virgola = testo.indexOf(",");
      const sigla = virgola >= 0 ? testo.slice(0, virgola).trim() : testo;
      const descrizione = virgola >= 0 ? testo.slice(virgola + 1).trim().replace(/[.;]$/, "") : "";
      return { id: w.getAttribute("xml:id"), sigla: sigla || w.getAttribute("xml:id"), descrizione };
    });
}

/** Le mani dichiarate in <profileDesc><handNotes>: [{ id, medium }]. */
export function mani(doc) {
  const handNotes = primo(primo(doc, "profileDesc"), "handNotes");
  if (!handNotes) return [];
  return tutti(handNotes, "handNote")
    .filter(h => h.hasAttribute("xml:id"))
    .map(h => ({ id: h.getAttribute("xml:id"), medium: h.getAttribute("medium") ?? "" }));
}

/** Quanti interventi (<add>, <del>, <retrace>… ogni elemento con @hand) nel <text>, per mano. */
export function interventiPerMano(doc) {
  const conteggi = {};
  const testo = primo(doc, "text");
  if (!testo) return conteggi;
  for (const el of testo.getElementsByTagName("*")) {
    const mano = (el.getAttribute("hand") ?? "").replace(/^#/, "").trim();
    if (mano) conteggi[mano] = (conteggi[mano] ?? 0) + 1;
  }
  return conteggi;
}

/** Quanti elementi con quel nome stanno nel <text> (non nell'header). */
export function contaNelTesto(doc, nome) {
  const testo = primo(doc, "text");
  return testo ? tutti(testo, nome).length : 0;
}
