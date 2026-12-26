import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Hash, Sparkles, Crown } from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { api } from "@/lib/api";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import SipperLogo from "@/components/ui/SipperLogo";

export default function BoardChannelPromptModal({ onCreated }) {
  const {
    boardChannelPrompt,
    closeBoardChannelPrompt,
    triggerSipperRefresh,
    openUpgradeModal,
    plan,
    workspace,
    fetchPlan,
  } = usePulseStore();
  const [creating, setCreating] = useState(false);
  const [togglingSync, setTogglingSync] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (!boardChannelPrompt) return null;

  const isPremium = Boolean(plan?.is_premium);
  const autoSyncActive = Boolean(plan?.auto_sync_sipper);

  const handleYes = async () => {
    setCreating(true);
    setError("");
    try {
      await api.createBoardSlackChannel(boardChannelPrompt.id);
      const boardName = boardChannelPrompt.name;
      triggerSipperRefresh();
      closeBoardChannelPrompt();
      if (onCreated) {
        onCreated(`Sipper channel created for "${boardName}"!`);
      }
    } catch (err) {
      if (err.code === "PLAN_LIMIT") {
        closeBoardChannelPrompt();
        openUpgradeModal(err.message);
      } else {
        setError(err.message || "Could not create channel");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleNo = () => {
    setError("");
    closeBoardChannelPrompt();
  };

  const handleToggleAutoSync = async () => {
    if (!isPremium) {
      openUpgradeModal(
        "Automatically add board members to their associated Sipper channel. No need to invite members manually."
      );
      return;
    }
    if (!workspace?.id) return;
    setTogglingSync(true);
    setError("");
    try {
      await api.toggleSlackAutoSync(workspace.id, !autoSyncActive);
      await fetchPlan();
      triggerSipperRefresh();
    } catch (err) {
      if (err.code === "PLAN_LIMIT") {
        openUpgradeModal(err.message);
      } else {
        setError(err.message);
      }
    } finally {
      setTogglingSync(false);
    }
  };

  return (
    <Modal
      title="Create Sipper Channel"
      onClose={handleNo}
      width="max-w-md"
    >
      <div className="p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-nested border border-border flex items-center justify-center shrink-0">
            <SipperLogo size={24} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-textPrimary">
              Would you like to create a Sipper channel for this board?
            </h3>
            <p className="text-xs text-textSecondary mt-1 leading-relaxed">
              Creating a channel for{" "}
              <span className="font-semibold text-textPrimary">
                "{boardChannelPrompt.name}"
              </span>{" "}
              is free for everyone. Free users can invite channel members manually inside Sipper.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-panelAlt border border-border flex items-center gap-2 text-xs text-textSecondary">
          <Hash size={14} className="text-accent shrink-0" />
          <span className="truncate font-mono text-textPrimary">
            #{String(boardChannelPrompt.name || "board")
              .toLowerCase()
              .replace(/[^a-z0-9_-]/g, "-")
              .replace(/^-+|-+$/g, "") || "board"}
          </span>
          <span className="ml-auto text-[10px] font-semibold text-success bg-success/15 px-2 py-0.5 rounded-full">
            Free
          </span>
        </div>

        {/* Clearly visible Premium feature button with short description */}
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-textPrimary">
              <Crown size={14} className="text-amber-500 shrink-0" />
              <span>Automatic Member Synchronization</span>
            </div>
            <button
              type="button"
              disabled={togglingSync}
              onClick={handleToggleAutoSync}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-500 text-black hover:brightness-105 transition-all cursor-pointer shrink-0"
            >
              <Sparkles size={11} />
              {togglingSync
                ? "Updating..."
                : autoSyncActive
                ? "Auto-Sync Enabled ✓"
                : isPremium
                ? "Enable Auto-Sync"
                : "Enable (Premium)"}
            </button>
          </div>
          <p className="text-[11px] text-textSecondary leading-relaxed">
            Automatically add board members to their associated Sipper channel. No need to invite members manually.
          </p>
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}

        <div className="flex items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              handleNo();
              navigate("/sipper");
            }}
            className="min-h-[44px] px-2 text-[13px] leading-[18px] font-medium text-textSecondary hover:text-textPrimary hover:underline cursor-pointer"
          >
            Open Sipper
          </button>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={handleNo} disabled={creating}>
              No
            </Button>
            <Button onClick={handleYes} disabled={creating}>
              <Check size={15} />
              {creating ? "Creating..." : "Yes"}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
