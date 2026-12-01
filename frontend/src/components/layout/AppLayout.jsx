import { useState, useEffect } from "react";
import { cx } from "@/lib/utils";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import Tour from "@/components/tour/Tour";
import UpgradeModal from "@/components/plan/UpgradeModal";
import ActivationModal from "@/components/plan/ActivationModal";
import Toast from "@/components/ui/Toast";
import SlackModal from "@/components/slack/SlackModal";
import BoardChannelPromptModal from "@/components/slack/BoardChannelPromptModal";
import { usePulseStore } from "@/store/usePulseStore";

export default function AppLayout({ children, boardId, boardName }) {
  const [sideOpen, setSideOpen] = useState(false);
  const [toast, setToast] = useState("");
  const { user, fetchPlan, fetchBoards } = usePulseStore();

  useEffect(() => {
    if (user) {
      fetchPlan();
      fetchBoards();
    }
  }, [user, fetchPlan, fetchBoards]);

  return (
    <div className="h-screen flex bg-page overflow-hidden">
      <div
        className={cx(
          "fixed inset-y-0 left-0 z-40 lg:static lg:flex",
          sideOpen ? "flex" : "hidden",
        )}
      >
        <Sidebar boardId={boardId} onClose={() => setSideOpen(false)} />
      </div>
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <Topbar onSidebar={() => setSideOpen(true)} boardName={boardName} />
        {children}
      </div>
      <Tour />
      <UpgradeModal />
      <ActivationModal onActivated={(msg) => setToast(msg)} />
      <BoardChannelPromptModal onCreated={(msg) => setToast(msg)} />
      <SlackModal />
      {toast && <Toast text={toast} onClose={() => setToast("")} />}
    </div>
  );
}
