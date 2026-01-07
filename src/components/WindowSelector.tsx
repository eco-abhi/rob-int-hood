import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { X, Monitor, Search } from "lucide-react";

interface WindowInfo {
  id: string;
  title: string;
  owner: string;
}

interface WindowSelectorProps {
  onSelect: (windowId: string) => void;
  onClose: () => void;
}

export default function WindowSelector({ onSelect, onClose }: WindowSelectorProps) {
  const [windows, setWindows] = useState<WindowInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadWindows();
  }, []);

  const loadWindows = async () => {
    try {
      setLoading(true);
      setError(null);
      const windowList = await invoke<WindowInfo[]>("list_windows");
      console.log("Available windows:", windowList);
      setWindows(windowList);
    } catch (err) {
      console.error("Error loading windows:", err);
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSelectWindow = async (windowId: string, title: string) => {
    try {
      await invoke("select_capture_window", { windowId });
      console.log(`Selected window: ${title} (ID: ${windowId})`);
      onSelect(windowId);
      onClose();
    } catch (err) {
      console.error("Error selecting window:", err);
      alert(`Failed to select window: ${err}`);
    }
  };

  const filteredWindows = windows.filter((win) => {
    const search = searchTerm.toLowerCase();
    return (
      win.title.toLowerCase().includes(search) ||
      win.owner.toLowerCase().includes(search)
    );
  });

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col border border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <Monitor className="text-rob-primary" size={24} />
            <div>
              <h2 className="text-xl font-bold text-white">Select Window to Capture</h2>
              <p className="text-sm text-gray-400 mt-1">
                Choose which window to capture for Rob-int-hood
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-700">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by window title or app name..."
              className="w-full pl-10 pr-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-rob-primary"
            />
          </div>
        </div>

        {/* Window List */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-gray-400">Loading windows...</div>
            </div>
          )}

          {error && (
            <div className="bg-red-900/20 border border-red-700 rounded-lg p-4">
              <p className="text-red-400 font-semibold mb-2">Error loading windows</p>
              <p className="text-sm text-red-300">{error}</p>
              <button
                onClick={loadWindows}
                className="mt-3 px-4 py-2 bg-red-700 hover:bg-red-600 rounded-lg text-white text-sm transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && filteredWindows.length === 0 && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center max-w-md">
                <Monitor className="mx-auto mb-3 text-gray-600" size={48} />
                {searchTerm ? (
                  <p className="text-gray-400">No windows match your search</p>
                ) : (
                  <div className="space-y-3">
                    <p className="text-gray-400 font-semibold">No windows found</p>
                    <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-4 text-left">
                      <p className="text-yellow-400 font-semibold mb-2">⚠️ Permission Required</p>
                      <p className="text-sm text-yellow-300 mb-3">
                        The app needs Accessibility permission to list windows.
                      </p>
                      <ol className="text-xs text-yellow-200 space-y-1 list-decimal list-inside">
                        <li>Open System Settings</li>
                        <li>Go to Privacy & Security → Accessibility</li>
                        <li>Enable "Terminal" or "Rob Interview Hood"</li>
                        <li>Click Retry below</li>
                      </ol>
                    </div>
                    <button
                      onClick={loadWindows}
                      className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 rounded-lg text-white text-sm transition-colors"
                    >
                      Retry
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {!loading && !error && filteredWindows.length > 0 && (
            <div className="space-y-2">
              {filteredWindows.map((window) => (
                <button
                  key={window.id}
                  onClick={() => handleSelectWindow(window.id, window.title)}
                  className="w-full p-4 bg-gray-900 hover:bg-gray-700 border border-gray-700 hover:border-rob-primary rounded-lg transition-all text-left group"
                >
                  <div className="flex items-start gap-3">
                    <Monitor
                      className="mt-1 text-gray-400 group-hover:text-rob-primary transition-colors"
                      size={20}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-white truncate">
                        {window.title || "(Untitled)"}
                      </h3>
                      <p className="text-sm text-gray-400 mt-1">{window.owner}</p>
                      <p className="text-xs text-gray-600 mt-1 font-mono">
                        ID: {window.id}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 bg-gray-900/50">
          <div className="flex items-start gap-2 text-sm text-gray-400">
            <span className="text-yellow-500 font-bold">💡</span>
            <div>
              <strong className="text-yellow-400">Tip:</strong> Select your Zoom window to only
              capture interview content. The selected window will be captured when you click
              "Analyze with AI".
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

