import { useState } from "react";
import { Palette, Check } from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { cx } from "@/lib/utils";

const THEMES = [
  {
    id: "light",
    name: "Light",
    description: "Clean #F5F5F7 canvas with crisp white cards",
    swatches: ["#F5F5F7", "#FFFFFF", "#1D1D1F", "#6E6E73"],
  },
  {
    id: "slate",
    name: "System Light",
    description: "Matched Apple HIG light surface contrast",
    swatches: ["#F5F5F7", "#EFEFF4", "#1D1D1F", "#000000"],
  },
  {
    id: "dark",
    name: "Midnight Dark",
    description: "True #000000 dark mode with #1C1C1E surfaces",
    swatches: ["#000000", "#1C1C1E", "#F5F5F7", "#A1A1A6"],
  },
];

export default function ThemeSettings() {
  const { user, updatePreferences } = usePulseStore();
  const [selected, setSelected] = useState(
    () =>
      user?.preferences?.theme ||
      localStorage.getItem("pulse_theme") ||
      "light",
  );
  const [saved, setSaved] = useState(false);

  const handleSelect = async (themeId) => {
    setSelected(themeId);
    const res = await updatePreferences({ theme: themeId });
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <section className="bg-panel rounded-[14px] border border-border p-5 md:p-6 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-[17px] leading-[22px] font-semibold text-textPrimary flex items-center gap-2">
            <Palette size={17} className="text-textPrimary" />
            Theme Preferences
          </h2>
          <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
            Choose how Pulse AI looks across your dashboard and boards.
          </p>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1 text-[13px] leading-[18px] font-semibold text-success">
            <Check size={14} /> Applied
          </span>
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        {THEMES.map((t) => {
          const active = selected === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handleSelect(t.id)}
              className={cx(
                "min-h-[116px] text-left p-4 rounded-[14px] border hig-transition cursor-pointer",
                active
                  ? "border-accent bg-accentTint ring-2 ring-accent/25"
                  : "border-border bg-panelAlt hover:bg-nested",
              )}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex -space-x-1">
                  {t.swatches.map((hex, i) => (
                    <span
                      key={`${hex}-${i}`}
                      className="w-5 h-5 rounded-full border border-black/15"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                {active && <Check size={16} className="text-textPrimary" />}
              </div>
              <div className="text-[15px] leading-[20px] font-semibold text-textPrimary">
                {t.name}
              </div>
              <div className="text-[13px] leading-[18px] text-textSecondary mt-0.5">
                {t.description}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
