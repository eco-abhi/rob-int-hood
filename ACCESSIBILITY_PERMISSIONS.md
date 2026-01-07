# 🔐 Accessibility Permissions Setup

## Why This is Needed

To list all open windows and let you choose which one to capture, the app needs **Accessibility** permission. This is a macOS security feature.

---

## 🚀 Quick Setup (3 Steps)

### **Step 1: Open System Settings**
```
Click  Apple menu → System Settings
```

### **Step 2: Navigate to Accessibility**
```
Privacy & Security (left sidebar)
    ↓
Accessibility (right panel)
```

### **Step 3: Enable the App**

Since you're running in **development mode**, you need to enable **Terminal**:

1. Look for **"Terminal"** in the list
2. Toggle it **ON** (switch to the right)
3. You might need to click the **🔒 lock icon** to make changes

---

## 📸 Visual Guide

```
System Settings
├── Privacy & Security
    ├── Location Services
    ├── Contacts
    ├── Calendar
    ├── 📍 Accessibility  ← Click here
    ├── Screen Recording
    └── Microphone
```

**In Accessibility:**
```
☑️ Terminal               ← Enable this!
☐ Other App
☐ Another App
```

---

## 🔄 After Granting Permission

1. **Go back to Rob Interview Hood**
2. **Click "Select Window"** button again
3. **Click "Retry"** in the modal
4. **You should now see all your windows!** 🎉

---

## 🤔 Troubleshooting

### **Issue: Terminal is not in the list**

**Solution:**
- Run the window selector once
- macOS will add Terminal to the list automatically
- Refresh System Settings if needed

### **Issue: Still no windows after enabling**

**Solution:**
1. Close Rob Interview Hood completely
2. Restart: `npm run tauri:dev`
3. Try again

### **Issue: I enabled it but still getting errors**

**Solution:**
- Make sure the toggle is **ON** (blue/green)
- Try disabling and re-enabling
- Restart your Mac (last resort)

---

## 🎯 For Production App

When you build the production app (`npm run tauri:build`), you'll need to enable:
- **"Rob Interview Hood"** instead of Terminal
- It will appear in the list after first run

---

## 🔒 What Does Accessibility Permission Allow?

### **What the app CAN do:**
- ✅ List window titles and app names
- ✅ Get window IDs for capturing

### **What the app CANNOT do:**
- ❌ Control other apps
- ❌ Read content from other windows
- ❌ Simulate keyboard/mouse input
- ❌ Access your files

**This permission is ONLY used to enumerate windows.** It's safe! 🛡️

---

## 🎉 You're All Set!

Once permissions are granted, you'll be able to:
1. See all your open windows
2. Search for specific windows
3. Select which window to capture
4. Use Rob Interview Hood for your interviews!

**Happy interviewing!** 🚀

