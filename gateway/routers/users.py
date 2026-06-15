from fastapi import APIRouter, Request
from services.proxy_service import proxy_request

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("")
async def get_users(request: Request):
    """Get all users (ADMIN only)."""
    return await proxy_request(request, "/api/users")


@router.get("/{user_id}")
async def get_user(user_id: int, request: Request):
    """Get user by ID (ADMIN only)."""
    return await proxy_request(request, f"/api/users/{user_id}")


@router.put("/{user_id}/role")
async def update_user_role(user_id: int, request: Request):
    """Update user role (ADMIN only)."""
    return await proxy_request(request, f"/api/users/{user_id}/role")


@router.delete("/{user_id}")
async def delete_user(user_id: int, request: Request):
    """Delete a user (ADMIN only)."""
    return await proxy_request(request, f"/api/users/{user_id}")
