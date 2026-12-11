// ESERCIZI · scrivi il tuo codice al posto di  throw new Error("tocca a te").
// Settimana 7 · Disegnare con SVG
//
// Si disegna senza librerie: ogni elemento SVG è creato con document.createElementNS,
// ogni posizione è calcolata da una scala scritta da te. Le funzioni restituiscono
// elementi <svg> che la pagina grafici.html mette sullo schermo; i test ne controllano
// la struttura e gli attributi (non l'aspetto).
//
// I dati arrivano dal catalogo (dati/catalogo.js) e dai file TEI. Le funzioni
// sulle fasi della settimana 6 sono già pronte in aiuti.js.
//
// Le funzioni di un giorno possono usare quelle dei giorni precedenti.

import { fasi, testoVerso, versi } from "./aiuti.js";

/** Il namespace di SVG: ogni elemento SVG va creato in questo namespace. */
export const SVG_NS = "http://www.w3.org/2000/svg";

// ---------------------------------------------------------------- G1

/**
 * Un elemento <svg> vuoto, pronto per disegnarci dentro, creato nel namespace SVG.
 * Ha tre attributi: viewBox "0 0 larghezza altezza", width e height.
 *
 * creaSvg(300, 60)  →  <svg viewBox="0 0 300 60" width="300" height="60"></svg>
 */
export function creaSvg(larghezza, altezza) {
  throw new Error("tocca a te");
}

/**
 * Un elemento SVG qualsiasi, nel namespace SVG, con gli attributi dell'oggetto
 * `attributi` (ogni chiave diventa un attributo) e, se `testo` è indicato, quel testo
 * come contenuto (textContent).
 *
 * creaElemento("rect", { x: 10, y: 5, width: 40, height: 20 })
 *   →  <rect x="10" y="5" width="40" height="20"/>
 * creaElemento("text", { x: 30, y: 20 }, "Tb0")
 *   →  <text x="30" y="20">Tb0</text>
 * creaElemento("g")  →  <g/>
 */
export function creaElemento(nome, attributi = {}, testo) {
  throw new Error("tocca a te");
}

/**
 * La catena delle fasi: una casella per ogni sigla, da sinistra a destra, unite da
 * una linea. Restituisce un <svg> largo sigle.length * 90 e alto 50 (usa creaSvg).
 * Per la sigla in posizione i (da 0):
 *   - un <g class="fase"> che contiene
 *       un <rect> con x = 10 + i * 90, y = 10, width = 70, height = 30, rx = 4,
 *         fill = "none", stroke = "currentColor";
 *       un <text> con x = 45 + i * 90, y = 30, text-anchor = "middle",
 *         fill = "currentColor", e la sigla come testo;
 *   - dalla seconda casella in poi, prima del <g>, una <line> che unisce la casella
 *     precedente a questa: x1 = i * 90 - 10, x2 = 10 + i * 90, y1 = y2 = 25,
 *     stroke = "currentColor".
 *
 * catenaFasi(["Tb0", "Tb1", "T1"])  →  <svg> con 3 <g class="fase"> e 2 <line>
 */
export function catenaFasi(sigle) {
  throw new Error("tocca a te");
}

// ---------------------------------------------------------------- G2

/**
 * Una scala lineare: restituisce una FUNZIONE che trasforma un valore del dominio
 * [d0, d1] (i dati) nel punto corrispondente dell'intervallo [r0, r1] (i pixel),
 * in proporzione. Se d0 e d1 sono uguali, la funzione restituisce sempre r0.
 *
 * const y = scalaLineare([0, 10], [200, 0]);
 * y(0) → 200    y(10) → 0    y(5) → 100    y(2.5) → 150
 */
export function scalaLineare([d0, d1], [r0, r1]) {
  throw new Error("tocca a te");
}

/**
 * Una scala a bande: divide l'intervallo [r0, r1] in tante bande uguali quante sono le
 * chiavi, una per chiave, nell'ordine dato. In ogni banda la barra occupa la parte
 * (1 - spazio) della banda ed è centrata. Restituisce un oggetto con:
 *   - larghezza: la larghezza di ogni barra, cioè passo * (1 - spazio),
 *     dove passo = (r1 - r0) / numero delle chiavi;
 *   - posizione(chiave): l'x del bordo sinistro della barra di quella chiave,
 *     r0 + indice * passo + (passo - larghezza) / 2; null se la chiave non c'è.
 *
 * const x = scalaBande(["AuIn1", "AuIn2", "AuIn3", "AuIn4"], [0, 400]);
 * x.larghezza → 80    x.posizione("AuIn1") → 10    x.posizione("AuIn4") → 310
 */
export function scalaBande(chiavi, [r0, r1], spazio = 0.2) {
  throw new Error("tocca a te");
}

/**
 * I valori delle tacche di un asse che parte da 0: multipli di un passo intero, da 0
 * fino al primo multiplo che raggiunge o supera `massimo`. Il passo è
 * Math.ceil(massimo / quante), ma almeno 1.
 *
 * tacche(10)    → [0, 2, 4, 6, 8, 10]       (passo 2)
 * tacche(7)     → [0, 2, 4, 6, 8]           (passo 2: l'ultima tacca supera 7)
 * tacche(33, 3) → [0, 11, 22, 33]
 * tacche(3)     → [0, 1, 2, 3]              (passo almeno 1)
 * tacche(0)     → [0]
 */
export function tacche(massimo, quante = 5) {
  throw new Error("tocca a te");
}

/**
 * Un asse verticale, in un <g class="asse">:
 *   - una <line> verticale a x, da y = scala(primo valore) a y = scala(ultimo valore),
 *     con stroke = "currentColor";
 *   - per ogni valore, una tacca: <line> da x - 4 a x, all'altezza y = scala(valore),
 *     con stroke = "currentColor";
 *   - per ogni valore, un <text> con x = x - 6, y = scala(valore), text-anchor = "end",
 *     dominant-baseline = "middle", fill = "currentColor", e il valore come testo.
 *
 * asseY(scalaLineare([0, 10], [200, 0]), [0, 5, 10], 40)
 *   → <g class="asse"> con 4 <line> e 3 <text> ("0", "5", "10")
 */
export function asseY(scala, valori, x) {
  throw new Error("tocca a te");
}

// ---------------------------------------------------------------- G3

/** I margini dei grafici a barre: lo spazio intorno all'area delle barre, per assi ed etichette. */
export const MARGINI = { alto: 20, destra: 10, basso: 30, sinistra: 40 };

/**
 * I dati per il grafico «interventi per file»: per ogni voce del catalogo che NON è
 * didattica (didattico: false), nell'ordine del catalogo, un oggetto
 * { etichetta: id della voce, valore: aggiunte + cassature (interventi.add + interventi.del) }.
 * Un numero che manca vale 0.
 *
 * datiInterventi(CATALOGO)
 *   → [{ etichetta: "AuIn1", valore: 7 }, { etichetta: "AuIn2", valore: 9 }, ...]  (6 voci)
 */
export function datiInterventi(catalogo) {
  throw new Error("tocca a te");
}

/**
 * I dati per il grafico «interventi per mano» su tutto il corpus: somma, per ogni
 * mano, i numeri di voce.mani di tutte le voci NON didattiche. Restituisce un array
 * ordinato per nome della mano, con un oggetto per mano:
 * { etichetta: "pen1", valore: totale, classe: "mano-pen1" }.
 * (La classe servirà a colorare le barre con il CSS.)
 *
 * datiMani([{ mani: { pen1: 7, pen2: 2 } }, { mani: { pen2: 3, pen1: 6 } }])
 *   → [{ etichetta: "pen1", valore: 13, classe: "mano-pen1" },
 *      { etichetta: "pen2", valore: 5, classe: "mano-pen2" }]
 */
export function datiMani(catalogo) {
  throw new Error("tocca a te");
}

/**
 * La descrizione a parole di un grafico a barre, per chi non vede il disegno (andrà
 * nell'attributo aria-label): il titolo, un punto, poi le coppie «etichetta: valore»
 * separate da "; ", e un punto finale. Senza dati: il titolo, un punto e "Nessun dato."
 *
 * descriviBarre([{ etichetta: "pen1", valore: 31 }, { etichetta: "pen2", valore: 12 }], "Interventi per mano")
 *   → "Interventi per mano. pen1: 31; pen2: 12."
 * descriviBarre([], "Vuoto")  → "Vuoto. Nessun dato."
 */
export function descriviBarre(dati, titolo) {
  throw new Error("tocca a te");
}

/**
 * Un grafico a barre verticali. `dati` è un array di { etichetta, valore, classe? }.
 * Restituisce un <svg> (usa creaSvg) con:
 *   - attributi class = "grafico barre", role = "img",
 *     aria-label = descriviBarre(dati, titolo);
 *   - come primo figlio un <title> con il titolo;
 *   - le scale: y = scalaLineare([0, ultima tacca], [altezza - MARGINI.basso, MARGINI.alto]),
 *     dove le tacche sono tacche(valore massimo) (0 se non ci sono dati);
 *     x = scalaBande(etichette, [MARGINI.sinistra, larghezza - MARGINI.destra]);
 *   - l'asse: asseY(y, quelle tacche, MARGINI.sinistra);
 *   - per ogni dato:
 *       un <rect> con class "barra" (più la classe del dato, se c'è: "barra mano-pen1"),
 *         x = x.posizione(etichetta), y = y(valore), width = x.larghezza,
 *         height = y(0) - y(valore), e dentro un <title> "etichetta: valore";
 *       un <text class="valore"> con il valore, x = centro della barra, y = y(valore) - 4,
 *         text-anchor = "middle";
 *       un <text class="etichetta"> con l'etichetta, x = centro della barra,
 *         y = altezza - MARGINI.basso + 16, text-anchor = "middle".
 *     Il centro della barra è x.posizione(etichetta) + x.larghezza / 2.
 *
 * graficoBarre(datiInterventi(CATALOGO), { titolo: "Interventi per file" })
 *   → <svg viewBox="0 0 480 240" ...> con 6 barre
 */
export function graficoBarre(dati, { larghezza = 480, altezza = 240, titolo = "Grafico a barre" } = {}) {
  throw new Error("tocca a te");
}

// ---------------------------------------------------------------- G4

/** Le misure della mappa dei versi: una cella, e i margini per i numeri dei versi e le sigle. */
export const CELLA = { larghezza: 48, altezza: 16, spazio: 2 };
export const MARGINI_MAPPA = { sinistra: 36, alto: 22, destra: 10, basso: 10 };

/**
 * L'ordine delle colonne della mappa: le fasi genetiche nell'ordine ricevuto, poi il
 * testo critico (la fase con id "txt-c") per ultimo, se c'è. Non modifica l'array
 * ricevuto.
 *
 * colonneMappa([{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" }, { id: "txt-2", sigla: "T1" }])
 *   → [{ id: "txt-1", sigla: "Tb0" }, { id: "txt-2", sigla: "T1" }, { id: "txt-c", sigla: "Tc" }]
 */
export function colonneMappa(fasi) {
  throw new Error("tocca a te");
}

/**
 * La tabella versi × fasi di un documento TEI. Restituisce
 *   { fasi: colonneMappa(fasi del documento),
 *     righe: [{ n, testi, stati }, ...] }   (una riga per verso, nell'ordine del file)
 * dove, per ogni verso (usa versi(doc) e fasi(doc) di aiuti.js):
 *   - n è il suo @n (stringa);
 *   - testi[j] è testoVerso(l, id della colonna j);
 *   - stati[j] dice che cosa fa la fase j a quel verso: "base" per la prima colonna;
 *     per le altre "cambia" se confronta(l, id della colonna j) è diverso da
 *     confronta(l, id della colonna j - 1), altrimenti "uguale".
 * `confronta` è una funzione (l, idFase) → valore; se non la passi è testoVerso.
 * Sugli specimen, dove il testo è oscurato, passa firmaVerso di aiuti.js.
 *
 * matriceVersi(esempio).righe[1]
 *   → { n: "2", testi: ["e l'albero nudo tace nella sera;", "e il pioppo …", …],
 *       stati: ["base", "cambia", "uguale", "uguale"] }
 */
export function matriceVersi(doc, confronta = testoVerso) {
  throw new Error("tocca a te");
}

/**
 * Quante volte ogni fase cambia un verso: per ogni colonna della matrice TRANNE la
 * prima, { etichetta: sigla, valore: numero di righe con stato "cambia" in quella
 * colonna }. Il risultato va bene per graficoBarre.
 *
 * contaCambiamenti(matriceVersi(esempio))
 *   → [{ etichetta: "Tb1", valore: 3 }, { etichetta: "T1", valore: 2 }, { etichetta: "Tc", valore: 1 }]
 */
export function contaCambiamenti(matrice) {
  throw new Error("tocca a te");
}

/**
 * La mappa dei versi: una cella per ogni verso (riga) e ogni fase (colonna).
 * Restituisce un <svg> (creaSvg) largo MARGINI_MAPPA.sinistra + colonne * CELLA.larghezza
 * + MARGINI_MAPPA.destra e alto MARGINI_MAPPA.alto + righe * CELLA.altezza
 * + MARGINI_MAPPA.basso, con:
 *   - class = "grafico mappa", role = "img", aria-label =
 *     "Mappa dei versi: R versi, F fasi, C celle in cui la fase cambia il verso."
 *     (R, F, C sono i numeri);
 *   - come primo figlio un <title> "Mappa dei versi";
 *   - per ogni colonna j un <text class="sigla"> con la sigla,
 *     x = MARGINI_MAPPA.sinistra + j * CELLA.larghezza + CELLA.larghezza / 2,
 *     y = MARGINI_MAPPA.alto - 8, text-anchor = "middle";
 *   - per ogni riga i un <text class="numero"> con il numero del verso (n),
 *     x = MARGINI_MAPPA.sinistra - 6, y = MARGINI_MAPPA.alto + i * CELLA.altezza + CELLA.altezza / 2,
 *     text-anchor = "end", dominant-baseline = "middle";
 *   - per ogni riga i e colonna j un <rect> con class "cella " + stato (per esempio
 *     "cella cambia"), x = MARGINI_MAPPA.sinistra + j * CELLA.larghezza,
 *     y = MARGINI_MAPPA.alto + i * CELLA.altezza, width = CELLA.larghezza - CELLA.spazio,
 *     height = CELLA.altezza - CELLA.spazio, e dentro un <title>
 *     "v. n · sigla · stato: testo" (per esempio "v. 2 · Tb1 · cambia: e il pioppo nudo tace nella sera;").
 */
export function mappaVersi(matrice) {
  throw new Error("tocca a te");
}

// ---------------------------------------------------------------- G5

/** I nomi dei mesi, in minuscolo: l'indice + 1 è il numero del mese. */
export const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
  "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/** Un giorno in millisecondi: serve per far finire un periodo alla fine del suo ultimo giorno. */
export const UN_GIORNO = 24 * 60 * 60 * 1000;

// Due aiuti già pronti (non sono esercizi):
// iso(1931, 1, 28) → "1931-01-28"
function iso(anno, mese, giorno) {
  return `${anno}-${String(mese).padStart(2, "0")}-${String(giorno).padStart(2, "0")}`;
}
// giorniDelMese(1932, 2) → 29 (il 1932 è bisestile); giorniDelMese(1931, 4) → 30
function giorniDelMese(anno, mese) {
  if (mese === 2) return (anno % 4 === 0 && anno % 100 !== 0) || anno % 400 === 0 ? 29 : 28;
  return [4, 6, 9, 11].includes(mese) ? 30 : 31;
}

/**
 * Interpreta una data scritta in italiano, come quelle del catalogo, e restituisce il
 * periodo che copre: { inizio, fine, precisione }, con inizio e fine in forma ISO
 * ("AAAA-MM-GG", usa iso()). Prima si porta il testo in minuscolo e si sostituiscono
 * con uno spazio la virgola, il punto e i trattini "-" e "–"; poi si divide in parole.
 *   - Gli anni sono le parole di 4 cifre. Nessun anno: null.
 *   - Due o più anni: "intervallo", dal 1° gennaio del più piccolo al 31 dicembre del più grande.
 *   - Un anno e un mese (una parola di MESI): se la parola prima del mese è un numero
 *     da 1 a 31, è il giorno: "giorno" (inizio = fine); altrimenti "mese", dal primo
 *     all'ultimo giorno del mese (usa giorniDelMese()).
 *   - Solo un anno: "anno", dal 1° gennaio al 31 dicembre.
 *
 * interpretaData("28 gennaio 1931")
 *   → { inizio: "1931-01-28", fine: "1931-01-28", precisione: "giorno" }
 * interpretaData("fra il 1930 e il 1932")
 *   → { inizio: "1930-01-01", fine: "1932-12-31", precisione: "intervallo" }
 * interpretaData("1931")          → { inizio: "1931-01-01", fine: "1931-12-31", precisione: "anno" }
 * interpretaData("febbraio 1932") → { inizio: "1932-02-01", fine: "1932-02-29", precisione: "mese" }
 * interpretaData("s.d.")          → null
 */
export function interpretaData(testo) {
  throw new Error("tocca a te");
}

/** I margini della linea del tempo: a sinistra c'è posto per le etichette. */
export const MARGINI_TEMPO = { alto: 10, destra: 12, basso: 26, sinistra: 70 };
/** L'altezza di una riga della linea del tempo. */
export const RIGA = 22;

/**
 * Una linea del tempo. `voci` è un array di { etichetta, data } (data come nel catalogo).
 * Le voci la cui data non si interpreta (interpretaData → null) si saltano; le altre si
 * ordinano per inizio (le stringhe ISO si confrontano con localeCompare), una per riga.
 * Restituisce un <svg> (creaSvg) largo `larghezza` e alto
 * MARGINI_TEMPO.alto + righe * RIGA + MARGINI_TEMPO.basso, con:
 *   - class = "grafico tempo", role = "img", aria-label =
 *     "Linea del tempo: N voci, dal PRIMO_ANNO al ULTIMO_ANNO." e un primo figlio <title> "Linea del tempo";
 *   - la scala del tempo: x = scalaLineare([Date.parse("PRIMO_ANNO-01-01"),
 *     Date.parse("(ULTIMO_ANNO + 1)-01-01")], [MARGINI_TEMPO.sinistra, larghezza - MARGINI_TEMPO.destra]),
 *     dove PRIMO_ANNO è l'anno dell'inizio più antico e ULTIMO_ANNO l'anno della fine più recente;
 *   - per ogni anno da PRIMO_ANNO a ULTIMO_ANNO + 1, una <line class="anno"> verticale a
 *     x(1° gennaio di quell'anno), da y = MARGINI_TEMPO.alto a y = altezza - MARGINI_TEMPO.basso;
 *   - per ogni anno da PRIMO_ANNO a ULTIMO_ANNO, un <text class="anno"> con l'anno, a metà
 *     fra il suo 1° gennaio e quello dopo, y = altezza - MARGINI_TEMPO.basso + 16, text-anchor = "middle";
 *   - per la voce nella riga i, con centro verticale cy = MARGINI_TEMPO.alto + i * RIGA + RIGA / 2:
 *       un <text class="etichetta"> con l'etichetta, x = MARGINI_TEMPO.sinistra - 8, y = cy,
 *         text-anchor = "end", dominant-baseline = "middle";
 *       se la precisione è "giorno": un <circle class="evento giorno"> con cx = x(Date.parse(inizio)),
 *         cy, r = 5;
 *       altrimenti: un <rect class="evento PRECISIONE"> (per esempio "evento intervallo") con
 *         x = x(Date.parse(inizio)), y = cy - 5, height = 10, rx = 3,
 *         width = x(Date.parse(fine) + UN_GIORNO) - x(Date.parse(inizio));
 *       dentro il cerchio o il rettangolo, un <title> "etichetta: data".
 * Se nessuna voce ha una data valida, restituisce un <svg> con il solo <title>.
 */
export function lineaDelTempo(voci, { larghezza = 560 } = {}) {
  throw new Error("tocca a te");
}

/**
 * Il testo di un file .svg autonomo, pronto da salvare: la dichiarazione XML
 * '<?xml version="1.0" encoding="UTF-8"?>', un a capo, poi l'SVG serializzato con
 * XMLSerializer. Se `css` non è vuoto, l'SVG salvato contiene, come primo figlio, un
 * elemento <style> con quel CSS (così i colori delle classi viaggiano con il file).
 * Lavora su una COPIA (cloneNode(true)): l'SVG ricevuto non cambia.
 *
 * svgComeTesto(creaSvg(10, 10))
 *   → '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" width="10" height="10"/>'
 */
export function svgComeTesto(svg, css = "") {
  throw new Error("tocca a te");
}
