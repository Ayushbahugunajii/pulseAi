import { Link } from "react-router-dom";
import { cx } from "@/lib/utils";

export function PulseMark({ size = 36, className = "" }) {
  return (
    <span
      className={cx(
        "inline-flex items-center justify-center shrink-0 bg-black border border-black/20 dark:border-white/20 shadow-soft select-none",
        className,
      )}
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.25),
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1080 1080"
        fill="none"
        style={{ width: size, height: size }}
      >
        <g transform="translate(0 60)">
          <rect
            x="460.33"
            y="222.19"
            width="158"
            height="158"
            rx="24"
            transform="rotate(-45 539.33 301.19)"
            fill="#F5CB5C"
          />
          <rect
            x="341.90"
            y="340.62"
            width="158"
            height="158"
            rx="24"
            transform="rotate(-45 420.90 419.62)"
            fill="#F5CB5C"
          />
          <rect
            x="579.47"
            y="341.32"
            width="158"
            height="158"
            rx="24"
            transform="rotate(-45 658.47 420.32)"
            fill="#F5CB5C"
          />
          <rect
            x="223.50"
            y="459.03"
            width="158"
            height="158"
            rx="24"
            transform="rotate(-45 302.50 538.03)"
            fill="#F5CB5C"
          />
          <rect
            x="697.84"
            y="459.69"
            width="158"
            height="158"
            rx="24"
            transform="rotate(-45 776.84 538.69)"
            fill="#F5CB5C"
          />
          <rect
            x="342.63"
            y="578.16"
            width="158"
            height="158"
            rx="24"
            transform="rotate(-45 421.63 657.16)"
            fill="#F5CB5C"
          />
          <rect
            x="579.40"
            y="578.13"
            width="158"
            height="158"
            rx="24"
            transform="rotate(-45 658.40 657.13)"
            fill="#F5CB5C"
          />
        </g>
      </svg>
    </span>
  );
}

export default function Logo({
  compact = false,
  size = "md",
  className = "",
  textClassName = "",
}) {
  const markSize = size === "lg" ? 44 : 36;

  return (
    <Link
      to="/"
      className={cx(
        "min-h-[44px] inline-flex items-center gap-2.5 font-bold tracking-tight select-none shrink-0 rounded-[10px] px-1 hig-transition",
        className,
      )}
    >
      <PulseMark size={markSize} />
      {!compact && (
        <span
          className={cx(
            size === "lg"
              ? "text-[24px] leading-[28px]"
              : "text-[20px] leading-[24px]",
            "font-bold tracking-[-0.02em] text-textPrimary",
            textClassName,
          )}
        >
          Pulse
        </span>
      )}
    </Link>
  );
}
