import { useMemo, useState } from "react";
import {
  ArrowDown,
  CalendarDays,
  CheckCircle2,
  Clock,
  GitBranch,
  Layers,
  AlertTriangle,
  Target,
  Link2,
} from "lucide-react";
import { cx, fmtDate, isOverdue } from "@/lib/utils";
import { AvatarStack } from "@/components/ui/Avatar";

export default function DependenciesView({ board, cards = [] }) {
  const [selectedListId, setSelectedListId] = useState("all");

  const listsById = useMemo(() => {
    const map = {};
    (board?.lists || []).forEach((l) => {
      map[l.id] = l.name;
    });
    return map;
  }, [board]);

  const { chain, stats } = useMemo(() => {
    const filtered =
      selectedListId === "all"
        ? cards
        : cards.filter((c) => c.list_id === selectedListId);

    const sorted = [...filtered].sort((a, b) => {
      if (a.due_date && b.due_date) {
        return new Date(a.due_date) - new Date(b.due_date);
      }
      if (a.due_date) return -1;
      if (b.due_date) return 1;
      return 0;
    });

    const chainItems = sorted.slice(0, 8).map((card, i) => ({
      card,
      dependsOn: i > 0 ? sorted[i - 1] : null,
      index: i,
    }));

    const completedCount = sorted.filter((c) => c.is_completed).length;
    const overdueCount = sorted.filter(
      (c) => !c.is_completed && c.due_date && isOverdue(c.due_date),
    ).length;
    const blockedCount = chainItems.filter(
      (item) =>
        item.dependsOn &&
        !item.dependsOn.is_completed &&
        !item.card.is_completed,
    ).length;

    return {
      chain: chainItems,
      stats: {
        totalLinked: chainItems.length,
        completed: completedCount,
        overdue: overdueCount,
        blocked: blockedCount,
      },
    };
  }, [cards, selectedListId]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-5 md:p-7 max-w-6xl w-full mx-auto space-y-6 animate-fade-in">
      {/* Header & List Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-[22px] leading-[28px] font-semibold tracking-[-0.015em] text-textPrimary">
              Dependency Flow
            </h2>
            <span className="text-[12px] leading-[16px] font-semibold px-2.5 py-0.5 rounded-full bg-accentTint text-accent">
              Critical Path
            </span>
          </div>
          <p className="text-[13px] leading-[18px] text-textSecondary mt-1">
            Execution sequence, upstream blockers, and schedule risks across{" "}
            {board?.name || "this board"}.
          </p>
        </div>

        {(board?.lists || []).length > 0 && (
          <div className="flex items-center gap-1 bg-panelAlt border border-border p-1 rounded-full self-start sm:self-auto overflow-x-auto max-w-full no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedListId("all")}
              className={cx(
                "min-h-[36px] px-3.5 rounded-full text-[13px] leading-[18px] font-medium hig-transition whitespace-nowrap cursor-pointer",
                selectedListId === "all"
                  ? "bg-panel text-textPrimary font-semibold shadow-soft"
                  : "text-textSecondary hover:text-textPrimary",
              )}
            >
              All Lists
            </button>
            {(board?.lists || []).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setSelectedListId(l.id)}
                className={cx(
                  "min-h-[36px] px-3.5 rounded-full text-[13px] leading-[18px] font-medium hig-transition whitespace-nowrap cursor-pointer",
                  selectedListId === l.id
                    ? "bg-panel text-textPrimary font-semibold shadow-soft"
                    : "text-textSecondary hover:text-textPrimary",
                )}
              >
                {l.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {chain.length === 0 ? (
        <div className="bg-panel border border-border rounded-[14px] p-10 text-center max-w-md mx-auto mt-6 shadow-soft">
          <div className="w-12 h-12 rounded-[14px] bg-accentTint text-accent flex items-center justify-center mx-auto mb-4">
            <GitBranch size={22} />
          </div>
          <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary mb-1">
            No cards in sequence yet
          </h3>
          <p className="text-[15px] leading-[20px] text-textSecondary">
            Add cards with due dates to visualize your critical execution path
            and blockers.
          </p>
        </div>
      ) : (
        <>
          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
                  Sequence Steps
                </span>
                <div className="w-8 h-8 rounded-[10px] bg-accentTint text-accent flex items-center justify-center">
                  <Layers size={15} />
                </div>
              </div>
              <div className="text-[28px] leading-[34px] font-bold text-textPrimary">
                {stats.totalLinked}
              </div>
              <div className="text-[13px] leading-[18px] text-textSecondary mt-1">
                Ordered by target schedule
              </div>
            </div>

            <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
                  Waiting Upstream
                </span>
                <div className="w-8 h-8 rounded-[10px] bg-panelAlt text-textPrimary flex items-center justify-center">
                  <Link2 size={15} />
                </div>
              </div>
              <div className="text-[28px] leading-[34px] font-bold text-textPrimary">
                {stats.blocked}
              </div>
              <div className="text-[13px] leading-[18px] text-textSecondary mt-1">
                Dependent on earlier tasks
              </div>
            </div>

            <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
                  Cleared
                </span>
                <div className="w-8 h-8 rounded-[10px] bg-success/15 text-success flex items-center justify-center">
                  <CheckCircle2 size={15} />
                </div>
              </div>
              <div className="text-[28px] leading-[34px] font-bold text-textPrimary">
                {stats.completed}
              </div>
              <div className="text-[13px] leading-[18px] text-success mt-1 font-medium">
                Completed milestones
              </div>
            </div>

            <div className="bg-panel border border-border rounded-[14px] p-4 shadow-soft">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12px] leading-[16px] font-semibold text-textSecondary uppercase tracking-wide">
                  Bottleneck Risk
                </span>
                <div className="w-8 h-8 rounded-[10px] bg-danger/10 text-danger flex items-center justify-center">
                  <AlertTriangle size={15} />
                </div>
              </div>
              <div
                className={cx(
                  "text-[28px] leading-[34px] font-bold",
                  stats.overdue > 0 ? "text-danger" : "text-textPrimary",
                )}
              >
                {stats.overdue}
              </div>
              <div className="text-[13px] leading-[18px] text-textSecondary mt-1">
                {stats.overdue === 0
                  ? "No overdue blockers"
                  : "Overdue cards delaying chain"}
              </div>
            </div>
          </div>

          {/* Connected Dependency Pipeline */}
          <div className="bg-panel border border-border rounded-[14px] p-5 md:p-6 shadow-soft">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-[17px] leading-[22px] font-semibold text-textPrimary">
                  Sequential Execution Pipeline
                </h3>
                <p className="text-[13px] leading-[18px] text-textSecondary">
                  Upstream tasks pass momentum down the chain
                </p>
              </div>
              <span className="text-[13px] leading-[18px] text-textSecondary font-medium hidden sm:inline-flex items-center gap-1.5">
                <Target size={15} className="text-success" /> Showing top{" "}
                {chain.length} stages
              </span>
            </div>

            <div className="space-y-1">
              {chain.map((item, i) => {
                const { card, dependsOn } = item;
                const listName = listsById[card.list_id] || "Backlog";
                const cardOverdue =
                  !card.is_completed && card.due_date && isOverdue(card.due_date);
                const waitingOnPrev =
                  dependsOn && !dependsOn.is_completed && !card.is_completed;

                const statusPill = card.is_completed
                  ? {
                      label: "Completed",
                      cls: "bg-success/15 text-success",
                      icon: CheckCircle2,
                    }
                  : cardOverdue
                    ? {
                        label: "Bottleneck",
                        cls: "bg-danger/10 text-danger",
                        icon: AlertTriangle,
                      }
                    : waitingOnPrev
                      ? {
                          label: "Queued",
                          cls: "bg-nested text-textPrimary",
                          icon: Clock,
                        }
                      : {
                          label: "Ready",
                          cls: "bg-accentTint text-accent",
                          icon: Target,
                        };

                const StatusIcon = statusPill.icon;

                return (
                  <div key={card.id}>
                    <div
                      className={cx(
                        "flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-[14px] border hig-transition",
                        card.is_completed
                          ? "bg-panelAlt/60 border-border"
                          : cardOverdue
                            ? "bg-danger/[0.04] border-danger/35"
                            : "bg-panelAlt border-border",
                      )}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div
                          className={cx(
                            "w-9 h-9 rounded-[10px] flex items-center justify-center text-[13px] font-bold shrink-0",
                            card.is_completed
                              ? "bg-success text-white"
                              : cardOverdue
                                ? "bg-danger text-white"
                                : "bg-accent text-accentFg",
                          )}
                        >
                          {card.is_completed ? (
                            <CheckCircle2 size={16} />
                          ) : (
                            `0${i + 1}`
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={cx(
                                "text-[15px] leading-[20px] font-semibold text-textPrimary truncate",
                                card.is_completed &&
                                  "line-through text-textSecondary",
                              )}
                            >
                              {card.title}
                            </span>
                            <span className="text-[12px] leading-[16px] font-medium px-2 py-0.5 rounded-md bg-panel border border-border text-textSecondary">
                              {listName}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 text-[13px] leading-[18px] text-textSecondary mt-1 flex-wrap">
                            {dependsOn ? (
                              <span className="inline-flex items-center gap-1">
                                <Link2 size={12} />
                                Follows{" "}
                                <strong className="font-semibold text-textPrimary">
                                  {dependsOn.title}
                                </strong>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-success font-medium">
                                <Target size={12} /> Entry milestone
                              </span>
                            )}
                            {(card.assignees || []).length > 0 && (
                              <>
                                <span>·</span>
                                <AvatarStack people={card.assignees} max={3} />
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2.5 pl-12 sm:pl-0 shrink-0">
                        {card.due_date && (
                          <span
                            className={cx(
                              "inline-flex items-center gap-1 text-[12px] leading-[16px] font-medium px-2.5 py-1 rounded-[10px] border",
                              cardOverdue
                                ? "bg-danger/10 text-danger border-danger/25"
                                : "bg-panel text-textSecondary border-border",
                            )}
                          >
                            <CalendarDays size={12} />
                            {fmtDate(card.due_date)}
                          </span>
                        )}

                        <span
                          className={cx(
                            "inline-flex items-center gap-1 text-[12px] leading-[16px] font-semibold px-2.5 py-1 rounded-full",
                            statusPill.cls,
                          )}
                        >
                          <StatusIcon size={12} />
                          {statusPill.label}
                        </span>
                      </div>
                    </div>

                    {i < chain.length - 1 && (
                      <div className="flex items-center pl-8 py-1">
                        <div className="flex flex-col items-center">
                          <div className="w-0.5 h-3 bg-border" />
                          <ArrowDown
                            size={13}
                            className="text-textSecondary -mt-1"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
