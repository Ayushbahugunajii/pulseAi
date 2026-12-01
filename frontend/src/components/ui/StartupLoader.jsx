import { useState, useEffect } from "react";
import { Lottie } from "lottie-react";
import loadingAnimation from "@/assets/animation/loadingbar.json";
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
      }, 500);
    }, 1500);

    return () => {
      clearTimeout(fadeTimer);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [isAuthReady, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-page transition-opacity duration-500 select-none ${
        isFading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-accent/20 blur-3xl pointer-events-none" />

      <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
        <Lottie
          src={loadingAnimation || "/animation/loadingbar.json"}
          autoplay
          loop
          className="w-full h-full relative z-10"
          style={{ width: "100%", height: "100%" }}
        />
      </div>

      <TypewriterPulse className="mt-3 relative z-10" />
    </div>
  );
}
