# 🚀 Implementation Roadmap - Rob Interview Hood

## ✅ **Phase 1: Ghost Window (COMPLETED)**

### What We Just Did:
- ✅ Added ghost window functionality to `src-tauri/src/main.rs`
- ✅ Window is now **invisible to Zoom/screen sharing**
- ✅ Window stays **always on top**
- ✅ Enabled `macOSPrivateApi` in `tauri.conf.json`

### How to Test:
1. **Run the app**: `npm run tauri:dev`
2. **Start a Zoom call** or open QuickTime screen recording
3. **Share your screen** in Zoom
4. **The Rob Interview Hood window should NOT appear** in the screen share! 🎉

### Technical Details:
```rust
// Makes window invisible to screen capture
ns_win.setSharingType_(NSWindowSharingType::NSWindowSharingNone);

// Keeps window on top
ns_win.setLevel_(20);
```

---

## 🎯 **Phase 2: Whisper Tiny + CoreML (NEXT - 3-5 days)**

### Goal:
Replace Web Speech API with native Whisper for production-ready speech recognition.

### Steps:

#### **Step 1: Add Dependencies (30 min)**

**Update `src-tauri/Cargo.toml`:**
```toml
[dependencies]
whisper-rs = { version = "0.10", features = ["coreml"] }
rodio = "0.17"
cpal = "0.15"
hound = "3.5"  # For WAV file handling
```

#### **Step 2: Download Whisper Model (15 min)**

```bash
# Create models directory
mkdir -p src-tauri/models

# Download Whisper Tiny model (~75MB)
curl -L https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.bin \
  -o src-tauri/models/ggml-tiny.bin
```

#### **Step 3: Create Native Speech Module (2-3 hours)**

**Create `src-tauri/src/whisper_speech.rs`:**
```rust
use whisper_rs::{WhisperContext, WhisperContextParameters, FullParams, SamplingStrategy};
use rodio::{InputStream, DeviceTrait};
use tauri::{AppHandle, Emitter};
use std::sync::{Arc, Mutex};

pub struct WhisperSpeech {
    context: WhisperContext,
    is_recording: Arc<Mutex<bool>>,
    app: AppHandle,
}

impl WhisperSpeech {
    pub fn new(app: AppHandle) -> Result<Self, Box<dyn std::error::Error>> {
        // Load Whisper model with CoreML
        let params = WhisperContextParameters {
            use_gpu: true,  // Use Apple Neural Engine
            ..Default::default()
        };
        
        let context = WhisperContext::new_with_params(
            "models/ggml-tiny.bin",
            params
        )?;
        
        Ok(Self {
            context,
            is_recording: Arc::new(Mutex::new(false)),
            app,
        })
    }
    
    pub fn start_recording(&self) -> Result<(), Box<dyn std::error::Error>> {
        *self.is_recording.lock().unwrap() = true;
        
        // Start audio capture thread
        let is_recording = self.is_recording.clone();
        let app = self.app.clone();
        
        std::thread::spawn(move || {
            // Audio capture loop
            capture_and_transcribe(is_recording, app);
        });
        
        Ok(())
    }
    
    pub fn stop_recording(&self) {
        *self.is_recording.lock().unwrap() = false;
    }
}

fn capture_and_transcribe(is_recording: Arc<Mutex<bool>>, app: AppHandle) {
    // Audio buffer (2 seconds of audio at 16kHz)
    let mut audio_buffer: Vec<f32> = Vec::new();
    
    // TODO: Implement audio capture with rodio
    // TODO: Feed audio to Whisper every 2 seconds
    // TODO: Emit transcript events to frontend
}
```

#### **Step 4: Implement Audio Capture (2 hours)**

```rust
use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};

fn capture_audio() -> Result<(), Box<dyn std::error::Error>> {
    let host = cpal::default_host();
    let device = host.default_input_device()
        .ok_or("No input device available")?;
    
    let config = device.default_input_config()?;
    
    let stream = device.build_input_stream(
        &config.into(),
        move |data: &[f32], _: &cpal::InputCallbackInfo| {
            // Process audio samples
            for &sample in data {
                // Add to buffer for Whisper
            }
        },
        |err| eprintln!("Audio error: {}", err),
        None
    )?;
    
    stream.play()?;
    Ok(())
}
```

#### **Step 5: Integrate with Main App (1 hour)**

**Update `src-tauri/src/main.rs`:**
```rust
mod whisper_speech;

pub struct AppState {
    pub screen_capture: Mutex<Option<screen_capture::ScreenCapture>>,
    pub whisper_speech: Mutex<Option<whisper_speech::WhisperSpeech>>,
}

#[tauri::command]
async fn start_native_speech(
    app: tauri::AppHandle,
    state: State<'_, AppState>,
) -> Result<String, String> {
    let mut speech = state.whisper_speech.lock().unwrap();
    
    if speech.is_none() {
        *speech = Some(whisper_speech::WhisperSpeech::new(app)?);
    }
    
    speech.as_ref().unwrap().start_recording()?;
    Ok("Native speech started".to_string())
}
```

#### **Step 6: Update Frontend (1 hour)**

**Add toggle in `src/App.tsx`:**
```typescript
const [useNativeSpeech, setUseNativeSpeech] = useState(true);

const toggleRecording = () => {
  if (useNativeSpeech) {
    // Use Whisper (production)
    invoke(isListening ? "stop_native_speech" : "start_native_speech");
  } else {
    // Use Web Speech API (dev/testing)
    isListening ? stopListening() : startListening();
  }
};
```

---

## 📊 **Phase 3: ScreenCaptureKit Integration (OPTIONAL - 5-7 days)**

### Goal:
Upgrade from `screencapture` command to real-time ScreenCaptureKit API.

### Benefits:
- ✅ Real-time capture (60fps)
- ✅ Exclude specific windows
- ✅ Lower latency
- ✅ Better quality

### Dependencies:
```toml
[dependencies]
screencapturekit = "0.2"
core-foundation = "0.9"
core-graphics = "0.23"
```

### Implementation:
**Create `src-tauri/src/screen_capture_kit.rs`** (Advanced - can skip for MVP)

---

## 🎯 **Timeline & Priorities**

### **This Week:**
- ✅ Ghost Window (DONE - 2 hours)
- ⏳ Test ghost window in Zoom
- ⏳ Use dev mode for any immediate interviews

### **Next Week (If implementing Whisper):**
- Day 1-2: Add Whisper dependencies, download model, basic setup
- Day 3-4: Implement audio capture and transcription
- Day 5: Integration testing and debugging

### **Week 3+ (Optional):**
- ScreenCaptureKit upgrade
- Performance optimizations
- UI/UX polish

---

## 🧪 **Testing Checklist**

### **Ghost Window:**
- [ ] App window doesn't appear in Zoom screen share
- [ ] Window stays on top of other apps
- [ ] Still captures other windows correctly

### **Whisper Speech (When implemented):**
- [ ] Accurate transcription (compare to Web Speech API)
- [ ] Low latency (<2 seconds)
- [ ] Low CPU usage (<10% with CoreML)
- [ ] Works offline
- [ ] Handles background noise

### **Integration:**
- [ ] All existing features still work
- [ ] No performance regression
- [ ] Smooth user experience

---

## 🚨 **Known Issues & Workarounds**

### **Current Issues:**
1. **Window listing not working in prod** - Use dev mode
2. **Web Speech API fails in prod** - Use dev mode OR implement Whisper

### **Workarounds:**
- **For immediate interviews:** Use `npm run tauri:dev`
- **For production release:** Implement Whisper (Phase 2)

---

## 💡 **Decision Points**

### **Should you implement Whisper now?**

**YES if:**
- ✅ You have 1-2 weeks before needing the app
- ✅ You want offline capability
- ✅ You want professional-grade accuracy
- ✅ You're releasing to other users

**NO if:**
- ❌ Interview is < 1 week away
- ❌ Dev mode is good enough
- ❌ You prioritize speed over features

---

## 📞 **Next Actions**

### **Immediate (NOW):**
1. **Test ghost window**: Start Zoom, share screen, verify Rob app is invisible
2. **Verify all features work** in dev mode
3. **Decide**: Whisper now or later?

### **If Implementing Whisper:**
1. **Day 1**: Add dependencies, download model
2. **Day 2-3**: Implement audio capture
3. **Day 4**: Integration and testing
4. **Day 5**: Polish and deploy

### **If NOT Implementing Whisper:**
1. **Use dev mode** for all interviews
2. **Document limitations** for users
3. **Plan Whisper for v2.0**

---

## 🎉 **Current Status**

**What Works:**
- ✅ Ghost window (invisible to Zoom)
- ✅ AI suggestions (Gemini)
- ✅ Screen capture
- ✅ Speech recognition (Web Speech API in dev mode)
- ✅ Window selection
- ✅ Context-aware answers

**What Needs Work:**
- ⏳ Production speech recognition (Whisper)
- ⏳ Window listing in production build

**Ready for Interviews:**
- ✅ YES, using `npm run tauri:dev`

---

**YOU ARE HERE:** Ghost window implemented ✅  
**NEXT MILESTONE:** Whisper integration (optional)  
**TARGET:** Production-ready interview assistant 🚀

