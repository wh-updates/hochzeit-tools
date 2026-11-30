# Hochzeit-Tools

Kostenlose Hochzeitsplaner-Tools unter https://tools.bride-light.de (GitHub Pages, statisch, ohne Server).
Alle Eingaben bleiben im Browser der Nutzer (localStorage).

## Tools
- `budgetrechner/` – Hochzeitsbudget-Rechner
- `gaesteliste/` – Gästelisten-Planer mit CSV-Export
- `sitzplan/` – Sitzplan-Planer (Import aus Gästeliste)
- `getraenkerechner/` – Getränkemengen-Rechner
- `checkliste/` – Countdown & Checkliste
- `ratgeber/` – Heiraten auf Rügen, Strandhochzeit MV
- `download/hochzeitsplaner.pdf` – PDF-Planer (7 Seiten)
- `marketing/` – Pinterest-Pins + Link-Baustein (nicht indexiert)

## Logbuch
- 2026-11-08: Gerüst + 3 Tools, CNAME, Sitemap.
- 2026-11-08: Regionsfrage „Wo heiratet ihr?“ + MV-Banner (in assets/site.js, gilt automatisch für alle Seiten).
- 2026-11-08: Sitzplan, Getränkerechner, 2 Ratgeber (MV), PDF-Planer, Pins. Nav: Budget · Gästeliste · Sitzplan · Getränke · Checkliste · Ratgeber.
- 2026-11-08: Pinterest-RSS: `feed.xml` (Board Hochzeitsplanung Tipps) + `feed-ostsee.xml`, Warteschlange `marketing/pins.json` (live=true erscheint im Feed). Skripte `tools/make_pin.py`, `tools/build_feed.py` (`release` gibt den nächsten Pin frei). pinterest-bulk.csv entfernt.

- 2026-11-08: Pins im Bleistift-Stil (tools/pencil.py: je Thema ein Motiv, make_pin.py legt es mit Wackel-Filter auf die Hintergrundfarbe). Neue Seite = neues Motiv in pencil.py (Funktion + Eintrag in MOTIVE, Schlüssel = erstes Wort des Pin-Slugs).

- 2026-11-08: Marken-Look (Rosé & Champagner wie bride-light.de): Kopf mit Logo, Fuß mit Verweisen auf die Hauptseite, Über-uns-Box auf jeder Seite, Willkommens-Hero auf der Startseite, Bleistift-Icons auf den Kacheln. Kopf/Fuß/Über-uns kommen aus EINER Quelle: `python3 tools/layout.py` (setzt auch ?v= für CSS/JS). Logo und Foto werden direkt von bride-light.de geladen. Neue Seite: Kopf/Fuß-Platzhalter `<header class="site"></header>` und `<footer class="site"></footer>` setzen, `tools/layout.py` ausführen, Icon in tools/make_icons.py erzeugen.

- 2026-11-09: Eigenwerbung-Karten („Eigenwerbung“, `tools/layout.py` → `promo()`, Zuordnung im Dict `PROMO`): Budgetrechner + Ratgeber → kunden.bride-light.de (Fotoanfrage), Gästeliste/Sitzplan/Getränke/Checkliste → Etsy-Shop BrideLightShop; Fußbereich: Link „Website-Vorlagen für Fotograf:innen“. Nicht auf Start und Shop. Kein Skript, kein Tracking, UTM `utm_medium=promo`.
- 2026-11-09: Pins: 1 pro Feed und Tag (`release 1`). `release` wählt abwechslungsreich (nicht dieselbe Seite in den letzten 8 Pins eines Boards, nicht am selben Tag in zwei Boards); optionale Saisonfelder `from`/`until` in pins.json. Plan bis Silvester mit 24 neuen Seiten: `marketing/PINPLAN.md`.

- 2026-11-09: 27 neue Ratgeber (Quelle `tools/content/ratgeber_*.py`, Generator `python3 tools/build_pages.py`), 6 neue Tools (Ablaufplan, Hochzeitstorte-Rechner, Fotostunden-Rechner, Goldene Stunde, Tischkarten/Menükarten, Hochzeitstyp-Test; Quelle `tools/content/extra.py` + `tools/toolsrc/`, Generator `python3 tools/build_tools.py`), Ortsseiten `hochzeitsfotograf/` (Stralsund, Rügen, Usedom, Darß-Zingst, Greifswald, Rostock). Menü: Weitere-Tools-Dropdown (Quelle `MORE` in tools/layout.py). Checkliste: Kalender-Download (.ics); E-Mail-Block nur sichtbar, wenn `NEWSLETTER_ACTION` in tools/layout.py gesetzt ist (Formular-URL eines E-Mail-Anbieters nötig, Datenschutztext ergänzen). 194+ Pins in pins.json; Freigabe täglich per `build_feed.py release 1`.

- 2026-11-09: White-Label-Paket: `python3 whitelabel/build.py whitelabel/<kunde>.json` (Vorlage kunde.beispiel.json) erzeugt whitelabel/out/<slug>/ + .zip mit den 11 Tools ohne Bride-&-Light-Bezug (Logo, Name, Farbe, Kontakt, Impressum, Datenschutz des Kunden; ohne Ratgeber/MV-Banner/Eigenwerbung; Leck-Prüfung bricht bei Resten ab). Upload als statische Dateien auf Kunden-Subdomain.
- 2026-11-09: 8 weitere Tools (Hochzeitsdatum-Finder, Hochzeitstag-Rechner, Einladungs-Rechner, Brautstrauß-Konfigurator, Gastgeschenke-Rechner, Packliste, Foto-Wunschliste, Fotografen-Test; Quelle tools/content/extra2.py + tools/toolsrc/, Motive tools/pencil_neu2.py). SEO: Themen-Cluster (tools/content/clusters.py) erzeugen auf jeder Seite den Block "Mehr zum Thema" (interne Links, per tools/layout.py), Pillar-Seite ratgeber/heiraten-auf-ruegen ausgebaut (Zeitplan, Plan B, Themenüberblick, FAQ), Seite hochzeitsfotograf/ruegen erweitert, Titel/Beschreibungen vereinheitlicht (Titel unter 62, Beschreibung 110-158 Zeichen). White-Label-Paket um die 8 Tools erweitert (Bundesland-Vorgabe `bundesland`).
- 2026-11-11: GEO: Unternehmensprofil (Telefon, E-Mail, Sprachen, Zeiten, Bewertungen, Team, 14 Profile als sameAs) in `tools/seo_apply.py` ORG und llms.txt, abgeglichen mit bride-light.de (WedHero 10.9.213); `/marketing/` bleibt noindex.
- 2026-11-12: GEO-Baustein sichtbar (`tools/geo.py`, aufgerufen von `tools/seo_apply.py`): unter der Einleitung jeder Seite Herausgeber + „Stand“ (Datum = letzte Änderung laut Git, ungespeicherte Änderung = heute), bei 9 Rechnern Abschnitt „So rechnet das Tool“ (Formeln/Standardwerte aus dem Tool-Code; bei Änderung der Rechenlogik `METHODE` in geo.py nachziehen), bei Standesamt-/Trauungs-Ratgebern und Goldene Stunde „Quellen“ (gesetze-im-internet.de, NOAA) + `citation` im Schema. White-Label entfernt den Herausgeber-Satz (Marker `GEO`). Reihenfolge: `layout.py` → `seo_apply.py`. Asset-Version jetzt `VER=14` in layout.py.
- 2026-11-12: Autor = Person Sebastian Krüger (Schema `Person` `#sebastian-krueger`, worksFor Bride & Light; in `tools/seo_apply.py` PERSON/AUTHOR, sichtbar im Herausgeber-Satz). Quelle Feiertage MV (schulferien.org) beim Hochzeitsdatum-Finder.
- 2026-11-19: Winter-Ratgeber `ratgeber/winterhochzeit-gaeste-warm` (Gäste warm halten) mit 2 neuen Motiven `decken` und `handwaermer` (tools/pencil.py), 6 Pins (3 winter, 3 planung, from/until bis 28.02.2027). build_pages.py: optionales Feld `motif2` (Pins 4-6 mit zweitem Motiv).
- 2026-11-20: Winter-Ratgeber `ratgeber/winterhochzeit-brautstyling` (Make-up & Frisur im Winter) mit 2 neuen Motiven `brautmakeup` und `brautmakeupb` (tools/pencil.py), 6 Pins (3 winter, 3 planung, from/until bis 28.02.2027). Hinweis: `seo_apply.py` markiert beim Lauf alle Seiten als heute geändert (GEO-Vorlauf schreibt Platzhalter); reine Datumsänderungen an fremden Seiten wurden zurückgesetzt.
- 2026-11-23: Winter-Ratgeber `ratgeber/heiraten-valentinstag` (Heiraten am Valentinstag, 14.02.2027 = Sonntag, Standesamt früh anfragen) mit 2 neuen Motiven `valentin` und `valentinb` (tools/pencil.py), 6 Pins (3 winter, 3 planung, from/until bis 28.02.2027). Winter-Warteschlange vorher: 37 gültige Pins für 97 Tage.
- 2026-11-24: Winter-Ratgeber `ratgeber/winterhochzeit-gastgeschenke` (Gastgeschenke im Winter) mit 2 neuen Motiven `wintergeschenk` und `wintergeschenkb` (tools/pencil.py), 6 Pins (3 winter, 3 planung, from/until bis 28.02.2027). Winter-Warteschlange vorher: 39 gültige Pins für 96 Tage, jetzt 42.
- 2026-11-26: Winter-Ratgeber `ratgeber/winterhochzeit-kinder` (Kinder bei der Winterhochzeit) mit 2 neuen Motiven `kinderwinter` und `kinderwinterb` (tools/pencil.py), 6 Pins (3 winter, 3 planung, from/until bis 28.02.2027). Winter-Warteschlange vorher: 41 gültige Pins für 94 Tage, jetzt 44.
- 2026-11-27: Winter-Ratgeber `ratgeber/winterhochzeit-torte` (Hochzeitstorte im Winter: Geschmack, Deko, warmer Saal, Anschnitt) mit 2 neuen Motiven `wintertorte` und `wintertorteb` (tools/pencil.py), 6 Pins (3 winter, 3 planung, from/until bis 28.02.2027). Winter-Warteschlange vorher: 43 gültige Pins für 93 Tage, jetzt 46.

- 2026-11-30: Indexierungs-Maßnahmen (Search Console: 8 von 77 Seiten indexiert, 48 „Gefunden – nicht indexiert“, 21 „Gecrawlt – nicht indexiert“; Impressionen nur ca. 270 in 28 Tagen). 1) Zweite Reihe `TIER2` in `tools/content/clusters.py` (13 Winter-Nischenartikel, 12 Orts-/Location-Ratgeber): bleiben online und indexierbar, stehen aber nicht mehr in `sitemap.xml` (jetzt 54 statt 79 URLs) und werden in „Mehr zum Thema“ nach hinten sortiert, damit die Seiten der ersten Reihe mehr interne Links bekommen. 2) Ausgebaut: `freie-trauung-mv`, `hochzeitsgeschenke-wunschliste`, `hochzeit-2027-zeitplan` (je 3-4 Abschnitte und 2 FAQ mehr). 3) Empfehlung: Die geplante Aufgabe „Hochzeit-Tools: neues Tool bauen“ pausieren, bis die Indexierung der vorhandenen Seiten anzieht (Pin-Freigabe kann weiterlaufen). Neue Seiten erst wieder, wenn in der Search Console deutlich mehr Seiten indexiert sind.
