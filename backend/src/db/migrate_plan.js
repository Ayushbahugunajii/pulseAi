import { pool } from "./connection.js";

async function run() {
  const [cols] = await pool.query("SHOW COLUMNS FROM workspaces");
  const colNames = cols.map((c) => c.Field);

  if (!colNames.includes("plan")) {
    await pool.query(
      "ALTER TABLE workspaces ADD COLUMN plan VARCHAR(20) NOT NULL DEFAULT 'free'"
    );
    console.log("Added plan column");
  } else {
    console.log("plan column already exists");
  }
  if (!colNames.includes("plan_expires_at")) {
    await pool.query(
      "ALTER TABLE workspaces ADD COLUMN plan_expires_at TIMESTAMP NULL DEFAULT NULL"
    );
    console.log("Added plan_expires_at column");
  } else {
    console.log("plan_expires_at column already exists");
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ai_usage (
      id CHAR(36) PRIMARY KEY,
      user_id CHAR(36) NOT NULL,
      usage_date DATE NOT NULL,
      kind VARCHAR(50) NOT NULL,
      count INT NOT NULL DEFAULT 1,
      UNIQUE KEY uq_user_date_kind (user_id, usage_date, kind),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  console.log("ai_usage table ready");

  const [testRows] = await pool.query(
    "SELECT id, name, plan, plan_expires_at FROM workspaces LIMIT 3"
  );
  console.log("Workspaces sample:", testRows);
  await pool.end();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
