from pydantic import BaseModel, Field
from typing import Optional, List


class SearchRequest(BaseModel):
    """Request model for semantic/text search."""
    query: str = Field(..., min_length=1, max_length=500, description="Search query text")
    limit: int = Field(default=20, ge=1, le=100, description="Maximum results to return")
    search_type: str = Field(default="text", description="Search type: text, keyword, or semantic")


class SearchResult(BaseModel):
    """Individual search result."""
    component_id: int
    title: str
    description: Optional[str] = None
    keywords: List[str] = []
    score: float = 0.0
    match_type: str = "text"


class SearchResponse(BaseModel):
    """Aggregated search response."""
    query: str
    total_results: int
    results: List[SearchResult]
    search_type: str
