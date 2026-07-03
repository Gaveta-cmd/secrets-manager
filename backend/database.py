import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "vault.db")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def init_db():
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS secrets (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL UNIQUE,
            encrypted_value BLOB NOT NULL,
            iv BLOB NOT NULL,
            tag BLOB NOT NULL,
            category TEXT DEFAULT 'general',
            description TEXT DEFAULT '',
            rotation_enabled INTEGER DEFAULT 0,
            rotation_interval_hours INTEGER DEFAULT 24,
            last_rotated_at TEXT,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now')),
            version INTEGER DEFAULT 1,
            is_active INTEGER DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS audit_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            secret_id TEXT,
            secret_name TEXT NOT NULL,
            action TEXT NOT NULL,
            performed_by TEXT DEFAULT 'system',
            ip_address TEXT,
            details TEXT,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (secret_id) REFERENCES secrets(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS secret_versions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            secret_id TEXT NOT NULL,
            version INTEGER NOT NULL,
            encrypted_value BLOB NOT NULL,
            iv BLOB NOT NULL,
            tag BLOB NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (secret_id) REFERENCES secrets(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_audit_log_secret_id ON audit_log(secret_id);
        CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log(created_at);
        CREATE INDEX IF NOT EXISTS idx_secret_versions_secret_id ON secret_versions(secret_id);
    """)
    conn.commit()
    conn.close()
