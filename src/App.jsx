import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ToastContainer from './components/ToastContainer';

import DashboardView from './views/DashboardView';
import DocumentLibraryView from './views/DocumentLibraryView';
import UploadDocumentsView from './views/UploadDocumentsView';
import DocumentViewer from './views/DocumentViewer';
import QAAssistantView from './views/QAAssistantView';
import HallucinationAnalysisView from './views/HallucinationAnalysisView';
import RetrievalAnalyticsView from './views/RetrievalAnalyticsView';
import EvaluationView from './views/EvaluationView';
import SettingsView from './views/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModel, setSelectedModel] = useState('GPT-4o (Strict Grounded)');
  const [toasts, setToasts] = useState([
    { id: 1, title: 'Platform Connected', message: 'Connected to Pinecone Vector Index with 18.4K chunks.', type: 'success' }
  ]);

  const addToast = (message, type = 'info', title = null) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type, title }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView setActiveTab={setActiveTab} addToast={addToast} />;
      case 'documents':
        return <DocumentLibraryView setActiveTab={setActiveTab} addToast={addToast} />;
      case 'upload':
        return <UploadDocumentsView setActiveTab={setActiveTab} addToast={addToast} />;
      case 'viewer':
        return <DocumentViewer setActiveTab={setActiveTab} addToast={addToast} />;
      case 'qa':
        return <QAAssistantView setActiveTab={setActiveTab} addToast={addToast} />;
      case 'hallucination':
        return <HallucinationAnalysisView setActiveTab={setActiveTab} addToast={addToast} />;
      case 'retrieval':
        return <RetrievalAnalyticsView setActiveTab={setActiveTab} addToast={addToast} />;
      case 'evaluation':
        return <EvaluationView setActiveTab={setActiveTab} addToast={addToast} />;
      case 'settings':
        return <SettingsView addToast={addToast} />;
      default:
        return <DashboardView setActiveTab={setActiveTab} addToast={addToast} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex overflow-x-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      {/* Main Layout Container */}
      <div 
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          collapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {/* Header Bar */}
        <Header
          activeTab={activeTab}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedModel={selectedModel}
          setSelectedModel={setSelectedModel}
          addToast={addToast}
        />

        {/* Main Content View */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          {renderActiveView()}
        </main>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
