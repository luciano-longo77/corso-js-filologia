# Settimana 6 · Ricostruire le fasi

È la settimana per cui il corso esiste. Un autografo degli «Scartafacci» è un foglio solo
su cui convivono più momenti di scrittura: la prima stesura, le correzioni immediate a
inchiostro, la revisione a matita. L'edizione li codifica come **fasi** (i `<witness>` di
`<listWit>`) e mette le loro lezioni in luoghi variante `<app>` **senza `<lem>`**, con
`@wit` e `@varSeq`. Questa settimana scrivi il codice che, da quella codifica, **ricostruisce
il testo di ogni fase**: in lettura, come stringa pulita, e in forma diplomatica, con le
cassature e le aggiunte in vista. Alla fine lo usi in una pagina che ti fa leggere un
componimento fase per fase.

Si lavora soprattutto su [`esempio.xml`](../../dati/esempio.xml), «Novembre», il
componimento inventato del corso (testo leggibile, quattro fasi), e si controlla che il
codice regga sugli **specimen** veri, dove il testo è oscurato ma la struttura è quella
dell'edizione, con tutti i suoi casi difficili.

**Alla fine della settimana saprai:**
- descrivere il modello dell'edizione con le parole del codice, e perché `xml:id` e sigla
  di una fase sono indipendenti;
- trovare la lettura di una fase in un luogo variante, e decidere che cosa fare quando
  nessuna lettura la nomina (l'eredità dalla fase precedente, e perché il testo critico non
  eredita);
- ordinare le letture per `@varSeq` o, quando manca, per l'ordine genetico;
- costruire il testo di lettura di una fase con una visita ricorsiva (`<del>`, `<add>`,
  `<subst>`, `<choice>`, `<supplied>`, `<space>`, `<gap>`, `<unclear>`, `<retrace>`, note);
- trovare i versi di una fase anche quando stanno dentro i `<rdg>` (AuIn2_2);
- costruire la forma diplomatica nodo per nodo, con `<del>`, `<ins>`, classi e `data-mano`,
  senza `innerHTML`;
- confrontare due fasi verso per verso e ricostruire la storia di un verso;
- mostrare una fase in una pagina, con titolo, versi e note della fase.

## Le lezioni

| Giorno | Lezione | Esercizi |
|---|---|---|
| 1 | [Il modello: fasi, luoghi, letture](giorno-1.md) | `fasi`, `fasiNominate`, `ordineGenetico`, `controllaLuogo` |
| 2 | [Scegliere la lettura di una fase](giorno-2.md) | `rdgDellaFase`, `rdgPerFase`, `lettureInOrdine` |
| 3 | [Il testo di lettura](giorno-3.md) | `testoSenzaNote`, `testoLettura`, `elementiDellaFase`, `versiDellaFase` |
| 4 | [Il testo diplomatico e il confronto fra fasi](giorno-4.md) | `diplomatico`, `confronta`, `storiaDelVerso` |
| 5 | [Una pagina per leggere le fasi](giorno-5.md) | `titoloDellaFase`, `notePerFase`, `mostraFase`; mini-progetto: la pagina `fasi.html` |

## I file del modulo

| File | Che cos'è |
|---|---|
| [`esercizi.js`](esercizi.js) | dove scrivi tu: le funzioni da completare, con gli aiuti già pronti (in cima `TEI_NS`, `TESTO_CRITICO`, `elementi`, `normalizza`, `normalizzaSigla`, `ripulisciSpazi`; nella sezione G5 `intestazione`) |
| [`soluzioni.js`](soluzioni.js) | le soluzioni di riferimento |
| [`test_esercizi.js`](test_esercizi.js) | i test che usa la pagina di verifica; in cima c'è il testo di ogni fase di «Novembre», verso per verso |
| [`fasi.html`](fasi.html) | la pagina del giorno 5: un lettore di fasi che usa le tue funzioni |

I dati sono quelli comuni del corso, in [`../../dati/`](../../dati/): `esempio.xml` e gli
specimen `AuIn1.public.xml` … `AuIn5.public.xml`. Non modificarli: i test contano su di loro
così come sono.

## Come si lavora

1. Leggi la lezione del giorno dalla pagina del corso, **eseguendo i riquadri** con ▶ Esegui
   e modificandoli quando la lezione dice «Prova tu». Tieni aperto `esempio.xml` in VS Code:
   le lezioni lo citano di continuo.
2. Scrivi gli esercizi in [`esercizi.js`](esercizi.js), al posto delle righe
   `throw new Error("tocca a te")`. Le funzioni di ogni giorno usano quelle dei giorni
   precedenti: procedi in ordine.
3. Accendi il server dalla cartella del corso:

   ```bash
   python3 strumenti/server.py
   ```

   (su Windows `python` o `py` al posto di `python3`). Si apre la
   [pagina di verifica](../../verifica.html): scegli «Settimana 6 · Ricostruire le fasi» e il
   giorno, e premi **Verifica**. Dopo ogni modifica: salva, torna nel browser, premi di nuovo
   Verifica.
4. Il giorno 5 apri anche la pagina del modulo,
   `http://localhost:8000/moduli/06-le-fasi/fasi.html`. Finché gli esercizi non sono
   finiti ti dice che cosa manca; con `?soluzioni` in fondo all'indirizzo usa le soluzioni.
5. Ogni esercizio ha suggerimenti nascosti nella lezione: aprili solo se sei bloccato. Le
   soluzioni complete sono in [`soluzioni.js`](soluzioni.js), da guardare dopo aver finito o
   dopo 20 minuti bloccato.
6. Scrivi una riga nel [DIARIO.md](../../DIARIO.md).

> **Tre decisioni del codice, da editore.** Il codice di questa settimana rende esplicite
> tre scelte che la documentazione dell'edizione non scrive: il testo critico (`txt-c`) non
> ha posto nella cronologia delle fasi; una fase che un luogo non nomina eredita la lettura
> della fase precedente più vicina, ma il testo critico non eredita; i versi di fasi diverse
> si abbinano per numero (`@n`). Le lezioni spiegano da quali file vengono, e dove non
> bastano.
