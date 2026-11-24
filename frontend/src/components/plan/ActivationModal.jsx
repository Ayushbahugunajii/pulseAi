import { useState } from "react";
import { KeyRound, CreditCard, Sparkles, AlertCircle, CheckCircle2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { usePulseStore } from "@/store/usePulseStore";

export default function ActivationModal({ onActivated }) {
  const {
    activationModalOpen,
    selectedPlanForActivation,
    closeActivationModal,
    activatePlan,
  } = usePulseStore();

  const [key, setKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!activationModalOpen) return null;

  const planType = selectedPlanForActivation === "yearly" ? "yearly" : "monthly";
  const planLabel = planType === "yearly" ? "Yearly (₹1,299/year)" : "Monthly (₹299/month)";

  const handleActivate = async (e) => {
    e?.preventDefault();
    if (!key.trim()) {
      setError("Please enter your activation key.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await activatePlan(planType, key.trim());
      if (res.ok) {
        setKey("");
        closeActivationModal();
        if (typeof onActivated === "function") {
          onActivated(res.message || "Premium plan activated successfully!");
        }
      } else {
        setError(res.error || "Invalid activation key. Please check and try again.");
      }
    } catch (err) {
      setError(err.message || "Failed to activate plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Activate Pulse Premium"
      onClose={() => !loading && closeActivationModal()}
      width="max-w-md"
    >
      <form onSubmit={handleActivate} className="p-5 md:p-6 space-y-4">
        <div className="flex items-center gap-2 p-3 bg-accent/10 border border-accent/20 rounded-xl">
          <Sparkles size={18} className="text-accent shrink-0" />
          <div className="text-xs">
            <span className="text-textSecondary">Selected plan: </span>
            <span className="font-bold text-textPrimary capitalize">{planLabel}</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-textSecondary uppercase tracking-wider mb-1.5">
            Activation Key
          </label>
          <div className="relative">
            <KeyRound
              size={16}
              className="absolute left-3 top-3 text-textSecondary"
            />
            <input
              type="text"
              autoFocus
              value={key}
              onChange={(e) => {
                setKey(e.target.value);
                if (error) setError("");
              }}
              disabled={loading}
              placeholder="Enter your key (e.g. gauchar...)"
              className="w-full h-10 pl-9 pr-3 bg-panelAlt border border-border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent disabled:opacity-60 font-mono"
            />
          </div>
          {error && (
            <div className="flex items-center gap-1.5 mt-2 text-xs text-danger font-medium">
              <AlertCircle size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Razorpay Gateway Placeholder Note */}
        <div className="p-3 bg-nested/50 border border-border/80 rounded-xl flex items-start gap-2.5">
          <CreditCard size={17} className="text-textSecondary shrink-0 mt-0.5" />
          <div className="text-xs text-textSecondary leading-relaxed">
            <span className="font-semibold text-textPrimary">Instant Activation: </span>
            Online payment checkout via Razorpay is coming soon. For now, enter your activation key to unlock Premium immediately.
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border mt-5">
          <Button
            type="button"
            variant="outline"
            onClick={closeActivationModal}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading || !key.trim()}
            className="flex items-center gap-1.5"
          >
            {loading ? (
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Activating...
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} />
                Activate {planType === "yearly" ? "Yearly" : "Monthly"}
              </span>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
