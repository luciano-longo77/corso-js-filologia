// aiuti.js · Settimana 7 · funzioni già pronte, dalle settimane 4 e 6.
//
// Il giorno 4 disegni la mappa dei versi (versi × fasi): per farlo servono le fasi di
// un file TEI e il testo di ogni verso in ogni fase. Sono il lavoro della settimana 6:
// qui li trovi già scritti, in una versione compatta, così questa settimana puoi
// pensare soltanto al disegno. Non devi modificare questo file; leggerlo è un buon
// ripasso.
//
// Tutte le funzioni ricevono elementi o documenti TEI già letti con DOMParser.

export const TEI_NS = "http://www.tei-c.org/ns/1.0";
const XML_NS = "http://www.w3.org/XML/1998/namespace";

/** Uno spazio solo al posto di ogni sequenza di spazi, a capo, tabulazioni; niente spazi ai bordi. */
export function normalizzaSpazi(testo) {
  return testo.replace(/\s+/g, " ").trim();
}

/**
 * Le fasi dichiarate in <listWit>, nell'ordine del file: [{ id, sigla }].
 * La sigla è la prima parola del <witness>, prima della virgola:
 * <witness xml:id="txt-1">Tb0, prima stesura</witness>  →  { id: "txt-1", sigla: "Tb0" }
 */
export function fasi(doc) {
  const risultato = [];
  for (const w of doc.getElementsByTagNameNS(TEI_NS, "witness")) {
    const id = w.getAttributeNS(XML_NS, "id");
    const sigla = normalizzaSpazi(w.textContent).split(",")[0].trim();
    risultato.push({ id, sigla });
  }
  return risultato;
}

/** Gli id nominati da un @wit: "#txt-1 #txt-2" → ["txt-1", "txt-2"]. */
export function idDiWit(wit) {
  return (wit ?? "").split(" ").filter(p => p !== "").map(p => p.replace("#", ""));
}

/**
 * Il <rdg> di un <app> che nomina la fase indicata nel suo @wit, oppure null se
 * nessun <rdg> la nomina (succede: una fase può non avere ancora quel luogo).
 */
export function rdgDellaFase(app, idFase) {
  for (const figlio of app.children) {
    if (figlio.localName === "rdg" && idDiWit(figlio.getAttribute("wit")).includes(idFase)) return figlio;
  }
  return null;
}

/**
 * Il testo di lettura di un nodo per una fase: dentro ogni <app> sceglie il <rdg>
 * della fase; salta <del>, <note>, <sic>; tiene <add> e <corr>; mette <supplied>
 * fra quadre; uno <space> diventa "[…]". Senza normalizzare gli spazi.
 */
function testoDiLettura(nodo, idFase) {
  if (nodo.nodeType === Node.TEXT_NODE) return nodo.data;
  if (nodo.nodeType !== Node.ELEMENT_NODE) return "";
  const nome = nodo.localName;
  if (nome === "del" || nome === "note" || nome === "sic") return "";
  if (nome === "space") return "[…]";
  if (nome === "app") {
    const rdg = rdgDellaFase(nodo, idFase);
    return rdg ? testoDiLettura(rdg, idFase) : "";
  }
  let testo = "";
  for (const figlio of nodo.childNodes) testo += testoDiLettura(figlio, idFase);
  return nome === "supplied" ? `[${testo}]` : testo;
}

/**
 * Vero se il verso esiste nella fase indicata. Di solito sì; ma in qualche file
 * (AuIn2_2) un <app> contiene versi interi, <rdg wit="#txt-1"><l n="1">…</l></rdg>:
 * quel verso esiste solo nelle fasi nominate dal suo <rdg>.
 */
export function versoPresente(l, idFase) {
  const rdg = l.closest("rdg");
  return rdg === null || idDiWit(rdg.getAttribute("wit")).includes(idFase);
}

/**
 * Il testo di lettura di un verso <l> nella fase indicata, con gli spazi normalizzati;
 * "" se il verso non esiste in quella fase.
 */
export function testoVerso(l, idFase) {
  if (!versoPresente(l, idFase)) return "";
  return normalizzaSpazi(testoDiLettura(l, idFase));
}

/**
 * La «firma» di un verso in una fase: per ogni <app> del verso, la posizione del
 * <rdg> scelto fra i <rdg> di quell'<app> (0, 1, 2…; "-" se nessun <rdg> nomina la
 * fase), unite da punti. Non guarda il testo, solo la struttura: per questo funziona
 * anche sugli specimen pubblici, dove il testo è oscurato con ▒▒▒.
 * Un verso senza <app> ha la firma "" in tutte le fasi; un verso che nella fase non
 * esiste (vedi versoPresente) ha la firma "assente".
 *
 * Nel v. 2 di esempio.xml: txt-c → "0", txt-1 → "1", txt-2 → "2", txt-3 → "3".
 */
export function firmaVerso(l, idFase) {
  if (!versoPresente(l, idFase)) return "assente";
  const parti = [];
  for (const app of l.getElementsByTagNameNS(TEI_NS, "app")) {
    const letture = Array.from(app.children).filter(e => e.localName === "rdg");
    const scelto = rdgDellaFase(app, idFase);
    parti.push(scelto ? String(letture.indexOf(scelto)) : "-");
  }
  return parti.join(".");
}

/** I versi <l> del corpo del testo, nell'ordine del file. */
export function versi(doc) {
  const body = doc.getElementsByTagNameNS(TEI_NS, "body")[0];
  return body ? Array.from(body.getElementsByTagNameNS(TEI_NS, "l")) : [];
}

/** I versi di una fase: [{ n, testo }], con n preso da @n (stringa). */
export function versiDellaFase(doc, idFase) {
  return versi(doc).map(l => ({ n: l.getAttribute("n"), testo: testoVerso(l, idFase) }));
}

/** Legge una stringa XML e restituisce il documento; lancia un errore se non è ben formato. */
export function leggiTEI(testo) {
  const doc = new DOMParser().parseFromString(testo, "application/xml");
  if (doc.getElementsByTagName("parsererror").length > 0) throw new Error("XML non ben formato");
  return doc;
}

/** Carica un file TEI con fetch (settimana 5) e lo restituisce come documento. */
export async function caricaTEI(url) {
  const risposta = await fetch(url);
  if (!risposta.ok) throw new Error(`non riesco a caricare ${url}: ${risposta.status}`);
  return leggiTEI(await risposta.text());
}
