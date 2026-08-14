from pydantic import BaseModel, Field
from typing import List, Optional

class ClaimAnalysis(BaseModel):
    id: str
    claimText: str
    status: str  # Supported, Unsupported, Contradicted
    confidence: float
    matchedChunkId: str
    sourceQuote: str
    explanation: str

class GroundingContextChunk(BaseModel):
    chunkId: str
    text: str
    similarity: float

class HallucinationMetrics(BaseModel):
    faithfulnessScore: float
    hallucinationScore: float
    contextRecall: float
    contextPrecision: float
    verdict: str
    riskLevel: str

class HallucinationAnalysisRequest(BaseModel):
    queryId: Optional[str] = "q-304"
    question: Optional[str] = None
    generatedAnswer: Optional[str] = None
    targetDocument: Optional[str] = None

class HallucinationAnalysisResponse(BaseModel):
    queryId: str
    query: str
    targetDocument: str
    generatedAnswer: str
    metrics: HallucinationMetrics
    claims: List[ClaimAnalysis]
    retrievedContext: List[GroundingContextChunk]
