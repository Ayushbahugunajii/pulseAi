import express from "express";
import { UserController } from "../controllers/user.controller.js";

const router = express.Router();

router.get("/search", UserController.searchByEmail);

export default router;
