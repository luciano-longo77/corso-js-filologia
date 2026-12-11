// prova.js — il piccolo sistema di test del corso JavaScript.
//
// Ogni modulo ha un file test_esercizi.js fatto così:
//
//   import { test, uguale } from "../../strumenti/prova.js";
//   export default function (es, { dati }) {
//     test("g1 · saluto con il nome", () => {
//       uguale(es.saluto("Luciano"), "Ciao, Luciano!");
//     });
//   }
//
// `es` sono le funzioni del tuo esercizi.js (oppure delle soluzioni);
// `dati` è l'indirizzo della cartella dati/, per caricare i file di prova:
//   const testo = await leggiTesto(new URL("esempio.xml", dati));
//
// Il nome di ogni test comincia con g1 … g5: è il giorno della lezione.
// Lo usano verifica.html (nel browser) e verifica-node.mjs (nel terminale).

import { formatta } from "./formatta.js";

let raccolta = [];

/** Registra un test. `fn` può essere anche async. */
export function test(nome, fn) {
  raccolta.push({ nome, fn });
}

/** Errore di un controllo fallito: il messaggio spiega che cosa ci si aspettava. */
export class Fallimento extends Error {
  constructor(messaggio) { super(messaggio); this.name = "Fallimento"; }
}

function fallisci(messaggio, spiegazione) {
  throw new Fallimento(spiegazione ? `${spiegazione}\n${messaggio}` : messaggio);
}

/** Confronto profondo: stesse primitive, stessi array, stessi oggetti, Map e Set. */
export function profondamenteUguali(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Map || b instanceof Map) {
    if (!(a instanceof Map && b instanceof Map) || a.size !== b.size) return false;
    for (const [k, v] of a) if (!b.has(k) || !profondamenteUguali(v, b.get(k))) return false;
    return true;
  }
  if (a instanceof Set || b instanceof Set) {
    if (!(a instanceof Set && b instanceof Set) || a.size !== b.size) return false;
    for (const v of a) if (!b.has(v)) return false;
    return true;
  }
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && profondamenteUguali(a[k], b[k]));
}

/** Il valore ottenuto deve essere uguale a quello atteso (anche array e oggetti). */
export function uguale(ottenuto, atteso, spiegazione) {
  if (!profondamenteUguali(ottenuto, atteso)) {
    fallisci(`atteso:   ${formatta(atteso, true)}\nottenuto: ${formatta(ottenuto, true)}`, spiegazione);
  }
}

/** Il valore ottenuto deve essere diverso da quello indicato. */
export function diverso(ottenuto, nonAtteso, spiegazione) {
  if (profondamenteUguali(ottenuto, nonAtteso)) {
    fallisci(`non doveva essere: ${formatta(nonAtteso, true)}`, spiegazione);
  }
}

/** La condizione deve essere vera (true). */
export function vero(condizione, spiegazione = "la condizione doveva essere vera") {
  if (condizione !== true) fallisci(`ottenuto: ${formatta(condizione, true)}`, spiegazione);
}

/** La condizione deve essere falsa (false). */
export function falso(condizione, spiegazione = "la condizione doveva essere falsa") {
  if (condizione !== false) fallisci(`ottenuto: ${formatta(condizione, true)}`, spiegazione);
}

/** Due numeri devono essere uguali a meno di una piccola tolleranza. */
export function quasiUguale(ottenuto, atteso, tolleranza = 1e-9, spiegazione) {
  if (typeof ottenuto !== "number" || Math.abs(ottenuto - atteso) > tolleranza) {
    fallisci(`atteso circa: ${atteso}\nottenuto:     ${formatta(ottenuto, true)}`, spiegazione);
  }
}

/** La stringa (o l'array) deve contenere il pezzo indicato. */
export function contiene(contenitore, pezzo, spiegazione) {
  if (contenitore == null || typeof contenitore.includes !== "function" || !contenitore.includes(pezzo)) {
    fallisci(`doveva contenere: ${formatta(pezzo, true)}\nottenuto:         ${formatta(contenitore, true)}`, spiegazione);
  }
}

/**
 * La funzione deve lanciare un errore (anche una funzione async).
 * `atteso` facoltativo: un tipo di errore (TypeError…) o un pezzo del messaggio.
 * Restituisce l'errore, per altri controlli.
 */
export async function lancia(fn, atteso, spiegazione) {
  let errore = null;
  try { await fn(); } catch (e) { errore = e; }
  if (errore === null) fallisci("doveva lanciare un errore, e invece no", spiegazione);
  if (errore instanceof Error && errore.message === "tocca a te") throw errore;
  if (typeof atteso === "function" && !(errore instanceof atteso)) {
    fallisci(`doveva lanciare ${atteso.name}, ha lanciato ${formatta(errore)}`, spiegazione);
  }
  if (typeof atteso === "string" && !String(errore && errore.message).includes(atteso)) {
    fallisci(`il messaggio doveva contenere ${JSON.stringify(atteso)}\nottenuto: ${formatta(errore)}`, spiegazione);
  }
  return errore;
}

/** Legge un file di testo (per esempio un XML dei dati) e lo restituisce come stringa. */
export async function leggiTesto(url) {
  const risposta = await fetch(url);
  if (!risposta.ok) throw new Error(`non riesco a leggere ${url} (${risposta.status})`);
  return risposta.text();
}

/** Trasforma una stringa XML in documento. Serve ai test; il tuo codice lo impara nella settimana 4. */
export function xml(testo) {
  const doc = new DOMParser().parseFromString(testo, "application/xml");
  if (doc.getElementsByTagName("parsererror").length) throw new Error("XML non ben formato nel test");
  return doc;
}

/** Comodità per i test: legge un file XML dei dati e lo restituisce come documento. */
export async function caricaXML(url) {
  return xml(await leggiTesto(url));
}

/**
 * Esegue i test di un modulo e restituisce i risultati.
 * registra: la funzione esportata da test_esercizi.js; es: le funzioni da provare.
 * giorno: "g1"…"g5" per eseguire solo quel giorno (facoltativo).
 * Ogni risultato: { nome, giorno, esito: "ok" | "ko" | "da-fare", messaggio }.
 */
export async function esegui(registra, es, { dati, giorno = null } = {}) {
  raccolta = [];
  registra(es, { dati });
  const scelti = raccolta.filter(t => !giorno || t.nome.startsWith(giorno));
  const risultati = [];
  for (const t of scelti) {
    const r = { nome: t.nome, giorno: (t.nome.match(/^g\d/) || ["?"])[0], esito: "ok", messaggio: "" };
    try {
      await t.fn();
    } catch (e) {
      if (e instanceof Error && e.message === "tocca a te") {
        r.esito = "da-fare";
        r.messaggio = "esercizio non ancora svolto";
      } else {
        r.esito = "ko";
        r.messaggio = e instanceof Fallimento ? e.message
          : `il tuo codice ha lanciato un errore: ${formatta(e)}`;
      }
    }
    risultati.push(r);
  }
  return risultati;
}
