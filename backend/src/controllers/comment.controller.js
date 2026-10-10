import { CommentModel } from "../models/comment.model.js";

export const CommentController = {
  async list(req, res) {
    try {
      const comments = await CommentModel.getByCard(req.params.cardId);
      res.json(comments);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async create(req, res) {
    try {
      const { card_id, text } = req.body;
      const userId = req.userId;
      const comment = await CommentModel.create({
        cardId: card_id,
        userId,
        text,
      });
      res.status(201).json(comment);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async remove(req, res) {
    try {
      await CommentModel.delete(req.params.commentId);
      res.json({ id: req.params.commentId, deleted: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};
