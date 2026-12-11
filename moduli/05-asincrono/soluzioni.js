// Settimana 5 · Caricare i file: fetch e async — soluzioni di riferimento.
//
// Guardale dopo aver finito un giorno, o dopo 20 minuti bloccato.
// Le funzioni dei giorni successivi usano quelle dei giorni precedenti:
// per esempio caricaTEI (giorno 4) usa caricaTesto (giorno 3), e la pagina
// corpus.html usa le funzioni dei giorni 3, 4 e 5.

// ---------------------------------------------------------------- G1

/**
 * L'archivio finto dei giorni 1 e 2: per ogni collocazione (come nel catalogo),
 * gli id dei componimenti che il fascicolo contiene. È già pronto: non modificarlo.
 */
export const ARCHIVIO = {
  "Busta II, fascicolo 4,1": ["AuIn1"],
  "Busta II, fascicolo 4,2": ["AuIn2", "AuIn2_2"],
  "Busta II, fascicolo 4,3": ["AuIn3"],
  "Busta II, fascicolo 4,4": ["AuIn4"],
  "Busta II, fascicolo 4,5": ["AuIn5"],
};

/**
 * Già pronta (non è un esercizio): chiede un fascicolo all'archivio finto.
 * Non risponde subito: dopo 20 millisecondi chiama callback(errore, contenuto).
 * - se il fascicolo esiste: callback(null, ["AuIn2", "AuIn2_2"]);
 * - se non esiste: callback(new Error("fascicolo non trovato: ..."), null).
 */
function richiediFascicolo(collocazione, callback) {
  setTimeout(() => {
    const contenuto = ARCHIVIO[collocazione];
    if (contenuto === undefined) {
      callback(new Error(`fascicolo non trovato: ${collocazione}`), null);
    } else {
      callback(null, contenuto);
    }
  }, 20);
}

/**
 * Un esercizio «a mente». Che cosa stampa questo codice, e in quale ordine?
 *
 *   console.log("Tc");
 *   setTimeout(() => console.log("Tb0"), 20);
 *   setTimeout(() => console.log("Tb1"), 0);
 *   console.log("T1");
 *
 * Restituisci l'array delle quattro stringhe nell'ordine in cui compaiono
 * nella console, per esempio ["Tb0", "Tb1", "T1", "Tc"] (che è sbagliato).
 */
export function ordineDelleStampe() {
  return ["Tc", "T1", "Tb1", "Tb0"];
}

/**
 * «Riproduce» le fasi una dopo l'altra, come in un'animazione: chiama
 * mostra(sigla, indice) per ogni sigla, la prima dopo 0 millisecondi, la seconda
 * dopo `intervallo` millisecondi, la terza dopo 2 × intervallo, e così via.
 * Alla fine, a intervallo × (numero delle sigle) millisecondi, chiama
 * fine(numero delle sigle). Non restituisce niente.
 * Nessuna chiamata deve avvenire subito: tutte passano da setTimeout.
 *
 *   riproduciFasi(["Tb0", "Tb1", "T1"], 500, (s, i) => console.log(i, s), n => console.log("fine", n))
 *   stampa: 0 Tb0 (subito dopo), 1 Tb1 (dopo mezzo secondo), 2 T1 (dopo un secondo), fine 3
 */
export function riproduciFasi(sigle, intervallo, mostra, fine = () => {}) {
  for (let i = 0; i < sigle.length; i++) {
    setTimeout(() => mostra(sigle[i], i), intervallo * i);
  }
  setTimeout(() => fine(sigle.length), intervallo * sigle.length);
}

/**
 * Chiede all'archivio due fascicoli, uno dopo l'altro, con richiediFascicolo
 * (già pronta qui sopra): il secondo si chiede solo quando è arrivato il primo.
 * Alla fine chiama callback(null, [contenuto del primo, contenuto del secondo]).
 * Se una richiesta fallisce, chiama callback(errore, null) con l'errore ricevuto
 * e non fa altro (se fallisce il primo, il secondo non si chiede).
 * La callback va chiamata una volta sola.
 *
 *   richiediDue("Busta II, fascicolo 4,1", "Busta II, fascicolo 4,2", (errore, risultato) => ...)
 *   → la callback riceve null e [["AuIn1"], ["AuIn2", "AuIn2_2"]]
 */
export function richiediDue(primo, secondo, callback) {
  richiediFascicolo(primo, (errore1, contenuto1) => {
    if (errore1) {
      callback(errore1, null);
      return;
    }
    richiediFascicolo(secondo, (errore2, contenuto2) => {
      if (errore2) {
        callback(errore2, null);
        return;
      }
      callback(null, [contenuto1, contenuto2]);
    });
  });
}

// ---------------------------------------------------------------- G2

/**
 * Restituisce una promessa che si mantiene (senza valore) dopo `ms` millisecondi.
 * Serve per aspettare dentro una funzione async:  await aspetta(500);
 *
 *   await aspetta(100)   → dopo un decimo di secondo, undefined
 */
export function aspetta(ms) {
  return new Promise(risolvi => setTimeout(risolvi, ms));
}

/**
 * La versione «a promessa» di richiediFascicolo: restituisce una promessa che
 * si mantiene con il contenuto del fascicolo, oppure viene rifiutata con l'errore
 * dell'archivio se il fascicolo non esiste.
 *
 *   await chiediFascicolo("Busta II, fascicolo 4,2")   → ["AuIn2", "AuIn2_2"]
 *   await chiediFascicolo("Busta IX")                   → Error: fascicolo non trovato: Busta IX
 */
export function chiediFascicolo(collocazione) {
  return new Promise((risolvi, rifiuta) => {
    richiediFascicolo(collocazione, (errore, contenuto) => {
      if (errore) {
        rifiuta(errore);
      } else {
        risolvi(contenuto);
      }
    });
  });
}

/**
 * Lo stesso lavoro di richiediDue (giorno 1), con async/await e chiediFascicolo:
 * chiede il primo fascicolo, poi il secondo, e restituisce [contenuto1, contenuto2].
 * Se un fascicolo non esiste, l'errore passa a chi ha chiamato (la promessa viene rifiutata).
 *
 *   await chiediDue("Busta II, fascicolo 4,1", "Busta II, fascicolo 4,3")
 *   → [["AuIn1"], ["AuIn3"]]
 */
export async function chiediDue(primo, secondo) {
  const contenuto1 = await chiediFascicolo(primo);
  const contenuto2 = await chiediFascicolo(secondo);
  return [contenuto1, contenuto2];
}

/**
 * Chiede all'archivio, uno dopo l'altro, tutti i fascicoli dell'array `collocazioni`
 * e conta i componimenti trovati. Un fascicolo che non esiste non ferma il lavoro:
 * la sua collocazione finisce nell'elenco `mancanti` (usa try/catch).
 * Restituisce { componimenti: numero totale, mancanti: [collocazioni non trovate] }.
 *
 *   await contaComponimenti(["Busta II, fascicolo 4,2", "Busta IX", "Busta II, fascicolo 4,5"])
 *   → { componimenti: 3, mancanti: ["Busta IX"] }
 */
export async function contaComponimenti(collocazioni) {
  let componimenti = 0;
  const mancanti = [];
  for (const collocazione of collocazioni) {
    try {
      const contenuto = await chiediFascicolo(collocazione);
      componimenti += contenuto.length;
    } catch (errore) {
      mancanti.push(collocazione);
    }
  }
  return { componimenti, mancanti };
}

// ---------------------------------------------------------------- G3

/**
 * Carica un file con fetch e ne restituisce il contenuto come stringa.
 * Se il server risponde con un errore (risposta.ok è false), lancia un Error
 * il cui messaggio contiene l'indirizzo e il codice di stato, così:
 *   "impossibile caricare <indirizzo>: HTTP 404"
 * Gli errori di rete (fetch stesso che fallisce) li lascia passare così come sono.
 *
 *   await caricaTesto(".../dati/esempio.xml")      → "<?xml version=\"1.0\" ..."
 *   await caricaTesto(".../dati/non-esiste.xml")   → Error: impossibile caricare .../dati/non-esiste.xml: HTTP 404
 */
export async function caricaTesto(url) {
  const risposta = await fetch(url);
  if (!risposta.ok) {
    throw new Error(`impossibile caricare ${url}: HTTP ${risposta.status}`);
  }
  return await risposta.text();
}

/**
 * Come caricaTesto, ma per un file JSON: restituisce i dati già trasformati in
 * valori JavaScript (array, oggetti...). Stesso errore di caricaTesto se !ok;
 * se il file non è JSON valido, lascia passare il SyntaxError.
 *
 *   (await caricaJSON(".../dati/catalogo.json")).length   → 7
 */
export async function caricaJSON(url) {
  const testo = await caricaTesto(url);
  return JSON.parse(testo);
}

/**
 * Prova a caricare un file e dice com'è andata, senza mai lanciare errori.
 * Restituisce sempre un oggetto con tre proprietà, esito, status e testo:
 * - file caricato:         { esito: "caricato", status: 200, testo: "...il contenuto..." }
 * - il server ha risposto con un errore (404, 500...):
 *                          { esito: "errore-http", status: 404, testo: null }
 * - fetch è fallito (nessuna risposta: rete, indirizzo irraggiungibile):
 *                          { esito: "errore-rete", status: null, testo: null }
 */
export async function diagnosi(url) {
  let risposta;
  try {
    risposta = await fetch(url);
  } catch (errore) {
    return { esito: "errore-rete", status: null, testo: null };
  }
  if (!risposta.ok) {
    return { esito: "errore-http", status: risposta.status, testo: null };
  }
  return { esito: "caricato", status: risposta.status, testo: await risposta.text() };
}

// ---------------------------------------------------------------- G4

/**
 * Carica un file TEI e restituisce il documento (Document) costruito da DOMParser.
 * Usa caricaTesto (quindi un 404 lancia lo stesso errore). Se il file non è XML
 * ben formato, lancia un Error con il messaggio "<indirizzo>: XML non ben formato".
 *
 *   (await caricaTEI(".../dati/esempio.xml")).documentElement.getAttribute("xml:id")   → "Esempio1"
 *   await caricaTEI(".../dati/esempio-rotto.xml")   → Error: .../dati/esempio-rotto.xml: XML non ben formato
 */
export async function caricaTEI(url) {
  const testo = await caricaTesto(url);
  const doc = new DOMParser().parseFromString(testo, "application/xml");
  if (doc.querySelector("parsererror") !== null) {
    throw new Error(`${url}: XML non ben formato`);
  }
  return doc;
}

/**
 * Dal catalogo (array di voci con la proprietà `file`) all'array degli indirizzi
 * completi dei file, come stringhe, risolti a partire dall'indirizzo `base`
 * (la cartella che li contiene) con new URL(...).href. Non carica niente.
 *
 *   indirizziDelCorpus([{ file: "AuIn1.public.xml" }], "http://localhost:8000/dati/")
 *   → ["http://localhost:8000/dati/AuIn1.public.xml"]
 */
export function indirizziDelCorpus(catalogo, base) {
  return catalogo.map(voce => new URL(voce.file, base).href);
}

/**
 * Carica insieme (in parallelo) tutti i file TEI dell'array `urls` con caricaTEI e
 * Promise.all. Restituisce l'array dei documenti, nello stesso ordine degli indirizzi.
 * Se anche un solo file non si carica, la promessa viene rifiutata con quell'errore.
 *
 *   (await caricaTutti([urlA, urlB])).length   → 2
 */
export async function caricaTutti(urls) {
  return await Promise.all(urls.map(url => caricaTEI(url)));
}

/**
 * Carica insieme tutti i file TEI dell'array `urls` con caricaTEI e
 * Promise.allSettled, e separa i riusciti dai falliti. Non lancia mai.
 * Restituisce { caricati, errori }, nell'ordine degli indirizzi:
 *   caricati: [{ url, doc }]        un oggetto per ogni file caricato;
 *   errori:   [{ url, messaggio }]  un oggetto per ogni file fallito,
 *                                   con il messaggio dell'errore.
 *
 *   await caricaCorpus([urlEsempio, urlRotto])
 *   → { caricati: [{ url: urlEsempio, doc: #documento <TEI> }],
 *       errori: [{ url: urlRotto, messaggio: "...: XML non ben formato" }] }
 */
export async function caricaCorpus(urls) {
  const esiti = await Promise.allSettled(urls.map(url => caricaTEI(url)));
  const caricati = [];
  const errori = [];
  for (let i = 0; i < esiti.length; i++) {
    if (esiti[i].status === "fulfilled") {
      caricati.push({ url: urls[i], doc: esiti[i].value });
    } else {
      errori.push({ url: urls[i], messaggio: esiti[i].reason.message });
    }
  }
  return { caricati, errori };
}

// ---------------------------------------------------------------- G5

/**
 * La scheda di un file TEI caricato: un oggetto con
 *   id:     l'xml:id dell'elemento radice;
 *   titolo: il testo del primo <title> dentro <titleStmt>, senza spazi ai lati;
 *   fasi:   quanti <witness> ci sono (le fasi dichiarate in listWit);
 *   versi:  quanti <l> ci sono;
 *   luoghi: quanti <app> ci sono (i luoghi d'apparato).
 *
 *   riassumiTEI(documento di esempio.xml)
 *   → { id: "Esempio1", titolo: "Novembre", fasi: 4, versi: 12, luoghi: 7 }
 */
export function riassumiTEI(doc) {
  return {
    id: doc.documentElement.getAttribute("xml:id"),
    titolo: doc.querySelector("titleStmt title").textContent.trim(),
    fasi: doc.querySelectorAll("witness").length,
    versi: doc.querySelectorAll("l").length,
    luoghi: doc.querySelectorAll("app").length,
  };
}

/**
 * Esegue un caricamento mostrando lo stato in un elemento della pagina.
 * `compito` è una funzione async senza argomenti (per esempio () => caricaJSON(url)).
 * - Subito, prima di aspettare: elemento.dataset.stato = "caricamento",
 *   testo "Caricamento…" e attributo aria-busy="true".
 * - Se il compito riesce: dataset.stato = "pronto", testo vuoto "",
 *   e restituisce il risultato del compito.
 * - Se il compito lancia un errore: dataset.stato = "errore",
 *   testo "Errore: " seguito dal messaggio dell'errore, e restituisce null.
 * - In tutti e due i casi, alla fine (finally) toglie l'attributo aria-busy.
 *
 *   await caricaConStato(p, () => caricaJSON(url))   → i dati; p.dataset.stato === "pronto"
 */
export async function caricaConStato(elemento, compito) {
  elemento.dataset.stato = "caricamento";
  elemento.textContent = "Caricamento…";
  elemento.setAttribute("aria-busy", "true");
  try {
    const risultato = await compito();
    elemento.dataset.stato = "pronto";
    elemento.textContent = "";
    return risultato;
  } catch (errore) {
    elemento.dataset.stato = "errore";
    elemento.textContent = `Errore: ${errore.message}`;
    return null;
  } finally {
    elemento.removeAttribute("aria-busy");
  }
}

/**
 * Il lavoro di tutta la settimana in una funzione: dal catalogo alle schede dei file.
 * Calcola gli indirizzi con indirizziDelCorpus(catalogo, base), li carica con
 * caricaCorpus e fa la scheda di ogni documento caricato con riassumiTEI.
 * Restituisce { schede: [scheda, ...], errori: [{ url, messaggio }, ...] }.
 *
 *   await schedeDelCorpus(CATALOGO, ".../dati/")
 *   → { schede: [{ id: "AuIn1", titolo: "Un triste canto, ...", ... }, ...7 schede], errori: [] }
 */
export async function schedeDelCorpus(catalogo, base) {
  const urls = indirizziDelCorpus(catalogo, base);
  const { caricati, errori } = await caricaCorpus(urls);
  const schede = caricati.map(c => riassumiTEI(c.doc));
  return { schede, errori };
}
