# Rob-int-hood 🎭

> Your AI-powered interview assistant with real-time transcription, screen analysis, and intelligent suggestions.

## Features

- 🎤 **Real-time Speech-to-Text**: Capture and transcribe interview questions using macOS Speech Framework
- 🖥️ **Screen Capture**: Analyze what's on screen during interviews using ScreenCaptureKit
- 🤖 **AI-Powered Suggestions**: Get intelligent responses and talking points via Gemini AI
- 👻 **Transparent Overlay**: Always-on-top overlay that won't show up in screen shares
- 🔒 **Privacy-First**: All processing happens locally except LLM calls; your data stays private

## Tech Stack

- **Framework**: Tauri (Rust) + React + TypeScript
- **UI**: Tailwind CSS + Lucide Icons
- **Screen Capture**: ScreenCaptureKit (macOS)
- **Speech Recognition**: macOS Speech Framework
- **AI**: Google Gemini API
- **Build**: Vite

## Prerequisites

- macOS 10.15+ (Catalina or later)
- Node.js 18+
- Rust 1.70+
- Gemini API Key ([Get one here](https://aistudio.google.com/app/apikey))

## Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd rob-b-hood
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run in development mode**
   ```bash
   npm run tauri:dev
   ```

4. **Build for production**
   ```bash
   npm run tauri:build
   ```

## First-Time Setup

1. Launch the app
2. Click the **Settings** icon (⚙️) in the top-right
3. Enter your Gemini API key
4. Grant permissions when prompted:
   - **Microphone Access**: For speech recognition
   - **Screen Recording**: For screen capture

## Usage

### Basic Workflow

1. **Start Recording** 🎤
   - Click "Start Recording" to begin transcribing audio
   - The transcript will appear in real-time on the left panel

2. **Start Screen Capture** 🖥️
   - Click "Start Capture" to analyze what's on screen
   - The app will capture screenshots for AI analysis

3. **Get AI Suggestions** 🤖
   - Click "Analyze with AI" to get intelligent suggestions
   - Gemini will analyze your transcript and screen content
   - Suggestions appear in the right panel

4. **Minimize When Needed** ⏹️
   - Click the minimize button to shrink the overlay
   - Click the chat icon to restore

### Tips

- Keep the overlay on a secondary monitor during interviews
- The transparent window won't appear in Zoom screen shares
- Review suggestions before speaking to stay natural
- Use keyboard shortcuts for quick access (coming soon!)

## Privacy & Ethics

⚠️ **Important**: Always inform interviewers if you're recording. Many jurisdictions require consent for recording conversations. Use this tool ethically and responsibly.

- Your Gemini API key is stored locally in `~/.rob-interview-hood/config.json`
- Transcripts are not saved automatically
- Screen captures are only sent to Gemini when you click "Analyze"
- No data is sent to any server except Google's Gemini API

## Permissions

The app requires the following macOS permissions:

| Permission | Purpose |
|------------|---------|
| Microphone | Transcribe interview audio |
| Screen Recording | Capture interview screens for analysis |
| Network | Call Gemini API for suggestions |

## Troubleshooting

### "Screen capture failed"
- Go to **System Settings > Privacy & Security > Screen Recording**
- Enable permission for Rob Interview Hood
- Restart the app

### "Speech recognition not working"
- Go to **System Settings > Privacy & Security > Microphone**
- Enable permission for Rob Interview Hood
- Check your microphone settings

### "Gemini API error"
- Verify your API key in Settings
- Check your internet connection
- Ensure your Gemini API quota hasn't been exceeded

## Development

### Project Structure

```
rob-b-hood/
├── src/                    # React frontend
│   ├── components/         # React components
│   ├── App.tsx            # Main app component
│   └── main.tsx           # Entry point
├── src-tauri/             # Rust backend
│   ├── src/
│   │   ├── main.rs        # Tauri main process
│   │   ├── screen_capture.rs
│   │   ├── speech_recognition.rs
│   │   ├── gemini.rs      # Gemini API integration
│   │   └── storage.rs     # Local storage
│   └── Cargo.toml
├── package.json
└── README.md
```

### Adding Features

- **Frontend**: Edit files in `src/`
- **Backend**: Edit files in `src-tauri/src/`
- **Tauri Config**: Edit `src-tauri/tauri.conf.json`

## Roadmap

- [ ] Keyboard shortcuts
- [ ] Custom prompts for different interview types
- [ ] Export transcript to PDF/TXT
- [ ] Dark/light theme toggle
- [ ] Multi-language support
- [ ] Local LLM option (Ollama integration)
- [ ] Windows/Linux support

## License

MIT License - see LICENSE file for details

## Disclaimer

This tool is for educational and personal use. Always follow your organization's policies and local laws regarding interview recording and AI assistance.

---

Built with ❤️ using Tauri, React, and Gemini AI

