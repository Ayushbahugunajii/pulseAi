import { pool } from "./connection.js";

export async function initSlackTables() {
  try {
    // Detect collation from users table so JOINs never hit ER_CANT_AGGREGATE_2COLLATIONS
    const [statusRows] = await pool.query("SHOW TABLE STATUS LIKE 'users'");
    const targetCollation = statusRows[0]?.Collation || "utf8mb4_0900_ai_ci";
    const targetCharset = targetCollation.split("_")[0] || "utf8mb4";
    const tableSuffix = `ENGINE=InnoDB DEFAULT CHARSET=${targetCharset} COLLATE=${targetCollation}`;

    // 0a. Ensure users table supports Google OAuth, DOB, onboarding, and Settings preferences
    const [userCols] = await pool.query("SHOW COLUMNS FROM users");
    const userColNames = new Set(userCols.map((c) => c.Field));
    if (!userColNames.has("profession")) {
      await pool.query("ALTER TABLE users ADD COLUMN profession VARCHAR(60) DEFAULT NULL");
    }
    if (!userColNames.has("dob")) {
      await pool.query("ALTER TABLE users ADD COLUMN dob DATE DEFAULT NULL");
    }
    if (!userColNames.has("slack_id")) {
      await pool.query("ALTER TABLE users ADD COLUMN slack_id VARCHAR(100) DEFAULT NULL");
    }
    if (!userColNames.has("referral_source")) {
      await pool.query("ALTER TABLE users ADD COLUMN referral_source VARCHAR(60) DEFAULT NULL");
    }
    if (!userColNames.has("onboarding_completed")) {
      await pool.query("ALTER TABLE users ADD COLUMN onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE");
    }
    if (!userColNames.has("tours_seen")) {
      await pool.query("ALTER TABLE users ADD COLUMN tours_seen VARCHAR(255) DEFAULT ''");
    }
    if (!userColNames.has("auth_provider")) {
      await pool.query("ALTER TABLE users ADD COLUMN auth_provider VARCHAR(30) DEFAULT 'local'");
    }
    if (!userColNames.has("google_id")) {
      await pool.query("ALTER TABLE users ADD COLUMN google_id VARCHAR(255) DEFAULT NULL");
    }
    if (!userColNames.has("preferences")) {
      await pool.query("ALTER TABLE users ADD COLUMN preferences TEXT DEFAULT NULL");
    }
    const pwCol = userCols.find((c) => c.Field === "password_hash");
    if (pwCol && pwCol.Null === "NO") {
      await pool.query("ALTER TABLE users MODIFY COLUMN password_hash VARCHAR(255) NULL");
    }

    // 0b. Ensure workspaces table supports subscription plan & auto_sync_sipper toggle
    const [wsCols] = await pool.query("SHOW COLUMNS FROM workspaces");
    const wsColNames = new Set(wsCols.map((c) => c.Field));
    if (!wsColNames.has("plan")) {
      await pool.query("ALTER TABLE workspaces ADD COLUMN plan VARCHAR(20) NOT NULL DEFAULT 'free'");
    }
    if (!wsColNames.has("plan_expires_at")) {
      await pool.query("ALTER TABLE workspaces ADD COLUMN plan_expires_at TIMESTAMP NULL DEFAULT NULL");
    }
    if (!wsColNames.has("auto_sync_sipper")) {
      await pool.query(
        "ALTER TABLE workspaces ADD COLUMN auto_sync_sipper BOOLEAN NOT NULL DEFAULT FALSE"
      );
    }

    // 0c. Ensure ai_usage table exists for plan limits & usage tracking
    await pool.query(`
      CREATE TABLE IF NOT EXISTS ai_usage (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        usage_date DATE NOT NULL,
        kind VARCHAR(50) NOT NULL,
        count INT NOT NULL DEFAULT 1,
        UNIQUE KEY uq_user_date_kind (user_id, usage_date, kind)
      ) ${tableSuffix};
    `);

    // 1. slack_channels
    await pool.query(`
      CREATE TABLE IF NOT EXISTS slack_channels (
        id VARCHAR(36) PRIMARY KEY,
        workspace_id VARCHAR(36) NOT NULL,
        board_id VARCHAR(36) DEFAULT NULL,
        name VARCHAR(100) NOT NULL,
        topic VARCHAR(255) DEFAULT '',
        description TEXT,
        type ENUM('public', 'private', 'direct', 'group') DEFAULT 'public',
        created_by VARCHAR(36) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_board (board_id)
      ) ${tableSuffix};
    `);

    const [chanCols] = await pool.query("SHOW COLUMNS FROM slack_channels");
    if (!chanCols.some((c) => c.Field === "board_id")) {
      await pool.query(
        "ALTER TABLE slack_channels ADD COLUMN board_id VARCHAR(36) DEFAULT NULL, ADD INDEX idx_board (board_id)"
      );
    }

    // 2. slack_channel_members
    await pool.query(`
      CREATE TABLE IF NOT EXISTS slack_channel_members (
        id VARCHAR(36) PRIMARY KEY,
        channel_id VARCHAR(36) NOT NULL,
        user_id VARCHAR(36) NOT NULL,
        last_read_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_channel_user (channel_id, user_id),
        INDEX idx_channel (channel_id),
        INDEX idx_user (user_id)
      ) ${tableSuffix};
    `);

    // 3. slack_messages
    await pool.query(`
      CREATE TABLE IF NOT EXISTS slack_messages (
        id VARCHAR(36) PRIMARY KEY,
        channel_id VARCHAR(36) NOT NULL,
        user_id VARCHAR(36) NOT NULL,
        parent_id VARCHAR(36) DEFAULT NULL,
        content TEXT,
        file_url VARCHAR(500) DEFAULT NULL,
        file_name VARCHAR(255) DEFAULT NULL,
        file_type VARCHAR(100) DEFAULT NULL,
        file_size INT DEFAULT NULL,
        is_pinned BOOLEAN DEFAULT FALSE,
        task_card_id VARCHAR(36) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL DEFAULT NULL,
        deleted_at TIMESTAMP NULL DEFAULT NULL,
        INDEX idx_channel (channel_id),
        INDEX idx_parent (parent_id),
        INDEX idx_user (user_id),
        INDEX idx_pinned (channel_id, is_pinned)
      ) ${tableSuffix};
    `);

    // 4. slack_reactions
    await pool.query(`
      CREATE TABLE IF NOT EXISTS slack_reactions (
        id VARCHAR(36) PRIMARY KEY,
        message_id VARCHAR(36) NOT NULL,
        user_id VARCHAR(36) NOT NULL,
        emoji VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_message_user_emoji (message_id, user_id, emoji),
        INDEX idx_message (message_id)
      ) ${tableSuffix};
    `);

    // 5. slack_channel_invites (Manual group/channel invitations)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS slack_channel_invites (
        id VARCHAR(36) PRIMARY KEY,
        channel_id VARCHAR(36) NOT NULL,
        workspace_id VARCHAR(36) NOT NULL,
        invited_by VARCHAR(36) NOT NULL,
        invited_user_id VARCHAR(36) NOT NULL,
        status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_channel_invite (channel_id, invited_user_id),
        INDEX idx_invitee_status (invited_user_id, status),
        INDEX idx_channel_status (channel_id, status)
      ) ${tableSuffix};
    `);

    // 6. slack_blocked_users
    await pool.query(`
      CREATE TABLE IF NOT EXISTS slack_blocked_users (
        id VARCHAR(36) PRIMARY KEY,
        blocker_id VARCHAR(36) NOT NULL,
        blocked_id VARCHAR(36) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_block (blocker_id, blocked_id),
        INDEX idx_blocker (blocker_id),
        INDEX idx_blocked (blocked_id)
      ) ${tableSuffix};
    `);

    // Align collations on existing slack_* tables if needed
    const tablesToAlign = [
      "slack_channels",
      "slack_channel_members",
      "slack_messages",
      "slack_reactions",
      "slack_channel_invites",
      "slack_blocked_users",
    ];
    for (const tbl of tablesToAlign) {
      const [tblStatus] = await pool.query(`SHOW TABLE STATUS LIKE '${tbl}'`);
      if (tblStatus[0]?.Collation && tblStatus[0].Collation !== targetCollation) {
        await pool.query(
          `ALTER TABLE ${tbl} CONVERT TO CHARACTER SET ${targetCharset} COLLATE ${targetCollation}`
        );
      }
    }

    console.log("Sipper/Slack & Auth tables verified / initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Slack/Auth database tables:", err);
    throw err;
  }
}
