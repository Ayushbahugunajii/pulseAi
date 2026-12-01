import { useState } from "react";
import { Palette, Check } from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { cx } from "@/lib/utils";

const THEMES = [
  {
    id: "light",
    name: "Pulse Warm Light",
    description: "Calm sage & cream workspace (Default)",
    swatches: ["#E8EDDF", "#FFFFFF", "#F5CB5C", "#242423"],
  },
  {
    id: "slate",
    name: "Clean Slate",
    description: "Crisp cool-toned light interface",
    swatches: ["#F1F5F9", "#FFFFFF", "#F5CB5C", "#0F172A"],
  },
  {
    id: "dark",
    name: "Midnight Dark",
    description: "Low-glare charcoal dark workspace",
    swatches: ["#0F1115", "#171A21", "#F5CB5C", "#F3F4F6"],
  },
];

export default function ThemeSettings() {
  const { user, updatePreferences } = usePulseStore();
  const [selected, setSelected] = useState(
    () =>
      user?.preferences?.theme ||
      localStorage.getItem("pulse_theme") ||
      "light"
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
    <section className="bg-panel rounded-xl border border-border p-5 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-bold text-base flex items-center gap-2">
            <Palette size={16} className="text-accent" />
            Theme Preferences
          </h2>
          <p className="text-xs text-textSecondary mt-1">
            Choose how Pulse AI looks across your dashboard and boards. (Sipper chat always uses dark mode.)
          </p>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
            <Check size={13} /> Applied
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
                "text-left p-4 rounded-xl border transition-all cursor-pointer",
                active
                  ? "border-accent bg-accent/10 ring-2 ring-accent/30"
                  : "border-border bg-panelAlt hover:border-textSecondary"
              )}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex -space-x-1">
                  {t.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="w-5 h-5 rounded-full border border-black/15"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                {active && <Check size={15} className="text-accent" />}
              </div>
              <div className="text-sm font-bold">{t.name}</div>
              <div className="text-xs text-textSecondary mt-0.5">
                {t.description}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
