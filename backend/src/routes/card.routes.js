import express from "express";
import { CardController } from "../controllers/card.controller.js";

const router = express.Router();

router.get("/list/:listId", CardController.list);
router.get("/:cardId", CardController.getOne);
router.post("/", CardController.create);
router.patch("/:cardId", CardController.update);
router.patch("/:cardId/move", CardController.move);
router.delete("/:cardId", CardController.remove);
router.patch("/:cardId/time", CardController.updateTime);
router.patch("/:cardId", CardController.update);
router.patch("/:cardId/complete", CardController.toggleComplete);
export default router;
