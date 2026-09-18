import { BoardModel } from "../models/board.model.js";
import { ListModel } from "../models/list.model.js";
import { CardModel } from "../models/card.model.js";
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
          return {
            ...list,
            cards: cards.map((c) => ({
              ...c,
              assignees: [],
              labels: [],
              checklist: [],
              comments: [], 
              time_logged_minutes: 0,
            })),
          };
        }),
      );

      res.json({ ...board, lists: listsWithCards });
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
