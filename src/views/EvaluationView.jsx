import React, { useState } from 'react';
import Badge from '../components/Badge';
import { 
  CheckSquare, 
  Play, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Sparkles, 
  Search, 
  Filter
} from 'lucide-react';
import { MOCK_EVALUATIONS } from '../data/mockData';

export default function EvaluationView({ setActiveTab, addToast }) {
  const [evaluations, setEvaluations] = useState(MOCK_EVALUATIONS);
  const [selectedSuite, setSelectedSuite] = useState('All');
  const [isRunningBenchmark, setIsRunningBenchmark] = useState(false);
  const [benchmarkProgress, setBenchmarkProgress] = useState(0);

  const filteredEvals = selectedSuite === 'All'
    ? evaluations
    : evaluations.filter(e => e.testSuite === selectedSuite);

  const runBenchmark = () => {
    setIsRunningBenchmark(true);
    setBenchmarkProgress(15);
    addToast && addToast('Started RAGAS Benchmark Execution...', 'info');

    setTimeout(() => setBenchmarkProgress(45), 1000);
    setTimeout(() => setBenchmarkProgress(80), 2000);
    setTimeout(() => {
      setBenchmarkProgress(100);
      setTimeout(() => {
        setIsRunningBenchmark(false);
        addToast && addToast('Benchmark completed: 94.8% Overall Faithfulness Pass Rate!', 'success');
      }, 500);
    }, 3000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-2">
            <CheckSquare size={14} /> RAGAS Benchmark Suite v2.4
          </div>
          <h2 className="text-xl font-bold text-slate-100">
            Faithfulness & Relevance Evaluation Suite
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Automated regression testing against ground truth golden datasets for continuous hallucination prevention.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            disabled={isRunningBenchmark}
            onClick={runBenchmark}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-bold text-xs shadow-glow-cyan/20 hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isRunningBenchmark ? <RefreshCw className="animate-spin" size={15} /> : <Play size={15} />}
            {isRunningBenchmark ? `Running Benchmark (${benchmarkProgress}%)...` : 'Run Evaluation Suite'}
          </button>
        </div>
      </div>

      {/* Benchmark Progress Bar */}
      {isRunningBenchmark && (
        <div className="glass-panel p-4 rounded-2xl border border-cyan-500/40 bg-slate-900/90 shadow-glow-cyan/10 space-y-2 animate-fade-in">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-cyan-300 font-bold">Evaluating Context Faithfulness & Grounding...</span>
            <span className="text-cyan-400 font-bold">{benchmarkProgress}%</span>
          </div>
          <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-teal-500 to-cyan-400 transition-all duration-300 rounded-full" style={{ width: `${benchmarkProgress}%` }} />
          </div>
        </div>
      )}

      {/* Summary Scorecards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-xl border border-slate-800 text-center">
          <span className="text-[11px] text-slate-400 font-semibold uppercase">Total Benchmark Items</span>
          <div className="text-2xl font-bold text-slate-100 font-mono mt-1">{evaluations.length}</div>
        </div>
        <div className="glass-card p-4 rounded-xl border border-slate-800 text-center border-l-4 border-l-emerald-500">
          <span className="text-[11px] text-slate-400 font-semibold uppercase">Avg Faithfulness</span>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-1">94.8%</div>
        </div>
        <div className="glass-card p-4 rounded-xl border border-slate-800 text-center border-l-4 border-l-cyan-500">
          <span className="text-[11px] text-slate-400 font-semibold uppercase">Answer Relevance</span>
          <div className="text-2xl font-bold text-cyan-400 font-mono mt-1">92.1%</div>
        </div>
        <div className="glass-card p-4 rounded-xl border border-slate-800 text-center border-l-4 border-l-purple-500">
          <span className="text-[11px] text-slate-400 font-semibold uppercase">Citation Accuracy</span>
          <div className="text-2xl font-bold text-purple-400 font-mono mt-1">96.0%</div>
        </div>
      </div>

      {/* Evaluation Results Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <CheckSquare size={16} className="text-cyan-400" /> Test Suite Execution Results
          </h3>
          <div className="flex items-center gap-2">
            <select
              value={selectedSuite}
              onChange={(e) => setSelectedSuite(e.target.value)}
              className="bg-slate-900 text-slate-200 text-xs px-3 py-1.5 rounded-xl border border-slate-800 focus:outline-none cursor-pointer font-mono"
            >
              <option value="All">All Test Suites</option>
              <option value="Financial QA Benchmark v2">Financial QA Benchmark v2</option>
              <option value="Security Compliance Suite">Security Compliance Suite</option>
              <option value="HNSW Tech Spec Suite">HNSW Tech Spec Suite</option>
              <option value="Legal & SLA SLA Suite">Legal & SLA SLA Suite</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Test Question</th>
                <th className="p-4">Expected Ground Truth</th>
                <th className="p-4">Generated Answer</th>
                <th className="p-4">Faithfulness</th>
                <th className="p-4">Relevance</th>
                <th className="p-4">Hallucination Risk</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filteredEvals.map((item) => (
                <tr key={item.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="p-4 font-semibold text-slate-200 max-w-xs">{item.question}</td>
                  <td className="p-4 font-mono text-slate-400 max-w-xs truncate">{item.expectedAnswer}</td>
                  <td className="p-4 text-slate-300 max-w-xs truncate">{item.generatedAnswer}</td>
                  <td className="p-4 font-mono font-bold text-emerald-400">{item.faithfulness}%</td>
                  <td className="p-4 font-mono text-cyan-400">{item.relevance}%</td>
                  <td className="p-4 font-mono text-rose-400">{item.hallucinationScore}%</td>
                  <td className="p-4">
                    <Badge variant={item.status === 'Passed' ? 'grounded' : item.status === 'Flagged' ? 'mediumRisk' : 'highRisk'}>
                      {item.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
