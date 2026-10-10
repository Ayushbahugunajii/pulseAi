import express from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { uploadAvatar } from "../middleware/upload.middleware.js";
const router = express.Router();

router.post("/signup", AuthController.signup);
router.post("/login", AuthController.login);
router.get("/me", requireAuth, AuthController.me);
router.post(
  "/avatar",
  requireAuth,
  uploadAvatar.single("avatar"),
  AuthController.uploadAvatar,
);
router.patch("/onboarding", requireAuth, AuthController.completeOnboarding);
router.patch("/profile", requireAuth, AuthController.updateProfile);
router.patch("/tour", requireAuth, AuthController.markTourSeen);
router.delete("/tour", requireAuth, AuthController.resetTours);
export default router;
