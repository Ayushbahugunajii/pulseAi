import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { CheckSquare, BarChart3, Sparkles, Zap } from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { users } from "@/lib/mockData";
import { api } from "@/lib/api";
import Logo from "@/components/ui/Logo";
import Field from "@/components/ui/Field";
import Button from "@/components/ui/Button";

function ensureGsiScript() {
  if (window.google?.accounts?.oauth2) {
    return Promise.resolve(true);
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existing) {
      if (window.google?.accounts?.oauth2) {
        resolve(true);
        return;
      }
      const onLoad = () => {
        cleanup();
        resolve(true);
      };
      const onError = () => {
        cleanup();
        reject(new Error("Failed to load Google Sign-In script."));
      };
      const cleanup = () => {
        existing.removeEventListener("load", onLoad);
        existing.removeEventListener("error", onError);
      };
      existing.addEventListener("load", onLoad);
      existing.addEventListener("error", onError);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(true);
    script.onerror = () =>
      reject(
        new Error(
          "Could not load Google Sign-In from accounts.google.com. Check your internet connection or ad blocker.",
        ),
      );
    document.head.appendChild(script);
  });
}

export default function Auth({ signup = false }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [localError, setLocalError] = useState("");
  const [googleBusy, setGoogleBusy] = useState(false);
  const [googleClientId, setGoogleClientId] = useState(
    (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim(),
  );

  const {
    signup: doSignup,
    login: doLogin,
    googleAuth,
    authLoading,
    authError,
  } = usePulseStore();
  const navigate = useNavigate();

  const navigateAfterAuth = () => {
    const currentUser = usePulseStore.getState().user;
    navigate(currentUser?.onboarding_completed ? "/" : "/onboarding");
  };

  useEffect(() => {
    let active = true;
    (async () => {
      let clientId = googleClientId;
      if (!clientId) {
        try {
          const cfg = await api.getAuthConfig();
          if (cfg?.googleClientId && active) {
            clientId = String(cfg.googleClientId).trim();
            setGoogleClientId(clientId);
          }
        } catch {
          // Handled on click if backend isn't reachable yet
        }
      }
      if (clientId) {
        ensureGsiScript().catch(() => {});
      }
    })();
    return () => {
      active = false;
    };
  }, [googleClientId]);

  const handleGoogleClick = async () => {
    setLocalError("");
    setGoogleBusy(true);

    try {
      let clientId = googleClientId;
      if (!clientId) {
        const cfg = await api.getAuthConfig().catch(() => null);
        if (cfg?.googleClientId) {
          clientId = String(cfg.googleClientId).trim();
          setGoogleClientId(clientId);
        }
      }

      if (!clientId) {
        setLocalError(
          "Google Client ID is not available from backend (http://localhost:5000/api/auth/config). Make sure GOOGLE_CLIENT_ID is in backend/.env and restart the backend server.",
        );
        setGoogleBusy(false);
        return;
      }

      await ensureGsiScript();

      if (!window.google?.accounts?.oauth2) {
        setLocalError("Google OAuth client failed to initialize.");
        setGoogleBusy(false);
        return;
      }

      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "openid email profile",
        callback: async (tokenResponse) => {
          try {
            if (tokenResponse?.error) {
              setLocalError(
                tokenResponse.error_description ||
                  `Google Sign-In error: ${tokenResponse.error}`,
              );
              return;
            }
            if (!tokenResponse?.access_token) {
              setLocalError(
                "Google authorization did not return an access token.",
              );
              return;
            }
            const res = await googleAuth({
              accessToken: tokenResponse.access_token,
            });
            if (res.ok) {
              navigateAfterAuth();
            } else if (res.error) {
              setLocalError(res.error);
            }
          } finally {
            setGoogleBusy(false);
          }
        },
        error_callback: (err) => {
          setGoogleBusy(false);
          setLocalError(
            err?.message ||
              `Google popup could not open or was closed. Ensure "${window.location.origin}" is added under Authorized JavaScript origins in Google Cloud Console.`,
          );
        },
      });

      tokenClient.requestAccessToken({ prompt: "select_account" });
    } catch (err) {
      setGoogleBusy(false);
      setLocalError(err?.message || "Could not start Google Sign-In.");
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setLocalError("");

    const ok = signup
      ? await doSignup(form.name, form.email, form.password)
      : await doLogin(form.email, form.password);

    if (ok) {
      navigateAfterAuth();
    }
  };

  const displayError = localError || authError;
  const busy = authLoading || googleBusy;

  return (
    <div className="min-h-screen flex bg-page text-textPrimary">
      <div className="hidden lg:flex w-1/2 bg-[#1D1D1F] relative overflow-hidden items-center justify-center p-12">
        <div className="relative z-10 max-w-md text-white">
          <div className="mb-8 animate-fade-in-up">
            <div className="mb-6">
              <Logo
                size="lg"
                className="!px-0"
                textClassName="!text-white"
              />
            </div>
            <h2 className="text-[34px] leading-[41px] font-bold tracking-[-0.022em]">
              Make progress
              <br />
              that feels visible.
            </h2>
            <p className="text-white/70 mt-3 text-[15px] leading-[20px]">
              Pulse brings your boards, tasks, and team into one calm, focused
              workspace designed for momentum.
            </p>
          </div>
          <div className="space-y-4">
            {[
              {
                icon: CheckSquare,
                text: "Drag-and-drop boards that adapt to any workflow",
              },
              {
                icon: BarChart3,
                text: "Workload, timeline, and analytics at a glance",
              },
              {
                icon: Sparkles,
                text: "AI-powered subtasks, Sipper chat, and smart task creation",
              },
              {
                icon: Zap,
                text: "Automations that handle the routine for you",
              },
            ].map(({ icon: ItemIcon, text }) => (
              <div
                key={text}
                className="flex items-center gap-3 text-white/85"
              >
                <span className="w-9 h-9 rounded-[10px] bg-white/10 flex items-center justify-center shrink-0">
                  <ItemIcon size={16} className="text-white" />
                </span>
                <span className="text-[15px] leading-[20px]">{text}</span>
              </div>
            ))}
          </div>
          <div className="mt-10 flex items-center gap-3 text-white/60 text-[13px] leading-[18px]">
            <div className="flex -space-x-2">
              {users.slice(0, 4).map((u) => (
                <img
                  key={u.id}
                  className="w-7 h-7 rounded-full border-2 border-[#1D1D1F] object-cover"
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
        <div className="w-full max-w-sm bg-panel border border-border rounded-[14px] p-6 sm:p-8 shadow-soft">
          <div className="flex justify-center lg:hidden mb-6">
            <Logo />
          </div>

          <div className="animate-fade-in-up">
            <h1 className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-textPrimary">
              {signup ? "Create your account" : "Welcome back"}
            </h1>
            <p className="text-[15px] leading-[20px] text-textSecondary mt-1.5">
              {signup
                ? "Start making progress that feels visible."
                : "Pick up where you left off."}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4 mt-6">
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

            {displayError && (
              <p className="text-[13px] leading-[18px] text-danger font-medium">
                {displayError}
              </p>
            )}

            <Button className="w-full mt-2" disabled={busy}>
              {authLoading
                ? "Please wait..."
                : signup
                  ? "Create Account"
                  : "Log In"}
            </Button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[12px] leading-[16px] text-textSecondary">
              or
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <button
            type="button"
            onClick={handleGoogleClick}
            disabled={busy}
            className="w-full min-h-[44px] rounded-full border border-border bg-panelAlt hover:bg-nested hig-transition text-[15px] leading-[20px] font-semibold text-textPrimary flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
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
            <span>
              {googleBusy
                ? "Connecting to Google..."
                : signup
                  ? "Sign up with Google"
                  : "Continue with Google"}
            </span>
          </button>

          <p className="text-center text-[15px] leading-[20px] text-textSecondary mt-6">
            {signup ? "Already have an account?" : "Don't have an account?"}{" "}
            <Link
              className="font-semibold text-textPrimary underline"
              to={signup ? "/login" : "/signup"}
            >
              {signup ? "Log in" : "Sign up"}
            </Link>
          </p>
          <p className="text-center text-[12px] leading-[16px] text-textSecondary mt-3">
            By continuing, you agree to Pulse workspace terms.
          </p>
        </div>
      </div>
    </div>
  );
}
