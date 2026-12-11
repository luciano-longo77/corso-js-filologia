// Test della settimana 1 · Primi passi.
// Ogni test comincia con il giorno (g1 … g5): la pagina di verifica li raggruppa così.

import { test, uguale, vero, falso, lancia } from "../../strumenti/prova.js";

export default function (es) {
  // ------------------------------------------------------------ G1
  test("g1 · saluto con il nome", () => {
    uguale(es.saluto("Luciano"), "Ciao, Luciano!");
    uguale(es.saluto("Attilio"), "Ciao, Attilio!", "il nome deve essere quello ricevuto, non uno fisso");
  });

  test("g1 · puntatore aggiunge il #", () => {
    uguale(es.puntatore("txt-1"), "#txt-1");
    uguale(es.puntatore("pen2"), "#pen2");
  });

  test("g1 · carta con numero e lato", () => {
    uguale(es.carta(12, "r"), "c. 12r");
    uguale(es.carta(3, "v"), "c. 3v", "controlla lo spazio dopo «c.» e che il lato sia attaccato al numero");
  });

  // ------------------------------------------------------------ G2
  test("g2 · senzaCancelletto toglie il # iniziale", () => {
    uguale(es.senzaCancelletto("#txt-1"), "txt-1");
    uguale(es.senzaCancelletto("#pen2"), "pen2");
    uguale(es.senzaCancelletto("txt-c"), "txt-c", "senza # la stringa resta com'è");
  });

  test("g2 · normalizzaSigla", () => {
    uguale(es.normalizzaSigla("tb0"), "Tb0", "la prima lettera va in maiuscolo");
    uguale(es.normalizzaSigla("tb1"), "Tb1");
    uguale(es.normalizzaSigla(" T1 "), "T1", "gli spazi intorno vanno tolti (trim) prima di tutto");
    uguale(es.normalizzaSigla("Tc"), "Tc", "una sigla già normativa non cambia");
    uguale(es.normalizzaSigla("TB0"), "TB0", "solo la prima lettera cambia: il resto resta com'è");
  });

  test("g2 · idDaNomeFile", () => {
    uguale(es.idDaNomeFile("AuIn2.public.xml"), "AuIn2");
    uguale(es.idDaNomeFile("AuIn2_2.public.xml"), "AuIn2_2");
    uguale(es.idDaNomeFile("esempio.xml"), "esempio");
  });

  test("g2 · nomeFacsimile con il numero su tre cifre", () => {
    uguale(es.nomeFacsimile("AuIn2", 3, "r"), "AuIn2_c003r.jpg");
    uguale(es.nomeFacsimile("AuIn5", 12, "v"), "AuIn5_c012v.jpg", "12 diventa 012");
    uguale(es.nomeFacsimile("AuIn1", 104, "r"), "AuIn1_c104r.jpg", "un numero di tre cifre resta com'è");
  });

  // ------------------------------------------------------------ G3
  test("g3 · eCritico", () => {
    vero(es.eCritico("txt-c"), "eCritico(\"txt-c\") deve essere true");
    vero(es.eCritico("#txt-c"), "eCritico(\"#txt-c\") deve essere true: anche il puntatore va bene");
    falso(es.eCritico("txt-1"), "eCritico(\"txt-1\") deve essere false");
    falso(es.eCritico("#txt-3"), "eCritico(\"#txt-3\") deve essere false");
    falso(es.eCritico("TXT-C"), "il confronto è esatto: maiuscole e minuscole contano");
  });

  test("g3 · tipoDiStrumento", () => {
    uguale(es.tipoDiStrumento("inchiostro-nero"), "inchiostro");
    uguale(es.tipoDiStrumento("inchiostro-blu"), "inchiostro");
    uguale(es.tipoDiStrumento("matita-grigia"), "matita");
    uguale(es.tipoDiStrumento("matita"), "matita");
    uguale(es.tipoDiStrumento("dattiloscritto"), "dattiloscritto");
    uguale(es.tipoDiStrumento("acquerello"), "sconosciuto");
  });

  test("g3 · tipoDiStrumento senza valore", () => {
    uguale(es.tipoDiStrumento(""), "sconosciuto", "stringa vuota");
    uguale(es.tipoDiStrumento(undefined), "sconosciuto", "undefined: controlla prima di usare startsWith");
    uguale(es.tipoDiStrumento(null), "sconosciuto", "null: controlla prima di usare startsWith");
  });

  test("g3 · quante, singolare e plurale", async () => {
    uguale(es.quante(1, "variante", "varianti"), "1 variante");
    uguale(es.quante(7, "variante", "varianti"), "7 varianti");
    uguale(es.quante(0, "luogo", "luoghi"), "0 luoghi", "con 0 si usa il plurale");
    await lancia(() => es.quante(-2, "verso", "versi"), "non può essere negativo",
                 "con un numero negativo la funzione deve lanciare un errore");
  });

  test("g3 · etichettaVerso con il prefisso predefinito", () => {
    uguale(es.etichettaVerso(3), "v. 3", "senza secondo argomento il prefisso è \"v.\"");
    uguale(es.etichettaVerso(12, "vv."), "vv. 12");
    uguale(es.etichettaVerso(1, "verso"), "verso 1");
  });

  // ------------------------------------------------------------ G4
  test("g4 · versiDa", () => {
    uguale(es.versiDa(5, 8), [5, 6, 7, 8]);
    uguale(es.versiDa(1, 3), [1, 2, 3]);
    uguale(es.versiDa(4, 4), [4], "primo e ultimo uguali: un solo verso");
    uguale(es.versiDa(9, 2), [], "primo maggiore di ultimo: array vuoto");
  });

  test("g4 · quanteVolte", () => {
    uguale(es.quanteVolte(["#pen1", "#pen2", "#pen1"], "#pen1"), 2);
    uguale(es.quanteVolte(["#pen1", "#pen2", "#pen1"], "#pen2"), 1);
    uguale(es.quanteVolte(["#pen1", "#pen2"], "#pen3"), 0);
    uguale(es.quanteVolte([], "#pen1"), 0, "array vuoto: zero");
    uguale(es.quanteVolte([1, "1", 1], 1), 2, "il confronto è esatto: il numero 1 e la stringa \"1\" sono diversi");
  });

  test("g4 · elencoLeggibile", () => {
    uguale(es.elencoLeggibile([]), "", "array vuoto: stringa vuota");
    uguale(es.elencoLeggibile(["Tc"]), "Tc", "una sola voce: la voce");
    uguale(es.elencoLeggibile(["Tb0", "Tb1"]), "Tb0 e Tb1");
    uguale(es.elencoLeggibile(["Tc", "Tb0", "T1"]), "Tc, Tb0 e T1");
    uguale(es.elencoLeggibile(["Tc", "Tb0", "Tb1", "T1"]), "Tc, Tb0, Tb1 e T1");
  });

  test("g4 · numeroVerso", async () => {
    uguale(es.numeroVerso("12"), 12, "deve restituire il numero 12, non la stringa \"12\"");
    uguale(es.numeroVerso(" 7 "), 7, "gli spazi intorno vanno ignorati");
    uguale(es.numeroVerso("1"), 1);
    await lancia(() => es.numeroVerso("dodici"), "numero di verso non valido", "\"dodici\" non è un numero");
    await lancia(() => es.numeroVerso(""), "numero di verso non valido", "la stringa vuota non è un numero");
    await lancia(() => es.numeroVerso("3b"), "numero di verso non valido", "\"3b\" non è un numero intero");
    await lancia(() => es.numeroVerso("2.5"), "numero di verso non valido", "\"2.5\" non è un numero intero");
  });

  // ------------------------------------------------------------ G5
  test("g5 · idDaWit", () => {
    uguale(es.idDaWit("#txt-1 #txt-2"), ["txt-1", "txt-2"]);
    uguale(es.idDaWit("#txt-c"), ["txt-c"]);
    uguale(es.idDaWit("#txt-1 #txt-2 #txt-3"), ["txt-1", "txt-2", "txt-3"]);
    uguale(es.idDaWit("  #txt-c   #txt-3 "), ["txt-c", "txt-3"], "gli spazi in più non devono produrre id vuoti");
    uguale(es.idDaWit(""), [], "stringa vuota: array vuoto");
    uguale(es.idDaWit("   "), [], "soli spazi: array vuoto");
  });

  test("g5 · siglaDaWitness", () => {
    uguale(es.siglaDaWitness("tb0, prima stesura"), "Tb0");
    uguale(es.siglaDaWitness("Tc, Edizione critica."), "Tc");
    uguale(es.siglaDaWitness("T1, revisione a matita"), "T1");
    uguale(es.siglaDaWitness("tb1, versione 2 (seconda stesura del testo);"), "Tb1");
    uguale(es.siglaDaWitness("T2"), "T2", "senza virgola: tutto il testo è la sigla");
  });

  test("g5 · tipoDiFase", () => {
    uguale(es.tipoDiFase("Tc"), "testo critico");
    uguale(es.tipoDiFase("Tb0"), "prima stesura");
    uguale(es.tipoDiFase("tb0"), "prima stesura", "le sigle minuscole degli specimen vanno normalizzate");
    uguale(es.tipoDiFase("Tb1"), "stessa campagna");
    uguale(es.tipoDiFase("tb2"), "stessa campagna");
    uguale(es.tipoDiFase("T1"), "campagna distinta");
    uguale(es.tipoDiFase("T5"), "campagna distinta");
    uguale(es.tipoDiFase("T12"), "campagna distinta", "anche con due cifre");
  });

  test("g5 · tipoDiFase rifiuta le sigle sconosciute", async () => {
    for (const sigla of ["X1", "T", "Tb", "Tbx", "T0", "Tx"]) {
      await lancia(() => es.tipoDiFase(sigla), "sigla sconosciuta", `"${sigla}" non è una sigla dell'edizione`);
    }
  });

  test("g5 · sigleDelLuogo", async () => {
    const ids = ["txt-c", "txt-1", "txt-2", "txt-3"];
    const sigle = ["Tc", "Tb0", "Tb1", "T1"];
    uguale(es.sigleDelLuogo("#txt-1 #txt-2", ids, sigle), "Tb0 e Tb1");
    uguale(es.sigleDelLuogo("#txt-3", ids, sigle), "T1");
    uguale(es.sigleDelLuogo("#txt-c #txt-1 #txt-3", ids, sigle), "Tc, Tb0 e T1");
    uguale(es.sigleDelLuogo("#txt-2 #txt-1", ids, sigle), "Tb1 e Tb0", "l'ordine è quello di @wit");
    const errore = await lancia(() => es.sigleDelLuogo("#txt-1 #txt-9", ids, sigle), "fase sconosciuta",
                                "un puntatore che non risolve deve dare errore");
    vero(String(errore.message).includes("txt-9"), "il messaggio d'errore deve nominare l'id sconosciuto (txt-9)");
  });

  test("g5 · sigleDelLuogo con le fasi di AuIn2_2", () => {
    // In AuIn2_2 le fasi sono solo tre: txt-2 è T1, non Tb1.
    const ids = ["txt-c", "txt-1", "txt-2"];
    const sigle = ["Tc", "tb0", "T1"];
    uguale(es.sigleDelLuogo("#txt-2", ids, sigle), "T1", "txt-2 non è sempre Tb1: conta la sigla dichiarata");
    uguale(es.sigleDelLuogo("#txt-1 #txt-2", ids, sigle), "tb0 e T1", "le sigle si restituiscono come sono date");
  });
}
