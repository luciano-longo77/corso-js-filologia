// Test della settimana 4 · Il TEI nel browser.
// I file si caricano con caricaXML (dalla cartella dati/) o si scrivono qui
// dentro, piccoli, con xml(`...`). Il tuo codice riceve documenti già pronti.

import { test, uguale, vero, falso, contiene, lancia, leggiTesto, caricaXML, xml } from "../../strumenti/prova.js";
import { CATALOGO } from "../../dati/catalogo.js";

const TEI = "http://www.tei-c.org/ns/1.0";

// Un piccolo TEI scritto con il prefisso tei: invece del namespace predefinito.
const CON_PREFISSO = `<tei:TEI xmlns:tei="${TEI}"><tei:text><tei:body>
  <tei:l n="1">uno</tei:l><tei:l n="2">due</tei:l>
</tei:body></tei:text></tei:TEI>`;

// Un piccolo TEI con, in mezzo, un elemento <l> di un ALTRO vocabolario.
const CON_INTRUSO = `<TEI xmlns="${TEI}" xmlns:x="urn:altro-vocabolario"><text><body>
  <l n="1">uno</l><x:l>intruso</x:l><l n="2">due</l>
</body></text></TEI>`;

// Funzioni di comodo dei test (non dipendono dai tuoi esercizi).
const primo = (doc, nome) => doc.getElementsByTagNameNS(TEI, nome)[0];
const verso = (doc, n) => Array.from(doc.getElementsByTagNameNS(TEI, "l")).find(l => l.getAttribute("n") === n);
const conId = (doc, id) => Array.from(doc.getElementsByTagName("*"))
  .find(e => e.getAttributeNS("http://www.w3.org/XML/1998/namespace", "id") === id);
const spazi = s => s.replace(/\s+/g, " ").trim();

export default function (es, { dati }) {
  const esempio = () => caricaXML(new URL("esempio.xml", dati));

  // ------------------------------------------------------------ G1
  test("g1 · haErrori: false per un XML ben formato", () => {
    const doc = new DOMParser().parseFromString(`<l n="1">a</l>`, "application/xml");
    falso(es.haErrori(doc), "<l n=\"1\">a</l> è ben formato");
  });

  test("g1 · haErrori: true per un tag chiuso male", () => {
    const doc = new DOMParser().parseFromString(`<lg><l n="1">a</lg>`, "application/xml");
    vero(es.haErrori(doc), "<lg><l n=\"1\">a</lg> non è ben formato: </lg> chiude un <l>");
  });

  test("g1 · haErrori: true per esempio-rotto.xml, false per esempio.xml", async () => {
    const rotto = new DOMParser().parseFromString(await leggiTesto(new URL("esempio-rotto.xml", dati)), "application/xml");
    const buono = new DOMParser().parseFromString(await leggiTesto(new URL("esempio.xml", dati)), "application/xml");
    vero(es.haErrori(rotto), "esempio-rotto.xml ha un </lg> al posto di </l>");
    falso(es.haErrori(buono), "esempio.xml è ben formato");
  });

  test("g1 · leggiXML restituisce un documento", () => {
    const doc = es.leggiXML(`<TEI xmlns="${TEI}"><text/></TEI>`);
    uguale(doc.nodeType, 9, "deve restituire il documento (nodeType 9), non un elemento");
    uguale(doc.documentElement.nodeName, "TEI");
  });

  test("g1 · leggiXML lancia un errore con un XML non ben formato", async () => {
    const testo = await leggiTesto(new URL("esempio-rotto.xml", dati));
    await lancia(() => es.leggiXML(testo), "XML non ben formato",
      "con esempio-rotto.xml deve lanciare un Error con il messaggio «XML non ben formato»");
    await lancia(() => es.leggiXML("Novembre"), "XML non ben formato", "un testo senza tag non è XML");
  });

  test("g1 · nomiDeiFigli della radice e di <titleStmt>", async () => {
    const doc = await esempio();
    uguale(es.nomiDeiFigli(doc.documentElement), ["teiHeader", "text"]);
    uguale(es.nomiDeiFigli(primo(doc, "titleStmt")), ["title", "respStmt"]);
  });

  test("g1 · nomiDeiFigli: solo i figli diretti, niente testo", async () => {
    const doc = await esempio();
    uguale(es.nomiDeiFigli(verso(doc, "2")), ["app"], "il v. 2 ha un solo figlio elemento, l'<app>; il testo non conta");
    uguale(es.nomiDeiFigli(verso(doc, "1")), [], "il v. 1 contiene solo testo: nessun figlio elemento");
  });

  test("g1 · percorso fino al titolo", async () => {
    const doc = await esempio();
    const titolo = es.percorso(doc, ["TEI", "teiHeader", "fileDesc", "titleStmt", "title"]);
    vero(titolo !== null, "il percorso esiste: non deve restituire null");
    uguale(titolo.textContent, "Novembre");
  });

  test("g1 · percorso fino al primo <witness>, partendo da un elemento", async () => {
    const doc = await esempio();
    const w = es.percorso(primo(doc, "text"), ["front", "div", "listWit", "witness"]);
    uguale(w && w.textContent, "Tc, testo critico", "il primo <witness> è quello di Tc");
  });

  test("g1 · percorso: null se un passo manca, l'elemento stesso con []", async () => {
    const doc = await esempio();
    uguale(es.percorso(doc, ["TEI", "teiHeader", "listWit"]), null, "<listWit> non è figlio di <teiHeader>");
    uguale(es.percorso(doc, ["TEI", "text", "body", "div", "l"]), null,
      "i <l> sono nipoti del <div>, non figli: il percorso deve passare per <lg>");
    const radice = doc.documentElement;
    vero(es.percorso(radice, []) === radice, "con un elenco vuoto deve restituire la partenza");
  });

  // ------------------------------------------------------------ G2
  test("g2 · elementiTEI conta i <witness> e i <l> di esempio.xml", async () => {
    const doc = await esempio();
    const w = es.elementiTEI(doc, "witness");
    vero(Array.isArray(w), "deve restituire un array vero (Array.from), non una HTMLCollection");
    uguale(w.length, 4);
    uguale(es.elementiTEI(doc, "l").length, 12);
    uguale(es.elementiTEI(doc, "lem"), [], "esempio.xml non ha <lem>");
  });

  test("g2 · elementiTEI cerca dentro l'elemento indicato", async () => {
    const doc = await esempio();
    uguale(es.elementiTEI(verso(doc, "2"), "rdg").length, 4, "il v. 2 ha un <app> con 4 <rdg>");
  });

  test("g2 · elementiTEI: con il prefisso tei: e senza intrusi", () => {
    uguale(es.elementiTEI(xml(CON_PREFISSO), "l").length, 2, "<tei:l> è un <l> TEI come gli altri");
    const nomi = es.elementiTEI(xml(CON_INTRUSO), "l").map(l => l.textContent);
    uguale(nomi, ["uno", "due"], "<x:l> ha lo stesso nome locale ma un altro namespace: non è TEI");
  });

  test("g2 · xmlId", async () => {
    const doc = await esempio();
    uguale(es.xmlId(doc.documentElement), "Esempio1");
    uguale(es.xmlId(primo(doc, "witness")), "txt-c");
    uguale(es.xmlId(verso(doc, "1")), null, "un <l> senza xml:id: null");
  });

  test("g2 · xmlId non confonde xml:id con id", () => {
    const doc = xml(`<TEI xmlns="${TEI}"><l id="sbagliato">a</l></TEI>`);
    uguale(es.xmlId(doc.documentElement.firstElementChild), null, "id senza prefisso non è xml:id");
  });

  test("g2 · attributi di un <rdg> e di un <witness>", async () => {
    const doc = await esempio();
    const rdg = verso(doc, "2").getElementsByTagNameNS(TEI, "rdg")[1];
    uguale(es.attributi(rdg), { wit: "#txt-1", varSeq: "1" });
    uguale(es.attributi(primo(doc, "witness")), { "xml:id": "txt-c" }, "la chiave è il nome con il prefisso");
    uguale(es.attributi(primo(doc, "lg")), { type: "stanza", n: "1" });
  });

  test("g2 · attributi: {} senza attributi, xmlns sulla radice", async () => {
    const doc = await esempio();
    uguale(es.attributi(primo(doc, "body")), {});
    uguale(es.attributi(doc.documentElement), { xmlns: TEI, "xml:id": "Esempio1", "xml:lang": "it" },
      "sulla radice anche la dichiarazione xmlns è un attributo");
  });

  test("g2 · puntatori: uno o più, con il #", () => {
    uguale(es.puntatori("#txt-1 #txt-2"), ["txt-1", "txt-2"]);
    uguale(es.puntatori("#txt-1 #txt-2 #txt-3"), ["txt-1", "txt-2", "txt-3"]);
    uguale(es.puntatori("#pen2"), ["pen2"]);
  });

  test("g2 · puntatori: spazi in più, pezzi senza #, valori vuoti", () => {
    uguale(es.puntatori("  #pen2 "), ["pen2"], "gli spazi all'inizio e alla fine non danno pezzi vuoti");
    uguale(es.puntatori("#txt-1   #txt-3"), ["txt-1", "txt-3"], "più spazi di fila");
    uguale(es.puntatori("txt-1 #txt-3"), ["txt-3"], "«txt-1» senza # non è un puntatore interno");
    uguale(es.puntatori(""), []);
    uguale(es.puntatori(null), [], "getAttribute dà null se l'attributo manca: puntatori(null) deve dare []");
  });

  // ------------------------------------------------------------ G3
  test("g3 · normalizzaSpazi", () => {
    uguale(es.normalizzaSpazi("  e\n      il pioppo\n   nudo "), "e il pioppo nudo");
    uguale(es.normalizzaSpazi("la\tnebbia  scende"), "la nebbia scende", "anche tabulazioni e spazi doppi");
    uguale(es.normalizzaSpazi("\n   "), "");
    uguale(es.normalizzaSpazi("Novembre"), "Novembre");
  });

  test("g3 · tipiDeiFigli del v. 2 e del v. 1", async () => {
    const doc = await esempio();
    uguale(es.tipiDeiFigli(verso(doc, "2")), ["#testo", "app", "#testo"]);
    uguale(es.tipiDeiFigli(verso(doc, "1")), ["#testo"]);
  });

  test("g3 · tipiDeiFigli conta anche gli spazi fra i tag e i commenti", async () => {
    const doc = await esempio();
    const lw = primo(doc, "listWit");
    uguale(es.tipiDeiFigli(lw), ["#testo", "witness", "#testo", "witness", "#testo", "witness", "#testo", "witness", "#testo"],
      "gli a capo fra un <witness> e l'altro sono nodi di testo");
    const piccolo = xml(`<l>a<!-- dubbio -->b<lb/></l>`).documentElement;
    uguale(es.tipiDeiFigli(piccolo), ["#testo", "#commento", "#testo", "lb"]);
  });

  test("g3 · testoDiretto", async () => {
    const doc = await esempio();
    uguale(es.testoDiretto(verso(doc, "2")), "e nudo tace nella sera;");
    uguale(es.testoDiretto(verso(doc, "1")), "La nebbia scende lenta sui fossati");
    uguale(es.testoDiretto(verso(doc, "2").firstElementChild), "", "l'<app> contiene solo <rdg> e a capo");
  });

  test("g3 · testoSenzaNote del v. 11 e del v. 6", async () => {
    const doc = await esempio();
    uguale(es.testoSenzaNote(verso(doc, "11")), "ma questa sera è tutta del silenzio",
      "la <note type=\"physical\"> non fa parte del verso");
    uguale(es.testoSenzaNote(verso(doc, "6")), "resta l'odore buono buono buono della legna:",
      "si tolgono le note, ma i quattro <rdg> restano tutti (quello con <space/> è vuoto)");
  });

  test("g3 · testoSenzaNote non modifica l'originale", async () => {
    const doc = await esempio();
    const v11 = verso(doc, "11");
    es.testoSenzaNote(v11);
    uguale(v11.getElementsByTagNameNS(TEI, "note").length, 1, "la nota deve restare nel documento: lavora su una copia");
  });

  // ------------------------------------------------------------ G4
  test("g4 · antenati di un <rdg> del v. 2", async () => {
    const doc = await esempio();
    const rdg = verso(doc, "2").getElementsByTagNameNS(TEI, "rdg")[1];
    uguale(es.antenati(rdg), ["app", "l", "lg", "div", "body", "text", "TEI"]);
  });

  test("g4 · antenati della radice e di un <witness>", async () => {
    const doc = await esempio();
    uguale(es.antenati(doc.documentElement), [], "la radice non ha antenati elemento (il suo genitore è il documento)");
    uguale(es.antenati(primo(doc, "witness")), ["listWit", "div", "front", "text", "TEI"]);
  });

  test("g4 · trovaPerId", async () => {
    const doc = await esempio();
    const w = es.trovaPerId(doc, "txt-2");
    uguale(w && w.localName, "witness");
    uguale(w && w.textContent, "Tb1, correzioni nella stessa campagna (inchiostro)");
    uguale(es.trovaPerId(doc, "pen2")?.getAttribute("medium"), "matita");
    uguale(es.trovaPerId(doc, "Esempio1"), doc.documentElement, "anche la radice ha un xml:id");
  });

  test("g4 · trovaPerId: null se non c'è", async () => {
    const doc = await esempio();
    uguale(es.trovaPerId(doc, "txt-9"), null);
    uguale(es.trovaPerId(doc, "#txt-1"), null, "l'id si dà senza #");
  });

  test("g4 · risolvi i puntatori di @wit", async () => {
    const doc = await esempio();
    const trovati = es.risolvi(doc, "#txt-1 #txt-2");
    uguale(trovati.length, 2);
    vero(trovati[0] === conId(doc, "txt-1") && trovati[1] === conId(doc, "txt-2"),
      "devono essere proprio i due <witness> txt-1 e txt-2, in quest'ordine");
  });

  test("g4 · risolvi: null al posto dei puntatori pendenti, [] senza valore", async () => {
    const doc = await esempio();
    const r = es.risolvi(doc, "#pen2 #pen9");
    uguale(r.length, 2);
    vero(r[0] === conId(doc, "pen2"), "il primo è il <handNote> pen2");
    uguale(r[1], null, "pen9 non esiste: null");
    uguale(es.risolvi(doc, null), []);
  });

  test("g4 · testoSenza: saltare le note e i <rdg>", async () => {
    const doc = await esempio();
    uguale(spazi(es.testoSenza(verso(doc, "11"), ["note"])), "ma questa sera è tutta del silenzio");
    uguale(spazi(es.testoSenza(verso(doc, "3"), ["rdg"])), "dalla cascina un lume", "senza i <rdg> resta il testo comune");
    uguale(spazi(es.testoSenza(verso(doc, "12"), ["del", "note"])),
      "e di una mano che non scrive più. e della mano che non sa scrivere. e di una mano che non scrive più.",
      "si salta il contenuto del <del>, ma non quello che viene dopo");
  });

  test("g4 · testoSenza: con [] è textContent, e i commenti non contano", async () => {
    const doc = await esempio();
    const v2 = verso(doc, "2");
    uguale(es.testoSenza(v2, []), v2.textContent, "senza niente da saltare il risultato è lo stesso di textContent");
    const l = xml(`<l>Do<!-- d? -->mani <del>forse</del>sereno</l>`).documentElement;
    uguale(es.testoSenza(l, ["del"]), "Domani sereno", "commenti e <del> non danno testo");
  });

  // ------------------------------------------------------------ G5
  test("g5 · fasi di esempio.xml", async () => {
    uguale(es.fasi(await esempio()), [
      { id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" },
      { id: "txt-2", sigla: "Tb1" }, { id: "txt-3", sigla: "T1" },
    ]);
  });

  test("g5 · fasi: sigla senza virgola", () => {
    const doc = xml(`<TEI xmlns="${TEI}"><listWit><witness xml:id="txt-1"> Tb0 </witness></listWit></TEI>`);
    uguale(es.fasi(doc), [{ id: "txt-1", sigla: "Tb0" }]);
  });

  test("g5 · maniDichiarate", async () => {
    uguale(es.maniDichiarate(await esempio()), [
      { id: "pen1", medium: "inchiostro-nero" }, { id: "pen2", medium: "matita" },
    ]);
  });

  test("g5 · maniDichiarate: AuIn5 non ne ha, AuIn1 sì", async () => {
    uguale(es.maniDichiarate(await caricaXML(new URL("AuIn5.public.xml", dati))), [],
      "AuIn5 ha solo un <handNote> in <handDesc>, senza xml:id");
    uguale(es.maniDichiarate(await caricaXML(new URL("AuIn1.public.xml", dati))),
      [{ id: "pen1", medium: "inchiostro-nero" }, { id: "pen2", medium: "matita-grigia" }]);
  });

  test("g5 · maniDichiarate: medium mancante → null", () => {
    const doc = xml(`<TEI xmlns="${TEI}"><handNotes><handNote xml:id="pen1"/></handNotes></TEI>`);
    uguale(es.maniDichiarate(doc), [{ id: "pen1", medium: null }]);
  });

  test("g5 · interventi di esempio.xml", async () => {
    const lista = es.interventi(await esempio());
    uguale(lista.length, 11, "6 <add> e 5 <del> nel <body>");
    uguale(lista[0], { tipo: "del", mano: "pen2", verso: null }, "il primo è nel titolo: nessun verso");
    uguale(lista[2], { tipo: "del", mano: "pen1", verso: "2" });
    uguale(lista[6], { tipo: "add", mano: "pen1", verso: "6" }, "l'aggiunta di «buono»");
    uguale(lista.map(i => i.verso), [null, null, "2", "2", "3", "3", "6", "7", "7", "12", "12"]);
  });

  test("g5 · interventi: mano null senza @hand, niente header", async () => {
    const doc = xml(`<TEI xmlns="${TEI}"><teiHeader><title><del>Amori</del></title></teiHeader>
      <text><body><l n="1">a<add>b</add></l><l n="2"><del hand="#pen1 #pen2">c</del></l></body></text></TEI>`);
    uguale(es.interventi(doc), [
      { tipo: "add", mano: null, verso: "1" },
      { tipo: "del", mano: "pen1", verso: "2" },
    ], "il <del> nell'header non conta; con due mani si prende la prima");
  });

  test("g5 · interventi: gli specimen AuIn2 e AuIn5", async () => {
    const au2 = es.interventi(await caricaXML(new URL("AuIn2.public.xml", dati)));
    uguale(au2.length, 9, "AuIn2: 5 <add> e 4 <del> nel <body> (i due <del> dell'header non contano)");
    const au5 = es.interventi(await caricaXML(new URL("AuIn5.public.xml", dati)));
    uguale(au5.length, 62);
    vero(au5.every(i => i.mano === null), "AuIn5 non usa @hand");
  });

  test("g5 · perMano", async () => {
    uguale(es.perMano(es.interventi(await esempio())), { pen2: { add: 3, del: 3 }, pen1: { add: 3, del: 2 } });
    uguale(es.perMano([]), {});
    uguale(es.perMano([{ tipo: "add", mano: null, verso: "1" }, { tipo: "add", mano: null, verso: "2" }]),
      { "senza mano": { add: 2, del: 0 } });
  });

  test("g5 · schedaTEI di esempio.xml", async () => {
    const s = es.schedaTEI(await esempio());
    uguale(s.id, "Esempio1");
    uguale(s.titolo, "Novembre");
    uguale(s.data, "14 novembre 1932");
    uguale(s.collocazione, "Busta 0, fascicolo 1");
    uguale(s.versi, 12);
    uguale(s.luoghi, 7);
    uguale(s.interventi, { add: 6, del: 5 });
    uguale(s.mani, { pen2: 6, pen1: 6 }, "il <retrace> del v. 11 ha @hand: conta anche lui");
  });

  test("g5 · schedaTEI rifà il CATALOGO per tutti i sette file", async () => {
    for (const voce of CATALOGO) {
      const s = es.schedaTEI(await caricaXML(new URL(voce.file, dati)));
      const { file, incipit, explicit, didattico, ...attesa } = voce;
      uguale(s, attesa, `la scheda di ${voce.file} non corrisponde al catalogo`);
    }
  });
}
