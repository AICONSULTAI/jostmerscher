# jostmerscher.de

Website von Jost Merscher: Gemälde, Objekte, Collagen und Romane.
Statische Seite (HTML, CSS, JavaScript), veröffentlicht über GitHub Pages unter www.jostmerscher.de.

- `index.html`: die Seite
- `assets/works/`: Werkfotos je in drei Größen (`-800`, `-1200`, groß)
- `assets/books/`: Buchcover (© Ganymed Edition)
- `tools/werkbild.py`: bereitet ein Werkfoto in den drei Größen auf
- `STAND.md`: aktueller Arbeitsstand, offene Punkte und Abläufe (zuerst lesen)

Schriften: Source Serif 4 und Libre Franklin (SIL Open Font License), lokal eingebunden.

## Varianten M bis Q

Die Startseite bleibt Ansicht A. Über den Schalter oben lassen sich die Entwürfe vergleichen.

- **M** · `kunst.html?ansicht=m` zeigt die Werke in warmem Fensterlicht.
- **N** · `kunst.html?ansicht=n` zeigt die Werke über einem hellen Stoffsofa. In beiden Räumen wechselt das Werk beim Scrollen. Die Blattschatten berücksichtigen die Einstellung für reduzierte Bewegung.
- **O** · `galerie/` zeigt fünf Werkgruppen und ein filterbares Verzeichnis mit Einzelansichten. Die [Anleitung zum Katalog](galerie/katalog/README.md) beschreibt, wie weitere Werke und Gruppen hinzukommen.
- **P** · `galerie/farbflug.html` verbindet die Collagen mit der mehrfarbigen Schrift Farbflug Papier und der einfarbigen Farbflug. Die vier Farbfelder wechseln die Palette für Schrift und Illustration.
- **Q** · `galerie/cafeglas.html` zeigt die Serie „Blaues Café“ mit der Schrift Cafeglas. Der Tisch zwischen den Bildern öffnet „Blaues Café 2“.

In P und Q öffnet das Monogramm „JM“ den Ansichtswechsel. Die drei eigenen Schriften sind lokal als WOFF2 eingebunden.

Zum lokalen Vergleich im Projektverzeichnis `python3 -m http.server 8767 --bind 127.0.0.1` ausführen und [die Startseite](http://127.0.0.1:8767/) öffnen.
