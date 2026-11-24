import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
  });
  
  const [cols] = await conn.query('SHOW COLUMNS FROM workspaces');
  const colNames = cols.map(c => c.Field);
  
  if (!colNames.includes('plan')) {
    await conn.query("ALTER TABLE workspaces ADD COLUMN plan VARCHAR(20) NOT NULL DEFAULT 'free'");
    console.log('Added plan column');
  } else {
    console.log('plan column already exists');
  }
  if (!colNames.includes('plan_expires_at')) {
    await conn.query("ALTER TABLE workspaces ADD COLUMN plan_expires_at TIMESTAMP NULL DEFAULT NULL");
    console.log('Added plan_expires_at column');
  } else {
    console.log('plan_expires_at column already exists');
  }

  await conn.query(`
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
  console.log('ai_usage table ready');

  const [testRows] = await conn.query('SELECT id, name, plan, plan_expires_at FROM workspaces LIMIT 3');
  console.log('Workspaces sample:', testRows);
  await conn.end();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
