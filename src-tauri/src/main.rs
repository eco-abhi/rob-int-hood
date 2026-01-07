// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod screen_capture;
mod speech_recognition;
mod whisper_speech;
mod gemini;
mod storage;

use tauri::{Emitter, State};
use std::sync::Mutex;

pub struct AppState {
    pub screen_capture: Mutex<Option<screen_capture::ScreenCapture>>,
    pub speech_recognition: Mutex<Option<speech_recognition::SpeechRecognition>>,
    pub whisper_speech: Mutex<Option<whisper_speech::WhisperSpeech>>,
}

#[tauri::command]
async fn start_screen_capture(
    app: tauri::AppHandle,
    state: State<'_, AppState>,
) -> Result<String, String> {
    let mut capture = state.screen_capture.lock().unwrap();
    
    if capture.is_some() {
        return Err("Screen capture is already running".to_string());
    }

    match screen_capture::ScreenCapture::new(app.clone()) {
        Ok(sc) => {
            *capture = Some(sc);
            Ok("Screen capture started".to_string())
        }
        Err(e) => Err(format!("Failed to start screen capture: {}", e)),
    }
}

#[tauri::command]
async fn list_windows() -> Result<Vec<screen_capture::WindowInfo>, String> {
    screen_capture::ScreenCapture::list_windows().map_err(|e| e.to_string())
}

#[tauri::command]
async fn select_capture_window(
    state: State<'_, AppState>,
    window_id: String,
) -> Result<String, String> {
    let mut capture = state.screen_capture.lock().unwrap();
    
    if let Some(sc) = capture.as_mut() {
        sc.set_window(window_id);
        Ok("Window selected for capture".to_string())
    } else {
        Err("Screen capture is not initialized. Click 'Start Capture' first.".to_string())
    }
}

#[tauri::command]
async fn stop_screen_capture(state: State<'_, AppState>) -> Result<String, String> {
    let mut capture = state.screen_capture.lock().unwrap();
    
    if capture.is_none() {
        return Err("Screen capture is not running".to_string());
    }

    *capture = None;
    Ok("Screen capture stopped".to_string())
}

#[tauri::command]
async fn start_speech_recognition(
    app: tauri::AppHandle,
    state: State<'_, AppState>,
) -> Result<String, String> {
    let mut recognition = state.speech_recognition.lock().unwrap();
    
    if recognition.is_some() {
        return Err("Speech recognition is already running".to_string());
    }

    match speech_recognition::SpeechRecognition::new(app.clone()) {
        Ok(sr) => {
            sr.start().map_err(|e| e.to_string())?;
            *recognition = Some(sr);
            Ok("Speech recognition started".to_string())
        }
        Err(e) => Err(format!("Failed to start speech recognition: {}", e)),
    }
}

#[tauri::command]
async fn stop_speech_recognition(state: State<'_, AppState>) -> Result<String, String> {
    let mut recognition = state.speech_recognition.lock().unwrap();
    
    if let Some(sr) = recognition.as_ref() {
        sr.stop().map_err(|e| e.to_string())?;
        *recognition = None;
        Ok("Speech recognition stopped".to_string())
    } else {
        Err("Speech recognition is not running".to_string())
    }
}

#[tauri::command]
async fn analyze_with_gemini(
    app: tauri::AppHandle,
    transcript: String,
    api_key: String,
    context: Option<String>,
    state: State<'_, AppState>,
) -> Result<String, String> {
    // Emit processing state
    app.emit("processing", true).map_err(|e| e.to_string())?;

    // Get screenshot if capture is running
    let screenshot = {
        let capture = state.screen_capture.lock().unwrap();
        if let Some(sc) = capture.as_ref() {
            sc.capture_current_frame().ok()
        } else {
            None
        }
    };

    // Analyze with Gemini
    let result = gemini::analyze(app.clone(), &transcript, screenshot, &api_key, context.as_deref()).await;
    
    // Emit processing complete
    app.emit("processing", false).map_err(|e| e.to_string())?;

    result
}

#[tauri::command]
async fn save_api_key(key: String) -> Result<(), String> {
    storage::save_api_key(&key).map_err(|e| e.to_string())
}

#[tauri::command]
async fn get_api_key() -> Result<String, String> {
    storage::get_api_key().map_err(|e| e.to_string())
}

#[tauri::command]
async fn start_whisper_speech(
    app: tauri::AppHandle,
    state: State<'_, AppState>,
) -> Result<String, String> {
    let mut whisper = state.whisper_speech.lock().unwrap();
    
    if whisper.is_none() {
        *whisper = Some(whisper_speech::WhisperSpeech::new(app.clone())
            .map_err(|e| e.to_string())?);
    }
    
    whisper.as_mut().unwrap().start_recording()
        .map_err(|e| e.to_string())?;
    
    Ok("Whisper speech started".to_string())
}

#[tauri::command]
async fn stop_whisper_speech(state: State<'_, AppState>) -> Result<String, String> {
    let mut whisper = state.whisper_speech.lock().unwrap();
    
    if let Some(w) = whisper.as_mut() {
        w.stop_recording();
        Ok("Whisper speech stopped".to_string())
    } else {
        Err("Whisper speech is not running".to_string())
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .manage(AppState {
            screen_capture: Mutex::new(None),
            speech_recognition: Mutex::new(None),
            whisper_speech: Mutex::new(None),
        })
        .setup(|app| {
            // Setup invisible overlay window (won't appear in Zoom screen share)
            setup_invisible_overlay(app)?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            start_screen_capture,
            stop_screen_capture,
            list_windows,
            select_capture_window,
            start_speech_recognition,
            stop_speech_recognition,
            start_whisper_speech,
            stop_whisper_speech,
            analyze_with_gemini,
            save_api_key,
            get_api_key,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(target_os = "macos")]
fn setup_invisible_overlay(app: &mut tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    use cocoa::appkit::NSWindow;
    use cocoa::base::id;
    use objc::{msg_send, sel, sel_impl};
    use tauri::Manager;
    
    if let Some(window) = app.get_webview_window("main") {
        unsafe {
            let ns_window = window.ns_window().unwrap();
            let ns_win = ns_window as id;
            
            // NSWindowSharingNone = 0 (window won't appear in screen capture)
            let sharing_type: i64 = 0;
            let _: () = msg_send![ns_win, setSharingType: sharing_type];
            
            // Set window level to 20 (NSPopUpMenuWindowLevel - always on top)
            let window_level: i64 = 20;
            ns_win.setLevel_(window_level);
            
            println!("✅ Ghost window enabled - invisible to screen sharing!");
        }
    }
    
    Ok(())
}

#[cfg(not(target_os = "macos"))]
fn setup_invisible_overlay(_app: &mut tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    println!("⚠️ Ghost window only available on macOS");
    Ok(())
}

