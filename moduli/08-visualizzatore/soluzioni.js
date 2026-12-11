// Settimana 8 · Il visualizzatore
//
// Le funzioni di questo file sono i pezzi del visualizzatore (visualizzatore.html):
// app.js le chiama una per una. Finché una funzione lancia «tocca a te», la parte di
// pagina che le corrisponde resta spenta e lo dice; quando la scrivi, si accende.
//
// Il lavoro delle settimane precedenti è già pronto nei moduli di supporto:
//   tei.js     leggere il TEI (metadati, fasi, mani, conteggi)
//   fasi.js    ricostruire il testo di una fase e le sue note
//   grafici.js disegnare con SVG
// Si importano qui sotto: negli esercizi restano uguali, e puoi usarli.

import { erroreDiParsing, metadati, fasi, contaNelTesto, interventiPerMano, TEI_NS } from "./tei.js";
import { variazioni } from "./fasi.js";
import { graficoBarre, mappaVersi } from "./grafici.js";

// ---------------------------------------------------------------- G1

/**
 * Lo stato iniziale del visualizzatore: un oggetto NUOVO a ogni chiamata, con
 *   id: null          (la sigla del file aperto, per esempio "AuIn2")
 *   fase: null        (l'id della fase, per esempio "txt-3")
 *   modo: "lettura"   (oppure "diplomatico")
 *   grafico: "mani"   (oppure "mappa", "corpus")
 *   errore: null      (il messaggio da mostrare se qualcosa va storto)
 * Esempio: statoIniziale().modo → "lettura"
 */
export function statoIniziale() {
  return { id: null, fase: null, modo: "lettura", grafico: "mani", errore: null };
}

/**
 * Restituisce un NUOVO stato: quello vecchio con le modifiche applicate.
 * Lo stato ricevuto non va modificato.
 * - Se `modifiche` contiene una chiave che lo stato non ha, lancia un Error con il
 *   messaggio "chiave sconosciuta: NOME" (così un errore di battitura non passa inosservato).
 * - Se cambia il file (`modifiche.id` diverso da `stato.id`) e `modifiche` non dice
 *   quale fase, la fase torna null: la fase di un file non vale per un altro.
 * Esempio: aggiorna({ id: "AuIn1", fase: "txt-2", ... }, { id: "AuIn2" }).fase → null
 */
export function aggiorna(stato, modifiche) {
  for (const chiave of Object.keys(modifiche)) {
    if (!(chiave in stato)) throw new Error(`chiave sconosciuta: ${chiave}`);
  }
  const nuovo = { ...stato, ...modifiche };
  if ("id" in modifiche && modifiche.id !== stato.id && !("fase" in modifiche)) nuovo.fase = null;
  return nuovo;
}

/**
 * Disegna il catalogo nella lista `lista` (un <ul>), cancellando quello che c'era.
 * Per ogni voce di `voci` (oggetti come quelli di CATALOGO) un <li> con:
 *   - li.dataset.id = voce.id
 *   - un <a> con href "#" + voce.id e testo voce.titolo
 *   - uno <span class="dettagli"> con voce.data; se la voce ha locale: true,
 *     il testo è invece "dal tuo computer"
 * La voce con id === idAttivo ha il <li> con la classe "attivo" e l'<a> con
 * l'attributo aria-current="page". Solo testo: niente innerHTML.
 */
export function disegnaCatalogo(lista, voci, idAttivo) {
  lista.replaceChildren();
  for (const voce of voci) {
    const li = document.createElement("li");
    li.dataset.id = voce.id;
    const a = document.createElement("a");
    a.href = "#" + voce.id;
    a.textContent = voce.titolo;
    const dettagli = document.createElement("span");
    dettagli.className = "dettagli";
    dettagli.textContent = voce.locale ? "dal tuo computer" : voce.data;
    if (voce.id === idAttivo) {
      li.classList.add("attivo");
      a.setAttribute("aria-current", "page");
    }
    li.append(a, dettagli);
    lista.append(li);
  }
}

/**
 * Disegna i pulsanti delle fasi nel `contenitore`, cancellando quello che c'era.
 * `fasi` è un array come quello di fasi(doc): [{ id, sigla, descrizione }].
 * Per ogni fase un <button> con type="button", testo = sigla, dataset.fase = id,
 * title = descrizione, e aria-pressed = "true" per la fase attiva, "false" per le altre.
 */
export function disegnaFasi(contenitore, fasi, faseAttiva) {
  contenitore.replaceChildren();
  for (const fase of fasi) {
    const pulsante = document.createElement("button");
    pulsante.type = "button";
    pulsante.textContent = fase.sigla;
    pulsante.dataset.fase = fase.id;
    pulsante.title = fase.descrizione;
    pulsante.setAttribute("aria-pressed", String(fase.id === faseAttiva));
    contenitore.append(pulsante);
  }
}

// ---------------------------------------------------------------- G2

/**
 * Legge l'hash dell'indirizzo e restituisce { id, fase }.
 *   "#AuIn2/txt-3" → { id: "AuIn2", fase: "txt-3" }
 *   "#AuIn2"       → { id: "AuIn2", fase: null }
 *   "" oppure "#"  → { id: null, fase: null }
 * Il # iniziale può mancare. I pezzi vuoti valgono null. I pezzi vanno decodificati
 * con decodeURIComponent ("%20" → spazio); se la decodifica fallisce (URIError),
 * si tiene il pezzo così com'è, senza lanciare errori.
 */
export function leggiHash(hash) {
  const pulito = hash.startsWith("#") ? hash.slice(1) : hash;
  const [id = "", fase = ""] = pulito.split("/");
  const decodifica = pezzo => {
    try {
      return decodeURIComponent(pezzo);
    } catch {
      return pezzo;
    }
  };
  return { id: decodifica(id) || null, fase: decodifica(fase) || null };
}

/**
 * L'inverso di leggiHash: dall'id del file e dalla fase all'hash.
 *   scriviHash("AuIn2", "txt-3") → "#AuIn2/txt-3"
 *   scriviHash("AuIn2", null)    → "#AuIn2"
 *   scriviHash(null, null)       → ""
 * Ogni pezzo passa per encodeURIComponent: scriviHash("locale-a b.xml", null) → "#locale-a%20b.xml"
 */
export function scriviHash(id, fase) {
  if (!id) return "";
  return "#" + encodeURIComponent(id) + (fase ? "/" + encodeURIComponent(fase) : "");
}

/**
 * Sceglie la fase da mostrare. `fasi` è [{ id, sigla, ... }], `richiesta` un id o null.
 * - se `richiesta` è l'id di una delle fasi, restituisce `richiesta`;
 * - altrimenti "txt-c" (il testo critico), se c'è fra le fasi;
 * - altrimenti l'id della prima fase;
 * - se non ci sono fasi, null.
 */
export function scegliFase(fasi, richiesta) {
  if (fasi.some(f => f.id === richiesta)) return richiesta;
  if (fasi.some(f => f.id === "txt-c")) return "txt-c";
  return fasi.length ? fasi[0].id : null;
}

// ---------------------------------------------------------------- G3

/**
 * La dimensione di un file in forma leggibile, con la virgola decimale:
 *   meno di 1000 byte   → "812 byte"
 *   meno di 1.000.000   → kilobyte con un decimale: 6140 → "6,1 kB"
 *   altrimenti          → megabyte con un decimale: 1234567 → "1,2 MB"
 */
export function dimensioneLeggibile(byte) {
  if (byte < 1000) return `${byte} byte`;
  if (byte < 1000000) return `${(byte / 1000).toFixed(1).replace(".", ",")} kB`;
  return `${(byte / 1000000).toFixed(1).replace(".", ",")} MB`;
}

/**
 * Legge un file scelto con <input type="file"> e restituisce (async) il Document.
 * `file` ha `name` e il metodo `text()` (che restituisce una Promise con il testo).
 * - Se l'XML non è ben formato: Error "NOMEFILE non è XML ben formato: SPIEGAZIONE",
 *   dove SPIEGAZIONE è quella che dà erroreDiParsing(doc) (da tei.js).
 * - Se la radice non è <TEI> nel namespace TEI: Error "NOMEFILE non è un file TEI".
 * Esempio: await leggiFileTEI(file) → il Document, con documentElement <TEI>
 */
export async function leggiFileTEI(file) {
  const testo = await file.text();
  const doc = new DOMParser().parseFromString(testo, "application/xml");
  const spiegazione = erroreDiParsing(doc);
  if (spiegazione !== null) {
    throw new Error(`${file.name} non è XML ben formato: ${spiegazione}`);
  }
  const radice = doc.documentElement;
  if (radice.localName !== "TEI" || radice.namespaceURI !== TEI_NS) {
    throw new Error(`${file.name} non è un file TEI`);
  }
  return doc;
}

/**
 * Dal documento aperto dal computer a una voce di catalogo, come quelle di CATALOGO:
 *   { id: "locale-" + nomeFile, file: nomeFile, titolo, data, fasi, versi, luoghi, locale: true }
 * titolo e data vengono da metadati(doc) (se il titolo è vuoto, si usa nomeFile);
 * fasi è [{ id, sigla }] (senza descrizione); versi è il numero di <l>, luoghi il
 * numero di <app> nel testo (contaNelTesto).
 */
export function voceDaDocumento(doc, nomeFile) {
  const m = metadati(doc);
  return {
    id: "locale-" + nomeFile,
    file: nomeFile,
    titolo: m.titolo || nomeFile,
    data: m.data,
    fasi: fasi(doc).map(({ id, sigla }) => ({ id, sigla })),
    versi: contaNelTesto(doc, "l"),
    luoghi: contaNelTesto(doc, "app"),
    locale: true,
  };
}

// ---------------------------------------------------------------- G4

/** La chiave sotto cui il visualizzatore salva le preferenze in localStorage. */
export const CHIAVE = "corso-js:visualizzatore";

/** Le preferenze predefinite e i valori ammessi per ciascuna. */
export const PREFERENZE_PREDEFINITE = { modo: "lettura", grafico: "mani" };
export const VALORI_AMMESSI = { modo: ["lettura", "diplomatico"], grafico: ["mani", "mappa", "corpus"] };

/**
 * Legge le preferenze salvate in `archivio` (localStorage, o un oggetto con getItem)
 * sotto CHIAVE, e restituisce un oggetto NUOVO con modo e grafico.
 * Parte da PREFERENZE_PREDEFINITE e prende dal salvato solo i valori ammessi
 * (VALORI_AMMESSI); ignora le chiavi sconosciute. Se non c'è niente, se il JSON è
 * rovinato o se getItem lancia un errore, restituisce una copia delle predefinite.
 * Esempio: salvato '{"modo":"diplomatico"}' → { modo: "diplomatico", grafico: "mani" }
 */
export function leggiPreferenze(archivio) {
  const preferenze = { ...PREFERENZE_PREDEFINITE };
  let salvate;
  try {
    salvate = JSON.parse(archivio.getItem(CHIAVE));
  } catch {
    return preferenze;
  }
  if (salvate === null || typeof salvate !== "object") return preferenze;
  for (const chiave of Object.keys(VALORI_AMMESSI)) {
    if (VALORI_AMMESSI[chiave].includes(salvate[chiave])) preferenze[chiave] = salvate[chiave];
  }
  return preferenze;
}

/**
 * Salva in `archivio` sotto CHIAVE, come JSON, SOLO modo e grafico di `preferenze`
 * (che può essere lo stato intero: id, fase ed errore non si salvano).
 * Restituisce true se è andata bene, false se setItem ha lanciato un errore
 * (archivio pieno o bloccato dal browser).
 * Esempio: salva { modo: "diplomatico", grafico: "mani", id: "AuIn2" }
 *          → archivio contiene '{"modo":"diplomatico","grafico":"mani"}'
 */
export function salvaPreferenze(archivio, preferenze) {
  const daSalvare = {};
  for (const chiave of Object.keys(PREFERENZE_PREDEFINITE)) daSalvare[chiave] = preferenze[chiave];
  try {
    archivio.setItem(CHIAVE, JSON.stringify(daSalvare));
    return true;
  } catch {
    return false;
  }
}

/**
 * I file da pubblicare con GitHub Pages: i nomi (voce.file) delle voci del catalogo
 * che NON sono didattiche, nell'ordine del catalogo.
 * Regola di sicurezza (diritti): se una voce non didattica ha un file che non finisce
 * con ".public.xml", lancia un Error "NOMEFILE non è uno specimen pubblico".
 * Esempio: con CATALOGO → ["AuIn1.public.xml", ..., "AuIn5.public.xml"] (sei file)
 */
export function fileDaPubblicare(catalogo) {
  const elenco = [];
  for (const voce of catalogo) {
    if (voce.didattico) continue;
    if (!voce.file.endsWith(".public.xml")) throw new Error(`${voce.file} non è uno specimen pubblico`);
    elenco.push(voce.file);
  }
  return elenco;
}

// ---------------------------------------------------------------- G5

/** I nomi italiani dei tipi di nota (@type). */
export const TIPI_NOTA = { critical: "critica", physical: "fisica", biographical: "biografica",
  metrical: "metrica", context: "contesto" };

/**
 * Disegna il testo di una fase nel `contenitore`, cancellando quello che c'era.
 * `blocchi` viene da testoDellaFase (fasi.js): [{ tipo, n, contenuto, testo }].
 *   tipo "titolo"  → <h2> con dentro il contenuto
 *   tipo "verso"   → <p class="verso" data-n="N"> con dentro <span class="n"> (il numero n)
 *                    e <span class="lezione"> (il contenuto)
 *   tipo "stacco"  → <div class="stacco">
 *   altri tipi     → <p> con class uguale al tipo ("colophon", "prosa") e il contenuto
 * Il contenuto è un frammento di nodi già pronti: si aggiunge con append.
 * Se `blocchi` è vuoto: un solo <p class="vuoto"> con "Questa fase non ha testo."
 */
export function disegnaTesto(contenitore, blocchi) {
  contenitore.replaceChildren();
  if (blocchi.length === 0) {
    const p = document.createElement("p");
    p.className = "vuoto";
    p.textContent = "Questa fase non ha testo.";
    contenitore.append(p);
    return;
  }
  for (const b of blocchi) {
    let el;
    if (b.tipo === "titolo") {
      el = document.createElement("h2");
      el.append(b.contenuto);
    } else if (b.tipo === "verso") {
      el = document.createElement("p");
      el.className = "verso";
      el.dataset.n = b.n ?? "";
      const n = document.createElement("span");
      n.className = "n";
      n.textContent = b.n ?? "";
      const lezione = document.createElement("span");
      lezione.className = "lezione";
      lezione.append(b.contenuto);
      el.append(n, lezione);
    } else if (b.tipo === "stacco") {
      el = document.createElement("div");
      el.className = "stacco";
    } else {
      el = document.createElement("p");
      el.className = b.tipo;
      el.append(b.contenuto);
    }
    contenitore.append(el);
  }
}

/**
 * Disegna le note nella lista `lista` (un <ol>), cancellando quello che c'era.
 * `note` viene da noteDellaFase (fasi.js): [{ dove, tipo, testo }].
 * Per ogni nota un <li> con: <span class="dove"> (dove), <span class="tipo"> (il tipo
 * in italiano con TIPI_NOTA; se il tipo non è in TIPI_NOTA, il tipo così com'è; se è
 * vuoto, "nota"), poi il testo. Solo testo: niente innerHTML (le note vengono dal file).
 * Se `note` è vuoto: un solo <li class="vuoto"> con "Nessuna nota per questa fase."
 */
export function disegnaNote(lista, note) {
  lista.replaceChildren();
  if (note.length === 0) {
    const li = document.createElement("li");
    li.className = "vuoto";
    li.textContent = "Nessuna nota per questa fase.";
    lista.append(li);
    return;
  }
  for (const nota of note) {
    const li = document.createElement("li");
    const dove = document.createElement("span");
    dove.className = "dove";
    dove.textContent = nota.dove;
    const tipo = document.createElement("span");
    tipo.className = "tipo";
    tipo.textContent = TIPI_NOTA[nota.tipo] ?? (nota.tipo || "nota");
    li.append(dove, tipo, nota.testo);
    lista.append(li);
  }
}

/**
 * Disegna nel `contenitore` (cancellando quello che c'era) il grafico scelto, e lo restituisce.
 *   "mani"   → graficoBarre degli interventi per mano del documento (interventiPerMano),
 *              in ordine alfabetico di mano, titolo "Interventi per mano";
 *              se non ce ne sono: <p class="vuoto"> "Nessun intervento con @hand in questo file."
 *   "mappa"  → mappaVersi(variazioni(doc), { titolo: "Versi che cambiano da una fase all'altra" })
 *   "corpus" → graficoBarre dei luoghi varianti (voce.luoghi) per ogni voce di `catalogo`,
 *              etichetta = voce.id, titolo "Luoghi varianti per file"
 *   altro    → Error "grafico sconosciuto: TIPO"
 * Le barre vogliono dati come [{ etichetta, valore }].
 */
export function disegnaGrafico(contenitore, tipo, doc, catalogo) {
  let risultato;
  if (tipo === "mani") {
    const dati = Object.entries(interventiPerMano(doc))
      .map(([mano, n]) => ({ etichetta: mano, valore: n }))
      .sort((a, b) => a.etichetta.localeCompare(b.etichetta));
    if (dati.length === 0) {
      risultato = document.createElement("p");
      risultato.className = "vuoto";
      risultato.textContent = "Nessun intervento con @hand in questo file.";
    } else {
      risultato = graficoBarre(dati, { titolo: "Interventi per mano" });
    }
  } else if (tipo === "mappa") {
    risultato = mappaVersi(variazioni(doc), { titolo: "Versi che cambiano da una fase all'altra" });
  } else if (tipo === "corpus") {
    const dati = catalogo.map(voce => ({ etichetta: voce.id, valore: voce.luoghi }));
    risultato = graficoBarre(dati, { titolo: "Luoghi varianti per file" });
  } else {
    throw new Error(`grafico sconosciuto: ${tipo}`);
  }
  contenitore.replaceChildren(risultato);
  return risultato;
}
