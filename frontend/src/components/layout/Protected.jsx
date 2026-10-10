import { Navigate } from "react-router-dom";
import { usePulseStore } from "@/store/usePulseStore";

export default function Protected({ children }) {
  const { user } = usePulseStore();
  if (!user) return <Navigate to="/login" replace />;
  if (!user.onboarding_completed) return <Navigate to="/onboarding" replace />;
  return children;
}
