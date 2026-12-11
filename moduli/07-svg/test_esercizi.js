import { test, uguale, vero, falso, contiene, quasiUguale, caricaXML } from "../../strumenti/prova.js";
import { CATALOGO } from "../../dati/catalogo.js";
import { firmaVerso } from "./aiuti.js";

const SVG = "http://www.w3.org/2000/svg";

// Piccoli aiuti per i test.
const num = (el, attributo) => Number(el.getAttribute(attributo));
const tutti = (radice, nome) => Array.from(radice.getElementsByTagNameNS(SVG, nome));
const figli = (radice, nome) => Array.from(radice.children).filter(e => e.localName === nome);
const testi = elementi => elementi.map(e => e.textContent);

export default function (es, { dati }) {
  // ------------------------------------------------------------ G1
  test("g1 · creaSvg: un <svg> nel namespace SVG", () => {
    const svg = es.creaSvg(300, 60);
    uguale(svg.localName, "svg");
    uguale(svg.namespaceURI, SVG, "l'elemento va creato con createElementNS e il namespace SVG, non con createElement");
    uguale(svg.getAttribute("viewBox"), "0 0 300 60", "il viewBox è \"0 0 larghezza altezza\" (attenzione alla B maiuscola)");
    uguale(svg.getAttribute("width"), "300");
    uguale(svg.getAttribute("height"), "60");
    uguale(svg.children.length, 0, "l'<svg> deve essere vuoto");
  });

  test("g1 · creaElemento: nome, attributi e testo", () => {
    const r = es.creaElemento("rect", { x: 10, y: 5, width: 40, height: 20 });
    uguale(r.localName, "rect");
    uguale(r.namespaceURI, SVG, "anche gli elementi dentro l'<svg> vanno nel namespace SVG");
    uguale([r.getAttribute("x"), r.getAttribute("y"), r.getAttribute("width"), r.getAttribute("height")],
           ["10", "5", "40", "20"]);
    uguale(r.textContent, "", "senza il terzo argomento l'elemento non ha testo");
    const t = es.creaElemento("text", { x: 30, y: 20, "text-anchor": "middle" }, "Tb0");
    uguale(t.textContent, "Tb0");
    uguale(t.getAttribute("text-anchor"), "middle", "i nomi con il trattino vanno fra virgolette nell'oggetto, e funzionano");
  });

  test("g1 · creaElemento: senza attributi, e testo vuoto", () => {
    const g = es.creaElemento("g");
    uguale(g.localName, "g");
    uguale(g.attributes.length, 0, "senza il secondo argomento non ci sono attributi");
    const t = es.creaElemento("text", {}, "");
    uguale(t.textContent, "");
    const zero = es.creaElemento("text", { x: 0 }, "0");
    uguale(zero.getAttribute("x"), "0", "anche il valore 0 è un attributo da scrivere");
    uguale(zero.textContent, "0");
  });

  test("g1 · catenaFasi: caselle, sigle e linee", () => {
    const svg = es.catenaFasi(["Tb0", "Tb1", "T1"]);
    uguale(svg.namespaceURI, SVG);
    uguale(svg.getAttribute("viewBox"), "0 0 270 50", "larga sigle.length * 90, alta 50");
    const gruppi = figli(svg, "g");
    uguale(gruppi.length, 3, "un <g> per sigla, figlio diretto dell'<svg>");
    vero(gruppi.every(g => g.getAttribute("class") === "fase"), "ogni <g> ha class=\"fase\"");
    uguale(testi(tutti(svg, "text")), ["Tb0", "Tb1", "T1"]);
    uguale(tutti(svg, "rect").map(r => num(r, "x")), [10, 100, 190], "x = 10 + i * 90");
    uguale(tutti(svg, "text").map(t => num(t, "x")), [45, 135, 225], "il testo al centro della casella: 45 + i * 90");
    const r = tutti(svg, "rect")[0];
    uguale([num(r, "y"), num(r, "width"), num(r, "height")], [10, 70, 30]);
    uguale(r.getAttribute("fill"), "none");
    uguale(r.getAttribute("stroke"), "currentColor");
    const linee = tutti(svg, "line");
    uguale(linee.length, 2, "con 3 caselle, 2 linee");
    uguale(linee.map(l => [num(l, "x1"), num(l, "x2"), num(l, "y1"), num(l, "y2")]), [[80, 100, 25, 25], [170, 190, 25, 25]]);
  });

  test("g1 · catenaFasi: una sola fase, nessuna linea; nessuna fase, svg vuoto", () => {
    const una = es.catenaFasi(["Tc"]);
    uguale(tutti(una, "line").length, 0, "una casella sola non ha linee");
    uguale(una.getAttribute("width"), "90");
    uguale(es.catenaFasi([]).children.length, 0);
  });

  // ------------------------------------------------------------ G2
  test("g2 · scalaLineare: dai dati ai pixel", () => {
    const y = es.scalaLineare([0, 10], [200, 0]);
    uguale(typeof y, "function", "scalaLineare deve restituire una funzione");
    quasiUguale(y(0), 200); quasiUguale(y(10), 0); quasiUguale(y(5), 100); quasiUguale(y(2.5), 150);
    const x = es.scalaLineare([1930, 1933], [70, 370]);
    quasiUguale(x(1931), 170, 1e-9, "il dominio non parte per forza da 0");
    quasiUguale(x(1934), 470, 1e-9, "fuori dal dominio la scala continua in proporzione");
  });

  test("g2 · scalaLineare: dominio di un solo valore", () => {
    const y = es.scalaLineare([0, 0], [200, 20]);
    uguale(y(0), 200, "se d0 e d1 sono uguali, la scala restituisce r0 (e non NaN)");
    uguale(y(5), 200);
  });

  test("g2 · scalaBande: larghezza e posizioni", () => {
    const x = es.scalaBande(["AuIn1", "AuIn2", "AuIn3", "AuIn4"], [0, 400]);
    quasiUguale(x.larghezza, 80, 1e-9, "passo 100, spazio 0.2: larghezza 80");
    quasiUguale(x.posizione("AuIn1"), 10);
    quasiUguale(x.posizione("AuIn2"), 110);
    quasiUguale(x.posizione("AuIn4"), 310);
    uguale(x.posizione("AuIn9"), null, "una chiave che non c'è: null");
    const y = es.scalaBande(["a", "b"], [40, 240], 0);
    quasiUguale(y.larghezza, 100, 1e-9, "con spazio 0 le barre si toccano");
    quasiUguale(y.posizione("b"), 140);
  });

  test("g2 · tacche: passi interi da 0", () => {
    uguale(es.tacche(10), [0, 2, 4, 6, 8, 10]);
    uguale(es.tacche(7), [0, 2, 4, 6, 8], "l'ultima tacca raggiunge o supera il massimo");
    uguale(es.tacche(33, 3), [0, 11, 22, 33]);
    uguale(es.tacche(3), [0, 1, 2, 3], "il passo è almeno 1");
    uguale(es.tacche(62), [0, 13, 26, 39, 52, 65]);
    uguale(es.tacche(0), [0], "massimo 0: una tacca sola");
  });

  test("g2 · asseY: linea, tacche ed etichette", () => {
    const y = es.scalaLineare([0, 10], [200, 0]);
    const g = es.asseY(y, [0, 5, 10], 40);
    uguale(g.localName, "g"); uguale(g.namespaceURI, SVG);
    uguale(g.getAttribute("class"), "asse");
    const linee = tutti(g, "line");
    uguale(linee.length, 4, "una linea verticale più una tacca per valore");
    const verticale = linee[0];
    uguale([num(verticale, "x1"), num(verticale, "x2"), num(verticale, "y1"), num(verticale, "y2")], [40, 40, 200, 0],
           "la prima <line> è l'asse, da scala(primo) a scala(ultimo)");
    uguale(linee.slice(1).map(l => [num(l, "x1"), num(l, "x2"), num(l, "y1")]), [[36, 40, 200], [36, 40, 100], [36, 40, 0]]);
    const scritte = tutti(g, "text");
    uguale(testi(scritte), ["0", "5", "10"]);
    uguale(scritte.map(t => num(t, "y")), [200, 100, 0]);
    uguale(scritte[0].getAttribute("text-anchor"), "end");
    uguale(scritte[0].getAttribute("x"), "34");
    uguale(scritte[0].getAttribute("fill"), "currentColor");
  });

  // ------------------------------------------------------------ G3
  test("g3 · datiInterventi: il corpus, senza il file didattico", () => {
    const d = es.datiInterventi(CATALOGO);
    uguale(d.length, 6, "sei specimen: esempio.xml (didattico) resta fuori");
    uguale(d[0], { etichetta: "AuIn1", valore: 7 });
    uguale(d.map(x => x.valore), [7, 9, 7, 12, 7, 62]);
    uguale(es.datiInterventi([{ id: "X", interventi: { add: 2 }, didattico: false }]), [{ etichetta: "X", valore: 2 }],
           "un numero che manca vale 0");
    uguale(es.datiInterventi([{ id: "Y", didattico: false }]), [{ etichetta: "Y", valore: 0 }]);
  });

  test("g3 · datiMani: somma per mano su tutto il corpus", () => {
    uguale(es.datiMani(CATALOGO), [
      { etichetta: "pen1", valore: 31, classe: "mano-pen1" },
      { etichetta: "pen2", valore: 12, classe: "mano-pen2" },
    ]);
    uguale(es.datiMani([{ mani: { pen2: 1 } }, { mani: {} }, { mani: { pen1: 2, pen2: 2 } }]),
           [{ etichetta: "pen1", valore: 2, classe: "mano-pen1" }, { etichetta: "pen2", valore: 3, classe: "mano-pen2" }],
           "ordinati per nome della mano; un file senza mani non aggiunge niente");
    uguale(es.datiMani([{ mani: { pen1: 5 }, didattico: true }]), [], "le voci didattiche non contano");
  });

  test("g3 · descriviBarre: il grafico a parole", () => {
    uguale(es.descriviBarre([{ etichetta: "pen1", valore: 31 }, { etichetta: "pen2", valore: 12 }], "Interventi per mano"),
           "Interventi per mano. pen1: 31; pen2: 12.");
    uguale(es.descriviBarre([{ etichetta: "AuIn4", valore: 7 }], "Uno"), "Uno. AuIn4: 7.");
    uguale(es.descriviBarre([], "Vuoto"), "Vuoto. Nessun dato.");
  });

  test("g3 · graficoBarre: svg accessibile e barre", () => {
    const dati = [{ etichetta: "pen1", valore: 31, classe: "mano-pen1" }, { etichetta: "pen2", valore: 12 }];
    const svg = es.graficoBarre(dati, { titolo: "Interventi per mano" });
    uguale(svg.getAttribute("viewBox"), "0 0 480 240", "le misure predefinite sono 480 × 240");
    uguale(svg.getAttribute("class"), "grafico barre");
    uguale(svg.getAttribute("role"), "img", "role=\"img\": per i lettori di schermo è un'immagine");
    uguale(svg.getAttribute("aria-label"), "Interventi per mano. pen1: 31; pen2: 12.");
    uguale(svg.firstElementChild.localName, "title", "il primo figlio è il <title>");
    uguale(svg.firstElementChild.textContent, "Interventi per mano");
    const barre = figli(svg, "rect");
    uguale(barre.length, 2, "un <rect> per dato, figlio diretto dell'<svg>");
    uguale(barre.map(b => b.getAttribute("class")), ["barra mano-pen1", "barra"]);
    // tacche(31) = [0, 7, 14, 21, 28, 35]: la scala va da 0 a 35, da y = 210 a y = 20
    quasiUguale(num(barre[0], "y"), 210 - 31 / 35 * 190, 1e-6, "y = scala(valore), con la scala da [0, ultima tacca] a [altezza - basso, alto]");
    quasiUguale(num(barre[0], "height"), 31 / 35 * 190, 1e-6, "height = y(0) - y(valore)");
    quasiUguale(num(barre[1], "x"), 40 + 215 + 21.5, 1e-6, "x dalla scala a bande fra 40 e 470");
    quasiUguale(num(barre[1], "width"), 172, 1e-6);
    uguale(tutti(barre[0], "title").map(t => t.textContent), ["pen1: 31"], "dentro la barra un <title> \"etichetta: valore\"");
    const scritte = figli(svg, "text");
    uguale(scritte.filter(t => t.getAttribute("class") === "etichetta").map(t => t.textContent), ["pen1", "pen2"]);
    uguale(scritte.filter(t => t.getAttribute("class") === "valore").map(t => t.textContent), ["31", "12"]);
    const etichetta = scritte.find(t => t.getAttribute("class") === "etichetta");
    quasiUguale(num(etichetta, "x"), 40 + 21.5 + 86, 1e-6, "l'etichetta sta al centro della barra");
    uguale(etichetta.getAttribute("y"), "226", "y = altezza - MARGINI.basso + 16");
    const asse = figli(svg, "g").find(g => g.getAttribute("class") === "asse");
    vero(asse !== undefined, "c'è l'asse (asseY) come figlio dell'<svg>");
    uguale(testi(tutti(asse, "text")), ["0", "7", "14", "21", "28", "35"]);
  });

  test("g3 · graficoBarre: misure diverse, nessun dato, valori a zero", () => {
    const largo = es.graficoBarre([{ etichetta: "a", valore: 1 }], { larghezza: 600, altezza: 300 });
    uguale(largo.getAttribute("viewBox"), "0 0 600 300");
    uguale(largo.firstElementChild.textContent, "Grafico a barre", "il titolo predefinito");
    const vuoto = es.graficoBarre([]);
    uguale(figli(vuoto, "rect").length, 0);
    uguale(vuoto.getAttribute("aria-label"), "Grafico a barre. Nessun dato.");
    const zeri = es.graficoBarre([{ etichetta: "a", valore: 0 }, { etichetta: "b", valore: 0 }]);
    uguale(figli(zeri, "rect").map(b => num(b, "height")), [0, 0], "valori a zero: barre alte 0, non NaN");
  });

  // ------------------------------------------------------------ G4
  test("g4 · colonneMappa: Tc in fondo", () => {
    const fasi = [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" }, { id: "txt-2", sigla: "T1" }];
    uguale(es.colonneMappa(fasi), [{ id: "txt-1", sigla: "Tb0" }, { id: "txt-2", sigla: "T1" }, { id: "txt-c", sigla: "Tc" }]);
    uguale(fasi[0].id, "txt-c", "l'array ricevuto non deve cambiare");
    uguale(es.colonneMappa([{ id: "txt-1", sigla: "Tb0" }]), [{ id: "txt-1", sigla: "Tb0" }], "senza Tc, le fasi come sono");
    uguale(es.colonneMappa([]), []);
  });

  test("g4 · matriceVersi su esempio.xml", async () => {
    const doc = await caricaXML(new URL("esempio.xml", dati));
    const m = es.matriceVersi(doc);
    uguale(m.fasi.map(f => f.sigla), ["Tb0", "Tb1", "T1", "Tc"]);
    uguale(m.righe.length, 12, "una riga per verso");
    uguale(m.righe.map(r => r.n), ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]);
    uguale(m.righe[1].testi, ["e l'albero nudo tace nella sera;", "e il pioppo nudo tace nella sera;",
                              "e il pioppo nudo tace nella sera;", "e il pioppo nudo tace nella sera;"]);
    uguale(m.righe[1].stati, ["base", "cambia", "uguale", "uguale"], "v. 2: cambia in Tb1, poi resta uguale");
    uguale(m.righe[0].stati, ["base", "uguale", "uguale", "uguale"], "v. 1: nessun cambiamento");
    uguale(m.righe[2].stati, ["base", "uguale", "cambia", "uguale"], "v. 3: cambia in T1 (la matita)");
    uguale(m.righe[9].stati, ["base", "uguale", "uguale", "cambia"], "v. 10: Tc corregge «la» in «le»");
    uguale(m.righe[11].testi[3], "e di una mano che non scrive più.");
  });

  test("g4 · matriceVersi con un altro confronto (firmaVerso, sugli specimen)", async () => {
    const esempio = await caricaXML(new URL("esempio.xml", dati));
    const m = es.matriceVersi(esempio, firmaVerso);
    uguale(m.righe[1].stati, ["base", "cambia", "cambia", "cambia"],
           "con la firma conta il <rdg>, non il testo: nel v. 2 ogni fase ha un suo <rdg>");
    const doc = await caricaXML(new URL("AuIn4.public.xml", dati));
    const s = es.matriceVersi(doc, firmaVerso);
    uguale(s.fasi.map(f => f.sigla), ["tb0", "tb1", "T1", "Tc"]);
    uguale(s.righe.length, 9);
    uguale(s.righe[0].stati, ["base", "uguale", "uguale", "uguale"]);
    uguale(s.righe[1].stati, ["base", "uguale", "cambia", "cambia"],
           "AuIn4, v. 2: T1 cassa a matita; e nessun <rdg> nomina #txt-c, quindi anche Tc risulta diverso");
    uguale(s.righe[0].testi[0], "▒▒▒", "i testi vengono sempre da testoVerso");
  });

  test("g4 · contaCambiamenti", async () => {
    const doc = await caricaXML(new URL("esempio.xml", dati));
    uguale(es.contaCambiamenti(es.matriceVersi(doc)),
           [{ etichetta: "Tb1", valore: 3 }, { etichetta: "T1", valore: 2 }, { etichetta: "Tc", valore: 1 }]);
    const piccola = { fasi: [{ id: "txt-1", sigla: "Tb0" }, { id: "txt-2", sigla: "T1" }],
                      righe: [{ n: "1", testi: ["a", "b"], stati: ["base", "cambia"] },
                              { n: "2", testi: ["c", "c"], stati: ["base", "uguale"] }] };
    uguale(es.contaCambiamenti(piccola), [{ etichetta: "T1", valore: 1 }]);
    uguale(es.contaCambiamenti({ fasi: [{ id: "txt-1", sigla: "Tb0" }], righe: [] }), [], "la prima colonna non si conta");
  });

  test("g4 · mappaVersi: celle, sigle, numeri", async () => {
    const doc = await caricaXML(new URL("esempio.xml", dati));
    const svg = es.mappaVersi(es.matriceVersi(doc));
    // 36 + 4 * 48 + 10 = 238;  22 + 12 * 16 + 10 = 224
    uguale(svg.getAttribute("viewBox"), "0 0 238 224");
    uguale(svg.getAttribute("class"), "grafico mappa");
    uguale(svg.getAttribute("role"), "img");
    uguale(svg.getAttribute("aria-label"), "Mappa dei versi: 12 versi, 4 fasi, 6 celle in cui la fase cambia il verso.");
    uguale(svg.firstElementChild.localName, "title");
    uguale(svg.firstElementChild.textContent, "Mappa dei versi");
    const celle = figli(svg, "rect");
    uguale(celle.length, 48, "12 versi × 4 fasi");
    uguale(celle.filter(c => c.getAttribute("class") === "cella cambia").length, 6);
    uguale(celle.filter(c => c.getAttribute("class") === "cella base").length, 12);
    const v2tb1 = celle[1 * 4 + 1];
    uguale(v2tb1.getAttribute("class"), "cella cambia", "le celle vanno riga per riga: la sesta è v. 2, Tb1");
    uguale([num(v2tb1, "x"), num(v2tb1, "y"), num(v2tb1, "width"), num(v2tb1, "height")], [84, 38, 46, 14]);
    uguale(tutti(v2tb1, "title")[0]?.textContent, "v. 2 · Tb1 · cambia: e il pioppo nudo tace nella sera;");
    const scritte = figli(svg, "text");
    const sigle = scritte.filter(t => t.getAttribute("class") === "sigla");
    uguale(testi(sigle), ["Tb0", "Tb1", "T1", "Tc"]);
    uguale(sigle.map(t => num(t, "x")), [60, 108, 156, 204]);
    uguale(sigle[0].getAttribute("y"), "14");
    const numeri = scritte.filter(t => t.getAttribute("class") === "numero");
    uguale(numeri.length, 12);
    uguale([numeri[0].textContent, num(numeri[0], "x"), num(numeri[0], "y")], ["1", 30, 30]);
  });

  // ------------------------------------------------------------ G5
  test("g5 · interpretaData: le date del catalogo", () => {
    uguale(es.interpretaData("28 gennaio 1931"), { inizio: "1931-01-28", fine: "1931-01-28", precisione: "giorno" });
    uguale(es.interpretaData("5 aprile 1932"), { inizio: "1932-04-05", fine: "1932-04-05", precisione: "giorno" },
           "un giorno di una cifra va scritto con lo zero: 05");
    uguale(es.interpretaData("18 Ottobre 1931"), { inizio: "1931-10-18", fine: "1931-10-18", precisione: "giorno" },
           "il mese con la maiuscola va riconosciuto lo stesso");
    uguale(es.interpretaData("fra il 1930 e il 1932"), { inizio: "1930-01-01", fine: "1932-12-31", precisione: "intervallo" });
    uguale(es.interpretaData("1931"), { inizio: "1931-01-01", fine: "1931-12-31", precisione: "anno" });
  });

  test("g5 · interpretaData: casi incerti e date senza anno", () => {
    uguale(es.interpretaData("febbraio 1932"), { inizio: "1932-02-01", fine: "1932-02-29", precisione: "mese" },
           "il 1932 è bisestile");
    uguale(es.interpretaData("novembre 1931"), { inizio: "1931-11-01", fine: "1931-11-30", precisione: "mese" });
    uguale(es.interpretaData("1932-1930"), { inizio: "1930-01-01", fine: "1932-12-31", precisione: "intervallo" },
           "il trattino separa due anni; l'ordine non conta");
    uguale(es.interpretaData("Parma, 3 marzo 1933."), { inizio: "1933-03-03", fine: "1933-03-03", precisione: "giorno" });
    uguale(es.interpretaData("s.d."), null, "senza anno: null");
    uguale(es.interpretaData(""), null);
  });

  test("g5 · lineaDelTempo: righe, cerchi e periodi", () => {
    const voci = [
      { etichetta: "B", data: "28 gennaio 1931" },
      { etichetta: "A", data: "fra il 1930 e il 1932" },
      { etichetta: "X", data: "s.d." },
      { etichetta: "C", data: "1931" },
    ];
    const svg = es.lineaDelTempo(voci);
    // 3 voci con data: 10 + 3 * 22 + 26 = 102
    uguale(svg.getAttribute("viewBox"), "0 0 560 102");
    uguale(svg.getAttribute("class"), "grafico tempo");
    uguale(svg.getAttribute("role"), "img");
    uguale(svg.getAttribute("aria-label"), "Linea del tempo: 3 voci, dal 1930 al 1932.");
    uguale(svg.firstElementChild.textContent, "Linea del tempo");
    const etichette = figli(svg, "text").filter(t => t.getAttribute("class") === "etichetta");
    uguale(testi(etichette), ["A", "C", "B"], "ordinate per inizio; la voce senza data resta fuori");
    uguale(etichette.map(t => num(t, "y")), [21, 43, 65], "cy = 10 + i * 22 + 11");
    const anni = figli(svg, "text").filter(t => t.getAttribute("class") === "anno");
    uguale(testi(anni), ["1930", "1931", "1932"]);
    uguale(figli(svg, "line").filter(l => l.getAttribute("class") === "anno").length, 4, "una linea per ogni 1° gennaio, dal 1930 al 1933");
    const cerchi = figli(svg, "circle");
    uguale(cerchi.length, 1, "un cerchio per la data al giorno");
    uguale(cerchi[0].getAttribute("class"), "evento giorno");
    uguale(num(cerchi[0], "cy"), 65);
    const x = es.scalaLineare([Date.parse("1930-01-01"), Date.parse("1933-01-01")], [70, 548]);
    quasiUguale(num(cerchi[0], "cx"), x(Date.parse("1931-01-28")), 1e-6);
    const periodi = figli(svg, "rect");
    uguale(periodi.map(r => r.getAttribute("class")), ["evento intervallo", "evento anno"]);
    quasiUguale(num(periodi[0], "x"), 70, 1e-6, "l'intervallo comincia al bordo sinistro");
    quasiUguale(num(periodi[0], "width"), 478, 1e-6, "e finisce alla fine del 1932, cioè al bordo destro");
    quasiUguale(num(periodi[1], "width"), x(Date.parse("1932-01-01")) - x(Date.parse("1931-01-01")), 1e-6,
                "l'anno 1931 va fino alla fine del 31 dicembre (fine + UN_GIORNO)");
    uguale([num(periodi[1], "y"), num(periodi[1], "height")], [38, 10]);
    uguale(tutti(cerchi[0], "title")[0]?.textContent, "B: 28 gennaio 1931");
  });

  test("g5 · lineaDelTempo: il catalogo, e nessuna data", () => {
    const svg = es.lineaDelTempo(CATALOGO.map(v => ({ etichetta: v.id, data: v.data })));
    uguale(svg.getAttribute("aria-label"), "Linea del tempo: 7 voci, dal 1930 al 1932.");
    uguale(figli(svg, "circle").length, 5);
    uguale(testi(figli(svg, "text").filter(t => t.getAttribute("class") === "etichetta")),
           ["AuIn1", "AuIn3", "AuIn2", "AuIn2_2", "AuIn4", "AuIn5", "Esempio1"],
           "a parità di inizio resta l'ordine del catalogo");
    const vuota = es.lineaDelTempo([{ etichetta: "X", data: "s.d." }]);
    uguale(vuota.children.length, 1, "nessuna data valida: solo il <title>");
    uguale(vuota.firstElementChild.localName, "title");
  });

  test("g5 · svgComeTesto: un file .svg autonomo", () => {
    const svg = es.creaSvg(10, 10);
    const testo = es.svgComeTesto(svg);
    vero(testo.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n'), "il file comincia con la dichiarazione XML e un a capo");
    contiene(testo, 'xmlns="http://www.w3.org/2000/svg"', "nel file serve la dichiarazione del namespace");
    contiene(testo, 'viewBox="0 0 10 10"');
    falso(testo.includes("<style"), "senza css, niente <style>");
  });

  test("g5 · svgComeTesto: il CSS viaggia con il file, l'originale non cambia", () => {
    const svg = es.creaSvg(10, 10);
    svg.append(es.creaElemento("rect", { class: "barra", width: 5, height: 5 }));
    const testo = es.svgComeTesto(svg, ".barra { fill: #7b2d3b; }");
    contiene(testo, "<style>.barra { fill: #7b2d3b; }</style>");
    vero(testo.indexOf("<style") < testo.indexOf("<rect"), "lo <style> è il primo figlio");
    uguale(svg.children.length, 1, "l'SVG ricevuto non deve cambiare: lavora su una copia (cloneNode(true))");
    uguale(svg.firstElementChild.localName, "rect");
  });
}
