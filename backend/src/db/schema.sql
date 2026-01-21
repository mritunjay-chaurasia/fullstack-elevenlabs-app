-- MySQL schema for fullstack-elevenlabs-app
-- Users table
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL DEFAULT NULL,
  INDEX idx_users_name (name),
  INDEX idx_users_role (role),
  INDEX idx_users_status (status),
  INDEX idx_users_created_at (created_at)
);

-- ElevenLabs agents
CREATE TABLE IF NOT EXISTS elevenlabs_agents (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  external_id VARCHAR(191) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  metadata JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL DEFAULT NULL,
  INDEX idx_agents_name (name)
);

-- ElevenLabs conversations
CREATE TABLE IF NOT EXISTS elevenlabs_conversations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  external_id VARCHAR(191) NOT NULL UNIQUE,
  agent_external_id VARCHAR(191) NULL,
  title VARCHAR(255) NULL,
  started_at DATETIME NULL,
  metadata JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL DEFAULT NULL,
  INDEX idx_conversations_agent_external_id (agent_external_id),
  INDEX idx_conversations_started_at (started_at)
);

-- Supabase activity_logs is managed on Supabase (Postgres).
-- Suggested schema (to create in Supabase SQL editor):
-- create table if not exists public.activity_logs (
--   id uuid primary key default gen_random_uuid(),
--   action text not null,
--   details jsonb,
--   created_at timestamptz not null default now()
-- );

