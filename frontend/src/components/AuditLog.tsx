import type { AuditEntry } from "../api";

const ACTION_COLORS: Record<string, string> = {
  CREATE: "bg-green-900/50 text-green-400",
  UPDATE: "bg-blue-900/50 text-blue-400",
  DELETE: "bg-red-900/50 text-red-400",
  ROTATE: "bg-amber-900/50 text-amber-400",
  REVEAL: "bg-purple-900/50 text-purple-400",
};

export function AuditLog({ entries }: { entries: AuditEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center">
        <p className="text-gray-500">No audit events yet</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-gray-800 text-sm text-gray-400">
            <th className="px-5 py-3 font-medium">Timestamp</th>
            <th className="px-5 py-3 font-medium">Action</th>
            <th className="px-5 py-3 font-medium">Secret</th>
            <th className="px-5 py-3 font-medium">Details</th>
            <th className="px-5 py-3 font-medium">IP</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
              <td className="px-5 py-3 text-gray-400 text-xs font-mono">
                {new Date(e.created_at).toLocaleString()}
              </td>
              <td className="px-5 py-3">
                <span className={`px-2 py-1 rounded text-xs font-medium ${ACTION_COLORS[e.action] ?? "bg-gray-700 text-gray-300"}`}>
                  {e.action}
                </span>
              </td>
              <td className="px-5 py-3 text-white text-sm font-mono">{e.secret_name}</td>
              <td className="px-5 py-3 text-gray-500 text-sm">{e.details}</td>
              <td className="px-5 py-3 text-gray-600 text-xs font-mono">{e.ip_address}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
