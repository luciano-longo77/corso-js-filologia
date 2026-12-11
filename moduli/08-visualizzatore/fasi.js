// fasi.js — ricostruire il testo di una fase: il lavoro della settimana 6, in un modulo solo.
//
// Il modello dell'edizione: le fasi sono i <witness> di <listWit>; ogni luogo variante è
// un <app> con più <rdg> (nessun <lem>), e @wit dice in quali fasi vale ogni lezione.
// Per leggere la fase txt-3 si percorre il testo e, a ogni <app>, si entra solo nel
// <rdg> il cui @wit contiene #txt-3. Se nessun <rdg> la nomina, in quella fase lì non
// c'è niente.
//
// Che cosa c'è qui:
//   testimoni(rdg)                    gli id di @wit, senza #: ["txt-1", "txt-2"]
//   rdgDellaFase(app, fase)           il <rdg> di quella fase, oppure null
//   visibileNellaFase(el, fase)       false se l'elemento sta in un <rdg> di altre fasi
//   lezione(nodo, fase, modo)         il contenuto di un elemento, come nodi HTML
//   testoDellaFase(doc, fase, modo)   i blocchi da mostrare: [{ tipo, n, contenuto, testo }]
//   versiDellaFase(doc, fase)         i versi di lettura: [{ n, testo }]
//   noteDellaFase(doc, fase)          le note: [{ dove, tipo, testo }]
//   variazioni(doc)                   per la mappa dei versi: quali versi cambiano in quale fase
//
// modo "lettura": salta le cassature, tiene le aggiunte, <corr> al posto di <sic>.
// modo "diplomatico": cassature e aggiunte restano visibili, come <del> e <ins> HTML.
// Regge i file veri: più <div>, versi dentro i <rdg>, <rdg> vuoti, niente @varSeq.

import { TEI_NS, tutti, primo, spazi, fasi as fasiDelDocumento } from "./tei.js";

/** Gli id delle fasi di un <rdg>: "#txt-1 #txt-2" → ["txt-1", "txt-2"]. */
export function testimoni(rdg) {
  return (rdg.getAttribute("wit") ?? "").split(/\s+/).filter(Boolean).map(p => p.replace(/^#/, ""));
}

/** Il <rdg> (o <lem>) di un <app> che vale per la fase, oppure null. */
export function rdgDellaFase(app, fase) {
  for (const figlio of app.children) {
    if ((figlio.localName === "rdg" || figlio.localName === "lem") && testimoni(figlio).includes(fase)) {
      return figlio;
    }
  }
  return null;
}

/** Un elemento è visibile in una fase se ogni <rdg> che lo contiene nomina quella fase. */
export function visibileNellaFase(el, fase) {
  for (let su = el.parentElement; su; su = su.parentElement) {
    if ((su.localName === "rdg" || su.localName === "lem") && !testimoni(su).includes(fase)) return false;
  }
  return true;
}

const MAI = new Set(["note", "lb", "pb", "cb", "fw", "milestone", "anchor", "witDetail"]);

function crea(nome, classe, titolo) {
  const el = document.createElement(nome);
  if (classe) el.className = classe;
  if (titolo) el.title = titolo;
  return el;
}

function descrivi(el, che) {
  const pezzi = [che];
  for (const a of ["place", "rend", "type"]) if (el.getAttribute(a)) pezzi.push(el.getAttribute(a));
  const mano = (el.getAttribute("hand") ?? "").replace(/^#/, "");
  if (mano) pezzi.push("mano " + mano);
  return pezzi.join(" · ");
}

function classeMano(el) {
  const mano = (el.getAttribute("hand") ?? "").replace(/^#/, "");
  return mano ? " mano-" + mano.replace(/[^\w-]/g, "") : "";
}

/**
 * Il contenuto di un nodo TEI nella fase scelta, come frammento di nodi HTML.
 * Il testo del file entra sempre come nodo di testo: niente innerHTML, niente rischi.
 */
export function lezione(nodo, fase, modo = "lettura") {
  const uscita = document.createDocumentFragment();
  for (const figlio of nodo.childNodes) aggiungi(uscita, figlio, fase, modo);
  return uscita;
}

function aggiungi(uscita, nodo, fase, modo) {
  if (nodo.nodeType === 3) { uscita.append(nodo.data); return; }
  if (nodo.nodeType !== 1 || nodo.namespaceURI !== TEI_NS) return;
  const nome = nodo.localName;
  const dentro = () => lezione(nodo, fase, modo);
  if (MAI.has(nome)) return;
  if (nome === "app") {
    const rdg = rdgDellaFase(nodo, fase);
    if (rdg) uscita.append(lezione(rdg, fase, modo));
    return;
  }
  if (nome === "del") {
    if (modo !== "diplomatico") return;
    const del = crea("del", "cassatura" + classeMano(nodo), descrivi(nodo, "cassatura"));
    del.append(dentro());
    uscita.append(del);
    return;
  }
  if (nome === "add") {
    if (modo !== "diplomatico") { uscita.append(dentro()); return; }
    const ins = crea("ins", "aggiunta" + classeMano(nodo), descrivi(nodo, "aggiunta"));
    ins.append(dentro());
    uscita.append(ins);
    return;
  }
  if (nome === "choice") {
    const corr = primo(nodo, "corr") ?? primo(nodo, "reg") ?? primo(nodo, "expan");
    const sic = primo(nodo, "sic") ?? primo(nodo, "orig") ?? primo(nodo, "abbr");
    if (modo === "diplomatico" && sic) {
      const span = crea("span", "sic", corr ? "corretto dal curatore in: " + spazi(corr.textContent) : "sic");
      span.append(lezione(sic, fase, modo));
      uscita.append(span);
    } else if (corr) {
      const span = crea("span", "corr", sic ? "nell'autografo: " + spazi(sic.textContent) : "correzione del curatore");
      span.append(lezione(corr, fase, modo));
      uscita.append(span);
    }
    return;
  }
  if (nome === "space") {
    const quanti = Number(nodo.getAttribute("quantity")) || 3;
    const span = crea("span", "spazio", `spazio bianco lasciato dall'autore (${quanti} ${nodo.getAttribute("unit") ?? "caratteri"})`);
    span.textContent = " ".repeat(Math.min(quanti, 12));
    uscita.append(span);
    return;
  }
  if (nome === "gap") {
    const span = crea("span", "lacuna", "lacuna" + (nodo.getAttribute("reason") ? " · " + nodo.getAttribute("reason") : ""));
    span.textContent = "[…]";
    uscita.append(span);
    return;
  }
  if (nome === "supplied") {
    const span = crea("span", "integrazione", "integrazione del curatore");
    span.append("[", dentro(), "]");
    uscita.append(span);
    return;
  }
  const classi = { unclear: "incerto", retrace: "ripasso", hi: "evidenza", sic: "sic", corr: "corr" };
  if (classi[nome]) {
    const titoli = { unclear: "lettura incerta", retrace: "ripasso", hi: "evidenza grafica", sic: "sic", corr: "correzione" };
    const span = crea("span", classi[nome] + classeMano(nodo), descrivi(nodo, titoli[nome]));
    span.append(dentro());
    uscita.append(span);
    return;
  }
  uscita.append(dentro());   // subst, rdg, seg, name, date... : conta solo il contenuto
}

/**
 * Gli a capo e i rientri del file XML non sono testo: nei nodi di testo ogni sequenza di
 * spazi ASCII diventa uno spazio solo, e si tolgono gli spazi all'inizio e alla fine.
 * (Gli spazi «em» di <space>, che non sono ASCII, restano.)
 */
function pulisci(frammento) {
  const testi = [];
  const raccogli = nodo => {
    for (const figlio of nodo.childNodes) {
      if (figlio.nodeType === 3) testi.push(figlio);
      else raccogli(figlio);
    }
  };
  raccogli(frammento);
  for (const t of testi) t.data = t.data.replace(/[ \t\n\r]+/g, " ");
  for (const t of testi) { t.data = t.data.replace(/^ +/, ""); if (t.data) break; }
  for (const t of testi.reverse()) { t.data = t.data.replace(/ +$/, ""); if (t.data) break; }
  return frammento;
}

function blocco(tipo, n, el, fase, modo) {
  const contenuto = pulisci(lezione(el, fase, modo));
  const testo = spazi(contenuto.textContent);
  const haSpazio = contenuto.querySelector?.(".spazio, .lacuna") != null;
  return { tipo, n, contenuto, testo, vuoto: testo === "" && !haSpazio };
}

/** Il componimento (il <div> del body) a cui appartiene un elemento: il suo @n o la posizione. */
function parteDi(el, body) {
  const div = el.closest("div");
  if (!div) return "1";
  return div.getAttribute("n") ?? String(tutti(body, "div").indexOf(div) + 1);
}

/**
 * Il testo di una fase, diviso in blocchi da mostrare nella pagina.
 * Ogni blocco: { tipo: "titolo" | "verso" | "stacco" | "colophon" | "prosa", n, contenuto, testo, parte }
 * `contenuto` è un frammento di nodi HTML (da aggiungere con append), `testo` la sua stringa,
 * `parte` il componimento (il @n del <div>, o la sua posizione) quando un file ne ha più d'uno.
 * I blocchi vuoti in quella fase (un verso che in quella fase non esiste) non compaiono.
 */
export function testoDellaFase(doc, fase, modo = "lettura") {
  const body = primo(doc, "body");
  const blocchi = [];
  if (!body) return blocchi;
  const stacco = () => {
    if (blocchi.length && blocchi.at(-1).tipo !== "stacco") {
      blocchi.push({ tipo: "stacco", n: null, contenuto: document.createDocumentFragment(), testo: "" });
    }
  };
  const visita = el => {
    if (el.namespaceURI !== TEI_NS || MAI.has(el.localName)) return;
    const nome = el.localName;
    if (nome === "app") {
      const rdg = rdgDellaFase(el, fase);
      if (rdg) for (const figlio of rdg.children) visita(figlio);
      return;
    }
    const tipo = { head: "titolo", l: "verso", ab: "colophon", p: "prosa" }[nome];
    if (tipo) {
      const b = blocco(tipo, el.getAttribute("n"), el, fase, modo);
      if (!b.vuoto) { delete b.vuoto; b.parte = parteDi(el, body); blocchi.push(b); }
      return;
    }
    if ((nome === "lg" && el.parentElement?.localName !== "lg") || nome === "div") stacco();
    for (const figlio of el.children) visita(figlio);
    if (nome === "div") stacco();
  };
  for (const figlio of body.children) visita(figlio);
  while (blocchi.length && blocchi.at(-1).tipo === "stacco") blocchi.pop();
  return blocchi;
}

/** I versi di una fase in modo lettura, come stringhe: [{ n, testo, parte }]. */
export function versiDellaFase(doc, fase) {
  return testoDellaFase(doc, fase, "lettura")
    .filter(b => b.tipo === "verso")
    .map(b => ({ n: b.n, testo: b.testo, parte: b.parte }));
}

/** Dove sta una nota: "v. 3", "titolo", "colophon", "carta" (segnatura) o "generale". */
function dove(nota) {
  if (nota.closest("fw")) return "carta";
  const l = nota.closest("l");
  if (l) return l.getAttribute("n") ? "v. " + l.getAttribute("n") : "verso";
  if (nota.closest("head")) return "titolo";
  if (nota.closest("ab")) return "colophon";
  return "generale";
}

/** Le note del <body> visibili nella fase: [{ dove, tipo, testo }] (tipo = @type, o ""). */
export function noteDellaFase(doc, fase) {
  const body = primo(doc, "body");
  if (!body) return [];
  return tutti(body, "note")
    .filter(nota => visibileNellaFase(nota, fase))
    .map(nota => ({ dove: dove(nota), tipo: nota.getAttribute("type") ?? "", testo: spazi(nota.textContent) }))
    .filter(nota => nota.testo !== "");
}

/**
 * Per la mappa dei versi: le fasi in ordine genetico (quelle di <listWit> senza txt-c,
 * poi txt-c in fondo) e, per ogni verso, lo stato di ogni fase rispetto alla precedente:
 * "base" (prima fase), "uguale", "cambia", "assente" (il verso in quella fase non c'è).
 */
export function variazioni(doc) {
  const tutte = fasiDelDocumento(doc);
  const ordine = [...tutte.filter(f => f.id !== "txt-c"), ...tutte.filter(f => f.id === "txt-c")];
  const versi = ordine.map(f => versiDellaFase(doc, f.id));
  // un verso si riconosce da componimento e numero: in un file con più poesie il v. 1 si ripete
  const chiave = v => `${v.parte}|${v.n}`;
  const testi = versi.map(elenco => new Map(elenco.map(v => [chiave(v), v.testo])));
  const parti = [], chiavi = new Map();
  for (const elenco of versi) {
    for (const v of elenco) {
      if (!parti.includes(v.parte)) parti.push(v.parte);
      if (!chiavi.has(chiave(v))) chiavi.set(chiave(v), v);
    }
  }
  const ordinati = [...chiavi.values()].sort((a, b) =>
    parti.indexOf(a.parte) - parti.indexOf(b.parte) || (Number(a.n) || 0) - (Number(b.n) || 0));
  const righe = ordinati.map(v => ({
    n: parti.length > 1 ? `${v.parte}.${v.n}` : v.n,
    celle: ordine.map((f, i) => {
      const qui = testi[i].get(chiave(v));
      if (qui === undefined) return { fase: f.id, stato: "assente" };
      if (i === 0) return { fase: f.id, stato: "base" };
      return { fase: f.id, stato: qui === testi[i - 1].get(chiave(v)) ? "uguale" : "cambia" };
    }),
  }));
  return { fasi: ordine, righe };
}
