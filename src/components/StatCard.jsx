import React from 'react';
import { TrendingUp, TrendingDown, HelpCircle } from 'lucide-react';

export default function StatCard({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  trend = 'up',
  tooltip,
  accentColor = 'cyan',
  sparkline
}) {
  const accentClasses = {
    cyan: 'border-l-4 border-l-cyan-500 hover:shadow-glow-cyan/20',
    emerald: 'border-l-4 border-l-emerald-500 hover:shadow-glow-emerald/20',
    amber: 'border-l-4 border-l-amber-500 hover:shadow-glow-amber/20',
    rose: 'border-l-4 border-l-rose-500 hover:shadow-glow-rose/20',
    purple: 'border-l-4 border-l-purple-500',
  };

  const isPositive = trend === 'up';

  return (
    <div className={`glass-card p-5 rounded-xl border border-slate-800/80 transition-all duration-300 ${accentClasses[accentColor] || ''}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          {title}
          {tooltip && (
            <span className="text-slate-500 hover:text-slate-300 cursor-pointer" title={tooltip}>
              <HelpCircle size={13} />
            </span>
          )}
        </span>
        {Icon && (
          <div className="p-2.5 rounded-lg bg-slate-900/90 text-slate-300 border border-slate-800">
            <Icon size={18} className={`text-${accentColor}-400`} />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <div className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-100 font-mono">
          {value}
        </div>
      </div>

      {change && (
        <div className="mt-2.5 flex items-center text-xs font-medium gap-1">
          {isPositive ? (
            <span className="text-emerald-400 flex items-center gap-0.5">
              <TrendingUp size={14} /> {change}
            </span>
          ) : (
            <span className="text-amber-400 flex items-center gap-0.5">
              <TrendingDown size={14} /> {change}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
