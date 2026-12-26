import { Link } from "react-router-dom";
import { Crown, Mail, Building2, CheckCircle2 } from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import Button from "@/components/ui/Button";
import SipperLogo from "@/components/ui/SipperLogo";

export default function AccountSettings() {
  const { user, workspace, plan, openUpgradeModal } = usePulseStore();

  return (
    <div className="space-y-5">
      <section className="bg-panel rounded-[14px] border border-border p-5 md:p-6 shadow-soft">
        <h2 className="text-[17px] leading-[22px] font-semibold text-textPrimary mb-1">
          Account Settings
        </h2>
        <p className="text-[13px] leading-[18px] text-textSecondary mb-5">
          View your verified login identity, workspace, and subscription tier.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-[14px] bg-panelAlt border border-border">
            <div className="flex items-center gap-2 text-[12px] leading-[16px] font-semibold text-textSecondary mb-1">
              <Mail size={14} />
              Account Email
            </div>
            <div className="text-[15px] leading-[20px] font-semibold text-textPrimary truncate">
              {user?.email}
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1 text-[12px] leading-[16px] font-medium text-success">
              <CheckCircle2 size={13} />
              {user?.auth_provider === "google" || user?.has_google
                ? "Verified Google / Gmail Account"
                : "Standard Pulse Account"}
            </div>
          </div>

          <div className="p-4 rounded-[14px] bg-panelAlt border border-border">
            <div className="flex items-center gap-2 text-[12px] leading-[16px] font-semibold text-textSecondary mb-1">
              <Building2 size={14} />
              Active Workspace
            </div>
            <div className="text-[15px] leading-[20px] font-semibold text-textPrimary truncate">
              {workspace?.name || "My Workspace"}
            </div>
            <div className="text-[12px] leading-[16px] text-textSecondary mt-1">
              {plan?.usage?.boards || 0} boards · {plan?.usage?.members || 1}{" "}
              members
            </div>
          </div>
        </div>
      </section>

      <section className="bg-panel rounded-[14px] border border-border p-5 md:p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Crown size={17} className="text-textPrimary" />
              <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary">
                Subscription Plan:{" "}
                <span className="capitalize">{plan?.plan || "free"}</span>
              </h3>
            </div>
            <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
              {plan?.is_premium
                ? `Premium features unlocked${
                    plan.expires_at
                      ? ` · Renews / expires ${new Date(plan.expires_at).toLocaleDateString()}`
                      : ""
                  }`
                : "You are on the Free plan. Upgrade for unlimited boards, members, and Sipper auto-sync."}
            </p>
          </div>
          <Button onClick={() => openUpgradeModal()}>
            {plan?.is_premium ? "View Plan Details" : "Upgrade to Premium"}
          </Button>
        </div>
      </section>

      <section className="bg-panel rounded-[14px] border border-border p-5 md:p-6 shadow-soft">
        <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary mb-1">
          Connected Workspace Chat
        </h3>
        <p className="text-[13px] leading-[18px] text-textSecondary mb-4">
          Collaborate with teammates and link board channels inside Sipper.
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3 bg-panelAlt border border-border rounded-[14px] p-4">
          <div className="flex items-center gap-3">
            <SipperLogo size={32} />
            <div>
              <div className="text-[15px] leading-[20px] font-semibold text-textPrimary">
                Sipper Chat
              </div>
              <div className="text-[13px] leading-[18px] text-textSecondary">
                Integrated dark-mode workspace messaging for Pulse AI.
              </div>
            </div>
          </div>
          <Link to="/sipper">
            <Button variant="secondary">Open Sipper</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
