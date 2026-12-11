// Settimana 6 · Ricostruire le fasi
//
// Le funzioni di questo modulo leggono un file TEI codificato con il modello
// dell'edizione degli «Scartafacci» (fasi in <listWit>, apparato senza <lem>,
// @wit, @varSeq) e ricostruiscono il testo di ciascuna fase: in lettura
// (stringhe) e in forma diplomatica (elementi HTML con <del> e <ins>).
//
// Le costanti e le funzioni NON esportate (senza `export`) qui sotto sono aiuti
// già pronti: restano uguali in esercizi.js e puoi usarle.

/** Il namespace TEI. */
export const TEI_NS = "http://www.tei-c.org/ns/1.0";

/** L'id della fase del testo critico (Tc) nel modello dell'edizione. */
export const TESTO_CRITICO = "txt-c";

/** Tutti gli elementi TEI con quel nome dentro `radice`, come array vero. */
function elementi(radice, nome) {
  return Array.from(radice.getElementsByTagNameNS(TEI_NS, nome));
}

/** Spazi, a capo e tabulazioni ridotti a uno spazio solo; via quelli ai bordi. */
function normalizza(testo) {
  return testo.replace(/\s+/g, " ").trim();
}

/** La sigla nella forma normativa (settimana 1): "tb0" → "Tb0". */
function normalizzaSigla(sigla) {
  const pulita = sigla.trim();
  return pulita.slice(0, 1).toUpperCase() + pulita.slice(1);
}

/**
 * Sistema gli spazi dentro un elemento HTML appena costruito (giorno 4):
 * ogni gruppo di spazi e a capo diventa uno spazio solo, senza doppioni fra un
 * pezzo di testo e il successivo, e senza spazi all'inizio e alla fine.
 * Dopo, el.textContent è uguale al testo normalizzato.
 */
function ripulisciSpazi(el) {
  const testi = [];
  function raccogli(nodo) {
    for (const figlio of nodo.childNodes) {
      if (figlio.nodeType === Node.TEXT_NODE) testi.push(figlio);
      else raccogli(figlio);
    }
  }
  raccogli(el);
  let dopoUnoSpazio = true;            // all'inizio: niente spazi iniziali
  for (const t of testi) {
    let s = t.data.replace(/\s+/g, " ");
    if (dopoUnoSpazio) s = s.replace(/^ /, "");
    if (s !== "") dopoUnoSpazio = s.endsWith(" ");
    t.data = s;
  }
  for (let i = testi.length - 1; i >= 0; i--) {   // lo spazio finale
    testi[i].data = testi[i].data.replace(/ $/, "");
    if (testi[i].data !== "") break;
  }
  return el;
}

// ---------------------------------------------------------------- G1

/**
 * Le fasi dichiarate nel file, nell'ordine di <listWit>: un oggetto per ogni
 * <witness>, con
 *   - id: il suo xml:id ("txt-c", "txt-1", ...);
 *   - sigla: il testo prima della prima virgola, in forma normativa
 *     (usa normalizzaSigla, già pronta: "tb0" → "Tb0");
 *   - descrizione: il testo dopo la prima virgola, con gli spazi normalizzati
 *     (usa normalizza); "" se non c'è virgola.
 * Se il file non ha <witness>, restituisce [].
 *
 *   fasi(esempio)[1]  →  { id: "txt-1", sigla: "Tb0", descrizione: "prima stesura" }
 */
export function fasi(doc) {
  return elementi(doc, "witness").map(w => {
    const testo = w.textContent;
    const virgola = testo.indexOf(",");
    return {
      id: w.getAttribute("xml:id"),
      sigla: normalizzaSigla(virgola === -1 ? testo : testo.slice(0, virgola)),
      descrizione: virgola === -1 ? "" : normalizza(testo.slice(virgola + 1)),
    };
  });
}

/**
 * Gli id delle fasi nominate da un <rdg> (o da qualsiasi elemento con @wit),
 * senza "#", nell'ordine in cui compaiono. Senza @wit, o con @wit vuoto: [].
 *
 *   <rdg wit="#txt-1 #txt-2">  →  ["txt-1", "txt-2"]
 *   <rdg wit=" #txt-3   #txt-c ">  →  ["txt-3", "txt-c"]
 */
export function fasiNominate(rdg) {
  const wit = rdg.getAttribute("wit") ?? "";
  return wit.split(/\s+/).filter(p => p !== "").map(p => (p.startsWith("#") ? p.slice(1) : p));
}

/**
 * L'ordine genetico: gli id delle fasi di scrittura, cioè tutte tranne il testo
 * critico (TESTO_CRITICO, "txt-c"), nell'ordine di <listWit>.
 * Riceve l'array prodotto da fasi(doc).
 *
 *   ordineGenetico(fasi(esempio))  →  ["txt-1", "txt-2", "txt-3"]
 */
export function ordineGenetico(elencoFasi) {
  return elencoFasi.map(f => f.id).filter(id => id !== TESTO_CRITICO);
}

/**
 * Controlla un luogo variante (<app>) rispetto alle fasi dichiarate:
 *   - mancanti: gli id delle fasi dichiarate che nessun <rdg> dell'<app> nomina
 *     (nell'ordine di listWit);
 *   - sconosciute: gli id nominati da un <rdg> ma non dichiarati in listWit
 *     (nell'ordine in cui compaiono, senza ripetizioni).
 * Conta solo i <rdg> figli diretti dell'<app>.
 *
 *   un <app> con rdg per #txt-c, #txt-1 e #txt-2, in un file con quattro fasi
 *   →  { mancanti: ["txt-3"], sconosciute: [] }
 */
export function controllaLuogo(app, elencoFasi) {
  const dichiarate = elencoFasi.map(f => f.id);
  const nominate = [];
  for (const figlio of app.children) {
    if (figlio.localName === "rdg") nominate.push(...fasiNominate(figlio));
  }
  const sconosciute = [];
  for (const id of nominate) {
    if (!dichiarate.includes(id) && !sconosciute.includes(id)) sconosciute.push(id);
  }
  return {
    mancanti: dichiarate.filter(id => !nominate.includes(id)),
    sconosciute,
  };
}

// ---------------------------------------------------------------- G2

/**
 * Il <rdg> dell'<app> che nomina la fase `fase` nel suo @wit, oppure null se
 * nessun <rdg> la nomina. Guarda solo i <rdg> figli diretti dell'<app>; se
 * più <rdg> la nominano, restituisce il primo.
 *
 *   rdgDellaFase(appDelV2, "txt-2")  →  <rdg wit="#txt-2" varSeq="2">…</rdg>
 *   rdgDellaFase(appDelV2, "txt-9")  →  null
 */
export function rdgDellaFase(app, fase) {
  for (const figlio of app.children) {
    if (figlio.localName === "rdg" && fasiNominate(figlio).includes(fase)) return figlio;
  }
  return null;
}

/**
 * Il <rdg> da leggere per la fase `fase`, anche quando nessun <rdg> la nomina.
 * `ordine` è l'ordine genetico (ordineGenetico, giorno 1). Regole:
 *   1. se un <rdg> nomina la fase, è quello;
 *   2. se la fase è il testo critico (TESTO_CRITICO), non eredita: null;
 *   3. altrimenti la fase eredita la lezione della fase precedente più vicina,
 *      nell'ordine genetico, che ha un <rdg> in questo <app>;
 *   4. se non ce n'è nessuna (o la fase non è in `ordine`), null: in quella
 *      fase il luogo non esiste ancora.
 *
 *   AuIn1, titolo: nessun rdg per "txt-4"  →  il rdg di "txt-3"
 */
export function rdgPerFase(app, fase, ordine) {
  const proprio = rdgDellaFase(app, fase);
  if (proprio !== null) return proprio;
  if (fase === TESTO_CRITICO) return null;
  const posizione = ordine.indexOf(fase);
  for (let i = posizione - 1; i >= 0; i--) {
    const rdg = rdgDellaFase(app, ordine[i]);
    if (rdg !== null) return rdg;
  }
  return null;
}

/**
 * Le letture (<rdg> figli diretti) dell'<app> in ordine cronologico, in un
 * array nuovo. `ordine` è l'ordine genetico.
 *   - Le letture «genetiche» sono quelle che nominano almeno una fase di `ordine`.
 *     Se TUTTE hanno @varSeq, si ordinano per @varSeq (come numero); se anche una
 *     sola ne è priva, si ordinano per la posizione in `ordine` della prima fase
 *     (la più antica) che nominano.
 *   - Le letture che non nominano fasi di `ordine` (di solito quella del solo
 *     testo critico) vanno in fondo, nell'ordine del file.
 *
 *   titolo di esempio.xml  →  [rdg "#txt-1 #txt-2", rdg "#txt-3", rdg "#txt-c"]
 */
export function lettureInOrdine(app, ordine) {
  const letture = Array.from(app.children).filter(c => c.localName === "rdg");
  const posizione = rdg => {
    const indici = fasiNominate(rdg).map(id => ordine.indexOf(id)).filter(i => i !== -1);
    return indici.length ? Math.min(...indici) : -1;
  };
  const genetiche = letture.filter(r => posizione(r) !== -1);
  const altre = letture.filter(r => posizione(r) === -1);
  const tutteConVarSeq = genetiche.every(r => r.hasAttribute("varSeq"));
  const chiave = tutteConVarSeq ? r => Number(r.getAttribute("varSeq")) : posizione;
  return [...genetiche.toSorted((a, b) => chiave(a) - chiave(b)), ...altre];
}

// ---------------------------------------------------------------- G3

/**
 * Il testo di un nodo (elemento o testo) senza le <note>: una visita ricorsiva
 * che raccoglie i nodi di testo e salta le <note> con tutto il loro contenuto.
 * Il risultato ha gli spazi normalizzati (normalizza).
 * Attenzione: dentro un <app> prende TUTTE le letture, una dopo l'altra.
 *
 *   v. 11 di esempio.xml  →  "ma questa sera è tutta del silenzio"
 */
export function testoSenzaNote(nodo) {
  function visita(n) {
    if (n.nodeType === Node.TEXT_NODE) return n.data;
    if (n.nodeType !== Node.ELEMENT_NODE || n.localName === "note") return "";
    let testo = "";
    for (const figlio of n.childNodes) testo += visita(figlio);
    return testo;
  }
  return normalizza(visita(nodo));
}

/**
 * Il testo di LETTURA di un nodo nella fase `fase` (`ordine`: l'ordine genetico).
 * Visita ricorsiva; per ogni nodo:
 *   - testo: il suo contenuto;
 *   - <app>: si visita solo il <rdg> scelto da rdgPerFase (nessuno: "");
 *   - <del>, <sic>, <note>, <fw>: si saltano (con il contenuto);
 *   - <supplied>: il contenuto fra quadre, "[" + … + "]";
 *   - <space>: "___" (tre trattini bassi);
 *   - <gap>: "[…]";
 *   - ogni altro elemento (<add>, <subst>, <choice>, <corr>, <unclear>,
 *     <retrace>, <hi>, <rdg>, <l>, <lb>…): il testo dei suoi figli.
 * Gli spazi si normalizzano una volta sola, alla fine.
 *
 *   v. 2, "txt-1"  →  "e l'albero nudo tace nella sera;"
 *   v. 8, "txt-3"  →  "il grigio lungo delle cose fer[me]."
 */
export function testoLettura(nodo, fase, ordine) {
  function visita(n) {
    if (n.nodeType === Node.TEXT_NODE) return n.data;
    if (n.nodeType !== Node.ELEMENT_NODE) return "";
    const nome = n.localName;
    if (nome === "app") {
      const rdg = rdgPerFase(n, fase, ordine);
      return rdg === null ? "" : visita(rdg);
    }
    if (["del", "sic", "note", "fw"].includes(nome)) return "";
    if (nome === "space") return "___";
    if (nome === "gap") return "[…]";
    let testo = "";
    for (const figlio of n.childNodes) testo += visita(figlio);
    return nome === "supplied" ? `[${testo}]` : testo;
  }
  return normalizza(visita(nodo));
}

/**
 * Gli elementi <l> che appartengono alla fase `fase`, nell'ordine del file.
 * Si parte dal <body> e si scende ricorsivamente negli elementi figli:
 *   - un <l> si raccoglie (e non si scende dentro);
 *   - una <note> si salta;
 *   - in un <app> si scende solo nel <rdg> scelto da rdgPerFase;
 *   - in ogni altro elemento si scende nei figli.
 * L'ordine genetico si ricava dal documento: ordineGenetico(fasi(doc)).
 * Così funziona anche quando i versi stessi sono dentro i <rdg> (AuIn2_2).
 *
 *   elementiDellaFase(esempio, "txt-1").length  →  12
 */
export function elementiDellaFase(doc, fase) {
  const ordine = ordineGenetico(fasi(doc));
  const versi = [];
  function visita(el) {
    for (const figlio of el.children) {
      const nome = figlio.localName;
      if (nome === "l") versi.push(figlio);
      else if (nome === "app") {
        const rdg = rdgPerFase(figlio, fase, ordine);
        if (rdg !== null) visita(rdg);
      } else if (nome !== "note") visita(figlio);
    }
  }
  const body = elementi(doc, "body")[0];
  if (body) visita(body);
  return versi;
}

/**
 * I versi della fase `fase` come array di oggetti { n, testo }: n è l'attributo
 * @n del <l> (una stringa, o null se manca), testo è il testo di lettura.
 *
 *   versiDellaFase(esempio, "txt-1")[1]  →  { n: "2", testo: "e l'albero nudo tace nella sera;" }
 */
export function versiDellaFase(doc, fase) {
  const ordine = ordineGenetico(fasi(doc));
  return elementiDellaFase(doc, fase).map(l => ({
    n: l.getAttribute("n"),
    testo: testoLettura(l, fase, ordine),
  }));
}

// ---------------------------------------------------------------- G4

/**
 * La forma DIPLOMATICA di un nodo TEI nella fase `fase`: un elemento HTML
 * <span> nuovo (document.createElement), che contiene:
 *   - per un nodo di testo: un nodo di testo uguale (document.createTextNode);
 *   - <app>: <span class="luogo"> con dentro il contenuto del <rdg> scelto
 *     da rdgPerFase (se nessuno, lo span resta vuoto);
 *   - <del>: <del>, <add>: <ins>; se il TEI ha @hand="#pen1", l'elemento HTML
 *     riceve data-mano="pen1" (dataset.mano), senza "#";
 *   - <supplied>: <span class="integrazione"> con il contenuto fra "[" e "]";
 *   - <unclear>: <span class="incerto">;  <retrace>: <span class="ripasso">;
 *   - <sic>: <span class="sic">;  <corr>, <note>, <fw>: niente;
 *   - <space>: <span class="spazio">___</span>;  <gap>: <span class="lacuna">[…]</span>;
 *   - ogni altro elemento (<subst>, <choice>, <hi>, <rdg>, <l>…): solo il suo
 *     contenuto, senza un elemento HTML suo.
 * Alla fine chiama ripulisciSpazi (già pronta) sullo <span> esterno.
 *
 *   v. 2, "txt-2"  →  <span>e <span class="luogo"><del data-mano="pen1">l'albero</del><ins data-mano="pen1">il pioppo</ins></span> nudo tace nella sera;</span>
 */
export function diplomatico(nodo, fase, ordine) {
  const SEMPLICI = { unclear: "incerto", retrace: "ripasso", sic: "sic", supplied: "integrazione" };
  function costruisci(n, dentro) {
    if (n.nodeType === Node.TEXT_NODE) {
      dentro.append(document.createTextNode(n.data));
      return;
    }
    if (n.nodeType !== Node.ELEMENT_NODE) return;
    const nome = n.localName;
    if (["note", "fw", "corr"].includes(nome)) return;
    let nuovo = null;
    let figliDa = n;
    if (nome === "app") {
      nuovo = document.createElement("span");
      nuovo.className = "luogo";
      figliDa = rdgPerFase(n, fase, ordine);
    } else if (nome === "del" || nome === "add") {
      nuovo = document.createElement(nome === "del" ? "del" : "ins");
      const mano = n.getAttribute("hand");
      if (mano) nuovo.dataset.mano = mano.replace("#", "");
    } else if (nome === "space" || nome === "gap") {
      nuovo = document.createElement("span");
      nuovo.className = nome === "space" ? "spazio" : "lacuna";
      nuovo.textContent = nome === "space" ? "___" : "[…]";
      figliDa = null;
    } else if (nome in SEMPLICI) {
      nuovo = document.createElement("span");
      nuovo.className = SEMPLICI[nome];
    }
    const destinazione = nuovo ?? dentro;
    if (nome === "supplied") destinazione.append("[");
    if (figliDa !== null) {
      for (const figlio of figliDa.childNodes) costruisci(figlio, destinazione);
    }
    if (nome === "supplied") destinazione.append("]");
    if (nuovo !== null) dentro.append(nuovo);
  }
  const span = document.createElement("span");
  costruisci(nodo, span);
  return ripulisciSpazi(span);
}

/**
 * Confronta due fasi verso per verso, abbinando i versi per @n. Restituisce
 * solo i versi in cui il testo di lettura è diverso, come { n, a, b }: a è il
 * testo nella fase `faseA`, b nella fase `faseB`; se un verso manca in una
 * delle due fasi, il suo testo è null. L'ordine è quello dei versi di `faseA`,
 * seguiti dai versi che esistono solo in `faseB`.
 *
 *   confronta(esempio, "txt-2", "txt-3")
 *   →  [{ n: "3", a: "dalla cascina un lume si dichiara", b: "dalla cascina un lume si rivela" },
 *       { n: "12", a: "e della mano che non sa scrivere.", b: "e di una mano che non scrive più." }]
 */
export function confronta(doc, faseA, faseB) {
  const versiA = versiDellaFase(doc, faseA);
  const versiB = versiDellaFase(doc, faseB);
  const testoB = new Map(versiB.map(v => [v.n, v.testo]));
  const testoA = new Map(versiA.map(v => [v.n, v.testo]));
  const differenze = [];
  for (const v of versiA) {
    const b = testoB.has(v.n) ? testoB.get(v.n) : null;
    if (b !== v.testo) differenze.push({ n: v.n, a: v.testo, b });
  }
  for (const v of versiB) {
    if (!testoA.has(v.n)) differenze.push({ n: v.n, a: null, b: v.testo });
  }
  return differenze;
}

/**
 * La storia di un verso attraverso le fasi: si prendono le fasi nell'ordine
 * genetico e poi il testo critico (se è dichiarato), e per ciascuna il testo
 * del verso con @n uguale a `n` (null se in quella fase il verso non c'è).
 * Le fasi consecutive con lo stesso testo si raggruppano in un solo oggetto
 * { fasi, testo }, dove fasi è l'array delle loro SIGLE.
 *
 *   storiaDelVerso(esempio, "12")
 *   →  [{ fasi: ["Tb0", "Tb1"], testo: "e della mano che non sa scrivere." },
 *       { fasi: ["T1", "Tc"], testo: "e di una mano che non scrive più." }]
 */
export function storiaDelVerso(doc, n) {
  const elenco = fasi(doc);
  const sequenza = ordineGenetico(elenco);
  if (elenco.some(f => f.id === TESTO_CRITICO)) sequenza.push(TESTO_CRITICO);
  const storia = [];
  for (const id of sequenza) {
    const verso = versiDellaFase(doc, id).find(v => v.n === n);
    const testo = verso ? verso.testo : null;
    const sigla = elenco.find(f => f.id === id).sigla;
    const ultimo = storia.at(-1);
    if (ultimo && ultimo.testo === testo) ultimo.fasi.push(sigla);
    else storia.push({ fasi: [sigla], testo });
  }
  return storia;
}

// ---------------------------------------------------------------- G5

/** Il <head> del componimento: il primo <head> del body il cui genitore contiene dei versi. */
function intestazione(doc) {
  return elementi(doc, "head").find(h => h.parentElement && elementi(h.parentElement, "l").length > 0) ?? null;
}

/**
 * Il titolo del componimento nella fase `fase`: il testo di lettura (testoLettura)
 * del suo <head>. Per trovare il <head> usa intestazione(doc), già pronta (gli
 * specimen hanno un primo <head> che contiene solo la segnatura <fw>).
 * Se il file non ha un <head> del componimento: "".
 *
 *   titoloDellaFase(esempio, "txt-1")  →  "Nebbia"
 *   titoloDellaFase(esempio, "txt-3")  →  "Novembre"
 */
export function titoloDellaFase(doc, fase) {
  const head = intestazione(doc);
  if (head === null) return "";
  return testoLettura(head, fase, ordineGenetico(fasi(doc)));
}

/**
 * Le note che valgono per un elemento (un <l>, un <head>) nella fase `fase`:
 * le <note> che contiene, ma, dentro un <app>, solo quelle del <rdg> scelto per
 * la fase (rdgPerFase) e quelle figlie dell'<app> stesso. Ogni nota diventa
 * { tipo, testo }: tipo è @type ("" se manca), testo è il textContent normalizzato.
 * Le note dentro una nota non si contano a parte.
 *
 *   notePerFase(v6, "txt-1", ordine)
 *   →  [{ tipo: "critical", testo: "Nella prima stesura l'aggettivo manca: resta uno spazio bianco, colmato poi con «buono»." }]
 */
export function notePerFase(el, fase, ordine) {
  const note = [];
  function visita(genitore) {
    for (const figlio of genitore.children) {
      const nome = figlio.localName;
      if (nome === "note") {
        note.push({ tipo: figlio.getAttribute("type") ?? "", testo: normalizza(figlio.textContent) });
      } else if (nome === "rdg") {
        if (figlio === rdgPerFase(genitore, fase, ordine)) visita(figlio);
      } else {
        visita(figlio);
      }
    }
  }
  visita(el);
  return note;
}

/**
 * Mostra una fase dentro `contenitore` (un elemento HTML), cancellando quello
 * che conteneva prima (replaceChildren). Aggiunge:
 *   1. un <h2> con il titolo della fase (titoloDellaFase);
 *   2. un <ol class="versi"> con un <li> per ogni verso della fase
 *      (elementiDellaFase), con data-n uguale a @n del <l>; dentro il <li>:
 *      - se modo è "lettura": il testo di lettura (testoLettura, come testo);
 *      - se modo è "diplomatico": l'elemento prodotto da diplomatico;
 *   3. in ogni <li> che ha delle note (notePerFase), dopo il verso, un
 *      <small class="nota"> per ogni nota, con il testo della nota.
 *
 *   mostraFase(div, esempio, "txt-1", "lettura")  →  div con un <h2> e 12 <li>
 */
export function mostraFase(contenitore, doc, fase, modo = "lettura") {
  const ordine = ordineGenetico(fasi(doc));
  const titolo = document.createElement("h2");
  titolo.textContent = titoloDellaFase(doc, fase);
  const elenco = document.createElement("ol");
  elenco.className = "versi";
  for (const l of elementiDellaFase(doc, fase)) {
    const li = document.createElement("li");
    li.dataset.n = l.getAttribute("n") ?? "";
    if (modo === "diplomatico") li.append(diplomatico(l, fase, ordine));
    else li.append(testoLettura(l, fase, ordine));
    for (const nota of notePerFase(l, fase, ordine)) {
      const small = document.createElement("small");
      small.className = "nota";
      small.textContent = nota.testo;
      li.append(small);
    }
    elenco.append(li);
  }
  contenitore.replaceChildren(titolo, elenco);
}
