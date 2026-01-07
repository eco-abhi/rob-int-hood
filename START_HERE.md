# 🎭 Rob Interview Hood - START HERE!

> **Your AI-powered interview assistant is ready!** This guide will get you up and running in 5 minutes.

---

## 🎯 What You Have

A complete **Tauri + React** application that:

✅ **Captures speech** from Zoom calls in real-time  
✅ **Analyzes screens** to understand interview questions  
✅ **Generates suggestions** using Gemini AI  
✅ **Overlays transparently** (won't show in screen shares)  

---

## ⚡ Quick Start (3 Steps)

### Step 1: Get Your Gemini API Key (2 minutes)

1. Visit: **https://aistudio.google.com/app/apikey**
2. Sign in with Google
3. Click "Create API Key"
4. Copy the key

### Step 2: Run the Setup Script (2 minutes)

```bash
cd /Users/abhishekpandey/Documents/rob-b-hood
./quickstart.sh
```

This will:
- Check for Node.js and Rust
- Install all dependencies
- Launch the app in dev mode

### Step 3: Configure & Test (1 minute)

1. When the app opens, click **Settings** ⚙️
2. Paste your Gemini API key
3. Click **Save**
4. Grant permissions when macOS prompts you

**That's it!** You're ready to use the app.

---

## 🎮 How to Use

### During an Interview

1. **Start Recording** 🎤  
   → Transcribes what's being said

2. **Start Capture** 🖥️  
   → Analyzes what's on screen

3. **Analyze with AI** 🤖  
   → Get smart suggestions in real-time

4. **Minimize** when needed  
   → Shrinks to a small floating button

### Tips

- Keep the overlay on a **secondary monitor**
- The window is **transparent** and won't appear in Zoom shares
- Review suggestions **before** speaking to stay natural
- Always inform interviewers if recording (ethical & legal)

---

## 📁 Project Structure

```
rob-b-hood/
├── 📄 START_HERE.md          ← You are here
├── 📄 README.md              ← Full documentation
├── 📄 SETUP.md               ← Detailed setup guide
├── 📄 ARCHITECTURE.md        ← Technical deep-dive
├── 📄 PROJECT_STATUS.md      ← What's built, what's next
│
├── 🚀 quickstart.sh          ← One-command setup script
├── 📦 package.json           ← Node dependencies
│
├── src/                      ← React Frontend
│   ├── App.tsx              ← Main UI
│   ├── components/          ← UI Components
│   │   ├── TranscriptPanel.tsx
│   │   ├── SuggestionsPanel.tsx
│   │   └── SettingsModal.tsx
│   └── main.tsx             ← Entry point
│
└── src-tauri/               ← Rust Backend
    ├── Cargo.toml           ← Rust dependencies
    ├── src/
    │   ├── main.rs          ← Tauri entry point
    │   ├── screen_capture.rs    ← ScreenCaptureKit
    │   ├── speech_recognition.rs ← Speech Framework
    │   ├── gemini.rs        ← Gemini API
    │   └── storage.rs       ← Local storage
    └── tauri.conf.json      ← Tauri config
```

---

## 🔧 Available Commands

| Command | What It Does |
|---------|-------------|
| `./quickstart.sh` | Install everything and run the app |
| `npm install` | Install dependencies only |
| `npm run tauri:dev` | Run in development mode |
| `npm run tauri:build` | Build production app |
| `npm run dev` | Run frontend only (testing) |

---

## ❓ Troubleshooting

### "Command not found: npm"
**Fix:** Install Node.js
```bash
brew install node
# or visit https://nodejs.org/
```

### "Command not found: rustc"
**Fix:** Install Rust
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source $HOME/.cargo/env
```

### "Screen capture returns black frames"
**Fix:** Grant screen recording permission
1. Open **System Settings**
2. Go to **Privacy & Security > Screen Recording**
3. Enable your app
4. Restart the app

### "Speech recognition not working"
**Fix:** Grant microphone permission
1. Open **System Settings**
2. Go to **Privacy & Security > Microphone**
3. Enable your app
4. Restart the app

### "Gemini API error"
**Fix:** Check your API key
1. Verify it's correct in Settings
2. Check your quota at https://aistudio.google.com
3. Ensure you have internet connection

---

## 📚 Documentation Guide

| Read This | When You Need To... |
|-----------|---------------------|
| **START_HERE.md** (this file) | Get started quickly |
| **SETUP.md** | See detailed installation steps |
| **README.md** | Learn about features and usage |
| **ARCHITECTURE.md** | Understand how it works |
| **PROJECT_STATUS.md** | See what's done and what's next |

---

## 🎨 Tech Stack Summary

| Layer | Technology | Why? |
|-------|-----------|------|
| Framework | Tauri (Rust) | 10x lighter than Electron |
| Frontend | React + TypeScript | Fast, type-safe, popular |
| UI | Tailwind CSS | Beautiful, responsive |
| Screen Capture | ScreenCaptureKit | Native, excludes overlay |
| Speech-to-Text | macOS Speech Framework | Free, accurate, private |
| AI | Google Gemini | Multimodal, cost-effective |

---

## 🚨 Important Reminders

1. **Ethics First**: Always inform interviewers if recording
2. **Check Laws**: Some jurisdictions require consent for recording
3. **Stay Natural**: Use suggestions as guidance, not a script
4. **Test First**: Try it out before a real interview
5. **Have Backup**: Don't rely 100% on the tool

---

## 🎉 Ready to Start?

### Option 1: Quick Start (Recommended)
```bash
./quickstart.sh
```

### Option 2: Manual Start
```bash
npm install
npm run tauri:dev
```

---

## 💬 Need Help?

1. Check **SETUP.md** for detailed troubleshooting
2. Review **ARCHITECTURE.md** to understand the code
3. Read through the source code in `src/` and `src-tauri/src/`
4. Open an issue if you find bugs

---

## 🎯 What's Next?

After you get it running:

1. **Test each feature** individually
2. **Try it in a practice interview**
3. **Customize the Gemini prompts** in `src-tauri/src/gemini.rs`
4. **Add your own features** (see PROJECT_STATUS.md for ideas)
5. **Build for production** with `npm run tauri:build`

---

**You're all set! Good luck with your interviews! 🚀**

---

*Built with ❤️ using Tauri, React, and Gemini AI*  
*Questions? Check the other documentation files or the code itself.*

