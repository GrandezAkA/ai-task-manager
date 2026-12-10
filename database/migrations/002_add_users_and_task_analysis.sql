CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DELETE FROM tasks;

ALTER TABLE tasks
    ADD COLUMN user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ADD COLUMN priority VARCHAR(10) NOT NULL DEFAULT 'medium'
               CHECK (priority IN ('low', 'medium', 'high')),
    ADD COLUMN category VARCHAR(30) NOT NULL DEFAULT 'other';

CREATE INDEX idx_tasks_user_id ON tasks(user_id);
