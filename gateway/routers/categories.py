from fastapi import APIRouter, Request
from services.proxy_service import proxy_request

router = APIRouter(prefix="/api/categories", tags=["Categories"])


@router.get("")
async def get_categories(request: Request):
    """Get all categories."""
    return await proxy_request(request, "/api/categories")


@router.get("/{category_id}")
async def get_category(category_id: int, request: Request):
    """Get category by ID."""
    return await proxy_request(request, f"/api/categories/{category_id}")


@router.get("/slug/{slug}")
async def get_category_by_slug(slug: str, request: Request):
    """Get category by slug."""
    return await proxy_request(request, f"/api/categories/slug/{slug}")


@router.post("")
async def create_category(request: Request):
    """Create a category (ADMIN only)."""
    return await proxy_request(request, "/api/categories")


@router.put("/{category_id}")
async def update_category(category_id: int, request: Request):
    """Update a category (ADMIN only)."""
    return await proxy_request(request, f"/api/categories/{category_id}")


@router.delete("/{category_id}")
async def delete_category(category_id: int, request: Request):
    """Delete a category (ADMIN only)."""
    return await proxy_request(request, f"/api/categories/{category_id}")
