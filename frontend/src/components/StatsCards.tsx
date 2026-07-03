import { Shield, Key, RotateCw, Activity } from "lucide-react";
import type { Stats } from "../api";

export function StatsCards({ stats }: { stats: Stats | null }) {
  const cards = [
    { label: "Total Secrets", value: stats?.total_secrets ?? 0, icon: Key, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Rotation Enabled", value: stats?.rotation_enabled ?? 0, icon: RotateCw, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "Events (24h)", value: stats?.recent_events_24h ?? 0, icon: Activity, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Total Rotations", value: stats?.total_rotations ?? 0, icon: Shield, color: "text-purple-500", bg: "bg-purple-500/10" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-400">{c.label}</span>
            <div className={`${c.bg} ${c.color} p-2 rounded-lg`}>
              <c.icon size={18} />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{c.value}</p>
        </div>
      ))}
    </div>
  );
}
