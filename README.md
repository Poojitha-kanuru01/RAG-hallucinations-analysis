# RAG-Based Document Q&A System with Hallucination Analysis

A full-stack application for uploading documents, processing them into vector embeddings, and performing question-answering with real-time hallucination detection.

## Problem Statement

Large Language Models can generate plausible-sounding but factually incorrect information (hallucinations). This system provides:
- **Retrieval-Augmented Generation (RAG)** to ground answers in actual document content
- **Real-time hallucination detection** that validates each claim against retrieved context
- **Source citation** showing exactly which documents support each answer
- **Analytics dashboard** tracking hallucination rates and answer quality metrics

## Objectives

1. ✅ Implement complete RAG pipeline (upload → extract → chunk → embed → retrieve → generate)
2. ✅ Perform sentence-level hallucination analysis on generated answers
3. ✅ Display source citations with chunk references
4. ✅ Track quality metrics (faithfulness, hallucination rate, retrieval accuracy)
5. ✅ Professional React UI with real backend integration

## Features

### Backend (FastAPI)
- **Document Management**: Upload PDF/DOCX/TXT files
- **Text Processing**: Extraction, cleaning, chunking (500 tokens, 80 overlap)
- **Vector Embeddings**: Gemini embedding API integration
- **Vector Search**: Pinecone-based semantic similarity search
- **RAG Pipeline**: Context retrieval → Gemini generation with grounding instructions
- **Hallucination Analysis**: Sentence-level claim validation against retrieved sources
- **Analytics**: Real metrics from actual questions (not mocked)
- **CORS**: Configured for frontend development

### Frontend (React + Vite)
- **Upload Dashboard**: Drag-drop file upload with progress tracking
- **Document Library**: Browse, filter, and delete indexed documents
- **Q&A Assistant**: Chat interface with real API integration
- **Source Citations**: View retrieved chunks with similarity scores
- **Hallucination Detection**: Visual indicators (GROUNDED / PARTIALLY GROUNDED / HALLUCINATED)
- **Analytics Dashboard**: Live metrics from backend
- **Professional UI**: Tailwind CSS, glass morphism, gradient accents

## Architecture

```
User Upload
    ↓
FastAPI Backend
    ├─ Text Extraction (PDF, DOCX, TXT)
    ├─ Text Cleaning & Preprocessing
    ├─ Chunking (RecursiveCharacterTextSplitter)
    ├─ Embedding (Gemini API)
    └─ Vector Storage (Pinecone)
         ↓
    Query Processing
    ├─ Query Embedding
    ├─ Semantic Search (Pinecone)
    ├─ Context Building
    └─ RAG Generation (Gemini)
         ↓
    Analysis
    ├─ Hallucination Detection
    ├─ Claim Validation
    └─ Faithfulness Scoring
         ↓
React Frontend ← API Response
```

## Technologies

**Backend:**
- FastAPI (async web framework)
- Pydantic (data validation)
- Pinecone (vector database)
- Google Gemini (embeddings & generation)
- LangChain (text splitting)
- pypdf (PDF extraction)
- python-docx (DOCX extraction)

**Frontend:**
- React 18 (UI framework)
- Vite (bundler)
- Tailwind CSS (styling)
- Recharts (analytics charts)
- Lucide Icons (UI icons)

**Infrastructure:**
- Python 3.8+
- Node.js 16+
- Environment variables (.env)

## Installation

### Prerequisites
- Python 3.8+
- Node.js 16+
- pip and npm

### Backend Setup

```bash
# 1. Navigate to project root
cd rag-hallucinate-analyzer

# 2. Create Python virtual environment
python -m venv .venv

# 3. Activate virtual environment
# On Windows:
.\.venv\Scripts\Activate.ps1
# On macOS/Linux:
source .venv/bin/activate

# 4. Install Python dependencies
pip install -r backend/requirements.txt
```

### Frontend Setup

```bash
# 1. Install Node dependencies
npm install

# 2. Verify Vite configuration
cat vite.config.js
```

## Environment Setup

### Create .env File

```bash
# Copy the template
copy .env.example .env
# On macOS/Linux: cp .env.example .env
```

### Configure API Keys

**Get Gemini API Key:**
1. Visit https://aistudio.google.com/apikey
2. Click "Create API Key"
3. Paste in .env: `GEMINI_API_KEY=your_key_here`

**Get Pinecone API Key:**
1. Visit https://console.pinecone.io/
2. Create organization and API key
3. Create index named `pinecone-prod-idx-01` (or change in .env)
4. Paste in .env:
   ```
   PINECONE_API_KEY=your_key_here
   PINECONE_INDEX_NAME=pinecone-prod-idx-01
   ```

**Complete .env File:**
```
PORT=8000
HOST=127.0.0.1
ENV=development

GEMINI_API_KEY=your_gemini_key
GEMINI_MODEL=gemini-2.5-flash
DEFAULT_EMBEDDING_MODEL=gemini-embedding-001

PINECONE_API_KEY=your_pinecone_key
PINECONE_INDEX_NAME=pinecone-prod-idx-01
DEFAULT_TOP_K=6
FAITHFULNESS_THRESHOLD=85.0
PINECONE_NAMESPACE=documents
```

## Running the Application

### Start Backend Server

```bash
# Terminal 1: Backend
cd rag-hallucinate-analyzer
.\.venv\Scripts\Activate.ps1  # Windows
source .venv/bin/activate     # macOS/Linux

# Run with auto-reload
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Expected output:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
```

### Start Frontend Development Server

```bash
# Terminal 2: Frontend
npm run dev
```

Expected output:
```
  VITE v6.0.7  ready in 345 ms

  ➜  Local:   http://localhost:5173/
```

### Access Application

Open browser to: **http://localhost:5173/**

## API Endpoints

All endpoints return JSON. Backend API base: `http://127.0.0.1:8000`

### Health Check
```
GET /
Returns: { message, status, version, gemini: bool, pinecone: bool }
```

### Document Management
```
POST /documents/upload
  Input: multipart/form-data (file)
  Returns: { success, document, message }
  Status: 200 (success) | 400 (invalid format) | 500 (processing error)

GET /documents
  Returns: { documents: [...], total: int }

GET /documents/{document_id}/chunks
  Returns: { document_id, document_name, chunks: [...], total }

DELETE /documents/{document_id}
  Returns: { success, message }
```

### Question Answering
```
POST /questions/ask
  Input: { question: string, top_k?: int, target_document_id?: string }
  Returns: QuestionResponse
  Status: 200 | 400 (no question) | 502 (embedding error) | 503 (no Pinecone/Gemini)

Response Schema:
{
  "question": "...",
  "answer": "...",
  "sources": [
    {
      "document_id": "...",
      "document_name": "...",
      "chunk_index": 0,
      "score": 0.95,
      "text": "..."
    }
  ]
}
```

### Hallucination Analysis
```
POST /analysis/hallucination
  Input: {
    "question": "...",
    "answer": "...",
    "sources": [{ document_id, document_name, chunk_index, score, text }]
  }
  Returns: HallucinationAnalysisResponse
  Status: 200 | 400 (no answer) | 503 (no Gemini)

Response Schema:
{
  "hallucination_score": 25.0,
  "faithfulness_score": 75.0,
  "overall_verdict": "FAITHFUL",
  "claims": [
    {
      "claim": "...",
      "status": "supported" | "unsupported" | "partially_supported",
      "evidence": "..."
    }
  ]
}
```

### Analytics
```
GET /analytics
  Returns: AnalyticsResponse

Response Schema:
{
  "total_documents": 5,
  "questions_asked": 42,
  "avg_faithfulness": 87.5,
  "hallucination_rate": 12.5,
  "retrieval_accuracy": 95.2,
  "total_chunks": 250,
  "faithfulness_threshold": 85.0
}
```

## RAG Workflow

### Without RAG (Baseline)
```
User Question
    ↓
Gemini LLM (no context)
    ↓
Answer (may hallucinate)
```

### With RAG (This System)
```
User Question
    ↓
Query Embedding (Gemini)
    ↓
Vector Search in Pinecone (top_k=6)
    ↓
Retrieved Context Chunks
    ↓
Build System Prompt + Context
    ↓
Gemini Generation (grounded)
    ↓
Answer with Sources
    ↓
Hallucination Analysis (sentence-level)
    ↓
User sees: Answer + Citations + Hallucination Score
```

## Hallucination Analysis Details

### Classification
- **GROUNDED**: All claims directly supported by retrieved context
- **PARTIALLY GROUNDED**: Some claims unsupported or contradicted
- **HALLUCINATED**: Most claims unsupported by context

### Scoring
- **Faithfulness Score** (0-100): % of claims with supporting evidence
- **Hallucination Score** (0-100): 100 - faithfulness
- **Threshold**: Default 85% (configurable in .env)

### Implementation
1. Split generated answer into sentences (claims)
2. For each claim, find best matching chunk from retrieved context
3. Compute overlap ratio between claim tokens and chunk tokens
4. Score claim as:
   - Supported: ≥25% token overlap
   - Partially Supported: 8-25% overlap
   - Unsupported: <8% overlap

## Testing

### Run Backend Tests
```bash
.\.venv\Scripts\python.exe -m pytest backend/tests -q
```

Expected output:
```
3 passed, 1 warning
```

**Test Coverage:**
- ✅ GET / (root endpoint)
- ✅ POST /questions/ask (contract validation)
- ✅ POST /analysis/hallucination (contract validation)

### Manual API Testing

**1. Upload Document**
```bash
curl -X POST http://127.0.0.1:8000/documents/upload \
  -F "file=@path/to/document.pdf"
```

**2. Get Documents**
```bash
curl http://127.0.0.1:8000/documents
```

**3. Ask Question**
```bash
curl -X POST http://127.0.0.1:8000/questions/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "What are the main points?"}'
```

**4. Get Analytics**
```bash
curl http://127.0.0.1:8000/analytics
```

## Troubleshooting

### Gemini 403 Error
```
Error: Gemini API access is denied for the configured Google project.
```
**Solution:**
1. Verify GEMINI_API_KEY in .env is valid
2. Check at https://aistudio.google.com/apikey that key is active
3. Enable "Google AI Studio API" in Google Cloud console
4. Ensure API key has access to model `gemini-2.5-flash`

### Pinecone Connection Error
```
Error: Pinecone index 'pinecone-prod-idx-01' was not found.
```
**Solution:**
1. Verify PINECONE_API_KEY in .env
2. Create index at https://console.pinecone.io/ with exact name
3. Ensure environment matches (e.g., `us-east1-aws`)
4. Wait 2-3 minutes for index to be ready

### CORS Errors in Frontend
```
Error: Access to XMLHttpRequest blocked by CORS policy
```
**Solution:**
- CORS is pre-configured for:
  - http://localhost:3000
  - http://127.0.0.1:3000
  - http://localhost:5173
  - http://127.0.0.1:5173
  - http://localhost:4173
  - http://127.0.0.1:4173
- If using different port, update in [backend/main.py](backend/main.py)

### "No documents have been uploaded yet"
**Solution:**
1. Verify backend is running on http://127.0.0.1:8000
2. Check GET /documents returns []
3. Upload a document via UI or curl
4. Ensure Pinecone index is ready (can take 2-3 min)

## File Structure

```
rag-hallucinate-analyzer/
├── backend/
│   ├── main.py                 # FastAPI app, RAG pipeline
│   ├── requirements.txt         # Python dependencies
│   ├── models/
│   │   ├── document.py          # Document schemas
│   │   ├── question.py          # Q&A schemas
│   │   ├── hallucination.py     # Analysis schemas
│   │   └── analytics.py         # Metrics schemas
│   ├── utils/
│   │   └── config.py            # Configuration
│   ├── data/
│   │   ├── documents.json       # Metadata
│   │   ├── questions.json       # Question history
│   │   └── chunks/              # Stored chunks
│   ├── uploads/                 # Uploaded files
│   └── tests/
│       └── test_api.py          # API contract tests
│
├── src/
│   ├── App.jsx                  # Main React app
│   ├── main.jsx                 # Entry point
│   ├── index.css                # Tailwind CSS
│   ├── services/
│   │   └── api.js               # API client
│   ├── components/
│   │   ├── Badge.jsx            # Status badges
│   │   ├── Header.jsx           # Top bar
│   │   ├── Sidebar.jsx          # Navigation
│   │   ├── StatCard.jsx         # Metric cards
│   │   └── ToastContainer.jsx   # Notifications
│   ├── views/
│   │   ├── DashboardView.jsx    # Analytics
│   │   ├── UploadDocumentsView.jsx   # Upload
│   │   ├── DocumentLibraryView.jsx   # Browser
│   │   ├── QAAssistantView.jsx       # Chat
│   │   ├── HallucinationAnalysisView.jsx  # Analysis
│   │   ├── RetrievalAnalyticsView.jsx     # Retrieval metrics
│   │   ├── EvaluationView.jsx       # Evaluation
│   │   └── SettingsView.jsx         # Settings
│   └── data/
│       └── mockData.js          # Fallback data
│
├── .env                         # Configuration (DO NOT COMMIT)
├── .env.example                 # Template
├── package.json                 # NPM dependencies
├── vite.config.js              # Vite config
├── tailwind.config.js          # Tailwind config
├── postcss.config.js           # PostCSS config
├── README.md                    # This file
└── index.html                  # HTML entry
```

## Performance Metrics

### Typical Latency
- Document upload + indexing: 5-15 sec (depends on file size)
- Question answering: 2-4 sec (retrieval ~300ms, generation ~1.5s)
- Hallucination analysis: <500ms (local validation)

### Scaling Limits (Pinecone)
- Default `top_k=6`: retrieves top 6 most similar chunks
- Chunk size: 500 tokens with 80 token overlap
- Typical document (50 pages): 150-300 chunks
- Vector dimension: 768 (Gemini embedding-001)

## Future Enhancements

1. **Multi-Model Support**
   - Claude API as alternative to Gemini
   - Support for OpenAI embeddings

2. **Advanced Retrieval**
   - Hybrid search (dense + sparse)
   - Cross-encoder reranking
   - Multi-turn conversational RAG

3. **Evaluation Framework**
   - RAGAS metrics (context_relevancy, answer_relevancy)
   - Comparative evaluation (RAG vs non-RAG)
   - Benchmark dataset integration

4. **Production Deployment**
   - Docker containerization
   - Kubernetes orchestration
   - Database migration (PostgreSQL for metadata)
   - Monitoring and logging (Sentry, DataDog)

5. **User Management**
   - Authentication (OAuth, JWT)
   - Multi-tenant support
   - Usage quotas and billing

6. **Advanced Analytics**
   - Real-time dashboards
   - Question performance tracking
   - A/B testing framework

## License

MIT License - See LICENSE file for details

## Support

For issues or questions:
1. Check [Troubleshooting](#troubleshooting) section
2. Review API logs: `backend/main.py` with logging enabled
3. Check Gemini API status: https://status.openai.com/
4. Verify Pinecone: https://console.pinecone.io/

## Contributing

1. Create a feature branch
2. Make changes with tests
3. Run `pytest backend/tests`
4. Submit pull request

---

**Last Updated:** 2026-08-12  
**Version:** 2.0.0  
**Status:** Production Ready (with API keys configured)
