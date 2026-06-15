from fastapi import APIRouter, Request, BackgroundTasks
from services.proxy_service import proxy_request
from services.search_service import index_component

router = APIRouter(prefix="/api/components", tags=["Components"])


@router.get("")
async def get_components(request: Request):
    """Get all components with pagination, filtering, and search."""
    return await proxy_request(request, "/api/components")


@router.get("/featured")
async def get_featured_components(request: Request):
    """Get featured/popular components."""
    return await proxy_request(request, "/api/components/featured")


@router.get("/{component_id}")
async def get_component(component_id: int, request: Request):
    """Get component by ID."""
    return await proxy_request(request, f"/api/components/{component_id}")


@router.get("/slug/{slug}")
async def get_component_by_slug(slug: str, request: Request):
    """Get component by slug."""
    return await proxy_request(request, f"/api/components/slug/{slug}")


@router.get("/my")
async def get_my_components(request: Request):
    """Get components created by the authenticated user."""
    return await proxy_request(request, "/api/components/my")


@router.post("")
async def create_component(request: Request, background_tasks: BackgroundTasks):
    """Create a new component (CONTRIBUTOR/ADMIN only)."""
    response = await proxy_request(request, "/api/components")
    
    if hasattr(response, "status_code") and response.status_code in (200, 201) and hasattr(response, "body"):
        import json
        try:
            data = json.loads(response.body.decode())
            if "id" in data:
                background_tasks.add_task(
                    index_component,
                    data["id"],
                    data.get("name", ""),
                    data.get("description", ""),
                    data.get("tags", [])
                )
        except Exception:
            pass
            
    return response


@router.put("/{component_id}")
async def update_component(component_id: int, request: Request, background_tasks: BackgroundTasks):
    """Update a component (CONTRIBUTOR owns / ADMIN any)."""
    response = await proxy_request(request, f"/api/components/{component_id}")
    
    if hasattr(response, "status_code") and response.status_code == 200 and hasattr(response, "body"):
        import json
        try:
            data = json.loads(response.body.decode())
            background_tasks.add_task(
                index_component,
                component_id,
                data.get("name", ""),
                data.get("description", ""),
                data.get("tags", [])
            )
        except Exception:
            pass
            
    return response


@router.delete("/{component_id}")
async def delete_component(component_id: int, request: Request):
    """Delete a component (ADMIN only)."""
    return await proxy_request(request, f"/api/components/{component_id}")
