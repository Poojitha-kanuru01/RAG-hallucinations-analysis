import React from 'react';

export default function Badge({ children, variant = 'default', size = 'md' }) {
  const baseStyles = 'inline-flex items-center font-medium rounded-full transition-colors';
  
  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };

  const variants = {
    default: 'bg-slate-800 text-slate-300 border border-slate-700',
    grounded: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-glow-emerald/20',
    lowRisk: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    mediumRisk: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
    highRisk: 'bg-rose-500/10 text-rose-400 border border-rose-500/30 shadow-glow-rose/20',
    supported: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    unsupported: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
    contradicted: 'bg-rose-500/10 text-rose-400 border border-rose-500/30',
    indexed: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30',
    processing: 'bg-purple-500/10 text-purple-400 border border-purple-500/30 animate-pulse',
    error: 'bg-rose-500/10 text-rose-400 border border-rose-500/30',
    info: 'bg-sky-500/10 text-sky-400 border border-sky-500/30',
  };

  return (
    <span className={`${baseStyles} ${sizeStyles[size]} ${variants[variant] || variants.default}`}>
      {children}
    </span>
  );
}
