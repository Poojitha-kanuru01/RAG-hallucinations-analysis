import React, { useState } from 'react';
import { 
  Settings, 
  Database, 
  Cpu, 
  ShieldAlert, 
  Key, 
  Save, 
  Check, 
  Sliders, 
  Sparkles,
  RefreshCcw
} from 'lucide-react';

export default function SettingsView({ addToast }) {
  const [vectorProvider, setVectorProvider] = useState('Pinecone Serverless');
  const [similarityMetric, setSimilarityMetric] = useState('Cosine Similarity');
  const [topK, setTopK] = useState(6);
  const [embeddingModel, setEmbeddingModel] = useState('text-embedding-3-large (1536d)');
  const [rerankerEnabled, setRerankerEnabled] = useState(true);
  const [hallucinationThreshold, setHallucinationThreshold] = useState(85);
  const [openaiKey, setOpenaiKey] = useState('sk-proj-••••••••••••••••••••3A9x');
  const [pineconeKey, setPineconeKey] = useState('pcsk_••••••••••••••••••••92b1');
  const [cohereKey, setCohereKey] = useState('coh_••••••••••••••••••••10f2');

  const handleSave = () => {
    addToast && addToast('RAG & Hallucination Guardrail settings saved successfully!', 'success');
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Settings size={22} className="text-cyan-400" /> Platform Configuration & Guardrail Thresholds
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Vector index params, embedding dimensions & NLI hallucination sensitivity
          </p>
        </div>
        <button
          onClick={handleSave}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-bold text-xs shadow-glow-cyan/20 hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Save size={15} /> Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Vector DB & Retrieval Config */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-5">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 pb-3 border-b border-slate-800">
            <Database size={16} className="text-cyan-400" /> Vector DB & Retrieval Engine
          </h3>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Vector Database Provider</label>
            <select
              value={vectorProvider}
              onChange={(e) => setVectorProvider(e.target.value)}
              className="w-full bg-slate-900 text-slate-200 text-xs p-2.5 rounded-xl border border-slate-800 focus:outline-none cursor-pointer font-mono"
            >
              <option value="Pinecone Serverless">Pinecone Serverless (us-east-1)</option>
              <option value="Qdrant Hybrid Cluster">Qdrant Hybrid Cluster</option>
              <option value="Milvus Enterprise Distributed">Milvus Enterprise Distributed</option>
              <option value="PGVector (PostgreSQL 16)">PGVector (PostgreSQL 16)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Distance Metric</label>
            <select
              value={similarityMetric}
              onChange={(e) => setSimilarityMetric(e.target.value)}
              className="w-full bg-slate-900 text-slate-200 text-xs p-2.5 rounded-xl border border-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="Cosine Similarity">Cosine Similarity (Standard)</option>
              <option value="Dot Product (Inner Product)">Dot Product (Normalized)</option>
              <option value="Euclidean Distance (L2)">Euclidean Distance (L2)</option>
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-300">
              <span>Top-K Retrieved Context Chunks</span>
              <span className="font-mono text-cyan-400">{topK} chunks</span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800">
            <div>
              <span className="text-xs font-bold text-slate-200 block">Cross-Encoder Reranker</span>
              <span className="text-[11px] text-slate-400">Re-orders top-K vectors using Cohere Rerank v3</span>
            </div>
            <input
              type="checkbox"
              checked={rerankerEnabled}
              onChange={(e) => setRerankerEnabled(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-cyan-500 focus:ring-0 cursor-pointer"
            />
          </div>
        </div>

        {/* Hallucination Thresholds & NLI Settings */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-5">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 pb-3 border-b border-slate-800">
            <ShieldAlert size={16} className="text-rose-400" /> Hallucination Guardrail Sensitivity
          </h3>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-300">
              <span>Faithfulness Threshold</span>
              <span className="font-mono text-rose-400">{hallucinationThreshold}%</span>
            </div>
            <input
              type="range"
              min="50"
              max="98"
              value={hallucinationThreshold}
              onChange={(e) => setHallucinationThreshold(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 leading-snug">
              Answers scoring below <strong className="text-rose-400 font-mono">{hallucinationThreshold}%</strong> faithfulness will be automatically flagged for user review or rejected.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Default Embedding Model</label>
            <select
              value={embeddingModel}
              onChange={(e) => setEmbeddingModel(e.target.value)}
              className="w-full bg-slate-900 text-slate-200 text-xs p-2.5 rounded-xl border border-slate-800 focus:outline-none cursor-pointer font-mono"
            >
              <option value="text-embedding-3-large (1536d)">OpenAI text-embedding-3-large (1536d)</option>
              <option value="bge-m3-hybrid (1024d)">BAAI BGE-M3 (1024d Dense+Sparse)</option>
              <option value="cohere-embed-v3-english (1024d)">Cohere Embed v3 (1024d)</option>
            </select>
          </div>

          {/* API Keys */}
          <div className="space-y-3 pt-2">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Key size={14} className="text-amber-400" /> API Keys Configuration
            </span>
            <div className="space-y-2">
              <input
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="OpenAI API Key"
                className="w-full bg-slate-900 text-slate-200 text-xs p-2.5 rounded-xl border border-slate-800 font-mono"
              />
              <input
                type="password"
                value={pineconeKey}
                onChange={(e) => setPineconeKey(e.target.value)}
                placeholder="Pinecone API Key"
                className="w-full bg-slate-900 text-slate-200 text-xs p-2.5 rounded-xl border border-slate-800 font-mono"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
