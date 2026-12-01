import { AssigneeModel } from "../models/assignee.model.js";
import { CardModel } from "../models/card.model.js";
import { notifyTaskEvent } from "../socket/index.js";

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

      // Notify user via Socket.IO
      try {
        const card = await CardModel.getById(card_id);
        notifyTaskEvent({
          type: "task_assigned",
          recipientId: user_id,
          card,
          user,
        });
      } catch (e) {
        console.error("Assignee notification error:", e);
      }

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
