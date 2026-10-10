import express from "express";
import { LabelController } from "../controllers/label.controller.js";

const router = express.Router();

router.get("/card/:cardId", LabelController.list);
router.post("/", LabelController.create);
router.delete("/:labelId", LabelController.remove);

export default router;
