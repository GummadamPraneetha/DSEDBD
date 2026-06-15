from fastapi import APIRouter
from models.search import SearchRequest, SearchResponse, SearchResult
from services.search_service import (
    text_search_components,
    keyword_search_components,
    log_search_usage,
)

router = APIRouter(prefix="/api/search", tags=["Search"])


@router.post("", response_model=SearchResponse)
async def search_components(request: SearchRequest):
    """
    Search components using MongoDB text search or keyword matching.

    Search types:
    - **text**: Full-text search across titles, descriptions, and guides
    - **keyword**: Match by keyword tags
    """
    if request.search_type == "keyword":
        # Split query into keywords
        keywords = [k.strip().lower() for k in request.query.split(",")]
        raw_results = keyword_search_components(keywords, request.limit)
    else:
        # Default: text search
        raw_results = text_search_components(request.query, request.limit)

    # Map to response model
    results = [
        SearchResult(
            component_id=r["component_id"],
            title=r["title"],
            description=r.get("description"),
            keywords=r.get("keywords", []),
            score=r.get("score", 0),
            match_type=r.get("match_type", "text"),
        )
        for r in raw_results
    ]

    # Log the search
    log_search_usage(request.query, len(results))

    return SearchResponse(
        query=request.query,
        total_results=len(results),
        results=results,
        search_type=request.search_type,
    )
