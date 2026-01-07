import { AlertCircle, Clock, X } from "lucide-react";
import { useEffect, useState } from "react";

interface ErrorDialogProps {
  error: string | null;
  onClose: () => void;
}

export default function ErrorDialog({ error, onClose }: ErrorDialogProps) {
  const [countdown, setCountdown] = useState<number | null>(null);

  useEffect(() => {
    if (!error) return;

    // Extract retry delay from error message (e.g., "retry in 28s" or "retry in 28.069895417s")
    const retryMatch = error.match(/retry in ([\d.]+)s/i);
    if (retryMatch) {
      const seconds = Math.ceil(parseFloat(retryMatch[1]));
      setCountdown(seconds);

      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(interval);
            return null;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [error]);

  if (!error) return null;

  // Parse error type
  const isRateLimit = error.includes("429") || error.toLowerCase().includes("quota") || error.toLowerCase().includes("rate limit");
  const isAuthError = error.includes("401") || error.includes("403") || error.toLowerCase().includes("unauthorized");
  const isBadRequest = error.includes("400") || error.toLowerCase().includes("bad request");

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border-2 border-red-500/50 rounded-xl shadow-2xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="text-red-500" size={24} />
            <h3 className="text-lg font-semibold text-white">
              {isRateLimit ? "Rate Limit Exceeded" : isAuthError ? "Authentication Error" : "Error"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          {/* Main error message */}
          <div className="text-sm text-gray-300 leading-relaxed">
            {isRateLimit && (
              <div className="mb-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <p className="font-semibold text-yellow-400 mb-1">⚠️ Too Many Requests</p>
                <p className="text-gray-300">
                  You've hit the Gemini API free tier limit (20 requests per day per model).
                </p>
              </div>
            )}
            
            {isAuthError && (
              <div className="mb-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="font-semibold text-red-400 mb-1">🔒 Invalid API Key</p>
                <p className="text-gray-300">
                  Please check your Gemini API key in Settings.
                </p>
              </div>
            )}

            {isBadRequest && (
              <div className="mb-3 p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                <p className="font-semibold text-orange-400 mb-1">⚠️ Bad Request</p>
                <p className="text-gray-300">
                  The input may be too long or invalid. Try with a shorter question.
                </p>
              </div>
            )}

            {/* Countdown timer */}
            {countdown !== null && (
              <div className="flex items-center gap-2 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                <Clock className="text-blue-400 animate-pulse" size={18} />
                <div className="flex-1">
                  <p className="text-blue-400 font-semibold">Please wait {countdown} seconds</p>
                  <p className="text-gray-400 text-xs">Then you can try again</p>
                </div>
              </div>
            )}

            {/* Technical details (collapsible) */}
            <details className="mt-3">
              <summary className="text-xs text-gray-500 cursor-pointer hover:text-gray-400">
                Show technical details
              </summary>
              <pre className="mt-2 p-2 bg-gray-900 rounded text-xs text-gray-400 overflow-auto max-h-40">
                {error}
              </pre>
            </details>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Close
            </button>
            {isRateLimit && (
              <a
                href="https://ai.google.dev/gemini-api/docs/rate-limits"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors text-center"
              >
                Learn More
              </a>
            )}
            {isAuthError && (
              <button
                onClick={() => {
                  onClose();
                  // This would need to be passed as a prop or use a context
                  // For now, user can click the settings gear
                }}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
              >
                Open Settings
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

