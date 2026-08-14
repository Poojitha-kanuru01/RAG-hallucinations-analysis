import React, { useState } from 'react';
import Badge from '../components/Badge';
import { 
  FileText, 
  Layers, 
  Cpu, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  ChevronRight, 
  Hash, 
  Copy,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import { MOCK_DOCUMENTS } from '../data/mockData';

export default function DocumentViewer({ setActiveTab, addToast }) {
  const [selectedDoc, setSelectedDoc] = useState(MOCK_DOCUMENTS[0]);
  const [selectedChunkIndex, setSelectedChunkIndex] = useState(0);

  const sampleChunks = [
    {
      id: "chunk-101-01",
      section: "1. Executive Summary",
      startChar: 0,
      endChar: 420,
      tokens: 92,
      vectorId: "vec_df982a10",
      similarityScore: 0.942,
      hasHallucinationAlert: false,
      text: "Total quarterly revenue grew by 18.4% YoY reaching $42.8M. Operating margin expanded to 24.2% driven by automated infrastructure optimizations across core cloud services.",
      embeddingSample: "[0.0241, -0.0892, 0.1142, 0.0048, -0.0761, 0.2014, ... 1530 more dims]"
    },
    {
      id: "chunk-101-02",
      section: "2. Cloud Infrastructure Costs",
      startChar: 421,
      endChar: 890,
      tokens: 118,
      vectorId: "vec_df982a11",
      similarityScore: 0.885,
      hasHallucinationAlert: false,
      text: "Capital expenditures for GPU cluster acquisition totaled $14.2M in Q3, allocated across 256 H100 nodes. Cloud infrastructure unit cost per 1M tokens processed fell from $0.0042 to $0.0028.",
      embeddingSample: "[-0.0152, 0.0412, -0.1982, 0.0884, 0.1241, -0.0332, ... 1530 more dims]"
    },
    {
      id: "chunk-101-03",
      section: "3. Enterprise EBITDA Guidance",
      startChar: 891,
      endChar: 1350,
      tokens: 104,
      vectorId: "vec_df982a12",
      similarityScore: 0.720,
      hasHallucinationAlert: true,
      text: "Full-year EBITDA guidance updated to $95.0M - $98.0M range. (Note: External summary reports incorrectly stated $120.0M EBITDA, which was flagged as an ungrounded hallucination in external models).",
      embeddingSample: "[0.0912, -0.0042, 0.0821, -0.1142, 0.0651, 0.1824, ... 1530 more dims]"
    }
  ];

  const currentChunk = sampleChunks[selectedChunkIndex] || sampleChunks[0];

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    addToast && addToast('Vector ID copied to clipboard', 'info');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Selector Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 font-mono font-bold">
            {selectedDoc.type}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <select
                value={selectedDoc.id}
                onChange={(e) => {
                  const found = MOCK_DOCUMENTS.find(d => d.id === e.target.value);
                  if (found) setSelectedDoc(found);
                }}
                className="bg-transparent text-slate-100 font-bold text-sm focus:outline-none cursor-pointer border-b border-dashed border-slate-700 pb-0.5"
              >
                {MOCK_DOCUMENTS.map((doc) => (
                  <option key={doc.id} value={doc.id} className="bg-slate-900 text-slate-200">
                    {doc.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Index: {selectedDoc.vectorIndex} • {selectedDoc.chunks} total chunks • {selectedDoc.size}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={selectedDoc.status === 'Indexed' ? 'indexed' : 'processing'}>
            {selectedDoc.status}
          </Badge>
          <button 
            onClick={() => setActiveTab('qa')}
            className="px-3.5 py-1.5 rounded-xl bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-xs font-semibold hover:bg-cyan-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            Ask Questions on this Doc <ExternalLink size={13} />
          </button>
        </div>
      </div>

      {/* 3-Column Split Inspector Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[640px]">
        {/* Left Column: Chunks Tree (3 Cols) */}
        <div className="lg:col-span-3 glass-panel rounded-2xl border border-slate-800 flex flex-col overflow-hidden">
          <div className="p-3.5 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Layers size={14} className="text-cyan-400" /> Vector Chunks ({sampleChunks.length})
            </span>
            <span className="text-[10px] font-mono text-slate-500">512 token limit</span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {sampleChunks.map((chunk, index) => {
              const isSelected = index === selectedChunkIndex;
              return (
                <div
                  key={chunk.id}
                  onClick={() => setSelectedChunkIndex(index)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-500/10 border-cyan-500/50 shadow-glow-cyan/10 text-cyan-200'
                      : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] mb-1">
                    <span className="text-slate-300 font-bold flex items-center gap-1">
                      <Hash size={11} className="text-cyan-400" /> {chunk.id}
                    </span>
                    <span className="text-slate-500">{chunk.tokens} tokens</span>
                  </div>
                  <div className="font-semibold text-slate-200 truncate">{chunk.section}</div>
                  {chunk.hasHallucinationAlert && (
                    <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-amber-400 font-mono">
                      <AlertTriangle size={10} /> Risk Highlighted
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Center Column: Text & Highlight Viewer (6 Cols) */}
        <div className="lg:col-span-6 glass-panel rounded-2xl border border-slate-800 flex flex-col overflow-hidden">
          <div className="p-3.5 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <FileText size={15} className="text-teal-400" />
              Document Text & Semantic Highlights
            </span>
            <span className="text-xs font-mono text-cyan-400">
              Chunk #{currentChunk.id}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 font-sans text-sm leading-relaxed text-slate-300">
            <div className="text-xs text-slate-400 uppercase tracking-wider font-mono font-semibold">
              {currentChunk.section}
            </div>

            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 relative">
              <span className="absolute top-2 right-2 text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                Top-K Vector Match ({currentChunk.similarityScore})
              </span>
              <p className="mt-2 text-slate-200 font-normal">
                {currentChunk.text}
              </p>
            </div>

            {currentChunk.hasHallucinationAlert && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold">Hallucination Risk Warning:</strong>
                  <p className="mt-0.5 text-slate-300 text-[11px]">
                    This section contains conflicting stats ($120.0M vs $95.0M) that previously triggered generative extrapolation errors in baseline models.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Chunk Vector Metadata Pane (3 Cols) */}
        <div className="lg:col-span-3 glass-panel rounded-2xl border border-slate-800 flex flex-col overflow-hidden">
          <div className="p-3.5 border-b border-slate-800 bg-slate-900/80">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Cpu size={14} className="text-purple-400" /> Vector Metadata
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-mono">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Vector Index ID</span>
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-cyan-300 flex items-center justify-between">
                <span className="truncate">{currentChunk.vectorId}</span>
                <button 
                  onClick={() => copyToClipboard(currentChunk.vectorId)}
                  className="text-slate-500 hover:text-cyan-400"
                >
                  <Copy size={13} />
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Cosine Similarity</span>
              <div className="text-lg font-bold text-emerald-400">
                {currentChunk.similarityScore}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Embedding Dimension</span>
              <div className="text-slate-300 font-bold">1536 Float32</div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Raw Vector Array Preview</span>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[10px] text-slate-400 break-all leading-tight">
                {currentChunk.embeddingSample}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
