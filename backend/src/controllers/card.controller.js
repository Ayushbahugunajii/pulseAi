import { CardModel } from "../models/card.model.js";
import { toTitleCase } from "../utils/text.js";
import { notifyTaskEvent, getIO } from "../socket/index.js";

function broadcastBoardUpdate(payload = {}) {
  try {
    const io = getIO();
    if (io) io.emit("board:updated", { ...payload, timestamp: Date.now() });
  } catch {}
}

export const CardController = {
  async list(req, res) {
    try {
      const cards = await CardModel.getByList(req.params.listId);
      res.json(cards);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async getOne(req, res) {
    try {
      const card = await CardModel.getById(req.params.cardId);
      if (!card) return res.status(404).json({ error: "Card not found" });
      res.json(card);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async create(req, res) {
    try {
      const { listId, title, description, position, createdBy } = req.body;
      const titleCasedTitle = toTitleCase(title);
      const card = await CardModel.create({
        listId,
        title: titleCasedTitle,
        description,
        position,
        createdBy: req.userId || createdBy || null,
      });
      broadcastBoardUpdate({ listId, cardId: card?.id });
      res.status(201).json(card);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async update(req, res) {
    try {
      const { title, description, dueDate } = req.body;
      const titleCasedTitle =
        title !== undefined ? toTitleCase(title) : undefined;
      const card = await CardModel.updateDetails(req.params.cardId, {
        title: titleCasedTitle,
        description,
        dueDate,
      });
      broadcastBoardUpdate({ cardId: req.params.cardId });
      res.json(card);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async move(req, res) {
    try {
      const { newListId, newPosition } = req.body;
      await CardModel.updatePosition(req.params.cardId, newListId, newPosition);
      broadcastBoardUpdate({ cardId: req.params.cardId });
      res.json({ message: "Card moved" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async remove(req, res) {
    try {
      await CardModel.delete(req.params.cardId);
      broadcastBoardUpdate({ cardId: req.params.cardId });
      res.json({ message: "Card deleted" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async updateTime(req, res) {
    try {
      const { minutes } = req.body;
      const card = await CardModel.updateTime(req.params.cardId, minutes);
      res.json(card);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
  async toggleComplete(req, res) {
    try {
      const { is_completed } = req.body;
      const card = await CardModel.toggleComplete(
        req.params.cardId,
        is_completed,
      );
      broadcastBoardUpdate({ cardId: req.params.cardId });

      // Notify Slack via socket
      try {
        notifyTaskEvent({
          type: is_completed ? "task_completed" : "task_reopened",
          card,
        });
      } catch (e) {
        console.error("Task completion notification error:", e);
      }

      res.json(card);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};
