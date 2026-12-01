import { cx } from "@/lib/utils";

export function Avatar({ user, size = "sm" }) {
  const dim = size === "lg" ? "w-12 h-12 text-sm" : "w-7 h-7 text-[11px]";
  if (!user?.avatar_url) {
    return (
      <span
        title={user?.name}
        className={cx(
          "rounded-full border-2 border-panel bg-nested text-textPrimary font-bold uppercase flex items-center justify-center shrink-0",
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
        "rounded-full object-cover border-2 border-panel shrink-0",
        size === "lg" ? "w-12 h-12" : "w-7 h-7",
      )}
      src={user.avatar_url}
      alt={user?.name || "User"}
      title={user?.name}
    />
  );
}

export function AvatarStack({ people = [], max = 3 }) {
  return (
    <div className="flex -space-x-2">
      {people.slice(0, max).map((p, idx) => (
        <Avatar key={p.id || idx} user={p} />
      ))}
      {people.length > max && (
        <span className="w-7 h-7 rounded-full bg-nested border-2 border-panel text-[10px] flex items-center justify-center font-semibold">
          +{people.length - max}
        </span>
      )}
    </div>
  );
}
