# jostmerscher.de

Website von Jost Merscher: Gemälde, Objekte, Collagen und Romane.
Statische Seite (HTML, CSS, JavaScript), veröffentlicht über GitHub Pages unter www.jostmerscher.de.

- `index.html`: die Seite
- `assets/works/`: Werkfotos je in drei Größen (`-800`, `-1200`, groß)
- `assets/books/`: Buchcover (© Ganymed Edition)
- `tools/werkbild.py`: bereitet ein Werkfoto in den drei Größen auf
- `STAND.md`: aktueller Arbeitsstand, offene Punkte und Abläufe (zuerst lesen)

Schriften: Source Serif 4 und Libre Franklin (SIL Open Font License), lokal eingebunden.

## Varianten M bis O

Die Startseite bleibt Ansicht A. Im Schalter oben sind drei weitere Entwürfe wählbar.

- **M** · `kunst.html?ansicht=m` zeigt die Werke in warmem Fensterlicht.
- **N** · `kunst.html?ansicht=n` zeigt die Werke über einem hellen Stoffsofa. In beiden Räumen wechselt das Werk beim Scrollen. Die Blattschatten berücksichtigen die Einstellung für reduzierte Bewegung.
- **O** · `galerie/` zeigt fünf Werkgruppen und ein filterbares Verzeichnis mit Einzelansichten. Die [Anleitung zum Katalog](galerie/katalog/README.md) beschreibt, wie weitere Werke und Gruppen hinzukommen.

Zum lokalen Vergleich im Projektverzeichnis `python3 -m http.server 8767 --bind 127.0.0.1` ausführen und [die Startseite](http://127.0.0.1:8767/) öffnen.
