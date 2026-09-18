import express from "express";
import { ListController } from "../controllers/list.controller.js";

const router = express.Router();

router.get("/board/:boardId", ListController.list);
router.post("/", ListController.create);
router.patch("/:listId/move", ListController.move);
router.patch("/:listId/rename", ListController.rename);
router.delete("/:listId", ListController.remove);

export default router;
