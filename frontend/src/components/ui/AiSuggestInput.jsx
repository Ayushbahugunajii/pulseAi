import { useState, useEffect, useRef } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { cx, toTitleCase } from "@/lib/utils";

export default function AiSuggestInput({
  value = "",
  onChange,
  onKeyDown,
  onEnter,
  placeholder = "",
  className = "",
  type = "card", // "card" | "list" | "board"
  context = "",
  isTextarea = false,
  autoFocus = false,
  rows = 2,
}) {
  const [suggestion, setSuggestion] = useState("");
  const inputRef = useRef(null);

  // Debounced fetch for suggestions
  useEffect(() => {
    const trimmed = String(value || "").trim();
    if (trimmed.length < 2) {
      setSuggestion("");
      return;
    }

    if (
      suggestion &&
      suggestion.toLowerCase().startsWith(trimmed.toLowerCase()) &&
      suggestion.toLowerCase() !== trimmed.toLowerCase()
    ) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await api.aiSuggest({ type, query: trimmed, context });
        if (res?.suggestion && res.suggestion.toLowerCase() !== trimmed.toLowerCase()) {
          setSuggestion(res.suggestion);
        } else {
          setSuggestion("");
        }
      } catch {
        setSuggestion("");
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [value, type, context]);

  const acceptSuggestion = () => {
    if (!suggestion) return;
    const formatted = toTitleCase(suggestion);
    onChange(formatted);
    setSuggestion("");
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (e) => {
    // Desktop: Tab or ArrowRight (at end of text) accepts the suggestion
    if (suggestion) {
      const isAtEnd =
        inputRef.current &&
        inputRef.current.selectionStart === inputRef.current.value.length;

      if (e.key === "Tab" || (e.key === "ArrowRight" && isAtEnd)) {
        e.preventDefault();
        acceptSuggestion();
        return;
      }
    }

    if (e.key === "Enter" && !e.shiftKey) {
      if (onEnter) {
        e.preventDefault();
        onEnter();
        return;
      }
    }

    if (onKeyDown) {
      onKeyDown(e);
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative flex items-center">
        {isTextarea ? (
          <textarea
            ref={inputRef}
            autoFocus={autoFocus}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={cx(
              "w-full min-h-[44px] rounded-[10px] bg-transparent outline-none resize-none hig-transition text-[15px] leading-[20px] text-textPrimary placeholder:text-textSecondary focus:ring-2 focus:ring-accent/30",
              className,
            )}
          />
        ) : (
          <input
            ref={inputRef}
            autoFocus={autoFocus}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={cx(
              "w-full min-h-[44px] rounded-[10px] bg-transparent outline-none hig-transition text-[15px] leading-[20px] text-textPrimary placeholder:text-textSecondary focus:ring-2 focus:ring-accent/30",
              className,
            )}
          />
        )}
      </div>

      {/* Suggestion Completion Bar (Desktop [Tab] Hint + Mobile [Arrow / Tap] Option) */}
      {suggestion && suggestion.toLowerCase() !== value.toLowerCase().trim() && (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] leading-[16px] animate-fade-in">
          <button
            type="button"
            onClick={acceptSuggestion}
            className="group min-h-[44px] flex items-center gap-2 px-3 py-1.5 rounded-[10px] bg-accentTint hover:bg-accent/20 active:scale-[0.98] border border-accent/25 text-accent hig-transition text-left max-w-full cursor-pointer"
            title="Click or tap to auto-fill"
          >
            <Sparkles size={14} className="shrink-0 text-accent" />
            <span className="truncate font-medium text-[13px] leading-[18px]">
              {suggestion}
            </span>
            <span className="inline-flex sm:hidden shrink-0 items-center gap-1 ml-1 text-[12px] bg-accent text-accentFg px-2 py-0.5 rounded-full font-semibold">
              <ArrowRight size={11} /> Fill
            </span>
            <span className="hidden sm:inline-flex shrink-0 ml-1 text-[11px] bg-panel text-textPrimary border border-border px-2 py-0.5 rounded-md font-mono font-semibold tracking-wide">
              Tab
            </span>
          </button>

          <span className="hidden sm:inline-block text-[12px] leading-[16px] text-textSecondary">
            Press <kbd className="bg-panelAlt border border-border px-1.5 py-0.5 rounded text-textPrimary font-mono">Tab</kbd> to accept
          </span>
        </div>
      )}
    </div>
  );
}
