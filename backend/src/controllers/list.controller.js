 import { ListModel } from "../models/list.model.js";

export const ListController = {
  async list(req, res) {
    try {
      const lists = await ListModel.getAllByBoard(req.params.boardId);
      res.json(lists);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async create(req, res) {
    try {
      const { boardId, name, position } = req.body;
      const list = await ListModel.create({ boardId, name, position });
      res.status(201).json(list);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async move(req, res) {
    try {
      await ListModel.updatePosition(req.params.listId, req.body.position);
      res.json({ message: "List moved" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async rename(req, res) {
    try {
      await ListModel.rename(req.params.listId, req.body.name);
      res.json({ message: "List renamed" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  async remove(req, res) {
    try {
      await ListModel.delete(req.params.listId);
      res.json({ message: "List deleted" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};
