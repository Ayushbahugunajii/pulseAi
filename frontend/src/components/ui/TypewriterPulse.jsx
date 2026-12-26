import { useState, useEffect } from "react";

export default function TypewriterPulse({ className = "" }) {
  const fullWord = "Pulse";
  const [displayText, setDisplayText] = useState("");

  useEffect(() => {
    let charIndex = 0;
    let timeoutId;
    let isDeleting = false;

    function step() {
      if (!isDeleting) {
        if (charIndex <= fullWord.length) {
          setDisplayText(fullWord.slice(0, charIndex));
          if (charIndex === fullWord.length) {
            timeoutId = setTimeout(() => {
              isDeleting = true;
              step();
            }, 1200);
            return;
          }
          charIndex++;
          timeoutId = setTimeout(step, 180);
        }
      } else {
        setDisplayText("");
        charIndex = 1;
        isDeleting = false;
        timeoutId = setTimeout(step, 300);
      }
    }

    timeoutId = setTimeout(step, 150);

    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <div className={`flex items-center justify-center select-none ${className}`}>
      <span className="text-[34px] leading-[41px] font-bold tracking-[-0.022em] text-textPrimary">
        {displayText}
      </span>
      <span className="w-[3px] h-7 bg-accent ml-1.5 rounded-full animate-pulse" />
    </div>
  );
}
