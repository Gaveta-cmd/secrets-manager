import { FileText } from "lucide-react";
import type { AuditEntry } from "../api";

const ACTION_STYLES: Record<string, { bg: string; text: string; glow: string }> = {
  CREATE: { bg: "bg-emerald-500/10", text: "text-emerald-400", glow: "shadow-emerald-500/20" },
  UPDATE: { bg: "bg-blue-500/10", text: "text-blue-400", glow: "shadow-blue-500/20" },
  DELETE: { bg: "bg-red-500/10", text: "text-red-400", glow: "shadow-red-500/20" },
  ROTATE: { bg: "bg-amber-500/10", text: "text-amber-400", glow: "shadow-amber-500/20" },
  REVEAL: { bg: "bg-violet-500/10", text: "text-violet-400", glow: "shadow-violet-500/20" },
};

export function AuditLog({ entries }: { entries: AuditEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="glass-card rounded-2xl p-16 text-center animate-fade-in">
        <div className="inline-flex p-4 rounded-2xl bg-cyan-500/5 mb-4">
          <FileText size={32} className="text-cyan-500/40" strokeWidth={1.5} />
        </div>
        <p className="text-gray-400 text-lg font-medium">No audit events yet</p>
        <p className="text-gray-600 text-sm mt-1">All actions will be recorded here</p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-slide-up">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-white/5">
            <th className="px-5 py-4 text-[11px] font-semibold uppercase tracking-widest text-gray-500">Timestamp</th>
            <th className="px-5 py-4 text-[11px] font-semibold uppercase tracking-widest text-gray-500">Action</th>
            <th className="px-5 py-4 text-[11px] font-semibold uppercase tracking-widest text-gray-500">Secret</th>
            <th className="px-5 py-4 text-[11px] font-semibold uppercase tracking-widest text-gray-500">Details</th>
            <th className="px-5 py-4 text-[11px] font-semibold uppercase tracking-widest text-gray-500">IP</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e, i) => {
            const style = ACTION_STYLES[e.action] ?? { bg: "bg-gray-500/10", text: "text-gray-400", glow: "" };
            return (
              <tr
                key={e.id}
                className="table-row-hover border-b border-white/[0.03]"
                style={{ animationDelay: `${i * 0.03}s` }}
              >
                <td className="px-5 py-3.5 text-gray-500 text-xs font-mono">
                  {new Date(e.created_at).toLocaleString()}
                </td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold ${style.bg} ${style.text} shadow-sm ${style.glow}`}>
                    {e.action}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-white text-sm font-mono">{e.secret_name}</td>
                <td className="px-5 py-3.5 text-gray-500 text-sm">{e.details}</td>
                <td className="px-5 py-3.5 text-gray-600 text-xs font-mono">{e.ip_address}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
