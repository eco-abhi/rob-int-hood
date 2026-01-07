# 🎯 Interview Context Feature

## Overview

Rob Interview Hood now supports **Interview Context** - a way to tell the AI what type of interview you're in so it can provide more relevant, domain-specific suggestions!

---

## 🎨 **What It Looks Like**

Right below the header, you'll see:

```
┌─────────────────────────────────────────────────────────┐
│ Interview Context: [Frontend React interview...      ] │
│ 💡 Add context to help AI provide more relevant...     │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 **How to Use**

### **Step 1: Set Your Context**

Before or during the interview, type in the context field:

**Examples:**
- `Frontend React interview`
- `Python Backend Engineer position`
- `System Design for Senior Role`
- `Machine Learning Engineer - NLP focus`
- `Full Stack JavaScript (MERN stack)`
- `DevOps and Cloud Infrastructure`
- `Mobile Development - iOS Swift`
- `Data Science - Python and ML`

### **Step 2: Interview Starts**

The context is automatically included with every AI analysis!

### **Step 3: Get Better Suggestions**

AI suggestions will be tailored to your specific domain.

---

## 🎯 **Example: How Context Changes Suggestions**

### **Without Context:**

**Question:** "What is a closure?"

**AI Suggestions:**
1. Explain that a closure is a function that has access to variables in its outer scope
2. Mention common use cases like callbacks and event handlers
3. Discuss memory implications

### **With Context: "Frontend React interview"**

**Question:** "What is a closure?"

**AI Suggestions:**
1. Explain closures in JavaScript and how they're used in React hooks (useState, useEffect)
2. Mention common React patterns like event handlers and callback functions that use closures
3. Discuss how closures relate to React component state and the importance of the dependency array

### **With Context: "Python Backend Engineer"**

**Question:** "What is a closure?"

**AI Suggestions:**
1. Explain closures in Python using nested functions and the nonlocal keyword
2. Mention decorators as a practical use case for closures in Python
3. Discuss how closures are used in factory functions and maintaining state

---

## 💾 **Persistence**

Your context is **automatically saved** in the browser's localStorage:
- ✅ Persists across app restarts
- ✅ No need to re-enter for each session
- ✅ Can be changed anytime during the interview
- ✅ Click "Clear" to remove

---

## 🎨 **UI Features**

### **Input Field:**
- 📝 Type freely - no character limit
- 🔍 Placeholder shows examples
- ⚡ Auto-saves as you type
- 🗑️ "Clear" button appears when context is set

### **Visual Feedback:**
- 💡 Helpful tip below the input
- 🎨 Styled to match the app theme
- 📱 Responsive design

---

## 🧠 **How It Works Technically**

### **Frontend:**
1. User types context in input field
2. Saved to `localStorage` immediately
3. Loaded on app startup
4. Sent to backend with every AI analysis

### **Backend:**
1. Receives context as optional parameter
2. Includes it in the Gemini prompt
3. AI generates domain-specific suggestions

### **Prompt Example:**

**Without Context:**
```
You are an AI interview assistant. Based on the following 
interview question, provide 2-3 helpful suggestions...

Question: What is a closure?
```

**With Context:**
```
You are an AI interview assistant. The interview is about: 
Frontend React interview

Based on the following interview question, provide 2-3 helpful 
suggestions relevant to this domain...

Question: What is a closure?
```

---

## 🎯 **Best Practices**

### **Be Specific:**
❌ Bad: "Software Engineer"
✅ Good: "Backend Python Engineer - Microservices"

### **Include Tech Stack:**
❌ Bad: "Frontend"
✅ Good: "Frontend React with TypeScript and Redux"

### **Mention Seniority:**
❌ Bad: "System Design"
✅ Good: "System Design for Senior/Staff Level"

### **Add Focus Areas:**
❌ Bad: "Data Science"
✅ Good: "Data Science - NLP and Deep Learning"

---

## 📊 **Context Examples by Role**

### **Frontend:**
- `Frontend React - Hooks and State Management`
- `Frontend Vue.js with TypeScript`
- `Angular Enterprise Applications`
- `Next.js and Server-Side Rendering`

### **Backend:**
- `Backend Node.js - Express and MongoDB`
- `Python Django REST APIs`
- `Java Spring Boot Microservices`
- `Go Backend - Distributed Systems`

### **Full Stack:**
- `Full Stack MERN (MongoDB, Express, React, Node)`
- `Full Stack Ruby on Rails`
- `Full Stack .NET Core`

### **Mobile:**
- `iOS Swift - UIKit and SwiftUI`
- `Android Kotlin - Jetpack Compose`
- `React Native Cross-Platform`
- `Flutter Mobile Development`

### **DevOps:**
- `DevOps - AWS and Kubernetes`
- `Cloud Infrastructure - GCP and Terraform`
- `CI/CD and Docker Containerization`

### **Data:**
- `Data Engineering - Spark and Airflow`
- `Machine Learning - PyTorch and TensorFlow`
- `Data Science - Statistical Analysis and ML`

### **System Design:**
- `System Design - Distributed Systems`
- `System Design - Scalability and Performance`
- `Architecture - Microservices and Event-Driven`

---

## 🔄 **Changing Context Mid-Interview**

You can change context anytime:

1. **Interview switches topics?** Update the context!
2. **Multiple rounds?** Change for each round
3. **Different interviewers?** Adjust as needed

**Example Flow:**
```
Round 1: "Frontend React - Component Design"
Round 2: "System Design - Scalability"
Round 3: "Behavioral - Leadership Experience"
```

---

## 🎁 **Benefits**

### **For You:**
- 🎯 More relevant suggestions
- 📚 Domain-specific terminology
- 💡 Better talking points
- ⚡ Faster preparation

### **For AI:**
- 🧠 Better understanding of your needs
- 🎨 Tailored responses
- 📊 Context-aware analysis
- 🚀 Higher quality suggestions

---

## 🐛 **Troubleshooting**

### **Issue: Context not being used**

**Check:**
1. Is the context field filled?
2. Check browser console - should log: `Saved interview context: ...`
3. Click "Analyze with AI" - should log: `Interview context: ...`

### **Issue: Context not persisting**

**Solution:**
- Context is saved in localStorage
- Check if browser allows localStorage
- Try clearing and re-entering

### **Issue: Suggestions still generic**

**Possible reasons:**
1. Context too vague - be more specific
2. Question too general - ask detailed questions
3. AI model limitation - try rephrasing

---

## 🎉 **Summary**

The Interview Context feature makes Rob Interview Hood:
- ✅ **Smarter** - Domain-aware suggestions
- ✅ **Faster** - No need to explain context each time
- ✅ **Better** - More relevant talking points
- ✅ **Flexible** - Change anytime

**Set your context and ace your interviews!** 🚀

