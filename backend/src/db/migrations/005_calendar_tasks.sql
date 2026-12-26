-- src/db/migrations/005_calendar_tasks.sql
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
  INDEX idx_calendar_card (card_id),
  FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE,
  FOREIGN KEY (card_id) REFERENCES cards(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS calendar_task_assignees (
  id CHAR(36) PRIMARY KEY,
  task_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_calendar_task_user (task_id, user_id),
  INDEX idx_calendar_assignee_user (user_id),
  FOREIGN KEY (task_id) REFERENCES calendar_tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
