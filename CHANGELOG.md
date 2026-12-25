# Änderungen

## 2.10.0 · Whiteboard entfernt
- Die Whiteboard-Funktion ist entfernt: kein Whiteboard-Eintrag mehr unter den Kategorien, kein Menüpunkt, keine Whiteboard-Ansicht.
- Alte Whiteboard-Daten werden nicht mehr gespeichert und auch auf dem Sync-Server gelöscht. Die Datei und die Web-App werden dadurch etwas kleiner.
- Zeichnen mit dem Stift in Notizbuch-Seiten bleibt unverändert.

## 2.9.0 · Neue Listen-Ansicht
- **Liste statt Kanban als Standard:** Links stehen die Notizen, sortiert nach Termin (Angeheftet, Überfällig, Heute, Morgen, Nächste 7 Tage, Später, Ohne Termin). Rechts ist die gewählte Notiz direkt offen – kein Dialog mehr, der sich über alles legt.
- **Abhaken mit einem Klick:** Der Kreis vor jeder Notiz markiert sie als erledigt. Erledigte Notizen sind unten eingeklappt.
- Pfeiltasten ↑/↓ wechseln zwischen den Notizen, Taste N legt eine neue an. Die zuletzt geöffnete Notiz pro Space wird gemerkt.
- **iPhone:** volle Liste, ein Tipp öffnet die Notiz wie gewohnt.
- Das **Board** bleibt als Tab erhalten. Das Feld „Spalte“ heisst jetzt „Status“.

## 2.8.0 · Grunddesign „Notizbuch“
- **Seitenleiste als Buchdeckel:** tiefes Tintenblau mit heller Schrift und einer feinen Naht wie bei einer Buchbindung.
- **Papier und Tinte:** heller, papierweisser Hintergrund mit kühlen Linien, kräftigeres Tintenblau als Akzentfarbe.
- **Buchschrift für Titel:** Seitentitel, Notiztitel und Notizbuch-Seiten in einer klassischen Buchschrift (Palatino am PC, Iowan auf iPhone/iPad).
- **Sperrbildschirm** im Look eines geschlossenen Notizbuchs.
- Der Dunkelmodus ist passend abgestimmt.

## 2.7.0 · Neues Erscheinungsbild
- **Ruhiger und klarer:** feinere Konturen statt schwerer Rahmen, einheitliche Höhen für Felder und Buttons, sichtbarer Fokus-Ring bei Tastaturbedienung.
- **Board:** leichtere Spalten, Karten mit feiner Kontur, Anzahl als kleines Abzeichen. Im Dunkelmodus sind die Kartenfarben klarer.
- **Filterleiste:** kompakte, runde Auswahlfelder statt grosser Kästen.
- **Kalender:** ruhiges Raster mit Linien statt grauer Blöcke, Wochenenden dezent hinterlegt.
- **Seitenleiste:** Abschnittstitel in normaler Schrift, leisere „Erstellen“-Einträge.
- **Einstellungen** verwenden dieselben Tabs wie die Spaces. Der Speicherstatus erscheint als kleiner grüner Punkt.
- Feine Scrollleisten am PC. Wer im System „Bewegung reduzieren“ eingestellt hat, sieht keine Animationen.

## 2.6.0 · Sicherheit, Speicher und Synchronisation
- **Web-App (iPhone/iPad) speichert jetzt in IndexedDB:** Platz für Hunderte MB statt ca. 5 MB. Grosse Anhänge, PDFs und Bilder werden zuverlässig gespeichert. Bestehende Notizen werden beim ersten Start automatisch übernommen.
- **Synchronisation führt zusammen statt zu überschreiben:** Legen zwei Geräte gleichzeitig Seiten, Abschnitte oder Kategorien an, bleibt beides erhalten.
  - Bei gleichzeitigen Änderungen an einer Notizbuch-Seite landet die andere Fassung im Seitenverlauf, auf dem Whiteboard bleibt alles Gezeichnete erhalten.
  - Seiten, die keinem Abschnitt mehr zugeordnet sind, gehen nie verloren und lassen sich unter „Notizbücher“ wiederherstellen.
  - Der Server vergibt Änderungen jetzt streng nacheinander, damit kein Gerät eine Änderung verpasst.
- **Sicherheit:** Manipulierte Bilder in Backups können keinen Code mehr ausführen. Neue Sicherheitsrichtlinie (CSP) für Desktop- und Web-App.
  - Speichern auf dem PC nur noch an den Ort, den du im Speichern-Dialog wählst.
  - Anhänge öffnen nur noch für Dokumente, Bilder und Medien – Programme und Skripte werden nie gestartet.
- **App-Sperre:** Falsche PINs zählen jetzt auch ohne Enter als Fehlversuch. Nach 5 Fehlversuchen folgt eine Wartezeit.
- **Beenden über den Infobereich** speichert zuerst die letzte Änderung. Beim Schliessen des Fensters wird sofort gespeichert.
- **Schneller:** Anhänge werden beim Speichern und Abgleichen nicht mehr jedes Mal neu verarbeitet. Bei längerer Pause fragt die App seltener beim Server nach.
- Die Web-App lädt sich beim ersten Start nicht mehr unnötig neu, „Was ist neu“ zeigt immer die aktuelle Version und PDF-Ausdrucke funktionieren auch offline.

## 2.5.5 · PIN-Eingabe am PC
- **Desktop-App (Windows):** Die Sperre zeigt bei einer PIN kein Ziffernfeld mehr, sondern ein normales Eingabefeld für die Tastatur.
- **Web-App (iPhone/iPad):** Das eigene Ziffernfeld bleibt, damit die Gerätetastatur nicht aufgeht.

## 2.5.4 · Stifteingabe zuverlässiger und flüssiger
- **Keine abgebrochenen Striche mehr:** Wenn beim Schreiben der Handballen oder ein Finger aufliegt oder abhebt, läuft der Strich jetzt weiter. Vorher konnte das den Strich beenden oder ganz verwerfen.
- **Wenn Safari einen Strich abbricht** (z. B. weil die Seite scrollen wollte), bleibt das bisher Gezeichnete erhalten.
- **Flüssiger:** Alle Zwischenpunkte des Apple Pencil werden erfasst, bis zu 240 pro Sekunde. Gezeichnet wird synchron mit dem Bildschirm, auch lange Striche bleiben schnell.
- **Genauer:** Die Positionen werden auf Zehntelpixel erfasst statt auf ganze Pixel.
- **Handballen-Erkennung:** Grosse Auflageflächen werden beim Zeichnen ignoriert und verschieben die Seite nicht. Setzt der Stift auf, nachdem der Ballen das Whiteboard schon verschoben hat, wird die Verschiebung rückgängig gemacht.
- Beim Zeichnen erscheinen keine Textauswahl, Lupe oder Kontextmenü mehr.
- Während eines langen Strichs wird nicht synchronisiert. So kann der Abgleich den Strich nicht unterbrechen.

## 2.5.3
- iPhone/iPad: Liegt ein Update bereit, während Notara gesperrt ist, wird es sofort übernommen. Neue Versionen sind so schon auf der Sperrmaske aktiv, ohne zuerst entsperren und „Jetzt aktualisieren“ tippen zu müssen.

## 2.5.2
- **Eigenes Ziffernfeld für die PIN:** Die Sperrmaske zeigt grosse Tasten 0–9, ⌫ und OK wie auf dem iPhone-Sperrbildschirm. Die Tastatur des Geräts geht nicht mehr auf.
- Die eingegebenen Ziffern erscheinen als Punkte. Sobald die PIN stimmt, ist Notara entsperrt.
- Am PC funktionieren weiterhin die Zifferntasten, Rücktaste und Enter.
- Bei einem Passwort statt einer PIN bleibt die normale Tastatur, weil Buchstaben nötig sind.

## 2.5.1
- **App-Sperre ohne Enter:** Sobald die richtige PIN oder das richtige Passwort eingetippt ist, entsperrt Notara sofort. Enter ist nicht mehr nötig.
- Beim Tippen wird noch kein Fehlversuch gezählt. Das passiert erst, wenn du eine falsche Eingabe mit Enter bestätigst.

## 2.5.0 · Word-Funktionen im Textkasten
- **Automatisch formatieren beim Tippen, wie in Word:**
  - „- “ oder „* “ ergibt eine Aufzählung, „1. “ eine Nummerierung.
  - „[] “ ergibt ein Kästchen ☐, „# “, „## “ und „### “ ergeben Überschriften, „> “ ein Zitat.
  - „---“ + Enter ergibt eine Linie, „```“ + Enter einen Code-Block.
- **AutoKorrektur:** -> → ·  => ⇒ ·  ... … ·  -- – ·  (c) © ·  :) 🙂
- **Tab** rückt in Listen ein, Umschalt+Tab rückt aus. Ausserhalb von Listen setzt Tab einen Abstand.
- **Mini-Symbolleiste** über markiertem Text, wie in Word: Grösse −/+, F, K, U, Textfarbe, Markieren, Aufzählung, Link, Formatierung löschen.
- **Einfügen mit Formatierung** aus Word, Outlook oder dem Browser: Fett, Farben, Schrift, Tabellen und Überschriften bleiben erhalten. Strg+Umschalt+V fügt nur den Text ein.
- **Tastenkürzel wie in Word:**
  - Strg+Umschalt+F/K/U für fett, kursiv und unterstrichen (zusätzlich zu Strg+B/I/U).
  - Strg+E/L/R/J für die Ausrichtung.
  - Strg+Umschalt+L für eine Aufzählung.
  - Strg+> und Strg+< für eine grössere und kleinere Schrift.
  - Strg+Alt+1/2/3 für Überschriften.
  - Strg+Leertaste entfernt die Zeichenformatierung.
  - Strg+= für tiefgestellt, Strg+Umschalt+= für hochgestellt.

## 2.4.0 · Notizbücher wie OneNote
- **Menüband wie in OneNote** mit den Reitern Start, Einfügen, Zeichnen und Seite. Rückgängig und Wiederholen stehen immer oben rechts.
- **Start:**
  - Schriftart und Schriftgrösse (8–72 pt), fett, kursiv, unterstrichen, durchgestrichen, Text- und Markierfarbe.
  - Tief- und hochgestellt, Formatierung löschen.
  - Aufzählung, Nummerierung, Einzug, Ausrichtung.
  - Formatvorlagen: Normal, Überschrift 1–3, Zitat, Code.
- **Markierungen (Tags):** ☐ Aufgabe (Strg+1), ⭐ Wichtig, ❓ Frage, 💡 Idee, 📌 Merken, ⚠️ Kritisch, 📞 Anrufen, 📅 Termin, 📚 Lernen, ✅ Erledigt.
  - „Markierungen suchen“ listet alle markierten Zeilen eines Notizbuchs. Ein Klick springt zur Seite.
- **Einfügen:**
  - **PDF-Ausdruck:** Die Seiten eines PDFs kommen als Bilder auf die Seite. Unter „Zeichnen“ schreibst du direkt darauf. Das Original-PDF wird zusätzlich angehängt.
  - **Bildschirmausschnitt (PC):** Bereich auswählen, das Bild kommt automatisch auf die Seite.
  - **Audio:** Sprachnotizen aufnehmen (bis 20 Minuten) und direkt auf der Seite abspielen.
  - Datum und Uhrzeit einfügen.
- **Seite:**
  - Drucken oder als PDF speichern, für eine Seite oder den ganzen Abschnitt.
  - **Seitenversionen:** frühere Stände ansehen und wiederherstellen.
  - Eigene **Vorlagen** speichern.
- **Seitenvorlagen:** Mitschrift, Cornell-Notizen, Besprechung, Anleitung/Doku, Projekt, Lernzettel und eigene Vorlagen. Du findest sie mit ▾ neben „+ Seite hinzufügen“.
- **Abschnittsgruppen:** Abschnitte in auf- und zuklappbare Gruppen zusammenfassen („+ Gruppe“).
- **Ziehen und Ablegen:**
  - Seiten umsortieren, als Unterseite ablegen (auf die Mitte einer Seite ziehen) oder in einen anderen Abschnitt ziehen.
  - Abschnitte umsortieren, in Gruppen ziehen oder auf ein anderes Notizbuch in der Seitenleiste ziehen.

## 2.3.0 · Notizbücher zum Dokumentieren
- **Notizbücher wie in OneNote:** Neuer Bereich „Notizbücher“ in der Seitenleiste, unabhängig von den Boards.
  - **Aufbau:** Notizbuch → farbige Abschnitte links → Seiten und Unterseiten → die Seite selbst.
  - **Seiten:** frei platzierbarer Text, Bilder, Zeichnungen mit Stift oder Apple Pencil, Titel und Erstelldatum wie in OneNote.
  - **Abschnitte und Seiten** (⋯ oder Rechtsklick): umbenennen, einfärben, verschieben, einrücken und ausrücken, in andere Abschnitte oder Notizbücher verschieben, löschen (mit Rückgängig).
  - **Export:** Ein Notizbuch lässt sich als Markdown-Datei exportieren.
  - Die Suche (Strg+K) findet auch Seiten in Notizbüchern.
  - Auf dem iPhone geht es Schritt für Schritt: Abschnitte → Seiten → Seite.
- **Neu auf allen Seiten** (auch auf Seiten in Boards):
  - **Tabellen:** einfügen und bearbeiten: Zeile oder Spalte hinzufügen und löschen, Kopfzeile, Tab springt zur nächsten Zelle.
  - **Code-Blöcke** für Befehle und Code, in Monospace-Schrift, mit „Kopieren“-Knopf. Tab rückt ein, Strg+Enter verlässt den Block.
  - **Links:** Web-Adressen oder Verweise auf andere Notizbuch-Seiten (Strg+K im Text). „Öffnen“ oder Strg+Klick folgt dem Link.
  - **Anhänge:** PDF, Word, Excel usw. bis 5 MB anhängen, mit 📎 Datei oder per Hineinziehen. Auf dem PC öffnet ↗ die Datei direkt im passenden Programm, ↓ speichert sie.
- Notizbücher und Anhänge werden wie Notizen verschlüsselt synchronisiert.

## 2.2.0 · App-Sperre
- **Login mit PIN oder Passwort:** Unter Einstellungen → Allgemein → **App-Sperre** richtest du eine PIN (4 bis 12 Ziffern) oder ein Passwort ein. Danach fragt Notara bei jedem Öffnen danach, bevor deine Notizen sichtbar sind.
- **Automatisch sperren:** nach 1, 5, 15, 30 oder 60 Minuten ohne Eingabe, oder nur beim Öffnen der App. Das gilt auch, wenn die App im Hintergrund oder unten rechts im Infobereich war.
- **Sofort sperren:** mit „Sperren“ unten in der Seitenleiste oder „Jetzt sperren“ in den Einstellungen.
- Die Sperre gilt pro Gerät. PC, iPhone und iPad können eine eigene PIN haben.
- Nach 5 Fehlversuchen musst du kurz warten, bei jedem weiteren Fehlversuch länger.
- **PIN vergessen?** Dann lässt sich die Sperre nur aufheben, indem Notara auf diesem Gerät zurückgesetzt wird. Mit eingerichtetem Sync holst du die Notizen danach per QR-Code wieder zurück.
- Gespeichert wird nur ein verschlüsselter Prüfwert, nie die PIN selbst. Die Sperre schützt vor neugierigen Blicken. Die Notizdatei wird dadurch nicht verschlüsselt.

## 2.1.2
- Die Jira-Verknüpfung wurde entfernt, aus den Einstellungen und aus der App. Vorgangsschlüssel wie „SUP-123“ erscheinen wieder als normaler Text.

## 2.1.1
- Der Kalender auf „Heute & Termine“ steht jetzt ohne Rahmen über die ganze Breite und füllt die Seite. Die Tage sind deutlich grösser und zeigen mehr Termine.
- Die Termine des gewählten Tages und die Listen „Überfällig“, „Heute“ usw. stehen darunter.

## 2.1.0 · Kalender
- **Monatskalender auf „Heute & Termine“:** Am PC steht er rechts neben den Terminen, auf dem Handy und auf schmalen Fenstern oben.
  - Jeder Tag zeigt seine Termine mit Uhrzeit, in der Farbe der Notiz oder ihrer Priorität. Erledigte Termine sind durchgestrichen.
  - **Wiederholungen** wie „jede Woche“ erscheinen gestrichelt an den kommenden Tagen.
  - Ein **blauer Punkt** zeigt, dass an diesem Tag eine Tagesnotiz existiert.
  - Kalenderwochen links, Wochenende hervorgehoben, Überfälliges rot.
  - **Tag antippen:** Unten erscheinen alle Termine dieses Tages, dazu „+ Termin“ und „Tagesnotiz“.
  - **Doppelklick** auf einen Tag legt direkt einen Termin an.
  - **Termin verschieben:** Am PC ziehst du ihn auf einen anderen Tag, mit Rückgängig.
  - Mit ‹ › blätterst du durch die Monate, „Heute“ springt zurück.

## 2.0.2 · Tagesnotiz korrigiert
- **Direkt losschreiben:** Beim Öffnen der Tagesnotiz (Taste D) steht der Cursor jetzt gleich unter „Fokus heute“. Vorher lag der Fokus auf dem Knopf „Vortag“: Tippen ging ins Leere, und Enter sprang einen Tag zurück.
- Bei bestehenden Notizen ist kein Knopf mehr vorausgewählt, der versehentlich ausgelöst werden kann.
- **Neueste Tagesnotiz zuoberst:** Im Space „Tagesnotizen“ stehen die Tage jetzt nach Datum absteigend, heute oben. Vorher kam jeder neue Tag ganz nach unten.
- Der automatisch angelegte Space „Tagesnotizen“ erscheint sofort in der Seitenleiste. Vorher erst nach einem Neustart.
- Leere Aufzählungspunkte aus Vorlagen (ein einzelnes „-“) werden auf den Karten und in der Vorschau nicht mehr als Strich angezeigt.

## 2.0.1
- Zwischen den Punkten einer Checkliste steht jetzt ein feiner Trennstrich, auf der Karte und im Editor. So lassen sich die Punkte besser auseinanderhalten.

## 2.0.0 · Kanban Notizen heisst jetzt Notara
- **Neuer Name:** Die App heisst jetzt **Notara**, auf dem PC, auf dem iPhone und auf dem iPad.
- **PC:** Das Update kommt wie gewohnt. Danach heisst die App im Startmenü und auf dem Desktop „Notara“. Der alte Eintrag „Kanban Notizen“ wird automatisch entfernt. Deine Notizen, Einstellungen und der Autostart bleiben erhalten.
- **iPhone und iPad:** Die Web-App hat eine neue Adresse: **pipo0911.github.io/notara**.
  - Öffne sie in Safari und füge sie mit Teilen → Zum Home-Bildschirm neu hinzu.
  - Verbinde dort den Sync mit dem QR-Code vom PC. Danach sind alle Notizen und Whiteboards wieder da.
  - Schalte Push-Erinnerungen in der neuen App wieder ein und lösche danach die alte App.
  - Die alte App zeigt oben einen Hinweis mit Knopf zur neuen Adresse.
- Der QR-Code für weitere Geräte führt jetzt zur neuen Adresse.

## 1.10.1
- **Nur mit dem Stift zeichnen:** Sobald du auf dem iPad einmal mit dem Apple Pencil zeichnest, zeichnet bei Stift, Marker und Radierer nur noch der Stift. Finger und Handballen hinterlassen keine Striche mehr.
  - Auf dem Whiteboard verschiebst du mit einem Finger die Fläche, mit zwei Fingern zoomst du.
  - Auf Seiten scrollst du mit dem Finger.
  - Der Knopf „Nur Stift“ in der Werkzeugleiste schaltet das ein und aus, z. B. wenn du ohne Stift mit dem Finger zeichnen willst.
- Am PC mit Maus und auf dem iPhone ohne Stift ändert sich nichts.

## 1.10.0
- **Whiteboard pro Kategorie:** Jede Kategorie (Ordner) in der Seitenleiste hat jetzt ein eigenes Whiteboard. Es steht direkt unter dem Ordner, oder im Ordner-Menü ⋯ → „Whiteboard öffnen“.
  - **Zeichnen:** mit Stift, Finger, Maus oder Apple Pencil, dazu Textmarker und Radierer. Der Apple Pencil zeichnet auch im Auswahl-Modus.
  - **Haftnotizen:** in 7 Farben oder einer eigenen Farbe, beschriften mit Doppeltipp.
  - **Text:** in vier Grössen und jeder Farbe.
  - **Formen:** Rechteck, Kreis, Raute, Linie und Pfeil.
  - **Sticker:** 40 Emoji-Sticker.
  - **Bilder:** einfügen mit „Bild“, Strg+V oder Hineinziehen.
  - **Bearbeiten:** Alles lässt sich verschieben, in der Grösse ändern, einfärben, duplizieren, nach vorne oder hinten legen und löschen.
  - **Unendliche Fläche:** Mit zwei Fingern verschieben und zoomen, am PC mit Mausrad und Strg + Mausrad. „Alles“ zeigt den ganzen Inhalt.
  - Hintergrund mit Punkten, kariert, liniert oder leer. Rückgängig mit Strg+Z.
  - Whiteboards werden wie Notizen verschlüsselt zwischen PC, iPhone und iPad synchronisiert.
- Tastenkürzel im Whiteboard: V Auswählen, H Verschieben, P Stift, M Marker, E Radierer, T Text, S Haftnotiz, R Form, Leertaste gedrückt halten zum Verschieben.

## 1.9.0
- **Grosse Farbpalette überall, wo man Farben wählt:** bei Notizen, Spalten, Labels, Spaces und auf Seiten (Textfarbe, Markieren, Stift).
  - **Alle Farben:** 84 Farben, nämlich 12 Farbtöne in 6 Helligkeiten und 12 Grautöne.
  - **Eigene Farbe:** frei wählen mit dem Farbwähler oder einem Hex-Code wie #3A7BD5.
  - **Zuletzt verwendet:** Die letzten 12 Farben stehen oben zum schnellen Wiederverwenden.
  - Geöffnet wird die Palette mit dem bunten Punkt ◉ neben den bisherigen Farben.
- Karten mit eigener Farbe werden hell oder dunkel passend eingefärbt. Label-Schrift wird automatisch schwarz oder weiss, damit sie lesbar bleibt.
- Auf Seiten gibt es neben „Textfarbe“ und „Markieren“ einen kleinen Pfeil ▾ für die ganze Palette.
- Der Farbfilter auf dem Board kennt neu „Eigene Farben“.

## 1.8.1
- **Seite ↔ Notiz ohne Verlust:** Wechselst du von „Seite“ zu „Notiz“ und zurück, sind alle Kästen, Bilder und Zeichnungen wieder genau an ihrem Platz. Vorher landete alles in einem Kasten.
- Bevor eine Seite mit Inhalt in eine Notiz umgewandelt wird, fragt die App nach.
- „In Seite umwandeln“ und „In Notiz umwandeln“ gibt es jetzt auch unten im Editor.
- **Standard pro Space:** Unter Space-Einstellungen → „Neue Einträge in diesem Space“ wählst du Notiz oder Seite. Neue „Schule / Modul“-Spaces erstellen automatisch Seiten.
- Wie in OneNote entsteht mit einem einzigen Klick neben einen Kasten sofort ein neuer.

## 1.8.0
- **Notizbuch-Ansicht wie in OneNote:** neuer Reiter „Notizbuch“ in jedem Space.
  - **Abschnitte:** Oben stehen die Abschnitte. Das sind die Spalten deines Boards.
  - **Seitenliste:** Links stehen die Seiten, mit **Unterseiten** zum Auf- und Zuklappen.
  - **Bearbeiten:** Rechts bearbeitest du die gewählte Seite direkt, ohne Fenster.
  - **Seitenmenü (⋯):** Unterseite hinzufügen, nach oben oder unten, einrücken oder ausrücken, in einen anderen Abschnitt verschieben, löschen.
  - Board und Notizbuch zeigen dieselben Notizen. Was du hier verschiebst, siehst du dort auch.
  - Normale Notizen erscheinen ebenfalls und lassen sich mit einem Klick in eine freie Seite umwandeln.
  - Auf dem iPhone siehst du zuerst die Seitenliste und mit „‹ Seiten“ kommst du zurück.
- Enter im Seitentitel springt direkt in den ersten Textkasten.

## 1.7.0
- **Freie Seite wie in OneNote:** Beim Erstellen wählst du oben zwischen „📝 Notiz“ und „📄 Seite“.
  - **Text:** Irgendwo hinklicken oder tippen und losschreiben.
  - **Kästen:** frei verschieben (Griff oben ⋯) und in der Breite ändern.
  - **Formatieren:** fett, kursiv, unterstrichen, durchgestrichen, Überschrift, Aufzählung, Nummerierung, Aufgaben ☐ und gelb markieren.
  - **Bilder und Screenshots:** einfügen mit Strg+V, hineinziehen oder mit „Bild“; frei verschieben und in der Grösse ändern.
  - **Zeichnen:** Stift in 6 Farben und 3 Stärken, Textmarker, Radierer. Mit dem Apple Pencil wird auch im Text-Modus gezeichnet.
  - **Papier:** Blanko, liniert, kariert oder Punkte.
  - Rückgängig und Wiederholen (Strg+Z / Strg+Y).
  - Auf dem iPhone geht alles auch mit dem Finger.
- Auf dem Board zeigt die Karte ein verkleinertes Abbild der Seite.
- Termin, Erinnerung, Labels und Checkliste findest du bei Seiten unter „Details“.
- Suche, [[Links]] und Rückverweise funktionieren auch mit dem Text auf Seiten.

## 1.6.1
- **Neuer Space-Typ „Schule / Modul“** mit den Spalten Mitschriften, Aufträge, Zu lernen, Repetieren und Erledigt, am besten einer pro Modul.
- **Space-Typ „Lernen“ überarbeitet:** Neu, Zu lernen, Am Lernen, Repetieren, Sitzt.
- **5 Schul-Vorlagen:**
  - Lektion / Mitschrift
  - Auftrag / Hausaufgabe (mit Checkliste, Erinnerung 1 Tag vorher)
  - Prüfung (mit Lernplan und Checkliste, Erinnerung 1 Tag vorher)
  - Lernkarte (Frage und Antwort)
  - Zusammenfassung
- Jede Vorlage bringt ein farbiges Label mit.
- Die Schul-Vorlagen werden beim Anlegen eines Schul- oder Lern-Space automatisch ergänzt, sonst unter Einstellungen → Vorlagen → „Schul-Vorlagen hinzufügen“.

## 1.6.0
- **Erinnerungen:** Im Editor wählst du bei „Erinnerung“, wann du erinnert werden willst: zum Termin, 5 Min. bis 1 Tag vorher, zu einer eigenen Zeit oder gar nicht.
- **PC:**
  - Erinnerungen kommen als Windows-Mitteilung.
  - Beim Schliessen läuft die App im Infobereich weiter (Symbol unten rechts), damit Erinnerungen auch bei geschlossenem Fenster kommen.
  - Optional startet sie mit Windows.
- **iPhone:**
  - Erinnerungen kommen als Push-Mitteilung, auch wenn die App geschlossen ist.
  - Einschalten unter Einstellungen → Erinnerungen. Das braucht die Synchronisation.
  - Titel und Text werden auf dem Gerät verschlüsselt. Der Server sieht sie nie.
- In der App erscheint eine Erinnerungskarte mit „Öffnen“, „+10 Min.“, „+1 Std.“, „Morgen“ und „Erledigt“.
- „Heute & Termine“ und die Einstellungen zeigen die nächsten Erinnerungen.

## 1.5.1 · Korrektur iPhone-App
- QR-Code-Verbindung: Nach dem Scan bleibt das Fenster offen. Darin erscheinen die Auswahl „Zusammenführen / Ersetzen“, der Fortschritt und am Ende „✓ Verbunden“ oder eine verständliche Fehlermeldung. Vorher schloss sich die Kamera, und es passierte nichts.
- Beim Zusammenführen werden die Beispiel-Notizen des neuen Geräts weggelassen, damit sie nicht doppelt erscheinen.

## 1.5.1
- **iPhone per QR-Code verbinden:** Der PC zeigt unter Einstellungen → Synchronisation → „QR-Code für weiteres Gerät“ einen QR-Code. Auf dem iPhone in der App „Mit QR-Code verbinden“ tippen und scannen. Kein Code-Abtippen, kein Passwort nötig.
- Der QR-Code verschwindet aus Sicherheitsgründen nach 2 Minuten.
- Wird der QR-Code versehentlich mit der Kamera-App gescannt, erklärt die Seite in Safari, wie es richtig geht.

## 1.5.0
- **Synchronisation zwischen PC und iPhone:**
  - Neue und geänderte Notizen erscheinen nach wenigen Sekunden auf dem anderen Gerät, solange die App dort offen ist.
  - Die Notizen werden auf dem Gerät mit deinem Sync-Passwort verschlüsselt. In der Cloud liegt nur unlesbarer Datensalat.
  - Einrichten unter Einstellungen → Synchronisation: auf dem ersten Gerät „Sync einrichten“, auf dem iPhone „Mit bestehendem Sync verbinden“ mit Sync-Code und Passwort.
  - Ändern beide Geräte dieselbe Notiz, gewinnt die neuere Fassung. Die andere landet im Versionsverlauf.
  - Ohne Internet wird später automatisch abgeglichen.
- Der Sync-Status steht in der Seitenleiste. Antippen gleicht sofort ab.

## iPhone-App: Updates und Feinschliff
- **Updates:** Die App sucht beim Öffnen und stündlich nach neuen Versionen und lädt sie im Hintergrund. Mit „Jetzt aktualisieren“ wird die neue Version übernommen.
- Unter Einstellungen findest du die Version, „Nach Updates suchen“ und „Was ist neu“.
- Eine Leiste mit den Spalten über dem Board zeigt die Anzahl Notizen und springt auf Antippen zur Spalte.
- Über der Tastatur gibt es eine Format-Leiste mit Fett, Kursiv, Überschrift, Liste, Aufgabe, [[Link]] und Code.
- Bei offener Tastatur passt sich der Editor an. Fusszeile und untere Leiste machen Platz.
- Vom linken Rand wischen öffnet das Menü, nach links wischen schliesst es.
- Das App-Icon zeigt als Zahl, wie viele Notizen heute fällig oder überfällig sind (ab iOS 16.4, wenn Mitteilungen erlaubt sind).
- Erinnerungen kommen als iPhone-Mitteilung, solange die App offen ist.
- Grössere Touch-Flächen, keine Textauswahl beim langen Drücken auf Karten.
- In Safari erscheint ein Hinweis, wie du die App auf den Home-Bildschirm legst.

## Web-App fürs iPhone
- Die App läuft als Web-App auf GitHub Pages und lässt sich über Safari auf den Home-Bildschirm legen. Sie läuft auch offline.
- Für das Handy angepasst:
  - untere Leiste mit Board, Heute, Neu, Tag und Suchen;
  - einklappbare Filter;
  - Editor im Vollbild;
  - Rücksicht auf Notch und Home-Balken;
  - kein Zoomen beim Tippen.
- Exporte öffnen auf dem iPhone das Teilen-Menü, z. B. zum Ablegen in „Dateien“.

## 1.4.0

**Neu**
- **Wiki-Links:** Mit `[[Titel]]` oder `[[Titel|Text]]` verlinkst du andere Notizen.
  - Nach `[[` schlägt der Editor passende Notizen vor.
  - Ein Klick auf einen Link öffnet die Notiz. Gibt es sie noch nicht, wird sie erstellt.
  - Mit „‹ Zurück“ kommst du zur vorherigen Notiz.
- **Rückverweise:** Jede Notiz zeigt, welche anderen Notizen auf sie verlinken.
- **Links beim Umbenennen:** Benennst du eine Notiz um, werden die Links in anderen Notizen angepasst.
- **Tagesnotiz:** Mit der Taste `D` oder über die Seitenleiste öffnest du die Notiz des Tages.
  - Space und Vorlage legst du unter Einstellungen fest.
  - Im Editor blätterst du zum Vor- oder Folgetag.
  - Unveränderte Tagesnotizen werden nicht gespeichert.
- **Favoriten:** Mit dem Stern im Editor markierst du eine Notiz. Favoriten erscheinen oben in der Seitenleiste und in der Suche.
- **Papierkorb:**
  - Gelöschte Notizen lassen sich 30 Tage lang wiederherstellen.
  - Das gilt auch für Notizen aus gelöschten Spaces und aus dem geleerten Archiv.
- **Versionsverlauf:** Pro Notiz werden bis zu 20 frühere Stände gespeichert, mit Vorschau und Wiederherstellen.

**Geändert**
- Die App ist jetzt eine reine Desktop-App. Die HTML-/Browser-Variante (Inno Setup) wurde entfernt.
- Exporte (Backup, CSV, Markdown, JSON) öffnen den Windows-Dialog „Speichern unter“.
- Der Code ist in einzelne Module aufgeteilt (`src/css`, `src/js`).
- Das Dateiformat hat jetzt Version 5. Ältere Dateien werden automatisch übernommen.

## 1.3.0
- Die App fühlt sich am Desktop an wie ein natürliches Programm: Das Fenster wackelt nicht mehr beim Scrollen, es gibt kein Browser-Menü und kein Zoomen.
- Fenstergrösse und -position bleiben erhalten. Die App startet nur einmal.

## 1.2.0
- Meldung, sobald eine neue Version verfügbar ist, und Knopf „Jetzt aktualisieren“.

## 1.1.0
- Automatische Updates über GitHub Releases.
