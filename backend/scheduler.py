from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime
import secrets as secrets_module
from database import get_db
from crypto import encrypt_secret
from config import Config

scheduler = BackgroundScheduler()


def rotate_secrets():
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT * FROM secrets WHERE rotation_enabled = 1 AND is_active = 1"
        ).fetchall()

        for row in rows:
            if row["last_rotated_at"]:
                last = datetime.fromisoformat(row["last_rotated_at"])
                hours_since = (datetime.utcnow() - last).total_seconds() / 3600
                if hours_since < row["rotation_interval_hours"]:
                    continue

            new_value = secrets_module.token_urlsafe(32)
            ciphertext, iv, tag = encrypt_secret(new_value, Config.MASTER_KEY)
            new_version = row["version"] + 1
            now = datetime.utcnow().isoformat()

            conn.execute(
                """INSERT INTO secret_versions (secret_id, version, encrypted_value, iv, tag)
                   VALUES (?, ?, ?, ?, ?)""",
                (row["id"], row["version"], row["encrypted_value"], row["iv"], row["tag"]),
            )

            conn.execute(
                """UPDATE secrets SET encrypted_value = ?, iv = ?, tag = ?,
                   version = ?, last_rotated_at = ?, updated_at = ? WHERE id = ?""",
                (ciphertext, iv, tag, new_version, now, now, row["id"]),
            )

            conn.execute(
                """INSERT INTO audit_log (secret_id, secret_name, action, details)
                   VALUES (?, ?, 'ROTATE', ?)""",
                (row["id"], row["name"], f"Auto-rotated to version {new_version}"),
            )

        conn.commit()
    finally:
        conn.close()


def start_scheduler():
    scheduler.add_job(rotate_secrets, "interval", hours=1, id="rotate_secrets", replace_existing=True)
    scheduler.start()
