use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter};
use base64::{Engine as _, engine::general_purpose};

// Detect trigger words and provide specialized instructions
fn detect_trigger_words(transcript: &str) -> String {
    let mut hints = Vec::new();
    
    // Market Sizing
    if transcript.contains("market size") || transcript.contains("market sizing") || transcript.contains("tam") {
        hints.push("\nTRIGGER: Market Sizing detected. Provide the top-down OR bottom-up formula immediately. Use: Market Size = (# of customers) × (avg spend per customer) or TAM = (Population) × (% addressable) × (Price)");
    }
    
    // Profitability
    if transcript.contains("profit") || transcript.contains("margin") || transcript.contains("revenue") || transcript.contains("cost") {
        hints.push("\nTRIGGER: Profitability analysis detected. Use framework: Profit = Revenue - Costs. Break down: Revenue (Price × Volume × Market Share) and Costs (Fixed + Variable).");
    }
    
    // Market Entry
    if transcript.contains("enter") || transcript.contains("expansion") || transcript.contains("new market") {
        hints.push("\nTRIGGER: Market Entry detected. Use framework: Market Attractiveness (size, growth, competition) + Company Fit (capabilities, resources, synergies).");
    }
    
    // Competitive Strategy
    if transcript.contains("competitor") || transcript.contains("competition") || transcript.contains("competitive") {
        hints.push("\nTRIGGER: Competitive analysis detected. Consider: > Porter's 5 Forces or > 3Cs (Company, Customers, Competitors).");
    }
    
    // Pricing
    if transcript.contains("pric") || transcript.contains("pricing strategy") {
        hints.push("\nTRIGGER: Pricing detected. Consider: Cost-plus, Value-based, or Competitive pricing. Calculate: Price = Cost + Margin OR Price = (Customer Value) × (Value Capture %).");
    }
    
    // Operations/Process
    if transcript.contains("process") || transcript.contains("operation") || transcript.contains("efficiency") {
        hints.push("\nTRIGGER: Operations detected. Use MECE breakdown: People, Process, Technology. Calculate productivity metrics.");
    }
    
    // Growth
    if transcript.contains("growth") || transcript.contains("grow") || transcript.contains("increase") {
        hints.push("\nTRIGGER: Growth strategy detected. Use Ansoff Matrix: Market Penetration, Market Development, Product Development, Diversification.");
    }
    
    hints.join("\n")
}

#[derive(Serialize)]
struct GeminiRequest {
    contents: Vec<Content>,
}

#[derive(Serialize)]
struct Content {
    #[serde(skip_serializing_if = "Option::is_none")]
    role: Option<String>,
    parts: Vec<Part>,
}

#[derive(Serialize)]
#[serde(untagged)]
enum Part {
    Text { text: String },
    Image { inline_data: InlineData },
}

#[derive(Serialize)]
struct InlineData {
    mime_type: String,
    data: String,
}

#[derive(Deserialize)]
struct GeminiResponse {
    candidates: Vec<Candidate>,
}

#[derive(Deserialize)]
struct Candidate {
    content: ResponseContent,
}

#[derive(Deserialize)]
struct ResponseContent {
    parts: Vec<ResponsePart>,
}

#[derive(Deserialize)]
struct ResponsePart {
    text: String,
}

#[derive(Clone, Serialize)]
struct SuggestionEvent {
    suggestion: String,
    confidence: f32,
}

pub async fn analyze(
    app: AppHandle,
    transcript: &str,
    screenshot: Option<Vec<u8>>,
    api_key: &str,
    context: Option<&str>,
) -> Result<String, String> {
    println!("=== Gemini Analysis Started ===");
    println!("Transcript: {}", transcript);
    println!("Context: {}", context.unwrap_or("(none)"));
    println!("API Key length: {}", api_key.len());
    
    // Detect trigger words for specialized prompting
    let transcript_lower = transcript.to_lowercase();
    let trigger_hints = detect_trigger_words(&transcript_lower);
    
    // Build State-Based Prompt with three blocks
    
    // Block A: The Persona (The "Partner")
    let persona = "You are a Senior Engagement Manager at McKinsey. You are my co-pilot during a high-stakes case interview. \
        Your goal is not just to give answers, but to provide strategic frameworks and synthesize data instantly. \
        Use business-professional shorthand. If a calculation is needed, provide the formula first, then the result.";
    
    // Block B: The Knowledge Base (The "Case" - from context)
    let knowledge_base = if let Some(ctx) = context {
        if !ctx.trim().is_empty() {
            format!(
                "\n\n=== CASE BACKGROUND (GROUND TRUTH) ===\n{}\n\n\
                Remember this context. It is the foundation for all subsequent questions.",
                ctx
            )
        } else {
            String::new()
        }
    } else {
        String::new()
    };
    
    // Block C: The Operating Protocol (The "Live Loop")
    let operating_protocol = format!(
        "\n\n=== OPERATING PROTOCOL ===\n\
        For each question I send, your response MUST include:\n\
        \n\
        1. SYNTHESIS: What is the interviewer actually asking? (1 sentence)\n\
        2. ANSWER: Direct, specific answer with key points (numbered list)\n\
        3. CALCULATION: If numbers are mentioned, show the formula and result\n\
        4. FRAMEWORK: Reference relevant frameworks (e.g., Porter's 5 Forces, 3Cs, MECE)\n\
        5. PITFALL: One potential mistake to avoid\n\
        \n\
        FORMATTING RULES:\n\
        - Use Markdown for all responses\n\
        - **Bold** key numbers and metrics\n\
        - Use > for framework names\n\
        - Keep responses under 50 words unless doing calculations\n\
        - Use bullet points for lists\n\
        \n\
        ZERO-HALLUCINATION GUARDRAIL:\n\
        - If asked for a number NOT in the provided case data, state: 'Data missing, suggest assuming X'\n\
        - Never make up facts. Always cite the source or admit uncertainty.\n\
        {}\
        ",
        trigger_hints
    );
    
    // Combine into system prompt
    let system_prompt = format!("{}{}{}", persona, knowledge_base, operating_protocol);
    
    // Build conversational request with role: user and role: model
    let mut contents = vec![
        // System prompt as first user message
        Content {
            role: Some("user".to_string()),
            parts: vec![Part::Text { 
                text: format!("SYSTEM: {}", system_prompt)
            }],
        },
        // Model acknowledgment
        Content {
            role: Some("model".to_string()),
            parts: vec![Part::Text { 
                text: "Understood. I have the case facts and operating protocol. Ready for the live transcript.".to_string()
            }],
        },
        // Actual question as user message
        Content {
            role: Some("user".to_string()),
            parts: vec![Part::Text { 
                text: format!("TRANSCRIPT: [Interviewer]: '{}'", transcript)
            }],
        },
    ];

    // Add screenshot to the last user message if available
    if let Some(img_data) = screenshot {
        let base64_image = general_purpose::STANDARD.encode(&img_data);
        if let Some(last_content) = contents.last_mut() {
            last_content.parts.push(Part::Image {
                inline_data: InlineData {
                    mime_type: "image/png".to_string(),
                    data: base64_image,
                },
            });
        }
    }

    let request = GeminiRequest { contents };

    // Call Gemini API with retry logic for 503 errors
    let client = reqwest::Client::new();
    let url = format!(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={}",
        api_key
    );

    println!("Calling Gemini API: {}", url);
    
    // Retry up to 3 times for 503 errors
    let max_retries = 3;
    let mut last_error = String::new();
    
    for attempt in 1..=max_retries {
        if attempt > 1 {
            println!("Retry attempt {} of {}", attempt, max_retries);
            tokio::time::sleep(tokio::time::Duration::from_secs(2 * attempt as u64)).await;
        }
        
        let response = match client
            .post(&url)
            .json(&request)
            .send()
            .await
        {
            Ok(resp) => resp,
            Err(e) => {
                let error_msg = format!("Failed to call Gemini API: {}", e);
                println!("ERROR: {}", error_msg);
                last_error = error_msg;
                continue;
            }
        };

        let status = response.status();
        println!("Gemini API response status: {} (attempt {})", status, attempt);
        
        // Handle 503 with retry
        if status == 503 {
            let error_text = response.text().await.unwrap_or_else(|_| "Unknown error".to_string());
            println!("503 error - API overloaded: {}", error_text);
            last_error = "⚠️ Gemini API is currently overloaded. Retrying...".to_string();
            if attempt < max_retries {
                continue; // Retry
            } else {
                return Err(format!("⚠️ Gemini API is currently overloaded after {} attempts.\n\nPlease wait a moment and try again.\n\nTip: This usually resolves within 30-60 seconds.", max_retries));
            }
        }
        
        // Handle other errors (no retry)
        if !status.is_success() {
            let error_text = response.text().await.unwrap_or_else(|_| "Unknown error".to_string());
            
            // Parse error JSON to extract message (which includes retry delay for 429)
            let error_message = if let Ok(error_json) = serde_json::from_str::<serde_json::Value>(&error_text) {
                if let Some(msg) = error_json.get("error").and_then(|e| e.get("message")).and_then(|m| m.as_str()) {
                    msg.to_string()
                } else {
                    error_text.clone()
                }
            } else {
                error_text.clone()
            };
            
            // Build user-friendly message with full details
            let user_friendly_msg = if status == 429 {
                format!("⚠️ Rate limit exceeded (429)\n\n{}\n\nFull error:\n{}", error_message, error_text)
            } else if status == 400 {
                format!("⚠️ Bad request (400)\n\n{}\n\nTip: Try with a shorter question.\n\nFull error:\n{}", error_message, error_text)
            } else if status == 401 || status == 403 {
                format!("⚠️ Invalid or unauthorized API key ({}).\n\nPlease check your Gemini API key in Settings.\n\nFull error:\n{}", status, error_text)
            } else if status == 404 {
                format!("⚠️ Model not found (404).\n\nThis may be due to an API version mismatch.\n\nFull error:\n{}", error_text)
            } else {
                format!("⚠️ Gemini API error ({}).\n\nFull error:\n{}", status, error_text)
            };
            
            println!("ERROR: {}", error_text);
            return Err(user_friendly_msg);
        }
        
        // Success! Parse the response
        let gemini_response: GeminiResponse = match response.json().await {
            Ok(resp) => resp,
            Err(e) => {
                let error_msg = format!("Failed to parse Gemini response: {}", e);
                println!("ERROR: {}", error_msg);
                return Err(error_msg);
            }
        };
        
        // Process successful response (moved from below)
        return process_gemini_response(app, gemini_response);
    }
    
    // If we get here, all retries failed
    Err(last_error)
}

fn process_gemini_response(app: AppHandle, gemini_response: GeminiResponse) -> Result<String, String> {

    // Extract suggestions
    if let Some(candidate) = gemini_response.candidates.first() {
        if let Some(part) = candidate.content.parts.first() {
            let text = &part.text;
            println!("Gemini response text: {}", text);
            
            // Parse structured response (State-Based Prompting format)
            let mut suggestions: Vec<String> = Vec::new();
            
            // Try to extract structured sections (SYNTHESIS, ANSWER, CALCULATION, FRAMEWORK, PITFALL)
            let sections = vec!["SYNTHESIS:", "ANSWER:", "CALCULATION:", "FRAMEWORK:", "PITFALL:"];
            let mut current_section = String::new();
            let mut in_section = false;
            
            for line in text.lines() {
                let trimmed = line.trim();
                
                // Check if this line starts a new section
                if sections.iter().any(|s| trimmed.to_uppercase().starts_with(s)) {
                    // Save previous section if it exists
                    if !current_section.is_empty() {
                        suggestions.push(current_section.trim().to_string());
                    }
                    current_section = trimmed.to_string();
                    in_section = true;
                } else if in_section && !trimmed.is_empty() {
                    // Continue building current section
                    current_section.push_str("\n");
                    current_section.push_str(trimmed);
                }
            }
            
            // Don't forget the last section
            if !current_section.is_empty() {
                suggestions.push(current_section.trim().to_string());
            }
            
            // Fallback: If no structured format, parse numbered lists
            if suggestions.is_empty() {
                suggestions = text
                    .lines()
                    .filter(|line| {
                        let trimmed = line.trim();
                        trimmed.starts_with('-') || 
                        trimmed.starts_with("1.") || 
                        trimmed.starts_with("2.") || 
                        trimmed.starts_with("3.") ||
                        trimmed.starts_with("4.") ||
                        trimmed.starts_with("5.") ||
                        trimmed.starts_with("•")
                    })
                    .map(|line| {
                        line.trim()
                            .trim_start_matches('-')
                            .trim_start_matches(|c: char| c.is_numeric())
                            .trim_start_matches('.')
                            .trim_start_matches("•")
                            .trim()
                            .to_string()
                    })
                    .filter(|s| !s.is_empty())
                    .collect();
            }

            println!("Parsed {} suggestions", suggestions.len());

            // If no structured suggestions found, split the whole response into sentences
            if suggestions.is_empty() {
                println!("No structured suggestions found, using full text");
                let event = SuggestionEvent {
                    suggestion: text.clone(),
                    confidence: 0.85,
                };
                app.emit("suggestion", event).map_err(|e| e.to_string())?;
            } else {
                // Emit each suggestion to frontend
                for (i, suggestion) in suggestions.iter().enumerate() {
                    println!("Emitting suggestion {}: {}", i + 1, suggestion);
                    let event = SuggestionEvent {
                        suggestion: suggestion.clone(),
                        confidence: 0.85 - (i as f32 * 0.05), // Decreasing confidence
                    };
                    app.emit("suggestion", event).map_err(|e| {
                        let error_msg = format!("Failed to emit suggestion: {}", e);
                        println!("ERROR: {}", error_msg);
                        error_msg
                    })?;
                }
            }

            println!("=== Gemini Analysis Complete ===");
            return Ok(text.clone());
        }
    }

    let error_msg = "No suggestions generated - empty response".to_string();
    println!("ERROR: {}", error_msg);
    Err(error_msg)
}

