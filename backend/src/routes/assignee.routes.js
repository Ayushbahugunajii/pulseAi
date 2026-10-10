import express from "express";
import { AssigneeController } from "../controllers/assignee.controller.js";

const router = express.Router();

router.get("/card/:cardId", AssigneeController.list);
router.post("/", AssigneeController.add);
router.delete("/:cardId/:userId", AssigneeController.remove);

export default router;
