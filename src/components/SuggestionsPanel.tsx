import { Lightbulb, Loader2, Sparkles } from "lucide-react";

interface SuggestionEvent {
  suggestion: string;
  confidence: number;
  timestamp?: number;
  questionIndex?: number;
}

interface SuggestionsPanelProps {
  suggestions: SuggestionEvent[];
  isProcessing: boolean;
  checkedItems: Set<number>;
  onToggleCheck: (index: number) => void;
}

export default function SuggestionsPanel({ suggestions, isProcessing, checkedItems, onToggleCheck }: SuggestionsPanelProps) {
  console.log("SuggestionsPanel rendering with", suggestions.length, "suggestions");
  console.log("Is processing:", isProcessing);

  // Color palette matching TranscriptPanel
  const questionColors = [
    { border: 'border-blue-500/50', bg: 'bg-blue-500/10', text: 'text-blue-400', badge: 'bg-blue-500/20', accent: 'bg-blue-500' },
    { border: 'border-purple-500/50', bg: 'bg-purple-500/10', text: 'text-purple-400', badge: 'bg-purple-500/20', accent: 'bg-purple-500' },
    { border: 'border-emerald-500/50', bg: 'bg-emerald-500/10', text: 'text-emerald-400', badge: 'bg-emerald-500/20', accent: 'bg-emerald-500' },
    { border: 'border-orange-500/50', bg: 'bg-orange-500/10', text: 'text-orange-400', badge: 'bg-orange-500/20', accent: 'bg-orange-500' },
    { border: 'border-pink-500/50', bg: 'bg-pink-500/10', text: 'text-pink-400', badge: 'bg-pink-500/20', accent: 'bg-pink-500' },
    { border: 'border-cyan-500/50', bg: 'bg-cyan-500/10', text: 'text-cyan-400', badge: 'bg-cyan-500/20', accent: 'bg-cyan-500' },
  ];

  const getQuestionColor = (index: number) => {
    return questionColors[index % questionColors.length];
  };

  // Group suggestions by question index and reverse to show latest first
  const groupedSuggestions = suggestions.reduce((acc, suggestion) => {
    const index = suggestion.questionIndex ?? 0;
    if (!acc[index]) {
      acc[index] = [];
    }
    acc[index].push(suggestion);
    return acc;
  }, {} as Record<number, SuggestionEvent[]>);

  // Get question indices in reverse order (latest first)
  const questionIndices = Object.keys(groupedSuggestions)
    .map(Number)
    .sort((a, b) => b - a);

  console.log("Question indices (sorted latest first):", questionIndices);
  console.log("Grouped suggestions:", groupedSuggestions);

  return (
    <div className="flex flex-col h-full bg-gray-900/50">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <Sparkles className="text-rob-secondary" size={20} />
          <h2 className="font-semibold text-white">AI Answers</h2>
        </div>
      </div>

      {/* Suggestions List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isProcessing && (
          <div className="flex items-center justify-center py-8">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="animate-spin text-rob-primary" size={32} />
              <p className="text-sm text-gray-400">Analyzing with AI...</p>
            </div>
          </div>
        )}

        {!isProcessing && suggestions.length === 0 && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Lightbulb className="mx-auto mb-3 text-gray-600" size={48} />
              <p className="text-gray-400 text-sm">
                No answers yet
              </p>
              <p className="text-gray-500 text-xs mt-2">
                Add a question and click<br />"Analyze with AI"
              </p>
            </div>
          </div>
        )}

        {!isProcessing && questionIndices.length > 0 && (
          <div className="space-y-6">
            {questionIndices.map((questionIndex) => {
              const colors = getQuestionColor(questionIndex);
              return (
                <div key={questionIndex} className="space-y-3">
                  {/* Question Number Header */}
                  <div className={`flex items-center gap-2 pb-2 border-b-2 ${colors.border}`}>
                    <span className={`text-sm font-bold px-2 py-1 rounded ${colors.text} ${colors.badge}`}>
                      Q{questionIndex + 1}
                    </span>
                    <span className="text-xs text-gray-500">
                      {groupedSuggestions[questionIndex].length} key points
                    </span>
                  </div>

                  {/* Suggestions for this question */}
                  {groupedSuggestions[questionIndex].map((suggestion, idx) => {
                    // Find global index of this suggestion
                    const globalIndex = suggestions.findIndex(s => 
                      s.suggestion === suggestion.suggestion && 
                      s.timestamp === suggestion.timestamp
                    );
                    const isChecked = checkedItems.has(globalIndex);
                    
                    return (
                      <div
                        key={`${questionIndex}-${idx}`}
                        className={`border-2 rounded-lg p-4 transition-all ${colors.bg} ${colors.border} hover:border-opacity-100`}
                      >
                        <div className="flex items-start gap-3">
                          {/* Checkbox */}
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => onToggleCheck(globalIndex)}
                            className={`mt-1 w-4 h-4 rounded cursor-pointer focus:ring-2 focus:ring-offset-0`}
                            style={{ accentColor: colors.text }}
                          />
                          
                          <div className="flex-shrink-0 mt-1">
                            <div className={`w-6 h-6 rounded-full ${colors.badge} flex items-center justify-center`}>
                              <Lightbulb size={14} className={colors.text} />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-200 leading-relaxed">
                              {suggestion.suggestion}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <div className="flex items-center gap-1">
                                <div className="h-1.5 w-24 bg-gray-700 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all ${colors.accent}`}
                                    style={{ width: `${suggestion.confidence * 100}%` }}
                                  />
                                </div>
                                <span className={`text-xs ${colors.text}`}>
                                  {Math.round(suggestion.confidence * 100)}%
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Stats */}
      {suggestions.length > 0 && !isProcessing && (
        <div className="p-3 border-t border-gray-700 bg-gray-900/50">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Total: {suggestions.length} key points</span>
            <span>{questionIndices.length} questions analyzed</span>
          </div>
        </div>
      )}
    </div>
  );
}
