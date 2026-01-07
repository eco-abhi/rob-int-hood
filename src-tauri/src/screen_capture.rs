use tauri::AppHandle;
use std::process::Command;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WindowInfo {
    pub id: String,
    pub title: String,
    pub owner: String,
}

pub struct ScreenCapture {
    app: AppHandle,
    is_capturing: bool,
    selected_window_id: Option<String>,
}

impl ScreenCapture {
    pub fn new(app: AppHandle) -> Result<Self, Box<dyn std::error::Error>> {
        println!("=== Screen Capture Initialized ===");
        Ok(Self { 
            app,
            is_capturing: false,
            selected_window_id: None,
        })
    }

    pub fn set_window(&mut self, window_id: String) {
        println!("📌 Selected window ID: {}", window_id);
        self.selected_window_id = Some(window_id);
    }

    pub fn capture_current_frame(&self) -> Result<Vec<u8>, Box<dyn std::error::Error>> {
        #[cfg(target_os = "macos")]
        {
            self.capture_macos()
        }

        #[cfg(not(target_os = "macos"))]
        {
            Err("Screen capture is only supported on macOS".into())
        }
    }

    #[cfg(target_os = "macos")]
    fn capture_macos(&self) -> Result<Vec<u8>, Box<dyn std::error::Error>> {
        println!("📸 Capturing screenshot...");
        
        // Use macOS screencapture command
        let temp_path = format!("/tmp/rob_screenshot_{}.png", std::process::id());
        
        let mut command = Command::new("screencapture");
        command.args(&[
            "-x",  // No sound
            "-t", "png",  // Format
        ]);

        // If a specific window is selected, capture only that window
        if let Some(window_id) = &self.selected_window_id {
            println!("📸 Capturing window ID: {}", window_id);
            command.args(&["-l", window_id]);
        } else {
            println!("📸 Capturing full screen (no window selected)");
            command.arg("-C");  // Capture cursor (only for full screen)
        }

        command.arg(&temp_path);
        
        let output = command.output()?;
        
        if !output.status.success() {
            return Err(format!("Failed to capture screen: {:?}", String::from_utf8_lossy(&output.stderr)).into());
        }
        
        // Read the captured image
        let image_data = std::fs::read(&temp_path)?;
        
        // Clean up temp file
        let _ = std::fs::remove_file(&temp_path);
        
        println!("✅ Screenshot captured: {} bytes", image_data.len());
        
        Ok(image_data)
    }

    #[cfg(target_os = "macos")]
    pub fn list_windows() -> Result<Vec<WindowInfo>, Box<dyn std::error::Error>> {
        println!("🔍 Listing all windows...");
        
        // Use AppleScript to get list of windows
        let script = r#"
set output to ""
tell application "System Events"
    repeat with proc in (every process whose background only is false)
        set procName to name of proc
        try
            repeat with win in (every window of proc)
                set winTitle to name of win
                set winID to id of win
                set output to output & winID & "|||" & winTitle & "|||" & procName & ":::"
            end repeat
        end try
    end repeat
end tell
return output
        "#;
        
        let output = Command::new("osascript")
            .arg("-e")
            .arg(script)
            .output()?;
        
        if !output.status.success() {
            let error = String::from_utf8_lossy(&output.stderr);
            println!("❌ AppleScript error: {}", error);
            return Err(format!("Failed to list windows: {}", error).into());
        }
        
        let output_str = String::from_utf8_lossy(&output.stdout);
        println!("AppleScript raw output: '{}'", output_str);
        
        // Parse the AppleScript output
        let mut windows = Vec::new();
        
        // Split by ::: delimiter
        for entry in output_str.trim().split(":::") {
            let entry = entry.trim();
            if entry.is_empty() {
                continue;
            }
            
            // Split by ||| delimiter
            let parts: Vec<&str> = entry.split("|||").collect();
            if parts.len() == 3 {
                let window_id = parts[0].trim();
                let title = parts[1].trim();
                let owner = parts[2].trim();
                
                // Skip our own overlay window
                if owner.contains("Rob-int-hood") || owner.contains("rob-int-hood") {
                    println!("  Skipping overlay: {} - {}", owner, title);
                    continue;
                }
                
                if !window_id.is_empty() {
                    println!("  Found window: {} - {} ({})", window_id, title, owner);
                    windows.push(WindowInfo {
                        id: window_id.to_string(),
                        title: title.to_string(),
                        owner: owner.to_string(),
                    });
                }
            }
        }
        
        println!("✅ Found {} windows total", windows.len());
        
        if windows.is_empty() {
            println!("⚠️ No windows found. This might be a permissions issue.");
            println!("   Try: System Settings → Privacy & Security → Accessibility");
            println!("   Enable: Rob-int-hood or Terminal (if running in dev mode)");
        }
        
        Ok(windows)
    }

    #[cfg(not(target_os = "macos"))]
    pub fn list_windows() -> Result<Vec<WindowInfo>, Box<dyn std::error::Error>> {
        Err("Window listing is only supported on macOS".into())
    }
}

impl Drop for ScreenCapture {
    fn drop(&mut self) {
        println!("Screen capture stopped");
    }
}
