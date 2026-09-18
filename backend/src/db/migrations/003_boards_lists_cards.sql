-- src/db/migrations/003_boards_lists_cards.sql
CREATE TABLE boards (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  workspace_id CHAR(36),
  name VARCHAR(100) NOT NULL,
  created_by CHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE lists (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  board_id CHAR(36),
  name VARCHAR(100) NOT NULL,
  position INT NOT NULL,
  FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
);

CREATE TABLE cards (
  id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  list_id CHAR(36),
  title VARCHAR(200) NOT NULL,
  description TEXT,
  position INT NOT NULL,
  due_date TIMESTAMP NULL,
  created_by CHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id)
);