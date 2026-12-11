// ESERCIZI · scrivi il tuo codice al posto di  throw new Error("tocca a te").
// Settimana 1 · Primi passi
//
// Una funzione per esercizio, divisa per giorno (G1 … G5). Il commento /** ... */
// sopra ogni funzione è la consegna. Le funzioni dei giorni successivi usano quelle
// dei giorni precedenti: per esempio siglaDaWitness (giorno 5) usa normalizzaSigla
// (giorno 2). Procedi in ordine.

// ---------------------------------------------------------------- G1

/**
 * Restituisce "Ciao, " seguito dal nome e da un punto esclamativo.
 *
 *   saluto("Luciano")  →  "Ciao, Luciano!"
 *   saluto("Attilio")  →  "Ciao, Attilio!"
 */
export function saluto(nome) {
  throw new Error("tocca a te");
}

/**
 * Riceve l'xml:id di una fase o di una mano e restituisce il puntatore
 * che lo richiama, cioè lo stesso id preceduto da "#".
 *
 *   puntatore("txt-1")  →  "#txt-1"
 *   puntatore("pen2")   →  "#pen2"
 */
export function puntatore(id) {
  throw new Error("tocca a te");
}

/**
 * Riceve il numero di una carta (un numero, non una stringa) e il lato
 * ("r" per recto, "v" per verso) e restituisce l'indicazione della carta
 * come si scrive in una descrizione: "c. ", il numero, il lato attaccato.
 *
 *   carta(12, "r")  →  "c. 12r"
 *   carta(3, "v")   →  "c. 3v"
 */
export function carta(numero, lato) {
  throw new Error("tocca a te");
}

// ---------------------------------------------------------------- G2

/**
 * Toglie il "#" iniziale da un puntatore e restituisce l'id nudo.
 * Se la stringa non ha il "#", la restituisce così com'è.
 *
 *   senzaCancelletto("#txt-1")  →  "txt-1"
 *   senzaCancelletto("#pen2")   →  "pen2"
 *   senzaCancelletto("txt-c")   →  "txt-c"
 */
export function senzaCancelletto(puntatore) {
  throw new Error("tocca a te");
}

/**
 * Riceve una sigla di fase come la scrive un file TEI e la restituisce nella forma
 * normativa: senza spazi all'inizio e alla fine, con la prima lettera maiuscola;
 * il resto della sigla resta com'è. Negli specimen le sigle sono spesso scritte
 * "tb0", "tb1": la norma dell'edizione è "Tb0", "Tb1".
 *
 *   normalizzaSigla("tb0")    →  "Tb0"
 *   normalizzaSigla(" T1 ")   →  "T1"
 *   normalizzaSigla("Tc")     →  "Tc"
 */
export function normalizzaSigla(sigla) {
  throw new Error("tocca a te");
}

/**
 * Riceve il nome di un file del corpus e restituisce l'id del componimento:
 * la parte del nome prima del primo punto.
 *
 *   idDaNomeFile("AuIn2.public.xml")    →  "AuIn2"
 *   idDaNomeFile("AuIn2_2.public.xml")  →  "AuIn2_2"
 *   idDaNomeFile("esempio.xml")         →  "esempio"
 */
export function idDaNomeFile(nomeFile) {
  throw new Error("tocca a te");
}

/**
 * Costruisce il nome del file immagine di una carta, nella forma
 * id del componimento, trattino basso, "c", numero della carta su tre cifre
 * (con gli zeri davanti), lato, ".jpg". `numero` è un numero.
 *
 *   nomeFacsimile("AuIn2", 3, "r")    →  "AuIn2_c003r.jpg"
 *   nomeFacsimile("AuIn5", 12, "v")   →  "AuIn5_c012v.jpg"
 *   nomeFacsimile("AuIn1", 104, "r")  →  "AuIn1_c104r.jpg"
 */
export function nomeFacsimile(id, numero, lato) {
  throw new Error("tocca a te");
}

// ---------------------------------------------------------------- G3

/**
 * Dice se un id o un puntatore indica la fase del testo critico, cioè "txt-c"
 * (con o senza "#" davanti). Restituisce true o false.
 *
 *   eCritico("txt-c")   →  true
 *   eCritico("#txt-c")  →  true
 *   eCritico("txt-1")   →  false
 */
export function eCritico(id) {
  throw new Error("tocca a te");
}

/**
 * Riceve il valore di @medium di una mano e restituisce il tipo di strumento:
 * - "inchiostro" se il valore comincia con "inchiostro" ("inchiostro-nero", "inchiostro-blu");
 * - "matita" se comincia con "matita" ("matita", "matita-grigia");
 * - "dattiloscritto" se è esattamente "dattiloscritto";
 * - "sconosciuto" in tutti gli altri casi, compresi la stringa vuota,
 *   undefined e null (un file senza mani dichiarate, come AuIn5).
 *
 *   tipoDiStrumento("inchiostro-blu")  →  "inchiostro"
 *   tipoDiStrumento("matita-grigia")   →  "matita"
 *   tipoDiStrumento(undefined)         →  "sconosciuto"
 */
export function tipoDiStrumento(medium) {
  throw new Error("tocca a te");
}

/**
 * Restituisce il numero n seguito dalla parola giusta: la forma singolare se n è 1,
 * la plurale in tutti gli altri casi (anche 0). Se n è minore di 0 lancia un errore
 * il cui messaggio contiene "non può essere negativo".
 *
 *   quante(1, "variante", "varianti")  →  "1 variante"
 *   quante(7, "variante", "varianti")  →  "7 varianti"
 *   quante(0, "luogo", "luoghi")       →  "0 luoghi"
 *   quante(-2, "verso", "versi")       →  errore
 */
export function quante(n, singolare, plurale) {
  throw new Error("tocca a te");
}

/**
 * Restituisce l'etichetta di un verso: il prefisso, uno spazio, il numero.
 * Il prefisso, se non viene dato, è "v.".
 *
 *   etichettaVerso(3)          →  "v. 3"
 *   etichettaVerso(12, "vv.")  →  "vv. 12"
 */
export function etichettaVerso(n, prefisso = "v.") {
  throw new Error("tocca a te");
}

// ---------------------------------------------------------------- G4

/**
 * Riceve due numeri, il primo e l'ultimo verso di un passo, e restituisce l'array
 * di tutti i numeri di verso dal primo all'ultimo, compresi.
 * Se primo è maggiore di ultimo restituisce un array vuoto.
 *
 *   versiDa(5, 8)  →  [5, 6, 7, 8]
 *   versiDa(4, 4)  →  [4]
 *   versiDa(9, 2)  →  []
 */
export function versiDa(primo, ultimo) {
  throw new Error("tocca a te");
}

/**
 * Conta quante volte il valore cercato compare nell'array.
 * Il confronto è esatto (===).
 *
 *   quanteVolte(["#pen1", "#pen2", "#pen1"], "#pen1")  →  2
 *   quanteVolte(["#pen1", "#pen2"], "#pen3")           →  0
 *   quanteVolte([], "#pen1")                           →  0
 */
export function quanteVolte(voci, cercato) {
  throw new Error("tocca a te");
}

/**
 * Unisce le voci di un array in un elenco da leggere: le voci separate da ", ",
 * tranne le ultime due, unite da " e ".
 *
 *   elencoLeggibile([])                    →  ""
 *   elencoLeggibile(["Tc"])                →  "Tc"
 *   elencoLeggibile(["Tb0", "Tb1"])        →  "Tb0 e Tb1"
 *   elencoLeggibile(["Tc", "Tb0", "T1"])   →  "Tc, Tb0 e T1"
 */
export function elencoLeggibile(voci) {
  throw new Error("tocca a te");
}

/**
 * Riceve il valore di un attributo @n di un verso (una stringa) e restituisce
 * il numero corrispondente. Accetta spazi intorno ("  7 "). Se la stringa non
 * contiene un numero intero valido ("", "dodici", "3b") lancia un errore il cui
 * messaggio contiene "numero di verso non valido".
 *
 *   numeroVerso("12")     →  12
 *   numeroVerso(" 7 ")    →  7
 *   numeroVerso("dodici") →  errore
 */
export function numeroVerso(n) {
  throw new Error("tocca a te");
}

// ---------------------------------------------------------------- G5

/**
 * Riceve il valore di un attributo @wit (puntatori separati da spazi) e restituisce
 * l'array degli id, senza "#", nell'ordine in cui compaiono. Ignora gli spazi in
 * più (all'inizio, alla fine, doppi fra un puntatore e l'altro). Una stringa vuota
 * o di soli spazi dà un array vuoto.
 *
 *   idDaWit("#txt-1 #txt-2")        →  ["txt-1", "txt-2"]
 *   idDaWit("  #txt-c   #txt-3 ")   →  ["txt-c", "txt-3"]
 *   idDaWit("")                     →  []
 */
export function idDaWit(wit) {
  throw new Error("tocca a te");
}

/**
 * Riceve il testo di un <witness> di listWit, fatto di una sigla, una virgola
 * e una descrizione, e restituisce la sola sigla in forma normativa
 * (vedi normalizzaSigla).
 *
 *   siglaDaWitness("tb0, prima stesura")       →  "Tb0"
 *   siglaDaWitness("Tc, Edizione critica.")    →  "Tc"
 *   siglaDaWitness("T1, revisione a matita")   →  "T1"
 */
export function siglaDaWitness(testo) {
  throw new Error("tocca a te");
}

// Un aiuto già pronto (non è un esercizio): restituisce true se il testo è fatto
// solo di cifre, almeno una. soloCifre("12") → true; soloCifre("") → false;
// soloCifre("1b") → false; soloCifre(" 1") → false.
function soloCifre(testo) {
  if (testo === "") {
    return false;
  }
  for (const carattere of testo) {
    if (!"0123456789".includes(carattere)) {
      return false;
    }
  }
  return true;
}

/**
 * Riceve una sigla di fase (anche scritta in minuscolo, come "tb1") e ne restituisce
 * il tipo, secondo le convenzioni dell'edizione:
 * - "Tc"                          →  "testo critico"
 * - "Tb0"                         →  "prima stesura"
 * - "Tb" seguito da un numero > 0 →  "stessa campagna"   (Tb1, Tb2…)
 * - "T" seguito da un numero > 0  →  "campagna distinta" (T1, T2…)
 * Qualsiasi altra sigla ("X1", "T", "Tbx", "T0") lancia un errore il cui messaggio
 * contiene "sigla sconosciuta". Per controllare che dopo "Tb" o "T" ci siano solo
 * cifre puoi usare soloCifre, già pronta qui sopra.
 *
 *   tipoDiFase("Tb0")  →  "prima stesura"
 *   tipoDiFase("tb1")  →  "stessa campagna"
 *   tipoDiFase("T2")   →  "campagna distinta"
 */
export function tipoDiFase(sigla) {
  throw new Error("tocca a te");
}

/**
 * Riceve il valore di un @wit e due array paralleli che descrivono le fasi del file
 * (nella stessa posizione, l'id e la sigla della stessa fase), e restituisce l'elenco
 * leggibile delle sigle nominate da @wit, nell'ordine di @wit (vedi elencoLeggibile).
 * Se un id di @wit non è fra gli id delle fasi, lancia un errore il cui messaggio
 * contiene "fase sconosciuta" e l'id.
 *
 *   const ids = ["txt-c", "txt-1", "txt-2", "txt-3"];
 *   const sigle = ["Tc", "Tb0", "Tb1", "T1"];
 *   sigleDelLuogo("#txt-1 #txt-2", ids, sigle)  →  "Tb0 e Tb1"
 *   sigleDelLuogo("#txt-3", ids, sigle)         →  "T1"
 *   sigleDelLuogo("#txt-9", ids, sigle)         →  errore
 */
export function sigleDelLuogo(wit, ids, sigle) {
  throw new Error("tocca a te");
}
