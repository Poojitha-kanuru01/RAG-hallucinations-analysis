from pydantic import BaseModel, Field
from typing import List, Optional

class ChunkInfo(BaseModel):
    id: str
    section: str
    startChar: int
    endChar: int
    tokens: int
    vectorId: str
    similarityScore: float
    hasHallucinationAlert: bool = False
    text: str
    embeddingSample: Optional[str] = None

class DocumentItem(BaseModel):
    id: str
    name: str
    type: str
    size: str
    uploadDate: str
    status: str  # Indexed, Processing, Error
    chunks: int
    tokens: int
    vectorIndex: str
    category: str
    author: str
    summary: str
    contentSnippet: str
    chunkDetails: Optional[List[ChunkInfo]] = None

class DocumentUploadResponse(BaseModel):
    success: bool
    document: DocumentItem
    message: str

class DocumentListResponse(BaseModel):
    total: int
    documents: List[DocumentItem]
