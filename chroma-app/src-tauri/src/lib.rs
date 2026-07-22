use tauri::Emitter;

#[tauri::command]
fn open_projector_window(app: tauri::AppHandle) {
    let _ = app.emit("open-projector", ());
}

#[tauri::command]
fn close_projector_window(app: tauri::AppHandle) {
    let _ = app.emit("close-projector", ());
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            open_projector_window,
            close_projector_window,
        ])
        .setup(|app| {
            let handle = app.handle().clone();
            app.listen("open-projector", move |_| {
                use tauri::Manager;
                let _ = tauri::WebviewWindowBuilder::new(
                    &handle,
                    "projector",
                    tauri::WebviewUrl::App("projector.html".into()),
                )
                .title("CHROMA — Projector Output")
                .fullscreen(true)
                .build();
            });

            let handle2 = app.handle().clone();
            app.listen("close-projector", move |_| {
                use tauri::Manager;
                if let Some(window) = handle2.get_webview_window("projector") {
                    let _ = window.close();
                }
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running CHROMA");
}
