// app.js — il visualizzatore: collega i pezzi e li fa lavorare insieme.
//
// Il modello è uno solo, e si ripete in tutto il file:
//
//      evento (clic, hash, file aperto)  →  cambia(modifiche)  →  nuovo stato  →  disegna()
//
// - lo STATO è un oggetto piccolo (quale file, quale fase, quale modo, quale grafico);
// - cambia() è l'unico punto in cui lo stato cambia;
// - disegna() rifà la pagina guardando solo lo stato: non ricorda niente di suo.
//
// Le funzioni del tuo esercizi.js (o di soluzioni.js, se l'indirizzo finisce con
// ?soluzioni) si chiamano attraverso usa(): se una lancia «tocca a te», la sua parte di
// pagina resta spenta e lo dice, e il resto continua a funzionare.

import { analizzaXML, metadati, fasi as fasiDi, mani } from "./tei.js";
import { testoDellaFase, noteDellaFase } from "./fasi.js";

const $ = selettore => document.querySelector(selettore);

// ---------------------------------------------------------------- i pezzi da usare

const parametri = new URLSearchParams(location.search);
const usaSoluzioni = parametri.has("soluzioni");
const DATI = new URL(document.body.dataset.dati || "../../dati/", location.href);

/** I pezzi che il visualizzatore usa, e il giorno in cui li scrivi. */
const PEZZI = {
  statoIniziale: 1, aggiorna: 1, disegnaCatalogo: 1, disegnaFasi: 1,
  leggiHash: 2, scriviHash: 2, scegliFase: 2,
  dimensioneLeggibile: 3, leggiFileTEI: 3, voceDaDocumento: 3,
  leggiPreferenze: 4, salvaPreferenze: 4,
  disegnaTesto: 5, disegnaNote: 5, disegnaGrafico: 5,
};

let es = {};
try {
  es = await import(usaSoluzioni ? "./soluzioni.js" : "./esercizi.js");
} catch (e) {
  avviso("errore", `Non riesco a caricare ${usaSoluzioni ? "soluzioni.js" : "esercizi.js"}: di solito è un ` +
    `errore di sintassi (una parentesi o una virgola). Apri la console (F12) per il numero di riga. ${e}`);
}

const SPENTO = Symbol("spento");
const rotti = new Map();       // nome → messaggio d'errore, per l'officina

/** È ancora da scrivere? (il corpo è ancora quello generato: «tocca a te») */
function daScrivere(nome) {
  return typeof es[nome] !== "function" || /throw new Error\("tocca a te"\)/.test(String(es[nome]));
}

/**
 * Chiama il pezzo `nome` con gli argomenti dati. Se è da scrivere restituisce SPENTO;
 * se lancia un errore lo mostra nella pagina (e nella console) e restituisce SPENTO.
 */
function usa(nome, ...argomenti) {
  if (daScrivere(nome)) return SPENTO;
  try {
    const risultato = es[nome](...argomenti);
    rotti.delete(nome);
    return risultato;
  } catch (e) {
    rotti.set(nome, String(e));
    console.error(`${nome} ha lanciato un errore:`, e);
    return SPENTO;
  }
}

/** Il segnaposto di una parte spenta, dentro `contenitore`. */
function spento(contenitore, nome) {
  const p = document.createElement("p");
  p.className = "spento";
  if (rotti.has(nome)) {
    p.append("Questa parte non funziona: ", codice(nome), ` ha lanciato un errore (${rotti.get(nome)}). ` +
      "Apri la console del browser (F12) per i dettagli.");
  } else {
    p.append("Questa parte si accende quando avrai scritto ", codice(nome), ` (giorno ${PEZZI[nome]}).`);
  }
  contenitore.replaceChildren(p);
}

function codice(testo) {
  const c = document.createElement("code");
  c.textContent = testo;
  return c;
}

function avviso(tipo, ...contenuto) {
  const div = document.createElement("div");
  div.className = "avviso " + tipo;
  div.append(...contenuto);
  $("#avvisi").append(div);
  return div;
}

// ---------------------------------------------------------------- i dati

let catalogo = [];                 // le voci di catalogo.json
const locali = new Map();          // id → voce dei file aperti dal computer
const documenti = new Map();       // id → Document già caricato (non si ricarica due volte)

async function caricaCatalogo() {
  try {
    const risposta = await fetch(new URL("catalogo.json", DATI));
    if (!risposta.ok) throw new Error(`risposta ${risposta.status}`);
    catalogo = await risposta.json();
  } catch (e) {
    avviso("info", `Non trovo il catalogo (${new URL("catalogo.json", DATI).pathname}: ${e.message}). ` +
      "Puoi comunque aprire un file TEI dal computer.");
  }
}

function tutteLeVoci() {
  return [...catalogo, ...locali.values()];
}

async function documentoDi(voce) {
  if (documenti.has(voce.id)) return documenti.get(voce.id);
  const indirizzo = new URL(voce.file, DATI);
  const risposta = await fetch(indirizzo);
  if (!risposta.ok) throw new Error(`non riesco a caricare ${voce.file} (${risposta.status})`);
  const doc = analizzaXML(await risposta.text());
  documenti.set(voce.id, doc);
  return doc;
}

// ---------------------------------------------------------------- lo stato

let stato = null;

/** L'unico punto in cui lo stato cambia: poi si salvano le preferenze e si ridisegna. */
async function cambia(modifiche) {
  const nuovo = usa("aggiorna", stato, modifiche);
  if (nuovo === SPENTO) return;
  stato = nuovo;
  usa("salvaPreferenze", localStorage, stato);
  await disegna();
}

/** Dall'hash dell'indirizzo allo stato. */
function seguiHash() {
  const letto = usa("leggiHash", location.hash);
  if (letto === SPENTO) {
    if (location.hash) mostraNotizia("Per aprire i file del catalogo serve ", codice("leggiHash"), " (giorno 2).");
    return;
  }
  cambia({ id: letto.id, fase: letto.fase, errore: null });
}

/** Porta l'indirizzo sul file e la fase indicati (e quindi, con hashchange, lo stato). */
function vaiA(id, fase) {
  const hash = usa("scriviHash", id, fase);
  if (hash === SPENTO) { cambia({ id, fase, errore: null }); return; }
  if (location.hash === hash) cambia({ id, fase, errore: null });
  else location.hash = hash;
}

// ---------------------------------------------------------------- disegnare

let turno = 0;   // se arriva una navigazione nuova mentre un file si carica, la vecchia si ferma

async function disegna() {
  const mio = ++turno;
  $("#modo").value = stato.modo;
  $("#grafico").value = stato.grafico;
  disegnaOfficina();

  const voci = tutteLeVoci();
  if (usa("disegnaCatalogo", $("#catalogo"), voci, stato.id) === SPENTO) spento($("#catalogo"), "disegnaCatalogo");

  const parti = [$("#fasi"), $("#testo"), $("#note"), $("#grafico-area")];
  if (stato.errore) {
    $("#scheda").replaceChildren(messaggio("avviso errore", stato.errore));
    parti.forEach(p => p.replaceChildren());
    return;
  }
  if (!stato.id) {
    $("#scheda").replaceChildren(benvenuto());
    parti.forEach(p => p.replaceChildren());
    disegnaGraficoCorpus(voci);
    document.title = "Visualizzatore degli Scartafacci";
    return;
  }
  const voce = voci.find(v => v.id === stato.id);
  if (!voce) {
    const testo = stato.id.startsWith("locale-")
      ? `Il file ${stato.id.slice(7)} era stato aperto dal tuo computer: dopo un ricaricamento della ` +
        "pagina non c'è più (non è stato salvato da nessuna parte). Riaprilo con «Apri un file TEI»."
      : `Nel catalogo non c'è un file con la sigla «${stato.id}».`;
    $("#scheda").replaceChildren(messaggio("avviso errore", testo));
    parti.forEach(p => p.replaceChildren());
    return;
  }

  let doc;
  try {
    $("#scheda").replaceChildren(messaggio("tenue", `Carico ${voce.file}…`));
    doc = await documentoDi(voce);
  } catch (e) {
    if (mio === turno) $("#scheda").replaceChildren(messaggio("avviso errore", e.message));
    return;
  }
  if (mio !== turno) return;

  const fasi = fasiDi(doc);
  disegnaScheda(voce, doc, fasi);
  let fase = usa("scegliFase", fasi, stato.fase);
  if (fase === SPENTO) fase = stato.fase;
  if (!fase) {
    spento($("#fasi"), "scegliFase");
    parti.slice(1).forEach(p => p.replaceChildren());
    return;
  }
  if (fase !== stato.fase) {
    // la fase scelta da scegliFase entra nello stato, e l'indirizzo la mostra:
    // replaceState cambia l'indirizzo senza aggiungere un passo alla cronologia
    // (e senza far partire hashchange)
    stato = usa("aggiorna", stato, { fase });
    const hash = usa("scriviHash", voce.id, fase);
    if (hash !== SPENTO) history.replaceState(null, "", hash);
  }
  if (usa("disegnaFasi", $("#fasi"), fasi, fase) === SPENTO) spento($("#fasi"), "disegnaFasi");
  if (usa("disegnaTesto", $("#testo"), testoDellaFase(doc, fase, stato.modo)) === SPENTO) spento($("#testo"), "disegnaTesto");
  if (usa("disegnaNote", $("#note"), noteDellaFase(doc, fase)) === SPENTO) spento($("#note"), "disegnaNote");
  if (usa("disegnaGrafico", $("#grafico-area"), stato.grafico, doc, voci) === SPENTO) spento($("#grafico-area"), "disegnaGrafico");
  const sigla = fasi.find(f => f.id === fase)?.sigla ?? fase;
  document.title = `${voce.titolo} · ${sigla} · Visualizzatore`;
  disegnaOfficina();
}

function messaggio(classe, testo) {
  const p = document.createElement("p");
  p.className = classe;
  p.textContent = testo;
  return p;
}

function benvenuto() {
  const div = document.createElement("div");
  const h = document.createElement("h2");
  h.textContent = "Scegli un file";
  div.append(h, messaggio("", "Scegli un componimento nel catalogo, oppure apri un file TEI dal tuo computer: " +
    "il file viene letto da questa pagina e non viene inviato a nessuno."));
  return div;
}

function disegnaGraficoCorpus(voci) {
  if (stato.grafico !== "corpus" || !voci.length) return;
  if (usa("disegnaGrafico", $("#grafico-area"), "corpus", null, voci) === SPENTO) spento($("#grafico-area"), "disegnaGrafico");
}

/** La scheda del file: metadati dall'header (tei.js) e, per i file locali, da dove vengono. */
function disegnaScheda(voce, doc, fasi) {
  const m = metadati(doc);
  const h = document.createElement("h2");
  h.textContent = m.titolo || voce.titolo;
  const dl = document.createElement("dl");
  const riga = (chiave, valore) => {
    if (!valore) return;
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = chiave;
    dd.textContent = valore;
    dl.append(dt, dd);
  };
  riga("sigla", m.id || voce.id);
  riga("data", m.data);
  riga("collocazione", m.collocazione);
  riga("incipit", m.incipit);
  riga("fasi", fasi.map(f => f.sigla).join(" · "));
  riga("mani", mani(doc).map(x => `${x.id} (${x.medium || "?"})`).join(", ") || "nessuna dichiarata");
  if (voce.locale) {
    const dimensione = voce.byte != null ? usa("dimensioneLeggibile", voce.byte) : SPENTO;
    riga("file", voce.file + (dimensione === SPENTO ? "" : ` · ${dimensione}`));
    riga("provenienza", "dal tuo computer: letto in questa pagina, non inviato a nessuno");
  }
  $("#scheda").replaceChildren(h, dl);
}

function disegnaOfficina() {
  const ul = document.createElement("ul");
  ul.className = "officina";
  for (const [nome, giorno] of Object.entries(PEZZI)) {
    const li = document.createElement("li");
    const condizione = rotti.has(nome) ? "rotto" : daScrivere(nome) ? "da-fare" : "fatto";
    li.className = condizione;
    li.append({ fatto: "✓ ", "da-fare": "○ ", rotto: "✗ " }[condizione], codice(nome), ` · giorno ${giorno}`);
    ul.append(li);
  }
  const quanti = Object.keys(PEZZI).filter(n => !daScrivere(n)).length;
  const intro = messaggio("tenue", usaSoluzioni
    ? "Stai usando le soluzioni di riferimento (?soluzioni nell'indirizzo). Toglilo per vedere i tuoi esercizi."
    : `Il visualizzatore usa le funzioni del tuo esercizi.js: ${quanti} su ${Object.keys(PEZZI).length} sono pronte. ` +
      "Per vederlo finito, aggiungi ?soluzioni all'indirizzo.");
  $("#officina-elenco").replaceChildren(intro, ul);
  if (!usaSoluzioni && quanti < Object.keys(PEZZI).length) $("#officina").open = true;
}

let notizia = null;
function mostraNotizia(...contenuto) {
  notizia?.remove();
  notizia = avviso("info", ...contenuto);
}

// ---------------------------------------------------------------- aprire file dal computer

async function apriFile(elenco) {
  let ultimo = null;
  for (const file of elenco) {
    if (daScrivere("leggiFileTEI")) {
      mostraNotizia("Per aprire un file dal computer serve ", codice("leggiFileTEI"), " (giorno 3).");
      return;
    }
    let doc;
    try {
      doc = await es.leggiFileTEI(file);
    } catch (e) {
      if (e?.message === "tocca a te") return;
      await cambia({ errore: e.message });
      return;
    }
    const voce = usa("voceDaDocumento", doc, file.name);
    if (voce === SPENTO) {
      mostraNotizia(`${file.name} è un TEI valido; per mostrarlo nel catalogo serve `, codice("voceDaDocumento"), " (giorno 3).");
      return;
    }
    locali.set(voce.id, { ...voce, byte: file.size });
    documenti.set(voce.id, doc);
    ultimo = voce.id;
  }
  if (ultimo) vaiA(ultimo, null);
}

$("#apri-file").addEventListener("change", async evento => {
  await apriFile(evento.target.files);
  evento.target.value = "";          // così si può riaprire lo stesso file
});

// trascinare un file nella pagina (facoltativo): senza preventDefault il browser aprirebbe il file
let dentro = 0;
document.addEventListener("dragenter", e => { e.preventDefault(); dentro++; $("#rilascio").hidden = false; });
document.addEventListener("dragleave", () => { dentro--; if (dentro <= 0) { dentro = 0; $("#rilascio").hidden = true; } });
document.addEventListener("dragover", e => e.preventDefault());
document.addEventListener("drop", e => {
  e.preventDefault();
  dentro = 0;
  $("#rilascio").hidden = true;
  if (e.dataTransfer?.files.length) apriFile(e.dataTransfer.files);
});

// ---------------------------------------------------------------- gli altri eventi

$("#fasi").addEventListener("click", evento => {       // delega: un ascoltatore per tutti i pulsanti
  const pulsante = evento.target.closest("button[data-fase]");
  if (pulsante) vaiA(stato.id, pulsante.dataset.fase);
});
$("#catalogo").addEventListener("click", evento => {
  // un clic sul file già aperto non cambia l'hash (e quindi niente hashchange):
  // basta togliere un eventuale messaggio d'errore
  const link = evento.target.closest("a");
  if (link && link.hash === location.hash && stato?.errore) {
    evento.preventDefault();
    cambia({ errore: null });
  }
});
$("#modo").addEventListener("change", evento => cambia({ modo: evento.target.value }));
$("#grafico").addEventListener("change", evento => cambia({ grafico: evento.target.value }));
window.addEventListener("hashchange", seguiHash);

// ---------------------------------------------------------------- si parte

stato = usa("statoIniziale");
if (stato === SPENTO || daScrivere("aggiorna")) {
  disegnaOfficina();
  $("#scheda").replaceChildren(messaggio("spento",
    "Il visualizzatore si accende quando avrai scritto statoIniziale e aggiorna (giorno 1). " +
    "Per vederlo già finito, aggiungi ?soluzioni all'indirizzo."));
} else {
  const preferenze = usa("leggiPreferenze", localStorage);
  if (preferenze !== SPENTO) stato = usa("aggiorna", stato, preferenze);
  if (stato === SPENTO) stato = usa("statoIniziale");
  await caricaCatalogo();
  const letto = usa("leggiHash", location.hash);
  if (letto !== SPENTO && letto.id) await cambia({ id: letto.id, fase: letto.fase });
  else await disegna();
}
