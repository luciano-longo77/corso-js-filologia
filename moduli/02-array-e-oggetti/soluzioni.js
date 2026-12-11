// Settimana 2 · Array e oggetti
//
// Ogni funzione riceve una voce del catalogo (un oggetto) oppure il catalogo intero
// (un array di oggetti), come quello di dati/catalogo.js. Una voce è fatta così:
//
//   {
//     id: "AuIn2", file: "AuIn2.public.xml", titolo: "Amore",
//     incipit: "Dopo tanto frastuono", explicit: "E lo stridulo lamento della civetta.",
//     data: "28 gennaio 1931", collocazione: "Busta II, fascicolo 4,2",
//     versi: 18, luoghi: 6,
//     fasi: [{ id: "txt-c", sigla: "Tc" }, { id: "txt-1", sigla: "tb0" }, ...],
//     interventi: { add: 5, del: 4 },
//     mani: { pen2: 3, pen1: 6 },
//     didattico: false
//   }
//
// Le funzioni di un giorno possono usare quelle dei giorni precedenti.

// ---------------------------------------------------------------- G1

/**
 * Una riga che descrive la voce: id, titolo fra caporali, data e numero dei versi,
 * separati da " · ".
 *
 * descrizione({ id: "AuIn2", titolo: "Amore", data: "28 gennaio 1931", versi: 18, ... })
 *   → "AuIn2 · «Amore» · 28 gennaio 1931 · 18 versi"
 */
export function descrizione(voce) {
  return `${voce.id} · «${voce.titolo}» · ${voce.data} · ${voce.versi} versi`;
}

/**
 * Il numero totale degli interventi della voce: aggiunte (interventi.add) più
 * cassature (interventi.del). Se manca un numero, o manca del tutto l'oggetto
 * interventi, quel numero vale 0.
 *
 * totaleInterventi({ interventi: { add: 5, del: 4 } })  → 9
 * totaleInterventi({ interventi: { add: 2 } })          → 2
 * totaleInterventi({})                                  → 0
 */
export function totaleInterventi(voce) {
  const aggiunte = voce.interventi?.add ?? 0;
  const cassature = voce.interventi?.del ?? 0;
  return aggiunte + cassature;
}

/**
 * La sigla della fase con l'id indicato, cercata in voce.fasi (un array di oggetti
 * { id, sigla }). Se nessuna fase ha quell'id, restituisce null.
 * Usa un ciclo for...of.
 *
 * siglaDi(voce di AuIn2, "txt-3") → "T1"
 * siglaDi(voce di AuIn2, "txt-9") → null
 */
export function siglaDi(voce, idFase) {
  for (const fase of voce.fasi) {
    if (fase.id === idFase) {
      return fase.sigla;
    }
  }
  return null;
}

/**
 * La mano con più interventi nell'oggetto voce.mani (per esempio { pen2: 3, pen1: 6 }).
 * Se due mani hanno lo stesso numero, vince quella che viene prima nell'oggetto.
 * Se l'oggetto mani è vuoto (o manca), restituisce null.
 *
 * manoPrevalente({ mani: { pen2: 3, pen1: 6 } }) → "pen1"
 * manoPrevalente({ mani: {} })                   → null
 */
export function manoPrevalente(voce) {
  let migliore = null;
  let massimo = 0;
  for (const [mano, numero] of Object.entries(voce.mani ?? {})) {
    if (migliore === null || numero > massimo) {
      migliore = mano;
      massimo = numero;
    }
  }
  return migliore;
}

// ---------------------------------------------------------------- G2

/**
 * L'array dei titoli del catalogo, nello stesso ordine. Usa map.
 *
 * titoli(CATALOGO) → ["Un triste canto, un dolce e triste canto", "Amore", ...]
 */
export function titoli(catalogo) {
  return catalogo.map(voce => voce.titolo);
}

/**
 * Le sole voci che NON sono didattiche (didattico: false), cioè gli specimen
 * dell'edizione. Restituisce un array di voci (gli oggetti interi). Usa filter.
 *
 * soloSpecimen(CATALOGO).length → 6
 */
export function soloSpecimen(catalogo) {
  return catalogo.filter(voce => !voce.didattico);
}

/**
 * Gli id delle voci che hanno almeno `minimo` versi, nell'ordine del catalogo.
 * Usa filter e poi map.
 *
 * piuLunghi(CATALOGO, 20) → ["AuIn2_2", "AuIn3", "AuIn5"]
 */
export function piuLunghi(catalogo, minimo) {
  return catalogo
    .filter(({ versi }) => versi >= minimo)
    .map(({ id }) => id);
}

/**
 * Una COPIA della voce con in più la proprietà `totale`, il numero totale degli
 * interventi (usa totaleInterventi del giorno 1). La voce originale non deve cambiare.
 * Usa lo spread { ...voce }.
 *
 * conTotale({ id: "AuIn4", interventi: { add: 4, del: 3 } })
 *   → { id: "AuIn4", interventi: { add: 4, del: 3 }, totale: 7 }
 */
export function conTotale(voce) {
  return { ...voce, totale: totaleInterventi(voce) };
}

// ---------------------------------------------------------------- G3

/**
 * La voce del catalogo con l'id indicato, oppure null se non c'è. Usa find.
 *
 * trova(CATALOGO, "AuIn3").titolo → "A una ballerina di tango"
 * trova(CATALOGO, "AuIn9")        → null
 */
export function trova(catalogo, id) {
  return catalogo.find(voce => voce.id === id) ?? null;
}

/**
 * Gli id delle voci che hanno almeno una fase con la sigla indicata. Il confronto
 * ignora maiuscole e minuscole: nel catalogo la stessa fase si chiama "tb0" negli
 * specimen e "Tb0" nel file didattico. Usa filter, some e map.
 *
 * conSigla(CATALOGO, "T2") → ["AuIn1", "AuIn2", "AuIn5"]
 * conSigla(CATALOGO, "TB0") → tutti e sette gli id
 */
export function conSigla(catalogo, sigla) {
  const cercata = sigla.toLowerCase();
  return catalogo
    .filter(voce => voce.fasi.some(fase => fase.sigla.toLowerCase() === cercata))
    .map(voce => voce.id);
}

/**
 * Il numero totale dei versi di tutte le voci. Con un catalogo vuoto, 0. Usa reduce.
 *
 * totaleVersi(CATALOGO) → 153
 */
export function totaleVersi(catalogo) {
  return catalogo.reduce((somma, voce) => somma + voce.versi, 0);
}

/**
 * Un oggetto che somma gli interventi di ogni mano su tutto il catalogo: le chiavi
 * sono le mani (pen1, pen2...), i valori i totali. Le voci senza mani non aggiungono
 * niente. Usa reduce (o un for...of) e Object.entries.
 *
 * interventiPerMano([{ mani: { pen1: 2 } }, { mani: { pen1: 1, pen2: 4 } }, { mani: {} }])
 *   → { pen1: 3, pen2: 4 }
 */
export function interventiPerMano(catalogo) {
  return catalogo.reduce((totali, voce) => {
    for (const [mano, numero] of Object.entries(voce.mani ?? {})) {
      totali[mano] = (totali[mano] ?? 0) + numero;
    }
    return totali;
  }, {});
}

// ---------------------------------------------------------------- G4

/**
 * Gli id delle voci, dalla più lunga alla più breve (per numero di versi). A parità
 * di versi, in ordine alfabetico di id (con localeCompare). Il catalogo ricevuto non
 * deve cambiare ordine: usa toSorted (o copia l'array prima di sort).
 *
 * perVersi(CATALOGO) → ["AuIn2_2", "AuIn5", "AuIn3", "AuIn1", "AuIn2", "Esempio1", "AuIn4"]
 */
export function perVersi(catalogo) {
  return catalogo
    .toSorted((a, b) => b.versi - a.versi || a.id.localeCompare(b.id, "it"))
    .map(voce => voce.id);
}

/**
 * I titoli in ordine alfabetico italiano (localeCompare con "it").
 * Il catalogo ricevuto non deve cambiare ordine.
 *
 * perTitolo(CATALOGO) → ["A una ballerina di tango", "A una nuvola", "Amore", ...]
 */
export function perTitolo(catalogo) {
  return titoli(catalogo).toSorted((a, b) => a.localeCompare(b, "it"));
}

/**
 * Tutte le sigle di fase usate nel catalogo, senza ripetizioni, nell'ordine in cui
 * compaiono la prima volta. Le maiuscole contano: "tb0" e "Tb0" sono due sigle
 * diverse. Restituisce un array. Usa un Set.
 *
 * sigleDistinte(CATALOGO) → ["Tc", "tb0", "tb1", "T1", "T2", "T3", "T5", "Tb0", "Tb1"]
 */
export function sigleDistinte(catalogo) {
  const viste = new Set();
  for (const voce of catalogo) {
    for (const fase of voce.fasi) {
      viste.add(fase.sigla);
    }
  }
  return [...viste];
}

/**
 * Raggruppa le voci per collocazione: una Map in cui la chiave è la collocazione
 * e il valore è l'array degli id che vi si trovano, nell'ordine del catalogo.
 * Le chiavi della Map seguono l'ordine in cui le collocazioni compaiono la prima volta.
 *
 * perCollocazione(CATALOGO).get("Busta II, fascicolo 4,2") → ["AuIn2", "AuIn2_2"]
 */
export function perCollocazione(catalogo) {
  const gruppi = new Map();
  for (const { id, collocazione } of catalogo) {
    if (!gruppi.has(collocazione)) {
      gruppi.set(collocazione, []);
    }
    gruppi.get(collocazione).push(id);
  }
  return gruppi;
}

// ---------------------------------------------------------------- G5

/**
 * Legge un catalogo scritto in JSON (una stringa) e restituisce l'array delle voci.
 * Se il testo non è JSON valido, lascia passare l'errore di JSON.parse (SyntaxError).
 * Se è JSON valido ma non è un array, lancia un Error con il messaggio
 * "il catalogo deve essere un elenco".
 *
 * leggiCatalogo('[{"id": "AuIn1"}]') → [{ id: "AuIn1" }]
 * leggiCatalogo('{"id": "AuIn1"}')   → Error: il catalogo deve essere un elenco
 */
export function leggiCatalogo(testo) {
  const dati = JSON.parse(testo);
  if (!Array.isArray(dati)) {
    throw new Error("il catalogo deve essere un elenco");
  }
  return dati;
}

/**
 * Il numero delle stratigrafie della voce: le fasi esclusa l'edizione critica
 * (la fase con id "txt-c"), come in build/catalogo.py.
 *
 * stratigrafie(voce di AuIn2) → 4
 */
function stratigrafie(voce) {
  return voce.fasi.filter(fase => fase.id !== "txt-c").length;
}

/** Le due righe d'intestazione della tabella (già pronte). */
export const INTESTAZIONE = [
  "| Sigla | Titolo | Data | Versi | Stratigrafie | Luoghi | Interventi |",
  "|---|---|---|---:|---:|---:|---:|",
];

/**
 * Una riga della tabella Markdown del catalogo, con le colonne
 * id | titolo | data | versi | stratigrafie | luoghi | interventi.
 * La riga comincia con "| " e finisce con " |"; le celle sono separate da " | ".
 * Le stratigrafie si contano con la funzione stratigrafie, già pronta qui sopra;
 * gli interventi con totaleInterventi.
 *
 * rigaTabella(voce di AuIn2)
 *   → "| AuIn2 | Amore | 28 gennaio 1931 | 18 | 4 | 6 | 9 |"
 */
export function rigaTabella(voce) {
  const celle = [voce.id, voce.titolo, voce.data, voce.versi,
                 stratigrafie(voce), voce.luoghi, totaleInterventi(voce)];
  return `| ${celle.join(" | ")} |`;
}

/**
 * La tabella Markdown completa del catalogo: l'intestazione INTESTAZIONE, poi una riga
 * per voce (con rigaTabella), in ordine alfabetico di id (localeCompare "it"), tutte
 * unite con "\n". Il catalogo ricevuto non deve cambiare ordine.
 *
 * tabellaMarkdown(CATALOGO).split("\n")[2]
 *   → "| AuIn1 | Un triste canto, un dolce e triste canto | fra il 1930 e il 1932 | 18 | 5 | 6 | 7 |"
 */
export function tabellaMarkdown(catalogo) {
  const righe = catalogo
    .toSorted((a, b) => a.id.localeCompare(b.id, "it"))
    .map(rigaTabella);
  return [...INTESTAZIONE, ...righe].join("\n");
}

/**
 * Un riepilogo del catalogo, come oggetto con queste proprietà:
 *   componimenti: quante voci ci sono;
 *   manoscritti:  quante collocazioni diverse (AuIn2 e AuIn2_2 stanno nello stesso);
 *   versi:        il totale dei versi (totaleVersi);
 *   piuFasi:      l'id della voce con più fasi (a parità, la prima del catalogo),
 *                 oppure null se il catalogo è vuoto;
 *   mani:         gli interventi per mano (interventiPerMano).
 *
 * riepilogo(soloSpecimen(CATALOGO))
 *   → { componimenti: 6, manoscritti: 5, versi: 141, piuFasi: "AuIn1",
 *       mani: { pen1: 31, pen2: 12 } }
 */
export function riepilogo(catalogo) {
  let piuFasi = null;
  for (const voce of catalogo) {
    if (piuFasi === null || voce.fasi.length > piuFasi.fasi.length) {
      piuFasi = voce;
    }
  }
  return {
    componimenti: catalogo.length,
    manoscritti: new Set(catalogo.map(voce => voce.collocazione)).size,
    versi: totaleVersi(catalogo),
    piuFasi: piuFasi?.id ?? null,
    mani: interventiPerMano(catalogo),
  };
}
