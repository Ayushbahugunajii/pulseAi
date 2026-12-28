import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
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
import slackRoutes from "./routes/slack.routes.js";
import calendarRoutes from "./routes/calendar.routes.js";
import { initSocketServer } from "./socket/index.js";
import { initSlackTables } from "./db/slack_init.js";
import { initCalendarTables } from "./db/calendar_init.js";



const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });
dotenv.config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
initSocketServer(server);

// DB init ko safe banao
try {
  await initSlackTables();
  await initCalendarTables();
} catch (err) {
  console.error("DB init failed:", err);
}

// ... upar wala cors() rakho, neeche wala duplicate cors() hata do
const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",

  "https://pulseai.ayushbahuguna89.workers.dev",

  ...(process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : []),
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
  })
);
app.use(express.json({ limit: "25mb" }));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", (req, res) => {
  res.json({ message: "Pulse backend is running" });
});
app.use(cors({
  origin: [
    "http://localhost:3000",
    "https://pulseai.<your-subdomain>.workers.dev" // ya apna custom domain
  ],
  credentials: true
}));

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