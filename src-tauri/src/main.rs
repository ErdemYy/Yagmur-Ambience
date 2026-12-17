#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, State,
};
use tauri_plugin_window_state::AppHandleExt;

#[derive(Default)]
struct Preferences {
    close_to_tray: AtomicBool,
    muted: AtomicBool,
}

#[tauri::command]
fn desktop_preferences(
    app: AppHandle,
    state: State<Preferences>,
    close_to_tray: bool,
    muted: bool,
    english: bool,
) -> Result<(), String> {
    state.close_to_tray.store(close_to_tray, Ordering::Relaxed);
    state.muted.store(muted, Ordering::Relaxed);
    if let Some(tray) = app.tray_by_id("yagmur") {
        tray.set_menu(Some(tray_menu(&app, english)?))
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn tray_menu(app: &AppHandle, english: bool) -> Result<Menu<tauri::Wry>, String> {
    let open = MenuItem::with_id(
        app,
        "open",
        if english {
            "Show Yağmur"
        } else {
            "Yağmur’u göster"
        },
        true,
        None::<&str>,
    )
    .map_err(|e| e.to_string())?;
    let mute = MenuItem::with_id(
        app,
        "mute",
        if english {
            "Toggle sound"
        } else {
            "Sesi aç / kapat"
        },
        true,
        None::<&str>,
    )
    .map_err(|e| e.to_string())?;
    let exit = MenuItem::with_id(
        app,
        "exit",
        if english { "Quit" } else { "Çıkış" },
        true,
        None::<&str>,
    )
    .map_err(|e| e.to_string())?;
    Menu::with_items(app, &[&open, &mute, &exit]).map_err(|e| e.to_string())
}

fn show(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
        let _ = window.emit("desktop-visible", true);
    }
}

fn save_window(app: &AppHandle) {
    let _ = app.save_window_state(
        tauri_plugin_window_state::StateFlags::SIZE
            | tauri_plugin_window_state::StateFlags::POSITION
            | tauri_plugin_window_state::StateFlags::MAXIMIZED,
    );
}

#[tauri::command]
fn dismiss(app: AppHandle, state: State<Preferences>, force: bool) -> Result<(), String> {
    save_window(&app);
    if !force && state.close_to_tray.load(Ordering::Relaxed) {
        if let Some(window) = app.get_webview_window("main") {
            let _ = window.emit("desktop-visible", false);
            window.hide().map_err(|e| e.to_string())?;
        }
    } else {
        app.exit(0);
    }
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .manage(Preferences::default())
        .plugin(tauri_plugin_autostart::Builder::new().build())
        .plugin(
            tauri_plugin_window_state::Builder::default()
                .with_state_flags(
                    tauri_plugin_window_state::StateFlags::SIZE
                        | tauri_plugin_window_state::StateFlags::POSITION
                        | tauri_plugin_window_state::StateFlags::MAXIMIZED,
                )
                .build(),
        )
        .invoke_handler(tauri::generate_handler![desktop_preferences, dismiss])
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                let app = window.app_handle();
                save_window(app);
                if app
                    .state::<Preferences>()
                    .close_to_tray
                    .load(Ordering::Relaxed)
                {
                    api.prevent_close();
                    let _ = window.emit("desktop-visible", false);
                    let _ = window.hide();
                }
            }
        })
        .setup(|app| {
            let mut tray = TrayIconBuilder::with_id("yagmur")
                .tooltip("Yağmur")
                .menu(&tray_menu(app.handle(), false).map_err(std::io::Error::other)?)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => show(app),
                    "mute" => {
                        let muted = !app
                            .state::<Preferences>()
                            .muted
                            .fetch_xor(true, Ordering::Relaxed);
                        let _ = app.emit("desktop-muted", muted);
                    }
                    "exit" => {
                        save_window(app);
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if matches!(
                        event,
                        TrayIconEvent::Click {
                            button: MouseButton::Left,
                            button_state: MouseButtonState::Up,
                            ..
                        }
                    ) {
                        show(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Yağmur başlatılamadı");
}
