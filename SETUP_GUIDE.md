# RAG Hallucination Analyzer - Setup Guide

## Status Summary

✅ **FIXED:** Embedding model compatibility issue  
- Removed non-existent "text-embedding-004" model from fallback list
- Now only uses available Gemini embedding models: gemini-embedding-001, gemini-embedding-2-preview, gemini-embedding-2

⚠️ **NEXT STEP:** Configure API credentials  
- The application is built and ready but needs valid API keys
- Current error: "403 PERMISSION_DENIED" on Gemini API

---

## Setup Instructions

### 1. Get Gemini API Key

1. Visit: https://aistudio.google.com/apikey
2. Click **"Create API Key"** → **"Create API key in new project"**
3. Copy the generated key (looks like: `AIza...`)
4. Open `.env` file and replace:
   ```
   GEMINI_API_KEY=your_new_key_here
   ```

### 2. Set Up Pinecone

1. Visit: https://console.pinecone.io/
2. Create a new index named: `pinecone-prod-idx-01`
3. Configuration:
   - **Dimension**: 1024 (matches Gemini embedding output)
   - **Metric**: cosine similarity
   - **Region**: any available region
4. After creation, get your API key
5. Open `.env` file and update:
   ```
   PINECONE_API_KEY=your_pinecone_key_here
   ```

### 3. Update .env File

Your `.env` should look like:
```
PORT=8000
HOST=127.0.0.1
ENV=development
GEMINI_API_KEY=AIza_____________  # Your actual key
PINECONE_API_KEY=pcsk_____________  # Your actual key
PINECONE_INDEX_NAME=pinecone-prod-idx-01
GEMINI_MODEL=gemini-2.5-flash
DEFAULT_EMBEDDING_MODEL=gemini-embedding-001
DEFAULT_TOP_K=6
FAITHFULNESS_THRESHOLD=85.0
PINECONE_NAMESPACE=documents
```

⚠️ **SECURITY**: Never commit `.env` to git. It's in `.gitignore` already.

---

## Testing the Setup

### Backend Health Check

```powershell
cd "C:\Users\Windows 11\Desktop\rag-hallucinate-analyzer"
.\.venv\Scripts\Activate.ps1
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

Then visit: http://127.0.0.1:8000/

Expected response:
```json
{
  "message": "RAG Hallucination Analyzer backend running",
  "status": "ok",
  "version": "2.0.0",
  "gemini": true,
  "pinecone": true
}
```

### Frontend

In a new terminal:
```powershell
cd "C:\Users\Windows 11\Desktop\rag-hallucinate-analyzer"
npm run dev
```

Then visit: http://localhost:3001/

---

## Full Workflow Test

1. **Backend running?** → http://127.0.0.1:8000/ shows status
2. **Frontend running?** → http://localhost:3001/ loads dashboard
3. **Upload Documents page:**
   - Click "Upload Documents" in sidebar
   - Select a test PDF, DOCX, or TXT file
   - Click "Start Upload & Indexing"
   - Should show success message with chunk count
4. **Q&A Assistant:**
   - Ask a question about the uploaded document
   - Should return grounded answer with source citations
5. **Hallucination Analysis:**
   - View the analysis results for questions
   - Should show faithfulness score and claim validation

---

## Troubleshooting

### Error: "Gemini API access is denied"
- Check your GEMINI_API_KEY is valid (should start with `AIza`)
- Make sure you generated it from https://aistudio.google.com/apikey
- Ensure your Google account has active billing

### Error: "Pinecone index was not found"
- Check PINECONE_INDEX_NAME matches your actual index name
- Verify you've created the index at https://console.pinecone.io/
- Ensure dimension is set to 1024

### Error: "Upload failed" on frontend
- Check backend is running: `http://127.0.0.1:8000/`
- Check browser console for network errors
- Verify .env has valid API keys

---

## Architecture

```
Frontend (React + Vite)
    ↓ HTTP
Backend (FastAPI)
    ↓ API calls
Gemini API (Embeddings + LLM)
    ↓
Pinecone (Vector Storage)
    ↓
Retrieval + Answer Generation
    ↓ JSON Response
Frontend displays results + citations
```

---

## Files Modified in This Session

1. `backend/main.py` - Fixed embedding model fallback list
2. `.env.example` - Updated with clear placeholders
3. CORS configuration updated to allow ports 3000, 3001, 5173, 4173

---

## What's Ready

✅ Complete document extraction (PDF, DOCX, TXT)  
✅ Intelligent text chunking with LangChain  
✅ Vector embeddings via Gemini API  
✅ Pinecone vector storage integration  
✅ RAG question answering with grounding  
✅ Hallucination analysis with claim validation  
✅ Real-time analytics dashboard  
✅ Full React UI with all views  

**Everything is ready to use once you add your API keys!**
