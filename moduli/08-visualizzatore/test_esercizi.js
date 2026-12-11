// I test della settimana 8. Ogni test comincia con il giorno (g1 … g5).
import { test, uguale, vero, falso, contiene, lancia, leggiTesto, caricaXML, xml } from "../../strumenti/prova.js";
import { CATALOGO } from "../../dati/catalogo.js";
import { fasi } from "./tei.js";
import { testoDellaFase, noteDellaFase } from "./fasi.js";

const PROVA8 = new URL("./dati/due-componimenti.xml", import.meta.url);

/** Un oggetto che si comporta come un File scelto con <input type="file">: name, size e text(). */
function fileFinto(nome, testo) {
  return { name: nome, size: testo.length, type: "text/xml", text: async () => testo };
}

/** Un archivio finto con getItem e setItem, come localStorage. */
function archivioFinto(iniziale = {}) {
  const dati = { ...iniziale };
  return {
    dati,
    getItem: chiave => (chiave in dati ? dati[chiave] : null),
    setItem: (chiave, valore) => { dati[chiave] = String(valore); },
    removeItem: chiave => { delete dati[chiave]; },
  };
}
const archivioRotto = {
  getItem() { throw new Error("SecurityError: accesso negato"); },
  setItem() { throw new Error("QuotaExceededError: archivio pieno"); },
};

export default function (es, { dati }) {
  const esempio = () => caricaXML(new URL("esempio.xml", dati));

  // ------------------------------------------------------------ G1
  test("g1 · statoIniziale: le cinque chiavi", () => {
    uguale(es.statoIniziale(), { id: null, fase: null, modo: "lettura", grafico: "mani", errore: null });
  });
  test("g1 · statoIniziale: un oggetto nuovo a ogni chiamata", () => {
    const a = es.statoIniziale(), b = es.statoIniziale();
    falso(a === b, "due chiamate devono dare due oggetti diversi (scrivi l'oggetto dentro la funzione)");
  });
  test("g1 · aggiorna: applica le modifiche senza toccare lo stato vecchio", () => {
    const vecchio = { id: "AuIn1", fase: "txt-2", modo: "lettura", grafico: "mani", errore: null };
    const nuovo = es.aggiorna(vecchio, { modo: "diplomatico" });
    uguale(nuovo, { id: "AuIn1", fase: "txt-2", modo: "diplomatico", grafico: "mani", errore: null });
    uguale(vecchio.modo, "lettura", "lo stato ricevuto non va modificato: usa lo spread {...stato, ...modifiche}");
    falso(nuovo === vecchio, "aggiorna deve restituire un oggetto nuovo");
  });
  test("g1 · aggiorna: cambiando file la fase torna null", () => {
    const vecchio = { id: "AuIn1", fase: "txt-2", modo: "lettura", grafico: "mani", errore: null };
    uguale(es.aggiorna(vecchio, { id: "AuIn2" }).fase, null, "la fase di AuIn1 non vale per AuIn2");
    uguale(es.aggiorna(vecchio, { id: "AuIn2", fase: "txt-3" }).fase, "txt-3", "se le modifiche dicono la fase, si tiene");
    uguale(es.aggiorna(vecchio, { id: "AuIn1" }).fase, "txt-2", "stesso file: la fase resta");
  });
  test("g1 · aggiorna: una chiave sconosciuta è un errore", async () => {
    const vecchio = { id: null, fase: null, modo: "lettura", grafico: "mani", errore: null };
    await lancia(() => es.aggiorna(vecchio, { mdoo: "diplomatico" }), "chiave sconosciuta: mdoo");
  });
  test("g1 · disegnaCatalogo: una voce per file, con il link", () => {
    const ul = document.createElement("ul");
    es.disegnaCatalogo(ul, CATALOGO, null);
    uguale(ul.children.length, 7, "sette voci nel catalogo del corso");
    const primo = ul.children[0];
    uguale(primo.dataset.id, "AuIn1");
    uguale(primo.querySelector("a").getAttribute("href"), "#AuIn1");
    uguale(primo.querySelector("a").textContent, "Un triste canto, un dolce e triste canto");
    uguale(primo.querySelector(".dettagli").textContent, "fra il 1930 e il 1932");
    uguale(ul.querySelectorAll("[aria-current]").length, 0, "con idAttivo null nessuna voce è attiva");
  });
  test("g1 · disegnaCatalogo: la voce attiva, i file locali, nessun doppione", () => {
    const ul = document.createElement("ul");
    const locale = { id: "locale-Amore.xml", file: "Amore.xml", titolo: "Amore", data: "", locale: true };
    es.disegnaCatalogo(ul, CATALOGO, "AuIn2");
    es.disegnaCatalogo(ul, [...CATALOGO, locale], "AuIn2");
    uguale(ul.children.length, 8, "ridisegnando, le voci vecchie vanno tolte (replaceChildren)");
    const attivi = ul.querySelectorAll("li.attivo");
    uguale(attivi.length, 1, "una sola voce attiva");
    uguale(attivi[0].dataset.id, "AuIn2");
    uguale(attivi[0].querySelector("a").getAttribute("aria-current"), "page");
    uguale(ul.children[7].querySelector(".dettagli").textContent, "dal tuo computer");
  });
  test("g1 · disegnaCatalogo: il titolo è testo, non HTML", () => {
    const ul = document.createElement("ul");
    const voce = { id: "x", file: "x.xml", titolo: "<img src=x onerror=alert(1)>", data: "1931" };
    es.disegnaCatalogo(ul, [voce], null);
    uguale(ul.querySelector("img"), null, "il titolo viene da un file: usa textContent, non innerHTML");
    contiene(ul.textContent, "<img src=x");
  });
  test("g1 · disegnaFasi: un pulsante per fase", async () => {
    const div = document.createElement("div");
    es.disegnaFasi(div, fasi(await esempio()), "txt-3");
    const pulsanti = div.querySelectorAll("button");
    uguale(Array.from(pulsanti, p => p.textContent), ["Tc", "Tb0", "Tb1", "T1"]);
    uguale(Array.from(pulsanti, p => p.dataset.fase), ["txt-c", "txt-1", "txt-2", "txt-3"]);
    uguale(Array.from(pulsanti, p => p.getAttribute("aria-pressed")), ["false", "false", "false", "true"]);
    uguale(pulsanti[0].getAttribute("type"), "button");
    uguale(pulsanti[3].title, "revisione a matita");
    es.disegnaFasi(div, fasi(await esempio()), "txt-c");
    uguale(div.querySelectorAll("button").length, 4, "ridisegnando, i pulsanti vecchi vanno tolti");
  });

  // ------------------------------------------------------------ G2
  test("g2 · leggiHash: file e fase", () => {
    uguale(es.leggiHash("#AuIn2/txt-3"), { id: "AuIn2", fase: "txt-3" });
    uguale(es.leggiHash("#AuIn2"), { id: "AuIn2", fase: null });
    uguale(es.leggiHash("AuIn2/txt-1"), { id: "AuIn2", fase: "txt-1" }, "il # iniziale può mancare");
  });
  test("g2 · leggiHash: hash vuoti e pezzi vuoti", () => {
    uguale(es.leggiHash(""), { id: null, fase: null });
    uguale(es.leggiHash("#"), { id: null, fase: null });
    uguale(es.leggiHash("#AuIn2/"), { id: "AuIn2", fase: null }, "un pezzo vuoto vale null");
  });
  test("g2 · leggiHash: decodifica, anche quando non si può", () => {
    uguale(es.leggiHash("#locale-Amore%20integrale.xml/txt-1"), { id: "locale-Amore integrale.xml", fase: "txt-1" });
    uguale(es.leggiHash("#%E0%A4%A"), { id: "%E0%A4%A", fase: null },
      "decodeURIComponent lancia URIError: con try/catch tieni il pezzo com'è");
  });
  test("g2 · scriviHash: l'inverso", () => {
    uguale(es.scriviHash("AuIn2", "txt-3"), "#AuIn2/txt-3");
    uguale(es.scriviHash("AuIn2", null), "#AuIn2");
    uguale(es.scriviHash(null, null), "");
    uguale(es.scriviHash("locale-Amore integrale.xml", "txt-1"), "#locale-Amore%20integrale.xml/txt-1");
  });
  test("g2 · scriviHash e leggiHash si annullano", () => {
    for (const [id, fase] of [["AuIn2_2", "txt-c"], ["locale-Prova città.xml", "txt-2"], ["Esempio1", null]]) {
      uguale(es.leggiHash(es.scriviHash(id, fase)), { id, fase }, `andata e ritorno di ${id}`);
    }
  });
  test("g2 · scegliFase: la fase richiesta, o il testo critico, o la prima", async () => {
    const f = fasi(await esempio());
    uguale(es.scegliFase(f, "txt-2"), "txt-2");
    uguale(es.scegliFase(f, null), "txt-c", "senza richiesta: il testo critico");
    uguale(es.scegliFase(f, "txt-9"), "txt-c", "una fase che il file non ha: il testo critico");
    uguale(es.scegliFase([{ id: "txt-1", sigla: "Tb0" }, { id: "txt-2", sigla: "T1" }], null), "txt-1",
      "senza txt-c: la prima fase");
    uguale(es.scegliFase([], "txt-1"), null, "nessuna fase: null");
  });

  // ------------------------------------------------------------ G3
  test("g3 · dimensioneLeggibile", () => {
    uguale(es.dimensioneLeggibile(0), "0 byte");
    uguale(es.dimensioneLeggibile(812), "812 byte");
    uguale(es.dimensioneLeggibile(999), "999 byte");
    uguale(es.dimensioneLeggibile(1000), "1,0 kB");
    uguale(es.dimensioneLeggibile(6140), "6,1 kB");
    uguale(es.dimensioneLeggibile(1234567), "1,2 MB");
    uguale(es.dimensioneLeggibile(25000000), "25,0 MB");
  });
  test("g3 · leggiFileTEI: un file buono dà il Document", async () => {
    const testo = await leggiTesto(new URL("esempio.xml", dati));
    const promessa = es.leggiFileTEI(fileFinto("esempio.xml", testo));
    vero(promessa instanceof Promise, "leggiFileTEI è async: restituisce una Promise");
    const doc = await promessa;
    uguale(doc.documentElement.localName, "TEI");
    uguale(doc.documentElement.getAttribute("xml:id"), "Esempio1");
  });
  test("g3 · leggiFileTEI: XML non ben formato", async () => {
    const rotto = await leggiTesto(new URL("esempio-rotto.xml", dati));
    const errore = await lancia(() => es.leggiFileTEI(fileFinto("esempio-rotto.xml", rotto)), "non è XML ben formato");
    contiene(errore.message, "esempio-rotto.xml", "il messaggio deve dire quale file");
    await lancia(() => es.leggiFileTEI(fileFinto("vuoto.xml", "")), "vuoto.xml non è XML ben formato");
  });
  test("g3 · leggiFileTEI: XML che non è TEI", async () => {
    await lancia(() => es.leggiFileTEI(fileFinto("pagina.xml", '<html xmlns="http://www.w3.org/1999/xhtml"/>')),
      "pagina.xml non è un file TEI");
    await lancia(() => es.leggiFileTEI(fileFinto("senza-ns.xml", "<TEI><text/></TEI>")),
      "senza-ns.xml non è un file TEI", "un <TEI> senza namespace non è TEI");
  });
  test("g3 · voceDaDocumento: esempio.xml come nel catalogo", async () => {
    const voce = es.voceDaDocumento(await esempio(), "esempio.xml");
    const delCatalogo = CATALOGO.find(v => v.id === "Esempio1");
    uguale(voce.id, "locale-esempio.xml");
    uguale(voce.file, "esempio.xml");
    uguale(voce.locale, true);
    for (const campo of ["titolo", "data", "fasi", "versi", "luoghi"]) {
      uguale(voce[campo], delCatalogo[campo], `il campo ${campo} deve essere come nel catalogo`);
    }
  });
  test("g3 · voceDaDocumento: un file con due componimenti", async () => {
    const voce = es.voceDaDocumento(await caricaXML(PROVA8), "due-componimenti.xml");
    uguale(voce, { id: "locale-due-componimenti.xml", file: "due-componimenti.xml", titolo: "Due fogli",
      data: "forse 1933", fasi: [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" }, { id: "txt-2", sigla: "T1" }],
      versi: 7, luoghi: 6, locale: true });
  });
  test("g3 · voceDaDocumento: un TEI minimo senza header", () => {
    const doc = xml('<TEI xmlns="http://www.tei-c.org/ns/1.0"><text><body><div><l n="1">uno</l></div></body></text></TEI>');
    uguale(es.voceDaDocumento(doc, "bozza.xml"), { id: "locale-bozza.xml", file: "bozza.xml", titolo: "bozza.xml",
      data: "", fasi: [], versi: 1, luoghi: 0, locale: true }, "senza titolo si usa il nome del file");
  });

  // ------------------------------------------------------------ G4
  test("g4 · leggiPreferenze: niente di salvato", () => {
    uguale(es.leggiPreferenze(archivioFinto()), { modo: "lettura", grafico: "mani" });
    const a = es.leggiPreferenze(archivioFinto()), b = es.leggiPreferenze(archivioFinto());
    falso(a === b, "una copia nuova ogni volta, non l'oggetto PREFERENZE_PREDEFINITE");
  });
  test("g4 · leggiPreferenze: quello che è salvato", () => {
    const archivio = archivioFinto({ "corso-js:visualizzatore": '{"modo":"diplomatico"}' });
    uguale(es.leggiPreferenze(archivio), { modo: "diplomatico", grafico: "mani" });
    const tutto = archivioFinto({ "corso-js:visualizzatore": '{"modo":"diplomatico","grafico":"mappa"}' });
    uguale(es.leggiPreferenze(tutto), { modo: "diplomatico", grafico: "mappa" });
  });
  test("g4 · leggiPreferenze: valori sbagliati e chiavi in più si ignorano", () => {
    const archivio = archivioFinto({ "corso-js:visualizzatore": '{"modo":"gotico","grafico":"mappa","id":"AuIn2"}' });
    uguale(es.leggiPreferenze(archivio), { modo: "lettura", grafico: "mappa" });
  });
  test("g4 · leggiPreferenze: JSON rovinato o archivio bloccato", () => {
    uguale(es.leggiPreferenze(archivioFinto({ "corso-js:visualizzatore": "{modo:" })), { modo: "lettura", grafico: "mani" },
      "JSON.parse lancia SyntaxError: con try/catch si torna alle predefinite");
    uguale(es.leggiPreferenze(archivioFinto({ "corso-js:visualizzatore": "42" })), { modo: "lettura", grafico: "mani" },
      "un JSON valido ma che non è un oggetto");
    uguale(es.leggiPreferenze(archivioRotto), { modo: "lettura", grafico: "mani" }, "getItem può lanciare un errore");
  });
  test("g4 · salvaPreferenze: solo modo e grafico", () => {
    const archivio = archivioFinto();
    const esito = es.salvaPreferenze(archivio,
      { id: "AuIn2", fase: "txt-1", modo: "diplomatico", grafico: "mappa", errore: null });
    uguale(esito, true);
    uguale(archivio.dati["corso-js:visualizzatore"], '{"modo":"diplomatico","grafico":"mappa"}');
    uguale(es.salvaPreferenze(archivioRotto, { modo: "lettura", grafico: "mani" }), false,
      "se setItem lancia un errore, salvaPreferenze restituisce false");
  });
  test("g4 · andata e ritorno con il vero localStorage", () => {
    const prima = localStorage.getItem("corso-js:visualizzatore");
    try {
      es.salvaPreferenze(localStorage, { modo: "diplomatico", grafico: "corpus" });
      uguale(es.leggiPreferenze(localStorage), { modo: "diplomatico", grafico: "corpus" });
    } finally {
      if (prima === null) localStorage.removeItem("corso-js:visualizzatore");
      else localStorage.setItem("corso-js:visualizzatore", prima);
    }
  });
  test("g4 · fileDaPubblicare: i sei specimen", () => {
    uguale(es.fileDaPubblicare(CATALOGO), ["AuIn1.public.xml", "AuIn2.public.xml", "AuIn2_2.public.xml",
      "AuIn3.public.xml", "AuIn4.public.xml", "AuIn5.public.xml"]);
  });
  test("g4 · fileDaPubblicare: un testo integrale non si pubblica", async () => {
    const catalogo = [...CATALOGO, { id: "AuIn6", file: "AuIn6.xml", didattico: false }];
    await lancia(() => es.fileDaPubblicare(catalogo), "AuIn6.xml non è uno specimen pubblico");
    uguale(es.fileDaPubblicare([]), []);
  });

  // ------------------------------------------------------------ G5
  test("g5 · disegnaTesto: la prima stesura di esempio.xml", async () => {
    const div = document.createElement("div");
    es.disegnaTesto(div, testoDellaFase(await esempio(), "txt-1", "lettura"));
    uguale(div.querySelector("h2").textContent, "Nebbia");
    const versi = div.querySelectorAll("p.verso");
    uguale(versi.length, 12);
    uguale(versi[1].dataset.n, "2");
    uguale(versi[1].querySelector(".n").textContent, "2");
    uguale(versi[1].querySelector(".lezione").textContent.replace(/\s+/g, " ").trim(), "e l'albero nudo tace nella sera;");
    uguale(div.querySelectorAll(".stacco").length, 3, "uno stacco dopo il titolo e uno fra le strofe");
    uguale(div.querySelector("p.colophon").textContent, "14 novembre '32");
  });
  test("g5 · disegnaTesto: il modo diplomatico e i ridisegni", async () => {
    const div = document.createElement("div");
    const doc = await esempio();
    es.disegnaTesto(div, testoDellaFase(doc, "txt-3", "diplomatico"));
    vero(div.querySelector("del") !== null, "nel modo diplomatico le cassature restano (elementi <del>)");
    es.disegnaTesto(div, testoDellaFase(doc, "txt-3", "lettura"));
    uguale(div.querySelectorAll("p.verso").length, 12, "ridisegnando, il testo vecchio va tolto");
    uguale(div.querySelector("del"), null);
  });
  test("g5 · disegnaTesto: niente testo", () => {
    const div = document.createElement("div");
    es.disegnaTesto(div, []);
    uguale(div.children.length, 1);
    uguale(div.querySelector("p.vuoto").textContent, "Questa fase non ha testo.");
  });
  test("g5 · disegnaNote: le note della revisione a matita", async () => {
    const ol = document.createElement("ol");
    es.disegnaNote(ol, noteDellaFase(await esempio(), "txt-3"));
    uguale(ol.children.length, 5);
    uguale(ol.children[0].querySelector(".dove").textContent, "titolo");
    uguale(ol.children[0].querySelector(".tipo").textContent, "critica");
    contiene(ol.children[0].textContent, "Il titolo «Nebbia» è sostituito a matita");
    uguale(ol.children[3].querySelector(".tipo").textContent, "fisica");
  });
  test("g5 · disegnaNote: tipi strani, nessuna nota, niente HTML", () => {
    const ol = document.createElement("ol");
    es.disegnaNote(ol, [{ dove: "v. 1", tipo: "", testo: "<b>senza tipo</b>" }, { dove: "v. 2", tipo: "editorial", testo: "x" }]);
    uguale(ol.children[0].querySelector(".tipo").textContent, "nota");
    uguale(ol.children[1].querySelector(".tipo").textContent, "editorial");
    uguale(ol.querySelector("b"), null, "il testo delle note viene dal file: textContent o append, non innerHTML");
    es.disegnaNote(ol, []);
    uguale(ol.children.length, 1);
    uguale(ol.children[0].className, "vuoto");
    uguale(ol.children[0].textContent, "Nessuna nota per questa fase.");
  });
  test("g5 · disegnaGrafico: le mani di esempio.xml", async () => {
    const div = document.createElement("div");
    const svg = es.disegnaGrafico(div, "mani", await esempio(), CATALOGO);
    uguale(svg.localName, "svg");
    uguale(svg.namespaceURI, "http://www.w3.org/2000/svg");
    uguale(div.children.length, 1);
    uguale(Array.from(svg.querySelectorAll(".etichetta"), t => t.textContent), ["pen1", "pen2"], "in ordine alfabetico");
    uguale(svg.querySelector("title").textContent, "Interventi per mano");
  });
  test("g5 · disegnaGrafico: mappa, corpus, nessuna mano", async () => {
    const div = document.createElement("div");
    const mappa = es.disegnaGrafico(div, "mappa", await esempio(), CATALOGO);
    uguale(mappa.querySelectorAll("rect.cella.cambia title").length, 6, "in esempio.xml sei versi cambiano in qualche fase");
    const corpus = es.disegnaGrafico(div, "corpus", null, CATALOGO);
    uguale(corpus.querySelectorAll("rect.barra").length, 7, "una barra per file del catalogo");
    uguale(div.children.length, 1, "il grafico vecchio va tolto");
    const auin5 = await caricaXML(new URL("AuIn5.public.xml", dati));
    const p = es.disegnaGrafico(div, "mani", auin5, CATALOGO);
    uguale(p.className, "vuoto");
    uguale(p.textContent, "Nessun intervento con @hand in questo file.");
  });
  test("g5 · disegnaGrafico: un tipo sconosciuto", async () => {
    await lancia(() => es.disegnaGrafico(document.createElement("div"), "torta", null, CATALOGO), "grafico sconosciuto: torta");
  });
}
