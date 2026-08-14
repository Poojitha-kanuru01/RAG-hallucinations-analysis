import React, { useState, useEffect } from 'react';
import Badge from '../components/Badge';
import { 
  Search, 
  Filter, 
  Trash2, 
  RefreshCw, 
  Eye, 
  FileText, 
  Plus, 
  Download, 
  Database,
  SlidersHorizontal,
  Check,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';

export default function DocumentLibraryView({ setActiveTab, addToast }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selectedDocs, setSelectedDocs] = useState([]);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await api.getDocuments();
        const docs = response.documents || [];
        setDocuments(docs);
      } catch (err) {
        console.error('Failed to fetch documents:', err);
        setError(err.detail || 'Failed to load documents');
        addToast && addToast(`Error loading documents: ${err.detail || err.message}`, 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
    // Refresh every 30 seconds
    const interval = setInterval(fetchDocuments, 30000);
    return () => clearInterval(interval);
  }, []);

  // Filtered documents
  const filteredDocs = documents.filter((doc) => {
    const matchesSearch = doc.name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || doc.status === statusFilter;
    const matchesType = typeFilter === 'All' || doc.file_type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleDelete = async (id, name) => {
    try {
      setDeleting(id);
      await api.deleteDocument(id);
      setDocuments(documents.filter(d => d.id !== id));
      addToast && addToast(`Deleted document "${name}"`, 'success');
    } catch (err) {
      console.error('Delete error:', err);
      addToast && addToast(`Failed to delete document: ${err.detail || err.message}`, 'error');
    } finally {
      setDeleting(null);
    }
  };

  const handleRefresh = async () => {
    try {
      setLoading(true);
      const response = await api.getDocuments();
      setDocuments(response.documents || []);
      addToast && addToast('Documents refreshed', 'info');
    } catch (err) {
      addToast && addToast(`Error refreshing: ${err.detail || err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedDocs.length === filteredDocs.length) {
      setSelectedDocs([]);
    } else {
      setSelectedDocs(filteredDocs.map(d => d.id));
    }
  };

  const toggleSelect = (id) => {
    if (selectedDocs.includes(id)) {
      setSelectedDocs(selectedDocs.filter(item => item !== id));
    } else {
      setSelectedDocs([...selectedDocs, id]);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="text-cyan-400" size={22} /> Document Library
          </h2>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            {filteredDocs.length} documents • {documents.reduce((acc, d) => acc + (d.chunks || 0), 0).toLocaleString()} Total chunks
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleRefresh}
            disabled={loading}
            className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-semibold cursor-pointer transition-all disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button 
            onClick={() => setActiveTab('upload')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-semibold text-xs shadow-glow-cyan/20 hover:opacity-95 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={16} /> Upload New Document
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && !loading && (
        <div className="glass-panel p-4 rounded-2xl border border-rose-500/40 bg-rose-500/5 flex items-start gap-3">
          <AlertCircle className="text-rose-400 shrink-0 mt-0.5" size={16} />
          <div>
            <p className="text-xs font-semibold text-rose-300">Error loading documents</p>
            <p className="text-[11px] text-rose-200/70">{error}</p>
          </div>
        </div>
      )}

      {/* Filter and Search Toolbar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 justify-between items-center">
        {/* Search */}
        <div className="relative w-full md:w-96">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Filter documents by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-900/90 text-xs text-slate-200 placeholder-slate-500 rounded-xl border border-slate-800 focus:outline-none focus:border-cyan-500/50"
          />
        </div>

        {/* Dropdown Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select 
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-900 text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 focus:outline-none cursor-pointer"
          >
            <option value="All">All Types</option>
            <option value="PDF">PDF</option>
            <option value="DOCX">DOCX</option>
            <option value="TXT">TXT</option>
          </select>

          {selectedDocs.length > 0 && (
            <button 
              onClick={async () => {
                for (const docId of selectedDocs) {
                  await handleDelete(docId, 'selected');
                }
                setSelectedDocs([]);
              }}
              className="px-3 py-2 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-medium flex items-center gap-1.5 hover:bg-rose-500/30 transition-colors"
            >
              <Trash2 size={14} /> Delete ({selectedDocs.length})
            </button>
          )}
        </div>
      </div>

      {/* Documents Table */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-400">
            <RefreshCw className="animate-spin inline mr-2" size={16} />
            Loading documents...
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <FileText className="inline mr-2" size={16} />
            No documents found. <button onClick={() => setActiveTab('upload')} className="text-cyan-400 hover:underline">Upload one</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/90 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-4 w-10">
                    <input 
                      type="checkbox"
                      checked={selectedDocs.length === filteredDocs.length && filteredDocs.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0 cursor-pointer"
                    />
                  </th>
                  <th className="p-4">Document Name</th>
                  <th className="p-4">Format</th>
                  <th className="p-4">Upload Date</th>
                  <th className="p-4">Chunks</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium text-slate-300">
                {filteredDocs.map((doc) => {
                  const isSelected = selectedDocs.includes(doc.id);
                  return (
                    <tr 
                      key={doc.id}
                      className={`hover:bg-slate-900/40 transition-colors ${
                        isSelected ? 'bg-cyan-500/5' : ''
                      }`}
                    >
                      <td className="p-4">
                        <input 
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(doc.id)}
                          className="rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0 cursor-pointer"
                        />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 font-mono text-xs font-bold shrink-0">
                            {doc.file_type || 'DOC'}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-100">{doc.name}</div>
                            <div className="text-[11px] text-slate-500 font-mono">{(doc.size / 1024).toFixed(1)} KB</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-sm">{doc.file_type || 'DOC'}</td>
                      <td className="p-4 font-mono text-slate-400 text-xs">{new Date(doc.uploaded_at).toLocaleDateString()}</td>
                      <td className="p-4 font-mono text-sm font-bold text-cyan-400">{doc.chunks || 0}</td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={() => handleDelete(doc.id, doc.name)}
                          disabled={deleting === doc.id}
                          className="text-rose-400 hover:text-rose-300 text-xs cursor-pointer disabled:opacity-50"
                        >
                          {deleting === doc.id ? <RefreshCw className="inline animate-spin" size={14} /> : <Trash2 size={14} />}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
