import express from "express";
import { CalendarController } from "../controllers/calendar.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);
router.get("/board/:boardId", CalendarController.listByBoard);
router.post("/", CalendarController.create);
router.patch("/:taskId", CalendarController.update);
router.delete("/:taskId", CalendarController.remove);

export default router;
