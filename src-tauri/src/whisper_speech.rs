use whisper_rs::{WhisperContext, WhisperContextParameters, FullParams, SamplingStrategy};
use tauri::{AppHandle, Emitter};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

pub struct WhisperSpeech {
    app: AppHandle,
    is_recording: Arc<Mutex<bool>>,
}

impl WhisperSpeech {
    pub fn new(app: AppHandle) -> Result<Self, Box<dyn std::error::Error>> {
        println!("🎤 Initializing Whisper Speech Recognition...");
        
        // Check if model file exists
        let model_path = "src-tauri/models/ggml-tiny.bin";
        if !std::path::Path::new(model_path).exists() {
            return Err(format!(
                "Whisper model not found at: {}\n\n\
                Please download it:\n\
                mkdir -p src-tauri/models\n\
                cd src-tauri/models\n\
                curl -L https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.bin -o ggml-tiny.bin",
                model_path
            ).into());
        }
        
        Ok(Self {
            app,
            is_recording: Arc::new(Mutex::new(false)),
        })
    }
    
    pub fn start_recording(&mut self) -> Result<(), Box<dyn std::error::Error>> {
        // Check if already recording
        if *self.is_recording.lock().unwrap() {
            println!("⚠️ Whisper is already recording");
            return Ok(());
        }
        
        println!("🎤 Starting Whisper recording...");
        
        *self.is_recording.lock().unwrap() = true;
        
        let app = self.app.clone();
        let is_recording = self.is_recording.clone();
        
        // Start recording thread
        thread::spawn(move || {
            if let Err(e) = Self::recording_loop(app, is_recording) {
                eprintln!("❌ Recording error: {}", e);
            }
        });
        
        Ok(())
    }
    
    pub fn stop_recording(&mut self) {
        println!("🎤 Stopping Whisper recording...");
        *self.is_recording.lock().unwrap() = false;
    }
    
    fn recording_loop(app: AppHandle, is_recording: Arc<Mutex<bool>>) -> Result<(), Box<dyn std::error::Error>> {
        println!("🎤 Initializing Whisper model...");
        
        // Load the Whisper model
        let model_path = "src-tauri/models/ggml-tiny.bin";
        let _ctx = WhisperContext::new_with_params(
            model_path,
            WhisperContextParameters::default()
        )?;
        
        println!("✅ Whisper model loaded successfully");
        
        // Create params for transcription
        let mut params = FullParams::new(SamplingStrategy::Greedy { best_of: 1 });
        params.set_print_progress(false);
        params.set_print_realtime(false);
        params.set_print_timestamps(false);
        params.set_language(Some("en"));
        params.set_translate(false);
        
        // For now, emit a test message every 3 seconds while recording
        // TODO: Implement actual audio capture with rodio
        let mut count = 0;
        while *is_recording.lock().unwrap() {
            thread::sleep(Duration::from_secs(3));
            
            // Emit test transcript
            if *is_recording.lock().unwrap() {
                count += 1;
                let message = format!("🎤 Whisper heartbeat #{} - Listening for audio...", count);
                
                let result = app.emit("transcript", serde_json::json!({
                    "text": message.clone(),
                    "timestamp": chrono::Utc::now().timestamp_millis()
                }));
                
                match result {
                    Ok(_) => println!("✅ Emitted: {}", message),
                    Err(e) => println!("❌ Failed to emit: {:?}", e),
                }
            }
        }
        
        println!("🎤 Recording loop stopped");
        Ok(())
    }
}

impl Drop for WhisperSpeech {
    fn drop(&mut self) {
        self.stop_recording();
    }
}
