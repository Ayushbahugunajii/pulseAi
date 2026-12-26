import { CalendarModel } from "../models/calendar.model.js";
import { toTitleCase } from "../utils/text.js";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

function normalizeTime(val) {
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  const match = TIME_RE.exec(trimmed);
  if (!match) return null;
  return `${match[1]}:${match[2]}:${match[3] || "00"}`;
}

function getMonthRange(monthStr) {
  if (!monthStr || !/^\d{4}-\d{2}$/.test(monthStr)) return {};
  const [y, m] = monthStr.split("-").map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const mm = String(m).padStart(2, "0");
  return {
    startDate: `${y}-${mm}-01`,
    endDate: `${y}-${mm}-${String(lastDay).padStart(2, "0")}`,
  };
}

export const CalendarController = {
  async listByBoard(req, res) {
    try {
      const { boardId } = req.params;
      const userId = req.userId;

      const { board, hasAccess, isBoardOwner } =
        await CalendarModel.getBoardAccessAndRole(boardId, userId);

      if (!board) return res.status(404).json({ error: "Board not found" });
      if (!hasAccess) {
        return res
          .status(403)
          .json({ error: "You do not have access to this board" });
      }

      const { month, start_date, end_date } = req.query;
      let range = {};
      if (start_date || end_date) {
        range = {
          startDate: DATE_RE.test(start_date || "") ? start_date : undefined,
          endDate: DATE_RE.test(end_date || "") ? end_date : undefined,
        };
      } else if (month) {
        range = getMonthRange(month);
      }

      const [tasks, creatableCardIds, mentionableMembers] = await Promise.all([
        CalendarModel.getByBoard(boardId, range),
        isBoardOwner
          ? Promise.resolve([])
          : CalendarModel.getCreatableCardIdsForUser(boardId, userId),
        CalendarModel.getMentionableMembers(boardId, board.workspace_id),
      ]);

      return res.json({
        tasks,
        permissions: {
          is_board_owner: isBoardOwner,
          can_create_unlinked: isBoardOwner,
          creatable_card_ids: creatableCardIds,
          can_manage_any: isBoardOwner || creatableCardIds.length > 0,
        },
        mentionable_members: mentionableMembers,
      });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async create(req, res) {
    try {
      const userId = req.userId;
      const {
        board_id,
        card_id,
        title,
        description,
        task_date,
        start_time,
        end_time,
        assignee_ids,
      } = req.body;

      if (!board_id || !title || !String(title).trim()) {
        return res
          .status(400)
          .json({ error: "board_id and title are required" });
      }
      if (!DATE_RE.test(task_date || "")) {
        return res
          .status(400)
          .json({ error: "task_date must be YYYY-MM-DD" });
      }

      const startTime = normalizeTime(start_time);
      const endTime = normalizeTime(end_time);
      if (!startTime || !endTime) {
        return res
          .status(400)
          .json({ error: "start_time and end_time must be HH:MM" });
      }
      if (endTime <= startTime) {
        return res
          .status(400)
          .json({ error: "end_time must be after start_time" });
      }

      const { board, hasAccess, isBoardOwner } =
        await CalendarModel.getBoardAccessAndRole(board_id, userId);

      if (!board) return res.status(404).json({ error: "Board not found" });
      if (!hasAccess) {
        return res
          .status(403)
          .json({ error: "You do not have access to this board" });
      }

      let validCardId = null;
      if (card_id) {
        const card = await CalendarModel.getCardOnBoard(card_id, board_id);
        if (!card) {
          return res
            .status(400)
            .json({ error: "Linked card does not belong to this board" });
        }
        if (!isBoardOwner && card.created_by !== userId) {
          return res.status(403).json({
            error: "Card creators can only schedule tasks for their own cards",
          });
        }
        validCardId = card.id;
      } else if (!isBoardOwner) {
        return res.status(403).json({
          error:
            "View-only members cannot create calendar tasks. Only the board owner or card creator for their own cards may add tasks.",
        });
      }

      const mentionable = await CalendarModel.getMentionableMembers(
        board_id,
        board.workspace_id,
      );
      const allowedUserIds = new Set(mentionable.map((m) => m.id));
      const cleanAssigneeIds = Array.isArray(assignee_ids)
        ? assignee_ids.filter((id) => allowedUserIds.has(id))
        : [];

      const task = await CalendarModel.create({
        boardId: board_id,
        cardId: validCardId,
        title: toTitleCase(String(title)).slice(0, 200),
        description: String(description ?? "").trim(),
        taskDate: task_date,
        startTime,
        endTime,
        createdBy: userId,
        assigneeIds: cleanAssigneeIds,
      });

      return res.status(201).json(task);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async update(req, res) {
    try {
      const { taskId } = req.params;
      const userId = req.userId;

      const existing = await CalendarModel.getById(taskId);
      if (!existing) {
        return res.status(404).json({ error: "Calendar task not found" });
      }

      const { board, hasAccess, isBoardOwner } =
        await CalendarModel.getBoardAccessAndRole(existing.board_id, userId);

      if (!board) return res.status(404).json({ error: "Board not found" });
      if (!hasAccess) {
        return res
          .status(403)
          .json({ error: "You do not have access to this board" });
      }

      const isOwnCardTask =
        existing.card_id && existing.card_created_by === userId;
      if (!isBoardOwner && !isOwnCardTask) {
        return res.status(403).json({
          error:
            "You do not have permission to edit this calendar task",
        });
      }

      const {
        card_id,
        title,
        description,
        task_date,
        start_time,
        end_time,
        assignee_ids,
      } = req.body;

      let nextCardId;
      if (card_id !== undefined) {
        if (card_id) {
          const card = await CalendarModel.getCardOnBoard(
            card_id,
            existing.board_id,
          );
          if (!card) {
            return res
              .status(400)
              .json({ error: "Linked card does not belong to this board" });
          }
          if (!isBoardOwner && card.created_by !== userId) {
            return res.status(403).json({
              error:
                "Card creators can only link tasks to their own cards",
            });
          }
          nextCardId = card.id;
        } else {
          if (!isBoardOwner) {
            return res.status(403).json({
              error: "Card creators must keep their task linked to their own card",
            });
          }
          nextCardId = null;
        }
      }

      if (task_date !== undefined && !DATE_RE.test(task_date || "")) {
        return res
          .status(400)
          .json({ error: "task_date must be YYYY-MM-DD" });
      }

      const nextStartTime =
        start_time !== undefined
          ? normalizeTime(start_time)
          : `${existing.start_time}:00`;
      const nextEndTime =
        end_time !== undefined
          ? normalizeTime(end_time)
          : `${existing.end_time}:00`;

      if (!nextStartTime || !nextEndTime) {
        return res
          .status(400)
          .json({ error: "start_time and end_time must be HH:MM" });
      }
      if (nextEndTime <= nextStartTime) {
        return res
          .status(400)
          .json({ error: "end_time must be after start_time" });
      }

      let cleanAssigneeIds;
      if (Array.isArray(assignee_ids)) {
        const mentionable = await CalendarModel.getMentionableMembers(
          existing.board_id,
          board.workspace_id,
        );
        const allowedUserIds = new Set(mentionable.map((m) => m.id));
        cleanAssigneeIds = assignee_ids.filter((id) => allowedUserIds.has(id));
      }

      const nextTitle =
        title !== undefined
          ? toTitleCase(String(title)).slice(0, 200)
          : undefined;
      if (nextTitle !== undefined && !nextTitle) {
        return res.status(400).json({ error: "Title cannot be empty" });
      }

      const updated = await CalendarModel.update(taskId, {
        cardId: nextCardId,
        title: nextTitle,
        description:
          description !== undefined ? String(description ?? "").trim() : undefined,
        taskDate: task_date,
        startTime: start_time !== undefined ? nextStartTime : undefined,
        endTime: end_time !== undefined ? nextEndTime : undefined,
        assigneeIds: cleanAssigneeIds,
      });

      return res.json(updated);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },

  async remove(req, res) {
    try {
      const { taskId } = req.params;
      const userId = req.userId;

      const existing = await CalendarModel.getById(taskId);
      if (!existing) {
        return res.status(404).json({ error: "Calendar task not found" });
      }

      const { board, hasAccess, isBoardOwner } =
        await CalendarModel.getBoardAccessAndRole(existing.board_id, userId);

      if (!board) return res.status(404).json({ error: "Board not found" });
      if (!hasAccess) {
        return res
          .status(403)
          .json({ error: "You do not have access to this board" });
      }

      const isOwnCardTask =
        existing.card_id && existing.card_created_by === userId;
      if (!isBoardOwner && !isOwnCardTask) {
        return res.status(403).json({
          error: "You do not have permission to delete this calendar task",
        });
      }

      await CalendarModel.remove(taskId);
      return res.json({ id: taskId, deleted: true });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  },
};
