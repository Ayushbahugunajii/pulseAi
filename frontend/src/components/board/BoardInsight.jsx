import WorkloadView from "@/components/board/WorkloadView";
import TimelineView from "@/components/board/TimelineView";
import DependenciesView from "@/components/board/DependenciesView";
import BurndownView from "@/components/board/BurndownView";
import AnalyticsView from "@/components/board/AnalyticsView";

export default function BoardInsight({ view, board, onCard }) {
  const cards = board.lists.flatMap((l) => l.cards);
  if (view === "workload") return <WorkloadView board={board} cards={cards} />;
  if (view === "timeline")
    return <TimelineView board={board} onCard={onCard} />;
  if (view === "dependencies")
    return <DependenciesView board={board} cards={cards} />;
  if (view === "burndown") return <BurndownView board={board} cards={cards} />;
  if (view === "analytics") return <AnalyticsView board={board} cards={cards} />;
  return null;
}
