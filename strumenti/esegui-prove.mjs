// esegui-prove.mjs — esegue i riquadri «Esegui» di una lezione e ne stampa l'uscita.
//
// Nelle lezioni, un blocco di codice scritto così:
//
//   ```js prova
//   console.log("Ciao");
//   ```
//
// nella pagina del corso diventa un riquadro con il pulsante «▶ Esegui». Questo
// strumento esegue gli stessi blocchi nel terminale, in un browser finto (jsdom) con
// un <div id="palco"> come quello della pagina, e stampa ciò che console.log
// mostrerebbe: serve a controllare che l'uscita scritta nella lezione sia vera.
//
// Un blocco che deve fallire apposta (per mostrare un messaggio d'errore) si scrive
// ```js prova errore : per questi l'errore è l'esito atteso.
//
// Uso, dalla cartella del corso:
//   node strumenti/esegui-prove.mjs moduli/01-primi-passi/giorno-1.md
//   node strumenti/esegui-prove.mjs moduli/01-primi-passi/*.md --solo-errori

import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { formatta } from "./formatta.js";

const AsyncFunction = (async () => {}).constructor;

export function estraiProve(md) {
  const blocchi = [];
  const re = /^```js prova([^\n]*)\n([\s\S]*?)^```\s*$/gm;
  let m;
  while ((m = re.exec(md))) {
    const riga = md.slice(0, m.index).split("\n").length;
    blocchi.push({ riga, codice: m[2], erroreAtteso: m[1].split(/\s+/).includes("errore") });
  }
  return blocchi;
}

export async function eseguiProva(codice) {
  const dom = new JSDOM('<!DOCTYPE html><html lang="it"><body><div id="palco"></div></body></html>',
                        { url: "https://luciano-longo77.github.io/corso-js-filologia/", pretendToBeVisual: true });
  const w = dom.window;
  const righe = [];
  const scrivi = (...valori) => righe.push(valori.map(v => formatta(v)).join(" "));
  const consoleFinta = { log: scrivi, info: scrivi, warn: scrivi, error: scrivi, table: scrivi };
  const nomi = ["document", "DOMParser", "XMLSerializer", "Node", "NodeList", "HTMLCollection", "Element",
    "HTMLElement", "SVGElement", "Event", "CustomEvent", "MouseEvent", "localStorage", "FileReader", "File", "Blob"];
  const vecchi = {};
  for (const n of [...nomi, "window", "console"]) vecchi[n] = Object.getOwnPropertyDescriptor(globalThis, n);
  for (const n of nomi) Object.defineProperty(globalThis, n, { value: w[n], configurable: true, writable: true });
  Object.defineProperty(globalThis, "window", { value: w, configurable: true, writable: true });
  Object.defineProperty(globalThis, "console", { value: consoleFinta, configurable: true, writable: true });
  const palco = w.document.getElementById("palco");
  let errore = null;
  try {
    await new AsyncFunction("palco", codice)(palco);
    await new Promise(r => setTimeout(r, 300));     // lascia finire i setTimeout brevi
  } catch (e) {
    errore = e;
  } finally {
    for (const [n, d] of Object.entries(vecchi)) {
      if (d) Object.defineProperty(globalThis, n, d); else delete globalThis[n];
    }
  }
  if (errore) righe.push(`✗ ${formatta(errore)}`);
  return { uscita: righe.join("\n"), errore, palco: palco.innerHTML };
}

async function main() {
  const file = process.argv.slice(2).filter(a => !a.startsWith("--"));
  const soloErrori = process.argv.includes("--solo-errori");
  let errori = 0;
  for (const f of file) {
    const prove = estraiProve(await readFile(f, "utf8"));
    for (const p of prove) {
      const r = await eseguiProva(p.codice);
      const sbagliato = Boolean(r.errore) !== p.erroreAtteso;
      if (sbagliato) errori++;
      if (soloErrori && !sbagliato) continue;
      console.log(`── ${f}:${p.riga}` + (p.erroreAtteso ? " (errore atteso)" : "") +
                  (sbagliato ? (p.erroreAtteso ? "  ← DOVEVA DARE ERRORE" : "  ← ERRORE NON ATTESO") : ""));
      console.log(r.uscita || "(nessuna uscita)");
      if (r.palco.trim()) console.log(`[palco] ${r.palco.length > 400 ? r.palco.slice(0, 400) + "…" : r.palco}`);
    }
    if (!soloErrori) console.log(`${f}: ${prove.length} prove`);
  }
  if (errori) console.log(`${errori} prove con un esito inatteso`);
  process.exitCode = errori ? 1 : 0;
}

if (process.argv[1]?.endsWith("esegui-prove.mjs")) await main();
