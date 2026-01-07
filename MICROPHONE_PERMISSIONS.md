# 🎤 Microphone Permissions Setup

## Issue: "Microphone permission denied"

The Web Speech API needs microphone access to transcribe your speech. Here's how to grant permissions:

---

## ✅ Quick Fix (macOS)

### Method 1: Grant Permission When Prompted (Recommended)

1. **Click "Start Recording"** button
2. **macOS will show a permission dialog**
3. **Click "Allow"** or "OK"
4. That's it! Speech recognition will work now.

### Method 2: Manual Setup (If Dialog Doesn't Appear)

1. **Open System Settings**
   - Click  menu → System Settings
   - Or press `Cmd + Space` and type "System Settings"

2. **Go to Privacy & Security**
   - Click "Privacy & Security" in the left sidebar
   - Scroll down to "Microphone"
   - Click "Microphone"

3. **Enable for Rob Interview Hood**
   - Find "Rob Interview Hood" in the list
   - Toggle the switch to **ON** (should be blue/green)
   - If you don't see it, try opening the app first

4. **Restart the App**
   - Close the app completely (Ctrl+C in terminal)
   - Run `npm run tauri:dev` again
   - Try "Start Recording" again

---

## 🔍 Troubleshooting

### "I clicked Allow but it still doesn't work"

**Solution**: Restart the app completely
```bash
# In terminal, press Ctrl+C to stop
# Then restart:
npm run tauri:dev
```

### "I don't see a permission dialog"

**Possible reasons:**
1. **Permission already denied** - Go to System Settings (Method 2 above)
2. **Using wrong browser engine** - Tauri uses WebKit on macOS
3. **App needs restart** - Close and reopen the app

### "Permission is ON but still getting errors"

**Try this:**
1. Turn permission **OFF** in System Settings
2. Turn it back **ON**
3. **Restart the app** completely
4. Try "Start Recording" again

### "Rob Interview Hood not in the microphone list"

**Solution:**
1. Try clicking "Start Recording" in the app first
2. This will trigger macOS to add it to the list
3. Then go back to System Settings
4. You should see it now

---

## 🎤 Testing Your Microphone

### Test if microphone works:

1. **System Settings** →  **Sound** → **Input**
2. Speak into your microphone
3. You should see the input level bars moving
4. If not, select the correct microphone from the dropdown

### Common microphone issues:

- **No bars moving** = Microphone not working or wrong one selected
- **Bars moving but no speech** = Permission issue
- **Very quiet** = Microphone volume too low (adjust input volume)

---

## 📝 How It Works

```
App requests microphone access
       ↓
macOS shows permission dialog
       ↓
User clicks "Allow"
       ↓
App can now access microphone
       ↓
Web Speech API captures audio
       ↓
Transcription works! ✨
```

---

## 🔐 Privacy Note

- **Microphone access** is needed for speech recognition
- Audio is sent to **Google's servers** for processing (Web Speech API)
- macOS controls which apps can access your microphone
- You can revoke permission anytime in System Settings

---

## ✅ Success Checklist

Before clicking "Start Recording", verify:

- [ ] Microphone is connected and working
- [ ] System Settings → Privacy & Security → Microphone → Rob Interview Hood is **ON**
- [ ] App has been restarted after granting permission
- [ ] Using Chrome or Edge (best compatibility)
- [ ] Internet connection is active

---

## 🎯 Once Permissions are Set

After granting microphone access:

1. **Click "Start Recording"** 🎤
2. **Speak clearly** into your microphone
3. **See your words appear** in real-time!
4. **Click "Analyze with AI"** to get suggestions

---

## 💡 Tips

1. **Grant permission once** - macOS remembers your choice
2. **Use a good microphone** - Built-in mic works, headset is better
3. **Quiet environment** - Less background noise = better transcription
4. **Speak clearly** - Normal pace, clear pronunciation

---

## 🆘 Still Not Working?

If you've tried everything above:

1. **Check terminal output** - Look for error messages
2. **Check browser console** - Right-click → Inspect → Console
3. **Test in regular Chrome** - Does speech recognition work at https://dictation.io?
4. **Restart Mac** - Sometimes a full restart helps
5. **Update macOS** - Make sure you're on a recent version

---

**Once permissions are granted, speech recognition works perfectly!** 🎉

