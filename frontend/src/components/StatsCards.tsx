import { Shield, Key, RotateCw, Activity } from "lucide-react";
import type { Stats } from "../api";
import { useEffect, useState } from "react";

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (value === 0) { setDisplay(0); return; }
    const duration = 600;
    const steps = 20;
    const increment = value / steps;
    let current = 0;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      current = Math.min(Math.round(increment * step), value);
      setDisplay(current);
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return <>{display}</>;
}

export function StatsCards({ stats }: { stats: Stats | null }) {
  const cards = [
    {
      label: "Total Secrets",
      value: stats?.total_secrets ?? 0,
      icon: Key,
      gradient: "from-cyan-500/20 to-blue-600/20",
      iconBg: "bg-cyan-500/15",
      iconColor: "text-cyan-400",
      glowColor: "rgba(6, 182, 212, 0.15)",
    },
    {
      label: "Rotation Active",
      value: stats?.rotation_enabled ?? 0,
      icon: RotateCw,
      gradient: "from-emerald-500/20 to-teal-600/20",
      iconBg: "bg-emerald-500/15",
      iconColor: "text-emerald-400",
      glowColor: "rgba(16, 185, 129, 0.15)",
    },
    {
      label: "Events (24h)",
      value: stats?.recent_events_24h ?? 0,
      icon: Activity,
      gradient: "from-amber-500/20 to-orange-600/20",
      iconBg: "bg-amber-500/15",
      iconColor: "text-amber-400",
      glowColor: "rgba(245, 158, 11, 0.15)",
    },
    {
      label: "Total Rotations",
      value: stats?.total_rotations ?? 0,
      icon: Shield,
      gradient: "from-violet-500/20 to-purple-600/20",
      iconBg: "bg-violet-500/15",
      iconColor: "text-violet-400",
      glowColor: "rgba(139, 92, 246, 0.15)",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c, i) => (
        <div
          key={c.label}
          className={`glass-card gradient-border rounded-2xl p-5 animate-slide-up delay-${i + 1} group`}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-medium uppercase tracking-widest text-gray-500">
              {c.label}
            </span>
            <div className={`${c.iconBg} ${c.iconColor} p-2.5 rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}>
              <c.icon size={18} strokeWidth={1.8} />
            </div>
          </div>
          <p className="text-4xl font-bold text-white tracking-tight">
            <AnimatedNumber value={c.value} />
          </p>
          <div className={`mt-3 h-1 rounded-full bg-gradient-to-r ${c.gradient} opacity-60`} />
        </div>
      ))}
    </div>
  );
}
