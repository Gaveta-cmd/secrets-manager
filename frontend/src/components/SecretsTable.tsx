import { useState } from "react";
import { Eye, EyeOff, RotateCw, Trash2, Copy, Check, Lock } from "lucide-react";
import type { Secret } from "../api";
import { api } from "../api";

interface Props {
  secrets: Secret[];
  onRefresh: () => void;
}

const CATEGORY_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  general: { bg: "bg-gray-500/10", text: "text-gray-400", dot: "bg-gray-400" },
  database: { bg: "bg-cyan-500/10", text: "text-cyan-400", dot: "bg-cyan-400" },
  api_key: { bg: "bg-violet-500/10", text: "text-violet-400", dot: "bg-violet-400" },
  certificate: { bg: "bg-emerald-500/10", text: "text-emerald-400", dot: "bg-emerald-400" },
  token: { bg: "bg-amber-500/10", text: "text-amber-400", dot: "bg-amber-400" },
  password: { bg: "bg-red-500/10", text: "text-red-400", dot: "bg-red-400" },
};

export function SecretsTable({ secrets, onRefresh }: Props) {
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const [revealedValue, setRevealedValue] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const handleReveal = async (id: string) => {
    if (revealedId === id) {
      setRevealedId(null);
      setRevealedValue("");
      return;
    }
    setLoading(id);
    try {
      const s = await api.getSecret(id, true);
      setRevealedId(id);
      setRevealedValue(s.value ?? "");
    } finally {
      setLoading(null);
    }
  };

  const handleCopy = async (id: string) => {
    if (revealedId !== id) {
      const s = await api.getSecret(id, true);
      await navigator.clipboard.writeText(s.value ?? "");
    } else {
      await navigator.clipboard.writeText(revealedValue);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRotate = async (id: string) => {
    if (!confirm("Rotate this secret? The current value will be archived.")) return;
    setLoading(id);
    try {
      await api.rotateSecret(id);
      setRevealedId(null);
      onRefresh();
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this secret?")) return;
    await api.deleteSecret(id);
    onRefresh();
  };

  if (secrets.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-16 text-center animate-fade-in">
        <div className="inline-flex p-4 rounded-2xl bg-cyan-500/5 mb-4">
          <Lock size={32} className="text-cyan-500/40" strokeWidth={1.5} />
        </div>
        <p className="text-gray-400 text-lg font-medium">No secrets stored yet</p>
        <p className="text-gray-600 text-sm mt-1">Create your first encrypted secret to get started</p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-slide-up delay-3">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-white/5">
            <th className="px-5 py-4 text-[11px] font-semibold uppercase tracking-widest text-gray-500">Name</th>
            <th className="px-5 py-4 text-[11px] font-semibold uppercase tracking-widest text-gray-500">Category</th>
            <th className="px-5 py-4 text-[11px] font-semibold uppercase tracking-widest text-gray-500">Version</th>
            <th className="px-5 py-4 text-[11px] font-semibold uppercase tracking-widest text-gray-500">Rotation</th>
            <th className="px-5 py-4 text-[11px] font-semibold uppercase tracking-widest text-gray-500">Updated</th>
            <th className="px-5 py-4 text-[11px] font-semibold uppercase tracking-widest text-gray-500 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {secrets.map((s, i) => {
            const style = CATEGORY_STYLES[s.category] ?? CATEGORY_STYLES.general;
            return (
              <tr
                key={s.id}
                className="table-row-hover border-b border-white/[0.03]"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center flex-shrink-0">
                      <Lock size={14} className="text-cyan-400" strokeWidth={1.8} />
                    </div>
                    <div>
                      <p className="text-white font-mono text-sm font-medium">{s.name}</p>
                      {s.description && <p className="text-gray-600 text-xs mt-0.5">{s.description}</p>}
                    </div>
                  </div>
                  {revealedId === s.id && (
                    <div className="mt-2 ml-11 animate-scale-in">
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <p className="text-emerald-400 font-mono text-xs break-all">{revealedValue}</p>
                      </div>
                    </div>
                  )}
                </td>
                <td className="px-5 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${style.bg} ${style.text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                    {s.category.replace("_", " ")}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-gray-400 text-sm font-mono">v{s.version}</span>
                </td>
                <td className="px-5 py-4">
                  {s.rotation_enabled ? (
                    <span className="inline-flex items-center gap-1.5 text-cyan-400 text-xs badge-active">
                      <RotateCw size={12} className="animate-[spin_8s_linear_infinite]" />
                      Every {s.rotation_interval_hours}h
                    </span>
                  ) : (
                    <span className="text-gray-700 text-xs">Disabled</span>
                  )}
                </td>
                <td className="px-5 py-4 text-gray-500 text-xs font-mono">
                  {new Date(s.updated_at).toLocaleString()}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-0.5">
                    <button
                      onClick={() => handleReveal(s.id)}
                      disabled={loading === s.id}
                      className="action-btn p-2 text-gray-500 hover:text-cyan-400 rounded-lg"
                      title={revealedId === s.id ? "Hide" : "Reveal"}
                    >
                      {revealedId === s.id ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                    <button
                      onClick={() => handleCopy(s.id)}
                      className="action-btn p-2 text-gray-500 hover:text-cyan-400 rounded-lg"
                      title="Copy"
                    >
                      {copiedId === s.id ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
                    </button>
                    <button
                      onClick={() => handleRotate(s.id)}
                      disabled={loading === s.id}
                      className="action-btn p-2 text-gray-500 hover:text-amber-400 rounded-lg"
                      title="Rotate"
                    >
                      <RotateCw size={15} className={loading === s.id ? "animate-spin" : ""} />
                    </button>
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="action-btn p-2 text-gray-500 hover:text-red-400 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
