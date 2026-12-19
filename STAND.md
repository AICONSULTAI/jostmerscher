# jostmerscher.de: Arbeitsstand

Stand 19.12.2026. Diese Datei zuerst lesen, wenn in einem neuen Chat an der Seite weitergearbeitet wird, und nach jeder Sitzung aktualisieren.

Hinweis: Das Repository ist öffentlich, und GitHub Pages liefert jede Datei aus (`.nojekyll`). Diese Datei ist also auch unter www.jostmerscher.de/STAND.md abrufbar. Keine Zugangsdaten, Adressen oder privaten Angaben hier eintragen.

## Überblick

- Künstlerseite von Jost Merscher (Gemälde, Objekte, Collagen; drei Romane bei der Ganymed Edition). Ziel: Galerien erreichen. Ton sachlich und bescheiden, die Werke stehen im Vordergrund.
- Live: https://www.jostmerscher.de über GitHub Pages, Repository `AICONSULTAI/jostmerscher`, Branch `main`, Wurzelordner. Die Domain liegt bei united-domains (DNS: 4× A und 4× AAAA auf GitHub, `www` als CNAME auf `aiconsultai.github.io`). **MX- und SPF-Einträge nie anfassen.**
- Lokal: `C:\Users\nicol\CLAUDE\jostmerscher-website`. Vorschau-Server „jostmerscher“ (Port 8767) steht in `C:\Users\nicol\CLAUDE\.claude\launch.json`.
- Die Seite steht noch auf `noindex, nofollow` (`index.html`, Zeile 10). Das wird erst beim offiziellen Start entfernt, siehe offene Punkte.

## Entwürfe M bis O

Die Varianten A bis L behalten ihre Werkfotos. M und N nutzen die Beschriftungen aus `index.html` und die mit LightCraft bearbeiteten Fotos in `galerie/works/`. Die beiden Räume und die Blattschatten sind in `assets/zimmer.js`, `assets/zimmer.css` und `assets/laubblick.js` umgesetzt.

O liegt in `galerie/`. Für Änderungen die [Anleitung](galerie/katalog/README.md) beachten. Die HTML-Seiten sind bereits erzeugt. GitHub Pages braucht keinen Build. Bei Änderungen an Werkdaten, Impressum und Datenschutz auch die Galerie aktualisieren. Die vier Gruppierungen neben „Blaues Café“ sind redaktionell. Für die Werke 15 bis 23 sind die Größen in den Raumansichten geschätzt.

## Schriftvarianten P und Q

P (Farbflug) und Q (Cafeglas) verwenden dieselben Werkseiten wie O. Nach Änderungen an den Daten oder den Illustrationen im Katalog `node galerie/katalog/build.mjs` ausführen und die erzeugten HTML-Seiten mit einchecken.

## Aufbau der Seite

Statisch, ohne Build: `index.html`, `assets/site.css`, `assets/site.js`. Schriften lokal (Source Serif 4, Libre Franklin).

Abschnitte in `index.html`:
1. **Einstieg** (`#top`): Zeile „Gemälde, Objekte, Collagen“. Die drei Wörter sind Filter-Knöpfe (`data-wf`). Auf dem Handy (≤ 720 px) stehen sie untereinander (`.kw`), `fit()` in `site.js` skaliert die längste Zeile auf die volle Breite.
2. **Wand** (`#werke`): Auf dem Desktop scrollt man horizontal an den Werken entlang, auf dem Handy stehen sie untereinander. Jedes Werk ist ein `figure.hang` mit
   - `data-cat`: `gemaelde`, `objekt` oder `collage` (Filter),
   - `style="--ar:<Breite/Höhe>;--h:<Höhe in vh>;--gap:<Abstand davor in vw>"`. Üblich: Hochformat `--h:62`, Querformat `--h:44`, `--gap` abwechselnd 8 und 9,
   - Bild `assets/works/werk-NN-1200.jpg` mit `srcset` (800 und 1200), Link auf die große Datei `werk-NN.jpg`,
   - `figcaption.label`: `<b>Titel</b><span>Art</span><span>Technik · Maße</span>`.
   Nur das erste Werk hat `fetchpriority="high"`, alle anderen `loading="lazy"`.
3. **Verzeichnis** (`#verzeichnis`): wird von `site.js` aus den Werken an der Wand erzeugt. Die Nummer ist die Position an der Wand, nicht die Werknummer. Jede Zeile zeigt immer ein Vorschaubild (64 px, mobil 56 px).
4. **Romane** (`#romane`): drei Cover in `assets/books/`, Schema-Daten mit ISBN.
5. **Person** und **Kontakt**, dazu `impressum.html` und `datenschutz.html`.
6. **Werkansicht** (`dialog#viewer`): Ein Werk öffnet sich groß, Pfeiltasten blättern.

**Reihenfolge an der Wand:** zuerst alle Gemälde, dann Objekte, dann Collagen, innerhalb der Art nach Werknummer. Die Reihenfolge ist die Reihenfolge der `figure`-Elemente im HTML.

**Cache:** CSS und JS sind als `?v=NN` eingebunden, aktuell `v=64`. Nach jeder Änderung an `site.css` oder `site.js` an beiden Stellen hochzählen.

## Werke (23 an der Wand)

Die Werknummer entspricht der Dateinummer `werk-NN` und der Nummer in Josts Werkliste.

| Nr. | Titel | Art | Technik | Maße |
|---|---|---|---|---|
| 17 | Blaues Café 1 | Gemälde | Acryl auf Bütten | fehlt |
| 18 | Blaues Café 2 | Gemälde | Acryl auf Bütten | fehlt |
| 19 | Blaues Café 3 | Gemälde | Acryl auf Bütten | fehlt |
| 20 | Der Tod des blinden Minotaurus | Gemälde | Acryl auf Bütten | fehlt |
| 21 | Meeresrauschen | Gemälde | Acryl auf Bütten | fehlt |
| 22 | Wächter | Gemälde | Acryl auf Bütten | fehlt |
| 1 | ohne Titel („Werk 1“), 4.9.2026 | Collage (Triptychon) | Farbiger Karton | 228 x 438 cm |
| 2 | Werk 2, 11.6.2026 | Collage | Acryl und farbiger Karton auf Bütten | 54,5 x 39,7 cm |
| 3 | Werk 3, 13.6.2026 | Collage | Acryl und farbiger Karton auf Bütten | 54,5 x 39,7 cm |
| 4 | Werk 4, 15.6.2026 | Collage | Acryl und farbiger Karton auf Bütten | 54,5 x 39,7 cm |
| 5 | Werk 5, 17.6.2026 | Collage | Acryl und farbiger Karton auf Bütten | 54,5 x 39,7 cm |
| 6 | Werk 6, 8.3.2026 | Collage | Farbiger Karton | 91 x 89 cm |
| 7 | Werk 7, 27.3.2026 | Collage | Farbiges Papier auf Papier | 114 x 169 cm |
| 8 | Werk 8, 10.3.2026 | Collage | Farbiger Karton | 156 x 87,5 cm |
| 9 | Werk 9, 21.3.2026 | Collage | Acrylfarbe und farbiger Karton auf Papier | 150 x 90 cm |
| 10 | Aufbruch, 5.8.2026 | Collage | Acrylfarbe und farbiger Karton auf Papier | 222 x 114 cm |
| 11 | Der letzte Tag, 15.8.2026 | Collage | Acrylfarbe und farbiger Karton auf Papier | 222 x 114 cm |
| 12 | Werk 12, 2.5.2026 | Collage | Farbiger Karton auf Papier | 249 x 115 cm |
| 13 | Werk 13, 21.6.2026 | Collage | Farbiger Karton | 133 x 86 cm |
| 14 | Werk 14, 6.6.2026 | Collage | Farbiges Papier auf Papier | 283 x 149 cm |
| 15 | Werk 15 | Collage | Angaben folgen | fehlt |
| 16 | Werk 16 | Collage | Angaben folgen | fehlt |
| 23 | Werk 23 | Collage | Angaben folgen | fehlt |

Objekte gibt es noch keine; der Filter „Objekte“ ist trotzdem da.

Bildbearbeitung bisher: Werke 10, 11 und 12 im Uhrzeigersinn gedreht, Werk 14 gegen den Uhrzeigersinn (nach Josts Drehungen in seiner Liste). Werk 21 (Meeresrauschen) von Hand zugeschnitten.

## Quellen und Dateien außerhalb des Repos

- **Bildquellen:** Google Drive, `C:\Users\nicol\Meine Ablage\Zwei Murmeltiere\paps`. Neue Fotos von Jost landen dort. Werk 23 liegt dort als „Werk 23 (Antonia, IMG_7714).jpg“. **IMG_7691 nie verwenden** (privates Foto).
- **Josts Werkliste (Master):** `paps\Inventarliste\Werkliste_Jost.xlsx`. Jost pflegt sie selbst (Titel, Art, Technik, Maße, Beschreibung) und dreht dort Fotos. Die Drehungen stecken als `rot` im Drawing-XML; openpyxl verliert sie. **Diese Datei nie mit openpyxl überschreiben**, nur lesen. Werk 23 fehlt darin noch.
- **Ältere Excel für Jost:** OneDrive `…\0_Nico_Personal\WebisteJost\Werkliste_Jost.xlsx` (Stand 02.12., Werke 1–22). Überholt durch den Master oben.
- **Arbeitsdateien im Ordner, aber per `.gitignore` nicht im Repo:** `Werkinventar_2026-11-29.*`, `inventar/`, `PLAN_Hosting_und_Umsetzung.md` (Hosting-Entscheidung und DNS-Schritte), `versionen/`, `shots/`, `.cap/` (Originalbilder), Entwurfs-Zips.
- **Raumansichten** (Werk 2 in Wohnräumen, Unsplash-Fotos): `paps\Raumansichten`. Ein Experiment, nicht auf der Website. Wird vorerst nicht weiterverfolgt.

## Abläufe

**Neues Werk aufnehmen**
1. Foto aus `paps` aufbereiten: `py tools/werkbild.py "<pfad zum foto>" <nr> [--rot 270] [--crop l,o,r,u]`. Das erzeugt `werk-NN.jpg`, `-1200.jpg` und `-800.jpg` und gibt `--ar` aus.
2. In `index.html` ein `figure.hang` an der richtigen Stelle einfügen (nach Art, dann Werknummer), Muster wie die Nachbarn: `width`/`height` der 1200er Datei, `srcset` mit den echten Breiten, `loading="lazy"`, aussagekräftiger `alt`-Text (beschreibt, was zu sehen ist).
3. Im Browser prüfen (Vorschau Port 8767): Desktop-Wand, Filter, Verzeichnis, Werkansicht, mobil 375 px, keine kaputten Bilder.
4. Commit und Push (siehe unten). Danach live mit `curl -s https://www.jostmerscher.de/ | grep werk-NN` kontrollieren.

**Josts Werkliste einarbeiten:** Master-Excel nur lesen (pandas/openpyxl read-only), Titel, Art, Technik und Maße in die `figcaption` übernehmen, Drehungen aus dem Drawing-XML ablesen und mit `--rot` neu erzeugen. Schreibweise: Technik mit großem Anfangsbuchstaben, Maße als „B x H cm“ mit Komma.

**Push** (das aktive gh-Konto ist ein anderes, deshalb mit dem Token von AICONSULTAI):

```bash
GH_TOKEN=$(gh auth token -u AICONSULTAI) git -c credential.helper= \
  -c 'credential.helper=!f() { echo username=AICONSULTAI; echo "password=$GH_TOKEN"; }; f' \
  push -q origin HEAD
```

Nur pushen, wenn Nico es will. Experimente nicht auf die Website, sondern aufs Laufwerk.

## Entscheidungen von Jost (nicht ändern ohne Rückfrage)

- Kein großer Name als Kopf, keine Kurztexte zu den Werken, kein Flaubert-Satz, keine Agentur-Nennung.
- Werkarten heißen „Gemälde, Objekte, Collagen“ (nie „Bilder“), die Bücher heißen „Romane“.
- Werke 2–5 sind Collagen; Gemälde sind bisher nur 17–22.
- Der Entwurfshinweis unten rechts ist entfernt.

## Offene Punkte

1. Werke 15 und 16: Jost hat ihre Fotos in seiner Excel gelöscht. Klären, ob sie auf der Website bleiben (Frage an Nico gestellt, noch keine Antwort).
2. Werk 23 in Josts Werkliste ergänzen lassen.
3. Angaben fehlen: Maße und Datum für 15–23, Technik für 15, 16 und 23, Titel für 15, 16 und 23.
4. Verzeichnis: Die Nummer ist die Wandposition (z. B. „07 Werk 1“). Angebot an Nico, die Nummern wegzulassen, noch keine Antwort.
5. Postfach `kontakt@jostmerscher.de` bei united-domains anlegen oder als Weiterleitung.
6. Impressum-Anschrift (Jost möchte die Straße möglichst weglassen; ladungsfähige Anschrift ist Pflicht, sonst c/o-Service).
7. Porträt von Jost (eventuell zu Weihnachten).
8. Zum offiziellen Start: `noindex` in `index.html` entfernen, Sitemap-Zeile in `robots.txt` eintragen, Teilen-Bild aus einem echten Werk, Google Search Console einrichten.
9. Cover-Freigabe bei der Ganymed Edition und höher aufgelöste Cover erbitten.
10. Idee: Visitenkarten mit QR-Code auf die Seite.

## Verlauf

| Datum | Commit | Änderung |
|---|---|---|
| 25.11.2026 | | Entwurf V2 (Ausstellungs-Konzept), Livegang über GitHub Pages |
| 29.11.2026 | f626a51 | Josts Feedback umgesetzt (Werkarten, Romane, keine Kurztexte) |
| 29.11.2026 | a5cfd6b | Werke 1–16 mit Originalfotos und Angaben aus dem Werkinventar |
| 30.11.2026 | d46d95b | Entwurfshinweis entfernt |
| 02.12.2026 | 6826104 | Gemälde 17–22 |
| 03.12.2026 | 2a8cfa2 | Josts Werkliste eingearbeitet: Titel, Technik, Art, Drehungen |
| 05.12.2026 | cc3577b | Werk 23, Wand nach Art sortiert, Verzeichnis mit Vorschaubildern, Einstieg mobil größer |
| 15.12.2026 | | Diese Stand-Datei und `tools/werkbild.py` |
| 19.12.2026 | | M und N mit Fensterlicht sowie O mit Werkgruppen und 23 Einzelansichten ergänzt |
| 19.12.2026 | | P mit Farbflug Papier und Farbflug sowie Q mit Cafeglas ergänzt |
