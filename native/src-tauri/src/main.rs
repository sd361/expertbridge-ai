#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use tauri_plugin_opener::OpenerExt;
#[tauri::command]
fn open_online(app: tauri::AppHandle) -> Result<(), String> {
    app.opener()
        .open_url("https://expertbridge-sd361.onrender.com/", None::<&str>)
        .map_err(|e| e.to_string())
}
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![open_online])
        .run(tauri::generate_context!())
        .expect("ExpertBridge failed to start");
}
