import { cx } from "@/lib/utils";

const SIZE_MAP = {
  xs: "w-6 h-6 text-[10px]",
  sm: "w-7 h-7 text-[11px]",
  md: "w-9 h-9 text-[12px]",
  lg: "w-12 h-12 text-[15px]",
};

export function Avatar({ user, size = "sm" }) {
  const dim = SIZE_MAP[size] || SIZE_MAP.sm;

  if (!user?.avatar_url) {
    return (
      <span
        title={user?.name}
        className={cx(
          "rounded-full bg-black text-white border border-black/15 dark:border-white/25 ring-2 ring-panel font-semibold uppercase flex items-center justify-center shrink-0 select-none shadow-soft",
          dim,
        )}
      >
        {(user?.name || "U")[0]}
      </span>
    );
  }

  return (
    <img
      className={cx(
        "rounded-full object-cover border border-black/15 dark:border-white/20 ring-2 ring-panel shrink-0 bg-black",
        dim,
      )}
      src={user.avatar_url}
      alt={user?.name || "User"}
      title={user?.name}
    />
  );
}

export function AvatarStack({ people = [], max = 3, size = "sm" }) {
  const dim = SIZE_MAP[size] || SIZE_MAP.sm;
  return (
    <div className="flex items-center -space-x-2">
      {people.slice(0, max).map((p, idx) => (
        <Avatar key={p.id || idx} user={p} size={size} />
      ))}
      {people.length > max && (
        <span
          className={cx(
            "rounded-full bg-black text-white border border-black/15 dark:border-white/25 ring-2 ring-panel font-semibold flex items-center justify-center shrink-0 select-none shadow-soft",
            dim,
          )}
        >
          +{people.length - max}
        </span>
      )}
    </div>
  );
}
