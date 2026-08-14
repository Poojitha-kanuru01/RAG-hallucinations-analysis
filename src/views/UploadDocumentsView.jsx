import React, { useState } from 'react';
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Sliders, 
  Cpu, 
  Layers, 
  Sparkles, 
  ArrowRight,
  RefreshCw,
  X
} from 'lucide-react';
import api from '../services/api';

export default function UploadDocumentsView({ setActiveTab, addToast }) {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStep, setUploadStep] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [chunkSize, setChunkSize] = useState('512');
  const [chunkOverlap, setChunkOverlap] = useState('64');
  const [embeddingModel, setEmbeddingModel] = useState('text-embedding-3-large (1536d)');
  const [chunkStrategy, setChunkStrategy] = useState('Semantic Header-Aware');

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      addFiles(droppedFiles);
    }
  };

  const addFiles = (newFiles) => {
    const formatted = newFiles.map((f) => ({
      file: f,
      name: f.name,
      size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
      type: f.name.split('.').pop().toUpperCase(),
      status: 'Ready to upload',
    }));
    setFiles((prev) => [...prev, ...formatted]);
  };

  const [uploadError, setUploadError] = useState(null);

  const handleUpload = async () => {
    if (files.length === 0) {
      addToast && addToast('Please select at least one file first.', 'warning');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadStep('Starting upload...');
    setUploadError(null);

    let successCount = 0;
    let errorCount = 0;
    let lastErrorMessage = '';

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        setUploadStep(`Uploading ${i + 1}/${files.length}: ${file.name}...`);
        setUploadProgress(Math.round(((i + 1) / files.length) * 100));

        const result = await api.uploadDocument(file.file);
        successCount++;
        if (result && result.document) {
          setUploadedFiles((prev) => [...prev, result.document]);
        }
        
        addToast && addToast(`✓ Uploaded: ${file.name}`, 'success');
      } catch (error) {
        errorCount++;
        const msg = error?.detail || error?.message || 'Upload failed';
        lastErrorMessage = msg;
        console.error('Upload error:', error);
        addToast && addToast(`✗ Failed to upload ${file.name}: ${msg}`, 'error');
      }
    }

    setUploading(false);
    setUploadProgress(100);
    
    if (errorCount === 0) {
      setUploadStep(`Successfully indexed ${successCount} document(s)!`);
      setTimeout(() => {
        setFiles([]);
        setUploadStep('');
        if (typeof setActiveTab === 'function') {
          setActiveTab('documents');
        }
      }, 1500);
    } else {
      setUploadError(lastErrorMessage || `${errorCount} upload(s) failed`);
      setUploadStep(`${successCount} succeeded, ${errorCount} failed`);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <UploadCloud className="text-cyan-400" size={24} /> Upload & Index Documents
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Upload PDF, DOCX, or TXT files to process with text extraction, chunking, and vector embeddings.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Drag & Drop Dropzone + File List */}
        <div className="lg:col-span-2 space-y-6">
          {/* Dropzone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`glass-panel p-10 rounded-2xl border-2 border-dashed transition-all duration-300 text-center flex flex-col items-center justify-center min-h-[240px] relative ${
              dragActive
                ? 'border-cyan-400 bg-cyan-500/10 shadow-glow-cyan/20'
                : 'border-slate-800 hover:border-slate-700 bg-slate-950/40'
            }`}
          >
            <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 mb-4 shadow-glow-cyan/10">
              <UploadCloud size={32} />
            </div>
            <h3 className="text-base font-bold text-slate-200">
              Drag & Drop document files here
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md">
              Supports <strong className="text-slate-300">PDF, DOCX, TXT</strong>. Files will be processed, chunked, and embedded.
            </p>
            <label className="mt-4 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-slate-800 text-xs font-semibold cursor-pointer transition-all">
              Browse Files
              <input
                type="file"
                multiple
                accept=".pdf,.docx,.txt"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) addFiles(Array.from(e.target.files));
                }}
              />
            </label>
          </div>

          {/* Upload Progress Overlay (If uploading) */}
          {uploading && (
            <div className="glass-panel p-6 rounded-2xl border border-cyan-500/40 bg-slate-900/90 shadow-glow-cyan/20 space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-300 flex items-center gap-2">
                  <RefreshCw className="animate-spin text-cyan-400" size={16} />
                  Ingestion in Progress...
                </span>
                <span className="text-xs font-mono font-bold text-cyan-400">{uploadProgress}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div 
                  className="h-full bg-gradient-to-r from-teal-500 to-cyan-400 transition-all duration-500 rounded-full shadow-glow-cyan/50" 
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs font-mono text-slate-400">{uploadStep}</p>
            </div>
          )}

          {/* Error Banner */}
          {uploadError && !uploading && (
            <div className="glass-panel p-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 flex items-start gap-3 animate-fade-in">
              <AlertCircle size={18} className="text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-rose-300">Upload Failed</h4>
                <p className="text-xs text-rose-200/80 mt-0.5 font-mono leading-relaxed">{uploadError}</p>
              </div>
              <button 
                onClick={() => setUploadError(null)} 
                className="text-rose-400 hover:text-rose-200 text-xs font-bold p-1"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {/* File Staging List */}
          {files.length > 0 && (
            <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h4 className="text-xs font-bold text-slate-200">Staged Files ({files.length})</h4>
                <button 
                  onClick={() => setFiles([])}
                  className="text-[11px] text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Clear Queue
                </button>
              </div>

              <div className="space-y-2">
                {files.map((file, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-800 text-cyan-400 flex items-center justify-center font-mono text-xs font-bold">
                        {file.type}
                      </div>
                      <div>
                        <h5 className="text-xs font-semibold text-slate-200">{file.name}</h5>
                        <p className="text-[10px] text-slate-400 font-mono">{file.size}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex items-center gap-3">
                <button
                  disabled={uploading}
                  onClick={handleUpload}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-bold text-xs shadow-glow-cyan/20 hover:opacity-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles size={16} /> Start Upload & Indexing
                </button>
              </div>
            </div>
          )}

          {/* Successfully Uploaded Files */}
          {uploadedFiles.length > 0 && (
            <div className="glass-panel p-5 rounded-2xl border border-emerald-500/40 bg-emerald-500/5 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-500/20">
                <h4 className="text-xs font-bold text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 size={16} /> Successfully Indexed ({uploadedFiles.length})
                </h4>
              </div>

              <div className="space-y-2">
                {uploadedFiles.filter(Boolean).map((doc, idx) => (
                  <div key={doc?.id || idx} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3">
                    <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h5 className="text-xs font-semibold text-emerald-200 truncate">{doc?.name || doc?.filename || 'Document'}</h5>
                      <p className="text-[10px] text-emerald-300/70 font-mono">{doc?.chunks || 0} chunks • {doc?.text_length || 0} chars</p>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => typeof setActiveTab === 'function' && setActiveTab('documents')}
                className="w-full py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                View Document Library
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Status Information */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-5">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 pb-3 border-b border-slate-800">
            <Sliders size={16} className="text-cyan-400" />
            Upload Configuration
          </h3>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Chunk Token Size</span>
              <span className="font-mono text-cyan-400">{chunkSize} tokens</span>
            </label>
            <select
              value={chunkSize}
              onChange={(e) => setChunkSize(e.target.value)}
              className="w-full bg-slate-900 text-slate-200 text-xs p-2.5 rounded-xl border border-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="256">256 Tokens (Fine-grained QA)</option>
              <option value="512">512 Tokens (Recommended Standard)</option>
              <option value="1024">1024 Tokens (Broad Context)</option>
            </select>
          </div>

          {/* Chunk Overlap */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Chunk Overlap</span>
              <span className="font-mono text-teal-400">{chunkOverlap} tokens</span>
            </label>
            <select
              value={chunkOverlap}
              onChange={(e) => setChunkOverlap(e.target.value)}
              className="w-full bg-slate-900 text-slate-200 text-xs p-2.5 rounded-xl border border-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="32">32 Tokens (Minimal)</option>
              <option value="64">64 Tokens (Standard 12%)</option>
              <option value="128">128 Tokens (High Continuity)</option>
            </select>
          </div>

          {/* Embedding Model */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Embedding Model</span>
            </label>
            <select
              value={embeddingModel}
              onChange={(e) => setEmbeddingModel(e.target.value)}
              className="w-full bg-slate-900 text-slate-200 text-xs p-2.5 rounded-xl border border-slate-800 focus:outline-none cursor-pointer font-mono"
            >
              <option value="text-embedding-3-large (1536d)">text-embedding-3-large (1536d)</option>
              <option value="bge-m3-hybrid (1024d)">bge-m3-hybrid (1024d Dense+Sparse)</option>
              <option value="cohere-embed-v3-english (1024d)">cohere-embed-v3-english (1024d)</option>
            </select>
          </div>

          {/* Chunking Strategy */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Chunking Strategy</label>
            <select
              value={chunkStrategy}
              onChange={(e) => setChunkStrategy(e.target.value)}
              className="w-full bg-slate-900 text-slate-200 text-xs p-2.5 rounded-xl border border-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="Semantic Header-Aware">Semantic Header-Aware (Markdown/PDF)</option>
              <option value="Fixed Character Sliding Window">Fixed Character Sliding Window</option>
              <option value="Hierarchical Parent-Child">Hierarchical Parent-Child Retriever</option>
            </select>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-200 flex items-center gap-1.5">
              <Sparkles size={13} className="text-cyan-400" /> Vector DB Destination:
            </div>
            <p className="font-mono text-slate-400">pinecone-prod-idx-01 (Cosine Similarity)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
