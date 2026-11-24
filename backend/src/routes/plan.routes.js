import express from "express";
import { PlanController } from "../controllers/plan.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", requireAuth, PlanController.getPlan);
router.post("/activate", requireAuth, PlanController.activate);

export default router;
