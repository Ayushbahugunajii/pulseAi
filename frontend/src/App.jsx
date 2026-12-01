import { useState, useEffect } from "react";
import { usePulseStore } from "@/store/usePulseStore";
import { Routes, Route, Navigate } from "react-router-dom";
import Protected from "@/components/layout/Protected";
import Auth from "@/pages/Auth";
import Home from "@/pages/Home";
import BoardView from "@/pages/BoardView";
import Settings from "@/pages/Settings";
import Onboarding from "@/pages/Onboarding";
import Sipper from "@/pages/Sipper";
import StartupLoader from "@/components/ui/StartupLoader";
import { getSocket } from "@/lib/socket";

export default function App() {
  const [startupDone, setStartupDone] = useState(false);
  const {
    restoreSession,
    authChecked,
    user,
    workspace,
    fetchNotifications,
    fetchBoards,
    fetchWeeklySummary,
  } = usePulseStore();

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    if (!user) return;

    fetchNotifications();
    fetchBoards();
    fetchWeeklySummary();

    const socket = getSocket();
    socket.emit("user:online", { userId: user.id, workspaceId: workspace?.id });

    const handleBoardUpdated = () => {
      fetchBoards();
      fetchWeeklySummary();
    };
    socket.on("board:updated", handleBoardUpdated);

    const interval = setInterval(() => {
      if (document.hidden) return;
      fetchNotifications();
      fetchBoards();
      fetchWeeklySummary();
    }, 5000);

    const onVisibilityChange = () => {
      if (!document.hidden) {
        fetchNotifications();
        fetchBoards();
        fetchWeeklySummary();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearInterval(interval);
      socket.off("board:updated", handleBoardUpdated);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [user, workspace?.id, fetchNotifications, fetchBoards, fetchWeeklySummary]);

  return (
    <>
      {!startupDone && (
        <StartupLoader
          isAuthReady={authChecked}
          onComplete={() => setStartupDone(true)}
        />
      )}
      {authChecked && (
        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route path="/signup" element={<Auth signup />} />
          <Route
            path="/"
            element={
              <Protected>
                <Home />
              </Protected>
            }
          />
          <Route
            path="/board/:boardId"
            element={
              <Protected>
                <BoardView />
              </Protected>
            }
          />
          <Route
            path="/settings/members"
            element={
              <Protected>
                <Settings members />
              </Protected>
            }
          />
          <Route
            path="/settings"
            element={
              <Protected>
                <Settings />
              </Protected>
            }
          />
          <Route
            path="/settings/profile"
            element={
              <Protected>
                <Settings />
              </Protected>
            }
          />
          <Route
            path="/sipper"
            element={
              <Protected>
                <Sipper />
              </Protected>
            }
          />
          <Route path="/chat" element={<Navigate to="/sipper" replace />} />
          <Route path="/slack" element={<Navigate to="/sipper" replace />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </>
  );
}
