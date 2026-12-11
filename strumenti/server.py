#!/usr/bin/env python3
"""Server locale per il corso JavaScript.

Il browser, per ragioni di sicurezza, non carica moduli JavaScript (import) né
file XML (fetch) da una pagina aperta con un doppio clic: serve un piccolo
server. Questo è il `python3 -m http.server` di sempre, con due accortezze:

- dice al browser di non tenere copie vecchie dei file (così, dopo aver
  modificato esercizi.js, basta ricaricare la pagina);
- dichiara che i file .js sono JavaScript (su Windows il server standard a
  volte sbaglia, e il browser rifiuta i moduli).

Uso, dalla cartella del corso (corso-js-filologia):
    python3 strumenti/server.py          # poi apri l'indirizzo che stampa
    python3 strumenti/server.py 8001     # su un'altra porta
Per fermarlo: Ctrl+C nel terminale.
"""
import functools
import http.server
import sys
import webbrowser
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent   # la cartella del corso


class Gestore(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript", ".mjs": "text/javascript",
        ".xml": "application/xml", ".json": "application/json",
        ".svg": "image/svg+xml", ".md": "text/plain; charset=utf-8",
    }

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, formato, *args):   # silenzioso, tranne gli errori
        if args and str(args[1]).startswith(("4", "5")):
            sys.stderr.write("non trovato: " + self.path + "\n")


def main():
    numeri = [a for a in sys.argv[1:] if a.isdigit()]
    porta = int(numeri[0]) if numeri else 8000
    gestore = functools.partial(Gestore, directory=str(RADICE))
    try:
        server = http.server.ThreadingHTTPServer(("127.0.0.1", porta), gestore)
    except OSError:
        sys.exit(f"La porta {porta} è occupata: forse il server è già acceso in un altro "
                 f"terminale. Oppure prova: python3 strumenti/server.py {porta + 1}")
    indirizzo = f"http://localhost:{porta}/verifica.html"
    print(f"Server acceso. Apri nel browser:\n\n    {indirizzo}\n\nPer spegnerlo: Ctrl+C")
    if "--non-aprire" not in sys.argv:
        webbrowser.open(indirizzo)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer spento.")


if __name__ == "__main__":
    main()
