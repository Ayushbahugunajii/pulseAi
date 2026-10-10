import { ChecklistModel } from "../models/checklist.model.js";

export const ChecklistController = {
  async list(req, res) {
    try {
      const items = await ChecklistModel.getByCard(req.params.cardId);
      res.json(items);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async create(req, res) {
    try {
      const { card_id, text, position } = req.body;
      const item = await ChecklistModel.create({
        cardId: card_id,
        text,
        position,
      });
      res.status(201).json(item);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async toggle(req, res) {
    try {
      const { is_done } = req.body;
      const item = await ChecklistModel.toggle(req.params.itemId, is_done);
      res.json(item);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async remove(req, res) {
    try {
      await ChecklistModel.delete(req.params.itemId);
      res.json({ id: req.params.itemId, deleted: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};
