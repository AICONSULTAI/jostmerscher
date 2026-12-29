# jostmerscher.de

Website von Jost Merscher: Gemälde, Objekte, Collagen und Romane.
Statische Seite (HTML, CSS, JavaScript), veröffentlicht über GitHub Pages unter www.jostmerscher.de.

- `index.html`: die Startseite (Variante V), erzeugt mit `node tools/varianten/bau.mjs`
- `original.html`: Ansichten A bis C
- `assets/works/`: Werkfotos je in drei Größen (`-800`, `-1200`, groß)
- `assets/books/`: Buchcover (© Ganymed Edition)
- `tools/werkbild.py`: bereitet ein Werkfoto in den drei Größen auf

Schriften: Source Serif 4 und Libre Franklin (SIL Open Font License), lokal eingebunden.

## Varianten M bis Q

Über „Archiv“ oben links lassen sich die Entwürfe vergleichen.

- **M** · `kunst.html?ansicht=m` zeigt die Werke in warmem Fensterlicht.
- **N** · `kunst.html?ansicht=n` zeigt die Werke über einem hellen Stoffsofa. In beiden Räumen wechselt das Werk beim Scrollen. Die Blattschatten berücksichtigen die Einstellung für reduzierte Bewegung.
- **O** · `galerie/` zeigt fünf Werkgruppen und ein filterbares Verzeichnis mit Einzelansichten. Die [Anleitung zum Katalog](galerie/katalog/README.md) beschreibt, wie weitere Werke und Gruppen hinzukommen.
- **P** · `galerie/farbflug.html` verbindet die Collagen mit der mehrfarbigen Schrift Farbflug Papier und der einfarbigen Farbflug. Die vier Farbfelder wechseln die Palette für Schrift und Illustration.
- **Q** · `galerie/cafeglas.html` zeigt die Serie „Blaues Café“ mit der Schrift Cafeglas. Der Tisch zwischen den Bildern öffnet „Blaues Café 2“.

In P und Q öffnet das Monogramm „JM“ den Ansichtswechsel. Die drei eigenen Schriften sind lokal als WOFF2 eingebunden.

## Varianten R bis U

- **R** · `blog.html` erzählt die Werke rückwärts nach ihrem Datum. Zwischen zwei Werken läuft der Kalender zurück, „Im Maßstab“ zeigt sie in wahren Größenverhältnissen.
- **S** · `zeitung.html` ist eine Zeitung mit 16 Seiten. Aus Rasterpunkten wird das Titelbild, danach wird umgeblättert (Scrollen, Pfeiltasten oder Knöpfe).
- **T** · `farbraum.html` führt durch die Farben: Man taucht in eine Farbe eines Werks ein und kommt beim nächsten heraus. Darunter steht das Register aller Farbpaletten.
- **U** · `stuecke.html` baut jedes Werk aus denselben 7.000 Schnipseln (am Handy 3.600). „Alle“ zeigt die Übersicht.

Die Seiten werden mit `node tools/varianten/bau.mjs` aus den Vorlagen in `tools/varianten/` erzeugt. Werkdaten kommen aus `galerie/katalog/werke.json`. Die fertigen HTML-Dateien gehören ins Repository, GitHub Pages braucht keinen Build. Alle vier funktionieren ohne JavaScript und mit reduzierter Bewegung.

Aufbereitete Bilder in `assets/platten/` nach neuen Werkfotos in dieser Reihenfolge erzeugen (Python mit Pillow, NumPy, SciPy): `platten.py`, `farben.py`, `details.py`, `atlas.py`, zuletzt `ebene.py`. `lettern.py` erzeugt die Umrisse der großen Titel in T und braucht zusätzlich fontTools und brotli.

Schriften in R bis U: Playfair, Familjen Grotesk, Besley, Sofia Sans Condensed, Sofia Sans Extra Condensed und Anybody (alle SIL Open Font License 1.1), lokal eingebunden.

## Variante V

**V** · `index.html` entwickelt Ansicht E weiter: Start mit Collagen, Gemälden und Objekten, darunter alle Werke nach Datum mit einer Nummer der Form `#2026-08-05`, zweispaltiges Verzeichnis, Journal und Newsletter. Ein Werk öffnet sich mit Gesamtansicht, Detail und zwei Räumen.

V ist die Startseite, W steht daneben. Alle anderen Ansichten liegen in der Auswahl oben links unter „Archiv“ (`assets/auswahl.css`).

Auch diese Seite erzeugt `node tools/varianten/bau.mjs`. Startgruppen, Objekte, zusätzliche Detailfotos und Journal stehen in `tools/varianten/wand.json`. Die Bilder in `assets/wand/` erzeugt `wandbilder.py`.

## Variante W

**W** · `orte.html` ist V mit anderen Raumansichten: Statt in Wohnräumen hängen die Werke in Gefängniszelle, Fußgängerunterführung, Klassenraum, Werkstatt, Werkhalle, Einzelbüro, Großraumbüro, Polizeikommissariat, Operationssaal, Baumarkt und Kapelle. W nutzt die Vorlage `wand.mjs` von V, eigene Raumdaten in `orte.json` und zusätzliche Regeln in `assets/varianten/orte.css`.

- **Maßstab:** In jedem Raum gibt es an der Wand einen Gegenstand mit bekannter Größe (Tür, Fliesen, Mauersteine, Matratze). Er steht in `orte.json` unter `mass`, daraus folgen die Pixel je Zentimeter. Ein Werk wird nie verkleinert: Passt es nicht auf die freie Wand, fehlt der Raum bei diesem Werk.
- **Nachrechnen:** `node tools/varianten/orte-pruefen.mjs` prüft jede Hängung in der fertigen Seite und nennt je Werk die fehlenden Räume.
- **Bilder:** Die leeren Räume sind KI-generiert. `py tools/varianten/orte.py <Ordner mit den PNG-Dateien>` erzeugt daraus `assets/orte/` samt Lichtkarten. Ohne Ordner entstehen nur die Werkbilder neu, das ist nach jedem neuen Werk nötig (Pillow, NumPy, SciPy).

## Werke 24 bis 43 (nur V und W)

Angaben und Alternativtexte stehen in `tools/varianten/wand.json` unter `neu`, das Archiv (A bis U) zeigt weiter die Werke 1 bis 23. Ohne `art` erscheint ein Werk nur unter „Alle“, sobald `art` und `technik` eingetragen sind, greifen die Filter.

- **Werk 36** ist dasselbe Blatt wie Werk 9 und trägt deshalb `doppelt`. Es erscheint nicht.
- **Fotos:** `py tools/varianten/neue-werke.py <Ordner>`, danach `py tools/varianten/orte.py` und `node tools/varianten/bau.mjs`.
- **Drehung:** `dreh` in Grad im Uhrzeigersinn, 45 nach rechts oder -45 nach links. Diese Werke hängen auf der Spitze. In den Räumen dreht das CSS die gerade Fassung (`-gerade.jpg`), Schatten und Wandlicht bleiben am Raum ausgerichtet.

Zum lokalen Vergleich im Projektverzeichnis `python3 -m http.server 8767 --bind 127.0.0.1` ausführen und [die Startseite](http://127.0.0.1:8767/) öffnen.
