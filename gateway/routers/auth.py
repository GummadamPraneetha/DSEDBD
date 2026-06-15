from fastapi import APIRouter, Request
from services.proxy_service import proxy_request

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/login")
async def login(request: Request):
    """Proxy login request to Spring Boot backend."""
    return await proxy_request(request, "/api/auth/login")


@router.post("/register")
async def register(request: Request):
    """Proxy registration request to Spring Boot backend."""
    return await proxy_request(request, "/api/auth/register")


@router.post("/refresh")
async def refresh_token(request: Request):
    """Proxy token refresh request to Spring Boot backend."""
    return await proxy_request(request, "/api/auth/refresh")
