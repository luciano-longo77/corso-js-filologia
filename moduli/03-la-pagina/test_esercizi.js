// I test della settimana 3 · La pagina web e il DOM.
// Si eseguono dalla pagina di verifica (verifica.html) o con verifica-node.mjs.
// Ogni test prepara un pezzetto di pagina, chiama la tua funzione e controlla il risultato.

import { test, uguale, vero, falso } from "../../strumenti/prova.js";
import { CATALOGO } from "../../dati/catalogo.js";

// Un pezzo di pagina per gli esercizi del giorno 1. Lo prepariamo con innerHTML perché
// è un testo fisso, scritto da noi: il giorno 3 spiega perché con i dati non si fa.
const SCHEDE = `
<section id="catalogo">
  <h2>Catalogo</h2>
  <ul>
    <li class="scheda" data-id="AuIn1">
      <span class="titolo">
        Un triste canto, un dolce e triste canto
      </span>
      <span class="data">fra il 1930 e il 1932</span>
    </li>
    <li class="scheda" data-id="AuIn2"><span class="titolo">Amore</span><span class="data">28 gennaio 1931</span></li>
    <li class="scheda"><span class="data">una scheda senza titolo e senza data-id</span></li>
    <li class="scheda" data-id="Esempio1"><span class="titolo">Novembre</span></li>
  </ul>
  <p class="titolo">Un titolo fuori dalle schede</p>
</section>`;

function pezzo(html) {
  const div = document.createElement("div");
  div.innerHTML = html;
  return div;
}

const voce = id => CATALOGO.find(v => v.id === id);
const PAGINA = "http://localhost:8000/moduli/03-la-pagina/catalogo.html";

export default function (es) {
  // ------------------------------------------------------------ G1
  test("g1 · testoDi trova il primo elemento e toglie gli spazi", () => {
    const radice = pezzo(SCHEDE);
    uguale(es.testoDi(radice, ".scheda .titolo"), "Un triste canto, un dolce e triste canto",
      "il primo .titolo dentro una .scheda, senza gli a capo e gli spazi intorno (trim)");
    uguale(es.testoDi(radice, "h2"), "Catalogo");
    uguale(es.testoDi(radice, '[data-id="AuIn2"] .data'), "28 gennaio 1931");
  });
  test("g1 · testoDi restituisce null se non trova niente", () => {
    const radice = pezzo(SCHEDE);
    uguale(es.testoDi(radice, "#nessuno"), null, "nessun elemento con id nessuno: ci vuole null");
    uguale(es.testoDi(radice, "h1"), null, "non c'è nessun <h1>: ci vuole null");
  });
  test("g1 · testoDi funziona anche su document", () => {
    const radice = pezzo('<p id="prova-g1-testoDi">  Busta II  </p>');
    document.body.append(radice);
    try {
      uguale(es.testoDi(document, "#prova-g1-testoDi"), "Busta II", "radice può essere anche il documento intero");
    } finally {
      radice.remove();
    }
  });
  test("g1 · contaSchede", () => {
    uguale(es.contaSchede(pezzo(SCHEDE)), 4, "le schede sono gli elementi con class=\"scheda\": sono 4");
    uguale(es.contaSchede(pezzo("<p>niente</p>")), 0, "nessuna scheda: 0");
  });
  test("g1 · titoli delle schede, in ordine", () => {
    uguale(es.titoli(pezzo(SCHEDE)), ["Un triste canto, un dolce e triste canto", "Amore", "Novembre"],
      "solo i .titolo dentro una .scheda (non il <p class=\"titolo\"> fuori), senza spazi ai lati");
    uguale(es.titoli(pezzo("<p>niente</p>")), [], "nessuna scheda: array vuoto");
  });
  test("g1 · idSchede legge data-id e salta le schede senza", () => {
    uguale(es.idSchede(pezzo(SCHEDE)), ["AuIn1", "AuIn2", "Esempio1"],
      "la terza scheda non ha data-id: getAttribute dà null, e va saltata");
    uguale(es.idSchede(pezzo("")), []);
  });

  // ------------------------------------------------------------ G2
  test("g2 · risolvi: percorsi relativi alla cartella della pagina", () => {
    uguale(es.risolvi("./esercizi.js", PAGINA), "http://localhost:8000/moduli/03-la-pagina/esercizi.js");
    uguale(es.risolvi("stile.css", PAGINA), "http://localhost:8000/moduli/03-la-pagina/stile.css",
      "senza ./ è la stessa cosa: si parte dalla cartella della pagina");
  });
  test("g2 · risolvi: risalire con ../ e partire dalla radice con /", () => {
    uguale(es.risolvi("../../dati/catalogo.js", PAGINA), "http://localhost:8000/dati/catalogo.js",
      "ogni ../ risale di una cartella: da 03-la-pagina a moduli, da moduli alla cartella principale del corso");
    uguale(es.risolvi("/verifica.html", PAGINA), "http://localhost:8000/verifica.html",
      "un percorso che comincia con / parte dalla radice del sito");
    uguale(es.risolvi("../02-array-e-oggetti/", PAGINA), "http://localhost:8000/moduli/02-array-e-oggetti/");
  });
  test("g2 · conta: singolare e plurale", () => {
    uguale(es.conta(18, "verso", "versi"), "18 versi");
    uguale(es.conta(1, "verso", "versi"), "1 verso", "con 1 ci vuole il singolare");
    uguale(es.conta(0, "luogo", "luoghi"), "0 luoghi", "con 0 il plurale");
    uguale(es.conta(7, "componimento", "componimenti"), "7 componimenti");
  });
  test("g2 · etichetta", () => {
    uguale(es.etichetta(voce("AuIn2")), "AuIn2 · Amore");
    uguale(es.etichetta(voce("Esempio1")), "Esempio1 · Novembre");
  });
  test("g2 · descrizione", () => {
    uguale(es.descrizione(voce("AuIn2")), "28 gennaio 1931 · Busta II, fascicolo 4,2 · 18 versi · 6 luoghi varianti");
    uguale(es.descrizione(voce("AuIn1")), "fra il 1930 e il 1932 · Busta II, fascicolo 4,1 · 18 versi · 6 luoghi varianti");
    const piccola = { ...voce("AuIn4"), versi: 1, luoghi: 1 };
    uguale(es.descrizione(piccola), "18 Ottobre 1931 · Busta II, fascicolo 4,4 · 1 verso · 1 luogo variante",
      "con 1 verso e 1 luogo ci vuole il singolare (usa conta)");
  });

  // ------------------------------------------------------------ G3
  test("g3 · creaElemento con testo e classe", () => {
    const el = es.creaElemento("span", "Amore", "titolo");
    uguale(el.outerHTML, '<span class="titolo">Amore</span>');
  });
  test("g3 · creaElemento senza testo e senza classe", () => {
    uguale(es.creaElemento("li").outerHTML, "<li></li>",
      "senza classe l'elemento non deve avere nemmeno class=\"\"");
    uguale(es.creaElemento("p", "Busta II").outerHTML, "<p>Busta II</p>");
  });
  test("g3 · creaElemento: il testo resta testo", () => {
    const el = es.creaElemento("span", "<b>Amore</b>");
    uguale(el.children.length, 0, "\"<b>\" doveva restare testo, non diventare un elemento: usa textContent");
    uguale(el.textContent, "<b>Amore</b>");
  });
  test("g3 · fasiElemento", () => {
    const el = es.fasiElemento([{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "Tb0" }]);
    uguale(el.outerHTML, '<span class="fasi"><abbr title="txt-c">Tc</abbr>, <abbr title="txt-1">Tb0</abbr></span>');
    const tutte = es.fasiElemento(voce("AuIn1").fasi);
    uguale(tutte.children.length, 6, "AuIn1 ha 6 fasi: 6 <abbr>");
    uguale(tutte.textContent, "Tc, tb0, tb1, T1, T2, T3", "la virgola e lo spazio solo fra una sigla e l'altra");
    uguale(es.fasiElemento([]).outerHTML, '<span class="fasi"></span>');
  });
  test("g3 · voceElenco: struttura", () => {
    const li = es.voceElenco(voce("AuIn2"));
    uguale(li.tagName, "LI");
    uguale(li.getAttribute("class"), "scheda", "AuIn2 non è didattico: solo la classe scheda");
    uguale(li.getAttribute("data-id"), "AuIn2");
    uguale(Array.from(li.children, c => c.className), ["titolo", "dettagli", "fasi"],
      "dentro il <li>: titolo, dettagli, fasi, in quest'ordine");
    uguale(li.querySelector(".titolo").textContent, "Amore");
    uguale(li.querySelector(".dettagli").textContent,
      "28 gennaio 1931 · Busta II, fascicolo 4,2 · 18 versi · 6 luoghi varianti");
    uguale(li.querySelector(".fasi").textContent, "Tc, tb0, tb1, T1, T2");
  });
  test("g3 · voceElenco: la classe didattico", () => {
    const li = es.voceElenco(voce("Esempio1"));
    vero(li.classList.contains("scheda"), "il <li> deve avere la classe scheda");
    vero(li.classList.contains("didattico"), "Esempio1 ha didattico: true, quindi anche la classe didattico");
  });
  test("g3 · voceElenco: un titolo con dei tag non diventa HTML", () => {
    const pericolosa = { ...voce("AuIn3"), titolo: '<img src="x" onerror="alert(1)">Titolo' };
    const li = es.voceElenco(pericolosa);
    uguale(li.querySelector("img"), null, "nel <li> è comparso un <img>: il titolo è entrato come HTML (innerHTML?)");
    uguale(li.querySelector(".titolo").textContent, '<img src="x" onerror="alert(1)">Titolo');
  });
  test("g3 · elencoCatalogo", () => {
    const ul = es.elencoCatalogo(CATALOGO);
    uguale(ul.tagName, "UL");
    uguale(ul.className, "catalogo");
    uguale(Array.from(ul.children, li => li.getAttribute("data-id")),
      ["AuIn1", "AuIn2", "AuIn2_2", "AuIn3", "AuIn4", "AuIn5", "Esempio1"]);
    uguale(es.elencoCatalogo([]).outerHTML, '<ul class="catalogo"></ul>', "catalogo vuoto: ul vuoto");
  });

  // ------------------------------------------------------------ G4
  test("g4 · alterna accende e spegne la classe a ogni clic", () => {
    const pulsante = document.createElement("button");
    const note = document.createElement("div");
    es.alterna(pulsante, note);
    falso(note.classList.contains("nascosto"), "prima del clic la classe non c'è");
    pulsante.click();
    vero(note.classList.contains("nascosto"), "dopo un clic il bersaglio deve avere la classe nascosto");
    pulsante.click();
    falso(note.classList.contains("nascosto"), "dopo il secondo clic la classe deve sparire");
  });
  test("g4 · alterna con un'altra classe, e solo sul pulsante", () => {
    const pulsante = document.createElement("button");
    const elenco = document.createElement("ul");
    es.alterna(pulsante, elenco, "compatto");
    elenco.click();
    falso(elenco.classList.contains("compatto"), "un clic sul bersaglio non deve fare niente: ascolta il pulsante");
    pulsante.click();
    vero(elenco.classList.contains("compatto"), "la classe da alternare è il terzo argomento");
    falso(elenco.classList.contains("nascosto"));
  });
  test("g4 · collegaCampo mostra il puntatore mentre scrivi", () => {
    const campo = document.createElement("input");
    const uscita = document.createElement("output");
    es.collegaCampo(campo, uscita);
    campo.value = "txt-2";
    campo.dispatchEvent(new Event("input"));
    uguale(uscita.textContent, "#txt-2");
    campo.value = "  pen1 ";
    campo.dispatchEvent(new Event("input"));
    uguale(uscita.textContent, "#pen1", "gli spazi ai lati vanno tolti");
    campo.value = "   ";
    campo.dispatchEvent(new Event("input"));
    uguale(uscita.textContent, "", "campo vuoto (o di soli spazi): uscita vuota, senza #");
  });
  test("g4 · mostraScelta: subito e a ogni cambiamento", () => {
    const selettore = document.createElement("select");
    for (const id of ["AuIn1", "AuIn2", "ignoto"]) {
      const opzione = document.createElement("option");
      opzione.value = id;
      opzione.textContent = id;
      selettore.append(opzione);
    }
    const uscita = document.createElement("p");
    es.mostraScelta(selettore, uscita, CATALOGO);
    uguale(uscita.textContent, "AuIn1 · Un triste canto, un dolce e triste canto",
      "la scelta iniziale va mostrata subito, senza aspettare un \"change\"");
    selettore.value = "AuIn2";
    selettore.dispatchEvent(new Event("change"));
    uguale(uscita.textContent, "AuIn2 · Amore");
    selettore.value = "ignoto";
    selettore.dispatchEvent(new Event("change"));
    uguale(uscita.textContent, "", "nessuna voce con quell'id: uscita vuota");
  });
  test("g4 · selezionaFase: clic su un pulsante", () => {
    const contenitore = pezzo('<button data-fase="txt-1"><abbr>Tb0</abbr></button>' +
      '<button data-fase="txt-2">Tb1</button> <span class="altro">non è un pulsante</span>');
    const uscita = document.createElement("output");
    es.selezionaFase(contenitore, uscita);
    const [b1, b2] = contenitore.querySelectorAll("button");
    b2.click();
    uguale(uscita.textContent, "txt-2", "uscita mostra il data-fase del pulsante cliccato");
    vero(b2.classList.contains("attiva"), "il pulsante cliccato riceve la classe attiva");
    contenitore.querySelector("abbr").dispatchEvent(new Event("click", { bubbles: true }));
    uguale(uscita.textContent, "txt-1", "un clic sull'<abbr> dentro il pulsante vale come clic sul pulsante (closest)");
    vero(b1.classList.contains("attiva"));
    falso(b2.classList.contains("attiva"), "il pulsante attivo prima deve perdere la classe");
    contenitore.querySelector(".altro").click();
    uguale(uscita.textContent, "txt-1", "un clic fuori dai pulsanti non cambia niente");
    vero(b1.classList.contains("attiva"), "un clic fuori dai pulsanti non cambia niente");
  });
  test("g4 · selezionaFase: un solo ascoltatore, anche per i pulsanti aggiunti dopo", () => {
    const contenitore = pezzo('<button data-fase="txt-1">Tb0</button>');
    const uscita = document.createElement("output");
    es.selezionaFase(contenitore, uscita);
    const nuovo = document.createElement("button");
    nuovo.dataset.fase = "txt-3";
    contenitore.append(nuovo);
    nuovo.click();
    uguale(uscita.textContent, "txt-3",
      "un pulsante aggiunto dopo deve funzionare: l'ascoltatore va messo sul contenitore (delega)");
  });

  // ------------------------------------------------------------ G5
  test("g5 · corrisponde", () => {
    const amore = voce("AuIn2");
    vero(es.corrisponde(amore, "amore"), "senza badare alle maiuscole");
    vero(es.corrisponde(amore, " 1931 "), "nella data, e senza gli spazi ai lati");
    vero(es.corrisponde(amore, "FASCICOLO 4,2"), "nella collocazione");
    vero(es.corrisponde(amore, "auin2"), "nell'id");
    falso(es.corrisponde(amore, "nuvola"));
    vero(es.corrisponde(amore, ""), "la ricerca vuota corrisponde a tutto");
    vero(es.corrisponde(amore, "   "), "anche una ricerca di soli spazi");
  });
  test("g5 · filtraCatalogo", () => {
    const ids = voci => voci.map(v => v.id);
    uguale(ids(es.filtraCatalogo(CATALOGO, "1932")), ["AuIn1", "AuIn5", "Esempio1"]);
    uguale(ids(es.filtraCatalogo(CATALOGO, "busta ii")).length, 6, "i sei specimen stanno nella Busta II");
    uguale(es.filtraCatalogo(CATALOGO, "").length, 7);
    uguale(es.filtraCatalogo(CATALOGO, "zzz"), []);
    uguale(CATALOGO.length, 7, "il catalogo ricevuto non va modificato");
  });
  test("g5 · mostraVoci svuota l'elenco e lo riempie", () => {
    const ul = pezzo('<ul><li>vecchio</li><li>vecchio</li></ul>').firstElementChild;
    const n = es.mostraVoci(ul, [voce("AuIn2"), voce("Esempio1")]);
    uguale(n, 2, "restituisce il numero di voci mostrate");
    uguale(Array.from(ul.children, li => li.getAttribute("data-id")), ["AuIn2", "Esempio1"],
      "le voci vecchie vanno tolte prima di aggiungere le nuove");
  });
  test("g5 · mostraVoci senza voci", () => {
    const ul = pezzo('<ul><li>vecchio</li></ul>').firstElementChild;
    uguale(es.mostraVoci(ul, []), 0);
    uguale(ul.children.length, 1, "un solo <li>, quello del messaggio");
    uguale(ul.firstElementChild.className, "vuoto");
    uguale(ul.textContent, "Nessun componimento corrisponde alla ricerca.");
  });
  test("g5 · avviaRicerca", () => {
    const campo = document.createElement("input");
    const ul = document.createElement("ul");
    const contatore = document.createElement("p");
    es.avviaRicerca(campo, ul, contatore, CATALOGO);
    uguale(ul.children.length, 7, "all'inizio si vede tutto il catalogo");
    uguale(contatore.textContent, "7 componimenti su 7");
    campo.value = "amore";
    campo.dispatchEvent(new Event("input"));
    uguale(Array.from(ul.children, li => li.getAttribute("data-id")), ["AuIn2"]);
    uguale(contatore.textContent, "1 componimento su 7");
    campo.value = "zzz";
    campo.dispatchEvent(new Event("input"));
    uguale(ul.querySelectorAll(".vuoto").length, 1, "nessun risultato: il messaggio di mostraVoci");
    uguale(contatore.textContent, "0 componimenti su 7");
    campo.value = "";
    campo.dispatchEvent(new Event("input"));
    uguale(ul.children.length, 7, "campo di nuovo vuoto: di nuovo tutto il catalogo");
  });
}
