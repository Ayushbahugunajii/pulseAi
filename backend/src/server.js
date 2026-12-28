import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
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
import aiRoutes from "./routes/ai.routes.js";
import slackRoutes from "./routes/slack.routes.js";
import calendarRoutes from "./routes/calendar.routes.js";
import { createCorsOptions } from "./config/cors.js";
import { initSocketServer } from "./socket/index.js";
import { verifyDatabaseConnection } from "./db/connection.js";
import { initSlackTables } from "./db/slack_init.js";
import { initCalendarTables } from "./db/calendar_init.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });
dotenv.config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO with shared CORS origins
initSocketServer(server);

// Verify DB connection and run idempotent table checks without swallowing failures
let dbStatus = { ready: false, database: null, error: null };
try {
  const activeDb = await verifyDatabaseConnection();
  await initSlackTables();
  await initCalendarTables();
  dbStatus = { ready: true, database: activeDb, error: null };
  console.log(`Database connected (${activeDb}) and schema verified.`);
} catch (err) {
  dbStatus = { ready: false, database: null, error: err.message };
  console.error("Database initialization failed:", err);
}

const corsOptions = createCorsOptions();
app.use(cors(corsOptions));
app.use(express.json({ limit: "25mb" }));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", (req, res) => {
  res.json({
    message: "Pulse backend is running",
    database: dbStatus.ready ? "connected" : "error",
  });
});

app.get("/api/health", async (req, res) => {
  try {
    const activeDb = await verifyDatabaseConnection();
    return res.json({ status: "ok", database: activeDb });
  } catch (err) {
    return res.status(503).json({
      status: "error",
      database: "disconnected",
      error: err.message,
    });
  }
});

app.use("/api/checklist-items", checklistRoutes);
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
app.use("/api/ai", aiRoutes);
app.use("/api/slack", slackRoutes);
app.use("/api/calendar", calendarRoutes);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
