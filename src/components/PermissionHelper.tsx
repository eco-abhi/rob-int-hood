import { useState, useEffect } from "react";
import { Shield, Mic, CheckCircle, XCircle } from "lucide-react";

export default function PermissionHelper() {
  const [micPermission, setMicPermission] = useState<'prompt' | 'granted' | 'denied' | 'checking'>('checking');
  const [showHelper, setShowHelper] = useState(false);

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    try {
      const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      setMicPermission(result.state);
      
      if (result.state === 'prompt' || result.state === 'denied') {
        setShowHelper(true);
      }
      
      // Listen for permission changes
      result.onchange = () => {
        setMicPermission(result.state);
        if (result.state === 'granted') {
          setShowHelper(false);
        }
      };
    } catch (error) {
      console.log('Permission API not available, will request on first use');
      setMicPermission('prompt');
    }
  };

  const requestPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('✅ Microphone permission granted!');
      setMicPermission('granted');
      setShowHelper(false);
      
      // Stop the stream
      stream.getTracks().forEach(track => track.stop());
      
      alert('✅ Microphone access granted!\n\nYou can now click "Start Recording" to begin transcription.');
    } catch (error) {
      console.error('Permission denied:', error);
      setMicPermission('denied');
      alert('❌ Microphone access denied.\n\nPlease follow these steps:\n\n1. Open System Settings\n2. Go to Privacy & Security → Microphone\n3. Enable access for "Rob Interview Hood"\n4. Restart the app');
    }
  };

  if (!showHelper) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg p-6 border border-gray-700">
        <div className="flex items-center gap-3 mb-4">
          <Shield size={32} className="text-yellow-500" />
          <h2 className="text-2xl font-bold">Microphone Permission Required</h2>
        </div>

        <div className="space-y-4">
          <p className="text-gray-300">
            Rob-int-hood needs access to your microphone to transcribe speech in real-time.
          </p>

          <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
            <div className="flex items-center gap-3 mb-2">
              <Mic size={20} className="text-rob-primary" />
              <span className="font-semibold">Current Status:</span>
              {micPermission === 'granted' && (
                <span className="flex items-center gap-1 text-green-500">
                  <CheckCircle size={16} /> Granted
                </span>
              )}
              {micPermission === 'denied' && (
                <span className="flex items-center gap-1 text-red-500">
                  <XCircle size={16} /> Denied
                </span>
              )}
              {micPermission === 'prompt' && (
                <span className="text-yellow-500">Not Set</span>
              )}
            </div>
          </div>

          {micPermission === 'denied' && (
            <div className="bg-red-900/20 border border-red-700/50 rounded-lg p-4">
              <p className="text-red-200 text-sm">
                <strong>Permission Denied!</strong><br/>
                Please enable microphone access in System Settings:
              </p>
              <ol className="text-sm text-red-200 mt-2 ml-4 space-y-1">
                <li>1. Open System Settings ( → System Settings)</li>
                <li>2. Go to Privacy & Security → Microphone</li>
                <li>3. Enable "Rob Interview Hood"</li>
                <li>4. Restart the app</li>
              </ol>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={requestPermission}
              className="flex-1 px-6 py-3 bg-rob-primary hover:bg-purple-700 rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
            >
              <Mic size={20} />
              Grant Microphone Access
            </button>
            
            <button
              onClick={() => setShowHelper(false)}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-all"
            >
              Later
            </button>
          </div>

          <p className="text-xs text-gray-500 text-center">
            Your audio is processed by Google's Web Speech API.
          </p>
        </div>
      </div>
    </div>
  );
}

