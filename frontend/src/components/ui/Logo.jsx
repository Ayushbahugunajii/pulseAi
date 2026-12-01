import { Link } from "react-router-dom";
import { Lottie } from "lottie-react";
import loadingAnimation from "@/assets/animation/loadingbar.json";

export default function Logo({ compact = false, className = "" }) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-1.5 font-bold tracking-tight select-none shrink-0 ${className}`}
    >
      <div className="w-10 h-10 relative flex items-center justify-center shrink-0 overflow-hidden">
        <Lottie
          src={loadingAnimation || "/animation/loadingbar.json"}
          autoplay={false}
          loop={false}
          className="w-full h-full pointer-events-none scale-[1.4]"
          style={{ width: "100%", height: "100%" }}
        />
        <span className="absolute w-2 h-2 rounded-full bg-accent pointer-events-none shadow-xs" />
      </div>
      {!compact && (
        <span
          className="text-xl tracking-tight text-textPrimary leading-none"
          style={{ fontFamily: "'Nunito', sans-serif", fontWeight: 900 }}
        >
          Pulse<span className="text-success">.</span>
        </span>
      )}
    </Link>
  );
}
