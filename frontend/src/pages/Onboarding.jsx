import { useState, useRef } from "react";
import { Navigate } from "react-router-dom";
import { resizeImage, ageFrom } from "@/lib/profile";
import {
  Camera,
  GraduationCap,
  Briefcase,
  Laptop,
  Building2,
  MoreHorizontal,
  Instagram,
  Linkedin,
  Youtube,
  Twitter,
  Users,
  Search,
  Mail,
  ArrowLeft,
  ArrowRight,
  Check,
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { users as mockUsers } from "@/lib/mockData";
import { cx } from "@/lib/utils";
import Logo from "@/components/ui/Logo";
import Button from "@/components/ui/Button";

const ALL_STEPS = ["photo", "profession", "dob", "slack", "source"];

const PRESET_AVATARS = mockUsers.map((u) => u.avatar_url);

const PROFESSIONS = [
  {
    value: "student",
    label: "Student",
    hint: "School, college or university",
    icon: GraduationCap,
  },
  {
    value: "working_professional",
    label: "Working professional",
    hint: "Employed at a company",
    icon: Briefcase,
  },
  {
    value: "freelancer",
    label: "Freelancer",
    hint: "Independent or self-employed",
    icon: Laptop,
  },
  {
    value: "business_owner",
    label: "Business owner",
    hint: "Running my own business",
    icon: Building2,
  },
  { value: "other", label: "Something else", hint: "", icon: MoreHorizontal },
];

const SOURCES = [
  { value: "instagram", label: "Instagram", icon: Instagram },
  { value: "linkedin", label: "LinkedIn", icon: Linkedin },
  { value: "youtube", label: "YouTube", icon: Youtube },
  { value: "twitter", label: "X / Twitter", icon: Twitter },
  { value: "friend", label: "Friend or colleague", icon: Users },
  { value: "google", label: "Google search", icon: Search },
  { value: "email", label: "Email", icon: Mail },
  { value: "other", label: "Other", icon: MoreHorizontal },
];

function OptionCard({ icon: Icon, label, hint, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        "min-h-[44px] text-left p-3.5 rounded-[14px] border hig-transition flex items-start gap-3 cursor-pointer",
        selected
          ? "border-accent bg-accentTint shadow-soft"
          : "border-border bg-panelAlt hover:bg-nested",
      )}
    >
      <span
        className={cx(
          "w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 hig-transition",
          selected ? "bg-btnBg text-btnFg" : "bg-panel text-textPrimary",
        )}
      >
        <Icon size={17} />
      </span>
      <span className="min-w-0 self-center">
        <span className="block text-[15px] leading-[20px] font-semibold text-textPrimary">
          {label}
        </span>
        {hint && (
          <span className="block text-[13px] leading-[18px] text-textSecondary mt-0.5">
            {hint}
          </span>
        )}
      </span>
    </button>
  );
}

export default function Onboarding() {
  const { user, completeOnboarding } = usePulseStore();
  const fileRef = useRef(null);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState({
    avatar_url: PRESET_AVATARS[0],
    profession: "",
    dob: "",
    slack_id: "",
    referral_source: "",
  });

  if (!user) return <Navigate to="/login" replace />;
  if (user.onboarding_completed) return <Navigate to="/" replace />;

  const STEPS = user?.dob
    ? ALL_STEPS.filter((s) => s !== "dob")
    : ALL_STEPS;

  const update = (patch) => setData((d) => ({ ...d, ...patch }));
  const today = new Date().toISOString().slice(0, 10);
  const current = STEPS[step] || STEPS[0];
  const isLast = step === STEPS.length - 1;

  const canContinue = {
    photo: true,
    profession: !!data.profession,
    dob:
      !!data.dob &&
      data.dob <= today &&
      data.dob >= "1900-01-01" &&
      ageFrom(data.dob) >= 10,
    slack: true,
    source: !!data.referral_source,
  }[current];

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5 MB.");
      return;
    }
    try {
      setError("");
      update({ avatar_url: await resizeImage(file) });
    } catch {
      setError("Could not read that image. Try another one.");
    }
  };

  const goNext = async () => {
    setError("");
    if (!isLast) {
      setStep(step + 1);
      return;
    }
    setSaving(true);
    const ok = await completeOnboarding({
      ...data,
      slack_id: data.slack_id.trim() || null,
    });
    if (!ok) {
      setError("Something went wrong. Please try again.");
      setSaving(false);
    }
    // On success the store's user gets onboarding_completed = true,
    // and the <Navigate> above sends them to the dashboard.
  };

  const skipSlack = () => {
    update({ slack_id: "" });
    setStep(step + 1);
  };

  return (
    <div className="min-h-screen bg-page flex flex-col items-center justify-center p-6 text-textPrimary">
      <div className="mb-6">
        <Logo />
      </div>
      <div className="w-full max-w-lg bg-panel border border-border rounded-[14px] shadow-medium p-6 md:p-8">
        <div className="flex items-center justify-between text-[13px] leading-[18px] text-textSecondary mb-3">
          <span>
            Step {step + 1} of {STEPS.length}
          </span>
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="min-h-[44px] px-4 rounded-full bg-btnBg text-btnFg border border-black/15 dark:border-white/20 text-[13px] leading-[18px] font-semibold flex items-center gap-1.5 hover:opacity-90 hig-transition cursor-pointer"
            >
              <ArrowLeft size={14} />
              Back
            </button>
          )}
        </div>
        <div className="h-1.5 bg-nested rounded-full overflow-hidden mb-7">
          <div
            className="h-full bg-btnBg dark:bg-white rounded-full hig-transition"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        <div key={current} className="animate-fade-in-up">
          {current === "photo" && (
            <>
              <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-textPrimary">
                Welcome, {user.name?.split(" ")[0]}
              </h1>
              <p className="text-[15px] leading-[20px] text-textSecondary mt-1.5">
                Add a profile photo so your team recognises you. Skip it and
                we'll use a default avatar.
              </p>
              <div className="flex flex-col items-center mt-7">
                <div className="relative">
                  <img
                    src={data.avatar_url}
                    alt="Profile preview"
                    className="w-28 h-28 rounded-full object-cover border-4 border-panel shadow-medium"
                  />
                  <button
                    type="button"
                    aria-label="Upload photo"
                    onClick={() => fileRef.current?.click()}
                    className="absolute bottom-0 right-0 w-11 h-11 rounded-full bg-btnBg text-btnFg border border-black/15 dark:border-white/20 flex items-center justify-center shadow-soft hover:opacity-90 hig-transition cursor-pointer"
                  >
                    <Camera size={16} />
                  </button>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFile}
                />
                <Button
                  variant="secondary"
                  className="mt-4"
                  onClick={() => fileRef.current?.click()}
                >
                  Upload a photo
                </Button>
                <p className="text-[13px] leading-[18px] text-textSecondary mt-6 mb-2">
                  Or pick an avatar
                </p>
                <div className="flex gap-2.5 flex-wrap justify-center">
                  {PRESET_AVATARS.map((url) => (
                    <button
                      type="button"
                      key={url}
                      onClick={() => update({ avatar_url: url })}
                      className={cx(
                        "rounded-full p-0.5 border-2 hig-transition cursor-pointer",
                        data.avatar_url === url
                          ? "border-accent scale-110"
                          : "border-transparent hover:border-border",
                      )}
                    >
                      <img
                        src={url}
                        alt=""
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {current === "profession" && (
            <>
              <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-textPrimary">
                What do you do?
              </h1>
              <p className="text-[15px] leading-[20px] text-textSecondary mt-1.5">
                This helps us tailor Pulse to the way you work.
              </p>
              <div className="grid sm:grid-cols-2 gap-2.5 mt-6">
                {PROFESSIONS.map((p) => (
                  <OptionCard
                    key={p.value}
                    icon={p.icon}
                    label={p.label}
                    hint={p.hint}
                    selected={data.profession === p.value}
                    onClick={() => update({ profession: p.value })}
                  />
                ))}
              </div>
            </>
          )}

          {current === "dob" && (
            <>
              <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-textPrimary">
                When were you born?
              </h1>
              <p className="text-[15px] leading-[20px] text-textSecondary mt-1.5">
                Your date of birth stays private.
              </p>
              <input
                type="date"
                value={data.dob}
                min="1900-01-01"
                max={today}
                onChange={(e) => update({ dob: e.target.value })}
                className="w-full min-h-[44px] mt-6 px-3.5 rounded-[10px] border border-border bg-panelAlt text-[15px] leading-[20px] text-textPrimary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
              />
              {data.dob && (
                <p
                  className={`text-[13px] leading-[18px] mt-2 ${
                    ageFrom(data.dob) < 10
                      ? "text-danger font-semibold"
                      : "text-textSecondary"
                  }`}
                >
                  {ageFrom(data.dob) < 10
                    ? "You must be at least 10 years old to use Pulse AI."
                    : `You're ${ageFrom(data.dob)} years old.`}
                </p>
              )}
            </>
          )}

          {current === "slack" && (
            <>
              <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-textPrimary">
                Your Slack ID
              </h1>
              <p className="text-[15px] leading-[20px] text-textSecondary mt-1.5">
                Optional. Add it to get task updates in Slack. You can always
                add it later.
              </p>
              <input
                value={data.slack_id}
                onChange={(e) => update({ slack_id: e.target.value })}
                maxLength={50}
                placeholder="e.g. U01ABC2DEF3 or @yourname"
                className="w-full min-h-[44px] mt-6 px-3.5 rounded-[10px] border border-border bg-panelAlt text-[15px] leading-[20px] text-textPrimary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
              />
              <p className="text-[13px] leading-[18px] text-textSecondary mt-2">
                In Slack: open your profile, click the three dots, then "Copy
                member ID".
              </p>
            </>
          )}

          {current === "source" && (
            <>
              <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-textPrimary">
                How did you hear about Pulse?
              </h1>
              <p className="text-[15px] leading-[20px] text-textSecondary mt-1.5">
                Last one, we promise.
              </p>
              <div className="grid sm:grid-cols-2 gap-2.5 mt-6">
                {SOURCES.map((s) => (
                  <OptionCard
                    key={s.value}
                    icon={s.icon}
                    label={s.label}
                    selected={data.referral_source === s.value}
                    onClick={() => update({ referral_source: s.value })}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {error && (
          <p className="text-[13px] leading-[18px] text-danger mt-4">{error}</p>
        )}

        <div className="flex items-center gap-2 mt-7">
          {current === "slack" && (
            <Button variant="plain" onClick={skipSlack}>
              Skip for now
            </Button>
          )}
          <Button
            className="ml-auto"
            disabled={!canContinue || saving}
            onClick={goNext}
          >
            {saving ? "Saving..." : isLast ? "Finish" : "Continue"}
            {!saving &&
              (isLast ? <Check size={15} /> : <ArrowRight size={15} />)}
          </Button>
        </div>
      </div>
    </div>
  );
}
