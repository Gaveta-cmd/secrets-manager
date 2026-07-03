const BASE = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || res.statusText);
  }
  return res.json();
}

export interface Secret {
  id: string;
  name: string;
  category: string;
  description: string;
  rotation_enabled: number | boolean;
  rotation_interval_hours: number;
  last_rotated_at: string | null;
  created_at: string;
  updated_at: string;
  version: number;
  value?: string;
}

export interface AuditEntry {
  id: number;
  secret_id: string | null;
  secret_name: string;
  action: string;
  performed_by: string;
  ip_address: string;
  details: string;
  created_at: string;
}

export interface Stats {
  total_secrets: number;
  by_category: { category: string; count: number }[];
  rotation_enabled: number;
  recent_events_24h: number;
  total_rotations: number;
}

export const api = {
  getSecrets: (params?: { category?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.category) q.set("category", params.category);
    if (params?.search) q.set("search", params.search);
    const qs = q.toString();
    return request<Secret[]>(`/secrets${qs ? `?${qs}` : ""}`);
  },
  getSecret: (id: string, reveal = false) =>
    request<Secret>(`/secrets/${id}${reveal ? "?reveal=true" : ""}`),
  createSecret: (data: { name: string; value: string; category?: string; description?: string; rotation_enabled?: boolean; rotation_interval_hours?: number }) =>
    request<{ id: string }>("/secrets", { method: "POST", body: JSON.stringify(data) }),
  updateSecret: (id: string, data: Partial<{ name: string; value: string; category: string; description: string; rotation_enabled: boolean; rotation_interval_hours: number }>) =>
    request("/secrets/" + id, { method: "PUT", body: JSON.stringify(data) }),
  deleteSecret: (id: string) =>
    request("/secrets/" + id, { method: "DELETE" }),
  rotateSecret: (id: string) =>
    request("/secrets/" + id + "/rotate", { method: "POST" }),
  getAudit: (params?: { limit?: number; action?: string; secret_id?: string }) => {
    const q = new URLSearchParams();
    if (params?.limit) q.set("limit", String(params.limit));
    if (params?.action) q.set("action", params.action);
    if (params?.secret_id) q.set("secret_id", params.secret_id);
    const qs = q.toString();
    return request<AuditEntry[]>(`/audit${qs ? `?${qs}` : ""}`);
  },
  getStats: () => request<Stats>("/stats"),
};
