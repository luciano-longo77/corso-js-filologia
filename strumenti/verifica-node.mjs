// verifica-node.mjs — esegue i test del corso JavaScript nel terminale, con Node.
//
// Fa la stessa cosa di verifica.html, ma senza browser: serve all'integrazione
// continua (GitHub Actions) e a chi preferisce il terminale. Il browser fornisce
// document, DOMParser e fetch; qui li fornisce la libreria jsdom.
//
// Uso, dalla cartella del corso (la prima volta: npm install):
//   node strumenti/verifica-node.mjs                      # tutti i moduli, i tuoi esercizi
//   node strumenti/verifica-node.mjs 04-tei-nel-browser   # un modulo
//   node strumenti/verifica-node.mjs 04-tei-nel-browser --giorno g2
//   node strumenti/verifica-node.mjs --soluzioni          # le soluzioni di riferimento
// Esce con 1 se un test fallisce (con --soluzioni anche se un esercizio è «da fare»).

import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { JSDOM } from "jsdom";
import { esegui } from "./prova.js";
import { MODULI } from "../moduli/elenco.js";

const CORSO = new URL("../", import.meta.url);
const DATI = new URL("dati/", CORSO).href;

const argomenti = process.argv.slice(2);
const soluzioni = argomenti.includes("--soluzioni");
const iGiorno = argomenti.indexOf("--giorno");
const giorno = iGiorno >= 0 ? argomenti[iGiorno + 1] : null;
const scelti = argomenti.filter((a, i) => !a.startsWith("--") && argomenti[i - 1] !== "--giorno");

// fetch dei file locali: il fetch di Node non legge gli indirizzi file://
const fetchDiNode = globalThis.fetch;
async function fetchLocale(risorsa, opzioni) {
  const url = new URL(typeof risorsa === "string" ? risorsa : (risorsa.href || risorsa.url), DATI);
  if (url.protocol !== "file:") return fetchDiNode(risorsa, opzioni);
  try {
    const contenuto = await readFile(fileURLToPath(url));
    const tipo = url.pathname.endsWith(".json") ? "application/json" : "text/plain";
    return new Response(contenuto, { status: 200, headers: { "Content-Type": tipo } });
  } catch {
    return new Response("non trovato", { status: 404, statusText: "Not Found" });
  }
}

// Un browser finto, nuovo per ogni modulo.
function preparaBrowser() {
  const dom = new JSDOM("<!DOCTYPE html><html lang=\"it\"><head></head><body></body></html>",
                        { url: "http://localhost:8000/verifica.html", pretendToBeVisual: true });
  const w = dom.window;
  const nomi = ["document", "DOMParser", "XMLSerializer", "Node", "NodeList", "HTMLCollection",
    "Element", "HTMLElement", "SVGElement", "Document", "DocumentFragment", "Text", "NodeFilter",
    "Event", "CustomEvent", "MouseEvent", "KeyboardEvent", "InputEvent", "localStorage",
    "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame", "FileReader", "File",
    "Blob", "HTMLInputElement", "HTMLSelectElement", "HTMLTemplateElement", "location", "history"];
  for (const n of nomi) {
    Object.defineProperty(globalThis, n, { value: w[n], configurable: true, writable: true });
  }
  Object.defineProperty(globalThis, "window", { value: w, configurable: true, writable: true });
  globalThis.fetch = fetchLocale;
  w.fetch = fetchLocale;
}

const elenco = scelti.length ? scelti : MODULI.map(m => m.id);
let falliti = 0, superati = 0, daFare = 0, errori = 0;
for (const id of elenco) {
  const cartella = new URL(`moduli/${id}/`, CORSO);
  preparaBrowser();
  let es, registra;
  try {
    es = await import(new URL(soluzioni ? "soluzioni.js" : "esercizi.js", cartella).href);
    registra = (await import(new URL("test_esercizi.js", cartella).href)).default;
  } catch (e) {
    if (e.code === "ERR_MODULE_NOT_FOUND" && !scelti.length) continue;   // modulo non ancora scritto
    console.log(`\n${id}\n  ✗ non riesco a caricare il modulo: ${e.message}`);
    falliti++; errori++; continue;
  }
  const esiti = await esegui(registra, es, { dati: DATI, giorno });
  console.log(`\n${id}`);
  for (const r of esiti) {
    if (r.esito === "ok") superati++; else if (r.esito === "ko") errori++; else daFare++;
    const segno = { ok: "✓", ko: "✗", "da-fare": "○" }[r.esito];
    console.log(`  ${segno} ${r.nome}`);
    if (r.esito === "ko") console.log(r.messaggio.replace(/^/gm, "      "));
    if (r.esito === "ko" || (soluzioni && r.esito === "da-fare")) falliti++;
  }
}
console.log(`\n${superati} superati · ${errori} falliti · ${daFare} da fare` + (soluzioni ? " (soluzioni)" : ""));
process.exitCode = falliti ? 1 : 0;
