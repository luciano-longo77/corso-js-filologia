# Corso JavaScript per la filologia digitale

Un secondo corso, accanto al [corso Python](https://github.com/luciano-longo77/corso-python-filologia),
con lo stesso ritmo: **una settimana per
modulo, cinque giorni, circa un'ora al giorno**. Ha uno scopo preciso: arrivare a
costruire da te le **visualizzazioni dei file TEI** dell'edizione degli «Scartafacci»
di Bertolucci. Si parte da zero e si arriva a una pagina web che legge un file TEI, ne
ricostruisce le fasi di scrittura e ne disegna i grafici.

Python e JavaScript si dividono il lavoro così: **Python** lavora sui file (li
controlla, li trasforma, li valida, nei tuoi script e in GitHub Actions);
**JavaScript** lavora nel **browser**, cioè nella pagina che il lettore ha davanti.
Una visualizzazione interattiva (scegli una fase e il testo cambia, passi sopra una
variante e compare la nota) si fa in JavaScript, perché è l'unico linguaggio che il
browser sa eseguire.

Non serve aver finito il corso Python per seguire questo. Dove un'idea è la stessa nei
due linguaggi, le lezioni lo dicono in un riquadro «Se vieni da Python».

## Il piano

| Sett. | Modulo | Che cosa impari | Alla fine sai fare |
|---|---|---|---|
| 1 | [Primi passi](moduli/01-primi-passi/README.md) | la console del browser, valori, variabili, stringhe, `if`, funzioni, array e cicli | funzioni che lavorano sulle sigle delle fasi |
| 2 | [Array e oggetti](moduli/02-array-e-oggetti/README.md) | oggetti, `map`/`filter`/`reduce`, ordinare, `Map` e `Set`, JSON | interrogare il catalogo degli autografi |
| 3 | [La pagina web e il DOM](moduli/03-la-pagina/README.md) | HTML e CSS essenziali, moduli `import`/`export`, creare elementi, eventi | una pagina-catalogo con ricerca |
| 4 | [Il TEI nel browser](moduli/04-tei-nel-browser/README.md) | `DOMParser`, namespace, attributi, nodi di testo, percorrere l'albero | estrarre metadati, fasi e apparato da un file TEI |
| 5 | [Caricare i file: `fetch` e `async`](moduli/05-asincrono/README.md) | promesse, `async`/`await`, `fetch`, errori, caricare più file insieme | caricare il corpus e gestire gli errori |
| 6 | [Ricostruire le fasi](moduli/06-le-fasi/README.md) | `@wit`, scegliere il `<rdg>` di una fase, testo di lettura e testo diplomatico, confronto | leggere un componimento fase per fase |
| 7 | [Disegnare con SVG](moduli/07-svg/README.md) | SVG, scale, grafici a barre, mappe dei versi, linee del tempo, accessibilità | i grafici delle varianti e delle mani |
| 8 | [Il visualizzatore](moduli/08-visualizzatore/README.md) | mettere insieme i pezzi, stato e navigazione, aprire file dal computer, pubblicare | il tuo visualizzatore, pronto per i file veri |

## La pagina del corso

Tutte le lezioni sono raccolte in una sola pagina, [`index.html`](index.html), con l'indice
delle settimane, la spunta delle lezioni completate e la **lettura ad alta voce**
(pulsante «▶ Ascolta»), come nel corso Python. In più, gli esempi di codice hanno il
pulsante **▶ Esegui**: si eseguono lì stesso, si possono modificare e rieseguire, e
**↺ Ripristina** li riporta com'erano.

Due modi per aprirla:

- **dal computer:** doppio clic su `index.html` nella cartella del corso;
- **da qualsiasi dispositivo:** con GitHub Pages attivo (Settings → Pages → Deploy from a
  branch → main → / (root) → Save), all'indirizzo
  `https://luciano-longo77.github.io/corso-js-filologia/`. In Edge la puoi installare come
  app: menu ⋯ → App → Installa questo sito come app.

Dopo aver modificato una lezione, la pagina si rigenera con
`python3 strumenti/costruisci_pagina.py` (servono `pip install markdown-it-py pygments`).

## Come funziona un giorno

1. **Lezione (25 minuti).** La leggi o la ascolti dalla pagina del corso. Gli esempi con
   il pulsante **▶ Esegui** si provano lì stesso: puoi modificarli e rieseguirli.
2. **Esercizi (30 minuti).** Scrivi il codice in `esercizi.js` del modulo, con VS Code.
   Poi apri la pagina di verifica e controlli i tuoi risultati (vedi sotto).
3. **Diario (5 minuti).** Una riga in [`DIARIO.md`](DIARIO.md): che cosa hai capito,
   che cosa no.

## Come si verificano gli esercizi

Il browser, per sicurezza, non lascia lavorare una pagina aperta con un doppio clic
sui file del tuo computer. Serve un piccolo **server locale**, cioè un programma che
fa da sito web sul tuo computer. Lo accendi con Python, dalla cartella del corso:

```bash
python3 strumenti/server.py
```

Su Windows il comando può essere `python` o `py` invece di `python3`. Si apre la pagina
**Verifica degli esercizi**: scegli il modulo e il giorno, e vedi un segno per ogni
test.

- **✓** l'esercizio funziona;
- **✗** c'è un errore, e sotto leggi che cosa ci si aspettava e che cosa hai ottenuto;
- **○** l'esercizio è ancora da fare.

Dopo ogni modifica a `esercizi.js`: salva, torna nel browser e premi **Verifica**. Il
server resta acceso finché non premi Ctrl+C nel terminale. Tutti i dettagli sono nel
[primo giorno](moduli/01-primi-passi/giorno-1.md).

## I file di prova

Sono in [`dati/`](dati/) e servono a tutto il corso.

| File | Che cos'è |
|---|---|
| `AuIn1.public.xml` … `AuIn5.public.xml` | gli **specimen pubblici** dell'edizione: header, descrizione, apparato e note veri, ma i versi sono **oscurati** (▒▒▒), perché il testo di Bertolucci è protetto |
| `esempio.xml` | un **file didattico**: un componimento **inventato** per il corso, codificato con lo stesso modello dell'edizione (fasi, `<app>` senza `<lem>`, mani, cassature, aggiunte). Serve a vedere testo leggibile nelle visualizzazioni |
| `esempio-rotto.xml` | lo stesso file con un errore voluto, per imparare a riconoscere un XML non ben formato |
| `catalogo.json` e `catalogo.js` | i dati principali dei sette file in forma di elenco: titolo, incipit, data, fasi, numero di varianti |

> **I testi veri restano tuoi.** Il visualizzatore della settimana 8 apre i file TEI
> **dal tuo computer**, senza caricarli da nessuna parte: potrai usarlo sui file
> integrali dello strato privato senza pubblicarli. In questo repository, che è
> pubblico, non mettere mai i file con il testo di Bertolucci.

## Dove sono le soluzioni

Ogni modulo ha `soluzioni.js`: guardalo dopo aver finito, o dopo 20 minuti bloccato.
Nella pagina di verifica, la casella **usa le soluzioni** esegue i test sulle soluzioni
invece che sui tuoi esercizi: serve a controllare che i test stessi funzionino.

## Per chi usa il terminale (facoltativo)

Con [Node.js](https://nodejs.org) installato, gli stessi test si lanciano anche senza
browser. Ne parla la settimana 8; per ora basta sapere che esiste:

```bash
npm install
npm test
```
