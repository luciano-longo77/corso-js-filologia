// Test della settimana 2 · Array e oggetti.
// I dati sono il catalogo di dati/catalogo.js, più qualche piccolo catalogo
// inventato qui per i casi limite (voci senza mani, catalogo vuoto...).

import { test, uguale, vero, falso, lancia } from "../../strumenti/prova.js";
import { CATALOGO } from "../../dati/catalogo.js";

const voce = id => CATALOGO.find(v => v.id === id);
const ids = catalogo => catalogo.map(v => v.id);

export default function (es) {
  // ------------------------------------------------------------ G1
  test("g1 · descrizione di AuIn2", () => {
    uguale(es.descrizione(voce("AuIn2")), "AuIn2 · «Amore» · 28 gennaio 1931 · 18 versi");
  });
  test("g1 · descrizione di AuIn1 (data incerta, titolo con la virgola)", () => {
    uguale(es.descrizione(voce("AuIn1")),
      "AuIn1 · «Un triste canto, un dolce e triste canto» · fra il 1930 e il 1932 · 18 versi");
  });
  test("g1 · totaleInterventi su voci del catalogo", () => {
    uguale(es.totaleInterventi(voce("AuIn2")), 9, "AuIn2 ha 5 aggiunte e 4 cassature");
    uguale(es.totaleInterventi(voce("AuIn5")), 62, "AuIn5 ha 29 aggiunte e 33 cassature");
  });
  test("g1 · totaleInterventi quando manca qualcosa", () => {
    uguale(es.totaleInterventi({ interventi: { add: 2 } }), 2, "manca del: conta come 0");
    uguale(es.totaleInterventi({ interventi: { del: 3 } }), 3, "manca add: conta come 0");
    uguale(es.totaleInterventi({ interventi: { add: 0, del: 0 } }), 0, "zero e zero");
    uguale(es.totaleInterventi({}), 0, "manca tutto l'oggetto interventi: deve dare 0, non un errore");
  });
  test("g1 · siglaDi trova la sigla di una fase", () => {
    uguale(es.siglaDi(voce("AuIn2"), "txt-3"), "T1");
    uguale(es.siglaDi(voce("AuIn2"), "txt-c"), "Tc", "la prima fase");
    uguale(es.siglaDi(voce("Esempio1"), "txt-1"), "Tb0", "nel file didattico la sigla è Tb0");
  });
  test("g1 · siglaDi con una fase che non c'è", () => {
    uguale(es.siglaDi(voce("AuIn2"), "txt-9"), null, "nessuna fase txt-9: deve restituire null");
    uguale(es.siglaDi({ fasi: [] }, "txt-c"), null, "nessuna fase del tutto");
  });
  test("g1 · manoPrevalente", () => {
    uguale(es.manoPrevalente(voce("AuIn2")), "pen1", "AuIn2: pen2 3, pen1 6");
    uguale(es.manoPrevalente(voce("AuIn2_2")), "pen2", "AuIn2_2: pen2 5, pen1 2");
    uguale(es.manoPrevalente({ mani: { pen1: 4, pen2: 4 } }), "pen1", "a parità vince la prima");
    uguale(es.manoPrevalente({ mani: { pen2: 1, pen1: 1 } }), "pen2", "a parità vince la prima");
  });
  test("g1 · manoPrevalente senza mani", () => {
    uguale(es.manoPrevalente(voce("AuIn5")), null, "AuIn5 non dichiara mani: deve restituire null");
    uguale(es.manoPrevalente({}), null, "manca l'oggetto mani: deve restituire null");
  });

  // ------------------------------------------------------------ G2
  test("g2 · titoli del catalogo", () => {
    const t = es.titoli(CATALOGO);
    uguale(t.length, 7, "un titolo per voce");
    uguale(t[0], "Un triste canto, un dolce e triste canto");
    uguale(t[6], "Novembre");
    uguale(es.titoli([]), [], "catalogo vuoto: array vuoto");
  });
  test("g2 · soloSpecimen", () => {
    const s = es.soloSpecimen(CATALOGO);
    uguale(ids(s), ["AuIn1", "AuIn2", "AuIn2_2", "AuIn3", "AuIn4", "AuIn5"]);
    vero(s[0] === CATALOGO[0], "deve restituire le voci stesse, non delle copie né solo gli id");
    uguale(CATALOGO.length, 7, "il catalogo originale non deve perdere voci");
  });
  test("g2 · piuLunghi", () => {
    uguale(es.piuLunghi(CATALOGO, 20), ["AuIn2_2", "AuIn3", "AuIn5"], "almeno 20 versi: 20 compreso");
    uguale(es.piuLunghi(CATALOGO, 100), [], "nessuno ha 100 versi");
    uguale(es.piuLunghi(CATALOGO, 0).length, 7, "con minimo 0 ci sono tutti");
  });
  test("g2 · conTotale aggiunge il totale", () => {
    const r = es.conTotale(voce("AuIn4"));
    uguale(r.totale, 7, "AuIn4: 4 + 3");
    uguale(r.titolo, "Il ritorno", "le altre proprietà restano");
    uguale(r.fasi.length, 4);
  });
  test("g2 · conTotale non modifica l'originale", () => {
    const originale = { id: "X", interventi: { add: 1, del: 1 } };
    const r = es.conTotale(originale);
    uguale(r, { id: "X", interventi: { add: 1, del: 1 }, totale: 2 });
    falso(r === originale, "deve restituire un oggetto nuovo (usa lo spread)");
    falso("totale" in originale, "l'oggetto originale non deve ricevere la proprietà totale");
  });

  // ------------------------------------------------------------ G3
  test("g3 · trova", () => {
    uguale(es.trova(CATALOGO, "AuIn3")?.titolo, "A una ballerina di tango");
    vero(es.trova(CATALOGO, "Esempio1") === voce("Esempio1"), "deve restituire la voce stessa");
    uguale(es.trova(CATALOGO, "AuIn9"), null, "id che non esiste: null, non undefined");
    uguale(es.trova([], "AuIn1"), null, "catalogo vuoto");
  });
  test("g3 · conSigla", () => {
    uguale(es.conSigla(CATALOGO, "T2"), ["AuIn1", "AuIn2", "AuIn5"]);
    uguale(es.conSigla(CATALOGO, "T3"), ["AuIn1"]);
    uguale(es.conSigla(CATALOGO, "T9"), [], "sigla che non esiste");
  });
  test("g3 · conSigla ignora maiuscole e minuscole", () => {
    uguale(es.conSigla(CATALOGO, "tb0").length, 7, "tb0 negli specimen e Tb0 nel file didattico");
    uguale(es.conSigla(CATALOGO, "TB1"), ["AuIn1", "AuIn2", "AuIn3", "AuIn4", "AuIn5", "Esempio1"]);
  });
  test("g3 · totaleVersi", () => {
    uguale(es.totaleVersi(CATALOGO), 153);
    uguale(es.totaleVersi([voce("AuIn4")]), 9, "una voce sola");
    uguale(es.totaleVersi([]), 0, "catalogo vuoto: serve il valore iniziale di reduce");
  });
  test("g3 · interventiPerMano", () => {
    uguale(es.interventiPerMano(CATALOGO), { pen1: 37, pen2: 18 });
    uguale(es.interventiPerMano([{ mani: { pen1: 2 } }, { mani: { pen1: 1, pen2: 4 } }, { mani: {} }]),
      { pen1: 3, pen2: 4 });
    uguale(es.interventiPerMano([voce("AuIn5")]), {}, "AuIn5 non ha mani");
    uguale(es.interventiPerMano([]), {}, "catalogo vuoto: oggetto vuoto");
  });
  test("g3 · interventiPerMano non modifica le voci", () => {
    const piccolo = [{ mani: { pen1: 2 } }, { mani: { pen1: 5 } }];
    es.interventiPerMano(piccolo);
    uguale(piccolo, [{ mani: { pen1: 2 } }, { mani: { pen1: 5 } }],
      "le voci ricevute devono restare com'erano: il totale va in un oggetto nuovo");
  });

  // ------------------------------------------------------------ G4
  test("g4 · perVersi", () => {
    uguale(es.perVersi([...CATALOGO]), ["AuIn2_2", "AuIn5", "AuIn3", "AuIn1", "AuIn2", "Esempio1", "AuIn4"],
      "dal più lungo al più breve; AuIn1 e AuIn2 hanno 18 versi: in ordine di id");
  });
  test("g4 · perVersi non cambia l'ordine del catalogo", () => {
    const copia = [...CATALOGO];
    es.perVersi(copia);
    uguale(ids(copia), ids(CATALOGO), "sort modifica l'array originale: usa toSorted");
  });
  test("g4 · perVersi a parità di versi", () => {
    const piccolo = [{ id: "b", versi: 5 }, { id: "c", versi: 9 }, { id: "a", versi: 5 }];
    uguale(es.perVersi(piccolo), ["c", "a", "b"]);
  });
  test("g4 · perTitolo", () => {
    const copia = [...CATALOGO];
    uguale(es.perTitolo(copia), ["A una ballerina di tango", "A una nuvola", "Amore", "Il ritorno",
      "Novembre", "Questo triste crepuscolo", "Un triste canto, un dolce e triste canto"]);
    uguale(ids(copia), ids(CATALOGO), "il catalogo non deve cambiare ordine");
  });
  test("g4 · perTitolo in ordine italiano, non per codice dei caratteri", () => {
    uguale(es.perTitolo([{ titolo: "Ottobre" }, { titolo: "estate" }, { titolo: "Èra" }, { titolo: "Alba" }]),
      ["Alba", "Èra", "estate", "Ottobre"],
      "con < e > le maiuscole e le lettere accentate finirebbero nel posto sbagliato");
  });
  test("g4 · sigleDistinte", () => {
    uguale(es.sigleDistinte(CATALOGO), ["Tc", "tb0", "tb1", "T1", "T2", "T3", "T5", "Tb0", "Tb1"]);
    uguale(es.sigleDistinte([]), [], "catalogo vuoto");
    vero(Array.isArray(es.sigleDistinte(CATALOGO)), "deve restituire un array, non il Set");
  });
  test("g4 · perCollocazione", () => {
    const g = es.perCollocazione(CATALOGO);
    vero(g instanceof Map, "deve restituire una Map");
    uguale(g.size, 6, "sei collocazioni diverse");
    uguale(g.get("Busta II, fascicolo 4,2"), ["AuIn2", "AuIn2_2"]);
    uguale(g.get("Busta 0, fascicolo 1"), ["Esempio1"]);
    uguale([...g.keys()][0], "Busta II, fascicolo 4,1", "le chiavi nell'ordine del catalogo");
    uguale(es.perCollocazione([]).size, 0, "catalogo vuoto: Map vuota");
  });

  // ------------------------------------------------------------ G5
  test("g5 · leggiCatalogo", () => {
    uguale(es.leggiCatalogo('[{"id": "AuIn1", "versi": 18}]'), [{ id: "AuIn1", versi: 18 }]);
    uguale(es.leggiCatalogo("[]"), [], "elenco vuoto");
    uguale(es.leggiCatalogo(JSON.stringify(CATALOGO)), CATALOGO, "andata e ritorno con JSON.stringify");
  });
  test("g5 · leggiCatalogo con un testo sbagliato", async () => {
    await lancia(() => es.leggiCatalogo('{"id": "AuIn1"}'), "il catalogo deve essere un elenco",
      "un oggetto solo non è un catalogo");
    await lancia(() => es.leggiCatalogo("[{'id': 'AuIn1'}]"), SyntaxError,
      "JSON vuole le virgolette doppie: deve lanciare l'errore di JSON.parse");
  });
  test("g5 · rigaTabella", () => {
    uguale(es.rigaTabella(voce("AuIn2")), "| AuIn2 | Amore | 28 gennaio 1931 | 18 | 4 | 6 | 9 |");
    uguale(es.rigaTabella(voce("AuIn5")), "| AuIn5 | A una nuvola | 5 aprile 1932 | 28 | 5 | 18 | 62 |");
  });
  test("g5 · tabellaMarkdown", () => {
    const copia = [...CATALOGO];
    const righe = es.tabellaMarkdown(copia).split("\n");
    uguale(righe.length, 9, "2 righe d'intestazione + 7 voci");
    uguale(righe[0], es.INTESTAZIONE[0]);
    uguale(righe[1], es.INTESTAZIONE[1]);
    uguale(righe[2], "| AuIn1 | Un triste canto, un dolce e triste canto | fra il 1930 e il 1932 | 18 | 5 | 6 | 7 |");
    uguale(righe[8], "| Esempio1 | Novembre | 14 novembre 1932 | 12 | 3 | 7 | 11 |", "Esempio1 in fondo");
    uguale(ids(copia), ids(CATALOGO), "il catalogo non deve cambiare ordine");
  });
  test("g5 · tabellaMarkdown ordina per id", () => {
    const righe = es.tabellaMarkdown([voce("AuIn4"), voce("AuIn2_2"), voce("AuIn2")]).split("\n");
    uguale(righe.slice(2).map(r => r.split(" | ")[0]), ["| AuIn2", "| AuIn2_2", "| AuIn4"]);
  });
  test("g5 · riepilogo degli specimen", () => {
    const specimen = CATALOGO.filter(v => !v.didattico);
    uguale(es.riepilogo(specimen),
      { componimenti: 6, manoscritti: 5, versi: 141, piuFasi: "AuIn1", mani: { pen1: 31, pen2: 12 } });
  });
  test("g5 · riepilogo di tutto il catalogo e di un catalogo vuoto", () => {
    uguale(es.riepilogo(CATALOGO),
      { componimenti: 7, manoscritti: 6, versi: 153, piuFasi: "AuIn1", mani: { pen1: 37, pen2: 18 } });
    uguale(es.riepilogo([]), { componimenti: 0, manoscritti: 0, versi: 0, piuFasi: null, mani: {} },
      "catalogo vuoto: piuFasi è null");
  });
}
