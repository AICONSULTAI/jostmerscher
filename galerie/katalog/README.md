# Jost Merscher · Werkverzeichnis

Die neue Website besteht aus statischen HTML-Seiten. Änderungen an den Daten in `galerie/katalog/werke.json` vornehmen, dann im Projektverzeichnis ausführen.

```sh
node galerie/katalog/build.mjs
```

Der Befehl erzeugt die Startseiten O, P und Q, das Werkverzeichnis, die einzelnen Werkseiten sowie Impressum und Datenschutz. Er benötigt nur Node.js. Die Dateien lassen sich direkt im Browser öffnen. Die Varianten A bis N benötigen einen lokalen Webserver. M und N nutzen die aufgehellten Fotos in `galerie/works/` mit den Bildnummern aus der Hauptseite.

## Ein Werk ergänzen

1. Eine freie numerische `id` vergeben. Die Nummer bleibt Teil der URL, auch wenn sich der Titel ändert.
2. In `galerie/works` drei JPEG-Dateien mit gleicher Ausrichtung und gleichem Bildausschnitt ablegen, etwa `werk-24.jpg`, `werk-24-1200.jpg` und `werk-24-800.jpg`. Die Zahlen geben die lange Kante in Pixeln an.
3. In `art` einen Eintrag mit `id`, `title`, `type` und `alt` ergänzen. Optional sind `date` (Tag.Monat.Jahr), `material`, `width` und `height` in Zentimetern. Unbekannte Angaben weglassen.
4. Die Nummer in die Liste `ids` einer Werkgruppe eintragen. Die Reihenfolge der Gruppen und ihrer Nummern bestimmt den Rundgang. Jede Nummer genau einmal zuordnen.

`focus` legt für die Detailansicht die horizontale und vertikale Position in Prozent fest. `trim` beschneidet ausschließlich das Foto im Raum, in Anteilen von links, oben, rechts und unten. Für die Visualisierung ist ein 250 cm breites Sofa angenommen. Ohne Maße kann `estimate` eine ungefähre Breite in cm vorgeben. Sonst werden 90 cm angesetzt. Die Seite kennzeichnet Schätzungen.

## Werkgruppen

Ein Eintrag in `groups` enthält `slug` für den Link, `title` für den Namen, `ids` für die Werke und `selection` für das Werk auf der Startseite. Für eine neue Gruppe einen Eintrag ergänzen. Die Gruppen außer „Blaues Café“ sind redaktionelle Zuordnungen.

## Farbflug und Cafeglas

`schrift.mjs` erzeugt die Einstiege P und Q und bindet die beiden SVG-Illustrationen aus dem Schriftmuster ein. Q verwendet die Werke 17 bis 19, P verlinkt auf die Gruppe `buetten`. Die gemeinsame Navigation übernimmt die Gestaltung über `?ansicht=p` bzw. `?ansicht=q` auf die Unterseiten. Die Auswahl der Farbpalette in P steckt im Parameter `farbe`. Für die Standardpalette Karton entfällt dieser Parameter.

Die Webfonts liegen in `assets/fonts/`. In `assets/schrift.css` entsprechen die Farbwerte der Illustration den drei internen Paletten der Farbflug Papier.

## Vor Veröffentlichung

Die Anschrift in `artist.street` und `artist.postalCode` ergänzen, E-Mail und Hosting prüfen. Die Datenschutzhinweise gehen wie beim bisherigen Entwurf von GitHub Pages aus. Der Entwurf enthält `noindex`. Die lokale Sicherung `.lightcraft` mit Originalen und Bearbeitungsdaten gehört nicht zur öffentlichen Website.
