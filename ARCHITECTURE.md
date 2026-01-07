# Rob Interview Hood - Architecture Documentation

## Overview

Rob Interview Hood is a desktop application built with Tauri that provides AI-powered interview assistance through real-time transcription, screen analysis, and intelligent suggestions.

## Technology Stack

### Frontend
- **React 18**: UI framework
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **Vite**: Build tool and dev server
- **Lucide Icons**: Icon library

### Backend
- **Tauri 2.0**: Rust-based desktop framework
- **Rust**: Systems programming language
- **ScreenCaptureKit**: macOS screen capture API (via FFI)
- **Speech Framework**: macOS speech recognition (via FFI)

### APIs & Services
- **Google Gemini**: LLM for generating suggestions
- **Gemini 1.5 Flash**: Multimodal model supporting text and images

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                     │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │   App.tsx   │  │  Transcript  │  │   Suggestions    │   │
│  │             │  │    Panel     │  │      Panel       │   │
│  │  Main UI    │  └──────────────┘  └──────────────────┘   │
│  │  Controls   │                                             │
│  └─────────────┘  ┌──────────────┐                         │
│                   │   Settings   │                          │
│                   │    Modal     │                          │
│                   └──────────────┘                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ @tauri-apps/api
                            │
┌─────────────────────────────────────────────────────────────┐
│                      Backend (Rust/Tauri)                    │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                     main.rs                          │   │
│  │          (Command handlers & State management)       │   │
│  └─────────────────────────────────────────────────────┘   │
│         │              │              │              │       │
│         ▼              ▼              ▼              ▼       │
│  ┌───────────┐  ┌───────────┐  ┌──────────┐  ┌─────────┐  │
│  │  screen_  │  │  speech_  │  │ gemini.rs│  │storage  │  │
│  │ capture.rs│  │recognition│  │          │  │  .rs    │  │
│  │           │  │   .rs     │  │(API call)│  │ (local) │  │
│  └───────────┘  └───────────┘  └──────────┘  └─────────┘  │
│         │              │              │                      │
└─────────┼──────────────┼──────────────┼──────────────────────┘
          │              │              │
          ▼              ▼              ▼
┌──────────────┐  ┌────────────┐  ┌──────────────┐
│ScreenCapture-│  │   macOS    │  │   Gemini     │
│     Kit      │  │   Speech   │  │     API      │
│    (macOS)   │  │  Framework │  │   (Cloud)    │
└──────────────┘  └────────────┘  └──────────────┘
```

## Component Breakdown

### Frontend Components

#### App.tsx
- Main application component
- Manages global state (recording, capturing, processing)
- Handles event listeners from backend
- Controls UI visibility (minimized/expanded)

#### TranscriptPanel.tsx
- Displays real-time transcript
- Auto-scrolls to latest entry
- Shows timestamps for each transcript segment

#### SuggestionsPanel.tsx
- Displays AI-generated suggestions
- Shows confidence scores
- Handles loading states

#### SettingsModal.tsx
- Manages Gemini API key configuration
- Provides link to get API key
- Saves settings locally

### Backend Modules

#### main.rs
- Entry point for Tauri application
- Defines command handlers
- Manages application state
- Routes requests to appropriate modules

**Key Functions:**
- `start_screen_capture()`: Initializes screen capture
- `stop_screen_capture()`: Stops screen capture
- `start_speech_recognition()`: Starts audio transcription
- `stop_speech_recognition()`: Stops transcription
- `analyze_with_gemini()`: Sends data to Gemini API
- `save_api_key()` / `get_api_key()`: Manages API key storage

#### screen_capture.rs
- Wraps ScreenCaptureKit APIs
- Captures screen frames
- Excludes overlay window from captures
- Converts frames to PNG format

**Key Functions:**
- `new()`: Initializes capture and requests permissions
- `capture_current_frame()`: Captures a single frame
- `request_permissions()`: Prompts for screen recording access

#### speech_recognition.rs
- Integrates macOS Speech Framework
- Provides real-time transcription
- Emits transcript events to frontend

**Key Functions:**
- `new()`: Creates speech recognizer
- `start()`: Begins continuous recognition
- `stop()`: Ends recognition

#### gemini.rs
- Handles Gemini API communication
- Builds multimodal requests (text + images)
- Parses responses and extracts suggestions
- Emits suggestion events to frontend

**Key Functions:**
- `analyze()`: Sends transcript and optional screenshot to Gemini
- Structures request with prompt engineering
- Extracts actionable suggestions from response

#### storage.rs
- Manages local configuration storage
- Stores API keys securely
- Uses `~/.rob-interview-hood/config.json`

**Key Functions:**
- `save_api_key()`: Persists API key to disk
- `get_api_key()`: Retrieves stored API key

## Communication Flow

### Event-Driven Architecture

The app uses Tauri's event system for backend-to-frontend communication:

```rust
// Backend emits events
app.emit("transcript", TranscriptEvent { ... })
app.emit("suggestion", SuggestionEvent { ... })
app.emit("processing", true)
```

```typescript
// Frontend listens for events
listen<TranscriptEvent>("transcript", (event) => {
  setTranscript(prev => [...prev, event.payload]);
});
```

### Command Flow

Frontend invokes backend commands:

```typescript
// Frontend calls command
await invoke("start_speech_recognition");
```

```rust
// Backend handles command
#[tauri::command]
async fn start_speech_recognition(
    app: AppHandle,
    state: State<'_, AppState>
) -> Result<String, String> {
    // Implementation
}
```

## State Management

### Frontend State
- **React useState**: Component-local state
- **Event listeners**: Backend-driven state updates
- **No global state library**: Kept simple for this use case

### Backend State
- **Mutex-wrapped State**: Thread-safe shared state
- **Option types**: Nullable captures/recognizers
- **AppState struct**: Manages lifecycle of services

```rust
pub struct AppState {
    pub screen_capture: Mutex<Option<ScreenCapture>>,
    pub speech_recognition: Mutex<Option<SpeechRecognition>>,
}
```

## Security & Privacy

### Permissions
- **App Sandbox**: Enabled with specific entitlements
- **Microphone**: Required for speech recognition
- **Screen Recording**: Required for screen capture
- **Network**: Required for Gemini API calls

### Data Flow
- **Transcripts**: Stored in memory, not persisted
- **Screenshots**: Temporary, sent to Gemini, not saved
- **API Key**: Stored locally in plaintext (consider encryption for production)
- **No telemetry**: No analytics or tracking

### Gemini API
- **HTTPS only**: All API calls encrypted
- **No server**: Direct client-to-API communication
- **User's API key**: User controls their own quota and costs

## Performance Considerations

### Optimization Strategies
1. **Lazy Loading**: Components load on demand
2. **Event Throttling**: Limit frequency of transcript updates
3. **Image Compression**: Screenshots compressed before sending to API
4. **Rust Backend**: Fast, memory-efficient operations
5. **Single Frame**: Only captures one screenshot per analysis (not continuous)

### Resource Usage
- **RAM**: ~100-200MB (lightweight compared to Electron)
- **CPU**: Minimal when idle, spikes during speech recognition
- **Network**: Only when calling Gemini API
- **Disk**: Negligible (just API key storage)

## Deployment

### Development
```bash
npm run tauri:dev
```
- Hot reload for React
- Rust recompiles on changes
- Console logging enabled

### Production Build
```bash
npm run tauri:build
```
- Optimized React bundle
- Stripped Rust binary
- Code signing (requires Apple Developer account)
- DMG installer generated

### Distribution Options
1. **Direct DMG**: Share the .dmg file
2. **Homebrew Cask**: Create a cask formula
3. **Mac App Store**: Requires signing and notarization
4. **Auto-updater**: Can integrate Tauri's updater plugin

## Future Enhancements

### Short-term
- Keyboard shortcuts
- Custom prompts
- Export transcripts
- Better error handling

### Long-term
- Local LLM support (Ollama)
- Multi-monitor support
- Recording history
- Windows/Linux support
- Custom screen regions

## Development Guidelines

### Code Style
- **Rust**: Follow `rustfmt` defaults
- **TypeScript**: ESLint + Prettier
- **React**: Functional components with hooks

### Testing Strategy
- **Unit tests**: For Rust modules
- **Integration tests**: For Tauri commands
- **Manual testing**: For macOS permissions and UI

### Git Workflow
```bash
# Feature development
git checkout -b feature/new-feature
git commit -m "feat: add new feature"
git push origin feature/new-feature

# Bug fixes
git checkout -b fix/bug-description
git commit -m "fix: resolve bug"
```

## Troubleshooting Guide

### Common Issues

1. **Permissions not granted**
   - Solution: System Settings > Privacy & Security

2. **API quota exceeded**
   - Solution: Check Gemini API dashboard

3. **Build failures**
   - Solution: Update Rust/Node, clear caches

4. **Screen capture returns black**
   - Solution: Verify permissions, restart app

## Contributing

See README.md for contribution guidelines.

## License

MIT License - see LICENSE file

