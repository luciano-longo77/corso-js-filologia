// Test della settimana 6 · Ricostruire le fasi.
// Il testo di ogni fase di esempio.xml è stato ricostruito a mano, verso per
// verso, a partire dalla codifica: è la tabella TESTI qui sotto.

import { test, uguale, vero, falso, contiene, caricaXML, xml } from "../../strumenti/prova.js";

const T = 'xmlns="http://www.tei-c.org/ns/1.0"';
const SPECIMEN = ["AuIn1", "AuIn2", "AuIn2_2", "AuIn3", "AuIn4", "AuIn5"];
const ORDINE = ["txt-1", "txt-2", "txt-3"];          // l'ordine genetico di esempio.xml

// Titolo e versi di «Novembre» (esempio.xml) in ogni fase, ricostruiti a mano.
const COMUNI = {
  1: "La nebbia scende lenta sui fossati",
  4: "come un pensiero che non trova voce.",
  5: "Mia madre chiude i vetri, e nella stanza",
  8: "il grigio lungo delle cose fer[me].",
  9: "Domani forse tornerà il sereno,",
  11: "ma questa sera è tutta del silenzio",
};
const TESTI = {
  "txt-c": { titolo: "Novembre", 2: "e il pioppo nudo tace nella sera;", 3: "dalla cascina un lume si rivela",
    6: "resta l'odore buono della legna:", 7: "io guardo il campo e il campo mi rimanda",
    10: "domani il sole sopra le colline;", 12: "e di una mano che non scrive più." },
  "txt-1": { titolo: "Nebbia", 2: "e l'albero nudo tace nella sera;", 3: "dalla cascina un lume si dichiara",
    6: "resta l'odore ___ della legna:", 7: "io guardo i campi e i campi mi rimanda",
    10: "domani il sole sopra la colline;", 12: "e della mano che non sa scrivere." },
  "txt-2": { titolo: "Nebbia", 2: "e il pioppo nudo tace nella sera;", 3: "dalla cascina un lume si dichiara",
    6: "resta l'odore buono della legna:", 7: "io guardo il campo e il campo mi rimanda",
    10: "domani il sole sopra la colline;", 12: "e della mano che non sa scrivere." },
  "txt-3": { titolo: "Novembre", 2: "e il pioppo nudo tace nella sera;", 3: "dalla cascina un lume si rivela",
    6: "resta l'odore buono della legna:", 7: "io guardo il campo e il campo mi rimanda",
    10: "domani il sole sopra la colline;", 12: "e di una mano che non scrive più." },
};
function versoAtteso(fase, n) { return COMUNI[n] ?? TESTI[fase][n]; }

export default function (es, { dati }) {
  const carica = nome => caricaXML(new URL(nome, dati));
  const esempio = () => carica("esempio.xml");
  const specimen = id => carica(`${id}.public.xml`);
  const tutti = (doc, nome) => Array.from(doc.getElementsByTagNameNS("http://www.tei-c.org/ns/1.0", nome));
  const verso = (doc, n) => tutti(doc, "l").find(l => l.getAttribute("n") === String(n));
  const primoApp = el => el.getElementsByTagNameNS("http://www.tei-c.org/ns/1.0", "app")[0];
  const wit = rdg => (rdg === null ? null : rdg.getAttribute("wit"));

  // ------------------------------------------------------------------ G1
  test("g1 · fasi: le quattro fasi di esempio.xml", async () => {
    uguale(es.fasi(await esempio()), [
      { id: "txt-c", sigla: "Tc", descrizione: "testo critico" },
      { id: "txt-1", sigla: "Tb0", descrizione: "prima stesura" },
      { id: "txt-2", sigla: "Tb1", descrizione: "correzioni nella stessa campagna (inchiostro)" },
      { id: "txt-3", sigla: "T1", descrizione: "revisione a matita" },
    ]);
  });

  test("g1 · fasi: sigle normalizzate negli specimen (tb0 → Tb0)", async () => {
    const f = es.fasi(await specimen("AuIn2"));
    uguale(f.map(x => x.sigla), ["Tc", "Tb0", "Tb1", "T1", "T2"], "le sigle «tb0», «tb1» vanno scritte nella forma normativa");
    uguale(f[2].descrizione, "intervento immediato su tb0", "la descrizione resta com'è, senza spazi ai bordi");
    const f5 = es.fasi(await specimen("AuIn5"));
    uguale(f5[0], { id: "txt-c", sigla: "Tc", descrizione: "Edizione critica." });
  });

  test("g1 · fasi: witness senza virgola, e file senza listWit", () => {
    const doc = xml(`<TEI ${T}><text><front><div><listWit>
      <witness xml:id="txt-1"> Tb0 </witness><witness xml:id="txt-2">T1,  a   matita </witness>
      </listWit></div></front></text></TEI>`);
    uguale(es.fasi(doc), [
      { id: "txt-1", sigla: "Tb0", descrizione: "" },
      { id: "txt-2", sigla: "T1", descrizione: "a matita" },
    ], "senza virgola la descrizione è \"\"; gli spazi della descrizione si normalizzano");
    uguale(es.fasi(xml(`<TEI ${T}><text><body/></text></TEI>`)), [], "senza <witness> si restituisce []");
  });

  test("g1 · fasiNominate: i puntatori di @wit senza #", () => {
    const doc = xml(`<app ${T}><rdg wit="#txt-1 #txt-2"/><rdg wit="  #txt-3    #txt-c "/><rdg/><rdg wit=""/></app>`);
    const [a, b, c, d] = tutti(doc, "rdg");
    uguale(es.fasiNominate(a), ["txt-1", "txt-2"]);
    uguale(es.fasiNominate(b), ["txt-3", "txt-c"], "gli spazi in più non devono produrre id vuoti");
    uguale(es.fasiNominate(c), [], "un <rdg> senza @wit non nomina nessuna fase");
    uguale(es.fasiNominate(d), [], "@wit vuoto: []");
  });

  test("g1 · ordineGenetico: tutte le fasi tranne txt-c", async () => {
    uguale(es.ordineGenetico(es.fasi(await esempio())), ["txt-1", "txt-2", "txt-3"]);
    uguale(es.ordineGenetico(es.fasi(await specimen("AuIn5"))), ["txt-1", "txt-2", "txt-3", "txt-4", "txt-5"]);
    const senzaTc = [{ id: "txt-1", sigla: "Tb0", descrizione: "" }, { id: "txt-2", sigla: "T1", descrizione: "" }];
    uguale(es.ordineGenetico(senzaTc), ["txt-1", "txt-2"], "se txt-c non c'è, restano tutte");
    uguale(senzaTc.length, 2, "l'array ricevuto non va modificato");
  });

  test("g1 · controllaLuogo: in esempio.xml ogni luogo nomina tutte le fasi", async () => {
    const doc = await esempio();
    const elenco = es.fasi(doc);
    for (const app of tutti(doc, "app")) {
      uguale(es.controllaLuogo(app, elenco), { mancanti: [], sconosciute: [] });
    }
  });

  test("g1 · controllaLuogo: le fasi che mancano negli specimen", async () => {
    const doc = await specimen("AuIn1");
    uguale(es.controllaLuogo(tutti(doc, "app")[0], es.fasi(doc)), { mancanti: ["txt-4", "txt-5"], sconosciute: [] },
      "il titolo di AuIn1 non nomina T2 e T3");
    const doc4 = await specimen("AuIn4");
    uguale(es.controllaLuogo(tutti(doc4, "app")[0], es.fasi(doc4)), { mancanti: ["txt-c"], sconosciute: [] },
      "il v. 2 di AuIn4 non nomina il testo critico");
  });

  test("g1 · controllaLuogo: fasi sconosciute, ripetute, e rdg annidati", () => {
    const elenco = [{ id: "txt-c" }, { id: "txt-1" }, { id: "txt-2" }];
    const doc = xml(`<app ${T}><rdg wit="#txt-1 #txt-9"/><rdg wit="#txt-9 #txt-c">
      <app><rdg wit="#txt-2"/></app></rdg><note>nota</note></app>`);
    uguale(es.controllaLuogo(doc.documentElement, elenco), { mancanti: ["txt-2"], sconosciute: ["txt-9"] },
      "contano solo i <rdg> figli diretti; txt-9 si elenca una volta sola");
  });

  // ------------------------------------------------------------------ G2
  test("g2 · rdgDellaFase: il rdg di ogni fase al v. 2", async () => {
    const app = primoApp(verso(await esempio(), 2));
    uguale(wit(es.rdgDellaFase(app, "txt-c")), "#txt-c");
    uguale(wit(es.rdgDellaFase(app, "txt-1")), "#txt-1");
    uguale(wit(es.rdgDellaFase(app, "txt-2")), "#txt-2");
    uguale(wit(es.rdgDellaFase(app, "txt-3")), "#txt-3");
    uguale(es.rdgDellaFase(app, "txt-9"), null, "una fase che nessun rdg nomina: null");
  });

  test("g2 · rdgDellaFase: un rdg che nomina più fasi", async () => {
    const app = primoApp(verso(await esempio(), 10));
    const rdg = es.rdgDellaFase(app, "txt-2");
    uguale(wit(rdg), "#txt-1 #txt-2 #txt-3");
    vero(rdg === es.rdgDellaFase(app, "txt-3"), "txt-2 e txt-3 condividono lo stesso elemento <rdg>");
    uguale(es.rdgDellaFase(app, "txt"), null, "«txt» non è «txt-1»: confronta gli id interi, non pezzi di stringa");
  });

  test("g2 · rdgDellaFase: solo i rdg figli diretti, e il primo", () => {
    const doc = xml(`<app ${T}><rdg wit="#txt-1"><app><rdg wit="#txt-2" n="dentro"/></app></rdg>
      <rdg wit="#txt-2" n="primo"/><rdg wit="#txt-2" n="secondo"/></app>`);
    uguale(es.rdgDellaFase(doc.documentElement, "txt-2").getAttribute("n"), "primo");
  });

  test("g2 · rdgPerFase: la fase nominata e l'eredità", () => {
    const doc = xml(`<app ${T}><rdg wit="#txt-1">a</rdg><rdg wit="#txt-3">b</rdg><rdg wit="#txt-c">c</rdg></app>`);
    const app = doc.documentElement;
    uguale(es.rdgPerFase(app, "txt-3", ORDINE).textContent, "b", "txt-3 è nominata");
    uguale(es.rdgPerFase(app, "txt-2", ORDINE).textContent, "a", "txt-2 non è nominata: eredita da txt-1");
    uguale(es.rdgPerFase(app, "txt-c", ORDINE).textContent, "c");
    uguale(es.rdgPerFase(app, "txt-7", ORDINE), null, "una fase che non è nell'ordine: null");
  });

  test("g2 · rdgPerFase: il testo critico non eredita, la prima fase nemmeno", () => {
    const doc = xml(`<app ${T}><rdg wit="#txt-2">a</rdg><rdg wit="#txt-3">b</rdg></app>`);
    uguale(es.rdgPerFase(doc.documentElement, "txt-c", ORDINE), null, "txt-c senza rdg: null, niente eredità");
    uguale(es.rdgPerFase(doc.documentElement, "txt-1", ORDINE), null, "prima di txt-1 non c'è niente da cui ereditare");
  });

  test("g2 · rdgPerFase: gli specimen", async () => {
    const d1 = await specimen("AuIn1");
    const o1 = es.ordineGenetico(es.fasi(d1));
    const titolo = tutti(d1, "app")[0];
    uguale(wit(es.rdgPerFase(titolo, "txt-4", o1)), "#txt-3", "AuIn1: T2 eredita il titolo di T1");
    uguale(wit(es.rdgPerFase(titolo, "txt-5", o1)), "#txt-3", "AuIn1: anche T3 risale fino a T1");
    const d22 = await specimen("AuIn2_2");
    const o22 = es.ordineGenetico(es.fasi(d22));
    uguale(es.rdgPerFase(tutti(d22, "app")[1], "txt-c", o22), null,
      "AuIn2_2: i due versi cassati non esistono nel testo critico");
    const d4 = await specimen("AuIn4");
    const o4 = es.ordineGenetico(es.fasi(d4));
    uguale(es.rdgPerFase(tutti(d4, "app")[4], "txt-1", o4), null, "AuIn4, v. 8: l'aggiunta non esiste in Tb0");
    uguale(wit(es.rdgPerFase(tutti(d4, "app")[4], "txt-2", o4)), "#txt-2");
  });

  test("g2 · lettureInOrdine: il titolo di esempio.xml", async () => {
    const app = tutti(await esempio(), "app")[0];
    uguale(es.lettureInOrdine(app, ORDINE).map(wit), ["#txt-1 #txt-2", "#txt-3", "#txt-c"]);
  });

  test("g2 · lettureInOrdine: varSeq come numero, e il documento non cambia", () => {
    const doc = xml(`<app ${T}><rdg wit="#txt-c"/><rdg wit="#txt-3" varSeq="10"/><rdg wit="#txt-1" varSeq="9"/>
      <note>n</note><rdg wit="#txt-2" varSeq="9.5"/></app>`);
    const app = doc.documentElement;
    uguale(es.lettureInOrdine(app, ORDINE).map(wit), ["#txt-1", "#txt-2", "#txt-3", "#txt-c"],
      "\"10\" viene dopo \"9\" solo se lo confronti come numero");
    uguale(Array.from(app.children).map(c => c.localName === "rdg" ? wit(c) : "note"),
      ["#txt-c", "#txt-3", "#txt-1", "note", "#txt-2"], "l'ordine degli elementi nel documento non va toccato");
  });

  test("g2 · lettureInOrdine: varSeq vince, ma solo se c'è su tutte", () => {
    const tutteConVarSeq = xml(`<app ${T}><rdg wit="#txt-1" varSeq="2"/><rdg wit="#txt-2" varSeq="1"/></app>`);
    uguale(es.lettureInOrdine(tutteConVarSeq.documentElement, ORDINE).map(wit), ["#txt-2", "#txt-1"],
      "se tutte le letture hanno @varSeq, decide @varSeq");
    const miste = xml(`<app ${T}><rdg wit="#txt-c"/><rdg wit="#txt-3"/><rdg wit="#txt-2" varSeq="1"/><rdg wit="#txt-1 #txt-c"/></app>`);
    uguale(es.lettureInOrdine(miste.documentElement, ORDINE).map(wit), ["#txt-1 #txt-c", "#txt-2", "#txt-3", "#txt-c"],
      "se ne manca una, decide l'ordine genetico (la fase più antica nominata)");
  });

  test("g2 · lettureInOrdine: gli specimen, senza varSeq", async () => {
    const doc = await specimen("AuIn2");
    const ordine = es.ordineGenetico(es.fasi(doc));
    const app = tutti(doc, "app")[2];
    uguale(es.lettureInOrdine(app, ordine).map(wit), ["#txt-1", "#txt-2", "#txt-3 #txt-4 #txt-c"]);
    const d1 = await specimen("AuIn1");
    const v11 = primoApp(verso(d1, 11));
    uguale(es.lettureInOrdine(v11, es.ordineGenetico(es.fasi(d1))).map(wit), ["#txt-1 #txt-2 #txt-3 #txt-4", "#txt-5 #txt-c"]);
  });

  // ------------------------------------------------------------------ G3
  test("g3 · testoSenzaNote: le note restano fuori", async () => {
    const doc = await esempio();
    uguale(es.testoSenzaNote(verso(doc, 11)), "ma questa sera è tutta del silenzio");
    uguale(es.testoSenzaNote(verso(doc, 1)), "La nebbia scende lenta sui fossati");
    const d1 = await specimen("AuIn1");
    uguale(es.testoSenzaNote(verso(d1, 3)), "▒▒▒", "AuIn1, v. 3: la nota biografica non fa parte del verso");
  });

  test("g3 · testoSenzaNote: senza la scelta delle fasi, un app dà tutte le letture", async () => {
    const doc = await esempio();
    uguale(es.testoSenzaNote(verso(doc, 2)), "e il pioppo l'albero l'alberoil pioppo il pioppo nudo tace nella sera;",
      "il <del> e l'<add> del v. 2 sono attaccati: «l'alberoil pioppo»");
    const testo = xml(`<l ${T}>a<note>nota<note>dentro</note></note>  b</l>`).documentElement.firstChild;
    uguale(es.testoSenzaNote(testo), "a", "un nodo di testo da solo: il suo testo, normalizzato");
  });

  test("g3 · testoLettura: i 12 versi di «Novembre» in ogni fase", async () => {
    const doc = await esempio();
    for (const fase of ["txt-c", "txt-1", "txt-2", "txt-3"]) {
      for (let n = 1; n <= 12; n++) {
        uguale(es.testoLettura(verso(doc, n), fase, ORDINE), versoAtteso(fase, n), `fase ${fase}, v. ${n}`);
      }
    }
  });

  test("g3 · testoLettura: il titolo in ogni fase", async () => {
    const head = tutti(await esempio(), "head")[0];
    for (const fase of ["txt-c", "txt-1", "txt-2", "txt-3"]) {
      uguale(es.testoLettura(head, fase, ORDINE), TESTI[fase].titolo, `titolo nella fase ${fase}`);
    }
  });

  test("g3 · testoLettura: gli spazi si normalizzano solo alla fine", () => {
    const doc = xml(`<l ${T}>pri<del>ma</del><add> dopo</add>  <gap/> <choice><sic>la</sic><corr>le</corr></choice>
      <unclear>forse</unclear>  <space quantity="4"/><lb/><fw>2</fw> <retrace>o</retrace></l>`);
    uguale(es.testoLettura(doc.documentElement, "txt-1", ORDINE), "pri dopo […] le forse ___ o",
      "lo spazio all'inizio di <add> separa due parole: non va perso");
  });

  test("g3 · testoLettura: rdg vuoti e fasi non nominate negli specimen", async () => {
    const d1 = await specimen("AuIn1");
    const o1 = es.ordineGenetico(es.fasi(d1));
    uguale(es.testoLettura(verso(d1, 11), "txt-4", o1), "", "AuIn1, v. 11: in T2 il verso non c'è ancora (rdg vuoto)");
    uguale(es.testoLettura(verso(d1, 11), "txt-5", o1), "▒▒▒▒▒▒ ▒▒▒");
    uguale(es.testoLettura(verso(d1, 13), "txt-5", o1), "▒▒▒ ▒▒▒ ▒▒▒ ▒▒▒", "AuIn1, v. 13: T3 eredita le letture di T1");
    uguale(es.testoLettura(verso(d1, 14), "txt-1", o1), "▒▒▒ ___ ▒▒▒", "AuIn1, v. 14: lo spazio bianco di Tb0");
    const d2 = await specimen("AuIn2");
    const o2 = es.ordineGenetico(es.fasi(d2));
    uguale(es.testoLettura(verso(d2, 17), "txt-c", o2), "▒▒▒ [▒▒▒] ▒▒▒", "AuIn2, v. 17: <corr> con <supplied>");
  });

  test("g3 · elementiDellaFase: i <l> di ogni fase", async () => {
    const doc = await esempio();
    for (const fase of ["txt-c", "txt-1", "txt-2", "txt-3"]) {
      const versi = es.elementiDellaFase(doc, fase);
      uguale(versi.length, 12, `esempio.xml, fase ${fase}`);
      vero(versi.every(l => l.localName === "l"), "devono essere elementi <l>");
    }
    uguale(es.elementiDellaFase(doc, "txt-1").map(l => l.getAttribute("n")).join(" "), "1 2 3 4 5 6 7 8 9 10 11 12");
  });

  test("g3 · elementiDellaFase: AuIn2_2, i versi dentro i rdg", async () => {
    const doc = await specimen("AuIn2_2");
    uguale(doc.getElementsByTagNameNS("http://www.tei-c.org/ns/1.0", "l").length, 48, "il file ha 48 <l> in tutto...");
    uguale(es.elementiDellaFase(doc, "txt-1").length, 22, "...ma Tb0 ha 22 versi");
    uguale(es.elementiDellaFase(doc, "txt-2").length, 22, "T1 ha 22 versi");
    const tc = es.elementiDellaFase(doc, "txt-c");
    uguale(tc.length, 20, "il testo critico ha 20 versi: i primi due sono stati cassati");
    uguale(tc.map(l => l.getAttribute("n")).join(" "), "1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20");
  });

  test("g3 · versiDellaFase: Tb0 di «Novembre»", async () => {
    const attesi = [];
    for (let n = 1; n <= 12; n++) attesi.push({ n: String(n), testo: versoAtteso("txt-1", n) });
    uguale(es.versiDellaFase(await esempio(), "txt-1"), attesi);
  });

  test("g3 · versiDellaFase: un <l> senza @n", () => {
    const doc = xml(`<TEI ${T}><text><front><div><listWit><witness xml:id="txt-1">Tb0, x</witness></listWit></div></front>
      <body><div><lg><l>senza numero</l><note><l n="9">non è un verso</l></note></lg></div></body></text></TEI>`);
    uguale(es.versiDellaFase(doc, "txt-1"), [{ n: null, testo: "senza numero" }], "n è null; i <l> dentro una <note> non contano");
  });

  test("g3 · versiDellaFase: regge su tutti gli specimen", async () => {
    const versi = { AuIn1: 18, AuIn2: 18, AuIn2_2: 20, AuIn3: 20, AuIn4: 9, AuIn5: 28 };
    for (const id of SPECIMEN) {
      const doc = await specimen(id);
      for (const f of es.fasi(doc)) {
        const v = es.versiDellaFase(doc, f.id);
        if (f.id === "txt-c") uguale(v.length, versi[id], `${id}: versi del testo critico`);
        vero(v.every(x => typeof x.testo === "string" && x.testo === x.testo.trim() && !x.testo.includes("  ")),
          `${id}, fase ${f.id}: ogni testo è una stringa normalizzata`);
      }
    }
  });

  // ------------------------------------------------------------------ G4
  test("g4 · diplomatico: cassatura e aggiunta al v. 2 (Tb1)", async () => {
    const span = es.diplomatico(verso(await esempio(), 2), "txt-2", ORDINE);
    uguale(span.localName, "span", "deve restituire un elemento HTML <span>");
    uguale(span.innerHTML, 'e <span class="luogo"><del data-mano="pen1">l\'albero</del><ins data-mano="pen1">il pioppo</ins></span> nudo tace nella sera;');
  });

  test("g4 · diplomatico: il v. 12 in T1 e in Tb0", async () => {
    const doc = await esempio();
    uguale(es.diplomatico(verso(doc, 12), "txt-3", ORDINE).innerHTML,
      '<span class="luogo"><del data-mano="pen2">e della mano che non sa scrivere.</del> <ins data-mano="pen2">e di una mano che non scrive più.</ins></span>');
    uguale(es.diplomatico(verso(doc, 12), "txt-1", ORDINE).innerHTML,
      '<span class="luogo">e della mano che non sa scrivere.</span>');
  });

  test("g4 · diplomatico: integrazione, spazio, sic, incerto, ripasso", async () => {
    const doc = await esempio();
    uguale(es.diplomatico(verso(doc, 8), "txt-3", ORDINE).innerHTML,
      'il grigio lungo delle cose fer<span class="integrazione">[me]</span>.');
    uguale(es.diplomatico(verso(doc, 6), "txt-1", ORDINE).innerHTML,
      'resta l\'odore <span class="luogo"><span class="spazio">___</span></span> della legna:');
    uguale(es.diplomatico(verso(doc, 10), "txt-c", ORDINE).innerHTML,
      'domani il sole sopra <span class="luogo"><span class="sic">la</span></span> colline;');
    uguale(es.diplomatico(verso(doc, 9), "txt-1", ORDINE).innerHTML,
      'Domani <span class="incerto">forse</span> tornerà il sereno,');
    uguale(es.diplomatico(verso(doc, 11), "txt-1", ORDINE).innerHTML,
      'ma questa sera è tutta del silenzi<span class="ripasso">o</span>', "la nota fisica resta fuori");
  });

  test("g4 · diplomatico: senza @hand niente data-mano; lacuna; spazi", () => {
    const doc = xml(`<l ${T}>  a <subst><del>b</del><add hand="#pen2"> c</add></subst>   <gap reason="damage"/>  </l>`);
    const span = es.diplomatico(doc.documentElement, "txt-1", ORDINE);
    uguale(span.innerHTML, 'a <del>b</del><ins data-mano="pen2"> c</ins> <span class="lacuna">[…]</span>');
    uguale(span.textContent, "a b c […]");
  });

  test("g4 · diplomatico: tolte le cassature, resta il testo di lettura", async () => {
    const doc = await esempio();
    for (const fase of ORDINE) {
      for (const l of es.elementiDellaFase(doc, fase)) {
        const copia = es.diplomatico(l, fase, ORDINE).cloneNode(true);
        for (const d of Array.from(copia.querySelectorAll("del"))) d.remove();
        uguale(copia.textContent.replace(/\s+/g, " ").trim(), es.testoLettura(l, fase, ORDINE),
          `v. ${l.getAttribute("n")}, fase ${fase}`);
      }
    }
  });

  test("g4 · confronta: Tb1 e T1", async () => {
    uguale(es.confronta(await esempio(), "txt-2", "txt-3"), [
      { n: "3", a: "dalla cascina un lume si dichiara", b: "dalla cascina un lume si rivela" },
      { n: "12", a: "e della mano che non sa scrivere.", b: "e di una mano che non scrive più." },
    ]);
  });

  test("g4 · confronta: Tb0 e T1, e una fase con sé stessa", async () => {
    const doc = await esempio();
    uguale(es.confronta(doc, "txt-1", "txt-3").map(d => d.n), ["2", "3", "6", "7", "12"]);
    uguale(es.confronta(doc, "txt-1", "txt-3")[2], { n: "6", a: "resta l'odore ___ della legna:", b: "resta l'odore buono della legna:" });
    uguale(es.confronta(doc, "txt-3", "txt-c"), [{ n: "10", a: "domani il sole sopra la colline;", b: "domani il sole sopra le colline;" }]);
    uguale(es.confronta(doc, "txt-2", "txt-2"), [], "una fase con sé stessa non ha differenze");
  });

  test("g4 · confronta: versi che esistono in una fase sola (AuIn2_2)", async () => {
    const doc = await specimen("AuIn2_2");
    uguale(es.confronta(doc, "txt-1", "txt-c"), [{ n: "21", a: "▒▒▒", b: null }, { n: "22", a: "▒▒▒", b: null }]);
    uguale(es.confronta(doc, "txt-c", "txt-1"), [{ n: "21", a: null, b: "▒▒▒" }, { n: "22", a: null, b: "▒▒▒" }],
      "i versi che esistono solo nella seconda fase vanno in fondo, con a: null");
  });

  test("g4 · storiaDelVerso: v. 12 e v. 6", async () => {
    const doc = await esempio();
    uguale(es.storiaDelVerso(doc, "12"), [
      { fasi: ["Tb0", "Tb1"], testo: "e della mano che non sa scrivere." },
      { fasi: ["T1", "Tc"], testo: "e di una mano che non scrive più." },
    ]);
    uguale(es.storiaDelVerso(doc, "6"), [
      { fasi: ["Tb0"], testo: "resta l'odore ___ della legna:" },
      { fasi: ["Tb1", "T1", "Tc"], testo: "resta l'odore buono della legna:" },
    ]);
  });

  test("g4 · storiaDelVerso: un verso che non cambia, uno che cambia solo in Tc, uno che non c'è", async () => {
    const doc = await esempio();
    uguale(es.storiaDelVerso(doc, "1"), [{ fasi: ["Tb0", "Tb1", "T1", "Tc"], testo: "La nebbia scende lenta sui fossati" }]);
    uguale(es.storiaDelVerso(doc, "10"), [
      { fasi: ["Tb0", "Tb1", "T1"], testo: "domani il sole sopra la colline;" },
      { fasi: ["Tc"], testo: "domani il sole sopra le colline;" },
    ]);
    uguale(es.storiaDelVerso(doc, "99"), [{ fasi: ["Tb0", "Tb1", "T1", "Tc"], testo: null }]);
    const d22 = await specimen("AuIn2_2");
    uguale(es.storiaDelVerso(d22, "22"), [{ fasi: ["Tb0", "T1"], testo: "▒▒▒" }, { fasi: ["Tc"], testo: null }]);
  });

  // ------------------------------------------------------------------ G5
  test("g5 · titoloDellaFase: «Nebbia» e «Novembre»", async () => {
    const doc = await esempio();
    for (const fase of ["txt-c", "txt-1", "txt-2", "txt-3"]) {
      uguale(es.titoloDellaFase(doc, fase), TESTI[fase].titolo, `fase ${fase}`);
    }
  });

  test("g5 · titoloDellaFase: gli specimen (e il <head> con la sola segnatura)", async () => {
    const d1 = await specimen("AuIn1");
    uguale(es.titoloDellaFase(d1, "txt-c"), "▒▒▒", "il titolo non è la segnatura «1» del primo <head>");
    uguale(es.titoloDellaFase(d1, "txt-3"), "", "AuIn1: in T1 il titolo è cassato");
    uguale(es.titoloDellaFase(d1, "txt-5"), "", "AuIn1: T3 eredita il titolo cassato");
    uguale(es.titoloDellaFase(await specimen("AuIn4"), "txt-1"), "Il ritorno", "AuIn4: il titolo è leggibile, la nota metrica no");
    uguale(es.titoloDellaFase(xml(`<TEI ${T}><text><body><div><lg><l n="1">x</l></lg></div></body></text></TEI>`), "txt-1"), "",
      "senza <head>: \"\"");
  });

  test("g5 · notePerFase: note del luogo e note del rdg", async () => {
    const doc = await esempio();
    uguale(es.notePerFase(verso(doc, 6), "txt-1", ORDINE), [{ tipo: "critical",
      testo: "Nella prima stesura l'aggettivo manca: resta uno spazio bianco, colmato poi con «buono»." }]);
    uguale(es.notePerFase(verso(doc, 11), "txt-c", ORDINE), [{ tipo: "physical",
      testo: "La -o- finale è ripassata con lo stesso inchiostro." }]);
    uguale(es.notePerFase(verso(doc, 1), "txt-1", ORDINE), []);
    uguale(es.notePerFase(tutti(doc, "head")[0], "txt-2", ORDINE).length, 1, "anche il titolo ha la sua nota");
  });

  test("g5 · notePerFase: solo le note del rdg della fase (AuIn3, v. 7)", async () => {
    const doc = await specimen("AuIn3");
    const ordine = es.ordineGenetico(es.fasi(doc));
    const v7 = verso(doc, 7);
    uguale(es.notePerFase(v7, "txt-1", ordine), [], "il rdg di Tb0 non ha note");
    const n2 = es.notePerFase(v7, "txt-2", ordine);
    uguale(n2.length, 1);
    contiene(n2[0].testo, "ad una seconda lettura cassa il verso");
    uguale(es.notePerFase(xml(`<l ${T}>a<note>b<note type="x">c</note></note></l>`).documentElement, "txt-1", ORDINE),
      [{ tipo: "", testo: "bc" }], "una nota dentro una nota non si conta a parte; @type mancante: \"\"");
  });

  test("g5 · mostraFase: lettura di Tb0", async () => {
    const doc = await esempio();
    const div = document.createElement("div");
    div.append(document.createElement("p"));
    es.mostraFase(div, doc, "txt-1", "lettura");
    uguale(div.querySelectorAll("p").length, 0, "il contenuto di prima va tolto");
    uguale(div.children.length, 2, "dentro ci sono un <h2> e un <ol>");
    uguale(div.querySelector("h2").textContent, "Nebbia");
    const voci = div.querySelectorAll("ol.versi > li");
    uguale(voci.length, 12);
    uguale(voci[1].dataset.n, "2");
    uguale(voci[1].textContent, "e l'albero nudo tace nella sera;");
    uguale(div.querySelectorAll("small.nota").length, 4, "note ai vv. 6, 10, 11, 12");
    contiene(voci[5].querySelector("small.nota").textContent, "resta uno spazio bianco");
    falso(div.innerHTML.includes("<del"), "in lettura non ci sono cassature");
  });

  test("g5 · mostraFase: diplomatico di T1, e il modo predefinito", async () => {
    const doc = await esempio();
    const div = document.createElement("div");
    es.mostraFase(div, doc, "txt-3", "diplomatico");
    uguale(div.querySelector("h2").textContent, "Novembre");
    uguale(div.querySelectorAll("ol.versi del").length, 2, "T1 cassa ai vv. 3 e 12");
    uguale(div.querySelectorAll("ol.versi ins[data-mano=pen2]").length, 2);
    es.mostraFase(div, doc, "txt-2");
    uguale(div.querySelectorAll("h2").length, 1, "una seconda chiamata sostituisce la prima");
    uguale(div.querySelectorAll("del").length, 0, "senza il quarto argomento il modo è «lettura»");
    uguale(div.querySelectorAll("li")[2].textContent, "dalla cascina un lume si dichiara");
  });

  test("g5 · mostraFase: regge su tutti gli specimen", async () => {
    for (const id of SPECIMEN) {
      const doc = await specimen(id);
      for (const f of es.fasi(doc)) {
        const div = document.createElement("div");
        es.mostraFase(div, doc, f.id, "diplomatico");
        uguale(div.querySelectorAll("ol.versi > li").length, es.elementiDellaFase(doc, f.id).length, `${id}, fase ${f.sigla}`);
      }
    }
  });
}
