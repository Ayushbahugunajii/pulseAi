import { BoardModel } from "../models/board.model.js";
import { ListModel } from "../models/list.model.js";
import { CardModel } from "../models/card.model.js";
import {ChecklistModel} from "../models/checklist.model.js";
import { CommentModel } from "../models/comment.model.js";
import { LabelModel } from "../models/label.model.js";
import { AssigneeModel } from "../models/assignee.model.js";
import { WorkspaceModel } from "../models/workspace.model.js";

export const BoardController = {
  async list(req, res) {
    try {
      const boards = await BoardModel.getAllByWorkspace(req.params.workspaceId);
      res.json(boards);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getOne(req, res) {
    try {
      const board = await BoardModel.getById(req.params.boardId);
      if (!board) return res.status(404).json({ error: "Board not found" });
      res.json(board);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async create(req, res) {
    try {
      const { workspace_id, name, color } = req.body;
      const board = await BoardModel.create({
        workspaceId: workspace_id,
        name,
        color,
      });
      res.status(201).json(board);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async update(req, res) {
    try {
      await BoardModel.update(req.params.boardId, req.body.name);
      res.json({ message: "Board updated" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async remove(req, res) {
    try {
      await BoardModel.delete(req.params.boardId);
      res.json({ message: "Board deleted" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  //all projects homepage
  async listForUser(req, res) {
    try {
      const boards = await BoardModel.getAllForUser(req.params.userId);
      res.json(boards);
    } catch (err) {
      res.status(500).json({ error: err.message });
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
      res.status(500).json({ error: err.message });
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
            String(l?.name ?? "")
              .trim()
              .slice(0, 100) || "Untitled",
          cards: (Array.isArray(l?.cards) ? l.cards : [])
            .slice(0, 30)
            .map((c) => ({
              title: String(c?.title ?? "")
                .trim()
                .slice(0, 255),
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
        name: String(name).trim().slice(0, 100),
        color: safeColor,
        lists: cleanLists,
        createdBy: req.userId,
      });

      res.status(201).json(board);
    } catch (err) {
      res.status(500).json({ error: err.message });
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
