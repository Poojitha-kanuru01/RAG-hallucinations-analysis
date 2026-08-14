import React, { useState } from 'react';
import Badge from '../components/Badge';
import { 
  Send, 
  Sparkles, 
  FileText, 
  ExternalLink, 
  ShieldCheck, 
  AlertTriangle, 
  HelpCircle, 
  Bot, 
  User, 
  ChevronRight,
  ArrowRight,
  Sliders,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';

export default function QAAssistantView({ setActiveTab, addToast }) {
  const [messages, setMessages] = useState([]);
  const [inputQuery, setInputQuery] = useState('');
  const [selectedMode, setSelectedMode] = useState('Strict Grounded');
  const [selectedCitation, setSelectedCitation] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiError, setApiError] = useState(null);

  const presetQuestions = [
    "What are the key findings?",
    "Summarize the main points",
    "What is the conclusion?",
  ];

  const handleSend = async (textToSend) => {
    const query = textToSend || inputQuery;
    if (!query.trim()) {
      addToast && addToast('Please enter a question', 'warning');
      return;
    }

    const userMsg = { 
      id: `msg-${Date.now()}`, 
      sender: 'user', 
      text: query 
    };
    
    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsGenerating(true);
    setApiError(null);

    try {
      const response = await api.askQuestion(query, 6, null);
      
      // Get hallucination analysis
      let analysis = null;
      if (response.sources && response.sources.length > 0) {
        try {
          analysis = await api.analyzeHallucination(query, response.answer, response.sources);
        } catch (err) {
          console.error('Hallucination analysis failed:', err);
        }
      }

      const aiMsg = {
        id: `msg-${Date.now() + 1}`,
        sender: 'ai',
        text: response.answer,
        faithfulnessScore: analysis?.faithfulness_score || 0,
        hallucinationRisk: analysis?.overall_verdict === 'FAITHFUL' ? 'Low' : 'High',
        citations: response.sources && response.sources.map((src, idx) => ({
          id: String(idx + 1),
          chunkId: `chunk-${src.chunk_index}`,
          docName: src.document_name,
          similarity: src.score,
          text: src.text
        })) || []
      };
      
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      console.error('Question error:', error);
      setApiError(error.detail || error.message || 'Failed to get answer');
      addToast && addToast(`Error: ${error.detail || error.message}`, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Config Header */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-teal-400 p-0.5 shadow-glow-cyan/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-cyan-400">
              <Bot size={20} />
            </div>
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              RAG Q&A Assistant
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Mode: <strong className="text-cyan-400">{selectedMode}</strong> • Top-K Chunks: 6
            </p>
          </div>
        </div>

        {/* Mode Selector Chips */}
        <div className="flex items-center gap-2">
          {['Strict Grounded', 'Generative Summary', 'Technical Deep Dive'].map((mode) => (
            <button
              key={mode}
              onClick={() => setSelectedMode(mode)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedMode === mode
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-glow-cyan/10'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Chat Interface (8 Cols) */}
        <div className="lg:col-span-8 glass-panel rounded-2xl border border-slate-800 flex flex-col h-[600px]">
          {/* Message Thread */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-4 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                    <Bot size={16} />
                  </div>
                )}

                <div className={`max-w-2xl space-y-3 ${
                  msg.sender === 'user'
                    ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-100 p-4 rounded-2xl rounded-tr-none'
                    : 'bg-slate-900/90 border border-slate-800 text-slate-200 p-5 rounded-2xl rounded-tl-none'
                }`}>
                  <p className="text-xs sm:text-sm leading-relaxed">{msg.text}</p>

                  {/* AI Metadata & Citations */}
                  {msg.sender === 'ai' && (
                    <div className="pt-3 border-t border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <Badge variant="grounded">
                            <ShieldCheck size={12} className="mr-1 inline" /> {msg.faithfulnessScore}% Grounded
                          </Badge>
                          <span className="text-[10px] font-mono text-slate-500">
                            Risk: {msg.hallucinationRisk}
                          </span>
                        </div>
                        <button
                          onClick={() => setActiveTab('hallucination')}
                          className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          Deep Hallucination Analysis <ArrowRight size={13} />
                        </button>
                      </div>

                      {/* Source Citation Badges */}
                      {msg.citations && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                            <FileText size={12} /> Sources:
                          </span>
                          {msg.citations.map((cit) => (
                            <button
                              key={cit.id}
                              onClick={() => setSelectedCitation(cit)}
                              className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 font-mono text-xs flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              [{cit.id}] {cit.docName.slice(0, 20)}... ({cit.similarity})
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0">
                    <User size={16} />
                  </div>
                )}
              </div>
            ))}

            {isGenerating && (
              <div className="flex gap-4 items-center text-xs text-cyan-400 font-mono animate-pulse">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                  <Bot size={16} />
                </div>
                <span>Retrieving chunks & generating grounded answer...</span>
              </div>
            )}
          </div>

          {/* Preset Questions Chips */}
          <div className="p-3 bg-slate-950/60 border-t border-slate-800/80 overflow-x-auto flex gap-2">
            {presetQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="px-3 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs shrink-0 cursor-pointer transition-colors"
              >
                "{q}"
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex gap-3 items-center">
            <input
              type="text"
              placeholder="Ask a question grounded in your uploaded documents..."
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="flex-1 bg-slate-950 text-slate-100 text-xs sm:text-sm px-4 py-3 rounded-xl border border-slate-800 focus:outline-none focus:border-cyan-500/50"
            />
            <button
              onClick={() => handleSend()}
              className="px-4 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-bold text-xs shadow-glow-cyan/20 hover:opacity-95 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Send size={15} /> Ask
            </button>
          </div>
        </div>

        {/* Right Drawer / Citation Inspector (4 Cols) */}
        <div className="lg:col-span-4 glass-panel rounded-2xl border border-slate-800 p-5 flex flex-col space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 pb-3 border-b border-slate-800">
            <FileText size={16} className="text-cyan-400" />
            Source Citation Inspector
          </h3>

          {selectedCitation ? (
            <div className="space-y-4 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-900 border border-cyan-500/30">
                <span className="text-[10px] text-cyan-400 uppercase font-semibold">Citation [{selectedCitation.id}]</span>
                <h4 className="text-xs font-bold text-slate-100 mt-1 font-sans">{selectedCitation.docName}</h4>
                <p className="text-[11px] text-slate-400 mt-1">Chunk ID: {selectedCitation.chunkId}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase">Vector Cosine Similarity</span>
                <div className="text-base font-bold text-emerald-400">{selectedCitation.similarity}</div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase">Retrieved Context Quote</span>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-sans text-xs leading-relaxed">
                  "{selectedCitation.text}"
                </div>
              </div>

              <button
                onClick={() => setActiveTab('viewer')}
                className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-800 text-xs font-sans font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Inspect in Document Viewer <ExternalLink size={13} />
              </button>
            </div>
          ) : (
            <div className="text-center py-16 text-slate-500 text-xs space-y-2">
              <HelpCircle className="mx-auto w-8 h-8 text-slate-600" />
              <p>Click on any citation badge <strong className="text-cyan-400">[1]</strong> in the chat to inspect exact retrieved source text and similarity score.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
