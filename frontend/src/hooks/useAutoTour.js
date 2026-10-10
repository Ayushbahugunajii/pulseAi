import { useEffect } from "react";
import { usePulseStore } from "@/store/usePulseStore";

// Starts a tour automatically the first time the user reaches a page.
// `after` = another tour that must be finished first. `ready` = page has loaded.
export default function useAutoTour(id, { ready = true, after } = {}) {
  const user = usePulseStore((s) => s.user);
  const startTour = usePulseStore((s) => s.startTour);

  const seenList = (user?.tours_seen || "").split(",").filter(Boolean);
  const seen = seenList.includes(id);
  const blocked = !!after && !seenList.includes(after);

  useEffect(() => {
    if (!user || seen || blocked || !ready) return undefined;
    const timer = setTimeout(() => startTour(id), 700);
    return () => clearTimeout(timer);
  }, [user?.id, seen, blocked, ready, id]);
}
