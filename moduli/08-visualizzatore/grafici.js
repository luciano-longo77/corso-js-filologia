// grafici.js — disegnare con SVG: il lavoro della settimana 7, in un modulo solo.
//
// Che cosa c'è qui:
//   SVG_NS                         il namespace degli elementi SVG
//   crea(nome, attributi, testo)   un elemento SVG con i suoi attributi (createElementNS)
//   scalaLineare(dominio, intervallo)  una funzione che converte i valori in coordinate
//   graficoBarre(dati, opzioni)    barre orizzontali: dati = [{ etichetta, valore }]
//   mappaVersi(variazioni, opzioni) la mappa versi × fasi (da variazioni() di fasi.js)
//
// I colori non sono scritti qui: ogni forma ha una classe (barra, cella cambia...) e il
// colore lo decide il CSS della pagina. Ogni grafico ha <title> e aria-label, per chi
// usa un lettore di schermo.

export const SVG_NS = "http://www.w3.org/2000/svg";

/** Un elemento SVG: crea("rect", { x: 0, y: 0, width: 10, height: 5 }). */
export function crea(nome, attributi = {}, testo) {
  const el = document.createElementNS(SVG_NS, nome);
  for (const [chiave, valore] of Object.entries(attributi)) el.setAttribute(chiave, String(valore));
  if (testo !== undefined) el.textContent = testo;
  return el;
}

/** Scala lineare: scalaLineare([0, 10], [0, 300])(5) → 150. */
export function scalaLineare([d0, d1], [r0, r1]) {
  return valore => (d1 === d0 ? r0 : r0 + ((valore - d0) / (d1 - d0)) * (r1 - r0));
}

function svgAccessibile(larghezza, altezza, titolo, classe) {
  const svg = crea("svg", {
    viewBox: `0 0 ${larghezza} ${altezza}`, width: larghezza, height: altezza,
    role: "img", "aria-label": titolo, class: "grafico " + classe,
  });
  svg.append(crea("title", {}, titolo));
  return svg;
}

/**
 * Grafico a barre orizzontali.
 * dati: [{ etichetta: "pen1", valore: 7 }, ...]; opzioni: { titolo, larghezza }.
 * Ogni barra è un <rect class="barra">, con un <title> che dice etichetta e valore.
 */
export function graficoBarre(dati, { titolo = "Grafico a barre", larghezza = 520 } = {}) {
  const alt = 26, margineSu = 34, sinistra = 110, destra = 50;
  const altezza = margineSu + dati.length * alt + 10;
  const svg = svgAccessibile(larghezza, altezza, titolo, "barre");
  svg.append(crea("text", { x: 0, y: 18, class: "titolo-grafico" }, titolo));
  const massimo = Math.max(1, ...dati.map(d => d.valore));
  const x = scalaLineare([0, massimo], [0, larghezza - sinistra - destra]);
  dati.forEach((d, i) => {
    const y = margineSu + i * alt;
    const g = crea("g", { class: "voce" });
    g.append(
      crea("text", { x: sinistra - 8, y: y + 15, "text-anchor": "end", class: "etichetta" }, d.etichetta),
      crea("rect", { x: sinistra, y: y + 3, width: Math.max(1, x(d.valore)), height: alt - 8, class: "barra" }),
      crea("text", { x: sinistra + x(d.valore) + 6, y: y + 15, class: "valore" }, String(d.valore)),
    );
    g.querySelector("rect").append(crea("title", {}, `${d.etichetta}: ${d.valore}`));
    svg.append(g);
  });
  return svg;
}

const LEGENDA = [["base", "prima fase"], ["uguale", "come la fase precedente"],
  ["cambia", "cambia"], ["assente", "il verso non c'è"]];

/**
 * Mappa dei versi: una colonna per fase (in ordine genetico), una riga per verso.
 * Ogni cella è un <rect class="cella STATO"> (base, uguale, cambia, assente).
 */
export function mappaVersi({ fasi, righe }, { titolo = "Mappa dei versi" } = {}) {
  const cella = 40, alt = 14, sinistra = 46, margineSu = 52;
  const larghezza = Math.max(sinistra + fasi.length * cella + 10, 480);
  const altezza = margineSu + righe.length * alt + 34;
  const svg = svgAccessibile(larghezza, altezza, titolo, "mappa");
  svg.append(crea("text", { x: 0, y: 18, class: "titolo-grafico" }, titolo));
  fasi.forEach((f, j) => {
    svg.append(crea("text", { x: sinistra + j * cella + cella / 2, y: margineSu - 8,
      "text-anchor": "middle", class: "etichetta" }, f.sigla));
  });
  righe.forEach((riga, i) => {
    const y = margineSu + i * alt;
    svg.append(crea("text", { x: sinistra - 8, y: y + alt - 3, "text-anchor": "end", class: "etichetta piccola" },
      riga.n ?? "?"));
    riga.celle.forEach((c, j) => {
      const rect = crea("rect", { x: sinistra + j * cella + 1, y: y + 1, width: cella - 2, height: alt - 2,
        class: "cella " + c.stato });
      const sigla = fasi[j].sigla;
      rect.append(crea("title", {}, `v. ${riga.n} · ${sigla}: ${LEGENDA.find(l => l[0] === c.stato)[1]}`));
      svg.append(rect);
    });
  });
  const yl = margineSu + righe.length * alt + 18;
  let xl = 0;
  for (const [stato, testo] of LEGENDA) {
    svg.append(crea("rect", { x: xl, y: yl - 9, width: 10, height: 10, class: "cella " + stato }),
      crea("text", { x: xl + 14, y: yl, class: "etichetta piccola" }, testo));
    xl += 14 + testo.length * 5.5 + 16;     // larghezza stimata: 5,5 unità per lettera
  }
  return svg;
}
