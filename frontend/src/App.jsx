import { useEffect } from "react";
import { usePulseStore } from "@/store/usePulseStore";
import { Routes, Route, Navigate } from "react-router-dom";
import Protected from "@/components/layout/Protected";
import Auth from "@/pages/Auth";
import Home from "@/pages/Home";
import BoardView from "@/pages/BoardView";
import Settings from "@/pages/Settings";
import Onboarding from "@/pages/Onboarding";
export default function App() {
  const { restoreSession, authChecked, user, fetchNotifications } =
    usePulseStore();

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    if (user) fetchNotifications();
  }, [user]);

  if (!authChecked) {
    return null;
  }

  return (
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
        path="/settings/profile"
        element={
          <Protected>
            <Settings />
          </Protected>
        }
      />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
