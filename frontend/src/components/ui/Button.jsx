import { cx } from "@/lib/utils";

export default function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  const isSecondary = variant === "secondary" || variant === "outline";
  const isPlain = variant === "plain" || variant === "ghost";

  return (
    <button
      className={cx(
        "min-h-[44px] min-w-[44px] px-5 rounded-full text-[15px] leading-[20px] font-semibold hig-transition active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer select-none",
        variant === "primary" &&
          "bg-btnBg text-btnFg border border-black/15 dark:border-white/20 shadow-soft hover:opacity-90",
        isSecondary &&
          "bg-nested text-textPrimary border border-border hover:bg-border/60",
        isPlain &&
          "bg-transparent text-textPrimary hover:bg-nested",
        variant === "danger" &&
          "bg-danger text-white shadow-soft hover:brightness-95",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
