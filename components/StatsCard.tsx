import React from "react";

interface StatsCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

const StatsCard: React.FC<StatsCardProps> = ({ label, value, icon, trend }) => {
  return (
    <div className="bg-white border border-[var(--border-light)] rounded-[32px] p-8 shadow-sm hover:shadow-2xl hover:scale-[1.02] transition-all duration-500 group">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-[11px] font-black text-[var(--text-secondary)] uppercase tracking-[3px] opacity-40 group-hover:opacity-100 group-hover:text-[var(--orange-accent)] transition-all">{label}</p>
          <p className="text-4xl font-black text-[var(--foreground)] tracking-tight">{value}</p>
          {trend && (
            <div className={`flex items-center gap-2 mt-4 text-[11px] font-black uppercase tracking-wider ${trend.isPositive ? "text-[var(--orange-accent)]" : "text-black/30"}`}>
              {trend.isPositive ? "↑" : "↓"} {trend.value} this cycle
            </div>
          )}
        </div>
        {icon && (
          <div className="size-14 rounded-2xl bg-[var(--background)] flex items-center justify-center text-[var(--foreground)] border border-[var(--border-light)] shadow-inner transition-transform group-hover:rotate-12">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;
