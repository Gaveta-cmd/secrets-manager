import { useState, useEffect, useCallback } from "react";
import { Shield, Plus, Search, ScrollText, LayoutDashboard, Terminal } from "lucide-react";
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
    <div className="min-h-screen text-gray-100 relative">
      {/* Animated Grid Background */}
      <div className="cyber-grid-bg" />

      {/* Header */}
      <header className="border-b border-white/[0.06] bg-vault-900/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 animate-fade-in">
            <div className="relative p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/20 glow-pulse">
              <Shield size={20} className="text-cyan-400" strokeWidth={1.8} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight leading-tight">
                Secrets Manager
              </h1>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-500/60">
                  AES-256-GCM Vault
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 animate-fade-in delay-2">
            {/* Tab Navigation */}
            <nav className="flex glass-card rounded-xl p-1">
              <button
                onClick={() => setTab("dashboard")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  tab === "dashboard"
                    ? "bg-cyan-500/15 text-cyan-400 shadow-sm shadow-cyan-500/10"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <LayoutDashboard size={15} strokeWidth={1.8} /> Vault
              </button>
              <button
                onClick={() => setTab("audit")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  tab === "audit"
                    ? "bg-cyan-500/15 text-cyan-400 shadow-sm shadow-cyan-500/10"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <ScrollText size={15} strokeWidth={1.8} /> Audit Log
              </button>
            </nav>

            {/* New Secret Button */}
            <button
              onClick={() => setShowModal(true)}
              className="btn-cyber flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium"
            >
              <Plus size={16} strokeWidth={2} /> New Secret
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6 relative">
        {error && (
          <div className="glass-card border-red-500/20 border rounded-xl px-5 py-4 animate-scale-in flex items-center gap-3">
            <Terminal size={16} className="text-red-400 flex-shrink-0" />
            <p className="text-red-400 text-sm font-mono">
              {error} — <span className="text-gray-500">Flask backend must be running on :5000</span>
            </p>
          </div>
        )}

        {tab === "dashboard" && (
          <>
            <StatsCards stats={stats} />

            {/* Search */}
            <div className="animate-slide-up delay-3">
              <div className="relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" strokeWidth={1.8} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search secrets..."
                  className="w-full glass-card border border-white/[0.06] rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:outline-none transition-all duration-300 placeholder:text-gray-600 font-mono"
                />
              </div>
            </div>

            <SecretsTable secrets={secrets} onRefresh={loadData} />
          </>
        )}

        {tab === "audit" && (
          <>
            <div className="flex items-center justify-between animate-fade-in">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">Audit Trail</h2>
                <p className="text-xs text-gray-600 font-mono mt-0.5">Immutable event log</p>
              </div>
              <button
                onClick={loadAudit}
                className="text-sm text-gray-500 hover:text-cyan-400 transition-colors duration-300 font-medium"
              >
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
