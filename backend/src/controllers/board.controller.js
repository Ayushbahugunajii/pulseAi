import { BoardModel } from "../models/board.model.js";
import { ListModel } from "../models/list.model.js";
import { CardModel } from "../models/card.model.js";
import { ChecklistModel } from "../models/checklist.model.js";
import { CommentModel } from "../models/comment.model.js";
import { LabelModel } from "../models/label.model.js";
import { AssigneeModel } from "../models/assignee.model.js";
import { WorkspaceModel } from "../models/workspace.model.js";
import { PlanService } from "../services/plan.service.js";
import { pool } from "../db/connection.js";
import { toTitleCase } from "../utils/text.js";

export const BoardController = {
  async list(req, res) {
    try {
      const boards = await BoardModel.getAllByWorkspace(req.params.workspaceId);
      res.json(boards);
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async getOne(req, res) {
    try {
      const board = await BoardModel.getById(req.params.boardId);
      if (!board) return res.status(404).json({ error: "Board not found" });
      res.json(board);
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async create(req, res) {
    try {
      const { workspace_id, name, color } = req.body;
      if (!workspace_id) {
        return res.status(400).json({ error: "workspace_id is required" });
      }

      const titleCasedName = toTitleCase(name);
      const board = await BoardModel.create({
        workspaceId: workspace_id,
        name: titleCasedName,
        color,
        createdBy: req.userId,
      });
      res.status(201).json(board);
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async update(req, res) {
    try {
      const titleCasedName = toTitleCase(req.body.name);
      await BoardModel.update(req.params.boardId, titleCasedName);
      res.json({ message: "Board updated" });
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async remove(req, res) {
    try {
      await BoardModel.delete(req.params.boardId);
      res.json({ message: "Board deleted" });
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  // all projects homepage
  async listForUser(req, res) {
    try {
      const boards = await BoardModel.getAllForUser(req.params.userId);
      res.json(boards);
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async weeklySummary(req, res) {
    try {
      const userId = req.userId || req.params.userId;
      const summary = await BoardModel.getWeeklySummaryForUser(userId);
      res.json(summary);
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async getFull(req, res) {
    try {
      const boardId = req.params.boardId;
      const board = await BoardModel.getById(boardId);
      if (!board) return res.status(404).json({ error: "Board not found" });

      const lists = await ListModel.getAllByBoard(boardId);
      const listsWithCards = await Promise.all(
        lists.map(async (list) => {
          const cards = await CardModel.getByList(list.id);
          const cardsWithChecklist = await Promise.all(
            cards.map(async (c) => {
              const checklist = await ChecklistModel.getByCard(c.id);
              const comments = await CommentModel.getByCard(c.id);
              const labels = await LabelModel.getByCard(c.id);
              const assignees = await AssigneeModel.getByCard(c.id);
              return {
                ...c,
                assignees,
                labels,
                checklist,
                comments,
                time_logged_minutes: c.time_logged_minutes || 0,
              };
            }),
          );
          return {
            ...list,
            cards: cardsWithChecklist,
          };
        }),
      );

      res.json({ ...board, lists: listsWithCards });
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async createFull(req, res) {
    try {
      const { workspace_id, name, color, lists } = req.body;

      if (!workspace_id || !name || !String(name).trim()) {
        return res
          .status(400)
          .json({ error: "workspace_id and name are required" });
      }
      if (!(await WorkspaceModel.isMember(workspace_id, req.userId))) {
        return res
          .status(403)
          .json({ error: "You are not a member of this workspace" });
      }

      // Never trust the client: cap sizes and clean every string
      const cleanLists = (Array.isArray(lists) ? lists : [])
        .slice(0, 12)
        .map((l) => ({
          name:
            toTitleCase(String(l?.name ?? ""))
              .slice(0, 100) || "Untitled",
          cards: (Array.isArray(l?.cards) ? l.cards : [])
            .slice(0, 30)
            .map((c) => ({
              title: toTitleCase(String(c?.title ?? "")).slice(0, 255),
              description: String(c?.description ?? "")
                .trim()
                .slice(0, 2000),
            }))
            .filter((c) => c.title),
        }));

      const safeColor = /^#[0-9a-fA-F]{6}$/.test(color || "")
        ? color
        : "#F5CB5C";

      const board = await BoardModel.createWithContent({
        workspaceId: workspace_id,
        name: toTitleCase(String(name)).slice(0, 100),
        color: safeColor,
        lists: cleanLists,
        createdBy: req.userId,
      });

      res.status(201).json(board);
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },

  async exportCsv(req, res) {
    try {
      const boardId = req.params.boardId;
      const board = await BoardModel.getById(boardId);
      if (!board) return res.status(404).json({ error: "Board not found" });

      // Check membership
      const isMember = await WorkspaceModel.isMember(board.workspace_id, req.userId);
      let hasAccess = isMember;
      if (!hasAccess) {
        const [bm] = await pool.query(
          "SELECT id FROM board_members WHERE board_id = ? AND user_id = ? LIMIT 1",
          [boardId, req.userId]
        );
        hasAccess = bm.length > 0;
      }
      if (!hasAccess) {
        return res.status(403).json({ error: "You do not have access to this board" });
      }

      // Check export limit (Premium only)
      await PlanService.checkExportCsvAllowed(board.workspace_id);

      const lists = await ListModel.getAllByBoard(boardId);
      const rows = [];
      // Columns: Card Title, List, Due Date, Assignees, Logged Time (mins)
      rows.push(["Card Title", "List", "Due Date", "Assignees", "Logged Time (mins)"]);

      for (const list of lists) {
        const cards = await CardModel.getByList(list.id);
        for (const card of cards) {
          const assignees = await AssigneeModel.getByCard(card.id);
          const assigneeNames = assignees.map((a) => a.name).join("; ");
          const dueDate = card.due_date ? new Date(card.due_date).toISOString().slice(0, 10) : "";
          const timeLogged = card.time_logged_minutes || 0;
          rows.push([
            card.title || "",
            list.name || "",
            dueDate,
            assigneeNames,
            String(timeLogged),
          ]);
        }
      }

      const csvContent = rows
        .map((row) =>
          row
            .map((val) => `"${String(val ?? "").replace(/"/g, '""')}"`)
            .join(",")
        )
        .join("\r\n");

      const safeName = (board.name || "board").replace(/[^a-zA-Z0-9_-]/g, "_");
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${safeName}.csv"`);
      return res.status(200).send(csvContent);
    } catch (err) {
      res.status(err.status || 500).json({
        error: err.message,
        code: err.code,
        feature: err.feature,
        limit: err.limit,
      });
    }
  },
};

export async function removeBoard(req, res) {
  try {
    const { boardId } = req.params;
    const userId = req.userId;

    const board = await BoardModel.findForUser(boardId, userId);
    if (!board) {
      return res.status(404).json({ error: "Board not found" });
    }

    await BoardModel.deleteCascade(boardId);
    return res.json({ id: boardId, deleted: true });
  } catch (err) {
    console.error("removeBoard failed:", err);
    return res.status(500).json({ error: "Failed to delete board" });
  }
}
