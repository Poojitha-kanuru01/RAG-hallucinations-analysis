from pydantic import BaseModel, Field
from typing import List, Optional, Dict

class TopKChunkItem(BaseModel):
    rank: int
    chunkId: str
    docName: str
    denseSimilarity: float
    sparseScore: float
    hybridRRF: float
    rerankScore: float
    isRelevant: bool
    latencyMs: int
    content: str

class LatencyBreakdown(BaseModel):
    hnswSearchMs: int
    sparseKeywordMs: int
    hybridRrfMs: int
    cohereRerankMs: int
    totalRetrievalMs: int

class RerankerImpact(BaseModel):
    precisionAt1Before: float
    precisionAt1After: float
    ndcgAt5Before: float
    ndcgAt5After: float

class AnalyticsOverview(BaseModel):
    totalDocuments: int
    questionsAsked: int
    avgFaithfulness: float
    hallucinationRate: float
    retrievalAccuracy: float
    totalChunks: int
    avgLatencyMs: int

class AnalyticsResponse(BaseModel):
    overview: AnalyticsOverview
    selectedQuery: str
    topKChunks: List[TopKChunkItem]
    latencyBreakdown: LatencyBreakdown
    rerankerImpact: RerankerImpact
