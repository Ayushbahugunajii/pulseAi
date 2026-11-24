import { useState, useEffect } from "react";
import { Lottie } from "lottie-react";
import loadingAnimation from "@/assets/animation/loadingbar.json";
import TypewriterPulse from "@/components/ui/TypewriterPulse";

export default function StartupLoader({ isAuthReady = true, onComplete }) {
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    // Keep animation visible smoothly so user sees the typing effect, then fade out once auth is ready
    const minTimer = setTimeout(() => {
      if (isAuthReady) {
        setIsFading(true);
        setTimeout(() => {
          if (onComplete) onComplete();
        }, 500);
      }
    }, 1800);

    return () => clearTimeout(minTimer);
  }, [isAuthReady, onComplete]);

  useEffect(() => {
    if (isAuthReady && !isFading) {
      const timer = setTimeout(() => {
        setIsFading(true);
        setTimeout(() => {
          if (onComplete) onComplete();
        }, 500);
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [isAuthReady, isFading, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-page transition-opacity duration-500 select-none ${
        isFading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{ backgroundColor: "#E8EDDF" }}
    >
      {/* Soft golden ambient radial glow in background */}
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-accent/20 blur-3xl pointer-events-none" />

      {/* Moving animation */}
      <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
        <Lottie
          src={loadingAnimation || "/animation/loadingbar.json"}
          autoplay
          loop
          className="w-full h-full relative z-10"
          style={{ width: "100%", height: "100%" }}
        />
      </div>

      {/* Dynamic typewriter "pulse." below animation */}
      <TypewriterPulse className="mt-3 relative z-10" />
    </div>
  );
}
