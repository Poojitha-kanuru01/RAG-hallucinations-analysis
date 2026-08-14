import React, { useState } from 'react';
import Badge from '../components/Badge';
import { 
  BarChart3, 
  Layers, 
  Clock, 
  SlidersHorizontal, 
  CheckCircle2, 
  XCircle, 
  ArrowUpRight,
  Zap,
  Filter
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { MOCK_RETRIEVAL_ANALYTICS } from '../data/mockData';

export default function RetrievalAnalyticsView({ setActiveTab, addToast }) {
  const data = MOCK_RETRIEVAL_ANALYTICS;
  const [filterRelevantOnly, setFilterRelevantOnly] = useState(false);

  const displayedChunks = filterRelevantOnly
    ? data.topKChunks.filter(c => c.isRelevant)
    : data.topKChunks;

  const latencyChartData = [
    { name: 'HNSW Graph Search', ms: data.latencyBreakdown.hnswSearchMs, color: '#06b6d4' },
    { name: 'BM25 Sparse Search', ms: data.latencyBreakdown.sparseKeywordMs, color: '#10b981' },
    { name: 'Reciprocal Rank Fusion', ms: data.latencyBreakdown.hybridRrfMs, color: '#a855f7' },
    { name: 'Cohere Cross-Encoder Rerank', ms: data.latencyBreakdown.cohereRerankMs, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono mb-2">
            <Zap size={14} /> Total Retrieval Latency: {data.latencyBreakdown.totalRetrievalMs} ms
          </div>
          <h2 className="text-xl font-bold text-slate-100">
            Vector Similarity & Reranking Diagnostics
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Query: <strong className="text-slate-200 font-normal">"{data.selectedQuery}"</strong>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setFilterRelevantOnly(!filterRelevantOnly)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
              filterRelevantOnly
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-glow-emerald/10'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Filter size={14} /> {filterRelevantOnly ? 'Showing Relevant Chunks Only' : 'Show All Top-K Chunks'}
          </button>
        </div>
      </div>

      {/* Latency & Reranker Impact Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Latency Breakdown Bar Chart (7 Cols) */}
        <div className="lg:col-span-7 glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Clock size={16} className="text-cyan-400" />
            Query Execution Latency Breakdown
          </h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={latencyChartData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 0 }}>
                <XAxis type="number" stroke="#64748b" fontSize={11} unit=" ms" />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} width={130} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="ms" radius={[0, 8, 8, 0]}>
                  {latencyChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Reranker Metric Gains (5 Cols) */}
        <div className="lg:col-span-5 glass-panel p-5 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <BarChart3 size={16} className="text-teal-400" />
            Cross-Encoder Reranker Performance Delta
          </h3>

          <div className="grid grid-cols-2 gap-3 font-mono">
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase">Precision@1 (Before)</span>
              <div className="text-xl font-bold text-slate-400 mt-1">{data.rerankerImpact.precisionAt1Before}%</div>
            </div>
            <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-center">
              <span className="text-[10px] text-cyan-400 uppercase font-semibold">Precision@1 (After)</span>
              <div className="text-xl font-bold text-cyan-300 mt-1">{data.rerankerImpact.precisionAt1After}%</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase">NDCG@5 (Before)</span>
              <div className="text-xl font-bold text-slate-400 mt-1">{data.rerankerImpact.ndcgAt5Before}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center">
              <span className="text-[10px] text-emerald-400 uppercase font-semibold">NDCG@5 (After)</span>
              <div className="text-xl font-bold text-emerald-300 mt-1">{data.rerankerImpact.ndcgAt5After}</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 leading-snug">
            Cohere Rerank v3 reordered rank #4 to rank #1, boosting top-context relevance by <strong className="text-cyan-300">+22.3%</strong>.
          </div>
        </div>
      </div>

      {/* Top-K Chunks Ranking Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Layers size={16} className="text-cyan-400" />
            Top-K Retrieved Chunks Ranking Breakdown
          </h3>
          <span className="text-xs font-mono text-slate-400">
            {displayedChunks.length} Chunks Displayed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Rank</th>
                <th className="p-4">Chunk ID</th>
                <th className="p-4">Document</th>
                <th className="p-4">Dense Cosine</th>
                <th className="p-4">Sparse BM25</th>
                <th className="p-4">Cross-Encoder Rerank</th>
                <th className="p-4">Relevance</th>
                <th className="p-4">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {displayedChunks.map((chunk) => (
                <tr key={chunk.chunkId} className="hover:bg-slate-900/40 transition-colors">
                  <td className="p-4 font-mono font-bold text-cyan-400">#{chunk.rank}</td>
                  <td className="p-4 font-mono text-slate-200">{chunk.chunkId}</td>
                  <td className="p-4 text-slate-300 max-w-xs truncate">{chunk.docName}</td>
                  <td className="p-4 font-mono text-slate-300">{chunk.denseSimilarity}</td>
                  <td className="p-4 font-mono text-slate-300">{chunk.sparseScore}</td>
                  <td className="p-4 font-mono font-bold text-emerald-400">{chunk.rerankScore}</td>
                  <td className="p-4">
                    <Badge variant={chunk.isRelevant ? 'grounded' : 'highRisk'}>
                      {chunk.isRelevant ? 'Relevant' : 'Noise'}
                    </Badge>
                  </td>
                  <td className="p-4 font-mono text-slate-400">{chunk.latencyMs} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
