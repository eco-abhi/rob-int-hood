import { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { 
  Mic, 
  MicOff, 
  MonitorUp, 
  MonitorOff, 
  Brain, 
  Minimize2,
  Settings,
  MessageSquare,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import TranscriptPanel from "./components/TranscriptPanel";
import SuggestionsPanel from "./components/SuggestionsPanel";
import SettingsModal from "./components/SettingsModal";
import PermissionHelper from "./components/PermissionHelper";
import WindowSelector from "./components/WindowSelector";
import ErrorDialog from "./components/ErrorDialog";

interface TranscriptEvent {
  text: string;
  timestamp: number;
}

interface SuggestionEvent {
  suggestion: string;
  confidence: number;
  timestamp?: number;
  questionIndex?: number;
}

function App() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptEvent[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestionEvent[]>([]);
  const [isMinimized, setIsMinimized] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showWindowSelector, setShowWindowSelector] = useState(false);
  const [selectedWindowId, setSelectedWindowId] = useState<string | null>(null);
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [manualInput, setManualInput] = useState("");
  const [interviewContext, setInterviewContext] = useState("");
  const [isContextExpanded, setIsContextExpanded] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [analyzedQuestions, setAnalyzedQuestions] = useState<Set<number>>(new Set());
  const [checkedTranscripts, setCheckedTranscripts] = useState<Set<number>>(new Set());
  const [checkedSuggestions, setCheckedSuggestions] = useState<Set<number>>(new Set());
  
  // Use ref to avoid stale closure in event listener
  const currentQuestionIndexRef = useRef(0);

  useEffect(() => {
    // Load API key and context from storage
    invoke<string>("get_api_key").then((key) => {
      console.log("Loaded API key from storage:", key ? "YES (length: " + key.length + ")" : "NO");
      if (key) setGeminiApiKey(key);
    }).catch((error) => {
      console.error("Failed to load API key:", error);
    });

    // Load interview context from localStorage
    const savedContext = localStorage.getItem("interview_context");
    if (savedContext) {
      setInterviewContext(savedContext);
      console.log("Loaded interview context:", savedContext);
    }

    // Load context expanded state
    const savedExpanded = localStorage.getItem("context_expanded");
    if (savedExpanded !== null) {
      setIsContextExpanded(savedExpanded === "true");
    }

    // Listen for transcript events
    const transcriptUnlisten = listen<TranscriptEvent>("transcript", (event) => {
      console.log("📝 Received transcript event:", event.payload);
      setTranscript((prev) => [...prev, event.payload]);
    });

    // Listen for suggestion events
    const suggestionUnlisten = listen<SuggestionEvent>("suggestion", (event) => {
      console.log("Received suggestion event:", event.payload);
      console.log("Using question index from ref:", currentQuestionIndexRef.current);
      setSuggestions((prev) => {
        console.log("Current suggestions:", prev.length);
        // Add timestamp and use the currentQuestionIndexRef to avoid stale closure
        const newSuggestion = {
          ...event.payload,
          timestamp: Date.now(),
          questionIndex: currentQuestionIndexRef.current
        };
        const newSuggestions = [...prev, newSuggestion];
        console.log("New suggestions count:", newSuggestions.length);
        return newSuggestions;
      });
    });

    // Listen for processing state
    const processingUnlisten = listen<boolean>("processing", (event) => {
      setIsProcessing(event.payload);
    });

    return () => {
      transcriptUnlisten.then((fn) => fn());
      suggestionUnlisten.then((fn) => fn());
      processingUnlisten.then((fn) => fn());
    };
  }, []);

  const toggleRecording = async () => {
    try {
      console.log("🎤 Toggle recording clicked, current state:", isListening);
      if (isListening) {
        console.log("🛑 Stopping Whisper...");
        await invoke("stop_whisper_speech");
        setIsListening(false);
        console.log("✅ Whisper stopped");
      } else {
        console.log("▶️ Starting Whisper...");
        await invoke("start_whisper_speech");
        setIsListening(true);
        console.log("✅ Whisper started");
      }
    } catch (error) {
      console.error("❌ Error toggling recording:", error);
      alert(`Error: ${error}`);
      setIsListening(false);
    }
  };

  const toggleCapture = async () => {
    try {
      if (isCapturing) {
        await invoke("stop_screen_capture");
        setIsCapturing(false);
        setSelectedWindowId(null);
      } else {
        // Show window selector first
        setShowWindowSelector(true);
      }
    } catch (error) {
      console.error("Error toggling capture:", error);
      const errorMsg = String(error);
      
      if (errorMsg.includes("permission") || errorMsg.includes("denied")) {
        alert("⚠️ Screen Recording Permission Required\n\nPlease grant screen recording permission:\n\n1. Open System Settings\n2. Go to Privacy & Security → Screen Recording\n3. Enable 'Rob Interview Hood'\n4. Restart the app");
      } else {
        alert(`Error: ${error}`);
      }
    }
  };

  const handleWindowSelected = async (windowId: string) => {
    try {
      // Start screen capture after window is selected
      await invoke("start_screen_capture");
      setIsCapturing(true);
      setSelectedWindowId(windowId);
      console.log(`Screen capture started for window ID: ${windowId}`);
    } catch (error) {
      console.error("Error starting capture:", error);
      const errorMsg = String(error);
      
      if (errorMsg.includes("permission") || errorMsg.includes("denied")) {
        alert("⚠️ Screen Recording Permission Required\n\nPlease grant screen recording permission:\n\n1. Open System Settings\n2. Go to Privacy & Security → Screen Recording\n3. Enable 'Rob Interview Hood'\n4. Restart the app");
      } else {
        alert(`Error: ${error}`);
      }
    }
  };

  const analyzeWithAI = async () => {
    console.log("Analyze clicked!");
    console.log("API Key exists:", !!geminiApiKey);
    console.log("Transcript length:", transcript.length);
    
    if (!geminiApiKey) {
      alert("Please set your Gemini API key in settings");
      setShowSettings(true);
      return;
    }

    if (transcript.length === 0) {
      alert("No transcript available. Type a question in the text box above and click 'Add Question' first!");
      return;
    }

    // Find unanalyzed questions
    const unanalyzedIndices = transcript
      .map((_, index) => index)
      .filter(index => !analyzedQuestions.has(index));

    if (unanalyzedIndices.length === 0) {
      alert("All questions have been analyzed! Add a new question to continue.");
      return;
    }

    console.log("Unanalyzed question indices:", unanalyzedIndices);

    try {
      setIsProcessing(true);
      
      // Build context from checked items
      let additionalContext = "";
      
      // Add checked questions as context
      if (checkedTranscripts.size > 0) {
        const checkedQuestionsText = Array.from(checkedTranscripts)
          .sort((a, b) => a - b)
          .map(idx => `Q${idx + 1}: ${transcript[idx].text}`)
          .join("\n");
        additionalContext += `\n\nPrevious Questions for Context:\n${checkedQuestionsText}`;
      }
      
      // Add checked suggestions as context
      if (checkedSuggestions.size > 0) {
        const checkedSuggestionsText = Array.from(checkedSuggestions)
          .sort((a, b) => a - b)
          .map(idx => suggestions[idx]?.suggestion || "")
          .filter(text => text.length > 0)
          .join("\n");
        if (checkedSuggestionsText) {
          additionalContext += `\n\nPrevious Answers for Context:\n${checkedSuggestionsText}`;
        }
      }
      
      const fullContext = interviewContext + additionalContext;
      console.log("Full context with checked items:", fullContext);
      
      // Analyze each unanalyzed question separately
      for (const questionIndex of unanalyzedIndices) {
        const questionText = transcript[questionIndex].text;
        console.log(`Analyzing Q${questionIndex + 1}:`, questionText);
        
        // Update the ref for this question
        currentQuestionIndexRef.current = questionIndex;
        
        console.log("Calling analyze_with_gemini...");
        const result = await invoke("analyze_with_gemini", {
          transcript: questionText,
          apiKey: geminiApiKey,
          context: fullContext
        });
        console.log("Gemini response received:", result);
        
        // Mark this question as analyzed
        setAnalyzedQuestions(prev => new Set([...prev, questionIndex]));
        
        // Small delay between requests to avoid rate limiting
        if (unanalyzedIndices.indexOf(questionIndex) < unanalyzedIndices.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      // Wait a moment for events to arrive
      setTimeout(() => {
        console.log("Final suggestions count:", suggestions.length);
      }, 1000);
    } catch (error) {
      console.error("Error analyzing with AI:", error);
      setApiError(String(error));
    } finally {
      setIsProcessing(false);
    }
  };

  // Add test transcript entry (for testing purposes)
  const addTestTranscript = () => {
    setTranscript(prev => [...prev, {
      text: "What is the time complexity of a binary search algorithm?",
      timestamp: Date.now()
    }]);
  };

  // Split text into separate questions
  const splitIntoQuestions = (text: string): string[] => {
    // Split by question marks, line breaks, or multiple periods
    const questions = text
      .split(/[?\n]+/)  // Split on ? or newlines
      .map(q => q.trim())
      .filter(q => q.length > 0)
      .map(q => q.endsWith('?') ? q : q + '?');  // Add ? if missing
    
    console.log("Split questions:", questions);
    return questions;
  };

  // Add manual input (with automatic question splitting)
  const addManualTranscript = () => {
    if (!manualInput.trim()) {
      alert("Please enter a question first");
      return;
    }
    
    const questions = splitIntoQuestions(manualInput.trim());
    const timestamp = Date.now();
    
    setTranscript(prev => [
      ...prev,
      ...questions.map((q, idx) => ({
        text: q,
        timestamp: timestamp + idx  // Slightly different timestamps
      }))
    ]);
    
    setManualInput("");
    console.log(`Added ${questions.length} questions to transcript`);
  };

  const saveApiKey = async (key: string) => {
    try {
      await invoke("save_api_key", { key });
      setGeminiApiKey(key);
    } catch (error) {
      console.error("Error saving API key:", error);
    }
  };

  // Toggle transcript checkbox
  const toggleTranscriptCheck = (index: number) => {
    setCheckedTranscripts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  // Toggle suggestion checkbox
  const toggleSuggestionCheck = (index: number) => {
    setCheckedSuggestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const handleContextChange = (context: string) => {
    setInterviewContext(context);
    localStorage.setItem("interview_context", context);
    console.log("Saved interview context:", context);
  };

  const toggleContextExpanded = () => {
    const newState = !isContextExpanded;
    setIsContextExpanded(newState);
    localStorage.setItem("context_expanded", String(newState));
  };

  if (isMinimized) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-transparent">
        <button
          onClick={() => setIsMinimized(false)}
          className="bg-rob-primary/90 backdrop-blur-sm hover:bg-rob-primary text-white p-3 rounded-full shadow-lg transition-all"
        >
          <MessageSquare size={24} />
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-900/50 backdrop-blur-sm border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-rob-primary to-purple-700 rounded-lg flex items-center justify-center">
            <Brain size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold">Rob-int-hood</h1>
            <p className="text-xs text-gray-400">Your McKinsey Co-Pilot 🎯 State-Based Case Analysis</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            title="Settings"
          >
            <Settings size={20} />
          </button>
          <button
            onClick={() => setIsMinimized(true)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            title="Minimize"
          >
            <Minimize2 size={20} />
          </button>
        </div>
      </div>

      {/* Interview Context Banner - Collapsible */}
      <div className="bg-gray-900/30 border-b border-gray-700">
        {/* Header - Always Visible */}
        <button
          onClick={toggleContextExpanded}
          className="w-full px-4 py-2 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-300">
              📋 Case Background (Ground Truth)
            </span>
            {interviewContext && !isContextExpanded && (
              <span className="text-xs text-gray-500 truncate max-w-md">
                - {interviewContext.split('\n')[0]}
              </span>
            )}
          </div>
          {isContextExpanded ? (
            <ChevronUp size={16} className="text-gray-400" />
          ) : (
            <ChevronDown size={16} className="text-gray-400" />
          )}
        </button>

        {/* Expandable Content */}
        {isContextExpanded && (
          <div className="px-4 pb-3 pt-1">
            <div className="flex items-center gap-2">
              <textarea
                value={interviewContext}
                onChange={(e) => handleContextChange(e.target.value)}
                placeholder="CASE BACKGROUND (Ground Truth):&#10;Company: [Name/Industry]&#10;Problem: [e.g., Profitability down 20%]&#10;Exhibits: [Key data points]&#10;Frameworks: [e.g., Porter's 5 Forces, MECE]"
                rows={4}
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-rob-primary resize-none font-mono"
              />
              {interviewContext && (
                <button
                  onClick={() => handleContextChange("")}
                  className="px-3 py-1.5 text-xs text-gray-400 hover:text-white transition-colors"
                  title="Clear context"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="mt-2 p-2 bg-gray-800/50 rounded border border-gray-700">
              <p className="text-xs text-gray-400 mb-1">
                💡 <strong className="text-gray-300">State-Based Prompting:</strong> The AI will use this as "Ground Truth" throughout your session.
              </p>
              <p className="text-xs text-gray-500">
                • Include: Company, Problem, Key Data, Frameworks<br/>
                • The AI acts as your Senior Engagement Manager co-pilot<br/>
                • Responses will include: Synthesis, Answer, Calculations, Frameworks, Pitfalls
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Transcript */}
        <div className="flex-1 flex flex-col border-r border-gray-700">
          <TranscriptPanel 
            transcript={transcript}
            checkedItems={checkedTranscripts}
            onToggleCheck={toggleTranscriptCheck}
          />
        </div>

        {/* Right Panel - Suggestions */}
        <div className="w-96 flex flex-col">
          <SuggestionsPanel 
            suggestions={suggestions} 
            isProcessing={isProcessing}
            checkedItems={checkedSuggestions}
            onToggleCheck={toggleSuggestionCheck}
          />
        </div>
      </div>

      {/* Control Bar */}
      <div className="p-4 bg-gray-900/50 backdrop-blur-sm border-t border-gray-700">
        {/* Manual Input Section */}
        <div className="mb-4 flex gap-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addManualTranscript()}
            placeholder="Type an interview question here to test the AI..."
            className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-rob-primary text-white placeholder-gray-500"
          />
          <button
            onClick={addManualTranscript}
            className="px-6 py-2 bg-rob-primary hover:bg-purple-700 rounded-lg font-semibold transition-all"
          >
            Add Question
          </button>
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            onClick={toggleRecording}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
              isListening
                ? "bg-red-600 hover:bg-red-700 animate-pulse"
                : "bg-rob-primary hover:bg-purple-700"
            }`}
            title="Whisper Tiny + CoreML for speech recognition"
          >
            {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            {isListening ? "🔴 Stop Whisper" : "🧠 Start Whisper"}
          </button>
          
          {isListening && (
            <div className="flex items-center gap-2 text-sm text-green-400">
              <span className="animate-pulse">●</span>
              <span>Whisper is listening...</span>
            </div>
          )}

          <button
            onClick={toggleCapture}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
              isCapturing
                ? "bg-red-600 hover:bg-red-700"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
            title={isCapturing && selectedWindowId ? "Currently capturing selected window" : "Select a window to capture"}
          >
            {isCapturing ? <MonitorOff size={20} /> : <MonitorUp size={20} />}
            {isCapturing ? "Stop Capture" : "Select Window"}
          </button>

          <button
            onClick={analyzeWithAI}
            disabled={isProcessing || transcript.length === 0}
            className="flex items-center gap-2 px-6 py-3 rounded-lg font-semibold bg-rob-secondary hover:bg-green-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Brain size={20} />
            {isProcessing ? "Analyzing..." : "Analyze with AI"}
          </button>

          <button
            onClick={addTestTranscript}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-gray-700 hover:bg-gray-600 transition-all text-sm"
            title="Add a test question to try the AI feature"
          >
            Add Test Question
          </button>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          apiKey={geminiApiKey}
          onSave={saveApiKey}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Window Selector */}
      {showWindowSelector && (
        <WindowSelector
          onSelect={handleWindowSelected}
          onClose={() => setShowWindowSelector(false)}
        />
      )}
      
      {/* Permission Helper */}
      <PermissionHelper />

      {/* Error Dialog */}
      <ErrorDialog
        error={apiError}
        onClose={() => setApiError(null)}
      />
    </div>
  );
}

export default App;

