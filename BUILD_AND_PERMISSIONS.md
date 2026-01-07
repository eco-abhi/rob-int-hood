# 🏗️ Building the Production App

## Why Build Instead of Dev Mode?

### **Dev Mode (`npm run tauri:dev`):**
- ❌ Shows as "Terminal" in System Settings
- ❌ Permissions tied to Terminal
- ❌ Harder to manage permissions
- ✅ Fast iteration during development

### **Production Build (`npm run tauri:build`):**
- ✅ Shows as "Rob Interview Hood" in System Settings
- ✅ Clean permission management
- ✅ Proper macOS app with icon
- ✅ Can be moved to Applications folder
- ❌ Takes ~2-5 minutes to build

---

## 🚀 How to Build the Production App

### **Step 1: Build the App**

In your terminal:

```bash
cd /Users/abhishekpandey/Documents/rob-b-hood
npm run tauri:build
```

**This will:**
- Compile the Rust backend
- Bundle the React frontend
- Create a macOS `.app` bundle
- Sign the app (if you have a developer certificate)
- Create a DMG installer

**Expected time:** 2-5 minutes ⏱️

---

### **Step 2: Locate the Built App**

After building, find your app at:

```
/Users/abhishekpandey/Documents/rob-b-hood/src-tauri/target/release/bundle/macos/Rob Interview Hood.app
```

Or the DMG installer:

```
/Users/abhishekpandey/Documents/rob-b-hood/src-tauri/target/release/bundle/dmg/Rob Interview Hood_0.1.0_aarch64.dmg
```

---

### **Step 3: Run the App**

**Option A: Run directly from build folder**
```bash
open "src-tauri/target/release/bundle/macos/Rob Interview Hood.app"
```

**Option B: Move to Applications (recommended)**
```bash
cp -r "src-tauri/target/release/bundle/macos/Rob Interview Hood.app" /Applications/
open "/Applications/Rob Interview Hood.app"
```

**Option C: Install from DMG**
- Double-click the DMG file
- Drag "Rob Interview Hood" to Applications folder
- Open from Applications

---

## 🔐 Granting Permissions (Production App)

Once you run the production app, grant permissions:

### **1. Microphone**
```
System Settings → Privacy & Security → Microphone
✅ Enable "Rob Interview Hood"
```

### **2. Screen Recording**
```
System Settings → Privacy & Security → Screen Recording
✅ Enable "Rob Interview Hood"
```

### **3. Accessibility** (for window listing)
```
System Settings → Privacy & Security → Accessibility
✅ Enable "Rob Interview Hood"
```

**The app will prompt you for these permissions on first use!**

---

## 🎯 First Launch Experience

When you first run the built app:

1. **macOS Gatekeeper Warning** (if not signed)
   ```
   "Rob Interview Hood" cannot be opened because it is from an unidentified developer.
   ```
   
   **Fix:**
   - Right-click the app → Open
   - Click "Open" in the dialog
   - Or: System Settings → Privacy & Security → "Open Anyway"

2. **Permission Prompts**
   - Microphone: Click "Allow"
   - Screen Recording: Click "Allow" → Restart app
   - Accessibility: Click "Open System Settings" → Enable

3. **App Opens!** 🎉

---

## 🔄 Development Workflow

### **During Development:**
```bash
npm run tauri:dev
# Use Terminal permissions
# Fast iteration
```

### **When Testing Permissions:**
```bash
npm run tauri:build
open "src-tauri/target/release/bundle/macos/Rob Interview Hood.app"
# Test with real app permissions
```

### **For Production/Distribution:**
```bash
npm run tauri:build
# Share the DMG file with others
```

---

## 📦 What Gets Built?

### **File Structure:**
```
src-tauri/target/release/
├── bundle/
│   ├── macos/
│   │   └── Rob Interview Hood.app  ← The actual app
│   └── dmg/
│       └── Rob Interview Hood_0.1.0_aarch64.dmg  ← Installer
└── rob-interview-hood  ← Raw binary (not needed)
```

### **App Bundle Contents:**
```
Rob Interview Hood.app/
├── Contents/
│   ├── Info.plist  ← App metadata & permissions
│   ├── MacOS/
│   │   └── rob-interview-hood  ← Rust binary
│   └── Resources/
│       └── (frontend assets)
```

---

## 🐛 Troubleshooting

### **Issue: Build fails with error**

**Solution:**
```bash
# Clean previous builds
cargo clean --manifest-path=src-tauri/Cargo.toml
rm -rf src-tauri/target

# Rebuild
npm run tauri:build
```

### **Issue: "Cannot be opened" error**

**Solution:**
```bash
# Remove quarantine flag
xattr -cr "src-tauri/target/release/bundle/macos/Rob Interview Hood.app"
open "src-tauri/target/release/bundle/macos/Rob Interview Hood.app"
```

### **Issue: App crashes on launch**

**Solution:**
- Check Console.app for crash logs
- Look for missing permissions in logs
- Try running from terminal to see error output:
  ```bash
  "src-tauri/target/release/bundle/macos/Rob Interview Hood.app/Contents/MacOS/rob-interview-hood"
  ```

### **Issue: Icons missing**

**Solution:**
- Icons are already configured (placeholder icons exist)
- For custom icons, replace files in `src-tauri/icons/`

---

## 🎨 Customizing the Build

### **Change App Name:**
Edit `src-tauri/tauri.conf.json`:
```json
{
  "productName": "Rob Interview Hood",
  "bundle": {
    "identifier": "com.robinterviewhood.app"
  }
}
```

### **Change Version:**
Edit `src-tauri/Cargo.toml`:
```toml
[package]
version = "0.1.0"
```

### **Add Custom Icons:**
Replace files in `src-tauri/icons/`:
- `32x32.png`
- `128x128.png`
- `icon.icns` (macOS icon)
- `icon.png` (source icon)

---

## 🚀 Quick Start Commands

### **Build for the first time:**
```bash
npm run tauri:build
open "src-tauri/target/release/bundle/macos/Rob Interview Hood.app"
```

### **Rebuild after changes:**
```bash
npm run tauri:build
open "src-tauri/target/release/bundle/macos/Rob Interview Hood.app"
```

### **Install to Applications:**
```bash
npm run tauri:build
cp -r "src-tauri/target/release/bundle/macos/Rob Interview Hood.app" /Applications/
open "/Applications/Rob Interview Hood.app"
```

---

## ✅ Benefits of Production Build

1. **Clean Permissions** - Shows as "Rob Interview Hood" not "Terminal"
2. **Proper macOS App** - Can be in Applications folder
3. **Better Testing** - Test real-world user experience
4. **Shareable** - Give the DMG to others
5. **Auto-updater Ready** - Can add auto-updates later
6. **Performance** - Optimized build (faster than dev)

---

## 🎯 Recommendation

For your current situation:

**Build the production app NOW** so you can:
1. Grant permissions to "Rob Interview Hood" directly
2. Test window selection properly
3. Have a cleaner development experience
4. See the real user experience

**Continue using dev mode** for quick iterations after permissions are set up.

---

## 🎉 Ready to Build?

Run this now:

```bash
cd /Users/abhishekpandey/Documents/rob-b-hood
npm run tauri:build
```

Then follow the steps above! Let me know if you hit any issues. 🚀

