# Quick Setup Guide for Rob Interview Hood

## Step 1: Install Dependencies

First, make sure you have the required tools:

### Install Rust (if not already installed)
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source $HOME/.cargo/env
```

### Install Node.js (if not already installed)
```bash
# Using Homebrew
brew install node

# Or download from https://nodejs.org/
```

### Install Xcode Command Line Tools (required for macOS development)
```bash
xcode-select --install
```

## Step 2: Install Project Dependencies

```bash
cd /Users/abhishekpandey/Documents/rob-b-hood
npm install
```

## Step 3: Get Your Gemini API Key

1. Visit https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key (you'll enter it in the app later)

## Step 4: Run the App

### Development Mode (with hot reload)
```bash
npm run tauri:dev
```

### Build Production Version
```bash
npm run tauri:build
```

The production build will be in `src-tauri/target/release/bundle/`

## Step 5: Grant Permissions

When you first run the app, macOS will ask for permissions:

1. **Microphone Access** - Click "OK" to allow speech recognition
2. **Screen Recording** - Go to System Settings > Privacy & Security > Screen Recording and enable the app

## Step 6: Configure the App

1. Click the ⚙️ Settings icon
2. Paste your Gemini API key
3. Click Save

## You're Ready! 🎉

Now you can:
- Start Recording to transcribe audio
- Start Capture to analyze screens
- Analyze with AI to get suggestions

## Troubleshooting

### If `npm install` fails:
```bash
# Clear cache and try again
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### If Rust build fails:
```bash
# Update Rust
rustup update

# Make sure you have Xcode Command Line Tools
xcode-select --install
```

### If screen capture doesn't work:
1. Open **System Settings**
2. Go to **Privacy & Security > Screen Recording**
3. Enable your app
4. Restart the app

### If speech recognition doesn't work:
1. Open **System Settings**
2. Go to **Privacy & Security > Microphone**
3. Enable your app
4. Restart the app

## Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server only |
| `npm run build` | Build React app only |
| `npm run tauri:dev` | Run full Tauri app in dev mode |
| `npm run tauri:build` | Build production app |

## Need Help?

- Check the main README.md for detailed documentation
- Review the code in `src/` (React) and `src-tauri/src/` (Rust)
- Open an issue if you find bugs

