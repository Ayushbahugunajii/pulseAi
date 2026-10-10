import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Activity, CheckSquare, BarChart3, Sparkles, Zap, Slack } from 'lucide-react';
import { usePulseStore } from '@/store/usePulseStore';
import { users } from '@/lib/mockData';
import Logo from '@/components/ui/Logo';
import Field from '@/components/ui/Field';
import Button from '@/components/ui/Button';

export default function Auth({ signup = false }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  // const { setUser } = usePulseStore();
  const {
    signup: doSignup,
    login: doLogin,
    authLoading,
    authError,
  } = usePulseStore();
  const navigate = useNavigate();

  // NOTE: this is still a mock login — it never calls the backend.
  // Swap this for a real POST to /api/auth/login or /api/auth/signup
  // (see the backend auth routes) once you're ready to wire it up.
const submit = async (e) => {
  e.preventDefault();
  const ok = signup
    ? await doSignup(form.name, form.email, form.password)
    : await doLogin(form.email, form.password);
  if (ok) {
    const currentUser = usePulseStore.getState().user;
    navigate(currentUser?.has_completed_onboarding ? "/" : "/onboarding");
  }
};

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
            <span className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mb-6">
              <Activity
                size={26}
                strokeWidth={2.5}
                className="text-textPrimary"
              />
            </span>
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
                Workload, timeline, and burndown at a glance
              </span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <Sparkles size={16} className="text-accent" />
              </span>
              <span className="text-sm">
                AI-powered subtasks and comment summaries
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
          <div className="absolute bottom-0 left-0 right-0 flex items-center gap-3 text-white/40 text-xs">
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
            className="space-y-4 mt-7 animate-fade-in-up"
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
            {authError && <p className="text-xs text-danger">{authError}</p>}
            <Button className="w-full h-11 mt-2 text-base">
              {signup ? "Create Account" : "Log In"}
            </Button>
          </form>
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-textSecondary">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>
          <button
            onClick={submit}
            className="w-full h-11 rounded-lg border border-border bg-panel hover:bg-nested transition-colors text-sm font-semibold flex items-center justify-center gap-2"
          >
            <Slack size={18} className="text-textSecondary" />
            Continue with Slack
          </button>
          <p className="text-center text-sm text-textSecondary mt-7">
            {signup ? "Already have an account?" : "Don't have an account?"}{" "}
            <p className="text-center text-sm text-textSecondary mt-7">
              {signup ? "Already have an account?" : "Don't have an account?"}{" "}
              <Link
                className="font-semibold text-textPrimary underline"
                to={signup ? "/login" : "/signup"}
              >
                {signup ? "Log in" : "Sign up"}
              </Link>
            </p>
          </p>
          <p className="text-center text-xs text-textSecondary mt-5">
            By continuing, you agree to Pulse workspace terms.
          </p>
        </div>
      </div>
    </div>
  );
}
