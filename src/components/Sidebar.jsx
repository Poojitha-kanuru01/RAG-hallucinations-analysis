import React from 'react';
import { 
  LayoutDashboard, 
  FolderSearch, 
  UploadCloud, 
  FileText, 
  MessageSquare, 
  AlertTriangle, 
  BarChart3, 
  CheckSquare, 
  Settings,
  ShieldCheck,
  Zap,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, collapsed, setCollapsed }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, category: 'Core' },
    { id: 'documents', label: 'Document Library', icon: FolderSearch, category: 'Core', badge: '142' },
    { id: 'upload', label: 'Upload Documents', icon: UploadCloud, category: 'Core' },
    { id: 'viewer', label: 'Document Viewer', icon: FileText, category: 'Core' },
    { id: 'qa', label: 'Q&A Assistant', icon: MessageSquare, category: 'Intelligence', highlight: true },
    { id: 'hallucination', label: 'Hallucination Analysis', icon: AlertTriangle, category: 'Intelligence', badge: 'Alerts' },
    { id: 'retrieval', label: 'Retrieval Analytics', icon: BarChart3, category: 'Intelligence' },
    { id: 'evaluation', label: 'Evaluation Suite', icon: CheckSquare, category: 'Benchmark' },
    { id: 'settings', label: 'Settings & Models', icon: Settings, category: 'Config' },
  ];

  return (
    <aside 
      className={`fixed top-0 left-0 z-40 h-screen transition-all duration-300 ease-in-out glass-panel border-r border-slate-800/80 flex flex-col ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 via-cyan-500 to-emerald-400 p-0.5 flex items-center justify-center shadow-glow-cyan/40 shrink-0">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-sm text-slate-100 tracking-tight leading-none flex items-center gap-1">
                VERI<span className="text-cyan-400">RAG</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400 tracking-wider">
                HALLUCINATION AI
              </span>
            </div>
          )}
        </div>
        <button 
          onClick={() => setCollapsed(!collapsed)} 
          className="p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800 transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {['Core', 'Intelligence', 'Benchmark', 'Config'].map((category) => {
          const categoryItems = navItems.filter(item => item.category === category);
          if (categoryItems.length === 0) return null;

          return (
            <div key={category} className="space-y-1">
              {!collapsed && (
                <div className="px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  {category}
                </div>
              )}
              {categoryItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500/20 to-teal-500/10 text-cyan-300 border border-cyan-500/40 shadow-glow-cyan/10 font-semibold'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80 border border-transparent'
                    }`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon 
                      size={18} 
                      className={`shrink-0 transition-colors ${
                        isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'
                      }`} 
                    />
                    {!collapsed && (
                      <span className="truncate flex-1 text-left">{item.label}</span>
                    )}
                    {!collapsed && item.badge && (
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        item.id === 'hallucination' 
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                    {collapsed && isActive && (
                      <span className="absolute right-1 w-1.5 h-6 bg-cyan-400 rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Footer System Status */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
        {!collapsed ? (
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-200">Pinecone Vector DB</span>
                <span className="text-[10px] text-slate-400 font-mono">18.4K Chunks • Active</span>
              </div>
            </div>
            <Zap size={14} className="text-emerald-400" />
          </div>
        ) : (
          <div className="flex justify-center p-2">
            <span className="relative flex h-3 w-3" title="Vector Engine Online">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
