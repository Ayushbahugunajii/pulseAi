import { useState, useEffect, useMemo, useRef } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  Clock,
  Trash2,
  Edit3,
  Lock,
  Check,
  Tag,
  AtSign,
} from "lucide-react";
import { usePulseStore } from "@/store/usePulseStore";
import { Avatar, AvatarStack } from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { cx } from "@/lib/utils";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 07:00 - 21:00
const EMPTY_ARRAY = [];
const EMPTY_PERMS = {
  is_board_owner: false,
  can_create_unlinked: false,
  creatable_card_ids: [],
  can_manage_any: false,
};

function toDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseDateStr(str) {
  if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return new Date();
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDaysToStr(dateStr, delta) {
  const d = parseDateStr(dateStr);
  d.setDate(d.getDate() + delta);
  return toDateStr(d);
}

function formatReadableDate(dateStr) {
  const d = parseDateStr(dateStr);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function timeToMinutes(t) {
  if (!t || typeof t !== "string") return 0;
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function buildMonthGrid(year, monthIndex) {
  const first = new Date(year, monthIndex, 1);
  const startDow = first.getDay();
  const startDate = new Date(year, monthIndex, 1 - startDow);
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const cur = new Date(startDate);
    cur.setDate(startDate.getDate() + i);
    cells.push({
      dateStr: toDateStr(cur),
      dayNum: cur.getDate(),
      inMonth: cur.getMonth() === monthIndex,
    });
  }
  return cells;
}

function getWeekDates(dateStr) {
  const d = parseDateStr(dateStr);
  const dow = d.getDay();
  const start = new Date(d);
  start.setDate(d.getDate() - dow);
  return Array.from({ length: 7 }, (_, i) => {
    const cur = new Date(start);
    cur.setDate(start.getDate() + i);
    return {
      dateStr: toDateStr(cur),
      weekday: WEEKDAYS[cur.getDay()],
      dayNum: cur.getDate(),
      monthShort: cur.toLocaleDateString("en-US", { month: "short" }),
    };
  });
}

export default function CalendarModal() {
  const calendarModalOpen = usePulseStore((s) => s.calendarModalOpen);
  const closeCalendarModal = usePulseStore((s) => s.closeCalendarModal);
  if (!calendarModalOpen) return null;
  return <CalendarModalInner onClose={closeCalendarModal} />;
}

function CalendarModalInner({ onClose }) {
  const user = usePulseStore((s) => s.user);
  const boards = usePulseStore((s) => s.boards);
  const calendarBoardId = usePulseStore((s) => s.calendarBoardId);
  const fetchBoardDetail = usePulseStore((s) => s.fetchBoardDetail);
  const fetchCalendarTasks = usePulseStore((s) => s.fetchCalendarTasks);
  const createCalendarTask = usePulseStore((s) => s.createCalendarTask);
  const updateCalendarTask = usePulseStore((s) => s.updateCalendarTask);
  const deleteCalendarTask = usePulseStore((s) => s.deleteCalendarTask);
  const calendarTasksByBoard = usePulseStore((s) => s.calendarTasksByBoard);
  const calendarPermissionsByBoard = usePulseStore(
    (s) => s.calendarPermissionsByBoard,
  );
  const calendarMembersByBoard = usePulseStore((s) => s.calendarMembersByBoard);

  const todayStr = useMemo(() => toDateStr(new Date()), []);
  const [selectedBoardId, setSelectedBoardId] = useState(
    calendarBoardId || boards[0]?.id || "",
  );
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [cursorMonth, setCursorMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [viewMode, setViewMode] = useState("month"); // "month" | "week"
  const [loading, setLoading] = useState(false);

  // Task form / inspector state
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [taskDate, setTaskDate] = useState(todayStr);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [cardId, setCardId] = useState("");
  const [selectedAssignees, setSelectedAssignees] = useState([]);
  const [mentionInput, setMentionInput] = useState("");
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionHighlight, setMentionHighlight] = useState(0);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const mentionInputRef = useRef(null);

  useEffect(() => {
    if (!selectedBoardId && boards.length > 0) {
      setSelectedBoardId(boards[0].id);
    }
  }, [boards, selectedBoardId]);

  useEffect(() => {
    if (!selectedBoardId) return;
    let active = true;
    setLoading(true);
    Promise.all([
      fetchCalendarTasks(selectedBoardId),
      fetchBoardDetail(selectedBoardId),
    ]).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedBoardId, fetchCalendarTasks, fetchBoardDetail]);

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === selectedBoardId) || null,
    [boards, selectedBoardId],
  );
  const tasks = calendarTasksByBoard[selectedBoardId] || EMPTY_ARRAY;
  const permissions =
    calendarPermissionsByBoard[selectedBoardId] || EMPTY_PERMS;
  const mentionableMembers =
    calendarMembersByBoard[selectedBoardId] || EMPTY_ARRAY;

  const boardCards = useMemo(() => {
    if (!activeBoard?.lists) return [];
    const list = [];
    for (const l of activeBoard.lists) {
      for (const c of l.cards || []) {
        list.push({ ...c, list_name: l.name });
      }
    }
    return list;
  }, [activeBoard]);

  const selectableCards = useMemo(() => {
    if (permissions.is_board_owner) return boardCards;
    const allowedSet = new Set(permissions.creatable_card_ids || []);
    return boardCards.filter(
      (c) => allowedSet.has(c.id) || c.created_by === user?.id,
    );
  }, [boardCards, permissions, user?.id]);

  const canManageTask = (task) => {
    if (!task) return false;
    if (permissions.is_board_owner) return true;
    return !!(
      task.card_id &&
      (task.card_created_by === user?.id ||
        permissions.creatable_card_ids?.includes(task.card_id))
    );
  };

  const monthCells = useMemo(
    () => buildMonthGrid(cursorMonth.year, cursorMonth.month),
    [cursorMonth],
  );
  const weekDays = useMemo(() => getWeekDates(selectedDate), [selectedDate]);

  const tasksByDate = useMemo(() => {
    const map = {};
    for (const t of tasks) {
      if (!map[t.task_date]) map[t.task_date] = [];
      map[t.task_date].push(t);
    }
    return map;
  }, [tasks]);

  const selectedDayTasks = tasksByDate[selectedDate] || EMPTY_ARRAY;

  const filteredMentions = useMemo(() => {
    const atIdx = mentionInput.lastIndexOf("@");
    if (atIdx === -1) return [];
    const query = mentionInput.slice(atIdx + 1).trim().toLowerCase();
    const chosenIds = new Set(selectedAssignees.map((m) => m.id));
    return mentionableMembers.filter((m) => {
      if (chosenIds.has(m.id)) return false;
      if (!query) return true;
      return (
        (m.name || "").toLowerCase().includes(query) ||
        (m.email || "").toLowerCase().includes(query)
      );
    });
  }, [mentionInput, mentionableMembers, selectedAssignees]);

  const monthLabel = new Date(
    cursorMonth.year,
    cursorMonth.month,
    1,
  ).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const weekLabel = `${weekDays[0].monthShort} ${weekDays[0].dayNum} – ${weekDays[6].monthShort} ${weekDays[6].dayNum}`;

  const shiftPeriod = (dir) => {
    if (viewMode === "week") {
      const next = addDaysToStr(selectedDate, dir * 7);
      const d = parseDateStr(next);
      setSelectedDate(next);
      setCursorMonth({ year: d.getFullYear(), month: d.getMonth() });
      return;
    }
    const nextDate = new Date(cursorMonth.year, cursorMonth.month + dir, 1);
    setCursorMonth({ year: nextDate.getFullYear(), month: nextDate.getMonth() });
  };

  const jumpToday = () => {
    const now = new Date();
    setSelectedDate(toDateStr(now));
    setCursorMonth({ year: now.getFullYear(), month: now.getMonth() });
  };

  const openCreateForm = (dateStr, defaultStart = "09:00", defaultEnd = "10:00") => {
    if (!permissions.can_manage_any) return;
    setViewingTask(null);
    setEditingTask(null);
    setTitle("");
    setDescription("");
    setTaskDate(dateStr || selectedDate);
    setStartTime(defaultStart);
    setEndTime(defaultEnd);
    setCardId(
      permissions.is_board_owner ? "" : selectableCards[0]?.id || "",
    );
    setSelectedAssignees([]);
    setMentionInput("");
    setMentionOpen(false);
    setFormError("");
    setFormOpen(true);
  };

  const openEditForm = (task) => {
    if (!canManageTask(task)) {
      setFormOpen(false);
      setEditingTask(null);
      setViewingTask(task);
      return;
    }
    setViewingTask(null);
    setEditingTask(task);
    setTitle(task.title || "");
    setDescription(task.description || "");
    setTaskDate(task.task_date || selectedDate);
    setStartTime(task.start_time || "09:00");
    setEndTime(task.end_time || "10:00");
    setCardId(task.card_id || "");
    setSelectedAssignees(task.assignees || []);
    setMentionInput("");
    setMentionOpen(false);
    setFormError("");
    setFormOpen(true);
  };

  const handleDateClick = (dateStr, inMonth = true) => {
    setSelectedDate(dateStr);
    if (!inMonth) {
      const d = parseDateStr(dateStr);
      setCursorMonth({ year: d.getFullYear(), month: d.getMonth() });
    }
    if (permissions.can_manage_any) {
      openCreateForm(dateStr);
    } else {
      setFormOpen(false);
      setViewingTask(null);
    }
  };

  const pickMentionMember = (member) => {
    if (!member) return;
    if (!selectedAssignees.some((m) => m.id === member.id)) {
      setSelectedAssignees((prev) => [...prev, member]);
    }
    const atIdx = mentionInput.lastIndexOf("@");
    const prefix = atIdx >= 0 ? mentionInput.slice(0, atIdx).trimEnd() : "";
    setMentionInput(prefix);
    setMentionOpen(false);
    setMentionHighlight(0);
    mentionInputRef.current?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBoardId) return;
    if (!title.trim()) {
      setFormError("Please enter a task title.");
      return;
    }
    if (!permissions.is_board_owner && !cardId) {
      setFormError("Select one of your cards to link this calendar task.");
      return;
    }
    if (endTime <= startTime) {
      setFormError("End time must be after start time.");
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      const payload = {
        board_id: selectedBoardId,
        card_id: cardId || null,
        title: title.trim(),
        description: description.trim(),
        task_date: taskDate,
        start_time: startTime,
        end_time: endTime,
        assignee_ids: selectedAssignees.map((m) => m.id),
      };

      if (editingTask) {
        await updateCalendarTask(editingTask.id, payload);
      } else {
        await createCalendarTask(payload);
      }
      setSelectedDate(taskDate);
      const d = parseDateStr(taskDate);
      setCursorMonth({ year: d.getFullYear(), month: d.getMonth() });
      setFormOpen(false);
      setEditingTask(null);
    } catch (err) {
      setFormError(err.message || "Could not save calendar task.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (task) => {
    if (!canManageTask(task)) return;
    setSaving(true);
    setFormError("");
    try {
      await deleteCalendarTask(selectedBoardId, task.id);
      if (editingTask?.id === task.id) {
        setFormOpen(false);
        setEditingTask(null);
      }
      if (viewingTask?.id === task.id) {
        setViewingTask(null);
      }
    } catch (err) {
      setFormError(err.message || "Could not delete task.");
    } finally {
      setSaving(false);
    }
  };

  const isAssignedToMe = (task) =>
    (task.assignees || []).some((a) => a.id === user?.id);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 dark:bg-black/65 flex items-center justify-center p-2 sm:p-4 animate-fade-in"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Board Calendar & Weekly Timetable"
        className="liquid-glass rounded-[20px] w-full max-w-6xl h-[92vh] max-h-[900px] flex flex-col overflow-hidden animate-modal-in text-textPrimary"
      >
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-3 border-b border-border flex flex-wrap items-center justify-between gap-3 shrink-0 bg-panel/70">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-[10px] bg-black text-white flex items-center justify-center shrink-0">
              <CalendarDays size={18} />
            </span>

            <div className="min-w-0">
              <h2 className="text-[17px] leading-[22px] font-bold tracking-tight text-textPrimary">
                Calendar
              </h2>
            </div>

            {/* Board Selector */}
            <select
              aria-label="Select board"
              value={selectedBoardId}
              onChange={(e) => {
                setSelectedBoardId(e.target.value);
                setFormOpen(false);
                setEditingTask(null);
                setViewingTask(null);
              }}
              className="min-h-[38px] max-w-[200px] bg-panel border border-border rounded-full px-3 text-[13px] font-semibold text-textPrimary outline-none focus:border-accent"
            >
              {boards.length === 0 ? (
                <option value="">No boards</option>
              ) : (
                boards.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))
              )}
            </select>

            {/* Prev / Label / Next */}
            <div className="flex items-center gap-1 bg-panel border border-border rounded-full p-0.5">
              <button
                type="button"
                onClick={() => shiftPeriod(-1)}
                aria-label="Previous"
                className="w-8 h-8 rounded-full hover:bg-nested flex items-center justify-center text-textPrimary cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="px-2 text-[13px] font-semibold text-textPrimary min-w-[128px] text-center">
                {viewMode === "month" ? monthLabel : weekLabel}
              </span>
              <button
                type="button"
                onClick={() => shiftPeriod(1)}
                aria-label="Next"
                className="w-8 h-8 rounded-full hover:bg-nested flex items-center justify-center text-textPrimary cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <button
              type="button"
              onClick={jumpToday}
              className="min-h-[36px] px-3 rounded-full border border-border bg-panel hover:bg-nested text-[12px] font-semibold text-textPrimary cursor-pointer"
            >
              Today
            </button>

            {/* Month / Week Segmented Toggle */}
            <div className="flex bg-panelAlt border border-border rounded-full p-0.5">
              {["month", "week"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setViewMode(m)}
                  className={cx(
                    "min-h-[34px] px-3 rounded-full text-[12px] font-semibold capitalize hig-transition cursor-pointer",
                    viewMode === m
                      ? "bg-black text-white shadow-soft"
                      : "text-textSecondary hover:text-textPrimary",
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Top-right Selected Date Display + Close */}
          <div className="flex items-center gap-2 ml-auto shrink-0">
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black text-white text-[12px] leading-[16px] font-semibold shadow-soft"
              title="Selected date"
            >
              <CalendarDays size={13} />
              <span>{formatReadableDate(selectedDate)}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close calendar"
              className="w-10 h-10 rounded-full flex items-center justify-center text-textSecondary hover:text-textPrimary hover:bg-nested hig-transition cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Permission notice bar when view-only */}
        {selectedBoardId && !loading && !permissions.can_manage_any && (
          <div className="px-4 sm:px-6 py-2 bg-panelAlt border-b border-border flex items-center gap-2 text-[12px] leading-[16px] text-textSecondary shrink-0">
            <Lock size={13} className="text-textPrimary shrink-0" />
            <span>
              View-only calendar · Tasks assigned to you are highlighted.
            </span>
          </div>
        )}

        {/* Main Body: Calendar Grid / Timetable + Right Day Inspector / Form */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden bg-page/50">
          {/* Left: Full Month or Weekly Timetable */}
          <div className="flex-1 min-w-0 min-h-0 overflow-auto p-3 sm:p-4">
            {!selectedBoardId ? (
              <div className="h-full flex items-center justify-center text-[15px] text-textSecondary">
                Create or join a board first to view calendar tasks.
              </div>
            ) : viewMode === "month" ? (
              <div className="bg-panel rounded-[16px] border border-border overflow-hidden shadow-soft">
                <div className="grid grid-cols-7 border-b border-border bg-panelAlt">
                  {WEEKDAYS.map((wd) => (
                    <div
                      key={wd}
                      className="py-2 text-center text-[11px] font-bold uppercase tracking-wider text-textSecondary"
                    >
                      {wd}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7">
                  {monthCells.map((cell) => {
                    const dayTasks = tasksByDate[cell.dateStr] || EMPTY_ARRAY;
                    const isSelected = cell.dateStr === selectedDate;
                    const isToday = cell.dateStr === todayStr;

                    return (
                      <div
                        key={cell.dateStr}
                        role="button"
                        tabIndex={0}
                        onClick={() =>
                          handleDateClick(cell.dateStr, cell.inMonth)
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleDateClick(cell.dateStr, cell.inMonth);
                          }
                        }}
                        className={cx(
                          "min-h-[86px] sm:min-h-[104px] p-1.5 border-b border-r border-border text-left flex flex-col gap-1 cursor-pointer hig-transition focus:outline-none",
                          cell.inMonth ? "bg-panel" : "bg-panelAlt/60 opacity-60",
                          isSelected &&
                            "ring-2 ring-inset ring-black dark:ring-white bg-accentTint/40",
                          "hover:bg-nested/70",
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={cx(
                              "w-6 h-6 rounded-full text-[12px] font-semibold flex items-center justify-center",
                              isToday
                                ? "bg-black text-white"
                                : "text-textPrimary",
                            )}
                          >
                            {cell.dayNum}
                          </span>
                          {permissions.can_manage_any && (
                            <span className="text-[10px] text-textSecondary opacity-0 hover:opacity-100 hidden sm:inline">
                              +
                            </span>
                          )}
                        </div>

                        <div className="space-y-1 overflow-hidden">
                          {dayTasks.slice(0, 3).map((t) => {
                            const assignedMe = isAssignedToMe(t);
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedDate(cell.dateStr);
                                  if (canManageTask(t)) {
                                    openEditForm(t);
                                  } else {
                                    setFormOpen(false);
                                    setViewingTask(t);
                                  }
                                }}
                                className={cx(
                                  "w-full text-left px-1.5 py-0.5 rounded-[6px] text-[11px] leading-[14px] truncate flex items-center gap-1 cursor-pointer hig-transition",
                                  assignedMe
                                    ? "bg-black text-white font-semibold ring-1 ring-black/20"
                                    : "bg-panelAlt border border-border text-textPrimary hover:bg-nested",
                                )}
                                title={`${t.start_time}–${t.end_time} · ${t.title}`}
                              >
                                <span className="font-mono text-[10px] opacity-80 shrink-0">
                                  {t.start_time}
                                </span>
                                <span className="truncate">{t.title}</span>
                              </button>
                            );
                          })}
                          {dayTasks.length > 3 && (
                            <div className="text-[10px] font-semibold text-textSecondary px-1">
                              +{dayTasks.length - 3} more
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Weekly Timetable */
              <div className="bg-panel rounded-[16px] border border-border overflow-x-auto shadow-soft">
                <div className="min-w-[680px]">
                  {/* Week Day Headers */}
                  <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-border bg-panelAlt sticky top-0 z-10">
                    <div className="p-2 text-[11px] font-semibold text-textSecondary flex items-center justify-center border-r border-border">
                      Time
                    </div>
                    {weekDays.map((wd) => {
                      const isSel = wd.dateStr === selectedDate;
                      const isToday = wd.dateStr === todayStr;
                      return (
                        <button
                          key={wd.dateStr}
                          type="button"
                          onClick={() => handleDateClick(wd.dateStr, true)}
                          className={cx(
                            "p-2 text-center border-r border-border last:border-r-0 cursor-pointer hig-transition",
                            isSel
                              ? "bg-black text-white"
                              : "hover:bg-nested text-textPrimary",
                          )}
                        >
                          <div className="text-[10px] font-bold uppercase opacity-75">
                            {wd.weekday}
                          </div>
                          <div className="text-[14px] font-bold flex items-center justify-center gap-1 mt-0.5">
                            <span>{wd.dayNum}</span>
                            {isToday && !isSel && (
                              <span className="w-1.5 h-1.5 rounded-full bg-black dark:bg-white" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Hourly Time Slots Grid */}
                  <div className="relative">
                    {HOURS.map((hour) => {
                      const hourStr = `${String(hour).padStart(2, "0")}:00`;
                      const nextHourStr = `${String(hour + 1).padStart(2, "0")}:00`;
                      return (
                        <div
                          key={hour}
                          className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-border/70 min-h-[54px]"
                        >
                          <div className="px-2 py-1 text-[11px] font-mono text-textSecondary text-right border-r border-border bg-panelAlt/40">
                            {hourStr}
                          </div>
                          {weekDays.map((wd) => {
                            const slotTasks = (
                              tasksByDate[wd.dateStr] || EMPTY_ARRAY
                            ).filter((t) => {
                              const startMin = timeToMinutes(t.start_time);
                              const slotStart = hour * 60;
                              const slotEnd = (hour + 1) * 60;
                              if (hour === 7 && startMin < 7 * 60) return true;
                              return startMin >= slotStart && startMin < slotEnd;
                            });

                            return (
                              <div
                                key={`${wd.dateStr}-${hour}`}
                                onClick={() => {
                                  setSelectedDate(wd.dateStr);
                                  if (permissions.can_manage_any) {
                                    openCreateForm(
                                      wd.dateStr,
                                      hourStr,
                                      nextHourStr,
                                    );
                                  }
                                }}
                                className={cx(
                                  "p-1 border-r border-border/70 last:border-r-0 space-y-1",
                                  permissions.can_manage_any &&
                                    "cursor-pointer hover:bg-nested/50",
                                )}
                              >
                                {slotTasks.map((t) => {
                                  const assignedMe = isAssignedToMe(t);
                                  return (
                                    <button
                                      key={t.id}
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedDate(wd.dateStr);
                                        if (canManageTask(t)) {
                                          openEditForm(t);
                                        } else {
                                          setFormOpen(false);
                                          setViewingTask(t);
                                        }
                                      }}
                                      className={cx(
                                        "w-full text-left p-1.5 rounded-[8px] text-[11px] leading-[15px] shadow-soft hig-transition cursor-pointer",
                                        assignedMe
                                          ? "bg-black text-white ring-2 ring-black/25 dark:ring-white/30"
                                          : "bg-panelAlt border border-border text-textPrimary hover:bg-nested",
                                      )}
                                    >
                                      <div className="font-mono text-[10px] opacity-80">
                                        {t.start_time}–{t.end_time}
                                      </div>
                                      <div className="font-semibold truncate">
                                        {t.title}
                                      </div>
                                      {t.assignees?.length > 0 && (
                                        <div className="mt-1">
                                          <AvatarStack
                                            people={t.assignees}
                                            max={2}
                                            size="xs"
                                          />
                                        </div>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel: Selected Day Tasks OR Add/Edit Form */}
          <aside className="w-full lg:w-[370px] shrink-0 border-t lg:border-t-0 lg:border-l border-border bg-panel flex flex-col max-h-[42vh] lg:max-h-full overflow-y-auto">
            <div className="p-4 border-b border-border flex items-center justify-between gap-2 sticky top-0 bg-panel z-10">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-textSecondary">
                  Selected Date
                </div>
                <div className="text-[15px] font-bold text-textPrimary truncate">
                  {formatReadableDate(selectedDate)}
                </div>
              </div>
              {permissions.can_manage_any && !formOpen && (
                <Button
                  type="button"
                  className="!min-h-[36px] !px-3 text-[12px]"
                  onClick={() => openCreateForm(selectedDate)}
                >
                  <Plus size={14} />
                  Add task
                </Button>
              )}
            </div>

            {formOpen && permissions.can_manage_any ? (
              <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-bold text-textPrimary">
                    {editingTask ? "Edit calendar task" : "New calendar task"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setFormOpen(false);
                      setEditingTask(null);
                    }}
                    className="text-[12px] font-semibold text-textSecondary hover:text-textPrimary cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <label className="block">
                  <span className="block text-[12px] font-semibold text-textSecondary mb-1">
                    Title
                  </span>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Sprint Review Meeting"
                    required
                    className="w-full min-h-[40px] px-3 rounded-[10px] bg-panelAlt border border-border text-[14px] text-textPrimary outline-none focus:border-accent"
                  />
                </label>

                <div className="grid grid-cols-3 gap-2">
                  <label className="block col-span-3 sm:col-span-1">
                    <span className="block text-[12px] font-semibold text-textSecondary mb-1">
                      Date
                    </span>
                    <input
                      type="date"
                      value={taskDate}
                      onChange={(e) => setTaskDate(e.target.value)}
                      required
                      className="w-full min-h-[40px] px-2.5 rounded-[10px] bg-panelAlt border border-border text-[13px] text-textPrimary outline-none focus:border-accent"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[12px] font-semibold text-textSecondary mb-1">
                      Start
                    </span>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      required
                      className="w-full min-h-[40px] px-2 rounded-[10px] bg-panelAlt border border-border text-[13px] text-textPrimary outline-none focus:border-accent"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[12px] font-semibold text-textSecondary mb-1">
                      End
                    </span>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      required
                      className="w-full min-h-[40px] px-2 rounded-[10px] bg-panelAlt border border-border text-[13px] text-textPrimary outline-none focus:border-accent"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="block text-[12px] font-semibold text-textSecondary mb-1">
                    {permissions.is_board_owner
                      ? "Linked Card (optional)"
                      : "Linked Card (your cards only)"}
                  </span>
                  <select
                    value={cardId}
                    onChange={(e) => setCardId(e.target.value)}
                    required={!permissions.is_board_owner}
                    className="w-full min-h-[40px] px-3 rounded-[10px] bg-panelAlt border border-border text-[13px] text-textPrimary outline-none focus:border-accent"
                  >
                    {permissions.is_board_owner ? (
                      <option value="">None (Board-level task)</option>
                    ) : selectableCards.length === 0 ? (
                      <option value="">No self-created cards</option>
                    ) : null}
                    {selectableCards.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} ({c.list_name})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-[12px] font-semibold text-textSecondary mb-1">
                    Description
                  </span>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Agenda, notes, links..."
                    className="w-full px-3 py-2 rounded-[10px] bg-panelAlt border border-border text-[13px] text-textPrimary outline-none focus:border-accent resize-none"
                  />
                </label>

                {/* @mention Assignees Picker */}
                <div className="relative">
                  <span className="flex items-center gap-1 text-[12px] font-semibold text-textSecondary mb-1">
                    <AtSign size={12} />
                    Assign Members (type @ to mention)
                  </span>

                  {selectedAssignees.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {selectedAssignees.map((m) => (
                        <span
                          key={m.id}
                          className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-black text-white text-[12px] font-medium"
                        >
                          <Avatar user={m} size="xs" />
                          <span className="truncate max-w-[120px]">
                            {m.name}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedAssignees((prev) =>
                                prev.filter((x) => x.id !== m.id),
                              )
                            }
                            aria-label={`Remove ${m.name}`}
                            className="hover:opacity-75 cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <input
                    ref={mentionInputRef}
                    value={mentionInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMentionInput(val);
                      setMentionOpen(val.includes("@"));
                      setMentionHighlight(0);
                    }}
                    onKeyDown={(e) => {
                      if (!mentionOpen || filteredMentions.length === 0) return;
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setMentionHighlight((h) =>
                          Math.min(h + 1, filteredMentions.length - 1),
                        );
                      } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        setMentionHighlight((h) => Math.max(h - 1, 0));
                      } else if (e.key === "Enter") {
                        e.preventDefault();
                        pickMentionMember(
                          filteredMentions[mentionHighlight] ||
                            filteredMentions[0],
                        );
                      } else if (e.key === "Escape") {
                        setMentionOpen(false);
                      }
                    }}
                    placeholder="Type @name to mention board members..."
                    className="w-full min-h-[40px] px-3 rounded-[10px] bg-panelAlt border border-border text-[13px] text-textPrimary outline-none focus:border-accent"
                  />

                  {mentionOpen && (
                    <div className="mt-1 max-h-44 overflow-y-auto liquid-glass rounded-[12px] p-1 z-30 border border-border shadow-medium">
                      {filteredMentions.length === 0 ? (
                        <div className="px-3 py-2 text-[12px] text-textSecondary">
                          No matching board members found
                        </div>
                      ) : (
                        filteredMentions.map((m, idx) => (
                          <button
                            key={m.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              pickMentionMember(m);
                            }}
                            className={cx(
                              "w-full min-h-[40px] px-2.5 py-1.5 rounded-[8px] flex items-center gap-2 text-left text-[13px] cursor-pointer hig-transition",
                              idx === mentionHighlight
                                ? "bg-black text-white"
                                : "hover:bg-nested text-textPrimary",
                            )}
                          >
                            <Avatar user={m} size="xs" />
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold truncate">
                                {m.name}
                              </div>
                              <div
                                className={cx(
                                  "text-[11px] truncate",
                                  idx === mentionHighlight
                                    ? "text-white/75"
                                    : "text-textSecondary",
                                )}
                              >
                                {m.email}
                              </div>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {formError && (
                  <p className="text-[12px] font-medium text-danger">
                    {formError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  {editingTask && canManageTask(editingTask) ? (
                    <Button
                      type="button"
                      variant="danger"
                      disabled={saving}
                      className="!min-h-[38px] !px-3 text-[12px]"
                      onClick={() => handleDelete(editingTask)}
                    >
                      <Trash2 size={14} />
                      Delete
                    </Button>
                  ) : (
                    <span />
                  )}
                  <Button
                    type="submit"
                    disabled={saving}
                    className="!min-h-[38px] !px-4 text-[13px]"
                  >
                    <Check size={14} />
                    {saving
                      ? "Saving..."
                      : editingTask
                        ? "Save changes"
                        : "Schedule task"}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="p-4 space-y-3">
                {viewingTask && (
                  <div className="p-3.5 rounded-[12px] border border-border bg-panelAlt space-y-2 mb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-mono text-textSecondary">
                          {viewingTask.start_time} – {viewingTask.end_time}
                        </div>
                        <h4 className="text-[15px] font-bold text-textPrimary">
                          {viewingTask.title}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewingTask(null)}
                        className="text-textSecondary hover:text-textPrimary cursor-pointer"
                        aria-label="Close detail"
                      >
                        <X size={15} />
                      </button>
                    </div>
                    {viewingTask.linked_card_title && (
                      <div className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-panel border border-border text-textPrimary">
                        <Tag size={11} />
                        {viewingTask.linked_card_title}
                      </div>
                    )}
                    {viewingTask.description && (
                      <p className="text-[13px] text-textSecondary whitespace-pre-wrap">
                        {viewingTask.description}
                      </p>
                    )}
                    {viewingTask.assignees?.length > 0 && (
                      <div className="pt-1 flex flex-wrap gap-1.5">
                        {viewingTask.assignees.map((a) => (
                          <span
                            key={a.id}
                            className="inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-full bg-panel border border-border"
                          >
                            <Avatar user={a} size="xs" />
                            {a.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {selectedDayTasks.length === 0 ? (
                  <div className="text-[13px] text-textSecondary py-6 text-center bg-panelAlt rounded-[12px] border border-border px-3">
                    {permissions.can_manage_any
                      ? "No tasks scheduled for this date. Click Add task to schedule one."
                      : "No tasks scheduled for this date."}
                  </div>
                ) : (
                  selectedDayTasks.map((t) => {
                    const assignedMe = isAssignedToMe(t);
                    const editable = canManageTask(t);
                    return (
                      <div
                        key={t.id}
                        className={cx(
                          "p-3 rounded-[12px] border hig-transition space-y-2",
                          assignedMe
                            ? "bg-black text-white border-black shadow-soft"
                            : "bg-panelAlt border-border text-textPrimary",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-flex items-center gap-1 text-[11px] font-mono opacity-85">
                                <Clock size={11} />
                                {t.start_time}–{t.end_time}
                              </span>
                              {assignedMe && (
                                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-white text-black">
                                  Assigned to you
                                </span>
                              )}
                            </div>
                            <h4 className="text-[14px] font-semibold mt-0.5 break-words">
                              {t.title}
                            </h4>
                          </div>

                          {editable && (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => openEditForm(t)}
                                aria-label="Edit task"
                                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(t)}
                                aria-label="Delete task"
                                className="w-8 h-8 rounded-full hover:bg-danger/20 text-danger flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </div>

                        {t.linked_card_title && (
                          <div
                            className={cx(
                              "inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border",
                              assignedMe
                                ? "border-white/20 bg-white/10 text-white"
                                : "border-border bg-panel text-textSecondary",
                            )}
                          >
                            <Tag size={10} />
                            {t.linked_card_title}
                          </div>
                        )}

                        {t.description && (
                          <p
                            className={cx(
                              "text-[12px] leading-[16px] line-clamp-2",
                              assignedMe
                                ? "text-white/80"
                                : "text-textSecondary",
                            )}
                          >
                            {t.description}
                          </p>
                        )}

                        {t.assignees?.length > 0 && (
                          <div className="flex items-center justify-between pt-1">
                            <AvatarStack people={t.assignees} max={4} size="xs" />
                            <span
                              className={cx(
                                "text-[11px]",
                                assignedMe
                                  ? "text-white/70"
                                  : "text-textSecondary",
                              )}
                            >
                              {t.assignees.length}{" "}
                              {t.assignees.length === 1 ? "member" : "members"}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
