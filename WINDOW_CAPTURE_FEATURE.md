# 🪟 Window Capture Feature

## Overview

The app now asks users to select which window to capture before starting screen recording. This is perfect for Zoom interviews - you can capture only your Zoom window instead of your entire screen!

---

## 🎯 **How It Works**

### **User Flow:**

1. **Click "Select Window"** button
2. **Window Selector appears** with a list of all open windows
3. **Choose your window** (e.g., "Zoom Meeting")
4. **Screen capture starts** - only that window will be captured
5. **Click "Analyze with AI"** - screenshot of selected window is sent to Gemini

---

## 🔧 **Technical Implementation**

### **Backend (Rust)**

#### **New Commands:**
```rust
// List all open windows
#[tauri::command]
async fn list_windows() -> Result<Vec<WindowInfo>, String>

// Select a specific window for capture
#[tauri::command]
async fn select_capture_window(window_id: String) -> Result<String, String>
```

#### **Window Capture Modes:**
- **No window selected:** Captures full screen
- **Window selected:** Captures only that specific window using `screencapture -l <window_id>`

#### **AppleScript Integration:**
The app uses AppleScript to enumerate all visible windows:
```applescript
tell application "System Events"
    set windowList to {}
    repeat with proc in (every process whose background only is false)
        repeat with win in (every window of proc)
            // Collect window ID, title, and owner
        end repeat
    end repeat
end tell
```

---

### **Frontend (React)**

#### **New Component:**
- **`WindowSelector.tsx`** - Beautiful modal with:
  - Search functionality
  - Window list with titles and app names
  - Loading and error states
  - User-friendly UI

#### **Updated App.tsx:**
- Button now says **"Select Window"** instead of "Start Capture"
- Shows window selector modal on click
- Tracks selected window ID
- Starts capture after window selection

---

## 🎨 **UI Features**

### **Window Selector Modal:**
- ✅ **Search bar** - Filter by window title or app name
- ✅ **Window list** - Shows all open windows with icons
- ✅ **App identification** - Displays which app owns each window
- ✅ **Window ID** - Shows technical details for debugging
- ✅ **Loading state** - Smooth loading animation
- ✅ **Error handling** - Retry button if listing fails
- ✅ **Helpful tip** - Guides users to select Zoom

---

## 📸 **Capture Behavior**

### **Before:**
```bash
screencapture -x -C -t png screenshot.png
# Captures: ENTIRE SCREEN + cursor
```

### **After (with window selected):**
```bash
screencapture -x -l <window_id> -t png screenshot.png
# Captures: ONLY THE SELECTED WINDOW
```

**Benefits:**
- 🔒 **Privacy** - Only captures interview window
- 📉 **Smaller files** - Less data sent to Gemini
- 🎯 **Better AI** - Gemini focuses on relevant content
- ⚡ **Faster** - Less image data to process

---

## 🚀 **Usage Tips**

### **For Zoom Interviews:**
1. Open Zoom meeting
2. Click "Select Window" in Rob Interview Hood
3. Search for "zoom" or look for your meeting window
4. Select it from the list
5. Now only your Zoom window will be captured!

### **For Other Platforms:**
Works with any video conferencing app:
- ✅ Zoom
- ✅ Google Meet (browser window)
- ✅ Microsoft Teams
- ✅ Skype
- ✅ Any other window

### **Multiple Monitors:**
- Lists windows from all displays
- Captures the window wherever it is
- Works seamlessly across monitors

---

## 🔐 **Privacy Benefits**

### **What Gets Captured:**
- ✅ Only the selected window
- ✅ Window content only (no background apps)
- ✅ No other browser tabs
- ✅ No Slack/email/etc.

### **What Does NOT Get Captured:**
- ❌ Other windows
- ❌ Desktop wallpaper
- ❌ Menu bar / dock
- ❌ Rob Interview Hood app itself (usually)
- ❌ Notifications

---

## 🐛 **Troubleshooting**

### **Issue: "No windows found"**
**Solution:**
1. Make sure you have some apps open
2. Click "Retry" in the modal
3. Grant screen recording permission in System Settings

### **Issue: "Failed to list windows"**
**Solution:**
1. Check System Settings → Privacy & Security → Screen Recording
2. Enable Rob Interview Hood
3. Restart the app

### **Issue: Wrong window captured**
**Solution:**
1. Click "Stop Capture"
2. Click "Select Window" again
3. Choose the correct window
4. Make sure the window title matches what you expect

### **Issue: Window list is outdated**
**Solution:**
- The list is generated when you click "Select Window"
- If you opened new windows, click "Select Window" again to refresh

---

## 🎯 **Best Practices**

1. **Select window BEFORE the interview starts**
   - Less fumbling during the call
   - Test it beforehand

2. **Keep the selected window visible**
   - Don't minimize it
   - Can be partially covered by other windows

3. **Re-select if needed**
   - If you switch to a different Zoom meeting
   - If window title changes

4. **Use search to find quickly**
   - Type "zoom" or "meet"
   - Faster than scrolling

---

## 🔮 **Future Enhancements**

Potential improvements:
- 🖼️ **Window previews** - Show thumbnail of each window
- 🔄 **Auto-refresh** - Update window list automatically
- ⭐ **Favorites** - Remember commonly used windows
- 🎨 **Smart suggestions** - Prioritize video conferencing apps
- 📍 **Recent windows** - Show most recently used at top

---

## 🎉 **Summary**

You now have **precise control** over what gets captured! This makes Rob Interview Hood:
- ✅ More private
- ✅ More efficient
- ✅ More professional
- ✅ Better for interviews

**Enjoy your interviews with confidence!** 🚀

