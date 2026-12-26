import { useState, useRef } from "react";
import { Camera } from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import Button from "@/components/ui/Button";
import { users as mockUsers } from "@/lib/mockData";
import {
  PROFESSION_OPTIONS,
  SOURCE_LABELS,
  ageFrom,
  resizeImage,
} from "@/lib/profile";

function toForm(u) {
  return {
    name: u?.name || "",
    profession: u?.profession || "",
    dob: u?.dob || "",
    slack_id: u?.slack_id || "",
    avatar_url: u?.avatar_url || "",
  };
}

export default function ProfileSettings() {
  const { user, updateProfile } = usePulseStore();
  const fileRef = useRef(null);
  const [form, setForm] = useState(() => toForm(user));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const today = new Date().toISOString().slice(0, 10);
  const isDirty = JSON.stringify(form) !== JSON.stringify(toForm(user));

  const inputCls =
    "w-full min-h-[44px] px-3.5 rounded-[10px] border border-border bg-panelAlt text-[15px] leading-[20px] text-textPrimary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";
  const labelCls = "block text-[13px] leading-[18px] font-medium text-textPrimary mb-1.5";

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMsg({ type: "error", text: "Please choose an image file." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMsg({ type: "error", text: "Image must be under 5 MB." });
      return;
    }
    try {
      const url = await resizeImage(file);
      setForm((f) => ({ ...f, avatar_url: url }));
      setMsg({ type: "", text: "" });
    } catch {
      setMsg({ type: "error", text: "Could not read that image." });
    }
  };

  const handleSave = async () => {
    setMsg({ type: "", text: "" });
    if (!form.name.trim()) {
      setMsg({ type: "error", text: "Name can't be empty." });
      return;
    }
    if (form.dob && ageFrom(form.dob) < 10) {
      setMsg({ type: "error", text: "Minimum age requirement is 10 years old." });
      return;
    }

    setSaving(true);
    const result = await updateProfile({
      name: form.name.trim(),
      profession: form.profession || null,
      dob: form.dob || null,
      slack_id: form.slack_id.trim() || null,
      avatar_url:
        form.avatar_url !== (user?.avatar_url || "") ? form.avatar_url : null,
    });
    setSaving(false);
    if (result.ok) {
      setForm(toForm(result.user));
      setMsg({ type: "success", text: "Profile updated." });
    } else {
      setMsg({ type: "error", text: result.error });
    }
  };

  return (
    <section className="bg-panel rounded-[14px] border border-border p-5 md:p-6 shadow-soft">
      <h2 className="text-[17px] leading-[22px] font-semibold text-textPrimary mb-1">
        Profile Settings
      </h2>
      <p className="text-[13px] leading-[18px] text-textSecondary mb-5">
        Manage your personal details and public identity in Pulse AI.
      </p>

      <div className="flex flex-wrap items-center gap-5 mb-6">
        <div className="relative shrink-0">
          <img
            src={form.avatar_url || mockUsers[0].avatar_url}
            alt="Profile"
            className="w-20 h-20 rounded-full object-cover border-4 border-panel shadow-medium"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Change photo"
            title="Change photo"
            className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-btnBg text-btnFg border border-black/15 dark:border-white/20 flex items-center justify-center shadow-soft hover:opacity-90 hig-transition cursor-pointer"
          >
            <Camera size={14} />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhoto}
          />
        </div>
        <div className="min-w-0">
          <div className="font-semibold text-[17px] leading-[22px] text-textPrimary truncate">
            {user?.name}
          </div>
          <div className="text-[13px] leading-[18px] text-textSecondary truncate">
            {user?.email}
          </div>
          <Button
            variant="secondary"
            className="mt-2.5"
            onClick={() => fileRef.current?.click()}
          >
            <Camera size={14} />
            Change photo
          </Button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Full name</label>
          <input
            value={form.name}
            maxLength={100}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Email</label>
          <input
            value={user?.email || ""}
            readOnly
            title="Email is your login ID and can't be changed"
            className={`${inputCls} cursor-not-allowed opacity-60`}
          />
        </div>
        <div>
          <label className={labelCls}>Profession</label>
          <select
            value={form.profession}
            onChange={(e) => setForm({ ...form, profession: e.target.value })}
            className={inputCls}
          >
            <option value="">Select...</option>
            {PROFESSION_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Date of birth</label>
          <input
            type="date"
            value={form.dob}
            min="1900-01-01"
            max={today}
            onChange={(e) => setForm({ ...form, dob: e.target.value })}
            className={inputCls}
          />
          {form.dob && (
            <p className="text-[11px] text-textSecondary mt-1">
              {ageFrom(form.dob)} years old
            </p>
          )}
        </div>
        <div>
          <label className={labelCls}>Sipper / Slack ID</label>
          <input
            value={form.slack_id}
            maxLength={50}
            placeholder="Optional"
            onChange={(e) => setForm({ ...form, slack_id: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>How you found Pulse</label>
          <input
            value={SOURCE_LABELS[user?.referral_source] || "—"}
            readOnly
            className={`${inputCls} cursor-not-allowed opacity-60`}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 mt-5">
        <Button onClick={handleSave} disabled={!isDirty || saving}>
          {saving ? "Saving..." : "Save changes"}
        </Button>
        {isDirty && !saving && (
          <Button
            variant="ghost"
            onClick={() => {
              setForm(toForm(user));
              setMsg({ type: "", text: "" });
            }}
          >
            Discard
          </Button>
        )}
        {msg.text && (
          <span
            className={`text-xs ml-1 ${
              msg.type === "error" ? "text-danger" : "text-success"
            }`}
          >
            {msg.text}
          </span>
        )}
      </div>
    </section>
  );
}
