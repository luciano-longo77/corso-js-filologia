// Settimana 3 · La pagina web e il DOM
// (in soluzioni.js le soluzioni di riferimento: guardale dopo aver finito,
// o dopo 20 minuti bloccato; in esercizi.js le stesse funzioni da scrivere).
//
// Le funzioni dei giorni successivi usano quelle dei giorni precedenti:
// voceElenco (G3) usa creaElemento, descrizione e fasiElemento;
// avviaRicerca (G5) usa filtraCatalogo, mostraVoci e conta.
//
// Le pagine catalogo.html e scheda.html di questa cartella importano le tue
// funzioni da esercizi.js: man mano che le scrivi, le pagine si accendono.

// ---------------------------------------------------------------- G1

/**
 * Il testo del primo elemento che corrisponde al selettore CSS, cercato dentro
 * `radice`, senza gli spazi all'inizio e alla fine. Se nessun elemento
 * corrisponde, restituisce null (non una stringa vuota).
 *
 *   testoDi(radice, ".scheda .titolo")   →  "Un triste canto, un dolce e triste canto"
 *   testoDi(radice, "#nessuno")          →  null
 */
export function testoDi(radice, selettore) {
  const el = radice.querySelector(selettore);
  if (el === null) {
    return null;
  }
  return el.textContent.trim();
}

/**
 * Quante schede ci sono dentro `radice`: le schede sono gli elementi con la
 * classe "scheda" (a qualsiasi profondità). Se non ce n'è nessuna, 0.
 *
 *   contaSchede(radice)  →  3
 */
export function contaSchede(radice) {
  return radice.querySelectorAll(".scheda").length;
}

/**
 * I titoli delle schede, in ordine: il testo (senza spazi ai lati) di ogni
 * elemento con classe "titolo" che sta dentro un elemento con classe "scheda".
 * Una scheda senza titolo non aggiunge niente; nessuna scheda: array vuoto.
 *
 *   titoli(radice)  →  ["Un triste canto, un dolce e triste canto", "Amore", "Novembre"]
 */
export function titoli(radice) {
  const risultato = [];
  for (const el of radice.querySelectorAll(".scheda .titolo")) {
    risultato.push(el.textContent.trim());
  }
  return risultato;
}

/**
 * Gli identificatori delle schede, in ordine: il valore dell'attributo
 * data-id di ogni elemento con classe "scheda", letto con getAttribute.
 * Le schede senza data-id si saltano.
 *
 *   idSchede(radice)  →  ["AuIn1", "AuIn2", "Esempio1"]
 */
export function idSchede(radice) {
  const risultato = [];
  for (const scheda of radice.querySelectorAll(".scheda")) {
    const id = scheda.getAttribute("data-id");
    if (id !== null) {
      risultato.push(id);
    }
  }
  return risultato;
}

// ---------------------------------------------------------------- G2

/**
 * Come il browser risolve un percorso relativo: restituisce l'indirizzo completo
 * (una stringa) che si ottiene leggendo `percorso` a partire dalla pagina `pagina`.
 * Usa new URL(percorso, pagina) e la sua proprietà href.
 *
 *   risolvi("./esercizi.js", "http://localhost:8000/moduli/03-la-pagina/catalogo.html")
 *     →  "http://localhost:8000/moduli/03-la-pagina/esercizi.js"
 *   risolvi("../../dati/catalogo.js", "http://localhost:8000/moduli/03-la-pagina/catalogo.html")
 *     →  "http://localhost:8000/dati/catalogo.js"
 */
export function risolvi(percorso, pagina) {
  return new URL(percorso, pagina).href;
}

/**
 * Un numero seguito dalla parola giusta, al singolare se il numero è 1,
 * al plurale negli altri casi (anche 0).
 *
 *   conta(18, "verso", "versi")  →  "18 versi"
 *   conta(1, "verso", "versi")   →  "1 verso"
 *   conta(0, "luogo", "luoghi")  →  "0 luoghi"
 */
export function conta(n, singolare, plurale) {
  if (n === 1) {
    return `${n} ${singolare}`;
  }
  return `${n} ${plurale}`;
}

/**
 * L'etichetta breve di una voce del catalogo: l'id, un punto in mezzo
 * (« · », con uno spazio per parte) e il titolo.
 *
 *   etichetta({ id: "AuIn2", titolo: "Amore", ... })  →  "AuIn2 · Amore"
 */
export function etichetta(voce) {
  return `${voce.id} · ${voce.titolo}`;
}

/**
 * La riga descrittiva di una voce: data, collocazione, versi e luoghi varianti,
 * separati da « · ». Versi e luoghi si scrivono con conta, quindi al singolare
 * quando sono 1.
 *
 *   descrizione(voce di AuIn2)
 *     →  "28 gennaio 1931 · Busta II, fascicolo 4,2 · 18 versi · 6 luoghi varianti"
 *   con versi 1 e luoghi 1  →  "... · 1 verso · 1 luogo variante"
 */
export function descrizione(voce) {
  const versi = conta(voce.versi, "verso", "versi");
  const luoghi = conta(voce.luoghi, "luogo variante", "luoghi varianti");
  return `${voce.data} · ${voce.collocazione} · ${versi} · ${luoghi}`;
}

// ---------------------------------------------------------------- G3

/**
 * Crea un elemento HTML nuovo (non ancora nella pagina) con il nome `tag`.
 * Se `testo` non è vuoto, diventa il suo textContent (testo semplice: un "<"
 * resta un carattere, non diventa un tag). Se `classe` non è vuota, l'elemento
 * riceve quella classe.
 *
 *   creaElemento("span", "Amore", "titolo")  →  <span class="titolo">Amore</span>
 *   creaElemento("li")                       →  <li></li>
 */
export function creaElemento(tag, testo = "", classe = "") {
  const el = document.createElement(tag);
  if (testo !== "") {
    el.textContent = testo;
  }
  if (classe !== "") {
    el.classList.add(classe);
  }
  return el;
}

/**
 * Le sigle delle fasi come elemento: uno <span class="fasi"> che contiene, per
 * ogni fase, un <abbr> con la sigla come testo e l'id della fase nell'attributo
 * title. Fra un <abbr> e l'altro, il testo ", ". Nessuna fase: lo span vuoto.
 *
 *   fasiElemento([{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" }])
 *     →  <span class="fasi"><abbr title="txt-c">Tc</abbr>, <abbr title="txt-1">Tb0</abbr></span>
 */
export function fasiElemento(fasi) {
  const span = creaElemento("span", "", "fasi");
  for (const fase of fasi) {
    if (span.children.length > 0) {
      span.append(", ");
    }
    const abbr = creaElemento("abbr", fase.sigla);
    abbr.setAttribute("title", fase.id);
    span.append(abbr);
  }
  return span;
}

/**
 * La voce di elenco di un componimento: un <li class="scheda"> con l'attributo
 * data-id uguale all'id della voce, e dentro, in quest'ordine:
 *   - <span class="titolo"> con il titolo;
 *   - <span class="dettagli"> con la descrizione (la funzione del giorno 2);
 *   - lo <span class="fasi"> di fasiElemento.
 * Se la voce ha didattico: true, il <li> ha anche la classe "didattico".
 * Tutto il testo entra come testo, mai come HTML.
 *
 *   voceElenco(voce di AuIn2)  →  <li class="scheda" data-id="AuIn2"><span class="titolo">Amore</span>...</li>
 */
export function voceElenco(voce) {
  const li = creaElemento("li", "", "scheda");
  li.setAttribute("data-id", voce.id);
  if (voce.didattico) {
    li.classList.add("didattico");
  }
  li.append(
    creaElemento("span", voce.titolo, "titolo"),
    creaElemento("span", descrizione(voce), "dettagli"),
    fasiElemento(voce.fasi),
  );
  return li;
}

/**
 * L'elenco completo: un <ul class="catalogo"> con una voceElenco per ogni voce
 * del catalogo, nello stesso ordine. Catalogo vuoto: un <ul> vuoto.
 *
 *   elencoCatalogo(CATALOGO)  →  <ul class="catalogo"><li class="scheda" data-id="AuIn1">...</li>...</ul>
 */
export function elencoCatalogo(catalogo) {
  const ul = creaElemento("ul", "", "catalogo");
  for (const voce of catalogo) {
    ul.append(voceElenco(voce));
  }
  return ul;
}

// ---------------------------------------------------------------- G4

/**
 * Collega un pulsante a un altro elemento: a ogni clic sul pulsante, la classe
 * `classe` del bersaglio si accende se è spenta e si spegne se è accesa.
 * Non restituisce niente.
 *
 *   alterna(pulsante, note)   // clic: note ha la classe "nascosto"; altro clic: non ce l'ha più
 */
export function alterna(pulsante, bersaglio, classe = "nascosto") {
  pulsante.addEventListener("click", () => {
    bersaglio.classList.toggle(classe);
  });
}

/**
 * Anteprima di un puntatore: mentre si scrive nel campo (evento "input"),
 * `uscita` mostra il valore del campo, senza spazi ai lati, preceduto da "#".
 * Se il campo è vuoto (o ha solo spazi), `uscita` resta vuota.
 *
 *   scrivo "txt-2"  →  uscita.textContent === "#txt-2"
 *   cancello tutto  →  uscita.textContent === ""
 */
export function collegaCampo(campo, uscita) {
  campo.addEventListener("input", () => {
    const valore = campo.value.trim();
    uscita.textContent = valore === "" ? "" : `#${valore}`;
  });
}

/**
 * Un menu a tendina (<select>) le cui opzioni hanno come value gli id del
 * catalogo. Quando la scelta cambia (evento "change"), `uscita` mostra
 * l'etichetta (giorno 2) della voce scelta; se nessuna voce ha quell'id,
 * `uscita` resta vuota. Mostra subito anche la scelta iniziale, senza
 * aspettare il primo cambiamento.
 *
 *   scelgo "AuIn2"  →  uscita.textContent === "AuIn2 · Amore"
 */
export function mostraScelta(selettore, uscita, catalogo) {
  function aggiorna() {
    const voce = catalogo.find(v => v.id === selettore.value);
    uscita.textContent = voce ? etichetta(voce) : "";
  }
  aggiorna();
  selettore.addEventListener("change", aggiorna);
}

/**
 * Delega degli eventi: un solo ascoltatore di "click" sul `contenitore`, che
 * contiene dei pulsanti con l'attributo data-fase (per esempio data-fase="txt-1").
 * Quando si clicca su un pulsante, o su qualcosa dentro un pulsante:
 *   - quel pulsante riceve la classe "attiva" e tutti gli altri la perdono;
 *   - `uscita` mostra il valore del suo data-fase (letto con dataset).
 * Un clic nel contenitore ma fuori dai pulsanti non cambia niente.
 *
 *   clic su <button data-fase="txt-2">  →  uscita.textContent === "txt-2"
 */
export function selezionaFase(contenitore, uscita) {
  contenitore.addEventListener("click", evento => {
    const pulsante = evento.target.closest("[data-fase]");
    if (pulsante === null) {
      return;
    }
    for (const altro of contenitore.querySelectorAll("[data-fase]")) {
      altro.classList.remove("attiva");
    }
    pulsante.classList.add("attiva");
    uscita.textContent = pulsante.dataset.fase;
  });
}

// ---------------------------------------------------------------- G5

/**
 * La voce corrisponde alla ricerca? La ricerca, senza spazi ai lati e senza
 * badare a maiuscole e minuscole, deve comparire nell'id, nel titolo, nella
 * data o nella collocazione. Una ricerca vuota (o di soli spazi) corrisponde
 * a tutto.
 *
 *   corrisponde(voce di AuIn2, "amore")  →  true
 *   corrisponde(voce di AuIn2, " 1931 ") →  true
 *   corrisponde(voce di AuIn2, "nuvola") →  false
 */
export function corrisponde(voce, ricerca) {
  const cercato = ricerca.trim().toLowerCase();
  if (cercato === "") {
    return true;
  }
  const campi = [voce.id, voce.titolo, voce.data, voce.collocazione];
  return campi.some(campo => campo.toLowerCase().includes(cercato));
}

/**
 * Le voci del catalogo che corrispondono alla ricerca, nell'ordine originale.
 * Il catalogo ricevuto non si modifica.
 *
 *   filtraCatalogo(CATALOGO, "1932")  →  [voce di AuIn1, voce di AuIn5, voce di Esempio1]
 */
export function filtraCatalogo(catalogo, ricerca) {
  return catalogo.filter(voce => corrisponde(voce, ricerca));
}

/**
 * Mostra le voci dentro l'elenco `elenco` (un <ul> già nella pagina): prima
 * lo svuota, poi aggiunge una voceElenco per ogni voce. Se le voci sono zero,
 * aggiunge invece un solo <li class="vuoto"> con il testo
 * "Nessun componimento corrisponde alla ricerca."
 * Restituisce il numero di voci mostrate (0 nel caso vuoto).
 *
 *   mostraVoci(ul, filtraCatalogo(CATALOGO, "amore"))  →  1
 */
export function mostraVoci(elenco, voci) {
  elenco.replaceChildren();
  if (voci.length === 0) {
    elenco.append(creaElemento("li", "Nessun componimento corrisponde alla ricerca.", "vuoto"));
    return 0;
  }
  for (const voce of voci) {
    elenco.append(voceElenco(voce));
  }
  return voci.length;
}

/**
 * Accende la ricerca: mostra subito tutto il catalogo nell'elenco, e da quel
 * momento, a ogni "input" nel campo, mostra solo le voci che corrispondono a
 * ciò che c'è scritto. Ogni volta il contatore dice quante voci si vedono
 * su quante in tutto, con conta:
 *   "7 componimenti su 7", "1 componimento su 7", "0 componimenti su 7".
 *
 *   avviaRicerca(campo, ul, contatore, CATALOGO)
 */
export function avviaRicerca(campo, elenco, contatore, catalogo) {
  function aggiorna() {
    const voci = filtraCatalogo(catalogo, campo.value);
    const n = mostraVoci(elenco, voci);
    contatore.textContent = `${conta(n, "componimento", "componimenti")} su ${catalogo.length}`;
  }
  aggiorna();
  campo.addEventListener("input", aggiorna);
}
