import { useState } from "react";
import { Eye, EyeOff, RotateCw, Trash2, Copy, Check } from "lucide-react";
import type { Secret } from "../api";
import { api } from "../api";

interface Props {
  secrets: Secret[];
  onRefresh: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  general: "bg-gray-700 text-gray-300",
  database: "bg-blue-900/50 text-blue-400",
  api_key: "bg-purple-900/50 text-purple-400",
  certificate: "bg-green-900/50 text-green-400",
  token: "bg-amber-900/50 text-amber-400",
  password: "bg-red-900/50 text-red-400",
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
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
        <p className="text-gray-500 text-lg">No secrets stored yet</p>
        <p className="text-gray-600 text-sm mt-1">Create your first encrypted secret</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gray-800 text-sm text-gray-400">
            <th className="px-5 py-3 font-medium">Name</th>
            <th className="px-5 py-3 font-medium">Category</th>
            <th className="px-5 py-3 font-medium">Version</th>
            <th className="px-5 py-3 font-medium">Rotation</th>
            <th className="px-5 py-3 font-medium">Updated</th>
            <th className="px-5 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {secrets.map((s) => (
            <tr key={s.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
              <td className="px-5 py-4">
                <p className="text-white font-mono text-sm">{s.name}</p>
                {s.description && <p className="text-gray-500 text-xs mt-0.5">{s.description}</p>}
                {revealedId === s.id && (
                  <p className="text-green-400 font-mono text-xs mt-1 bg-green-900/20 px-2 py-1 rounded break-all">
                    {revealedValue}
                  </p>
                )}
              </td>
              <td className="px-5 py-4">
                <span className={`px-2 py-1 rounded text-xs ${CATEGORY_COLORS[s.category] ?? CATEGORY_COLORS.general}`}>
                  {s.category}
                </span>
              </td>
              <td className="px-5 py-4 text-gray-400 text-sm">v{s.version}</td>
              <td className="px-5 py-4">
                {s.rotation_enabled ? (
                  <span className="text-green-400 text-xs">Every {s.rotation_interval_hours}h</span>
                ) : (
                  <span className="text-gray-600 text-xs">Off</span>
                )}
              </td>
              <td className="px-5 py-4 text-gray-500 text-xs">
                {new Date(s.updated_at).toLocaleString()}
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={() => handleReveal(s.id)}
                    disabled={loading === s.id}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg"
                    title={revealedId === s.id ? "Hide" : "Reveal"}
                  >
                    {revealedId === s.id ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button
                    onClick={() => handleCopy(s.id)}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg"
                    title="Copy"
                  >
                    {copiedId === s.id ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                  </button>
                  <button
                    onClick={() => handleRotate(s.id)}
                    disabled={loading === s.id}
                    className="p-1.5 text-gray-400 hover:text-amber-400 hover:bg-gray-700 rounded-lg"
                    title="Rotate"
                  >
                    <RotateCw size={16} className={loading === s.id ? "animate-spin" : ""} />
                  </button>
                  <button
                    onClick={() => handleDelete(s.id)}
                    className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
