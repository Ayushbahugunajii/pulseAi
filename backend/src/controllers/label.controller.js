import { LabelModel } from "../models/label.model.js";

export const LabelController = {
  async list(req, res) {
    try {
      const labels = await LabelModel.getByCard(req.params.cardId);
      res.json(labels);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async create(req, res) {
    try {
      const { card_id, label, color } = req.body;
      const item = await LabelModel.create({ cardId: card_id, label, color });
      res.status(201).json(item);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async remove(req, res) {
    try {
      await LabelModel.delete(req.params.labelId);
      res.json({ id: req.params.labelId, deleted: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};
