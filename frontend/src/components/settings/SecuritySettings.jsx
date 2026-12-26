import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, KeyRound, LogOut } from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { disconnectSocket } from "@/lib/socket";
import Button from "@/components/ui/Button";

export default function SecuritySettings() {
  const { user, changePassword, logout } = usePulseStore();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const hasPassword = Boolean(user?.has_password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", text: "" });

    if (newPassword.length < 6) {
      setStatus({
        type: "error",
        text: "New password must be at least 6 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatus({
        type: "error",
        text: "New passwords do not match.",
      });
      return;
    }

    setSaving(true);
    const res = await changePassword(currentPassword, newPassword);
    setSaving(false);

    if (res.ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setStatus({ type: "success", text: res.message || "Password updated." });
    } else {
      setStatus({ type: "error", text: res.error });
    }
  };

  const handleLogout = () => {
    disconnectSocket();
    logout();
    navigate("/login");
  };

  const inputCls =
    "w-full min-h-[44px] px-3.5 rounded-[10px] border border-border bg-panelAlt text-[15px] leading-[20px] text-textPrimary outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";

  return (
    <div className="space-y-5">
      <section className="bg-panel rounded-[14px] border border-border p-5 md:p-6 shadow-soft">
        <div className="flex items-center gap-2 mb-1">
          <KeyRound size={17} className="text-textPrimary" />
          <h2 className="text-[17px] leading-[22px] font-semibold text-textPrimary">
            {hasPassword ? "Change Password" : "Set Account Password"}
          </h2>
        </div>
        <p className="text-[13px] leading-[18px] text-textSecondary mb-5">
          {hasPassword
            ? "Keep your Pulse AI account secure with a strong password."
            : "Your account was created via Google Sign-In. You can optionally set a password for email login."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
          {hasPassword && (
            <div>
              <label className="block text-[13px] leading-[18px] font-medium text-textPrimary mb-1.5">
                Current password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputCls}
                placeholder="••••••••"
              />
            </div>
          )}

          <div>
            <label className="block text-[13px] leading-[18px] font-medium text-textPrimary mb-1.5">
              New password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputCls}
              placeholder="At least 6 characters"
            />
          </div>

          <div>
            <label className="block text-[13px] leading-[18px] font-medium text-textPrimary mb-1.5">
              Confirm new password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputCls}
              placeholder="Re-enter new password"
            />
          </div>

          {status.text && (
            <p
              className={`text-[13px] leading-[18px] font-medium ${
                status.type === "error" ? "text-danger" : "text-success"
              }`}
            >
              {status.text}
            </p>
          )}

          <Button type="submit" disabled={saving}>
            {saving
              ? "Updating..."
              : hasPassword
                ? "Update Password"
                : "Set Password"}
          </Button>
        </form>
      </section>

      <section className="bg-panel rounded-[14px] border border-border p-5 md:p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary flex items-center gap-2">
              <Shield size={17} className="text-textPrimary" />
              Session & Logout
            </h3>
            <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
              Sign out of your Pulse AI account on this device.
            </p>
          </div>
          <Button variant="danger" onClick={handleLogout}>
            <LogOut size={15} />
            Log out
          </Button>
        </div>
      </section>
    </div>
  );
}
