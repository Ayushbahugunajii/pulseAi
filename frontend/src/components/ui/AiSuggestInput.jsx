import { useState, useEffect, useRef } from "react";
import { Sparkles, CornerDownLeft, ArrowRight } from "lucide-react";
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
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  // Debounced fetch for suggestions
  useEffect(() => {
    const trimmed = String(value || "").trim();
    if (trimmed.length < 2) {
      setSuggestion("");
      return;
    }

    // If current suggestion already matches, don't re-query
    if (
      suggestion &&
      suggestion.toLowerCase().startsWith(trimmed.toLowerCase()) &&
      suggestion.toLowerCase() !== trimmed.toLowerCase()
    ) {
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.aiSuggest({ type, query: trimmed, context });
        if (res?.suggestion && res.suggestion.toLowerCase() !== trimmed.toLowerCase()) {
          setSuggestion(res.suggestion);
        } else {
          setSuggestion("");
        }
      } catch {
        setSuggestion("");
      } finally {
        setLoading(false);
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

  const hasSuffix =
    suggestion &&
    value &&
    suggestion.toLowerCase().startsWith(value.toLowerCase().trim());

  const suffix = hasSuffix
    ? suggestion.slice(value.trim().length)
    : "";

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
              "w-full bg-transparent outline-none resize-none transition-all",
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
              "w-full bg-transparent outline-none transition-all",
              className,
            )}
          />
        )}
      </div>

      {/* Suggestion Completion Bar (Desktop [Tab] Hint + Mobile [Arrow / Tap] Option) */}
      {suggestion && suggestion.toLowerCase() !== value.toLowerCase().trim() && (
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5 text-xs animate-fade-in">
          <button
            type="button"
            onClick={acceptSuggestion}
            className="group flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accent/15 hover:bg-accent/25 active:scale-95 border border-accent/30 text-accent transition-all text-left max-w-full cursor-pointer shadow-xs"
            title="Click or tap to auto-fill"
          >
            <Sparkles size={13} className="shrink-0 text-accent animate-pulse" />
            <span className="truncate font-medium text-[11px]">
              {suggestion}
            </span>
            {/* On phone: Arrow icon + 'Tap ➔' */}
            <span className="inline-flex sm:hidden shrink-0 items-center gap-1 ml-1 text-[10px] bg-accent/25 px-1.5 py-0.5 rounded font-medium text-accent">
              <ArrowRight size={11} /> Fill
            </span>
            {/* On laptop/desktop: Tab key hint */}
            <span className="hidden sm:inline-flex shrink-0 ml-1 text-[10px] bg-accent/20 px-1.5 py-0.5 rounded font-mono font-bold tracking-wider group-hover:bg-accent group-hover:text-white transition-colors">
              Tab ⇥
            </span>
          </button>

          <span className="hidden sm:inline-block text-[10px] text-textSecondary font-mono">
            Press <kbd className="bg-nested border border-border px-1 py-0.5 rounded">Tab</kbd> to accept
          </span>
        </div>
      )}
    </div>
  );
}
