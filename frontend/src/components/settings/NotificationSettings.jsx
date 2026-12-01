import { useState, useEffect } from "react";
import { Bell, Check } from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { cx } from "@/lib/utils";

const ITEMS = [
  {
    key: "email",
    label: "Email notifications",
    detail: "Receive emails about board invitations and card assignments.",
  },
  {
    key: "desktop",
    label: "In-app notifications",
    detail: "Real-time alerts when cards are updated or invites arrive.",
  },
  {
    key: "sipper_mentions",
    label: "Sipper @mentions & messages",
    detail: "Get notified when teammates mention you or invite you to a group.",
  },
  {
    key: "weekly_digest",
    label: "Weekly progress digest",
    detail: "Track upcoming due dates and completed milestones every week.",
  },
];

export default function NotificationSettings() {
  const { user, updatePreferences } = usePulseStore();
  const [prefs, setPrefs] = useState(
    () =>
      user?.preferences?.notifications || {
        email: true,
        desktop: true,
        sipper_mentions: true,
        weekly_digest: true,
      }
  );
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user?.preferences?.notifications) {
      setPrefs(user.preferences.notifications);
    }
  }, [user?.preferences?.notifications]);

  const toggle = async (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    const res = await updatePreferences({ notifications: next });
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <section className="bg-panel rounded-xl border border-border p-5 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-bold text-base flex items-center gap-2">
            <Bell size={16} className="text-accent" />
            Notification Preferences
          </h2>
          <p className="text-xs text-textSecondary mt-1">
            Control which updates and alerts Pulse AI sends you.
          </p>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
            <Check size={13} /> Saved
          </span>
        )}
      </div>

      <div className="divide-y divide-border">
        {ITEMS.map((item) => {
          const on = Boolean(prefs[item.key]);
          return (
            <div
              key={item.key}
              className="flex items-center justify-between py-3.5 gap-4"
            >
              <div>
                <div className="text-sm font-semibold">{item.label}</div>
                <div className="text-xs text-textSecondary mt-0.5">
                  {item.detail}
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggle(item.key)}
                aria-pressed={on}
                className={cx(
                  "w-11 h-6 rounded-full p-1 transition-colors shrink-0 cursor-pointer",
                  on ? "bg-success" : "bg-nested"
                )}
              >
                <span
                  className={cx(
                    "block w-4 h-4 bg-panel rounded-full transition-transform",
                    on && "translate-x-5"
                  )}
                />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
