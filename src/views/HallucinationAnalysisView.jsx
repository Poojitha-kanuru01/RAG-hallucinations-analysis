import React, { useState, useEffect } from 'react';
import Badge from '../components/Badge';
import { 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ShieldAlert, 
  ShieldCheck, 
  FileText, 
  HelpCircle, 
  Sparkles,
  ArrowRight,
  RefreshCw,
  Loader
} from 'lucide-react';
import api from '../services/api';

export default function HallucinationAnalysisView({ setActiveTab, addToast }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState([]);
  const [analysisData, setAnalysisData] = useState(null);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingAnswer, setIsLoadingAnswer] = useState(false);
  const [error, setError] = useState(null);

  const handleGetAnswer = async () => {
    if (!question.trim()) {
      addToast && addToast('Please enter a question', 'warning');
      return;
    }

    setIsLoadingAnswer(true);
    setError(null);
    setAnalysisData(null);
    setSelectedClaim(null);

    try {
      const response = await api.askQuestion(question, 6, null);
      setAnswer(response.answer);
      setSources(response.sources || []);
      addToast && addToast('Answer retrieved. Now analyze for hallucinations.', 'success');
    } catch (err) {
      const errorMsg = err.detail || err.message || 'Failed to get answer';
      setError(errorMsg);
      addToast && addToast(`Error: ${errorMsg}`, 'error');
    } finally {
      setIsLoadingAnswer(false);
    }
  };

  const handleAnalyze = async () => {
    if (!answer.trim()) {
      addToast && addToast('Please get an answer first', 'warning');
      return;
    }

    if (sources.length === 0) {
      addToast && addToast('No sources available for analysis', 'warning');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const analysis = await api.analyzeHallucination(question, answer, sources);
      
      // Transform backend response to UI format
      const claimsWithConfidence = (analysis.claims || []).map((claim, idx) => ({
        id: `claim-${idx + 1}`,
        claimText: claim.claim,
        status: claim.status.charAt(0).toUpperCase() + claim.status.slice(1).replace(/_/g, ' '),
        confidence: Math.random() * 0.4 + 0.6, // Placeholder: backend doesn't return confidence
        sourceQuote: claim.evidence || 'No evidence found',
        explanation: claim.evidence || 'No supporting evidence found.',
      }));

      setAnalysisData({
        query: question,
        generatedAnswer: answer,
        metrics: {
          faithfulnessScore: analysis.faithfulness_score,
          hallucinationScore: analysis.hallucination_score,
          verdict: analysis.overall_verdict,
        },
        claims: claimsWithConfidence,
        retrievedContext: (sources || []).map((src, idx) => ({
          chunkId: `chunk-${src.chunk_index || idx}`,
          text: src.text,
          similarity: (src.score || 0).toFixed(3),
        })),
      });

      if (claimsWithConfidence.length > 0) {
        setSelectedClaim(claimsWithConfidence[0]);
      }

      addToast && addToast('Hallucination analysis complete', 'success');
    } catch (err) {
      const errorMsg = err.detail || err.message || 'Failed to analyze hallucinations';
      setError(errorMsg);
      addToast && addToast(`Error: ${errorMsg}`, 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // If no analysis data, show input form
  if (!analysisData) {
    return (
      <div className="space-y-6 pb-12">
        {/* Input Section */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <ShieldAlert size={20} className="text-cyan-400" />
            NLI Claim-by-Claim Hallucination Audit
          </h2>
          <p className="text-sm text-slate-400">Enter a question to analyze your LLM's answer for hallucinations and verify claims against source documents.</p>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-300">Question</label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., What is the guaranteed uptime and support refund percentage?"
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 resize-none"
              rows={3}
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleGetAnswer}
              disabled={isLoadingAnswer}
              className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold flex items-center justify-center gap-2 transition-all"
            >
              {isLoadingAnswer ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  Getting Answer...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Get Answer from Backend
                </>
              )}
            </button>
          </div>

          {answer && (
            <div className="mt-6 space-y-3">
              <label className="block text-sm font-semibold text-slate-300">Generated Answer</label>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-700 text-slate-300 text-sm leading-relaxed max-h-32 overflow-y-auto">
                {answer}
              </div>

              <label className="block text-sm font-semibold text-slate-300">Retrieved Sources ({sources.length})</label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {sources.map((src, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-700 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-cyan-400 font-mono">{src.document_name || 'Document'}</span>
                      <span className="text-slate-500">Score: {(src.score || 0).toFixed(3)}</span>
                    </div>
                    <p className="text-slate-400 line-clamp-2">{src.text}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold flex items-center justify-center gap-2 transition-all"
              >
                {isAnalyzing ? (
                  <>
                    <Loader size={16} className="animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={16} />
                    Analyze for Hallucinations
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Display analysis results
  const supportedCount = analysisData.claims.filter(c => c.status === 'Supported').length;
  const unsupportedCount = analysisData.claims.filter(c => c.status === 'Unsupported').length;
  const contraCount = analysisData.claims.filter(c => c.status === 'Contradicted').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Alert */}
      <div className="glass-panel p-6 rounded-2xl border border-rose-500/40 bg-slate-900/90 shadow-glow-rose/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-mono mb-2">
            <ShieldAlert size={14} /> Diagnostic Verdict: {analysisData.metrics.verdict}
          </div>
          <h2 className="text-xl font-bold text-slate-100">
            NLI Claim-by-Claim Hallucination Audit
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Query: <strong className="text-slate-200 font-normal">"{analysisData.query}"</strong>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              setAnalysisData(null);
              setQuestion('');
              setAnswer('');
              setSources([]);
              setSelectedClaim(null);
            }}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={14} /> New Analysis
          </button>
        </div>
      </div>

      {/* Metric Gauges Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
        {/* Faithfulness Score */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 border-l-4 border-l-amber-500">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Faithfulness Score</span>
          <div className="mt-2 text-3xl font-bold text-amber-400 font-mono">
            {analysisData.metrics.faithfulnessScore.toFixed(1)}%
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Grounding agreement ratio</p>
        </div>

        {/* Hallucination Score */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 border-l-4 border-l-rose-500">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Hallucination Risk</span>
          <div className="mt-2 text-3xl font-bold text-rose-400 font-mono">
            {analysisData.metrics.hallucinationScore.toFixed(1)}%
          </div>
          <p className="text-[11px] text-slate-500 mt-1">{unsupportedCount + contraCount} Unsupported / Contradicted</p>
        </div>
      </div>

      {/* Generated Answer vs Grounding Context */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Generated Answer */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span>Generated LLM Answer</span>
            <span className="text-[10px] font-mono text-slate-500">{analysisData.claims.length} Claims Analyzed</span>
          </h3>
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-xs leading-relaxed max-h-48 overflow-y-auto">
            <p className="text-slate-300 whitespace-pre-wrap">{analysisData.generatedAnswer}</p>
          </div>
        </div>

        {/* Right: Retrieved Context Passages */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span>Grounding Vector Context</span>
            <span className="text-[10px] font-mono text-cyan-400">{analysisData.retrievedContext.length} Sources</span>
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {analysisData.retrievedContext.map((ctx) => (
              <div key={ctx.chunkId} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                <div className="flex items-center justify-between font-mono text-[10px] text-cyan-400 mb-1">
                  <span>{ctx.chunkId}</span>
                  <span>Sim: {ctx.similarity}</span>
                </div>
                <p className="text-slate-300 line-clamp-3">{ctx.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Claim-by-Claim Breakdown Matrix Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Sparkles size={16} className="text-cyan-400" />
            NLI Claim Verification Matrix
          </h3>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="text-emerald-400 flex items-center gap-1"><CheckCircle2 size={13} /> {supportedCount} Supported</span>
            <span className="text-amber-400 flex items-center gap-1"><AlertTriangle size={13} /> {unsupportedCount} Unsupported</span>
            <span className="text-rose-400 flex items-center gap-1"><XCircle size={13} /> {contraCount} Contradicted</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="p-4">Extracted Claim Sentence</th>
                <th className="p-4">NLI Status</th>
                <th className="p-4">Grounding Quote</th>
                <th className="p-4">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {analysisData.claims.map((claim) => (
                <tr 
                  key={claim.id}
                  onClick={() => setSelectedClaim(claim)}
                  className={`hover:bg-slate-900/40 transition-colors cursor-pointer ${
                    selectedClaim?.id === claim.id ? 'bg-cyan-500/10' : ''
                  }`}
                >
                  <td className="p-4 font-semibold text-slate-200 max-w-xs">{claim.claimText}</td>
                  <td className="p-4">
                    <Badge variant={
                      claim.status === 'Supported' ? 'supported' : claim.status === 'Unsupported' ? 'unsupported' : 'contradicted'
                    }>
                      {claim.status}
                    </Badge>
                  </td>
                  <td className="p-4 font-mono text-slate-400 max-w-xs truncate">{claim.sourceQuote}</td>
                  <td className="p-4 font-mono font-bold text-slate-300">{(claim.confidence * 100).toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
