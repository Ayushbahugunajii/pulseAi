import { CardModel } from "../models/card.model.js";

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
      const card = await CardModel.create({
        listId,
        title,
        description,
        position,
        createdBy,
      });
      res.status(201).json(card);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async update(req, res) {
    try {
      const { title, description, dueDate } = req.body;
      await CardModel.updateDetails(req.params.cardId, {
        title,
        description,
        dueDate,
      });
      res.json({ message: "Card updated" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async move(req, res) {
    try {
      const { newListId, newPosition } = req.body;
      await CardModel.updatePosition(req.params.cardId, newListId, newPosition);
      res.json({ message: "Card moved" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async remove(req, res) {
    try {
      await CardModel.delete(req.params.cardId);
      res.json({ message: "Card deleted" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};
