import { cx } from "@/lib/utils";

export default function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required = true,
  className = "",
  ...props
}) {
  return (
    <label className="block">
      {label && (
        <span className="block text-[13px] leading-[18px] font-medium text-textPrimary mb-1.5">
          {label}
        </span>
      )}
      <input
        required={required}
        value={value}
        type={type}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cx(
          "w-full min-h-[44px] px-3.5 rounded-[10px] border border-border bg-panel text-[15px] leading-[20px] text-textPrimary placeholder:text-textSecondary outline-none hig-transition focus:border-accent focus:ring-2 focus:ring-accent/30",
          className,
        )}
        {...props}
      />
    </label>
  );
}
