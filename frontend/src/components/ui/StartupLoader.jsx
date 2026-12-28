import { useState, useEffect } from "react";
import TypewriterPulse from "@/components/ui/TypewriterPulse";

export default function StartupLoader({ isAuthReady = true, onComplete }) {
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    if (!isAuthReady) return;
    let doneTimer;
    const fadeTimer = setTimeout(() => {
      setIsFading(true);
      doneTimer = setTimeout(() => {
        if (onComplete) onComplete();
      }, 240);
    }, 1400);

    return () => {
      clearTimeout(fadeTimer);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [isAuthReady, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-page hig-transition select-none ${
        isFading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <img
        src="/logo_full.png"
        alt="Pulse"
        draggable="false"
        className="startup-loader-asset mb-2 h-32 w-32 object-contain"
      />

      <div className="relative w-32 h-32 flex items-center justify-center">
        <img
          src="/loader_black.svg"
          alt="Loading"
          draggable="false"
          className="startup-loader-asset relative z-10 h-full w-full"
        />
      </div>

      <TypewriterPulse className="mt-2 relative z-10" />
    </div>
  );
}
