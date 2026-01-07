#!/bin/bash

echo "🎭 Rob Interview Hood - Quick Start Script"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install it first:"
    echo "   brew install node"
    echo "   or visit https://nodejs.org/"
    exit 1
fi

# Check if Rust is installed
if ! command -v rustc &> /dev/null; then
    echo "❌ Rust is not installed. Installing now..."
    curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
    source $HOME/.cargo/env
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ Rust version: $(rustc --version)"
echo ""

# Install npm dependencies
echo "📦 Installing npm dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install npm dependencies"
    exit 1
fi

echo ""
echo "✅ All dependencies installed successfully!"
echo ""
echo "🚀 Starting Rob Interview Hood in development mode..."
echo ""
echo "📝 Important reminders:"
echo "   1. Get your Gemini API key from: https://aistudio.google.com/app/apikey"
echo "   2. Grant microphone and screen recording permissions when prompted"
echo "   3. Enter your API key in Settings (⚙️) after the app launches"
echo ""
echo "Press Ctrl+C to stop the development server"
echo ""

# Run Tauri in dev mode
npm run tauri:dev

