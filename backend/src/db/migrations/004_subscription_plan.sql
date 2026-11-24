-- Migration: 004_subscription_plan.sql

-- Add plan and plan_expires_at to workspaces
ALTER TABLE workspaces 
  ADD COLUMN IF NOT EXISTS plan VARCHAR(20) NOT NULL DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS plan_expires_at TIMESTAMP NULL DEFAULT NULL;

-- Create ai_usage table
CREATE TABLE IF NOT EXISTS ai_usage (
  id CHAR(36) PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  usage_date DATE NOT NULL,
  kind VARCHAR(50) NOT NULL,
  count INT NOT NULL DEFAULT 1,
  UNIQUE KEY uq_user_date_kind (user_id, usage_date, kind),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
