// API service for RAG Hallucinate Analyzer
// Handles all communication with the backend API

const API_BASE_URL = 'http://127.0.0.1:8000';

class APIError extends Error {
  constructor(message, status, detail) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

export const api = {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    // Do not set Content-Type for FormData requests so fetch automatically adds the multipart boundary
    const isFormData = options.body instanceof FormData;
    const headers = isFormData
      ? { ...options.headers }
      : { 'Content-Type': 'application/json', ...options.headers };

    const config = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      
      let data;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        const errorMessage = typeof data === 'object' ? (data?.detail || data?.message) : data || `HTTP ${response.status}`;
        throw new APIError(errorMessage || `HTTP ${response.status}`, response.status, data?.detail);
      }

      return data;
    } catch (error) {
      if (error instanceof APIError) {
        throw error;
      }
      throw new APIError(
        error.message || 'Network error',
        0,
        error.message
      );
    }
  },

  // Health check
  async getStatus() {
    return this.request('/');
  },

  // Document management
  async uploadDocument(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    return this.request('/documents/upload', {
      method: 'POST',
      body: formData,
    });
  },

  async getDocuments() {
    return this.request('/documents');
  },

  async getDocument(documentId) {
    return this.request(`/documents/${documentId}`);
  },

  async getDocumentChunks(documentId) {
    return this.request(`/documents/${documentId}/chunks`);
  },

  async deleteDocument(documentId) {
    return this.request(`/documents/${documentId}`, {
      method: 'DELETE',
    });
  },

  // Question answering
  async askQuestion(question, topK = 6, targetDocumentId = null) {
    return this.request('/questions/ask', {
      method: 'POST',
      body: JSON.stringify({
        question,
        top_k: topK,
        target_document_id: targetDocumentId,
      }),
    });
  },

  // Hallucination analysis
  async analyzeHallucination(question, answer, sources) {
    return this.request('/analysis/hallucination', {
      method: 'POST',
      body: JSON.stringify({
        question,
        answer,
        sources,
      }),
    });
  },

  // Analytics
  async getAnalytics() {
    return this.request('/analytics');
  },
};

export default api;
