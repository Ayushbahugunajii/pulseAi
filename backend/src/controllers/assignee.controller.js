import { AssigneeModel } from "../models/assignee.model.js";

export const AssigneeController = {
  async list(req, res) {
    try {
      const assignees = await AssigneeModel.getByCard(req.params.cardId);
      res.json(assignees);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async add(req, res) {
    try {
      const { card_id, user_id } = req.body;
      const user = await AssigneeModel.add({
        cardId: card_id,
        userId: user_id,
      });
      res.status(201).json(user);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async remove(req, res) {
    try {
      const { cardId, userId } = req.params;
      await AssigneeModel.remove({ cardId, userId });
      res.json({ deleted: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};
