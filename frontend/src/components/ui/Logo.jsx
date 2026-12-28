import { Link } from "react-router-dom";
import { cx } from "@/lib/utils";

export function PulseMark({ size = 36, className = "" }) {
  return (
    <span
      className={cx(
        "inline-flex items-center justify-center shrink-0 select-none",
        className,
      )}
      style={{
        width: size,
        height: size,
      }}
      aria-hidden="true"
    >
      <img
        src="/logos/logo-black.svg"
        alt=""
        draggable="false"
        className="block h-full w-full object-contain dark:hidden"
      />
      <img
        src="/logos/logo-white.svg"
        alt=""
        draggable="false"
        className="hidden h-full w-full object-contain dark:block"
      />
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
