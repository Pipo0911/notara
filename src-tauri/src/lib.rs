// © 2026 Philipp Seewer · Alle Rechte vorbehalten · siehe LICENSE
//! Notara (früher Kanban Notizen) – Desktop-Hülle.
//!
//! Die eigentliche App ist `src/index.html`. Rust kümmert sich nur um das
//! Speichern: Die Notizen liegen als JSON-Datei auf der Festplatte
//! (Standard: Dokumente\Kanban Notizen\kanban-notizen.json), und einmal pro
//! Tag wird automatisch eine Sicherung im Unterordner `Backups` angelegt.

use std::{
    fs,
    path::{Path, PathBuf},
    time::UNIX_EPOCH,
};

use serde::{Deserialize, Serialize};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, WindowEvent,
};

/// Wie viele Tages-Sicherungen behalten werden.
const KEEP_BACKUPS: usize = 30;

#[derive(Serialize, Deserialize, Default)]
struct Config {
    /// Vom Benutzer gewählter Speicherort. `None` = Standardpfad.
    data_path: Option<String>,
    /// Fenster schliessen = im Infobereich weiterlaufen (für Erinnerungen). `None` = ja.
    #[serde(default)]
    close_to_tray: Option<bool>,
}

#[derive(Serialize, Deserialize)]
struct Prefs {
    close_to_tray: bool,
}

#[derive(Serialize)]
struct DataInfo {
    path: String,
    exists: bool,
    /// Letzte Änderung der Datei in Millisekunden (0 = unbekannt).
    mtime: u64,
    is_default: bool,
}

fn err<E: std::fmt::Display>(e: E) -> String {
    e.to_string()
}

fn config_file(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_config_dir().map_err(err)?;
    fs::create_dir_all(&dir).map_err(err)?;
    Ok(dir.join("config.json"))
}

fn read_config(app: &AppHandle) -> Config {
    config_file(app)
        .ok()
        .and_then(|p| fs::read_to_string(p).ok())
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

fn write_config(app: &AppHandle, cfg: &Config) -> Result<(), String> {
    let json = serde_json::to_string_pretty(cfg).map_err(err)?;
    fs::write(config_file(app)?, json).map_err(err)
}

fn default_path(app: &AppHandle) -> Result<PathBuf, String> {
    let base = app
        .path()
        .document_dir()
        .or_else(|_| app.path().app_data_dir())
        .map_err(err)?;
    // Ordnername bleibt vom alten App-Namen, damit bestehende Notizen gefunden werden
    Ok(base.join("Kanban Notizen").join("kanban-notizen.json"))
}

fn data_path(app: &AppHandle) -> Result<(PathBuf, bool), String> {
    match read_config(app).data_path {
        Some(p) if !p.trim().is_empty() => Ok((PathBuf::from(p), false)),
        _ => Ok((default_path(app)?, true)),
    }
}

fn mtime(p: &Path) -> u64 {
    fs::metadata(p)
        .and_then(|m| m.modified())
        .ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

fn info(app: &AppHandle) -> Result<DataInfo, String> {
    let (p, is_default) = data_path(app)?;
    Ok(DataInfo {
        exists: p.exists(),
        mtime: mtime(&p),
        path: p.to_string_lossy().into_owned(),
        is_default,
    })
}

/// Legt höchstens eine Sicherung pro Tag an und löscht alte Sicherungen.
fn daily_backup(p: &Path, day: &str) {
    let valid = day.len() == 10 && day.chars().all(|c| c.is_ascii_digit() || c == '-');
    if !valid || !p.exists() {
        return;
    }
    let Some(dir) = p.parent() else { return };
    let stem = p
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("kanban-notizen")
        .to_string();
    let bdir = dir.join("Backups");
    if fs::create_dir_all(&bdir).is_err() {
        return;
    }
    let target = bdir.join(format!("{stem}-{day}.json"));
    if target.exists() || fs::copy(p, &target).is_err() {
        return;
    }
    if let Ok(entries) = fs::read_dir(&bdir) {
        let mut files: Vec<PathBuf> = entries
            .filter_map(|e| e.ok().map(|e| e.path()))
            .filter(|f| {
                f.file_name()
                    .and_then(|n| n.to_str())
                    .map(|n| n.starts_with(&format!("{stem}-")) && n.ends_with(".json"))
                    .unwrap_or(false)
            })
            .collect();
        files.sort();
        while files.len() > KEEP_BACKUPS {
            let _ = fs::remove_file(files.remove(0));
        }
    }
}

#[tauri::command]
fn data_info(app: AppHandle) -> Result<DataInfo, String> {
    info(&app)
}

#[tauri::command]
fn load_data(app: AppHandle) -> Result<Option<String>, String> {
    let (p, _) = data_path(&app)?;
    if !p.exists() {
        return Ok(None);
    }
    fs::read_to_string(&p).map(Some).map_err(err)
}

/// Speichert sicher: erst in eine temporäre Datei, dann umbenennen.
#[tauri::command]
fn save_data(app: AppHandle, json: String, day: Option<String>) -> Result<u64, String> {
    let (p, _) = data_path(&app)?;
    if let Some(dir) = p.parent() {
        fs::create_dir_all(dir).map_err(err)?;
    }
    if let Some(day) = day {
        daily_backup(&p, &day);
    }
    let tmp = p.with_extension("json.tmp");
    fs::write(&tmp, json.as_bytes()).map_err(err)?;
    fs::rename(&tmp, &p).map_err(err)?;
    Ok(mtime(&p))
}

/// Setzt einen neuen Speicherort (`None` = zurück zum Standard).
#[tauri::command]
fn set_data_path(app: AppHandle, path: Option<String>) -> Result<DataInfo, String> {
    let path = path.filter(|p| !p.trim().is_empty());
    if let Some(p) = &path {
        if ext_of(p) != "json" {
            return Err("Der Speicherort muss eine .json-Datei sein".into());
        }
    }
    let mut cfg = read_config(&app);
    cfg.data_path = path;
    write_config(&app, &cfg)?;
    info(&app)
}

/// Endungen, die aus der App heraus geöffnet werden dürfen (alles andere nur speichern).
const OPEN_OK: &[&str] = &[
    "pdf", "txt", "md", "csv", "rtf", "png", "jpg", "jpeg", "gif", "webp", "bmp", "heic", "tif", "tiff",
    "mp3", "m4a", "wav", "ogg", "webm", "mp4", "mov", "doc", "docx", "xls", "xlsx", "ppt", "pptx",
    "odt", "ods", "odp", "vsdx", "zip", "eml", "msg",
];

/// Dateiname bereinigen: verbotene Zeichen ersetzen, Punkte und Leerzeichen am Ende entfernen
/// (Windows schneidet sie sonst ab, aus „x.exe.“ würde „x.exe“).
fn safe_name(name: &str) -> String {
    let s: String = name
        .chars()
        .map(|c| if "<>:\"/\\|?*".contains(c) || c.is_control() { '_' } else { c })
        .collect();
    let s = s.trim_end_matches(|c: char| c == '.' || c == ' ' || c.is_whitespace()).trim_start().to_string();
    if s.is_empty() { "Datei".into() } else { s.chars().take(150).collect() }
}

fn ext_of(name: &str) -> String {
    Path::new(name).extension().and_then(|e| e.to_str()).unwrap_or("").to_lowercase()
}

/// Speichern-Dialog (von Rust geöffnet). Geschrieben wird nur an den Ort, den der Benutzer dort wählt –
/// so kann auch manipulierter Inhalt nie an beliebige Orte (z. B. den Autostart-Ordner) schreiben.
fn ask_save_path(app: &AppHandle, name: &str, ext: &str) -> Option<PathBuf> {
    use tauri_plugin_dialog::DialogExt;
    let mut d = app.dialog().file().set_file_name(safe_name(name));
    if !ext.is_empty() {
        let label = format!("{}-Datei", ext.to_uppercase());
        d = d.add_filter(label, &[ext]);
    }
    d.blocking_save_file().and_then(|p| p.into_path().ok())
}

/// Export (Backup, CSV, Markdown): fragt nach dem Ort und schreibt die Datei. Gibt den Pfad zurück (`None` = abgebrochen).
#[tauri::command]
async fn save_text_dialog(app: AppHandle, name: String, contents: String) -> Result<Option<String>, String> {
    let ext = ext_of(&name);
    let Some(p) = ask_save_path(&app, &name, &ext) else { return Ok(None) };
    fs::write(&p, contents.as_bytes()).map_err(err)?;
    Ok(Some(p.to_string_lossy().into_owned()))
}

/// Text aus einem Header lesen. Header dürfen nur ASCII enthalten, darum kommt der Text hex-kodiert.
fn hex_header(req: &tauri::ipc::Request<'_>, key: &str) -> Result<String, String> {
    let h = req
        .headers()
        .get(key)
        .and_then(|v| v.to_str().ok())
        .ok_or_else(|| format!("{key} fehlt"))?;
    if h.len() % 2 != 0 || h.len() > 4000 {
        return Err(format!("{key} ungültig"));
    }
    let bytes = (0..h.len())
        .step_by(2)
        .map(|i| u8::from_str_radix(&h[i..i + 2], 16))
        .collect::<Result<Vec<u8>, _>>()
        .map_err(err)?;
    String::from_utf8(bytes).map_err(err)
}

fn raw_body(req: &tauri::ipc::Request<'_>) -> Result<Vec<u8>, String> {
    match req.body() {
        tauri::ipc::InvokeBody::Raw(b) => Ok(b.clone()),
        _ => Err("Keine Daten erhalten".into()),
    }
}

/// Anhang speichern: fragt nach dem Ort und schreibt die Binärdaten.
#[tauri::command]
async fn save_bin_dialog(app: AppHandle, request: tauri::ipc::Request<'_>) -> Result<Option<String>, String> {
    let name = hex_header(&request, "x-name")?;
    let body = raw_body(&request)?;
    let ext = ext_of(&safe_name(&name));
    let Some(p) = ask_save_path(&app, &name, &ext) else { return Ok(None) };
    fs::write(&p, body).map_err(err)?;
    Ok(Some(p.to_string_lossy().into_owned()))
}

/// Öffnet einen Anhang: in den Temp-Ordner schreiben und mit dem Standardprogramm öffnen.
/// Nur bekannte Dokument-, Bild- und Medientypen – Programme, Skripte, Verknüpfungen usw. nie.
#[tauri::command]
fn open_file(app: AppHandle, request: tauri::ipc::Request<'_>) -> Result<(), String> {
    use tauri_plugin_opener::OpenerExt;
    let safe = safe_name(&hex_header(&request, "x-name")?);
    if !OPEN_OK.contains(&ext_of(&safe).as_str()) {
        return Err("Dieser Dateityp wird aus Sicherheitsgründen nicht geöffnet – bitte speichern".into());
    }
    let dir = std::env::temp_dir().join("Notara");
    fs::create_dir_all(&dir).map_err(err)?;
    let p = dir.join(&safe);
    fs::write(&p, raw_body(&request)?).map_err(err)?;
    app.opener().open_path(p.to_string_lossy(), None::<&str>).map_err(err)
}

/// Startet das Windows-Ausschnitt-Werkzeug; das Bild landet in der Zwischenablage.
#[tauri::command]
fn screen_clip(app: AppHandle) -> Result<(), String> {
    use tauri_plugin_opener::OpenerExt;
    app.opener().open_url("ms-screenclip:", None::<&str>).map_err(err)
}

/// Öffnet einen Link aus einer Seite im Standardbrowser (nur Web- und Mail-Adressen).
#[tauri::command]
fn open_url(app: AppHandle, url: String) -> Result<(), String> {
    use tauri_plugin_opener::OpenerExt;
    let l = url.trim().to_lowercase();
    if url.len() > 4000 || url.chars().any(|c| c.is_control()) || !(l.starts_with("https://") || l.starts_with("http://") || l.starts_with("mailto:")) {
        return Err("Nur Web-Adressen".into());
    }
    app.opener().open_url(url.trim(), None::<&str>).map_err(err)
}

/// Beenden über den Infobereich: Die App speichert zuerst, dann wird beendet.
#[tauri::command]
fn exit_app(app: AppHandle) {
    app.exit(0);
}

/// Öffnet den Ordner mit der Datendatei im Explorer.
#[tauri::command]
fn reveal_data(app: AppHandle) -> Result<(), String> {
    let (p, _) = data_path(&app)?;
    let dir = p.parent().map(Path::to_path_buf).unwrap_or_default();
    fs::create_dir_all(&dir).map_err(err)?;
    use tauri_plugin_opener::OpenerExt;
    app.opener().open_path(dir.to_string_lossy(), None::<&str>).map_err(err)
}

/// Einstellungen der Desktop-Hülle lesen
#[tauri::command]
fn get_prefs(app: AppHandle) -> Prefs {
    Prefs { close_to_tray: read_config(&app).close_to_tray.unwrap_or(true) }
}

/// Einstellungen der Desktop-Hülle speichern
#[tauri::command]
fn set_prefs(app: AppHandle, prefs: Prefs) -> Result<Prefs, String> {
    let mut cfg = read_config(&app);
    cfg.close_to_tray = Some(prefs.close_to_tray);
    write_config(&app, &cfg)?;
    Ok(get_prefs(app))
}

fn show_main(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Nur eine Instanz: ein zweiter Start holt das bestehende Fenster nach vorne
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.show();
                let _ = w.set_focus();
            }
        }))
        // Merkt sich Grösse, Position und Maximiert-Zustand des Fensters
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        // Windows-Mitteilungen für Erinnerungen
        .plugin(tauri_plugin_notification::init())
        // Mit Windows starten (dann im Infobereich, ohne Fenster)
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--minimized"]),
        ))
        .setup(|app| {
            let show = MenuItem::with_id(app, "show", "Notara öffnen", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Beenden", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &quit])?;
            let mut tray = TrayIconBuilder::with_id("main")
                .tooltip("Notara")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => show_main(app),
                    "quit" => {
                        // Erst speichern lassen (die App ruft danach exit_app), spätestens nach 4 s trotzdem beenden
                        use tauri::Emitter;
                        if app.emit("kn-quit", ()).is_err() {
                            app.exit(0);
                        }
                        let h = app.clone();
                        std::thread::spawn(move || {
                            std::thread::sleep(std::time::Duration::from_secs(4));
                            h.exit(0);
                        });
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        show_main(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;
            // Autostart: unsichtbar im Infobereich starten
            if std::env::args().any(|a| a == "--minimized") {
                if let Some(w) = app.get_webview_window("main") {
                    let _ = w.hide();
                }
            }
            Ok(())
        })
        // Schliessen-Knopf: im Infobereich weiterlaufen, damit Erinnerungen kommen
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                if window.label() == "main" && read_config(window.app_handle()).close_to_tray.unwrap_or(true) {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            data_info,
            load_data,
            save_data,
            set_data_path,
            reveal_data,
            save_bin_dialog,
            save_text_dialog,
            open_file,
            open_url,
            screen_clip,
            exit_app,
            get_prefs,
            set_prefs
        ])
        .run(tauri::generate_context!())
        .expect("Notara konnte nicht gestartet werden");
}
