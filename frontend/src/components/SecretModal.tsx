import { useState } from "react";
import { X, Shield } from "lucide-react";

interface Props {
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    value: string;
    category: string;
    description: string;
    rotation_enabled: boolean;
    rotation_interval_hours: number;
  }) => void;
}

const CATEGORIES = ["general", "database", "api_key", "certificate", "token", "password"];

export function SecretModal({ onClose, onSubmit }: Props) {
  const [form, setForm] = useState({
    name: "",
    value: "",
    category: "general",
    description: "",
    rotation_enabled: false,
    rotation_interval_hours: 24,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 modal-overlay">
      <div className="glass-card rounded-2xl w-full max-w-lg border border-white/10 modal-content glow-cyber">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/10">
              <Shield size={18} className="text-cyan-400" strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">New Secret</h2>
              <p className="text-xs text-gray-500">AES-256-GCM Encrypted</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="action-btn p-2 text-gray-500 hover:text-white rounded-lg"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-medium uppercase tracking-widest text-gray-500 mb-2">
              Name
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-mono focus:outline-none transition-all duration-300 placeholder:text-gray-600"
              placeholder="e.g. DATABASE_URL"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-widest text-gray-500 mb-2">
              Value
            </label>
            <textarea
              required
              value={form.value}
              onChange={(e) => setForm({ ...form, value: e.target.value })}
              className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-mono focus:outline-none transition-all duration-300 placeholder:text-gray-600 resize-none"
              rows={3}
              placeholder="Secret value (will be encrypted with AES-256)"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-widest text-gray-500 mb-2">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none transition-all duration-300"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-gray-900">{c.replace("_", " ")}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-widest text-gray-500 mb-2">
                Rotation (hours)
              </label>
              <input
                type="number"
                min={1}
                value={form.rotation_interval_hours}
                onChange={(e) => setForm({ ...form, rotation_interval_hours: Number(e.target.value) })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-white text-sm font-mono focus:outline-none transition-all duration-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-widest text-gray-500 mb-2">
              Description
            </label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none transition-all duration-300 placeholder:text-gray-600"
              placeholder="Optional description"
            />
          </div>

          <label className="flex items-center gap-3 text-sm text-gray-400 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={form.rotation_enabled}
                onChange={(e) => setForm({ ...form, rotation_enabled: e.target.checked })}
                className="peer sr-only"
              />
              <div className="w-10 h-5 rounded-full bg-white/5 border border-white/10 peer-checked:bg-cyan-500/20 peer-checked:border-cyan-500/40 transition-all duration-300" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-gray-500 peer-checked:bg-cyan-400 peer-checked:translate-x-5 transition-all duration-300 shadow-lg" />
            </div>
            Enable automatic rotation
          </label>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-white/10 text-gray-400 rounded-xl hover:bg-white/5 hover:text-white transition-all duration-300 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-cyber flex-1 px-4 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-medium text-sm"
            >
              Encrypt & Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
