// src/server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import boardRoutes from "./routes/board.routes.js";
import listRoutes from "./routes/list.routes.js";
import cardRoutes from "./routes/card.routes.js";
import authRoutes from "./routes/auth.routes.js";
import checklistRoutes from "./routes/checklist.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import labelRoutes from "./routes/label.routes.js";
import assigneeRoutes from "./routes/assignee.routes.js";
import workspaceRoutes from "./routes/workspace.routes.js";
import userRoutes from "./routes/user.routes.js";
import inviteRoutes from "./routes/invite.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import planRoutes from "./routes/plan.routes.js";
import path from "path";
import { fileURLToPath } from "url";
import aiRoutes from "./routes/ai.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const app = express();

console.log(process.env.DB_NAME);
app.use("/api/checklist-items", checklistRoutes);
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Pulse backend is running" });
});
app.use("/api/auth", authRoutes);
app.use("/api/boards", boardRoutes);
app.use("/api/lists", listRoutes);
app.use("/api/cards", cardRoutes);
app.use("/api/checklist", checklistRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/labels", labelRoutes);
app.use("/api/assignees", assigneeRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/users", userRoutes);
app.use("/api/invites", inviteRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/plan", planRoutes);
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use(express.json({ limit: "2mb" }));
app.use("/api/ai", aiRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
