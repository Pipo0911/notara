# Notara

_Früher „Kanban Notizen“._

Desktop-App für Windows, die Notizen auf Boards organisiert. Dazu gehören Spaces und Kategorien, Wiki-Links mit Rückverweisen, eine Tagesnotiz, Favoriten, ein Papierkorb und ein Versionsverlauf. Ausserdem: Prioritäten, Labels, Checklisten, Termine mit Erinnerung, Wiederholungen, Zeiterfassung, Vorlagen, Screenshots und Drucken/PDF.

Die App läuft komplett offline und speichert in eine JSON-Datei auf deinem PC. Updates installiert sie selbst.

## Funktionen

| Bereich | Was |
|---|---|
| Boards | Spaces mit eigenen Spalten, verschachtelte Kategorien, Ziehen & Ablegen, Filter, Sortierung |
| Notizen | Markdown, Checklisten, Farben, Prioritäten, Labels, Bilder per `Strg`+`V`, Vorlagen |
| Verknüpfen | `[[Titel]]` oder `[[Titel\|Text]]` mit Vorschlägen beim Tippen. Fehlende Notizen entstehen per Klick. Jede Notiz zeigt ihre Rückverweise. Beim Umbenennen werden die Links angepasst. |
| Tagesnotiz | Taste `D`. Eine Notiz pro Tag mit Vorlage, im Editor Vor- und Folgetag. Verlinken mit `[[2026-10-28]]`. |
| Notizbücher | Dokumentieren wie in OneNote: Notizbuch → Abschnitte → Seiten und Unterseiten. Seiten mit freiem Text, Tabellen, Code-Blöcken, Links, Bildern, Zeichnungen und Anhängen. |
| Favoriten | Stern im Editor. Favoriten stehen oben in der Seitenleiste und in der Suche. |
| Sicherheit | Papierkorb (30 Tage), Versionsverlauf (20 Stände pro Notiz), tägliche Backups, Rückgängig |
| Planung | Heute & Termine, Erinnerungen, Wiederholungen, Zeiterfassung mit CSV-Export |

## Ordnerstruktur

```
notara/
├─ src/                            Oberfläche (Desktop-App und Web-App)
│  ├─ manifest.webmanifest, sw.js  Web-App: Name, Icons, Offline-Betrieb
│  ├─ index.html                   Grundgerüst, lädt CSS und Module
│  ├─ css/app.css                  Gestaltung (hell/dunkel)
│  └─ js/                          Module, in dieser Reihenfolge geladen:
│     ├─ core.js                   Hilfsfunktionen, Konstanten, Symbole
│     ├─ model.js                  Datenmodell, Normalisierung, Übernahme alter Versionen
│     ├─ storage.js                Speichern in die Datei, Desktop-Verhalten, Updates
│     ├─ helpers.js                Toast, Dialoge, Export, Markdown
│     ├─ tasks.js                  Wiederholungen, Zeiterfassung, Erinnerungen
│     ├─ layout.js                 Seitenleiste, Kopfzeile, Filter, Kategorien
│     ├─ board.js / views.js       Karten, Board, Alle Notizen, Archiv, Heute
│     ├─ editor.js                 Notiz-Editor
│     ├─ spaces.js                 Spalten und Spaces
│     ├─ reports.js                Zeitbericht, Drucken, Markdown-Export
│     ├─ settings.js               Einstellungen, Import
│     ├─ palette.js                Suche und Befehle (Strg+K)
│     ├─ links.js                  Wiki-Links, Rückverweise, Tagesnotiz, Favoriten
│     ├─ trash.js                  Papierkorb, Versionsverlauf
│     └─ main.js                   Tastatur, Klicks, Start
├─ src-tauri/                      Desktop-Hülle (Rust)
│  ├─ src/lib.rs                   Datei lesen/schreiben, Tages-Backups, Exporte
│  ├─ tauri.conf.json              Name, Version, Fenster, Installer, Updater
│  ├─ capabilities/default.json    Rechte des Fensters
│  └─ icons/                       App-Icons
├─ .github/workflows/              Build und Release auf GitHub
├─ CHANGELOG.md
└─ package.json                    Tauri-CLI
```

Die Module sind klassische Skripte ohne Build-Schritt. Sie teilen sich den globalen Gültigkeitsbereich, deshalb ist die Reihenfolge in `index.html` wichtig.

## iPhone (Web-App)

Dieselbe Oberfläche läuft auch als Web-App auf GitHub Pages: **https://pipo0911.github.io/notara/**

1. Die Adresse auf dem iPhone in **Safari** öffnen.
2. Auf **Teilen** tippen, dann auf **Zum Home-Bildschirm**.
3. Die App startet jetzt im Vollbild und funktioniert auch offline.

Gut zu wissen:
- Die Notizen bleiben auf dem iPhone. Sie werden nicht automatisch mit dem PC abgeglichen.
- Zum Übertragen in eine Richtung dient **Einstellungen → Backup & Import**: auf dem einen Gerät „Backup speichern“, auf dem anderen „Backup wiederherstellen“.
- Jeder Push auf `main`, der etwas unter `src/` ändert, veröffentlicht die Web-App neu (`.github/workflows/pages.yml`). Die App meldet eine neue Version mit „Jetzt neu laden“.
- Einmalig muss im Repo unter **Settings → Pages** die Quelle **GitHub Actions** eingestellt sein.

## Synchronisation (PC ↔ iPhone)

Die Notizen gleichen sich über ein eigenes Supabase-Projekt (`kanban-notizen-sync`, Frankfurt) zwischen allen Geräten ab.

- **Einrichten:**
  1. Auf dem PC unter **Einstellungen → Synchronisation → Sync einrichten** ein Sync-Passwort wählen.
  2. Auf dem iPhone in der App **Mit QR-Code verbinden** tippen und den QR-Code vom PC scannen (am PC unter „QR-Code für weiteres Gerät“).
  3. Alternativ: **Mit Code und Passwort verbinden** mit dem Sync-Code `XXXX-XXXX-XXXX-XXXX-XXXX` und dem Passwort.
- **QR-Code:** Er enthält Sync-Code und Schlüssel im `#`-Teil eines Links. Dieser Teil wird nie an einen Server geschickt. Bibliotheken dafür: `src/vendor/qrcode.js` (qrcode-generator, MIT) und `src/vendor/jsqr.js` (jsQR, Apache-2.0).
- **Verschlüsselung:**
  - Der Schlüssel entsteht aus dem Passwort (PBKDF2, 310 000 Runden). Jedes Element wird mit AES-GCM verschlüsselt.
  - Auf dem Server liegen nur Ciphertext und der SHA-256-Hash des Codes.
  - Ohne Passwort lassen sich die Cloud-Daten nicht entschlüsseln.
- **Ablauf:**
  - Abgeglichen wird pro Element: Notiz, Space, Kategorien, Einstellungen, Papierkorb, Verlauf.
  - Änderungen gehen nach rund 1,5 Sekunden hoch. Alle 8 Sekunden fragt die App, ob es Neues gibt.
  - Bei gleichzeitigen Änderungen an derselben Notiz gewinnt die neuere. Die andere kommt in den Versionsverlauf.
- **Server:** Tabellen `kn_vault` und `kn_item` sind nicht direkt lesbar (RLS ohne Policies). Zugriff gibt es nur über die Funktionen `kn_create`, `kn_meta`, `kn_head`, `kn_pull`, `kn_push` und `kn_delete_vault`, die jeweils den Sync-Code prüfen.
- **Pausieren:** Supabase pausiert Gratis-Projekte nach längerer Inaktivität. Bei regelmässiger Nutzung passiert das nicht. Sonst lässt sich das Projekt im Supabase-Dashboard wieder starten.

## Erinnerungen und Push

- **Zeitpunkt:** pro Notiz im Feld `remind`.
  - Leer bedeutet „zum Termin“; das gilt nur, wenn der Termin eine Uhrzeit hat.
  - `rel:<Minuten>` erinnert so viele Minuten vor dem Termin. Ganztägige Termine gelten dafür ab 09:00.
  - `at:JJJJ-MM-TTTHH:MM` erinnert zu einer festen Zeit. `off` schaltet die Erinnerung ab.
- **PC:**
  - Die App prüft alle 20 Sekunden und zeigt eine Windows-Mitteilung über `tauri-plugin-notification`.
  - Das Schliessen-Kreuz versteckt das Fenster nur. Die App läuft im Infobereich weiter; abschalten unter Einstellungen → Erinnerungen.
  - Der Autostart über `tauri-plugin-autostart` startet die App mit `--minimized`.
- **iPhone (Web Push):**
  1. Das iPhone meldet sich über `kn_sub_upsert` beim Sync-Tresor an.
  2. Nach jedem Abgleich plant jedes Gerät die Erinnerungen der nächsten 30 Tage für alle angemeldeten iPhones ein (`kn_jobs_replace`).
  3. Den Inhalt verschlüsselt das Gerät dabei selbst für das jeweilige iPhone (RFC 8291, `aes128gcm`).
- **Versand:**
  - `pg_cron` ruft jede Minute die Edge Function `kn-push-send` auf.
  - Sie holt die fälligen Mitteilungen, signiert sie mit VAPID und leitet den Ciphertext an Apple weiter.
  - VAPID-Schlüssel und Cron-Schlüssel liegen in der geschützten Tabelle `kn_config`, lesbar nur für `service_role`.

## Neue Version veröffentlichen

1. Die Version in **allen drei** Dateien gleich erhöhen: `src-tauri/tauri.conf.json`, `package.json`, `src-tauri/Cargo.toml`.
2. Einen Eintrag in `CHANGELOG.md` schreiben.
3. Committen und auf `main` pushen:

```powershell
git commit -am "Version 1.5.0"
git push
```

GitHub Actions merkt die neue Version und erstellt das Release `v1.5.0` mit Installern und `latest.json`. Installierte Apps melden das Update dann selbst. Ein Push ohne Versionsänderung baut nur einen Test-Installer (unter **Actions → Artifacts**).

Für die Update-Signatur braucht das Repo die Secrets `TAURI_SIGNING_PRIVATE_KEY` und `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

## Wo liegen die Notizen?

- Standard: `Dokumente\Kanban Notizen\kanban-notizen.json` (der Ordnername stammt noch vom alten App-Namen)
- Tägliche Sicherungen: im Unterordner `Backups\` (die letzten 30 Tage)
- Ändern unter **Einstellungen → Speicherort**, z. B. in einen OneDrive-Ordner
- Deinstallieren löscht die Notizen **nicht**

## Lokal entwickeln

Die Oberfläche lässt sich zum schnellen Testen direkt im Browser öffnen (`src/index.html`). Sie speichert dann im Browser, wie die Web-App.

Für die echte App:

1. [Node.js LTS](https://nodejs.org) und [Rust](https://rustup.rs) installieren
2. „Visual Studio Build Tools“ mit **Desktopentwicklung mit C++** installieren
3. Im Projektordner:

```powershell
npm install
npm run dev      # App im Entwicklungsmodus starten
npm run build    # Installer bauen → src-tauri\target\release\bundle\
```

## Hinweis zur Signatur

Die Installer haben keine Code-Signatur. Beim ersten Start zeigt Windows SmartScreen deshalb „Der Computer wurde durch Windows geschützt“. Über **Weitere Informationen → Trotzdem ausführen** geht es weiter. Updates sind trotzdem mit einem eigenen Schlüssel signiert und werden vor der Installation geprüft.

## Lizenz

© 2026 Philipp Seewer. **Alle Rechte vorbehalten.**

Der Quellcode ist öffentlich einsehbar. Das ist aber keine Erlaubnis, ihn zu kopieren, zu verändern oder weiterzugeben. Erlaubt sind das Ansehen sowie das Installieren und Benutzen der offiziellen Installer und der Web-App für den persönlichen Gebrauch. Details stehen in [LICENSE](LICENSE). Bestandteile von Drittanbietern (`src/vendor/`, Tauri) stehen unter ihren eigenen Lizenzen.
