import React, { useState, useEffect } from 'react';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';
import { 
  FileText, 
  MessageSquare, 
  ShieldCheck, 
  AlertTriangle, 
  Target, 
  Clock, 
  ArrowUpRight,
  TrendingUp,
  Activity,
  Layers,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie 
} from 'recharts';
import api from '../services/api';
import { 
  MOCK_STATS, 
  MOCK_DOCUMENTS, 
  MOCK_RECENT_QUESTIONS, 
  MOCK_CHART_TIMELINE, 
  MOCK_RETRIEVAL_DISTRIBUTION 
} from '../data/mockData';

export default function DashboardView({ setActiveTab, addToast }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(MOCK_STATS);
  const [documents, setDocuments] = useState(MOCK_DOCUMENTS);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch analytics data
        const analyticsResponse = await api.getAnalytics();
        
        // Fetch documents
        const docsResponse = await api.getDocuments();
        
        // Update stats with real data
        setStats({
          totalDocuments: analyticsResponse.total_documents || 0,
          totalDocumentsChange: '+0% this month',
          questionsAsked: analyticsResponse.questions_asked || 0,
          questionsAskedChange: '+0% vs last week',
          avgFaithfulness: analyticsResponse.avg_faithfulness || 0,
          avgFaithfulnessChange: '+0% improvement',
          hallucinationRate: analyticsResponse.hallucination_rate || 0,
          hallucinationRateChange: '+0% reduction',
          retrievalAccuracy: analyticsResponse.retrieval_accuracy || 0,
          retrievalAccuracyChange: '+0% gain',
          totalChunks: analyticsResponse.total_chunks || 0,
          avgLatencyMs: 342,
        });
        
        // Update documents
        if (docsResponse.documents) {
          setDocuments(docsResponse.documents.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError(err.detail || err.message || 'Failed to load data');
        // Keep using mock data as fallback
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const pieData = [
    { name: 'Indexed', value: documents.filter(d => d.status === 'processed').length, color: '#10b981' },
    { name: 'Processing', value: 0, color: '#a855f7' },
    { name: 'Error', value: 0, color: '#ef4444' }
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Header Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono mb-2">
              <Sparkles size={13} /> Enterprise Guardrails Engine v2.4 Active
            </div>
            <h2 className="text-2xl font-bold text-slate-100 tracking-tight">
              RAG Grounding & Hallucination Diagnostics
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Real-time vector retrieval verification, sentence-level NLI claim breakdown, and RAGAS metric monitoring across 142 enterprise knowledge bases.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button 
              onClick={() => setActiveTab('upload')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-semibold text-xs shadow-glow-cyan/30 hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <FileText size={15} /> Upload Documents
            </button>
            <button 
              onClick={() => setActiveTab('qa')}
              className="px-4 py-2.5 rounded-xl bg-slate-900 text-slate-200 hover:bg-slate-800 border border-slate-700 font-medium text-xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <MessageSquare size={15} /> Ask Assistant
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Row (5 Stat Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Documents"
          value={MOCK_STATS.totalDocuments}
          change={MOCK_STATS.totalDocumentsChange}
          icon={FileText}
          trend="up"
          accentColor="cyan"
          tooltip="Total indexed enterprise documents across all vector indices"
        />
        <StatCard
          title="Questions Asked"
          value={MOCK_STATS.questionsAsked.toLocaleString()}
          change={MOCK_STATS.questionsAskedChange}
          icon={MessageSquare}
          trend="up"
          accentColor="purple"
          tooltip="Total user prompts evaluated for context grounding"
        />
        <StatCard
          title="Avg Faithfulness"
          value={`${MOCK_STATS.avgFaithfulness}%`}
          change={MOCK_STATS.avgFaithfulnessChange}
          icon={ShieldCheck}
          trend="up"
          accentColor="emerald"
          tooltip="Percentage of claims directly supported by retrieved vector context"
        />
        <StatCard
          title="Hallucination Rate"
          value={`${MOCK_STATS.hallucinationRate}%`}
          change={MOCK_STATS.hallucinationRateChange}
          icon={AlertTriangle}
          trend="up"
          accentColor="rose"
          tooltip="Frequency of ungrounded or contradicted claims in generated answers"
        />
        <StatCard
          title="Retrieval Accuracy"
          value={`${MOCK_STATS.retrievalAccuracy}%`}
          change={MOCK_STATS.retrievalAccuracyChange}
          icon={Target}
          trend="up"
          accentColor="amber"
          tooltip="Precision@K score of vector search results"
        />
      </div>

      {/* Performance Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart: Faithfulness & Hallucination Timeline */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Activity size={16} className="text-cyan-400" />
                Faithfulness vs Hallucination Rate Trend
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">10-day rolling performance telemetry</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Faithfulness (%)
              </span>
              <span className="flex items-center gap-1.5 text-rose-400">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Hallucination (%)
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_CHART_TIMELINE} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="faithfulnessGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="hallucinationGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="faithfulness" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#faithfulnessGrad)" />
                <Area type="monotone" dataKey="hallucination" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#hallucinationGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Secondary Chart: Document Status Distribution */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 mb-1">
              <Layers size={16} className="text-teal-400" />
              Document Processing Health
            </h3>
            <p className="text-xs text-slate-400">Status of 142 knowledge files</p>
          </div>
          <div className="h-48 w-full flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-2 border-t border-slate-800">
            <div className="p-2 rounded-xl bg-slate-900/80">
              <div className="text-emerald-400 font-bold text-sm">136</div>
              <div className="text-[10px] text-slate-400">Indexed</div>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/80">
              <div className="text-purple-400 font-bold text-sm">4</div>
              <div className="text-[10px] text-slate-400">Processing</div>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/80">
              <div className="text-rose-400 font-bold text-sm">2</div>
              <div className="text-[10px] text-slate-400">Errors</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tables Row: Recent Questions & Recent Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Questions List (2 Columns) */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <MessageSquare size={16} className="text-cyan-400" />
                Recent User Questions & Grounding Status
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Evaluated prompts with faithfulness scores</p>
            </div>
            <button 
              onClick={() => setActiveTab('hallucination')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 cursor-pointer"
            >
              Inspect Hallucinations <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="space-y-3">
            {MOCK_RECENT_QUESTIONS.map((item) => (
              <div 
                key={item.id}
                onClick={() => setActiveTab('hallucination')}
                className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors">
                      "{item.question}"
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1 font-mono">
                        <FileText size={12} className="text-slate-500" /> {item.document}
                      </span>
                      <span>•</span>
                      <span className="font-mono text-slate-500">{item.timestamp}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <Badge variant={item.hallucinationRisk === 'High' ? 'highRisk' : 'grounded'}>
                      {item.verdict}
                    </Badge>
                    <span className="text-[10px] font-mono text-slate-400">
                      Faithfulness: <strong className="text-slate-200">{item.faithfulnessScore}%</strong>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Documents Widget (1 Column) */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <FileText size={16} className="text-teal-400" />
              Recently Uploaded
            </h3>
            <button 
              onClick={() => setActiveTab('documents')}
              className="text-xs text-teal-400 hover:text-teal-300 font-medium flex items-center gap-1 cursor-pointer"
            >
              View All <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="space-y-3">
            {MOCK_DOCUMENTS.slice(0, 4).map((doc) => (
              <div 
                key={doc.id}
                onClick={() => setActiveTab('viewer')}
                className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-teal-500/40 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 truncate">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 text-xs font-mono shrink-0">
                      {doc.type}
                    </div>
                    <div className="truncate">
                      <h4 className="text-xs font-semibold text-slate-200 truncate">{doc.name}</h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{doc.chunks} chunks • {doc.size}</p>
                    </div>
                  </div>
                  <Badge variant={doc.status === 'Indexed' ? 'indexed' : doc.status === 'Processing' ? 'processing' : 'error'}>
                    {doc.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
