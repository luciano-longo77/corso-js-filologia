# Settimana 7 · Disegnare con SVG

Per sei settimane hai prodotto testo: sigle, elenchi, versi ricostruiti fase per fase.
Questa settimana produci **figure**. SVG è il formato di disegno del web, ed è XML: un
rettangolo è un elemento `<rect>`, un'etichetta è un `<text>` con il testo dentro. Dopo la
settimana sul TEI, è un albero che sai già percorrere. Si disegna senza librerie: le scale,
gli assi e le legende li scrivi tu, in poche righe, e alla fine della settimana hai i
quattro grafici del corpus degli «Scartafacci», in una pagina che li mostra e li salva
come file.

**Alla fine della settimana saprai:**
- che cos'è SVG, come funzionano le coordinate e il `viewBox`, e quali forme servono
  (`rect`, `line`, `circle`, `text`, `path`, `g`);
- creare elementi SVG da JavaScript con `createElementNS` e il namespace SVG;
- scrivere a mano una scala lineare e una scala a bande, le tacche e un asse;
- disegnare un grafico a barre degli interventi per file e per mano, colorato con il
  CSS (anche nel tema scuro) e accessibile (`<title>`, `role="img"`, `aria-label`);
- costruire la **mappa dei versi**: versi × fasi, colorata dove una fase cambia il verso,
  sia su `esempio.xml` sia sugli specimen oscurati;
- interpretare le date italiane del catalogo, anche incerte («fra il 1930 e il 1932»), e
  disegnare una linea del tempo che mostra la precisione di ogni data;
- salvare un grafico come file `.svg` con `XMLSerializer`, un `Blob` e un link di download;
- leggere con occhio critico il codice SVG di `manink` e lo script del catalogo
  dell'edizione.

## Le lezioni

| Giorno | Lezione | Esercizi |
|---|---|---|
| 1 | [Che cos'è SVG: disegnare con l'XML](giorno-1.md) | `creaSvg`, `creaElemento`, `catenaFasi` |
| 2 | [Le scale: dai dati ai pixel](giorno-2.md) | `scalaLineare`, `scalaBande`, `tacche`, `asseY` |
| 3 | [Il grafico a barre: dati, colori, accessibilità](giorno-3.md) | `datiInterventi`, `datiMani`, `descriviBarre`, `graficoBarre` |
| 4 | [La mappa dei versi](giorno-4.md) | `colonneMappa`, `matriceVersi`, `contaCambiamenti`, `mappaVersi` |
| 5 | [La linea del tempo, esportare l'SVG e la pagina dei grafici](giorno-5.md) | `interpretaData`, `lineaDelTempo`, `svgComeTesto`; la pagina `grafici.html` |

## I file del modulo

| File | Che cos'è |
|---|---|
| [`esercizi.js`](esercizi.js) | dove scrivi il tuo codice, al posto di `throw new Error("tocca a te")` |
| [`aiuti.js`](aiuti.js) | funzioni già pronte delle settimane 4-6 (le fasi di un file, il testo di un verso in una fase, la «firma» di un verso, il caricamento di un TEI): servono il giorno 4. Leggile, non modificarle |
| [`grafici.html`](grafici.html) | la pagina che disegna i grafici del corpus con le **tue** funzioni (giorno 5); con `?soluzioni` nell'indirizzo usa le soluzioni |
| [`soluzioni.js`](soluzioni.js) | le soluzioni di riferimento |
| [`test_esercizi.js`](test_esercizi.js) | i test che la pagina di verifica esegue |

I dati vengono da [`../../dati/`](../../dati/): il catalogo (`catalogo.js`), il file
didattico `esempio.xml` (testo inventato, leggibile) e gli specimen pubblici (testo
oscurato con ▒▒▒).

## Come si lavora

1. Leggi la lezione del giorno nella pagina del corso, **eseguendo i riquadri**: questa
   settimana i riquadri disegnano, e il disegno compare sopra l'uscita. Modificali:
   spostare un rettangolo e rieseguire è il modo più rapido di capire le coordinate.
2. Scrivi gli esercizi in [`esercizi.js`](esercizi.js) con VS Code. Le funzioni di un
   giorno usano quelle dei giorni precedenti (`creaElemento` del giorno 1 serve ogni
   giorno): procedi in ordine.
3. Accendi il server dalla cartella del corso:

   ```bash
   python3 strumenti/server.py
   ```

   (su Windows `python` o `py` al posto di `python3`). Nella
   [pagina di verifica](../../verifica.html) scegli «Settimana 7 · Disegnare con SVG» e il
   giorno, poi premi **Verifica**. I test controllano la struttura dei disegni (elementi,
   attributi, testi), non il loro aspetto.
4. Per **vedere** i tuoi grafici apri, con il server acceso,
   `http://localhost:8000/moduli/07-svg/grafici.html`. Ogni grafico compare
   appena le funzioni che gli servono sono scritte.
5. I suggerimenti sono nascosti nella lezione: aprili solo se sei bloccato. Le soluzioni
   complete sono in [`soluzioni.js`](soluzioni.js), da guardare dopo aver finito o dopo
   20 minuti bloccato.
6. Scrivi una riga in [`DIARIO.md`](../../DIARIO.md).

> **Il tema scuro.** Se il tuo sistema usa il tema scuro, i grafici lo seguono: i testi
> e gli assi sono disegnati con `currentColor` (il colore del testo della pagina) e i
> colori delle barre sono nel CSS, con una variante per il tema scuro. Lo spiega il
> giorno 1, paragrafo 5, e il giorno 3, paragrafo 4.
