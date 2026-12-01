import express from "express";
import { UserController } from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/search", UserController.searchByEmail);
router.get("/search-all", requireAuth, UserController.searchAll);

export default router;
