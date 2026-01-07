import { useEffect, useRef } from "react";
import { MessageSquare, Clock } from "lucide-react";

interface TranscriptEvent {
  text: string;
  timestamp: number;
}

interface TranscriptPanelProps {
  transcript: TranscriptEvent[];
  checkedItems: Set<number>;
  onToggleCheck: (index: number) => void;
}

export default function TranscriptPanel({ transcript, checkedItems, onToggleCheck }: TranscriptPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Color palette for question boxes (cycles through)
  const questionColors = [
    { border: 'border-blue-500/50', bg: 'bg-blue-500/10', text: 'text-blue-400', badge: 'bg-blue-500/20' },
    { border: 'border-purple-500/50', bg: 'bg-purple-500/10', text: 'text-purple-400', badge: 'bg-purple-500/20' },
    { border: 'border-emerald-500/50', bg: 'bg-emerald-500/10', text: 'text-emerald-400', badge: 'bg-emerald-500/20' },
    { border: 'border-orange-500/50', bg: 'bg-orange-500/10', text: 'text-orange-400', badge: 'bg-orange-500/20' },
    { border: 'border-pink-500/50', bg: 'bg-pink-500/10', text: 'text-pink-400', badge: 'bg-pink-500/20' },
    { border: 'border-cyan-500/50', bg: 'bg-cyan-500/10', text: 'text-cyan-400', badge: 'bg-cyan-500/20' },
  ];

  const getQuestionColor = (index: number) => {
    return questionColors[index % questionColors.length];
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <MessageSquare size={20} className="text-rob-primary" />
          <h2 className="text-lg font-semibold">Live Transcript</h2>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {transcript.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <MessageSquare size={48} className="mb-4 opacity-50" />
            <p className="text-lg">No transcript yet</p>
            <p className="text-sm">Click "Start Recording" to begin</p>
          </div>
        ) : (
          transcript.map((item, index) => {
            const colors = getQuestionColor(index);
            const isChecked = checkedItems.has(index);
            return (
              <div
                key={index}
                className={`backdrop-blur-sm p-3 rounded-lg border-2 transition-all ${colors.bg} ${colors.border} hover:border-opacity-100`}
              >
                <div className="flex items-start gap-3">
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleCheck(index)}
                    className={`mt-1 w-4 h-4 rounded cursor-pointer ${colors.text} focus:ring-2 focus:ring-offset-0`}
                    style={{ accentColor: colors.text }}
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <Clock size={14} />
                        <span>{formatTime(item.timestamp)}</span>
                      </div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${colors.text} ${colors.badge}`}>
                        Q{index + 1}
                      </span>
                    </div>
                    <p className="text-gray-200">{item.text}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

