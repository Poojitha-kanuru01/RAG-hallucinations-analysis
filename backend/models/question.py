from pydantic import BaseModel, Field
from typing import List, Optional

class CitationItem(BaseModel):
    id: str
    chunkId: str
    docName: str
    text: str
    similarity: float

class QuestionRequest(BaseModel):
    question: str
    mode: Optional[str] = "Strict Grounded"
    topK: Optional[int] = 6
    targetDocumentId: Optional[str] = None

class QuestionResponse(BaseModel):
    id: str
    question: str
    timestamp: str
    document: str
    answer: str
    faithfulnessScore: float
    hallucinationRisk: str  # Low, Medium, High
    verdict: str  # Supported, Unsupported Claim Detected, Contradicted
    similarityScore: float
    chunksRetrieved: int
    citations: List[CitationItem]

class QuestionHistoryResponse(BaseModel):
    total: int
    questions: List[QuestionResponse]
