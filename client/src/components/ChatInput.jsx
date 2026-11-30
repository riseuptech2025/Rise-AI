import { useEffect, useRef } from 'react';
import { ArrowUp, Globe, Sparkles, Square } from 'lucide-react';

export default function ChatInput({
  value,
  onChange,
  onSend,
  onStop,
  loading,
  webSearch,
  setWebSearch,
}) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 140)}px`;
  }, [value]);

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (!loading) onSend();
    }
  };

  return (
    <div className="w-full">
      <div className="rounded-[22px] border border-slate-200 bg-white p-2.5 shadow-lg shadow-slate-200/60 transition-all focus-within:border-indigo-300 focus-within:shadow-indigo-100/70 sm:rounded-[25px] sm:p-4">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message Nexon AI..."
          rows={1}
          maxLength={4000}
          /* ✅ text-base (16px) राख्नुहोस् — iOS ले 16px भन्दा सानोमा auto-zoom गर्छ */
          className="min-h-[38px] max-h-36 w-full resize-none bg-transparent px-1.5 py-1.5 text-base leading-5 text-slate-800 outline-none placeholder:text-slate-400 sm:min-h-[42px] sm:max-h-40 sm:px-2 sm:py-2 sm:text-sm sm:leading-6"
        />

        <div className="mt-1.5 flex items-center justify-between gap-2 sm:mt-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setWebSearch(!webSearch)}
              className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition sm:gap-2 sm:rounded-xl sm:px-3 sm:py-2 sm:text-xs ${
                webSearch
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                  : 'bg-slate-50 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600'
              }`}
              title="Toggle web search"
            >
              <Globe size={14} />
              <span>Web</span>
              {webSearch && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
            </button>

            <span className="hidden items-center gap-1 px-2 text-[11px] text-slate-400 sm:flex">
              <Sparkles size={13} />
              AI Powered
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden text-[10px] text-slate-300 sm:block">
              {value.length}/4000
            </span>

            {loading ? (
              <button
                type="button"
                onClick={() => onStop()}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white transition hover:bg-red-600 sm:h-10 sm:w-10 sm:rounded-xl"
                title="Stop generating"
              >
                <Square size={14} fill="currentColor" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSend()}
                disabled={!value.trim()}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 sm:h-10 sm:w-10 sm:rounded-xl"
                title="Send message"
              >
                <ArrowUp size={18} />
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="mt-2 px-2 text-center text-[10px] text-slate-400 sm:mt-3">
        Nexon AI can make mistakes. Verify important information and sources.
      </p>
    </div>
  );
}