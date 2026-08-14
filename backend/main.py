from __future__ import annotations

import json
import os
import re
import shutil
import uuid
from datetime import datetime
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from docx import Document
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pinecone import Pinecone
from pydantic import BaseModel, Field
from pypdf import PdfReader

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent

load_dotenv(BASE_DIR / ".env", override=True)
load_dotenv(ROOT_DIR / ".env", override=False)

def get_env_setting(key: str, default: str = "") -> str:
    val = os.getenv(key, "").strip()
    if not val and (BASE_DIR / ".env").exists():
        from dotenv import dotenv_values
        backend_vals = dotenv_values(BASE_DIR / ".env")
        val = (backend_vals.get(key) or "").strip()
    return val or default

GEMINI_API_KEY = get_env_setting("GEMINI_API_KEY", "")
GEMINI_MODEL = get_env_setting("GEMINI_MODEL", "gemini-2.5-flash")
DEFAULT_EMBEDDING_MODEL = get_env_setting("DEFAULT_EMBEDDING_MODEL", "gemini-embedding-001")
PINECONE_API_KEY = get_env_setting("PINECONE_API_KEY", "")
PINECONE_INDEX_NAME = get_env_setting("PINECONE_INDEX_NAME", "pinecone-prod-idx-01")
DEFAULT_TOP_K = int(get_env_setting("DEFAULT_TOP_K", "6"))
FAITHFULNESS_THRESHOLD = float(get_env_setting("FAITHFULNESS_THRESHOLD", "85.0"))
PINECONE_NAMESPACE = get_env_setting("PINECONE_NAMESPACE", "documents")
HOST = get_env_setting("HOST", "127.0.0.1")
PORT = int(get_env_setting("PORT", "8000"))

UPLOAD_DIR = BASE_DIR / "uploads"
DATA_DIR = BASE_DIR / "data"
DOCUMENTS_FILE = DATA_DIR / "documents.json"
QUESTIONS_FILE = DATA_DIR / "questions.json"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
DATA_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}

app = FastAPI(title="RAG Hallucination Analyzer API", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3002",
        "http://localhost:3003",
        "http://127.0.0.1:3003",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def load_json_file(path: Path, default):
    if not path.exists():
        return default
    try:
        with open(path, "r", encoding="utf-8") as handle:
            data = json.load(handle)
        return data if data is not None else default
    except (json.JSONDecodeError, OSError):
        return default


def save_json_file(path: Path, payload):
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(payload, handle, indent=2, ensure_ascii=False)


def load_documents():
    return load_json_file(DOCUMENTS_FILE, [])


def save_documents(documents):
    save_json_file(DOCUMENTS_FILE, documents)


def load_questions():
    return load_json_file(QUESTIONS_FILE, [])


def save_questions(questions):
    save_json_file(QUESTIONS_FILE, questions)


class Source(BaseModel):
    document_id: str
    document_name: str
    chunk_index: int
    score: float
    text: str


class QuestionRequest(BaseModel):
    question: str = Field(..., min_length=1)


class QuestionResponse(BaseModel):
    question: str
    answer: str
    sources: list[Source] = Field(default_factory=list)


class Claim(BaseModel):
    claim: str
    status: Literal["supported", "unsupported", "partially_supported"]
    evidence: str


class HallucinationAnalysisRequest(BaseModel):
    question: str = ""
    answer: str = Field(..., min_length=1)
    sources: list[Source] = Field(default_factory=list)


class HallucinationAnalysisResponse(BaseModel):
    hallucination_score: float
    faithfulness_score: float
    overall_verdict: str
    claims: list[Claim] = Field(default_factory=list)


class AnalyticsResponse(BaseModel):
    total_documents: int
    questions_asked: int
    avg_faithfulness: float
    hallucination_rate: float
    retrieval_accuracy: float
    total_chunks: int = 0
    faithfulness_threshold: float = FAITHFULNESS_THRESHOLD


gemini_client = None
pinecone_service = None


class PineconeService:
    def __init__(self):
        self.api_key = PINECONE_API_KEY
        self.index_name = PINECONE_INDEX_NAME
        self.namespace = PINECONE_NAMESPACE
        self.client = None
        self.index = None
        self._initialize()

    def _initialize(self):
        if not self.api_key:
            return
        try:
            self.client = Pinecone(api_key=self.api_key)
            available = self._get_index_names()
            if not available:
                raise RuntimeError("No Pinecone indexes are available for this API key.")
            if self.index_name not in available:
                raise RuntimeError(
                    f"Pinecone index '{self.index_name}' was not found. Available indexes: {', '.join(available)}"
                )
            self.index = self.client.Index(self.index_name)
        except Exception as exc:
            raise RuntimeError(f"Failed to initialize Pinecone: {exc}") from exc

    def _get_index_names(self):
        if self.client is None:
            return []
        try:
            response = self.client.list_indexes()
        except Exception:
            return []

        items = []
        if isinstance(response, dict):
            items = response.get("indexes", [])
        elif hasattr(response, "indexes"):
            items = response.indexes
        elif isinstance(response, list):
            items = response

        names = []
        for item in items:
            if isinstance(item, dict):
                name = item.get("name")
            elif hasattr(item, "name"):
                name = getattr(item, "name")
            else:
                name = str(item)
            if name:
                names.append(str(name))
        return names

    def ensure_ready(self):
        if self.index is None:
            raise HTTPException(
                status_code=503,
                detail="Pinecone is not configured or the configured index is unavailable.",
            )

    def upsert_vectors(self, vectors):
        self.ensure_ready()
        try:
            self.index.upsert(vectors=vectors, namespace=self.namespace)
        except Exception as exc:
            raise HTTPException(status_code=500, detail=f"Pinecone upsert failed: {exc}") from exc

    def delete_by_document(self, document_id: str, chunk_count: int):
        if self.index is None:
            return
        ids = [f"{document_id}#{index}" for index in range(chunk_count)]
        if not ids:
            return
        try:
            self.index.delete(ids=ids, namespace=self.namespace)
        except Exception:
            pass

    def query(self, vector: list[float], top_k: int):
        self.ensure_ready()
        try:
            response = self.index.query(
                vector=vector,
                top_k=top_k,
                include_metadata=True,
                namespace=self.namespace,
            )
        except Exception as exc:
            raise HTTPException(status_code=500, detail=f"Pinecone search failed: {exc}") from exc

        matches = []
        if isinstance(response, dict):
            matches = response.get("matches", [])
        elif hasattr(response, "matches"):
            matches = response.matches
        elif isinstance(response, list):
            matches = response

        results = []
        for match in matches:
            item = match
            if hasattr(match, "metadata"):
                metadata = match.metadata or {}
            elif isinstance(match, dict):
                metadata = match.get("metadata", {})
            else:
                metadata = {}

            if hasattr(match, "score"):
                score = match.score
            elif isinstance(match, dict):
                score = match.get("score", 0.0)
            else:
                score = 0.0

            if hasattr(metadata, "get"):
                document_id = metadata.get("document_id", "")
                document_name = metadata.get("document_name", "Unknown document")
                chunk_index = metadata.get("chunk_index", 0)
                text = metadata.get("text", "")
            else:
                document_id = getattr(metadata, "document_id", "")
                document_name = getattr(metadata, "document_name", "Unknown document")
                chunk_index = getattr(metadata, "chunk_index", 0)
                text = getattr(metadata, "text", "")

            results.append(
                {
                    "document_id": str(document_id),
                    "document_name": str(document_name),
                    "chunk_index": int(chunk_index),
                    "score": round(float(score), 4),
                    "text": str(text),
                }
            )
        return results


def initialize_clients():
    global gemini_client, pinecone_service
    if GEMINI_API_KEY:
        gemini_client = genai.Client(api_key=GEMINI_API_KEY)
    if PINECONE_API_KEY:
        try:
            pinecone_service = PineconeService()
        except RuntimeError:
            pinecone_service = None


initialize_clients()


def require_gemini():
    if gemini_client is None:
        raise HTTPException(
            status_code=503,
            detail="Gemini is not configured. Add GEMINI_API_KEY to your environment.",
        )


def require_pinecone():
    if pinecone_service is None or pinecone_service.index is None:
        raise HTTPException(
            status_code=503,
            detail="Pinecone is not configured. Check PINECONE_API_KEY and PINECONE_INDEX_NAME.",
        )


def extract_text(file_path: Path) -> str:
    extension = file_path.suffix.lower()
    if extension == ".txt":
        try:
            return file_path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            return ""
    if extension == ".docx":
        try:
            doc = Document(str(file_path))
            paragraphs = [paragraph.text.strip() for paragraph in doc.paragraphs if paragraph.text and paragraph.text.strip()]
            return "\n".join(paragraphs)
        except Exception:
            return ""
    if extension == ".pdf":
        try:
            reader = PdfReader(str(file_path))
            pages = []
            for page in reader.pages:
                text = page.extract_text()
                if text:
                    pages.append(text)
            return "\n".join(pages)
        except Exception:
            return ""
    return ""


def clean_text(text: str) -> str:
    if not text:
        return ""
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n\s*\n+", "\n\n", text)
    return text.strip()


def create_chunks(text: str):
    if not text:
        return []
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=80,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    chunks = splitter.split_text(text)
    return [chunk.strip() for chunk in chunks if chunk.strip()]


def get_chunk_file(document_id: str) -> Path:
    return DATA_DIR / f"{document_id}_chunks.json"


def save_chunks(document_id: str, chunks):
    with open(get_chunk_file(document_id), "w", encoding="utf-8") as handle:
        json.dump(chunks, handle, indent=2, ensure_ascii=False)


def load_chunks(document_id: str):
    chunk_file = get_chunk_file(document_id)
    if not chunk_file.exists():
        return []
    try:
        with open(chunk_file, "r", encoding="utf-8") as handle:
            return json.load(handle)
    except (json.JSONDecodeError, OSError):
        return []


def format_gemini_error(exc: Exception, operation: str) -> str:
    message = str(exc).lower()

    if any(token in message for token in ["permission_denied", "access is denied", "forbidden", "403", "denied access"]):
        return (
            "Gemini API access is denied for the configured Google project. "
            "Check the API key, Google Cloud project permissions, and model access."
        )
    if any(token in message for token in ["quota", "rate limit", "429", "too many requests"]):
        return "Gemini API quota or rate limit has been exceeded for the configured project."
    if any(token in message for token in ["unauthorized", "invalid api key", "authentication", "api key"]):
        return "Gemini API key is invalid or unauthorized. Check GEMINI_API_KEY."
    if any(token in message for token in ["model not found", "unsupported model", "not found", "unknown model"]):
        return f"Gemini model is unavailable for {operation}. Check GEMINI_MODEL and DEFAULT_EMBEDDING_MODEL."
    if any(token in message for token in ["network", "timeout", "connection", "temporarily unavailable"]):
        return "Gemini request failed due to a network or service availability issue."
    if operation == "embedding":
        return f"Embedding failed: {exc}"
    return f"Gemini {operation} failed: {exc}"


def embed_text(text: str, model_name: str | None = None) -> list[float]:
    if not text or not text.strip():
        return []
    embeddings = embed_texts([text], model_name=model_name)
    return embeddings[0] if embeddings else []


def embed_texts(texts: list[str], model_name: str | None = None) -> list[list[float]]:
    if not texts:
        print("[EMBED] Input texts list is empty, returning []")
        return []
    
    print(f"[EMBED] Starting batch embed of {len(texts)} texts with model={model_name}")
    
    # Validate input texts
    for i, text in enumerate(texts):
        if not text or not text.strip():
            print(f"[EMBED WARNING] Text {i} is empty/whitespace: '{text}'")
    
    require_gemini()
    models_to_try = []
    if model_name:
        models_to_try.append(model_name.strip())
    if DEFAULT_EMBEDDING_MODEL and DEFAULT_EMBEDDING_MODEL not in models_to_try:
        models_to_try.append(DEFAULT_EMBEDDING_MODEL)
    for fallback in ["gemini-embedding-001", "gemini-embedding-2-preview", "gemini-embedding-2"]:
        if fallback not in models_to_try:
            models_to_try.append(fallback)

    last_exc = None
    for target_model in models_to_try:
        try:
            print(f"[EMBED] Trying model: {target_model}")
            # Embed without requesting specific output_dimensionality
            # Gemini returns 3072-dimensional embeddings
            response = gemini_client.models.embed_content(
                model=target_model, 
                contents=texts
            )

            print(f"[EMBED] Response type: {type(response).__name__}")
            
            if isinstance(response, dict):
                embeddings = response.get("embeddings", [])
                print(f"[EMBED] Parsed {len(embeddings)} embeddings from dict response")
            else:
                embeddings = getattr(response, "embeddings", []) or []
                print(f"[EMBED] Parsed {len(embeddings)} embeddings from object response")
            
            result = []
            for item_idx, item in enumerate(embeddings):
                values = None
                if isinstance(item, dict):
                    values = item.get("values") or item.get("embedding")
                    source = "dict"
                else:
                    values = getattr(item, "values", None)
                    if values is None:
                        values = getattr(item, "embedding", None)
                    source = "object"
                
                if values is not None:
                    vec = list(values)
                    dim = len(vec)
                    result.append(vec)
                    print(f"[EMBED]   Item {item_idx}: extracted {dim}-dim vector from {source}")
                else:
                    print(f"[EMBED]   Item {item_idx}: ERROR - could not extract values from {source}")
            
            if not result and hasattr(response, "data"):
                print(f"[EMBED] No embeddings from main parse, trying response.data...")
                for item_idx, item in enumerate(response.data):
                    values = getattr(item, "embedding", None)
                    if values is not None:
                        vec = list(values)
                        dim = len(vec)
                        result.append(vec)
                        print(f"[EMBED]   Data item {item_idx}: extracted {dim}-dim vector")

            print(f"[EMBED] Result: {len(result)} embeddings from {len(texts)} texts")
            if result:
                print(f"[EMBED] SUCCESS: Returning {len(result)} embeddings")
                # Validate result count matches input count
                if len(result) != len(texts):
                    print(f"[EMBED] WARNING: Result count {len(result)} != input count {len(texts)}")
                return result
            else:
                print(f"[EMBED] FAILED: Got no embeddings for {len(texts)} texts")
        except Exception as exc:
            print(f"[EMBED] Exception with {target_model}: {exc}")
            import traceback
            traceback.print_exc()
            last_exc = exc
            continue

    print(f"[EMBED] FAILED: All models exhausted, last error: {last_exc}")
    detail = format_gemini_error(last_exc or Exception("Embedding failed"), "embedding")
    status_code = 403 if "denied" in detail.lower() else 502
    raise HTTPException(status_code=status_code, detail=detail) from last_exc


def build_context(results):
    context_parts = []
    for result in results:
        context_parts.append(
            "\n\n".join(
                [
                    f"DOCUMENT: {result['document_name']}",
                    f"CHUNK: {result['chunk_index']}",
                    f"CONTENT: {result['text']}",
                ]
            )
        )
    return "\n\n----------------\n\n".join(context_parts)


def extract_response_text(response) -> str:
    if response is None:
        return ""
    if isinstance(response, dict):
        text = response.get("text")
        if text:
            return str(text).strip()
    text = getattr(response, "text", None)
    if text:
        return str(text).strip()
    try:
        candidates = getattr(response, "candidates", None) or []
        if candidates:
            content = getattr(candidates[0], "content", None)
            if content is not None:
                parts = getattr(content, "parts", None) or []
                if parts:
                    first_part = getattr(parts[0], "text", None)
                    if first_part:
                        return str(first_part).strip()
    except Exception:
        pass
    return ""


def generate_with_gemini(prompt: str) -> str:
    require_gemini()
    models_to_try = [GEMINI_MODEL]
    for fallback in ["gemini-2.5-flash", "gemini-flash-latest", "gemini-3.5-flash", "gemini-3.6-flash", "gemini-2.5-pro"]:
        if fallback not in models_to_try:
            models_to_try.append(fallback)

    last_exc = None
    for model_name in models_to_try:
        try:
            response = gemini_client.models.generate_content(model=model_name, contents=prompt)
            text = extract_response_text(response)
            if text:
                return text.strip()
        except Exception as exc:
            last_exc = exc
            continue

    detail = format_gemini_error(last_exc or Exception("Generation failed"), "generation")
    status_code = 403 if "denied" in detail.lower() else 502
    raise HTTPException(status_code=status_code, detail=detail) from last_exc


def generate_rag_answer(question: str, results):
    context = build_context(results)
    prompt = f"""
You are a document-grounded RAG assistant.

Answer the user's question using only the supplied context.
Do not use outside knowledge.
If the answer cannot be found, say exactly:
'I could not find this information in the uploaded documents.'

Context:
{context}

Question:
{question}

Answer:
"""
    return generate_with_gemini(prompt)


def _normalize_claim_status(status: str) -> Literal["supported", "unsupported", "partially_supported"]:
    normalized = (status or "").lower().replace(" ", "_")
    if normalized in {"supported", "support"}:
        return "supported"
    if normalized in {"partially_supported", "partially-supported", "partial", "partial_support"}:
        return "partially_supported"
    return "unsupported"


def _split_claims(answer: str):
    answer = answer.strip()
    if not answer:
        return []
    if answer.lower().startswith("i could not find") or "could not find this information" in answer.lower():
        return []
    parts = [part.strip() for part in re.split(r"(?<=[.!?])\s+", answer) if part.strip()]
    return parts or [answer]


def _score_claim(sentence: str, source_texts: list[str]):
    sentence_lower = sentence.lower()
    if sentence_lower.startswith("i could not find") or "could not find this information" in sentence_lower:
        return "supported", "No relevant information was found in the uploaded documents.", 1.0

    best_match = ""
    best_overlap = 0.0
    sentence_tokens = set(sentence_lower.split())
    for source in source_texts:
        source_tokens = set(source.lower().split())
        overlap = len(sentence_tokens & source_tokens) / max(len(sentence_tokens), 1)
        if overlap > best_overlap:
            best_overlap = overlap
            best_match = source

    if best_match and best_overlap >= 0.25:
        return "supported", best_match, best_overlap
    if best_match and best_overlap >= 0.08:
        return "partially_supported", best_match, best_overlap
    return "unsupported", "No supporting evidence found in the retrieved sources.", best_overlap


def analyze_hallucination(question: str, answer: str, sources: list[Source]):
    if not answer or not answer.strip():
        raise HTTPException(status_code=400, detail="Answer is required.")

    if not sources:
        return {
            "hallucination_score": 100.0,
            "faithfulness_score": 0.0,
            "overall_verdict": "POTENTIAL_HALLUCINATION",
            "claims": [
                {
                    "claim": "No supporting source context was provided.",
                    "status": "unsupported",
                    "evidence": "No source context was available for validation.",
                }
            ],
        }

    source_texts = [source.text for source in sources if source.text]
    sentence_claims = _split_claims(answer)
    if not sentence_claims:
        return {
            "hallucination_score": 0.0,
            "faithfulness_score": 0.0,
            "overall_verdict": "NO_FACTUAL_CLAIMS",
            "claims": [],
        }

    claims = []
    for sentence in sentence_claims:
        status, evidence, _ = _score_claim(sentence, source_texts)
        claims.append(
            {
                "claim": sentence,
                "status": _normalize_claim_status(status),
                "evidence": evidence[:500] if evidence else "No supporting evidence found.",
            }
        )

    total_claims = len(claims)
    supported = sum(1 for claim in claims if claim["status"] == "supported")
    partial = sum(1 for claim in claims if claim["status"] == "partially_supported")
    faithfulness = ((supported + (partial * 0.5)) / total_claims) * 100.0
    hallucination = max(0.0, 100.0 - faithfulness)
    verdict = "FAITHFUL" if faithfulness >= FAITHFULNESS_THRESHOLD else "POTENTIAL_HALLUCINATION"
    return {
        "hallucination_score": round(hallucination, 2),
        "faithfulness_score": round(faithfulness, 2),
        "overall_verdict": verdict,
        "claims": claims,
    }


@app.get("/")
def root():
    return {
        "message": "RAG Hallucination Analyzer backend running",
        "status": "ok",
        "version": "2.0.0",
        "gemini": bool(gemini_client),
        "pinecone": bool(pinecone_service and pinecone_service.index),
    }


@app.post("/documents/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided.")

    extension = Path(file.filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Only PDF, DOCX, and TXT files are supported.")

    document_id = str(uuid.uuid4())
    safe_filename = Path(file.filename).name
    stored_filename = f"{document_id}{extension}"
    file_path = UPLOAD_DIR / stored_filename
    
    print(f"\n[UPLOAD] Starting upload: {safe_filename} (id={document_id})")

    try:
        with open(file_path, "wb") as handle:
            shutil.copyfileobj(file.file, handle)
    except OSError as exc:
        raise HTTPException(status_code=500, detail=f"Could not save document: {exc}") from exc

    raw_text = extract_text(file_path)
    text = clean_text(raw_text)
    if not text:
        if file_path.exists():
            file_path.unlink()
        raise HTTPException(status_code=400, detail="Could not extract text from the document.")
    
    print(f"[UPLOAD] Extracted text: {len(raw_text)} chars -> {len(text)} chars after cleaning")

    chunks = create_chunks(text)
    if not chunks:
        if file_path.exists():
            file_path.unlink()
        raise HTTPException(status_code=400, detail="No usable chunks could be created from the document.")
    
    print(f"[UPLOAD] Created chunks: {len(chunks)} chunks")
    for i, chunk in enumerate(chunks):
        print(f"[UPLOAD]   Chunk {i+1}: {len(chunk)} chars")

    try:
        embeddings = embed_texts(chunks)
        print(f"[UPLOAD] Received embeddings: {len(embeddings)} embeddings")
        
        if len(embeddings) != len(chunks):
            print(f"[UPLOAD] ERROR: Embedding count mismatch! {len(chunks)} chunks != {len(embeddings)} embeddings")
            raise ValueError(f"Embedding count did not match chunk count. Got {len(embeddings)} embeddings for {len(chunks)} chunks.")
        
        print(f"[UPLOAD] Embedding count validation: PASS")
        
        vectors = []
        for chunk_index, chunk in enumerate(chunks):
            if chunk_index >= len(embeddings):
                print(f"[UPLOAD] ERROR: Embedding {chunk_index} out of range! Only have {len(embeddings)} embeddings")
                raise ValueError(f"Embedding index {chunk_index} out of range")
            
            embedding = embeddings[chunk_index]
            if not isinstance(embedding, list):
                print(f"[UPLOAD] ERROR: Embedding {chunk_index} is not a list: {type(embedding)}")
                raise ValueError(f"Embedding {chunk_index} is invalid type {type(embedding)}")
            
            embedding_dim = len(embedding)
            print(f"[UPLOAD] Vector {chunk_index}: embedding_dim={embedding_dim}")
            
            vectors.append(
                {
                    "id": f"{document_id}#{chunk_index}",
                    "values": embedding,
                    "metadata": {
                        "document_id": document_id,
                        "document_name": safe_filename,
                        "chunk_index": chunk_index,
                        "text": chunk,
                        "file_type": extension.replace(".", "").upper(),
                    },
                }
            )
        
        print(f"[UPLOAD] Prepared {len(vectors)} Pinecone vectors")
        
        require_pinecone()
        pinecone_service.upsert_vectors(vectors)
        print(f"[UPLOAD] Upserted vectors to Pinecone")
    except HTTPException:
        raise
    except Exception as exc:
        print(f"[UPLOAD] ERROR during indexing: {exc}")
        import traceback
        traceback.print_exc()
        if file_path.exists():
            file_path.unlink()
        chunk_file = get_chunk_file(document_id)
        if chunk_file.exists():
            chunk_file.unlink()
        raise HTTPException(status_code=500, detail=f"Document indexing failed: {exc}") from exc

    try:
        save_chunks(document_id, chunks)
    except OSError as exc:
        if file_path.exists():
            file_path.unlink()
        raise HTTPException(status_code=500, detail=f"Could not save local chunk metadata: {exc}") from exc

    documents = load_documents()
    document = {
        "id": document_id,
        "name": safe_filename,
        "filename": safe_filename,
        "stored_filename": stored_filename,
        "file_type": extension.replace(".", "").upper(),
        "size": file_path.stat().st_size,
        "status": "processed",
        "uploaded_at": datetime.now().isoformat(),
        "chunks": len(chunks),
        "text_length": len(text),
    }
    documents.append(document)
    save_documents(documents)
    
    print(f"[UPLOAD] SUCCESS: {len(chunks)} chunks indexed in {len(vectors)} vectors")
    
    return {"success": True, "message": "Document uploaded, processed and indexed successfully.", "document": document}


@app.get("/documents")
def get_documents():
    documents = load_documents()
    return {"documents": documents, "total": len(documents)}


@app.get("/documents/{document_id}")
def get_document(document_id: str):
    for document in load_documents():
        if document["id"] == document_id:
            return document
    raise HTTPException(status_code=404, detail="Document not found.")


@app.get("/documents/{document_id}/chunks")
def get_document_chunks(document_id: str):
    document = next((doc for doc in load_documents() if doc["id"] == document_id), None)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found.")
    chunks = load_chunks(document_id)
    return {"document_id": document_id, "document_name": document["name"], "chunks": chunks, "total": len(chunks)}


@app.delete("/documents/{document_id}")
def delete_document(document_id: str):
    documents = load_documents()
    document = next((doc for doc in documents if doc["id"] == document_id), None)
    if document is None:
        raise HTTPException(status_code=404, detail="Document not found.")

    try:
        pinecone_service.delete_by_document(document_id, document.get("chunks", 0))
    except Exception:
        pass

    file_path = UPLOAD_DIR / document["stored_filename"]
    if file_path.exists():
        file_path.unlink()

    chunk_file = get_chunk_file(document_id)
    if chunk_file.exists():
        chunk_file.unlink()

    updated_documents = [doc for doc in documents if doc["id"] != document_id]
    save_documents(updated_documents)
    return {"success": True, "message": "Document deleted successfully."}


@app.post("/questions/ask", response_model=QuestionResponse)
async def ask_question(request: QuestionRequest):
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question is required.")

    documents = load_documents()
    if not documents:
        return QuestionResponse(question=question, answer="No documents have been uploaded yet.", sources=[])

    require_pinecone()
    query_vector = embed_text(question)
    if not query_vector:
        raise HTTPException(status_code=502, detail="Embedding generation failed for the question.")

    results = pinecone_service.query(query_vector, top_k=DEFAULT_TOP_K)
    if not results:
        answer = "I could not find this information in the uploaded documents."
        questions = load_questions()
        questions.append(
            {
                "id": str(uuid.uuid4()),
                "question": question,
                "answer": answer,
                "created_at": datetime.now().isoformat(),
                "sources": [],
                "faithfulness_score": 0.0,
                "hallucination_score": 100.0,
                "verdict": "POTENTIAL_HALLUCINATION",
            }
        )
        save_questions(questions)
        return QuestionResponse(question=question, answer=answer, sources=[])

    answer = generate_rag_answer(question, results)
    source_payload = [
        Source(
            document_id=result["document_id"],
            document_name=result["document_name"],
            chunk_index=result["chunk_index"],
            score=result["score"],
            text=result["text"],
        )
        for result in results
    ]

    analysis = analyze_hallucination(question, answer, source_payload)
    questions = load_questions()
    questions.append(
        {
            "id": str(uuid.uuid4()),
            "question": question,
            "answer": answer,
            "created_at": datetime.now().isoformat(),
            "sources": [source.model_dump() for source in source_payload],
            "faithfulness_score": analysis["faithfulness_score"],
            "hallucination_score": analysis["hallucination_score"],
            "verdict": analysis["overall_verdict"],
        }
    )
    save_questions(questions)

    return QuestionResponse(question=question, answer=answer, sources=source_payload)


@app.post("/analysis/hallucination", response_model=HallucinationAnalysisResponse)
async def hallucination_analysis(request: HallucinationAnalysisRequest):
    if not request.answer.strip():
        raise HTTPException(status_code=400, detail="Answer is required.")

    analysis = analyze_hallucination(request.question, request.answer, request.sources)
    return HallucinationAnalysisResponse(
        hallucination_score=analysis["hallucination_score"],
        faithfulness_score=analysis["faithfulness_score"],
        overall_verdict=analysis["overall_verdict"],
        claims=[Claim(claim=item["claim"], status=item["status"], evidence=item["evidence"]) for item in analysis["claims"]],
    )


@app.get("/analytics", response_model=AnalyticsResponse)
def analytics():
    documents = load_documents()
    questions = load_questions()
    total_documents = len(documents)
    total_chunks = sum(int(doc.get("chunks", 0)) for doc in documents)

    if questions:
        avg_faithfulness = round(
            sum(float(item.get("faithfulness_score", 0.0)) for item in questions) / len(questions),
            2,
        )
        hallucination_rate = round(
            (sum(1 for item in questions if float(item.get("hallucination_score", 0.0)) > 0) / len(questions)) * 100,
            2,
        )
        retrieval_accuracy = round(
            (sum(1 for item in questions if len(item.get("sources", [])) > 0) / len(questions)) * 100,
            2,
        )
    else:
        avg_faithfulness = 0.0
        hallucination_rate = 0.0
        retrieval_accuracy = 0.0

    return AnalyticsResponse(
        total_documents=total_documents,
        questions_asked=len(questions),
        avg_faithfulness=avg_faithfulness,
        hallucination_rate=hallucination_rate,
        retrieval_accuracy=retrieval_accuracy,
        total_chunks=total_chunks,
        faithfulness_threshold=FAITHFULNESS_THRESHOLD,
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host=HOST, port=PORT, reload=True)
