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
import CalendarModal from "@/components/calendar/CalendarModal";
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
    <div className="h-screen flex bg-page text-textPrimary overflow-hidden">
      {/* Mobile drawer scrim (no blur so Sidebar Liquid Glass never stacks on glass) */}
      {sideOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/35 dark:bg-black/60 lg:hidden animate-fade-in"
          onClick={() => setSideOpen(false)}
          aria-hidden="true"
        />
      )}

      <div
        className={cx(
          "fixed inset-y-0 left-0 z-40 lg:static lg:flex p-0 lg:p-2 lg:pr-0",
          sideOpen ? "flex" : "hidden",
        )}
      >
        <Sidebar boardId={boardId} onClose={() => setSideOpen(false)} />
      </div>

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="p-2 pb-0 lg:px-3 lg:pt-2 shrink-0 relative z-40">
          <Topbar onSidebar={() => setSideOpen(true)} boardName={boardName} />
        </div>
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative z-10">
          {children}
        </div>
      </div>

      <Tour />
      <UpgradeModal />
      <ActivationModal onActivated={(msg) => setToast(msg)} />
      <BoardChannelPromptModal onCreated={(msg) => setToast(msg)} />
      <SlackModal />
      <CalendarModal />
      {toast && <Toast text={toast} onClose={() => setToast("")} />}
    </div>
  );
}
