import express from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { uploadAvatar } from "../middleware/upload.middleware.js";
const router = express.Router();

router.get("/config", AuthController.config);
router.post("/signup", AuthController.signup);
router.post("/login", AuthController.login);
router.post("/google", AuthController.googleAuth);
router.get("/me", requireAuth, AuthController.me);
router.post(
  "/avatar",
  requireAuth,
  uploadAvatar.single("avatar"),
  AuthController.uploadAvatar,
);
router.patch("/onboarding", requireAuth, AuthController.completeOnboarding);
router.patch("/profile", requireAuth, AuthController.updateProfile);
router.patch("/preferences", requireAuth, AuthController.updatePreferences);
router.post("/change-password", requireAuth, AuthController.changePassword);
router.patch("/tour", requireAuth, AuthController.markTourSeen);
router.delete("/tour", requireAuth, AuthController.resetTours);
export default router;
