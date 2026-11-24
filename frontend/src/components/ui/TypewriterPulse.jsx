import { useState, useEffect } from "react";

export default function TypewriterPulse({ className = "" }) {
  const fullWord = "Pulse";
  const [displayText, setDisplayText] = useState("");
  const [showDot, setShowDot] = useState(false);

  useEffect(() => {
    let charIndex = 0;
    let timeoutId;
    let isDeleting = false;

    function step() {
      if (!isDeleting) {
        if (charIndex <= fullWord.length) {
          setDisplayText(fullWord.slice(0, charIndex));
          if (charIndex === fullWord.length) {
            setShowDot(true);
            // Hold completed word for 1.2s before restarting
            timeoutId = setTimeout(() => {
              isDeleting = true;
              step();
            }, 1200);
            return;
          }
          charIndex++;
          timeoutId = setTimeout(step, 180); // slow typing speed
        }
      } else {
        // Smooth reset to type again
        setShowDot(false);
        setDisplayText("");
        charIndex = 1;
        isDeleting = false;
        timeoutId = setTimeout(step, 300);
      }
    }

    // Initial slight pause before typing starts
    timeoutId = setTimeout(step, 150);

    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <div className={`flex items-center justify-center select-none ${className}`}>
      <span
        className="text-3xl sm:text-4xl tracking-tight text-textPrimary"
        style={{ fontFamily: "'Nunito', sans-serif", fontWeight: 900 }}
      >
        {displayText}
        {showDot && <span className="text-success">.</span>}
      </span>
      {/* Sleek animated cursor */}
      <span className="w-[3px] h-7 sm:h-8 bg-textPrimary/70 ml-1 rounded-full animate-pulse" />
    </div>
  );
}
