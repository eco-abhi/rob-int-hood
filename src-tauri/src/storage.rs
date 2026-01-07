use std::fs;
use std::path::PathBuf;

fn get_storage_path() -> Result<PathBuf, Box<dyn std::error::Error>> {
    let home = dirs::home_dir().ok_or("Failed to get home directory")?;
    let app_dir = home.join(".rob-interview-hood");
    
    if !app_dir.exists() {
        fs::create_dir_all(&app_dir)?;
    }
    
    Ok(app_dir.join("config.json"))
}

pub fn save_api_key(key: &str) -> Result<(), Box<dyn std::error::Error>> {
    let path = get_storage_path()?;
    let config = serde_json::json!({
        "gemini_api_key": key
    });
    fs::write(path, serde_json::to_string_pretty(&config)?)?;
    Ok(())
}

pub fn get_api_key() -> Result<String, Box<dyn std::error::Error>> {
    let path = get_storage_path()?;
    
    if !path.exists() {
        return Ok(String::new());
    }
    
    let content = fs::read_to_string(path)?;
    let config: serde_json::Value = serde_json::from_str(&content)?;
    
    Ok(config
        .get("gemini_api_key")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .to_string())
}

