// I test della settimana 5. Li esegue la pagina verifica.html (nel browser)
// e strumenti/verifica-node.mjs (nel terminale). Non modificarli.
import { test, uguale, vero, falso, contiene, lancia, caricaXML, xml, Fallimento } from "../../strumenti/prova.js";
import { CATALOGO } from "../../dati/catalogo.js";

// Aspetta `ms` millisecondi (per i test: non è la soluzione di nessun esercizio).
function attendi(ms) {
  return new Promise(fatto => setTimeout(fatto, ms));
}

// Se la promessa non si conclude entro `ms` millisecondi, il test fallisce invece di
// restare fermo per sempre (succede se la tua funzione non chiama mai la callback).
async function entro(ms, promessa, cosa) {
  let orologio;
  const scadenza = new Promise((_, rifiuta) => {
    orologio = setTimeout(() => rifiuta(new Fallimento(`dopo ${ms} ms ${cosa} non è ancora successo`)), ms);
  });
  try {
    return await Promise.race([promessa, scadenza]);
  } finally {
    clearTimeout(orologio);
  }
}

// Chiama richiediDue e trasforma la sua callback in una promessa di [errore, risultato].
// Conta anche quante volte la callback viene chiamata.
function richiediDueComePromessa(es, primo, secondo, contatore) {
  return new Promise(fatto => {
    es.richiediDue(primo, secondo, (errore, risultato) => {
      contatore.volte++;
      fatto([errore, risultato]);
    });
  });
}

const F1 = "Busta II, fascicolo 4,1";
const F2 = "Busta II, fascicolo 4,2";
const F3 = "Busta II, fascicolo 4,3";
const F5 = "Busta II, fascicolo 4,5";

export default function (es, { dati }) {
  const indirizzo = nome => new URL(nome, dati).href;
  const ESEMPIO = indirizzo("esempio.xml");
  const ROTTO = indirizzo("esempio-rotto.xml");
  const MANCANTE = indirizzo("non-esiste.xml");
  // Un indirizzo dove nessun server risponde: fetch fallisce con un errore di rete.
  const IRRAGGIUNGIBILE = "http://localhost:1/esempio.xml";

  // ---------------------------------------------------------------- G1

  test("g1 · ordineDelleStampe: l'ordine della console", () => {
    const ordine = es.ordineDelleStampe();
    uguale(ordine.length, 4, "servono tutte e quattro le stringhe");
    uguale(ordine.slice(0, 2), ["Tc", "T1"],
      "le due righe senza setTimeout vengono eseguite subito, una dopo l'altra, prima di ogni callback");
    uguale(ordine, ["Tc", "T1", "Tb1", "Tb0"],
      "fra le due callback arriva prima quella con il ritardo più breve (0 ms prima di 20 ms)");
  });

  test("g1 · riproduciFasi: nessuna fase subito, poi tutte in ordine", async () => {
    const chiamate = [];
    const inizio = Date.now();
    es.riproduciFasi(["Tb0", "Tb1", "T1"], 15, (sigla, indice) => {
      chiamate.push({ sigla, indice, ms: Date.now() - inizio });
    });
    uguale(chiamate.length, 0,
      "subito dopo la chiamata nessuna fase deve essere già mostrata: anche la prima passa da setTimeout");
    await attendi(120);
    uguale(chiamate.map(c => [c.sigla, c.indice]), [["Tb0", 0], ["Tb1", 1], ["T1", 2]],
      "mostra va chiamata con (sigla, indice), una volta per fase, in ordine");
    vero(chiamate[1].ms >= 12, `la seconda fase deve arrivare dopo un intervallo (15 ms), è arrivata dopo ${chiamate[1].ms} ms`);
    vero(chiamate[2].ms >= 27, `la terza fase deve arrivare dopo due intervalli (30 ms), è arrivata dopo ${chiamate[2].ms} ms`);
  });

  test("g1 · riproduciFasi: fine riceve il numero delle fasi, dopo l'ultima", async () => {
    const eventi = [];
    es.riproduciFasi(["Tc", "Tb0"], 10, sigla => eventi.push(sigla), n => eventi.push(`fine ${n}`));
    await attendi(100);
    uguale(eventi, ["Tc", "Tb0", "fine 2"], "fine va chiamata una volta, dopo tutte le fasi, con il loro numero");
    const vuoto = [];
    es.riproduciFasi([], 10, sigla => vuoto.push(sigla), n => vuoto.push(`fine ${n}`));
    uguale(vuoto, [], "anche con un elenco vuoto fine non va chiamata subito, ma con setTimeout");
    await attendi(40);
    uguale(vuoto, ["fine 0"], "con un elenco vuoto: nessuna fase, e fine(0)");
  });

  test("g1 · riproduciFasi: fine si può omettere", async () => {
    const eventi = [];
    es.riproduciFasi(["T1"], 5, sigla => eventi.push(sigla));
    await attendi(40);
    uguale(eventi, ["T1"], "senza il quarto argomento deve funzionare lo stesso (valore predefinito di fine)");
  });

  test("g1 · richiediDue: due fascicoli, uno dopo l'altro", async () => {
    const contatore = { volte: 0 };
    const [errore, risultato] = await entro(500, richiediDueComePromessa(es, F1, F2, contatore),
      "la callback di richiediDue");
    uguale(errore, null, "se tutto va bene, il primo argomento della callback è null");
    uguale(risultato, [["AuIn1"], ["AuIn2", "AuIn2_2"]], "il secondo argomento: i due contenuti, in ordine");
    await attendi(60);
    uguale(contatore.volte, 1, "la callback va chiamata una volta sola");
  });

  test("g1 · richiediDue: un fascicolo che non esiste", async () => {
    const contatore = { volte: 0 };
    const [errore, risultato] = await entro(500, richiediDueComePromessa(es, F1, "Busta IX", contatore),
      "la callback di richiediDue");
    vero(errore instanceof Error, "se il secondo fascicolo non esiste, la callback riceve l'errore dell'archivio");
    contiene(errore.message, "Busta IX");
    uguale(risultato, null, "in caso di errore il secondo argomento è null");
    const [errore2] = await entro(500, richiediDueComePromessa(es, "Busta IX", F1, contatore),
      "la callback di richiediDue");
    vero(errore2 instanceof Error, "se il primo fascicolo non esiste, la callback riceve subito l'errore");
    await attendi(60);
    uguale(contatore.volte, 2, "una chiamata della callback per ogni richiediDue, anche quando c'è un errore");
  });

  // ---------------------------------------------------------------- G2

  test("g2 · aspetta: una promessa che si mantiene dopo ms millisecondi", async () => {
    const inizio = Date.now();
    const promessa = es.aspetta(30);
    vero(promessa instanceof Promise, "aspetta deve restituire una promessa (new Promise(...))");
    const valore = await entro(500, promessa, "la promessa di aspetta(30)");
    const trascorsi = Date.now() - inizio;
    vero(trascorsi >= 25, `la promessa deve mantenersi dopo circa 30 ms, non dopo ${trascorsi} ms`);
    uguale(valore, undefined, "la promessa si mantiene senza valore");
  });

  test("g2 · chiediFascicolo: il contenuto, con una promessa", async () => {
    const promessa = es.chiediFascicolo(F2);
    vero(promessa instanceof Promise, "chiediFascicolo deve restituire una promessa");
    uguale(await entro(500, promessa, "la promessa di chiediFascicolo"), ["AuIn2", "AuIn2_2"]);
    uguale(await es.chiediFascicolo(F5), ["AuIn5"]);
  });

  test("g2 · chiediFascicolo: un fascicolo che non esiste: promessa rifiutata", async () => {
    await lancia(() => entro(500, es.chiediFascicolo("Busta IX"), "la promessa di chiediFascicolo"),
      "fascicolo non trovato: Busta IX",
      "la promessa deve essere rifiutata (rifiuta) con l'errore ricevuto dall'archivio");
  });

  test("g2 · chiediDue: con async e await", async () => {
    uguale(await entro(500, es.chiediDue(F1, F3), "chiediDue"), [["AuIn1"], ["AuIn3"]]);
    uguale(await es.chiediDue(F2, F2), [["AuIn2", "AuIn2_2"], ["AuIn2", "AuIn2_2"]]);
    await lancia(() => es.chiediDue(F1, "Busta IX"), "Busta IX",
      "se un fascicolo non esiste, l'errore deve arrivare a chi chiama chiediDue");
  });

  test("g2 · contaComponimenti: i fascicoli mancanti non fermano il conto", async () => {
    uguale(await entro(1000, es.contaComponimenti([F2, "Busta IX", F5]), "contaComponimenti"),
      { componimenti: 3, mancanti: ["Busta IX"] });
    uguale(await es.contaComponimenti(Object.keys(es.ARCHIVIO)), { componimenti: 6, mancanti: [] },
      "tutti i fascicoli dell'archivio: 6 componimenti");
    uguale(await es.contaComponimenti(["Busta X", "Busta Y"]), { componimenti: 0, mancanti: ["Busta X", "Busta Y"] });
    uguale(await es.contaComponimenti([]), { componimenti: 0, mancanti: [] }, "con un elenco vuoto");
  });

  // ---------------------------------------------------------------- G3

  test("g3 · caricaTesto: il contenuto di esempio.xml", async () => {
    const testo = await es.caricaTesto(ESEMPIO);
    uguale(typeof testo, "string", "caricaTesto deve restituire il testo (ricordi await risposta.text()?)");
    vero(testo.startsWith("<?xml"), "il file comincia con la dichiarazione <?xml");
    contiene(testo, "<title>Novembre</title>");
    const daURL = await es.caricaTesto(new URL("esempio.xml", dati));
    uguale(daURL, testo, "deve funzionare anche con un oggetto URL al posto della stringa");
  });

  test("g3 · caricaTesto: un file che non esiste (404)", async () => {
    const errore = await lancia(() => es.caricaTesto(MANCANTE), undefined,
      "con un file inesistente il server risponde 404, ma fetch non lancia: devi controllare risposta.ok");
    contiene(errore.message, "HTTP 404", "il messaggio deve dire il codice di stato");
    contiene(errore.message, "non-esiste.xml", "il messaggio deve dire quale file");
  });

  test("g3 · caricaJSON: il catalogo da catalogo.json", async () => {
    const catalogo = await es.caricaJSON(indirizzo("catalogo.json"));
    vero(Array.isArray(catalogo), "catalogo.json contiene un array");
    uguale(catalogo.length, 7);
    uguale(catalogo[0].id, "AuIn1");
    uguale(catalogo[6].titolo, "Novembre");
    uguale(catalogo, CATALOGO, "gli stessi dati di catalogo.js");
  });

  test("g3 · caricaJSON: file mancante e file che non è JSON", async () => {
    await lancia(() => es.caricaJSON(indirizzo("non-esiste.json")), "HTTP 404");
    await lancia(() => es.caricaJSON(ESEMPIO), SyntaxError,
      "un file XML non è JSON: deve arrivare il SyntaxError di JSON.parse (o di risposta.json())");
  });

  test("g3 · diagnosi: file caricato", async () => {
    const d = await es.diagnosi(ESEMPIO);
    uguale(Object.keys(d).sort(), ["esito", "status", "testo"], "l'oggetto ha sempre tre proprietà");
    uguale(d.esito, "caricato");
    uguale(d.status, 200);
    vero(typeof d.testo === "string" && d.testo.startsWith("<?xml"), "testo: il contenuto del file");
  });

  test("g3 · diagnosi: errore HTTP ed errore di rete", async () => {
    uguale(await es.diagnosi(MANCANTE), { esito: "errore-http", status: 404, testo: null },
      "il server ha risposto, ma con 404");
    uguale(await entro(8000, es.diagnosi(IRRAGGIUNGIBILE), "diagnosi di un indirizzo irraggiungibile"),
      { esito: "errore-rete", status: null, testo: null },
      `a ${IRRAGGIUNGIBILE} non risponde nessuno: fetch lancia (TypeError), e diagnosi non deve lanciare`);
  });

  // ---------------------------------------------------------------- G4

  test("g4 · caricaTEI: un documento TEI", async () => {
    const doc = await es.caricaTEI(ESEMPIO);
    uguale(doc.nodeType, 9, "caricaTEI deve restituire il documento (nodeType 9), non il testo");
    uguale(doc.documentElement.localName, "TEI");
    uguale(doc.documentElement.getAttribute("xml:id"), "Esempio1");
    const specimen = await es.caricaTEI(indirizzo("AuIn2.public.xml"));
    uguale(specimen.documentElement.getAttribute("xml:id"), "AuIn2");
  });

  test("g4 · caricaTEI: XML non ben formato e file mancante", async () => {
    const errore = await lancia(() => es.caricaTEI(ROTTO), "XML non ben formato",
      "DOMParser non lancia: devi cercare l'elemento parsererror e lanciare tu l'errore");
    contiene(errore.message, "esempio-rotto.xml", "il messaggio deve dire quale file");
    await lancia(() => es.caricaTEI(MANCANTE), "HTTP 404", "per un file mancante, l'errore di caricaTesto");
  });

  test("g4 · indirizziDelCorpus: dal catalogo agli indirizzi", () => {
    const base = "http://localhost:8000/dati/";
    const urls = es.indirizziDelCorpus(CATALOGO, base);
    uguale(urls.length, 7);
    uguale(urls[0], "http://localhost:8000/dati/AuIn1.public.xml",
      "una stringa (la proprietà href dell'URL)");
    uguale(urls[6], "http://localhost:8000/dati/esempio.xml");
    uguale(es.indirizziDelCorpus([{ file: "AuIn3.public.xml" }], "https://esempio.org/edizione/specimen/"),
      ["https://esempio.org/edizione/specimen/AuIn3.public.xml"]);
    uguale(es.indirizziDelCorpus([], base), [], "un catalogo vuoto dà un array vuoto");
  });

  test("g4 · caricaTutti: tre file insieme, nell'ordine", async () => {
    const docs = await es.caricaTutti([indirizzo("AuIn3.public.xml"), ESEMPIO, indirizzo("AuIn1.public.xml")]);
    uguale(docs.length, 3);
    uguale(docs.map(d => d.documentElement.getAttribute("xml:id")), ["AuIn3", "Esempio1", "AuIn1"],
      "i documenti nello stesso ordine degli indirizzi");
    uguale(await es.caricaTutti([]), [], "nessun indirizzo, nessun documento");
  });

  test("g4 · caricaTutti: basta un file mancante per fallire", async () => {
    await lancia(() => es.caricaTutti([ESEMPIO, MANCANTE, indirizzo("AuIn1.public.xml")]), "HTTP 404",
      "con Promise.all, un solo errore fa rifiutare tutta la promessa");
  });

  test("g4 · caricaCorpus: separa i caricati dagli errori", async () => {
    const urls = [...CATALOGO.map(voce => indirizzo(voce.file)), MANCANTE, ROTTO];
    const { caricati, errori } = await es.caricaCorpus(urls);
    uguale(caricati.length, 7, "i sette file del catalogo si caricano");
    uguale(caricati[0].url, urls[0], "ogni caricato ha il suo url");
    uguale(caricati.map(c => c.doc.documentElement.getAttribute("xml:id")),
      ["AuIn1", "AuIn2", "AuIn2_2", "AuIn3", "AuIn4", "AuIn5", "Esempio1"], "e il suo documento, in ordine");
    uguale(errori.length, 2, "due errori: il file mancante e quello non ben formato");
    uguale(errori.map(e => e.url), [MANCANTE, ROTTO]);
    contiene(errori[0].messaggio, "HTTP 404", "messaggio: il messaggio dell'errore (reason.message)");
    contiene(errori[1].messaggio, "XML non ben formato");
  });

  test("g4 · caricaCorpus: nessun file", async () => {
    uguale(await es.caricaCorpus([]), { caricati: [], errori: [] });
  });

  // ---------------------------------------------------------------- G5

  test("g5 · riassumiTEI: la scheda di esempio.xml", async () => {
    const doc = await caricaXML(ESEMPIO);
    uguale(es.riassumiTEI(doc), { id: "Esempio1", titolo: "Novembre", fasi: 4, versi: 12, luoghi: 7 });
  });

  test("g5 · riassumiTEI: le schede corrispondono al catalogo", async () => {
    for (const voce of CATALOGO) {
      const doc = await caricaXML(indirizzo(voce.file));
      uguale(es.riassumiTEI(doc),
        { id: voce.id, titolo: voce.titolo, fasi: voce.fasi.length, versi: voce.versi, luoghi: voce.luoghi },
        `la scheda di ${voce.file} deve corrispondere al catalogo`);
    }
  });

  test("g5 · riassumiTEI: un file senza fasi e con spazi nel titolo", () => {
    const doc = xml(`<TEI xmlns="http://www.tei-c.org/ns/1.0" xml:id="prova"><teiHeader><fileDesc>
      <titleStmt><title>
        Senza fasi </title></titleStmt></fileDesc></teiHeader>
      <text><body><lg><l n="1">uno</l><l n="2">due</l></lg></body></text></TEI>`);
    uguale(es.riassumiTEI(doc), { id: "prova", titolo: "Senza fasi", fasi: 0, versi: 2, luoghi: 0 },
      "titolo senza spazi ai lati; nessun witness e nessun app: 0");
  });

  test("g5 · caricaConStato: un caricamento che riesce", async () => {
    const p = document.createElement("p");
    const promessa = es.caricaConStato(p, async () => {
      await attendi(10);
      return 42;
    });
    const durante = { stato: p.dataset.stato, testo: p.textContent, occupato: p.getAttribute("aria-busy") };
    const risultato = await entro(1000, promessa, "caricaConStato");
    uguale(durante, { stato: "caricamento", testo: "Caricamento…", occupato: "true" },
      "subito, prima di aspettare il compito: stato «caricamento», testo «Caricamento…», aria-busy=\"true\"");
    uguale(risultato, 42, "deve restituire il risultato del compito");
    uguale(p.dataset.stato, "pronto");
    uguale(p.textContent, "", "a caricamento riuscito il testo si svuota");
    falso(p.hasAttribute("aria-busy"), "alla fine aria-busy va tolto (removeAttribute)");
  });

  test("g5 · caricaConStato: un caricamento che fallisce", async () => {
    const p = document.createElement("p");
    const risultato = await entro(1000, es.caricaConStato(p, async () => {
      await attendi(5);
      throw new Error("file sparito");
    }), "caricaConStato");
    uguale(risultato, null, "se il compito fallisce, caricaConStato non lancia: restituisce null");
    uguale(p.dataset.stato, "errore");
    uguale(p.textContent, "Errore: file sparito");
    falso(p.hasAttribute("aria-busy"), "aria-busy va tolto anche dopo un errore (finally)");
  });

  test("g5 · schedeDelCorpus: tutto il corpus, dal catalogo", async () => {
    const { schede, errori } = await es.schedeDelCorpus(CATALOGO, dati);
    uguale(errori, [], "nessun errore con il catalogo vero");
    uguale(schede.length, 7);
    uguale(schede[1], { id: "AuIn2", titolo: "Amore", fasi: 5, versi: 18, luoghi: 6 });
    uguale(schede.map(s => s.id), CATALOGO.map(v => v.id), "le schede nell'ordine del catalogo");
  });

  test("g5 · schedeDelCorpus: una voce del catalogo senza file", async () => {
    const catalogo = [CATALOGO[6], { id: "AuIn9", file: "AuIn9.public.xml" }];
    const { schede, errori } = await es.schedeDelCorpus(catalogo, dati);
    uguale(schede.map(s => s.id), ["Esempio1"]);
    uguale(errori.length, 1, "il file mancante finisce fra gli errori");
    contiene(errori[0].url, "AuIn9.public.xml");
    contiene(errori[0].messaggio, "HTTP 404");
  });
}
