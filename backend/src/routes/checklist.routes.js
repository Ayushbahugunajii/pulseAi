import express from "express";
import { ChecklistController } from "../controllers/checklist.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/card/:cardId", requireAuth, ChecklistController.list);
router.post("/", requireAuth, ChecklistController.create);
router.patch("/:itemId", requireAuth, ChecklistController.toggle);
router.delete("/:itemId", requireAuth, ChecklistController.remove);

export default router;
