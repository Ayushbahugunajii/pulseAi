import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { CheckSquare, BarChart3, Sparkles, Zap, ShieldCheck } from "lucide-react";
import { Lottie } from "lottie-react";
import loadingAnimation from "@/assets/animation/loadingbar.json";
import { usePulseStore } from "@/store/usePulseStore";
import { users } from "@/lib/mockData";
import { api } from "@/lib/api";
import { ageFrom } from "@/lib/profile";
import Logo from "@/components/ui/Logo";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";

export default function Auth({ signup = false }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", dob: "" });
  const [localError, setLocalError] = useState("");
  const [googleClientId, setGoogleClientId] = useState(
    import.meta.env.VITE_GOOGLE_CLIENT_ID || ""
  );
  const [googlePending, setGooglePending] = useState(null); // { pendingToken, profile }
  const [googleDob, setGoogleDob] = useState("");
  const googleBtnRef = useRef(null);

  const {
    signup: doSignup,
    login: doLogin,
    googleAuth,
    authLoading,
    authError,
  } = usePulseStore();
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);

  const navigateAfterAuth = () => {
    const currentUser = usePulseStore.getState().user;
    navigate(currentUser?.onboarding_completed ? "/" : "/onboarding");
  };

  // Load Google OAuth client ID from server config if not set in Vite env
  useEffect(() => {
    if (googleClientId) return;
    api
      .getAuthConfig()
      .then((cfg) => {
        if (cfg?.googleClientId) setGoogleClientId(cfg.googleClientId);
      })
      .catch(() => {});
  }, [googleClientId]);

  // Initialize official Google Identity Services button when client ID is available
  useEffect(() => {
    if (!googleClientId || googlePending) return;

    const handleCredentialResponse = async (response) => {
      setLocalError("");
      if (!response?.credential) {
        setLocalError("Google sign-in did not return a verified credential.");
        return;
      }
      const res = await googleAuth({
        credential: response.credential,
        dob: signup && form.dob ? form.dob : undefined,
      });
      if (res.ok) {
        navigateAfterAuth();
      } else if (res.requiresDob) {
        setGooglePending({
          pendingToken: res.pendingToken,
          profile: res.profile,
        });
      } else if (res.error) {
        setLocalError(res.error);
      }
    };

    const renderGsi = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleCredentialResponse,
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        width: 340,
        text: signup ? "signup_with" : "continue_with",
        shape: "rectangular",
      });
    };

    if (window.google?.accounts?.id) {
      renderGsi();
      return;
    }

    const existingScript = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existingScript) {
      existingScript.addEventListener("load", renderGsi);
      return () => existingScript.removeEventListener("load", renderGsi);
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = renderGsi;
    document.head.appendChild(script);
  }, [googleClientId, signup, googlePending]);

  const submit = async (e) => {
    e.preventDefault();
    setLocalError("");

    if (signup) {
      if (!form.dob) {
        setLocalError("Please enter your date of birth to verify your age.");
        return;
      }
      const age = ageFrom(form.dob);
      if (Number.isNaN(age) || form.dob > today || form.dob < "1900-01-01") {
        setLocalError("Please enter a valid date of birth.");
        return;
      }
      if (age < 10) {
        setLocalError(
          "You must be at least 10 years old to create a Pulse AI account."
        );
        return;
      }
    }

    const ok = signup
      ? await doSignup(form.name, form.email, form.password, form.dob)
      : await doLogin(form.email, form.password);

    if (ok) {
      navigateAfterAuth();
    }
  };

  const submitGoogleDob = async (e) => {
    e.preventDefault();
    setLocalError("");
    if (!googleDob) {
      setLocalError("Please enter your date of birth.");
      return;
    }
    const age = ageFrom(googleDob);
    if (Number.isNaN(age) || googleDob > today || googleDob < "1900-01-01") {
      setLocalError("Please enter a valid date of birth.");
      return;
    }
    if (age < 10) {
      setLocalError(
        "You must be at least 10 years old to create a Pulse AI account."
      );
      return;
    }

    const res = await googleAuth({
      pendingToken: googlePending.pendingToken,
      dob: googleDob,
    });
    if (res.ok) {
      navigateAfterAuth();
    } else if (res.error) {
      setLocalError(res.error);
    }
  };

  const dobAge = form.dob ? ageFrom(form.dob) : null;
  const googleDobAge = googleDob ? ageFrom(googleDob) : null;
  const displayError = localError || authError;

  return (
    <div className="min-h-screen flex bg-page">
      <div className="hidden lg:flex w-1/2 bg-textPrimary relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-accent/20 blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-success/15 blur-3xl animate-float-delayed" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-accent/10 blur-2xl" />
        </div>
        <div className="relative z-10 max-w-md text-white">
          <div className="mb-8 animate-fade-in-up">
            <div className="w-14 h-14 mb-6 relative flex items-center justify-center">
              <Lottie
                src={loadingAnimation || "/animation/loadingbar.json"}
                autoplay={false}
                loop={false}
                className="w-full h-full pointer-events-none"
                style={{ width: "100%", height: "100%" }}
              />
              <span className="absolute w-2.5 h-2.5 rounded-full bg-accent pointer-events-none shadow-xs" />
            </div>
            <h2 className="text-3xl font-bold leading-tight">
              Make progress
              <br />
              that feels visible.
            </h2>
            <p className="text-white/60 mt-3 text-sm leading-relaxed">
              Pulse brings your boards, tasks, and team into one calm, focused
              workspace designed for momentum.
            </p>
          </div>
          <div
            className="space-y-4 animate-fade-in-up"
            style={{ animationDelay: "0.15s" }}
          >
            <div className="flex items-center gap-3 text-white/80">
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <CheckSquare size={16} className="text-accent" />
              </span>
              <span className="text-sm">
                Drag-and-drop boards that adapt to any workflow
              </span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <BarChart3 size={16} className="text-accent" />
              </span>
              <span className="text-sm">
                Workload, timeline, and analytics at a glance
              </span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <Sparkles size={16} className="text-accent" />
              </span>
              <span className="text-sm">
                AI-powered subtasks, Sipper chat, and smart task creation
              </span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <Zap size={16} className="text-accent" />
              </span>
              <span className="text-sm">
                Automations that handle the routine for you
              </span>
            </div>
          </div>
          <div className="mt-10 flex items-center gap-3 text-white/40 text-xs">
            <div className="flex -space-x-2">
              {users.slice(0, 4).map((u) => (
                <img
                  key={u.id}
                  className="w-7 h-7 rounded-full border-2 border-textPrimary object-cover"
                  src={u.avatar_url}
                  alt={u.name}
                />
              ))}
            </div>
            <span>Trusted by teams who ship</span>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="flex justify-center lg:hidden mb-8">
            <Logo />
          </div>

          {googlePending ? (
            <div className="bg-panel border border-border rounded-2xl p-6 shadow-soft animate-fade-in-up">
              <div className="flex items-center gap-2 text-accent mb-2">
                <ShieldCheck size={20} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Age Verification
                </span>
              </div>
              <h1 className="text-xl font-bold tracking-tight">
                Welcome, {googlePending.profile?.name}
              </h1>
              <p className="text-xs text-textSecondary mt-1">
                Signed in with Google ({googlePending.profile?.email}). Please enter your date of birth to complete registration (minimum age: 10 years).
              </p>

              <form onSubmit={submitGoogleDob} className="space-y-4 mt-5">
                <label className="block">
                  <span className="block text-xs font-semibold text-textSecondary mb-1.5">
                    Date of birth
                  </span>
                  <input
                    required
                    type="date"
                    value={googleDob}
                    min="1900-01-01"
                    max={today}
                    onChange={(e) => {
                      setGoogleDob(e.target.value);
                      setLocalError("");
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-border bg-panelAlt outline-none focus:ring-2 focus:ring-accent text-sm"
                  />
                  {googleDob && googleDobAge !== null && (
                    <span
                      className={`block text-[11px] mt-1 ${
                        googleDobAge < 10 ? "text-danger font-semibold" : "text-textSecondary"
                      }`}
                    >
                      Age: {googleDobAge} years old {googleDobAge < 10 ? "(Minimum age is 10)" : ""}
                    </span>
                  )}
                </label>

                {displayError && (
                  <p className="text-xs text-danger">{displayError}</p>
                )}

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setGooglePending(null);
                      setGoogleDob("");
                      setLocalError("");
                    }}
                  >
                    Back
                  </Button>
                  <Button className="flex-1" disabled={authLoading}>
                    {authLoading ? "Creating..." : "Complete Registration"}
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            <>
              <div className="animate-fade-in-up">
                <h1 className="text-2xl font-bold tracking-tight">
                  {signup ? "Create your account" : "Welcome back"}
                </h1>
                <p className="text-sm text-textSecondary mt-1.5">
                  {signup
                    ? "Start making progress that feels visible."
                    : "Pick up where you left off."}
                </p>
              </div>

              <form
                onSubmit={submit}
                className="space-y-4 mt-6 animate-fade-in-up"
                style={{ animationDelay: "0.1s" }}
              >
                {signup && (
                  <Field
                    label="Full name"
                    value={form.name}
                    onChange={(v) => setForm({ ...form, name: v })}
                    placeholder="Alex Morgan"
                  />
                )}
                <Field
                  label="Email address"
                  type="email"
                  value={form.email}
                  onChange={(v) => setForm({ ...form, email: v })}
                  placeholder="you@company.com"
                />
                <Field
                  label="Password"
                  type="password"
                  value={form.password}
                  onChange={(v) => setForm({ ...form, password: v })}
                  placeholder="••••••••"
                />
                {signup && (
                  <label className="block">
                    <span className="block text-xs font-semibold text-textSecondary mb-1.5">
                      Date of birth (Minimum age: 10 years)
                    </span>
                    <input
                      required
                      type="date"
                      value={form.dob}
                      min="1900-01-01"
                      max={today}
                      onChange={(e) => {
                        setForm({ ...form, dob: e.target.value });
                        setLocalError("");
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-border bg-panelAlt outline-none focus:ring-2 focus:ring-accent text-sm"
                    />
                    {form.dob && dobAge !== null && (
                      <span
                        className={`block text-[11px] mt-1 ${
                          dobAge < 10 ? "text-danger font-semibold" : "text-textSecondary"
                        }`}
                      >
                        {dobAge < 10
                          ? `Age ${dobAge}: Users must be at least 10 years old.`
                          : `${dobAge} years old ✓`}
                      </span>
                    )}
                  </label>
                )}

                {displayError && (
                  <p className="text-xs text-danger">{displayError}</p>
                )}

                <Button className="w-full h-11 mt-2 text-base" disabled={authLoading}>
                  {authLoading
                    ? "Please wait..."
                    : signup
                    ? "Create Account"
                    : "Log In"}
                </Button>
              </form>

              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-textSecondary">or</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {googleClientId ? (
                <div className="flex justify-center">
                  <div ref={googleBtnRef} className="w-full flex justify-center" />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setLocalError(
                      "Google Sign-In requires GOOGLE_CLIENT_ID configured in backend .env so Google accounts can be cryptographically verified."
                    )
                  }
                  className="w-full h-11 rounded-lg border border-border bg-panel hover:bg-nested transition-colors text-sm font-semibold flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.19 14.97 0 12 0 7.31 0 3.25 2.69 1.28 6.61l3.67 2.85C5.81 6.86 8.66 5 12 5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.88c2.17-2 3.71-4.95 3.71-8.7z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M4.95 14.54c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09L1.28 7.51C.46 9.15 0 11.02 0 12.45s.46 3.3 1.28 4.94l3.67-2.85z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.88c-1.08.72-2.45 1.16-4.22 1.16-3.34 0-6.19-2.25-7.05-5.28l-3.67 2.85C3.25 21.31 7.31 24 12 24z"
                    />
                  </svg>
                  <span>Continue with Google (Gmail)</span>
                </button>
              )}

              <p className="text-center text-sm text-textSecondary mt-6">
                {signup ? "Already have an account?" : "Don't have an account?"}{" "}
                <Link
                  className="font-semibold text-textPrimary underline"
                  to={signup ? "/login" : "/signup"}
                >
                  {signup ? "Log in" : "Sign up"}
                </Link>
              </p>
              <p className="text-center text-xs text-textSecondary mt-4">
                By continuing, you agree to Pulse workspace terms.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
