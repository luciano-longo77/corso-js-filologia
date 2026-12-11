// genera-esercizi.mjs — crea esercizi.js a partire da soluzioni.js, in ogni modulo.
//
// Di ogni funzione esportata (`export function` o `export async function`, scritta
// a inizio riga) si conservano il commento che la precede e la firma; il corpo,
// fino alla `}` di chiusura a inizio riga, diventa  throw new Error("tocca a te").
// Tutto il resto (import, costanti, funzioni non esportate) resta com'è.
//
// ATTENZIONE: rigenerare sovrascrive gli esercizi già svolti. Si usa solo quando
// si prepara un modulo nuovo, prima di cominciarlo.
//
// Uso, dalla cartella del corso:
//   node strumenti/genera-esercizi.mjs              # scrive gli esercizi mancanti
//   node strumenti/genera-esercizi.mjs --forza      # riscrive anche quelli esistenti
//   node strumenti/genera-esercizi.mjs --verifica   # controlla, non scrive
//   node strumenti/genera-esercizi.mjs --forza 03-la-pagina   # solo i moduli indicati

import { readFile, writeFile, readdir, access } from "node:fs/promises";

const MODULI = new URL("../moduli/", import.meta.url);
const SEGNAPOSTO = '  throw new Error("tocca a te");';
const INTESTAZIONE = '// ESERCIZI · scrivi il tuo codice al posto di  throw new Error("tocca a te").\n';
const FIRMA = /^export (async )?function\s+([\w$]+)\s*\(.*\{\s*$/;

export function svuota(sorgente, nomeFile = "soluzioni.js") {
  const righe = sorgente.split("\n");
  const uscita = [];
  for (let i = 0; i < righe.length; i++) {
    const riga = righe[i];
    uscita.push(riga);
    if (/^export (async )?function\b/.test(riga) && !FIRMA.test(riga)) {
      throw new Error(`${nomeFile}:${i + 1}: la firma di una funzione esportata deve stare su una riga e finire con {`);
    }
    if (!FIRMA.test(riga)) continue;
    let j = i + 1;
    while (j < righe.length && righe[j] !== "}") j++;
    if (j === righe.length) throw new Error(`${nomeFile}:${i + 1}: manca la } di chiusura a inizio riga`);
    uscita.push(SEGNAPOSTO, "}");
    i = j;
  }
  return INTESTAZIONE + uscita.join("\n");
}

export function nomi(sorgente) {
  return sorgente.split("\n").map(r => r.match(FIRMA)).filter(Boolean).map(m => m[2]).sort();
}

const esiste = p => access(p).then(() => true, () => false);

async function main() {
  const forza = process.argv.includes("--forza"), verifica = process.argv.includes("--verifica");
  const solo = process.argv.slice(2).filter(a => !a.startsWith("--"));
  let problemi = 0;
  for (const voce of (await readdir(MODULI, { withFileTypes: true })).filter(d => d.isDirectory())) {
    if (solo.length && !solo.includes(voce.name)) continue;
    const sol = new URL(`${voce.name}/soluzioni.js`, MODULI), es = new URL(`${voce.name}/esercizi.js`, MODULI);
    if (!(await esiste(sol))) continue;
    const nuovo = svuota(await readFile(sol, "utf8"), `${voce.name}/soluzioni.js`);
    if (verifica) {
      if (!(await esiste(es))) { console.log(`manca ${voce.name}/esercizi.js`); problemi++; continue; }
      if (nomi(await readFile(es, "utf8")).join() !== nomi(nuovo).join()) {
        console.log(`funzioni diverse fra ${voce.name}/esercizi.js e le soluzioni`); problemi++;
      }
      continue;
    }
    if ((await esiste(es)) && !forza) { console.log(`lascio com'è  ${voce.name}/esercizi.js`); continue; }
    await writeFile(es, nuovo, "utf8");
    console.log(`scritto       ${voce.name}/esercizi.js`);
  }
  if (verifica) console.log(problemi ? `${problemi} problemi` : "esercizi allineati alle soluzioni");
  process.exitCode = problemi ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("genera-esercizi.mjs")) await main();
