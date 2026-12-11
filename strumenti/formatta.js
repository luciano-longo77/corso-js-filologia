// formatta(valore): trasforma un valore qualsiasi in testo leggibile.
//
// La usano tre cose, perché mostrino tutte lo stesso risultato:
//   - i riquadri «Esegui» delle lezioni, per console.log;
//   - la pagina verifica.html, nei messaggi dei test falliti;
//   - lo strumento esegui-prove.mjs, che controlla gli esempi delle lezioni.
//
// Regole: una stringa da sola si stampa così com'è; dentro un array o un oggetto
// si stampa fra virgolette. Array e oggetti corti stanno su una riga, quelli lunghi
// vanno a capo. Gli elementi di una pagina o di un XML si stampano come markup.

export function formatta(valore, dentro = false) {
  if (typeof valore === "string") return dentro ? JSON.stringify(valore) : valore;
  if (valore === undefined) return "undefined";
  if (valore === null) return "null";
  if (typeof valore === "number" || typeof valore === "boolean" || typeof valore === "bigint") {
    return Object.is(valore, -0) ? "-0" : String(valore);
  }
  if (typeof valore === "function") return `[funzione ${valore.name || "anonima"}]`;
  if (typeof valore === "symbol") return valore.toString();
  if (valore instanceof Error) return `${valore.name}: ${valore.message}`;
  if (typeof Node !== "undefined" && valore instanceof Node) return formattaNodo(valore);
  if (typeof NodeList !== "undefined" && (valore instanceof NodeList || valore instanceof HTMLCollection)) {
    return `NodeList(${valore.length}) ${formatta(Array.from(valore), true)}`;
  }
  if (valore instanceof Date) return isNaN(valore) ? "Invalid Date" : valore.toISOString();
  if (valore instanceof RegExp) return String(valore);
  if (valore instanceof Map) {
    const voci = Array.from(valore, ([k, v]) => `${formatta(k, true)} => ${formatta(v, true)}`);
    return `Map(${valore.size}) ${avvolgi(voci, "{", "}")}`;
  }
  if (valore instanceof Set) {
    return `Set(${valore.size}) ${avvolgi(Array.from(valore, v => formatta(v, true)), "{", "}")}`;
  }
  if (Array.isArray(valore)) return avvolgi(valore.map(v => formatta(v, true)), "[", "]");
  if (valore instanceof Promise) return "Promise { … }";
  const voci = Object.keys(valore).map(k => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${formatta(valore[k], true)}`);
  return avvolgi(voci, "{", "}");
}

function avvolgi(voci, apri, chiudi) {
  if (voci.length === 0) return apri + chiudi;
  const riga = voci.join(", ");
  if (riga.length <= 72 && !riga.includes("\n")) {
    return apri === "{" ? `{ ${riga} }` : `[${riga}]`;
  }
  const rientrate = voci.map(v => "  " + v.replace(/\n/g, "\n  "));
  return `${apri}\n${rientrate.join(",\n")}\n${chiudi}`;
}

function formattaNodo(nodo) {
  if (nodo.nodeType === 3) return `#testo ${JSON.stringify(nodo.data)}`;
  if (nodo.nodeType === 8) return `<!--${nodo.data}-->`;
  if (nodo.nodeType === 9) return `#documento <${nodo.documentElement ? nodo.documentElement.nodeName : ""}>`;
  if (nodo.nodeType === 1) {
    if (typeof nodo.outerHTML === "string" && nodo.ownerDocument && nodo.ownerDocument.contentType === "text/html"
        && nodo.namespaceURI === "http://www.w3.org/1999/xhtml") return nodo.outerHTML;
    return new XMLSerializer().serializeToString(nodo)
      .replace(/ xmlns="http:\/\/www\.tei-c\.org\/ns\/1\.0"/g, "");
  }
  return String(nodo);
}
