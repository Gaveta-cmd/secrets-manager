from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import uuid

from config import Config
from database import init_db, get_db
from crypto import encrypt_secret, decrypt_secret
from scheduler import start_scheduler

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

init_db()
start_scheduler()


def log_audit(conn, secret_id, secret_name, action, details=None):
    conn.execute(
        "INSERT INTO audit_log (secret_id, secret_name, action, ip_address, details) VALUES (?, ?, ?, ?, ?)",
        (secret_id, secret_name, action, request.remote_addr, details),
    )


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "timestamp": datetime.utcnow().isoformat()})


# --- SECRETS CRUD ---

@app.route("/api/secrets", methods=["GET"])
def list_secrets():
    conn = get_db()
    category = request.args.get("category")
    search = request.args.get("search", "")

    query = "SELECT id, name, category, description, rotation_enabled, rotation_interval_hours, last_rotated_at, created_at, updated_at, version, is_active FROM secrets WHERE is_active = 1"
    params = []

    if category:
        query += " AND category = ?"
        params.append(category)
    if search:
        query += " AND (name LIKE ? OR description LIKE ?)"
        params.extend([f"%{search}%", f"%{search}%"])

    query += " ORDER BY updated_at DESC"
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])


@app.route("/api/secrets", methods=["POST"])
def create_secret():
    data = request.json
    if not data or not data.get("name") or not data.get("value"):
        return jsonify({"error": "name and value are required"}), 400

    secret_id = str(uuid.uuid4())
    ciphertext, iv, tag = encrypt_secret(data["value"], Config.MASTER_KEY)
    now = datetime.utcnow().isoformat()

    conn = get_db()
    try:
        conn.execute(
            """INSERT INTO secrets (id, name, encrypted_value, iv, tag, category, description,
               rotation_enabled, rotation_interval_hours, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                secret_id, data["name"], ciphertext, iv, tag,
                data.get("category", "general"), data.get("description", ""),
                1 if data.get("rotation_enabled") else 0,
                data.get("rotation_interval_hours", 24),
                now, now,
            ),
        )
        log_audit(conn, secret_id, data["name"], "CREATE", "Secret created")
        conn.commit()
    except Exception as e:
        conn.close()
        if "UNIQUE" in str(e):
            return jsonify({"error": "Secret name already exists"}), 409
        return jsonify({"error": str(e)}), 500

    conn.close()
    return jsonify({"id": secret_id, "name": data["name"], "message": "Secret created"}), 201


@app.route("/api/secrets/<secret_id>", methods=["GET"])
def get_secret(secret_id):
    conn = get_db()
    row = conn.execute("SELECT * FROM secrets WHERE id = ? AND is_active = 1", (secret_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Secret not found"}), 404

    reveal = request.args.get("reveal", "false").lower() == "true"
    result = {
        "id": row["id"], "name": row["name"], "category": row["category"],
        "description": row["description"], "rotation_enabled": bool(row["rotation_enabled"]),
        "rotation_interval_hours": row["rotation_interval_hours"],
        "last_rotated_at": row["last_rotated_at"], "created_at": row["created_at"],
        "updated_at": row["updated_at"], "version": row["version"],
    }

    if reveal:
        result["value"] = decrypt_secret(row["encrypted_value"], row["iv"], row["tag"], Config.MASTER_KEY)
        log_audit(conn, secret_id, row["name"], "REVEAL", "Secret value revealed")
        conn.commit()

    conn.close()
    return jsonify(result)


@app.route("/api/secrets/<secret_id>", methods=["PUT"])
def update_secret(secret_id):
    data = request.json
    conn = get_db()
    row = conn.execute("SELECT * FROM secrets WHERE id = ? AND is_active = 1", (secret_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Secret not found"}), 404

    now = datetime.utcnow().isoformat()
    new_version = row["version"]

    if data.get("value"):
        conn.execute(
            "INSERT INTO secret_versions (secret_id, version, encrypted_value, iv, tag) VALUES (?, ?, ?, ?, ?)",
            (secret_id, row["version"], row["encrypted_value"], row["iv"], row["tag"]),
        )
        ciphertext, iv, tag = encrypt_secret(data["value"], Config.MASTER_KEY)
        new_version = row["version"] + 1
        conn.execute(
            "UPDATE secrets SET encrypted_value = ?, iv = ?, tag = ?, version = ?, updated_at = ? WHERE id = ?",
            (ciphertext, iv, tag, new_version, now, secret_id),
        )

    conn.execute(
        """UPDATE secrets SET name = ?, category = ?, description = ?,
           rotation_enabled = ?, rotation_interval_hours = ?, updated_at = ? WHERE id = ?""",
        (
            data.get("name", row["name"]), data.get("category", row["category"]),
            data.get("description", row["description"]),
            1 if data.get("rotation_enabled", row["rotation_enabled"]) else 0,
            data.get("rotation_interval_hours", row["rotation_interval_hours"]),
            now, secret_id,
        ),
    )
    log_audit(conn, secret_id, data.get("name", row["name"]), "UPDATE",
              f"Updated to version {new_version}" if data.get("value") else "Metadata updated")
    conn.commit()
    conn.close()
    return jsonify({"message": "Secret updated", "version": new_version})


@app.route("/api/secrets/<secret_id>", methods=["DELETE"])
def delete_secret(secret_id):
    conn = get_db()
    row = conn.execute("SELECT name FROM secrets WHERE id = ? AND is_active = 1", (secret_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Secret not found"}), 404

    conn.execute("UPDATE secrets SET is_active = 0, updated_at = ? WHERE id = ?",
                 (datetime.utcnow().isoformat(), secret_id))
    log_audit(conn, secret_id, row["name"], "DELETE", "Secret soft-deleted")
    conn.commit()
    conn.close()
    return jsonify({"message": "Secret deleted"})


@app.route("/api/secrets/<secret_id>/rotate", methods=["POST"])
def rotate_secret(secret_id):
    conn = get_db()
    row = conn.execute("SELECT * FROM secrets WHERE id = ? AND is_active = 1", (secret_id,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Secret not found"}), 404

    import secrets as s
    new_value = s.token_urlsafe(32)
    ciphertext, iv, tag = encrypt_secret(new_value, Config.MASTER_KEY)
    new_version = row["version"] + 1
    now = datetime.utcnow().isoformat()

    conn.execute(
        "INSERT INTO secret_versions (secret_id, version, encrypted_value, iv, tag) VALUES (?, ?, ?, ?, ?)",
        (secret_id, row["version"], row["encrypted_value"], row["iv"], row["tag"]),
    )
    conn.execute(
        """UPDATE secrets SET encrypted_value = ?, iv = ?, tag = ?, version = ?,
           last_rotated_at = ?, updated_at = ? WHERE id = ?""",
        (ciphertext, iv, tag, new_version, now, now, secret_id),
    )
    log_audit(conn, secret_id, row["name"], "ROTATE", f"Manually rotated to version {new_version}")
    conn.commit()
    conn.close()
    return jsonify({"message": "Secret rotated", "version": new_version})


# --- AUDIT LOG ---

@app.route("/api/audit", methods=["GET"])
def list_audit():
    conn = get_db()
    limit = min(int(request.args.get("limit", 50)), 200)
    action = request.args.get("action")
    secret_id = request.args.get("secret_id")

    query = "SELECT * FROM audit_log WHERE 1=1"
    params = []

    if action:
        query += " AND action = ?"
        params.append(action)
    if secret_id:
        query += " AND secret_id = ?"
        params.append(secret_id)

    query += " ORDER BY created_at DESC LIMIT ?"
    params.append(limit)

    rows = conn.execute(query, params).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])


# --- STATS ---

@app.route("/api/stats", methods=["GET"])
def stats():
    conn = get_db()
    total = conn.execute("SELECT COUNT(*) as c FROM secrets WHERE is_active = 1").fetchone()["c"]
    by_category = conn.execute(
        "SELECT category, COUNT(*) as count FROM secrets WHERE is_active = 1 GROUP BY category"
    ).fetchall()
    rotation_enabled = conn.execute(
        "SELECT COUNT(*) as c FROM secrets WHERE rotation_enabled = 1 AND is_active = 1"
    ).fetchone()["c"]
    recent_events = conn.execute(
        "SELECT COUNT(*) as c FROM audit_log WHERE created_at >= datetime('now', '-24 hours')"
    ).fetchone()["c"]
    total_rotations = conn.execute(
        "SELECT COUNT(*) as c FROM audit_log WHERE action = 'ROTATE'"
    ).fetchone()["c"]
    conn.close()

    return jsonify({
        "total_secrets": total,
        "by_category": [dict(r) for r in by_category],
        "rotation_enabled": rotation_enabled,
        "recent_events_24h": recent_events,
        "total_rotations": total_rotations,
    })


if __name__ == "__main__":
    app.run(debug=True, port=5000)
