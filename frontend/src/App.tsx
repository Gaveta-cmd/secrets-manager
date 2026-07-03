import { useState, useEffect, useCallback } from "react";
import { Shield, Plus, Search, ScrollText, LayoutDashboard } from "lucide-react";
import { api } from "./api";
import type { Secret, AuditEntry, Stats } from "./api";
import { StatsCards } from "./components/StatsCards";
import { SecretsTable } from "./components/SecretsTable";
import { SecretModal } from "./components/SecretModal";
import { AuditLog } from "./components/AuditLog";

type Tab = "dashboard" | "audit";

function App() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [secrets, setSecrets] = useState<Secret[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [s, st] = await Promise.all([
        api.getSecrets({ search: search || undefined }),
        api.getStats(),
      ]);
      setSecrets(s);
      setStats(st);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to connect to API");
    }
  }, [search]);

  const loadAudit = useCallback(async () => {
    try {
      const a = await api.getAudit({ limit: 50 });
      setAudit(a);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (tab === "audit") loadAudit();
  }, [tab, loadAudit]);

  const handleCreate = async (data: Parameters<typeof api.createSecret>[0]) => {
    try {
      await api.createSecret(data);
      setShowModal(false);
      loadData();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Shield size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">Secrets Manager</h1>
              <p className="text-xs text-gray-500">AES-256-GCM Encrypted Vault</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <nav className="flex bg-gray-800 rounded-lg p-1 mr-3">
              <button
                onClick={() => setTab("dashboard")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition ${tab === "dashboard" ? "bg-gray-700 text-white" : "text-gray-400 hover:text-white"}`}
              >
                <LayoutDashboard size={15} /> Vault
              </button>
              <button
                onClick={() => setTab("audit")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition ${tab === "audit" ? "bg-gray-700 text-white" : "text-gray-400 hover:text-white"}`}
              >
                <ScrollText size={15} /> Audit Log
              </button>
            </nav>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              <Plus size={16} /> New Secret
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {error && (
          <div className="bg-red-900/30 border border-red-800 text-red-400 px-4 py-3 rounded-lg text-sm">
            {error} — Make sure the Flask backend is running on port 5000.
          </div>
        )}

        {tab === "dashboard" && (
          <>
            <StatsCards stats={stats} />

            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search secrets..."
                  className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <SecretsTable secrets={secrets} onRefresh={loadData} />
          </>
        )}

        {tab === "audit" && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Audit Trail</h2>
              <button onClick={loadAudit} className="text-sm text-gray-400 hover:text-white">
                Refresh
              </button>
            </div>
            <AuditLog entries={audit} />
          </>
        )}
      </main>

      {showModal && <SecretModal onClose={() => setShowModal(false)} onSubmit={handleCreate} />}
    </div>
  );
}

export default App;
