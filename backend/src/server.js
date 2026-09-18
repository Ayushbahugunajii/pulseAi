// src/server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import boardRoutes from "./routes/board.routes.js";
import listRoutes from "./routes/list.routes.js";
import cardRoutes from "./routes/card.routes.js";
import authRoutes from "./routes/auth.routes.js";

dotenv.config();
const app = express();

console.log(process.env.DB_NAME);

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Pulse backend is running" });
});
app.use("/api/auth", authRoutes);
app.use("/api/boards", boardRoutes);
app.use("/api/lists", listRoutes);
app.use("/api/cards", cardRoutes);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
