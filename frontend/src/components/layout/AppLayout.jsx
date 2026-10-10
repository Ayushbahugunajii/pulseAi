import { useState } from "react";
import { cx } from "@/lib/utils";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import Tour from "@/components/tour/Tour";

export default function AppLayout({ children, boardId, boardName }) {
  const [sideOpen, setSideOpen] = useState(false);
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
    </div>
  );
}
