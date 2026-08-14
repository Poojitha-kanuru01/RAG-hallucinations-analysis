import React, { useState } from 'react';
import { 
  Search, 
  Bell, 
  Cpu, 
  Sparkles, 
  Database, 
  CheckCircle2, 
  X,
  Sliders,
  User
} from 'lucide-react';

export default function Header({ 
  activeTab, 
  searchQuery, 
  setSearchQuery, 
  selectedModel, 
  setSelectedModel,
  addToast
}) {
  const [showNotifications, setShowNotifications] = useState(false);

  const titleMap = {
    dashboard: { title: 'Dashboard Overview', subtitle: 'System performance, faithfulness metrics & recent activity' },
    documents: { title: 'Document Library', subtitle: 'Manage, search, & inspect indexed enterprise knowledge bases' },
    upload: { title: 'Upload & Index Documents', subtitle: 'Ingest PDF, DOCX, TXT into dense vector space with custom chunking' },
    viewer: { title: 'Document Chunk Inspector', subtitle: 'Interactive semantic layout & vector chunk visualization' },
    qa: { title: 'RAG Q&A Assistant', subtitle: 'Grounded question answering with verified source citations' },
    hallucination: { title: 'Hallucination Analysis', subtitle: 'Sentence-level claim verification & faithfulness breakdown' },
    retrieval: { title: 'Retrieval Diagnostics', subtitle: 'Vector similarity search scores, reranking & latency breakdown' },
    evaluation: { title: 'Evaluation Suite', subtitle: 'RAGAS benchmark triad & automated faithfullness regression testing' },
    settings: { title: 'Settings & Model Config', subtitle: 'Vector DB settings, LLM providers & hallucination guardrail thresholds' },
  };

  const current = titleMap[activeTab] || { title: 'RAG Platform', subtitle: 'AI Hallucination Analysis System' };

  const notifications = [
    { id: 1, title: 'Document Indexed', desc: 'Q3_2025_Financial_Performance_Report.pdf processed (148 chunks).', time: '10m ago', type: 'success' },
    { id: 2, title: 'Hallucination Alert', desc: 'Question #304 detected 2 unsupported claims in SLA document.', time: '42m ago', type: 'warning' },
    { id: 3, title: 'Benchmark Complete', desc: 'Financial QA Test Suite v2 scored 94.8% faithfulness.', time: '2h ago', type: 'info' }
  ];

  return (
    <header className="sticky top-0 z-30 h-16 glass-panel border-b border-slate-800/80 px-6 flex items-center justify-between">
      {/* Title section */}
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            {current.title}
          </h1>
          <p className="text-xs text-slate-400 font-normal hidden sm:block">
            {current.subtitle}
          </p>
        </div>
      </div>

      {/* Center Search Bar */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input
            type="text"
            placeholder="Search documents, chunks, questions or vector IDs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-1.5 text-xs bg-slate-900/90 text-slate-200 placeholder-slate-500 rounded-xl border border-slate-800 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all font-sans"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Model Selector Pill */}
        <div className="hidden lg:flex items-center gap-2 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 text-xs text-slate-300">
          <Cpu size={14} className="text-cyan-400" />
          <select 
            value={selectedModel}
            onChange={(e) => {
              setSelectedModel(e.target.value);
              addToast && addToast(`Switched active LLM to ${e.target.value}`, 'info');
            }}
            className="bg-transparent text-slate-200 font-medium focus:outline-none cursor-pointer text-xs"
          >
            <option value="GPT-4o (Strict Grounded)" className="bg-slate-900 text-slate-200">GPT-4o (Strict Grounded)</option>
            <option value="Claude 3.5 Sonnet (Hybrid)" className="bg-slate-900 text-slate-200">Claude 3.5 Sonnet (Hybrid)</option>
            <option value="Llama 3 70B (Local Guarded)" className="bg-slate-900 text-slate-200">Llama 3 70B (Local Guarded)</option>
          </select>
        </div>

        {/* Vector DB Indicator */}
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
          <Database size={13} />
          <span>Pinecone v2</span>
        </div>

        {/* Notifications Dropdown Toggle */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-slate-100 hover:bg-slate-800 border border-slate-800 transition-colors relative"
            title="Notifications"
          >
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 glass-panel rounded-2xl border border-slate-800 shadow-2xl p-4 z-50 animate-fade-in">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-cyan-400" /> Notifications
                </span>
                <button onClick={() => setShowNotifications(false)} className="text-slate-500 hover:text-slate-300">
                  <X size={14} />
                </button>
              </div>
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div key={n.id} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-colors">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
                      <span>{n.title}</span>
                      <span className="text-[10px] font-mono text-slate-500">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">{n.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-semibold text-xs">
            AI
          </div>
        </div>
      </div>
    </header>
  );
}
