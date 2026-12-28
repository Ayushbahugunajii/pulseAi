import { pool } from "./connection.js";

export async function initCalendarTables() {
  try {
    const [statusRows] = await pool.query("SHOW TABLE STATUS LIKE 'users'");
    const targetCollation = statusRows[0]?.Collation || "utf8mb4_0900_ai_ci";
    const targetCharset = targetCollation.split("_")[0] || "utf8mb4";
    const tableSuffix = `ENGINE=InnoDB DEFAULT CHARSET=${targetCharset} COLLATE=${targetCollation}`;

    await pool.query(`
      CREATE TABLE IF NOT EXISTS calendar_tasks (
        id CHAR(36) PRIMARY KEY,
        board_id CHAR(36) NOT NULL,
        card_id CHAR(36) NULL DEFAULT NULL,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        task_date DATE NOT NULL,
        start_time TIME NOT NULL,
        end_time TIME NOT NULL,
        created_by CHAR(36) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_calendar_board_date (board_id, task_date),
        INDEX idx_calendar_card (card_id)
      ) ${tableSuffix};
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS calendar_task_assignees (
        id CHAR(36) PRIMARY KEY,
        task_id CHAR(36) NOT NULL,
        user_id CHAR(36) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_calendar_task_user (task_id, user_id),
        INDEX idx_calendar_assignee_user (user_id)
      ) ${tableSuffix};
    `);
  } catch (err) {
    console.error("Failed to initialize calendar tables:", err);
    throw err;
  }
}
